"""Inventory public MediaWiki images; package only explicitly approved local files."""
import argparse
import csv
import hashlib
import json
import pathlib
import shutil
import sys
import time
import urllib.parse
import urllib.request

API = "https://olocoons.fandom.com/es/api.php"
PAGES = {
    "olorocos-2002": "Smelly Beasts (Olorocos)",
    "o2-2004": "Olocoons O2",
    "h2o-2005": "Olocoons H2O",
    "o3-2006": "Olocoons O3",
    "tierra-2007": "Olocoons Misión Tierra '07",
    "trilogia-2008": "Trilogía Olocoon",
    "bosque-2010": "Olocoons Secretos del Bosque",
}
FIELDS = ["title", "url", "source", "mime", "pages"]
APPROVED = ["id", "file", "kind", "source", "credit", "rights"]
MAX_BYTES = 8 * 1024 * 1024

def request(params):
    query = urllib.parse.urlencode({"action":"query","format":"json","formatversion":2,**params})
    req = urllib.request.Request(API+"?"+query, headers={"User-Agent":"OlocoonsCatalogResearch/0.2 (manual catalog documentation)"})
    with urllib.request.urlopen(req, timeout=30) as response:
        raw = response.read(8 * 1024 * 1024 + 1)
    if len(raw) > 8 * 1024 * 1024:
        raise ValueError("API response too large")
    result = json.loads(raw)
    if "error" in result:
        raise ValueError(str(result["error"]))
    time.sleep(0.6)
    return result

def paged(params):
    continuation = {}
    for _ in range(200):
        data = request({**params, **continuation})
        yield data.get("query", {})
        continuation = data.get("continue")
        if not continuation:
            return
    raise ValueError("Pagination limit reached")

def discover(root):
    associations = {}
    for gen, title in PAGES.items():
        for q in paged({"prop":"images","titles":title,"imlimit":50,"redirects":1}):
            for page in q.get("pages", []):
                for img in page.get("images", []):
                    associations.setdefault(img["title"].split(":",1)[-1], set()).add(gen)
    rows = []
    for q in paged({"list":"allimages","ailimit":50,"aiprop":"url|mime"}):
        for img in q.get("allimages", []):
            if img.get("mime") not in {"image/png","image/jpeg","image/webp"}:
                continue
            name = img["name"]
            rows.append({"title":name,"url":img.get("url",""),"source":img.get("descriptionurl",""),
                         "mime":img["mime"],"pages":";".join(sorted(associations.get(name,set())))})
    root.mkdir(parents=True, exist_ok=True)
    target = root / "candidatas.csv"
    temporary = root / "candidatas.tmp"
    with temporary.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS)
        w.writeheader()
        w.writerows(rows)
    temporary.replace(target)
    approvals = root / "aprobadas.csv"
    if not approvals.exists():
        with approvals.open("w",encoding="utf-8-sig",newline="") as f:
            csv.DictWriter(f,fieldnames=APPROVED).writeheader()
    print("Candidatas:",len(rows),"en",target)
    print("No se descargaron ni asignaron imagenes automaticamente.")

def image_format(data):
    if data.startswith(b"\x89PNG\r\n\x1a\n"): return "png"
    if data.startswith(b"\xff\xd8\xff"): return "jpg"
    if len(data)>12 and data[:4]==b"RIFF" and data[8:12]==b"WEBP": return "webp"
    raise ValueError("Solo PNG, JPEG y WebP reales")

