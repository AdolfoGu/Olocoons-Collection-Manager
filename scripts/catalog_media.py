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
    "o2-2023": "Olocoons O2 (2023)",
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

def pack(root, catalog, output):
    data=json.loads(catalog.read_text(encoding="utf-8"))
    allowed={r["id"]:r["kind"] for r in data["records"]}
    allowed.update({"cover/"+key:"portada" for key in data["generations"]})
    assets={}
    files=root/"files"
    approvals=root/"aprobadas.csv"
    output.mkdir(parents=True,exist_ok=True)
    dest=output/"catalog-media"
    dest.mkdir(exist_ok=True)
    if approvals.exists():
        with approvals.open(encoding="utf-8-sig",newline="") as f:
            reader=csv.DictReader(f)
            if not set(APPROVED).issubset(reader.fieldnames or []):
                raise ValueError("Columnas de aprobadas.csv invalidas")
            for row in reader:
                if not any(row.get(k,"").strip() for k in APPROVED): continue
                row={k:row[k].strip() for k in APPROVED}
                key=row["id"]
                if key not in allowed or key in assets:
                    raise ValueError("ID inexistente o repetido: "+key)
                valid_kinds={"portada"} if key.startswith("cover/") else {"foto","ilustracion"}
                if row["kind"] not in valid_kinds:
                    raise ValueError("Tipo de imagen incorrecto: "+key)
                if not all(row[k] for k in ("file","source","credit","rights")):
                    raise ValueError("Falta fuente, credito o permiso: "+key)
                if row["rights"] not in {"propia","permiso","licencia-verificada","uso-personal-autorizado"}:
                    raise ValueError("Derechos no revisados: "+key)
                filename=row["file"]
                if pathlib.Path(filename).name!=filename or filename in {".",".."} or "\\" in filename:
                    raise ValueError("Nombre de archivo no permitido")
                path=files/filename
                if not path.is_file() or path.is_symlink() or path.stat().st_size>MAX_BYTES:
                    raise ValueError("Archivo invalido o demasiado grande: "+filename)
                image=path.read_bytes()
                ext=image_format(image)
                name=hashlib.sha256(image).hexdigest()+"."+ext
                (dest/name).write_bytes(image)
                assets[key]={"path":"catalog-media/"+name,"kind":row["kind"],"source":row["source"],"credit":row["credit"],"rights":row["rights"]}
    payload=json.dumps(assets,ensure_ascii=True).replace("<","\\u003c")
    (output/"media-map.js").write_text("window.catalogMedia = "+payload+";\n",encoding="utf-8")
    print("Imagenes aprobadas incorporadas:",len(assets))
    return assets

def main():
    p=argparse.ArgumentParser()
    p.add_argument("mode",choices=["discover","pack"])
    p.add_argument("--root",type=pathlib.Path,required=True)
    p.add_argument("--catalog",type=pathlib.Path)
    p.add_argument("--output",type=pathlib.Path)
    args=p.parse_args()
    try:
        if args.mode=="discover": discover(args.root)
        else: pack(args.root,args.catalog,args.output)
    except Exception as e:
        print("Error de medios:",e,file=sys.stderr)
        sys.exit(1)
if __name__=="__main__":
    main()
