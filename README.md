# Olocoons Collection Manager

APK autónomo para Android. Alcance vigente: siete generaciones clásicas de 2002 a 2010, sin reconocimiento fotográfico. Núcleo Rust y SQLite, integración JNI/WebView, interfaz AROMA. Sin servidor web, permisos de internet ni GitHub Actions.

## Alcance vigente — Classic Edition, 100% local

- Siete generaciones de 2002 a 2010; 149 piezas visibles y 156 recursos visuales previstos (incluye siete portadas). Giracoons y DVD de 2008 no integrados.
- Cuatro apartados: Generaciones, Colección, Estadísticas y Perfil. Sin reconocimiento fotográfico, registro de usuarios, autenticación, Google Drive, sincronización remota ni backend.
- Adquisiciones y preferencias en SQLite; exportación/importación manual de partidas SAV, con confirmación de reemplazo y copia anterior. Conservar una copia fuera del teléfono antes de desinstalar.
- Checklist PNG generado localmente, guardado automático y compartir mediante el selector de Android. Las aplicaciones externas se eligen voluntariamente.
- El APK no solicita permiso INTERNET. Los enlaces externos de ayuda y las apps externas pueden requerir conexión.
- Roadmap: 0.3.0 estable consolidada a partir de RC12 validada; 0.4.0 auditoría UX/UI y personalización local del perfil; 0.5.0 integridad y copias locales; 0.9.0 pruebas integrales, rendimiento y licencias; 1.0.0 Classic Edition. No se contempla nube ni cuentas.

### v0.4.0 — Personalización del perfil (validada)

- Nombre de usuario editable y opcional, sin registro ni autenticación.
- Foto de perfil opcional, seleccionada mediante el selector de imágenes de Android, con posibilidad de cambiarla o eliminarla. No reintroducir la cámara ni el reconocimiento fotográfico.
- Guardar el nombre en las preferencias locales de SQLite y una copia optimizada de la foto en almacenamiento privado de la aplicación, sin depender de la ruta original de la galería. Mantener el avatar de iniciales como alternativa.
- Persistir ambos datos al cerrar y reiniciar la aplicación y al actualizar el APK. Sin permiso INTERNET ni acceso general a la galería, cuentas o nube.
- v0.5.0 incorpora SAV v2 con perfil opcional y conserva la importación y exportación SAV v1.
- Validar edición, cancelación, reemplazo, eliminación de foto, persistencia, funcionamiento offline y conservación de adquisiciones en ambos temas.
- Estado: validada por el propietario y consolidada en v0.4.0 Stable.

## v0.3.0 Stable — Classic Local Edition

Base funcional RC12 validada en dispositivo por el propietario. Siete generaciones, 149 piezas visibles, 156 imágenes previstas en el paquete privado. Guardado SQLite, partidas SAV, filtros y checklist PNG con guardado en Descargas y compartir nativo. Sin cámara, cuentas, nube ni permiso INTERNET.

Esta consolidación cambia únicamente la versión de Android (versionCode 30013), los rótulos de versión y la documentación. Conserva el identificador, esquema de datos y flujo de firma. La nueva compilación estable debe comprobarse en el dispositivo. Los recursos con derechos pendientes continúan en revisión privada y no autorizan distribución.

## Historial: v0.3.0 RC1 — AROMA

- Cinco accesos alineados. Generaciones, Colección, Cámara, Estadísticas y Mi perfil.
- Cada tarjeta alterna una adquisición. Rust valida los IDs y guarda la colección y las preferencias en SQLite. Las referencias históricas tienen un conteo separado.
- El buscador visual experimental compara hasta cinco candidatos usando color y disposición espacial. Utiliza la miniatura de la cámara del sistema o una imagen elegida con el selector de Android. La búsqueda solo considera registros con imagen local. Una coincidencia nunca registra la adquisición por sí sola.
- Datos y respaldo permite crear e importar olocoons.sav mediante el selector de documentos. La restauración requiere confirmación. No hay sesión de Google ni sincronización remota en esta versión.
- Para el paquete privado de Olorocos, coloca la carpeta media-local de la importación junto a Cargo.toml, conserva el manifiesto de revisión y usa el parámetro -VistaPreviaImagenes. La portada y las 20 imágenes de personajes no se distribuyen desde GitHub.
- La compilación local con Docker conserva el identificador y la firma de tu entorno. Una APK de evaluación firmada por separado con el sufijo .preview usa datos aislados. Para trasladar el avance entre instalaciones compatibles exporta e importa una partida.
- Pruebas pendientes en dispositivo físico: WebView actualizado, tema de Android, botones de retroceso, cámara, comparación con figuras físicas, almacenamiento y restauración con el proveedor de documentos del teléfono.

## v0.2.0 RC3 — primera colección visual en revisión privada

