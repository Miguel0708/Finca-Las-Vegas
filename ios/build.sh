#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
app="$tmp/Payload/Finca.app"
mkdir -p "$app"
cp assets/{index.html,cloud.js,grano.png,intro.js} ios/phone.js "$app/"
sed -i '' 's/Versión 1.7.1/Versión 1.8.0 · iPhone/' "$app/cloud.js"
cp ios/Info.plist "$app/"
plutil -lint "$app/Info.plist"
for size in 120 180; do sips -s format png -z "$size" "$size" ios/Icon.png --out "$app/Icon$size.png"; done
xcrun --sdk iphoneos clang -arch arm64 -miphoneos-version-min=16.0 -fobjc-arc -Os -Wl,-no_adhoc_codesign -framework CoreGraphics -framework Foundation -framework UIKit -framework WebKit -framework LocalAuthentication -framework UserNotifications ios/main.m -o "$app/Finca"
file "$app/Finca" | grep arm64
(cd "$tmp" && zip -qr FincaLasVegas.ipa Payload)
cp "$tmp/FincaLasVegas.ipa" .
unzip -t FincaLasVegas.ipa
