# Puertas de salida — Classic Edition v1.0.0

## Compilación local
- JavaScript, pruebas de medios, Rust con Cargo.lock, lint Android.
- APK firmado y alineado; bibliotecas arm64-v8a y x86_64.
- Auditoría del mapa de imágenes y hash de cada archivo. Revisión privada exige 156 recursos asociados, que pueden compartir archivos físicos.
- Sin INTERNET, CAMERA, READ_EXTERNAL_STORAGE ni READ_MEDIA_*; WRITE_EXTERNAL_STORAGE se conserva solo hasta Android 9 para exportar PNG.
- Conservar el identificador y la firma del APK para actualizar sin desinstalar.

## Validación física
- Actualización sobre v0.5.0 y arranque en frío; modo avión.
- 7 generaciones, 149 piezas, 12 pequeñas y 9 grandes de 2010.
- Marcas, contadores, perfil, tema y SAV v1/v2.
- Importación cancelada, archivos corruptos, IDs desconocidos y perfil opcional.
- Checklist completo, por presentación y faltantes; guardar y compartir.
- Pantallas pequeñas, Android 8/9 si hay dispositivo disponible, Android moderno.
- Prueba de uso prolongado y medición de tamaño del APK. No declarar métricas sin medirlas.

## Distribución
- La compilación con VistaPreviaImagenes sigue siendo privada.
- Revisar autorización y créditos del icono, portadas e ilustraciones; documentar licencias de dependencias. No declarar una licencia de terceros sin comprobarla.
- La publicación de código y la distribución de APK con imágenes son decisiones distintas.
- No incluir media-local, firmas privadas, perfiles ni partidas en GitHub.
- La compilación normal puede no incluir todas las imágenes hasta resolver permisos de uso.

## Estado de v1.0.0
- RC de auditoría y compilación final v1.0.0 validadas por el propietario en su dispositivo.
- Etiqueta Git v1.0.0 y [release estable](https://github.com/AdolfoGu/Olocoons-Collection-Manager/releases/tag/v1.0.0) publicados; APK y archivo SHA-256 disponibles. Repositorio público con rama main.
- El APK publicado tiene 9,497,482 bytes según los metadatos del release (aprox. 9.5 MB). No se ha verificado independientemente su contenido ni comparado el archivo SHA-256 con los bytes descargados en esta revisión documental.
- El código y la documentación originales se publican bajo MIT; ver [LICENSE](../LICENSE) y [NOTICE.md](../NOTICE.md). La autorización de redistribución de todas las imágenes e iconos y los avisos de dependencias requieren revisión separada. No se presume que el APK publicado sea la modalidad normal ni que sus recursos estén autorizados.
