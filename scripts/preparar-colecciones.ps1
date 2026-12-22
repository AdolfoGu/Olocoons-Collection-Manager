param([string]$Coleccion = '')
$ErrorActionPreference = 'Stop'
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    $catalog = Get-Content -LiteralPath data/catalog.json -Raw -Encoding UTF8 | ConvertFrom-Json
    $generations = @($catalog.generations.PSObject.Properties.Name)
    if ($Coleccion -and $Coleccion -notin $generations) {
        throw ('Coleccion desconocida. Opciones: ' + ($generations -join ', '))
    }
    if ($Coleccion) { $generations = @($Coleccion) }
    New-Item -ItemType Directory -Force -Path media-local/files,media-local/listas | Out-Null
    foreach ($gen in $generations) {
        $folder = Join-Path 'media-local/files' $gen
        foreach ($kind in @('figura','personaje','llavero','megacoco','candidato','accesorio','pequena','grande','extras')) {
            New-Item -ItemType Directory -Force -Path (Join-Path $folder $kind) | Out-Null
        }
        $rows = @([pscustomobject]@{id="cover/$gen"; nombre='Portada'; tipo_registro='portada'; estado='pendiente'; archivo_sugerido="$gen/portada.jpg"; file=''; kind='portada'; source=''; credit=''; rights=''})
        foreach ($record in @($catalog.records | Where-Object {$_.generation -eq $gen})) {
            $slug = ($record.id -split '/')[-1]
            $rows += [pscustomobject]@{id=$record.id; nombre=$record.name; tipo_registro=$record.kind; estado=$record.status; archivo_sugerido="$gen/$($record.kind)/$slug.jpg"; file=''; kind=''; source=''; credit=''; rights=''}
        }
        $list = Join-Path 'media-local/listas' "$gen.csv"
        $rows | Export-Csv -LiteralPath $list -Encoding UTF8 -NoTypeInformation
        Write-Host "$gen : $($rows.Count) referencias de imagen (incluye portada)"
    }
    Write-Host 'Listas generadas en media-local/listas. Las imagenes existentes y aprobadas.csv no se modifican.'
    Write-Host 'Las listas son de referencia y se regeneran; registra las aprobaciones en media-local/aprobadas.csv.'
} finally { Pop-Location }
