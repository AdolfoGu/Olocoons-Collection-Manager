# Olocoons Collection Manager

APK autónomo para Android. Núcleo Rust y SQLite, integración JNI/WebView, interfaz AROMA. Sin servidor web, permisos de internet ni GitHub Actions.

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

Esta base todavía requiere compilación y prueba física. No es una publicación de Play Store. El target SDK 34 es provisional para la prueba inicial; compile SDK 35. Cargo.lock pendiente de fijar tras la primera resolución local.

## Siguiente etapa

Auditar generaciones y figuras, recuperar imágenes autorizadas, completar adquisiciones y respaldo SAV.
