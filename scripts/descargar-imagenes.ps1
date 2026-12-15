param([ValidateRange(0,10000)][int]$Limite=50,[switch]$Reanudar)
$ErrorActionPreference = 'Stop'
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    if (-not $Reanudar) {
        & (Join-Path $PSScriptRoot 'inventariar-imagenes.ps1')
    }
    $image = 'olocoons-android:' + (Get-FileHash android/toolchain/Dockerfile -Algorithm SHA256).Hash.Substring(0,16).ToLowerInvariant()
    $id = & docker image ls -q $image
    if ($LASTEXITCODE -ne 0 -or -not $id) { throw 'No existe la imagen Android validada.' }
    $source = (Resolve-Path scripts/catalog_media.py).Path
    $catalog = (Resolve-Path data/catalog.json).Path
    $media = (Resolve-Path media-local).Path
    & docker run --rm --platform linux/amd64 --mount "type=bind,source=$source,target=/tool.py,readonly" --mount "type=bind,source=$catalog,target=/catalog.json,readonly" --mount "type=bind,source=$media,target=/media" $image python3 /tool.py download --root /media --catalog /catalog.json --limit $Limite
    if ($LASTEXITCODE -ne 0) { throw 'La descarga no termino; consulta media-local/descargas.csv si existe.' }
    Write-Host 'Revisa media-local/galeria.html y descargas.csv. No se modifica el APK.'
} finally { Pop-Location }
