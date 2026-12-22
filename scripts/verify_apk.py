"""Check the exact media map and hashes inside the signed APK."""
import argparse
import hashlib
import json
import pathlib
import re
import zipfile

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("apk", type=pathlib.Path)
    parser.add_argument("--preview", action="store_true")
    args = parser.parse_args()
    catalog = json.loads(pathlib.Path("data/catalog.json").read_text(encoding="utf-8"))
    visible = {r["id"] for r in catalog["records"]
               if not (r["generation"] == "o2-2004" and r["kind"] == "figura")
               and r["id"] != "o3-2006/personaje/sipi-y-nopo"}
    expected = visible | {"cover/" + g for g in catalog["generations"]}
    if len(visible) != 149 or len(expected) != 156:
        raise ValueError("El alcance clásico cambió; actualizar la auditoría")
    allowed = {r["id"] for r in catalog["records"]} | {"cover/" + g for g in catalog["generations"]}
    with zipfile.ZipFile(args.apk) as apk:
        if len(apk.namelist()) != len(set(apk.namelist())):
            raise ValueError("Entradas repetidas dentro del APK")
        source = apk.read("assets/media-map.js").decode("utf-8")
        prefix = "window.catalogMedia = "
        if not source.startswith(prefix) or not source.rstrip().endswith(";"):
            raise ValueError("Mapa de imágenes inválido")
        media = json.loads(source[len(prefix):].rstrip()[:-1])
        if not isinstance(media, dict) or not set(media).issubset(allowed):
            raise ValueError("IDs fuera del catálogo activo")
        checked = set()
        for key, entry in media.items():
            path = entry["path"]
            if not re.fullmatch(r"catalog-media/[a-f0-9]{64}[.](png|jpg|webp)", path):
                raise ValueError("Ruta inválida: " + key)
            rights = entry["rights"]
            if rights not in {"propia", "permiso", "licencia-verificada", "uso-personal-autorizado"} and not (args.preview and rights == "pendiente"):
                raise ValueError("Recurso sin aprobación para esta modalidad: " + key)
            if path not in checked:
                content = apk.read("assets/" + path)
                if hashlib.sha256(content).hexdigest() != pathlib.PurePosixPath(path).stem:
                    raise ValueError("Hash incorrecto: " + path)
                checked.add(path)
        packaged = {n for n in apk.namelist() if n.startswith("assets/catalog-media/") and not n.endswith("/")}
        if packaged != {"assets/" + path for path in checked}:
            raise ValueError("Archivos de imagen sin asociación en el APK")
        missing = expected - set(media)
        print(f"Cobertura visual: {len(expected & set(media))}/{len(expected)}; archivos físicos únicos: {len(checked)}")
        if missing and args.preview:
            raise ValueError("Faltan imágenes en la compilación de revisión: " + ", ".join(sorted(missing)))
        if missing:
            print("Compilación normal: los recursos sin autorización pueden quedar excluidos.")
        if args.preview:
            print("APK privado de revisión: no distribuir.")
if __name__ == "__main__":
    main()
