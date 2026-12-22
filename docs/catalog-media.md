# Imágenes del catálogo — Classic Edition v1.0.0

Actualización: 22 de diciembre de 2026. El alcance vigente es de siete generaciones (2002–2010), 149 piezas visibles y siete portadas. Las referencias a RC anteriores se conservan solo como antecedentes históricos.

## Recuperación manual por colección (flujo preferido)

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\preparar-colecciones.ps1
```

Crea siete carpetas bajo media-local/files, con subcarpetas por tipo, y un CSV de referencia por colección bajo media-local/listas. Para preparar una sola, añade `-Coleccion olorocos-2002`. No requiere Docker ni red. Las listas se regeneran desde los 152 registros activos del catálogo y las siete portadas; incluyen tres registros históricos que no tienen tarjeta visible. No deben usarse para guardar aprobaciones. No borra archivos de imágenes ni modifica aprobadas.csv.

Guarda una portada como media-local/files/olorocos-2002/portada.jpg y una imagen de personaje, por ejemplo, como media-local/files/olorocos-2002/personaje/asustadox.png. Se admiten PNG/JPEG/WebP y la extensión real se conserva. Las imágenes adicionales o sin identificar se guardan en extras. No es necesario tener todas las imágenes para avanzar. Para el empaquetado, file en aprobadas.csv puede ser una ruta relativa con barras /, por ejemplo olorocos-2002/personaje/asustadox.png, siempre dentro de la generación correcta; los nombres planos previos siguen siendo compatibles.

La portada y cada imagen se aprueban mediante su ID, fuente, crédito y derechos revisados. Las imágenes en carpetas no se empaquetan automáticamente. El listado actual no certifica que cada personaje tenga figura ni que no falten variantes.

## Recuperación opcional desde la Wiki

La Wiki de referencia es https://olocoons.fandom.com/es/wiki/Olocoons_Wiki. La API pública se consulta desde el entorno local habitual, sin eludir bloqueos ni autenticación. Si responde 403, detener y usar el navegador normalmente. El inventario no descarga. El script separado descargar-imagenes.ps1 guarda candidatos en local y sugiere coincidencias exactas de nombre, sin aprobarlas.

Desde la raíz del repositorio, con la imagen Docker existente:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\inventariar-imagenes.ps1
```

El inventario genera media-local/candidatas.csv y una plantilla aprobadas.csv. Las asociaciones de páginas son pistas, no pruebas de la identidad ni de permisos. Enviar el CSV para revisar. El directorio media-local se ignora en Git.

## Recuperación por lotes

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\descargar-imagenes.ps1
```

Primera prueba: hasta 50 intentos nuevos. Para continuar desde el inventario sin repetir archivos previamente comprobados:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\descargar-imagenes.ps1 -Reanudar -Limite 0
```

Cero significa sin límite de intentos nuevos. Se usa la API pública y los servidores de imágenes de Fandom, con una pausa entre solicitudes. Si el servidor devuelve 401, 403 o 429, se detiene; no se eluden bloqueos. Se genera descargas.csv con SHA-256, fuente, resultado y posibles IDs, además de galeria.html para revisión local. Los originales están en media-local/descargadas; ningún candidato se añade al APK automáticamente. Las sugerencias por nombre no certifican la generación, el formato ni los derechos.

Para incorporar imágenes con derechos revisados: guardar el archivo PNG/JPEG/WebP (máximo 8 MiB) en media-local/files; agregar fila a aprobadas.csv con columnas id,file,kind,source,credit,rights. Para portadas: id cover/o2-2004, kind portada. Para registros: ID exacto en data/catalog.json, kind foto o ilustracion según corresponda. rights debe ser propia, permiso, licencia-verificada o uso-personal-autorizado; es una declaración del revisor, no prueba legal automática. No confundir licencia de texto de la Wiki con derechos de cada archivo. No redistribuir archivos de uso personal.

La compilación normal incorpora exclusivamente archivos locales aprobados, conserva créditos y fuente, y no consulta la red para imágenes. Si no hay aprobaciones, genera un mapa vacío y muestra marcadores. El empaquetado comprueba ID, tipo, tamaño y firma básica de archivo; no prueba identidad ni decodificación. La auditoría del APK verifica rutas, hashes y asociaciones. No modifica el catálogo ni las adquisiciones. No requiere reconstruir la imagen Docker.

## Vista previa privada por colección

El flujo se introdujo en RC3; el paquete de Olorocos descrito a continuación es un antecedente, no un requisito para todas las colecciones.

El ZIP local de Olorocos 2002 contiene 21 WebP, auditoría de dimensiones y `media-local/revision/olorocos-2002.csv`. Extraer en la raíz del repositorio. Los 20 personajes se vinculan por ID y no se reclasifican como figuras físicas. Los originales, créditos y derechos se conservan como pendientes cuando no se conocen. Las imágenes no se suben a GitHub.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\compilar-android.ps1 -VistaPreviaImagenes
```

La opción es explícita y genera `dist/android/preview/Olocoons.apk`; los manifiestos de `revision` no se leen en una compilación normal. Una imagen aprobada tiene precedencia sobre la pendiente. El script de compilación advierte que es una revisión privada; no distribuirla sin autorización. Para publicación, utilizar únicamente filas con autorización de redistribución comprobada en `aprobadas.csv` y compilar sin el indicador. El estado `uso-personal-autorizado` no basta para distribuir públicamente un recurso. El ZIP no modifica el catálogo ni el archivo de aprobaciones.

## Secretos del Bosque y cobertura final

Los tipos `pequena` y `grande` identifican las dos presentaciones de 2010. Usar los IDs exactos del JSON, incluso los IDs históricos conservados de piezas exclusivamente pequeñas. Las imágenes sugeridas son cuadradas (512 × 512 px) y las portadas horizontales (1280 × 800 px). La revisión privada exige las 156 asociaciones visibles; la modalidad normal admite marcadores de posición cuando faltan recursos autorizados. Ver [auditoría del catálogo](catalog-audit.md) y [controles de lanzamiento](release-checklist.md).