def pack(root, catalog, output, preview=False):
    data=json.loads(catalog.read_text(encoding="utf-8"))
    allowed={r["id"]:r["kind"] for r in data["records"]}
    allowed.update({"cover/"+key:"portada" for key in data["generations"]})
    archived={r["id"] for r in data.get("archived_records",[])}
    archived.update("cover/"+key for key in data.get("archived_generations",{}))
    assets={}
    files=root/"files"
    manifests=[(root/"aprobadas.csv",False)]
    if preview:
        manifests.extend((p,True) for p in sorted((root/"revision").glob("*.csv")))
    output.mkdir(parents=True,exist_ok=True)
    dest=output/"catalog-media"
    dest.mkdir(exist_ok=True)
    for approvals,is_preview in manifests:
        if not approvals.exists(): continue
        with approvals.open(encoding="utf-8-sig",newline="") as f:
            reader=csv.DictReader(f)
            if not set(APPROVED).issubset(reader.fieldnames or []):
                raise ValueError("Columnas de aprobadas.csv invalidas")
            for row in reader:
                if not any(row.get(k,"").strip() for k in APPROVED): continue
                row={k:row[k].strip() for k in APPROVED}
                key=row["id"]
                if key in archived: continue  # outside the active catalog; keep local files unchanged
                if is_preview and key in assets and assets[key]["rights"] != "pendiente":
                    continue  # A reviewed image takes precedence over a candidate.
                if key not in allowed or key in assets:
                    raise ValueError("ID inexistente o repetido: "+key)
                valid_kinds={"portada"} if key.startswith("cover/") else {"foto","ilustracion"}
                if row["kind"] not in valid_kinds:
                    raise ValueError("Tipo de imagen incorrecto: "+key)
                if not all(row[k] for k in ("file","source","credit","rights")):
                    raise ValueError("Falta fuente, credito o permiso: "+key)
                valid_rights = {"pendiente"} if is_preview else {"propia","permiso","licencia-verificada","uso-personal-autorizado"}
                if row["rights"] not in valid_rights:
                    raise ValueError("Estado de derechos no permitido en este manifiesto: "+key)
                filename=row["file"]
                import re
                parts=filename.split("/")
                if not all(re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9_. -]*",part) and part not in {".",".."} for part in parts):
                    raise ValueError("Ruta de archivo no permitida: "+filename)
                generation=key.split("/")[1] if key.startswith("cover/") else key.split("/")[0]
                if len(parts)>1 and parts[0]!=generation:
                    raise ValueError("La imagen no pertenece a la carpeta de su generacion: "+key)
                path=files.joinpath(*parts)
                if any(files.joinpath(*parts[:i]).is_symlink() for i in range(1,len(parts)+1)):
                    raise ValueError("No se permiten enlaces simbolicos: "+filename)
                if not path.is_file() or path.is_symlink() or path.stat().st_size>MAX_BYTES:
                    raise ValueError("Archivo invalido o demasiado grande: "+filename)
                image=path.read_bytes()
                ext=image_format(image)
                name=hashlib.sha256(image).hexdigest()+"."+ext
                (dest/name).write_bytes(image)
                assets[key]={"path":"catalog-media/"+name,"kind":row["kind"],"source":row["source"],"credit":row["credit"],"rights":row["rights"]}
    payload=json.dumps(assets,ensure_ascii=True).replace("<","\\u003c")
    (output/"media-map.js").write_text("window.catalogMedia = "+payload+";\n",encoding="utf-8")
    pending=sum(a["rights"]=="pendiente" for a in assets.values())
    print("Imagenes aprobadas incorporadas:",len(assets)-pending)
    print("Imagenes de revision privada:",pending)
    return assets


def safe_media_url(url):
    parsed = urllib.parse.urlsplit(url)
    host = parsed.hostname or ""
    if (parsed.scheme != "https" or parsed.username or parsed.password or parsed.port not in (None,443)
        or not (host == "olocoons.fandom.com" or host.endswith(".wikia.nocookie.net") or host.endswith(".fandom.com"))):
        raise ValueError("URL fuera de los servidores de Fandom: "+url)
    return url

class MediaRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return super().redirect_request(req, fp, code, msg, headers, safe_media_url(newurl))

def save_csv(path, rows, fields):
    tmp = path.with_suffix(".tmp")
    with tmp.open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)
    tmp.replace(path)

