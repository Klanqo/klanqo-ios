#!/usr/bin/env bash
# Bouwt de iPhone-app ZONDER handtekening (Klanqo.ipa). Draait op een Mac met Xcode, bijvoorbeeld GitHub Actions
# (zie .github/workflows/ios.yml). De server ondertekent hem daarna zelf voor de iPhones van je vrienden.
set -euo pipefail
cd "$(dirname "$0")"
VERSIE="${VERSIE:-1.$(date -u +%y%m%d).$((10#$(date -u +%H%M)))}"
CODE="${CODE:-$(( $(date -u +%s) / 60 ))}"

echo "==> iPhone-project maken"
npm ci --no-audit --no-fund
rm -rf ios
npx cap add ios
node aanpassen.js
npx cap sync ios

echo "==> Bouwen ($VERSIE)"
cd ios/App
xcodebuild -project App.xcodeproj -scheme App -configuration Release -sdk iphoneos \
  -destination 'generic/platform=iOS' -archivePath "$PWD/build/App.xcarchive" \
  MARKETING_VERSION="$VERSIE" CURRENT_PROJECT_VERSION="$CODE" \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY="" DEVELOPMENT_TEAM="" \
  archive | tail -n 30

echo "==> Inpakken"
rm -rf Payload && mkdir Payload
cp -R build/App.xcarchive/Products/Applications/App.app Payload/
rm -f ../../Klanqo.ipa
zip -qry ../../Klanqo.ipa Payload
cd ../..
ls -la Klanqo.ipa
echo "==> Klaar: zet Klanqo.ipa in server/ios-basis/ van Klanqo"
