#!/usr/bin/env bash
set -euo pipefail
cd /work
python3 -m unittest discover -s scripts -p 'test_catalog_media.py'
node --check android/app/src/main/assets/app.js
node scripts/test_aroma.cjs
media_args=()
if [[ "${OLOCOONS_PREVIEW:-0}" == 1 ]]; then media_args+=(--preview); fi
python3 scripts/catalog_media.py pack --root /media --catalog data/catalog.json --output android/app/src/main/assets "${media_args[@]}"
cargo test --locked
cargo ndk -t arm64-v8a -t x86_64 --platform 26 -o android/app/src/main/jniLibs build --release --locked
gradle -p android --no-daemon assembleDebug lintDebug
apk=android/app/build/outputs/apk/debug/app-debug.apk
apksigner verify --verbose "$apk"
zipalign -c -P 16 4 "$apk"
python3 scripts/verify_apk.py "$apk" "${media_args[@]}"
permissions="$(aapt dump permissions "$apk")"
printf '%s\n' "$permissions"
if grep -Eq "android[.]permission[.](INTERNET|CAMERA|READ_MEDIA_[A-Z_]+|READ_EXTERNAL_STORAGE)" <<< "$permissions"; then
  echo "Permiso no permitido para Classic Local Edition" >&2; exit 1
fi
for abi in arm64-v8a x86_64; do
  unzip -Z1 "$apk" | grep -Fx "lib/$abi/libolocoons_collection_manager.so"
done
cp "$apk" /output/Olocoons.apk
(cd /output && sha256sum Olocoons.apk > Olocoons.apk.sha256)
