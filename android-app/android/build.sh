#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SDK="${ANDROID_JAR:?}";BT="${ANDROID_BUILD_TOOLS:?}";KEY="${LOCALAI_KEYSTORE:?}";PASS="${LOCALAI_PASSFILE:?}";WORK="$(mktemp -d)";trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK/assets/web" "$WORK/classes" "$WORK/dex" "$WORK/gen"
cp -a "$ROOT/web/." "$WORK/assets/web/"
"$BT/aapt2" compile --dir "$ROOT/android/res" -o "$WORK/res.zip"
"$BT/aapt2" link -I "$SDK" --manifest "$ROOT/android/AndroidManifest.xml" --java "$WORK/gen" -A "$WORK/assets" -o "$WORK/base.apk" "$WORK/res.zip"
if [[ -n "${ECJ_JAR:-}" ]];then java -jar "$ECJ_JAR" -1.8 -proc:none -bootclasspath "$SDK:$BT/core-lambda-stubs.jar" -d "$WORK/classes" $(find "$ROOT/android/src" "$WORK/gen" -name '*.java');else javac -source 8 -target 8 -bootclasspath "$SDK:$BT/core-lambda-stubs.jar" -d "$WORK/classes" $(find "$ROOT/android/src" "$WORK/gen" -name '*.java');fi
(cd "$WORK/classes" && zip -q -r "$WORK/classes.zip" .)
"$BT/d8" --min-api 26 --lib "$SDK" --output "$WORK/dex" "$WORK/classes.zip"
cp "$WORK/base.apk" "$WORK/unsigned.apk";(cd "$WORK/dex" && zip -q -j "$WORK/unsigned.apk" classes.dex)
"$BT/zipalign" -f -p 4 "$WORK/unsigned.apk" "$WORK/aligned.apk"
OUT="${1:-$ROOT/VL-YourGPT-Android-v1.0.4.apk}"
"$BT/apksigner" sign --ks "$KEY" --ks-key-alias local-ai-chat --ks-pass "file:$PASS" --v4-signing-enabled false --out "$OUT" "$WORK/aligned.apk"
"$BT/apksigner" verify --verbose --print-certs "$OUT"
"$BT/zipalign" -c -p 4 "$OUT";sha256sum "$OUT"
