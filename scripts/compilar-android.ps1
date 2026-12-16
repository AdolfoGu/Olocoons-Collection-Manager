param([switch]$VistaPreviaImagenes)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Push-Location $root
$temp = $null
try {
    $os = & docker info --format '{{.OSType}}'
    if ($LASTEXITCODE -ne 0 -or $os -ne 'linux') { throw 'Abre Docker Desktop en modo contenedores Linux.' }
    $dirty = & git status --porcelain --untracked-files=no
    if ($LASTEXITCODE -ne 0 -or $dirty) { throw 'El commit debe estar limpio para compilar.' }
    $image = 'olocoons-android:' + (Get-FileHash android/toolchain/Dockerfile -Algorithm SHA256).Hash.Substring(0,16).ToLowerInvariant()
    $id = & docker image ls -q $image
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo consultar la imagen.' }
    if (-not $id) {
        Write-Host 'Licencias SDK: https://developer.android.com/studio#terms-and-conditions'
        if ((Read-Host 'Si aceptas, escribe ACEPTO') -cne 'ACEPTO') { throw 'Preparacion cancelada.' }
        & docker build --platform linux/amd64 --build-arg ACEPTAR_LICENCIAS=si -t $image android/toolchain
        if ($LASTEXITCODE -ne 0) { throw 'Fallo la preparacion Android.' }
    }
    $temp = Join-Path ([IO.Path]::GetTempPath()) ('olocoons-' + [Guid]::NewGuid().ToString('N'))
    $out = Join-Path $temp 'output'
    $sign = Join-Path $env:LOCALAPPDATA 'Olocoons-Collection-Manager\android-firma'
    New-Item -ItemType Directory -Force -Path $temp,$out,$sign | Out-Null
    $tar = Join-Path $temp 'source.tar'
    & git archive --format=tar -o $tar HEAD
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo archivar HEAD.' }
    New-Item -ItemType Directory -Force -Path media-local,media-local/files | Out-Null
    $media = (Resolve-Path media-local).Path
    $preview = if ($VistaPreviaImagenes) { '1' } else { '0' }
    $dest = if ($VistaPreviaImagenes) { 'dist/android/preview' } else { 'dist/android' }
    if ($VistaPreviaImagenes) { Write-Host 'APK de revision privada; no distribuir.' -ForegroundColor Yellow }
    & docker run --rm --platform linux/amd64 --env "OLOCOONS_PREVIEW=$preview" --mount "type=bind,source=$media,target=/media,readonly" --mount "type=bind,source=$tar,target=/input/source.tar,readonly" --mount "type=bind,source=$out,target=/output" --mount "type=bind,source=$sign,target=/root/.android" --mount 'type=volume,source=olocoons-android-gradle,target=/root/.gradle' --mount 'type=volume,source=olocoons-android-cargo,target=/usr/local/cargo/registry' $image bash -ec 'tar -xf /input/source.tar -C /work; bash /work/android/toolchain/compilar.sh'
    if ($LASTEXITCODE -ne 0) { throw 'Compilacion o comprobaciones fallidas. No se publica un APK nuevo.' }
    foreach ($name in @('Olocoons.apk','Olocoons.apk.sha256')) {
        if (-not (Test-Path (Join-Path $out $name) -PathType Leaf)) { throw "Falta $name" }
    }
    New-Item -ItemType Directory -Force -Path $dest | Out-Null
    Copy-Item (Join-Path $out 'Olocoons.apk*') $dest -Force
    Write-Host "APK generado: $dest/Olocoons.apk" -ForegroundColor Green
    Write-Host "Conserva en privado la firma debug: $sign"
} finally {
    if ($temp -and (Test-Path $temp)) { Remove-Item $temp -Recurse -Force }
    Pop-Location
}