def download(root, catalog, limit):
    import html
    import re
    import unicodedata
    import urllib.error
    if limit < 0:
        raise ValueError("Limite debe ser cero o positivo")
    def norm(s):
        return re.sub(r"[^a-z0-9]+","",unicodedata.normalize("NFKD",s).encode("ascii","ignore").decode().lower())
    data = json.loads(catalog.read_text(encoding="utf-8"))
    with (root/"candidatas.csv").open(encoding="utf-8-sig",newline="") as f:
        candidates = list(csv.DictReader(f))
    # Store originals outside the APK. An existing verified file is reused.
    folder = root/"descargadas"
    folder.mkdir(parents=True,exist_ok=True)
    report = root/"descargas.csv"
    fields = FIELDS + ["file","sha256","status","suggested_ids"]
    previous = {}
    if report.exists():
        with report.open(encoding="utf-8-sig",newline="") as f:
            previous = {row["url"]:row for row in csv.DictReader(f)}
    rows = []
    attempts = 0
    stopped = False
    opener = urllib.request.build_opener(MediaRedirect())
    def persist():
        save_csv(report, rows, fields)
        cards = []
        for row in rows:
            if row["status"] != "ok": continue
            esc = html.escape
            cards.append('<article><img loading="lazy" src="descargadas/'+esc(row["file"],quote=True)+'" alt=""><strong>'+esc(row["title"])+'</strong><small>'+esc(row["suggested_ids"] or "Sin coincidencia exacta")+'</small><small>'+esc(row["source"])+'</small></article>')
        (root/"galeria.html").write_text('<!doctype html><html lang="es"><meta charset="utf-8"><title>Olocoons | revisión de imágenes</title><style>body{font:16px system-ui;margin:20px;background:#f2f7f5;color:#142b25}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px}article{background:white;padding:12px;border-radius:12px;overflow-wrap:anywhere}img{width:100%;height:150px;object-fit:contain}strong,small{display:block;margin-top:6px}</style><h1>Imágenes candidatas de la Wiki</h1><p>No verificadas ni aprobadas para el APK. Las coincidencias de nombre requieren revisión.</p><main>'+''.join(cards)+'</main></html>',encoding="utf-8")
    for candidate in candidates:
        row = {k:candidate.get(k,"") for k in FIELDS}
        row.update(file="",sha256="",status="pendiente",suggested_ids="")
        name = norm(pathlib.PurePath(row["title"]).stem)
        gens = set(row["pages"].split(";"))- {""}
        row["suggested_ids"] = ";".join(record["id"] for record in data["records"]
            if name and name == norm(record["name"]) and (not gens or record["generation"] in gens))
        old = previous.get(row["url"],{})
        filename = old.get("file","")
        if re.fullmatch(r"[a-f0-9]{64}\.(png|jpg|webp)",filename):
            path = folder/filename
            if path.is_file() and not path.is_symlink() and path.stat().st_size <= MAX_BYTES:
                raw = path.read_bytes()
                digest = hashlib.sha256(raw).hexdigest()
                if digest == old.get("sha256") and digest == filename.split(".")[0]:
                    row.update(file=filename,sha256=digest,status="ok")
        if row["status"] != "ok" and not stopped and (limit == 0 or attempts < limit):
            attempts += 1
            try:
                url = safe_media_url(row["url"])
                req = urllib.request.Request(url,headers={"User-Agent":"OlocoonsCatalogResearch/0.2 (manual catalog documentation)"})
                with opener.open(req,timeout=30) as response:
                    raw = response.read(MAX_BYTES+1)
                if len(raw)>MAX_BYTES:
                    raise ValueError("Archivo supera 8 MiB")
                ext = image_format(raw)
                digest = hashlib.sha256(raw).hexdigest()
                filename = digest+"."+ext
                (folder/filename).write_bytes(raw)
                row.update(file=filename,sha256=digest,status="ok")
            except urllib.error.HTTPError as e:
                row["status"]="HTTP "+str(e.code)
                if e.code in (401,403,429):
                    stopped=True
                    print("Servidor denego o limito solicitudes; se detiene la descarga.",file=sys.stderr)
            except Exception as e:
                row["status"]="error: "+str(e)[:180]
            time.sleep(1)
        rows.append(row)
        if attempts and attempts % 25 == 0 and row["status"] != "pendiente":
            save_csv(report, rows + [{**{k:x.get(k,"") for k in FIELDS},"file":"","sha256":"","status":"pendiente","suggested_ids":""} for x in candidates[len(rows):]],fields)
    persist()
    print("Descargadas o reutilizadas:",sum(r["status"]=="ok" for r in rows),"/",len(rows))
    print("Nuevos intentos:",attempts,"| Informe: descargas.csv | Vista: galeria.html")
    if stopped:
        raise RuntimeError("Descarga interrumpida por el servidor; resultados parciales conservados.")


def main():
    p=argparse.ArgumentParser()
    p.add_argument("mode",choices=["discover","download","pack"])
    p.add_argument("--root",type=pathlib.Path,required=True)
    p.add_argument("--catalog",type=pathlib.Path)
    p.add_argument("--output",type=pathlib.Path)
    p.add_argument("--limit",type=int,default=50)
    p.add_argument("--preview",action="store_true")
    args=p.parse_args()
    try:
        if args.mode=="discover": discover(args.root)
        elif args.mode=="download": download(args.root,args.catalog,args.limit)
        else: pack(args.root,args.catalog,args.output,args.preview)
    except Exception as e:
        print("Error de medios:",e,file=sys.stderr)
        sys.exit(1)
if __name__=="__main__":
    main()
