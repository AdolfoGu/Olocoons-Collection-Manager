# Olocoons Collection Manager

**Classic Edition · v1.0.0**

Administrador de colecciones Olocoons para Android, dedicado a las generaciones clásicas de 2002 a 2010. Una aplicación autónoma, privada y sin conexión, creada por [AdolfoGu](https://github.com/AdolfoGu).

![Android 8+](https://img.shields.io/badge/Android-8%2B-3DDC84?logo=android&logoColor=white)
![Rust](https://img.shields.io/badge/Rust-Nativo-CE422B?logo=rust&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-Local-003B57?logo=sqlite&logoColor=white)
![Version](https://img.shields.io/badge/Versi%C3%B3n-1.0.0-006B57)
![Offline](https://img.shields.io/badge/Modo-Offline-006B57)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

## Descargar

| Plataforma | Paquete | Requisitos |
| --- | --- | --- |
| Android | [Descargar APK v1.0.0](https://github.com/AdolfoGu/Olocoons-Collection-Manager/releases/download/v1.0.0/Olocoons-Collection-Manager-v1.0.0-Android.apk) | Android 8.0 (API 26) o superior, ARM64 o x86-64 |

[Ver release v1.0.0](https://github.com/AdolfoGu/Olocoons-Collection-Manager/releases/tag/v1.0.0) · [Verificar SHA-256](https://github.com/AdolfoGu/Olocoons-Collection-Manager/releases/download/v1.0.0/Olocoons-Collection-Manager-v1.0.0-Android.apk.sha256)

Instala el APK directamente en tu dispositivo Android. Si actualizas desde una versión anterior, exporta primero tu partida SAV. Los recursos de revisión privada no están autorizados para distribución pública.

## Características

- Catálogo de siete generaciones con 149 piezas visibles, organizado por presentación cuando corresponde.
- Marca o desmarca una pieza con un toque; filtra las adquiridas y faltantes.
- Consulta tu colección, busca por nombre y revisa estadísticas generales y por generación.
- Genera checklists PNG completos, por presentación o de faltantes; guárdalos en Descargas/Olocoons y compártelos.
- Personaliza el nombre y la fotografía de perfil; ambos permanecen en el dispositivo.
- Exporta e importa partidas SAV v1 (colección) y v2 (colección y perfil opcional), con revisión y confirmación antes de restaurar.
- Interfaz AROMA con temas claro, oscuro y del sistema.

No hay registro, autenticación, reconocimiento fotográfico, servidor, sincronización remota ni permiso INTERNET. Los enlaces externos y las aplicaciones elegidas para compartir pueden requerir conexión.

<p align="center"><img width="290" alt="Screenshot_20261222-093745_Olocoons" src="https://github.com/user-attachments/assets/483e442f-1d14-42c7-983e-6016129e8ca4" /></p>

## Catálogo clásico

| Año | Generación | Piezas |
| --- | --- | ---: |
| 2002 | Olorocos | 20 |
| 2004 | Olocoons O2 | 21 |
| 2005 | Olocoons H2O | 20 |
| 2006 | Olocoons O3 | 23 |
| 2007 | Misión Tierra 07 | 23 |
| 2008 | Trilogía Olocoons (Megacocos) | 21 |
| 2010 | Secretos del Bosque (12 pequeñas y 9 grandes) | 21 |
| | **Total** | **149** |

La edición clásica excluye los relanzamientos posteriores a 2010 y no incluye Giracoons ni DVD promocionales de 2008. El inventario se basa en referencias históricas y guías comunitarias; no constituye un catálogo oficial. Se conservan IDs históricos para importar partidas antiguas sin asignar marcas ambiguas automáticamente.

## Arquitectura

| Capa | Tecnología |
| --- | --- |
| Núcleo y persistencia | Rust, rusqlite, SQLite |
| Android | Java, JNI, WebView local |
| Interfaz | HTML, CSS, JavaScript · AROMA |
| Compilación | Docker, Gradle, Android SDK 35, NDK 28.2 |
| Compatibilidad | Android 8.0+ (API 26), arm64-v8a y x86_64 |

El catálogo está integrado en el APK. Las adquisiciones, preferencias y el perfil se almacenan localmente en SQLite privado. Los archivos SAV son copias portátiles sin cifrado: guárdalos en una ubicación segura y exporta una partida antes de desinstalar o cambiar de dispositivo.

## Compilar en Windows

Requisitos: Git, PowerShell y Docker Desktop en modo contenedores Linux. La primera preparación de la imagen de compilación requiere conexión a internet y aceptación de las licencias del SDK.

```powershell
git clone https://github.com/AdolfoGu/Olocoons-Collection-Manager.git
cd Olocoons-Collection-Manager
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\compilar-android.ps1
```

La compilación normal incluye únicamente recursos locales aprobados. Si no están disponibles, muestra marcadores de posición.

### Compilación de revisión privada con imágenes

Si dispones de los paquetes privados de imágenes y sus manifiestos, coloca `media-local` en la raíz del repositorio:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\compilar-android.ps1 -VistaPreviaImagenes
```

Esta modalidad requiere cobertura de las 156 asociaciones (149 piezas y siete portadas) y no está autorizada para distribución pública. Una asociación puede compartir archivo físico con otra.

| Modalidad | Salida |
| --- | --- |
| Normal | `dist/android/Olocoons.apk` |
| Revisión privada | `dist/android/preview/Olocoons.apk` |

Cada compilación genera también `Olocoons.apk.sha256`. Conserva la firma local en `%LOCALAPPDATA%\Olocoons-Collection-Manager\android-firma` para instalar futuras actualizaciones sin desinstalar. No publiques la firma. Los APK son compilaciones firmadas para instalación local, no una publicación de Play Store.

## Calidad y mantenimiento

La compilación ejecuta pruebas de medios, regresión JavaScript, pruebas Rust con Cargo.lock, lint Android, comprobación de firma y alineación, ABIs, permisos y hashes de recursos empaquetados. Solo copia una APK nueva si pasan los controles; si falla, una APK anterior podría seguir en la carpeta de salida.

La v0.9.0 RC1 y la compilación final v1.0.0 fueron validadas por el propietario. La edición estable se publicó en GitHub Releases con su APK y archivo SHA-256. Esta validación no certifica todos los dispositivos Android ni los derechos de redistribución de recursos de terceros.

- [Checklist de lanzamiento](docs/release-checklist.md)
- [Gestión de imágenes locales](docs/catalog-media.md)
- [Auditoría de catálogo](docs/catalog-audit.md)
- [Historial de cambios](CHANGELOG.md)

## Licencia y créditos

El código y la documentación originales que el mantenedor tiene derecho a licenciar se publican bajo la [licencia MIT](LICENSE), para que la comunidad pueda utilizarlos, modificarlos y compartirlos conservando los avisos de copyright y licencia. Consulta [NOTICE.md](NOTICE.md) para conocer los límites relativos a recursos de terceros.

Proyecto independiente de coleccionismo, sin afiliación oficial con Grupo Bimbo, Marinela ni los titulares de Olocoons. Las marcas y personajes pertenecen a sus respectivos titulares. Los recursos visuales privados no forman parte del repositorio; su inclusión en una compilación local no acredita autorización para redistribuirlos. Las dependencias mantienen sus licencias respectivas. La licencia MIT no se extiende a marcas, personajes, diseños, fotografías, ilustraciones, datos externos ni demás recursos de terceros. Revisar los derechos y créditos antes de distribuir cualquier APK.

## Estado del proyecto

Classic Edition v1.0.0 cierra el alcance funcional de 2002–2010. No se prevé incorporar cuentas, nube ni generaciones posteriores en esta edición.