Soporte explícito de manifiestos locales pendientes, excluidos de compilación normal. Usar `-VistaPreviaImagenes` para un APK privado separado en `dist/android/preview/`. Las imágenes de Olorocos 2002 se entregan por ZIP local, no en GitHub. Prueba física pendiente.

## v0.2.0 RC2 — soporte de imágenes locales (en validación)

La RC1 fue validada 15/15. RC2 incorpora un inventario de medios de Fandom, descarga local por lotes, galería de revisión, organización manual por colección y empaquetado de archivos locales revisados. No incluye todavía fotografías reales. [Procedimiento](docs/catalog-media.md).

## v0.2.0 RC1 — Catalog Recovery validada

25 piezas documentadas y 114 referencias pendientes, con buscador por generación, filtro y fuente individual. No es un inventario completo. [Auditoría y fuentes](docs/catalog-audit.md).

## v0.1.0 RC2 — base técnica validada (12/12 pruebas locales)

RC2 corrige la opción --platform 26 de cargo-ndk 4.1.2 e integra el icono proporcionado por el propietario (WebP 144 × 144 derivado del original, con transparencia y versión adaptativa).

Nueve generaciones preliminares, tarjetas navegables y temas claro/oscuro. Portadas y catálogo individual completo pendientes; no se inventan registros ni progreso. No incluye aún adquisiciones ni partidas SAV. Android 8+; arm64-v8a y x86_64.

## Compilar en Windows

