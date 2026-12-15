$ErrorActionPreference = 'Stop'
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    $image = 'olocoons-android:' + (Get-FileHash android/toolchain/Dockerfile -Algorithm SHA256).Hash.Substring(0,16).ToLowerInvariant()
    $id = & docker image ls -q $image
    if ($LASTEXITCODE -ne 0 -or -not $id) { throw 'No existe la imagen Android validada. Compila primero la aplicacion.' }
    New-Item -ItemType Directory -Force -Path media-local,media-local/files | Out-Null
    $source = (Resolve-Path scripts/catalog_media.py).Path
    $media = (Resolve-Path media-local).Path
    & docker run --rm --platform linux/amd64 --mount "type=bind,source=$source,target=/tool.py,readonly" --mount "type=bind,source=$media,target=/media" $image python3 /tool.py discover --root /media
    if ($LASTEXITCODE -ne 0) { throw 'La consulta no termino. No se generara un inventario parcial. Si la API deniega acceso, usa el navegador y guarda manualmente imagenes autorizadas.' }
    Write-Host 'Inventario: media-local/candidatas.csv'
} finally { Pop-Location }
