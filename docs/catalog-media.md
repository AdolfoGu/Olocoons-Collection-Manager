# Imágenes del catálogo

La Wiki de referencia es https://olocoons.fandom.com/es/wiki/Olocoons_Wiki. La API pública se consulta desde el entorno local habitual, sin eludir bloqueos ni autenticación. Si responde 403, detener y usar el navegador normalmente. No hay descarga ni clasificación automática en el inventario.

Desde la raíz del repositorio, con la imagen Docker existente:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\inventariar-imagenes.ps1
```

El inventario genera media-local/candidatas.csv y una plantilla aprobadas.csv. Las asociaciones de páginas son pistas, no pruebas de la identidad ni de permisos. Enviar el CSV para revisar. El directorio media-local se ignora en Git.

Para incorporar imágenes con derechos revisados: guardar el archivo PNG/JPEG/WebP (máximo 8 MiB) en media-local/files; agregar fila a aprobadas.csv con columnas id,file,kind,source,credit,rights. Para portadas: id cover/o2-2004, kind portada. Para registros: ID exacto en data/catalog.json, kind foto o ilustracion según corresponda. rights debe ser propia, permiso, licencia-verificada o uso-personal-autorizado; es una declaración del revisor, no prueba legal automática. No confundir licencia de texto de la Wiki con derechos de cada archivo. No redistribuir archivos de uso personal.

La compilación normal incorpora exclusivamente archivos locales aprobados, conserva créditos y fuente, y no consulta la red para imágenes. Si no hay aprobaciones, genera un mapa vacío y muestra marcadores. No se han descargado ni validado imágenes en RC2. El empaquetado comprueba ID, tipo, tamaño y firma básica de archivo; no prueba identidad ni decodificación. No cambia el catálogo de 139 registros. No requiere reconstruir la imagen Docker.