Desde el repositorio clonado, con Docker Desktop abierto en modo Linux:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\compilar-android.ps1
```

La imagen se prepara automáticamente con SDK 35, NDK 28.2, JDK 17, Gradle 8.11.1 y Cargo NDK 4.1.2. La primera vez necesita internet y aceptación de las licencias. El script ejecuta pruebas Rust, compilación Android, lint, verificación de firma, alineación y ABIs. Solo copia una nueva APK si todas terminan correctamente. Un resultado anterior podría permanecer si falla.

Salida: dist/android/Olocoons.apk y SHA-256. La firma debug se guarda en %LOCALAPPDATA%\Olocoons-Collection-Manager\android-firma; conservar en privado para actualizar instalaciones.

Esta base todavía requiere compilación y prueba física. No es una publicación de Play Store. El target SDK 34 es provisional para la prueba inicial; compile SDK 35. Cargo.lock incluido desde la RC1 de v0.3.0.

## Siguiente etapa

Auditar seguridad, integridad, rendimiento y empaquetado en v0.9.0. La cámara y la nube quedan fuera del alcance. Verificar derechos de las ilustraciones antes de cualquier distribución pública.


### v0.3.0 RC2 — catálogo simplificado

- Olorocos 2002 y O2 2004: cuadrícula sin encabezados de tipo ni rótulos de evidencia.
- Se retira la instrucción repetitiva de marcado de todos los catálogos (se mantiene en Ayuda).
- O2 2004: las dos figuras documentadas se mantienen en el catálogo histórico y SAV, pero no aparecen como tarjetas adicionales, ni en Mi colección, cámara o contadores de colección. No se borran identificadores ni marcas previas.
- Las imágenes locales se conservan; compilar con `-VistaPreviaImagenes`.
- Validación física pendiente.

- Olorroca O2 2004: nuevo ID `o2-2004/accesorio/olorroca`, estado histórico de referencia. Se muestra en la misma cuadrícula, sin filtro adicional, y conserva selección independiente. Catálogo: 140 registros históricos, 138 visibles; O2 2004: 21 tarjetas. Importar el manifiesto privado complementario para ver su imagen.


### v0.3.0 RC3 — contadores unificados

Generaciones, estadísticas y perfil calculan el progreso sobre las tarjetas visibles, incluidas las referencias coleccionables; no sobre las piezas históricamente documentadas ni sobre el número de imágenes. Olorocos 2002: 20; O2 2004: 21 (incluye Olorroca, excluye dos tarjetas duplicadas de figuras); total actual: 138 visibles de 140 registros históricos. Las marcas ocultas permanecen en SQLite y SAV. No se cambian imágenes ni identificadores. Validación física pendiente.


### v0.3.0 RC4 — panel de Estadísticas AROMA

El resumen global se traslada de Generaciones a Estadísticas, con anillo de avance, indicadores de adquiridas, faltantes y generaciones al día, y una cuadrícula de progreso por generación. Generaciones conserva portadas, nombres, año, orden y avance compacto. Ambos temas comparten componentes y cálculos dinámicos sobre las tarjetas visibles (138 actualmente). El catálogo sigue en ampliación; «Al día» no implica cobertura histórica completa. Sin cambios en SQLite, SAV, cámara ni imágenes. Validación física pendiente.


### v0.3.0 RC5 — catálogo O3 2006

La guía comunitaria de 23 figuras aportada por el coleccionista permite añadir Rabak, Gruba, Sipi y Nopo como IDs propios de 2006. Se conserva el ID legado `o3-2006/personaje/sipi-y-nopo` para compatibilidad con SQLite y SAV, sin mostrarlo ni contabilizarlo. Una marca combinada anterior no se convierte automáticamente en dos adquisiciones; el perfil muestra un aviso para marcar las figuras reales. H2O y O3 adoptan la cuadrícula simplificada de las dos primeras generaciones. 144 registros históricos, 141 tarjetas visibles. Las ilustraciones y la guía son recursos locales en revisión privada; no se publican en GitHub. Validación física pendiente.


### v0.3.0 RC6 — Misión Tierra 07

23 figuras según la guía comunitaria aportada por el coleccionista, con 14 nuevos IDs y los nueve anteriores intactos. Elektrón y Zotrón conservan los identificadores electron y zotron. Cuadrícula simplificada, contadores dinámicos y adquisiciones independientes de otras generaciones. 158 registros históricos y 155 tarjetas visibles. Imágenes locales privadas, no distribuidas por GitHub. Incluye RC5 de O3; validación física pendiente.


### v0.3.0 RC7 — checklist visual y navegación por presentación

Catálogo sin buscador interno, filtros Todas/Adquiridas/Faltantes y avance global de la generación. Mi colección conserva su búsqueda. Navegador inferior solo cuando hay más de una presentación real, por ejemplo figuras/llaveros en O2 2023. El accesorio Olorroca sigue en la cuadrícula de O2 2004. Checklist PNG local: generación completa, presentación activa (si aplica) o faltantes; estilos check y faltantes en gris. Guardado por selector Android, sin permisos nuevos ni servicios externos. No modifica adquisiciones ni admite duplicados. Las imágenes pendientes de derechos llevan aviso de revisión privada. Incluye RC5/RC6. Validación de dispositivo pendiente.


### v0.3.0 RC8 — guardar y compartir checklist

El PNG se guarda automáticamente en Descargas/Olocoons con fecha y sufijo único, después se abre el selector nativo ACTION_SEND de Android con URI de contenido y permiso temporal de lectura. Cancelar compartir no elimina el PNG. Android 10+ usa MediaStore.Downloads e IS_PENDING, sin permisos de almacenamiento; Android 8/9 solicita únicamente WRITE_EXTERNAL_STORAGE con maxSdkVersion 28 y usa MediaScannerConnection. Si no se puede compartir, se conserva el archivo guardado. Sin servicios externos ni cambios en SQLite, SAV, catálogo o imágenes. Los avisos de revisión privada permanecen. Compilación y validación física pendientes.


### v0.3.0 RC9 — Trilogía 2008 / Megacocos

21 Megacocos en el catálogo de trabajo: 19 nuevos IDs de referencia y dos existentes conservados. 177 registros históricos, 174 tarjetas visibles; Giracoons y DVD quedan pendientes de inventario. Se preservan las marcas, el guardado SAV y la generación de checklist PNG. Importar el paquete privado `trilogia-2008` y compilar con `-VistaPreviaImagenes`. La navegación por presentaciones se habilitará al incorporar otro tipo de pieza. Validación física pendiente.


### v0.3.0 RC10 — alcance clásico 2002–2010

Siete generaciones activas; 146 registros históricos del alcance y 143 tarjetas visibles. Las 31 referencias de 2023/2025 están archivadas para compatibilidad con SQLite y SAV y no se muestran ni cuentan. Se conservan sus marcas anteriores y se excluyen del empaquetado de medios. El reconocimiento fotográfico y las acciones nativas de cámara/selección de foto se retiran; la lectura de imágenes locales se mantiene para exportar checklists. Barra inferior de cuatro accesos: Generaciones, Colección, Estadísticas y Perfil. Sin cambios en guardado/compartición de PNG. Secretos del Bosque aún requiere recuperar imágenes y contrastar catálogo; Giracoons/DVD pendientes de la segunda etapa. Validación física pendiente.


### v0.3.0 RC11 — Secretos del Bosque

21 piezas según guía comunitaria: 12 pequeñas y 9 grandes, nave de Dodi incluida. Cuatro IDs de personajes exclusivos pequeños conservados, 17 nuevos y 11 IDs ambiguos/no confirmados archivados sin asignar sus marcas a tamaños. 152 registros activos (149 tarjetas visibles), 42 archivados. Checklist completo y faltantes agrupados por presentación, o selección explícita de cada tamaño. PNG guardado/compartido como antes. Ciado grande y pequeño comparten ilustración aportada, no identidad ni marca. 156 recursos visuales previstos para siete generaciones, excluidos Giracoons/DVD. Validación física pendiente.


### v0.3.0 RC12 — experiencia exclusivamente local

Retira el apartado de sincronización, su ruta y estados de cuenta no utilizados; actualiza Perfil, Ayuda y documentación de respaldos. No modifica SQLite, IDs, catálogo, imágenes, formato SAV, exportación PNG ni permisos. Incluye RC9–RC11. Pruebas físicas pendientes.


### v0.4.0 RC1 — AROMA My Profile

Perfil local con nombre opcional (hasta 60 unidades UTF-16), iniciales y fotografía seleccionada mediante ACTION_OPEN_DOCUMENT. La foto se copia y recorta al centro, se corrige la orientación EXIF cuando es compatible y se guarda como JPEG de hasta 512 px mediante AtomicFile en almacenamiento privado; se eliminan los metadatos originales. Reemplazo y eliminación independientes del nombre. Cancelar el selector no cambia la foto. El nombre se valida y persiste en SQLite. El SAV v1 conserva su formato y no incluye aún el perfil. No hay reconocimiento, captura de cámara, permisos nuevos, cuentas ni nube. Actualización in situ con la firma habitual. Pruebas Rust y Android pendientes.


### v0.4.0 RC2 — pulido AROMA

RC1 validada por el propietario. Revisión estática de interfaz: estados vacíos específicos, indicador de presentación activa, conteo de exportación y mensajes separados de adquisición y aviso visible; controles responsivos, indicadores accesibles, orden cronológico explícito y edición de nombre con Enter. Sin cambios al catálogo, SQLite, código nativo, formato SAV, imágenes ni permisos. Pruebas de renderizado lógico y sintaxis realizadas; validación visual y compilación Android pendientes.


### v0.4.0 RC3 — navegación de presentaciones sin marco

RC2 validada por el propietario salvo la preferencia visual del indicador central. Se retira el fondo y el borde visible de la cápsula central de navegación entre figuras pequeñas y grandes. Se conserva el espacio, las flechas, el texto, el progreso y los estados de navegación en ambos temas. Sin cambios funcionales, de datos, imágenes ni respaldos. Validación visual en Android pendiente.


### v0.4.0 RC4 — cápsulas flotantes de presentación

Se corrige la interpretación de RC3: el marco a retirar es la franja exterior de ancho completo, no la cápsula central. Se restauran el fondo y borde de la cápsula central y se conservan las flechas circulares. La navegación se superpone sobre el contenido, anclada encima de la barra principal, con fondo transparente y sin separador exterior; las cápsulas mantienen su área táctil. Se añade espacio de desplazamiento para acceder a la última fila. Sin cambios de datos, catálogo, perfil o respaldos. Validación visual en Android pendiente.


### v0.4.0 Stable — AROMA My Profile

RC4 validada por el propietario. Se consolida el perfil local, el pulido de AROMA y las cápsulas flotantes. Solo cambia la versión (versionCode 40005) y la documentación. Recompilación estable pendiente.


### v0.5.0 RC1 — respaldo local con perfil opcional

SAV v1 sigue disponible para exportar solo adquisiciones y para importar partidas anteriores. SAV v2 agrega `profile: {name, photo}` (JPEG base64, vacío si no hay foto); máximo de archivo 2 MB. El perfil puede excluirse durante la restauración. La foto privada existente migra a una tabla SQLite cuando se consulta; el archivo anterior solo se elimina tras confirmar la escritura. Restauración de nombre, avatar y adquisiciones mediante una única transacción. Se valida el archivo, los IDs y el JPEG (hasta 512 px); se rechazan incompatibilidades sin aplicar cambios. La copia anterior integrada conserva únicamente adquisiciones, no el perfil: exportar el perfil previo si se desea conservarlo. SAV sin cifrado, conservar en lugar seguro. Sin cuentas, nube ni nuevos permisos. Pruebas de Rust y Android pendientes de compilación local.


### v0.5.0 Stable — Local Backup

RC1 validada por el propietario. Se consolida SAV v1/v2, migración del avatar y restauración opcional del perfil. Solo cambia la versión (versionCode 50002), sus rótulos y documentación. Recompilación estable pendiente.


### v0.9.0 RC1 — auditoría de lanzamiento

Base v0.5.0 validada. Pruebas de regresión JavaScript incorporadas al Docker existente: catálogo de 149 piezas, presentaciones 12/9, checklist, iniciales, SAV v1/v2 y partidas archivadas. Compilación Rust con lockfile; verificación del APK firmado, permisos, mapa de imágenes y SHA-256 de cada recurso. En modo privado se exige cobertura de 156/156; en modo normal se permite excluir imágenes no autorizadas. Se rechazan SAV malformados y UTF-8 inválido, y se evitan callbacks sobre WebView destruida. Sin cambios a IDs, esquema, UI ni formato SAV. La auditoría no sustituye la prueba física, ni certifica seguridad o derechos de las imágenes. No se publica APK ni recursos privados.
