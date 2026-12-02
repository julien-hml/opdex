#!/usr/bin/env bash
# Builds build/OPdex.ipa, a Release build of the iOS app to sideload with
# SideStore (or AltStore / Sideloadly). macOS with Xcode and CocoaPods only.
#
# The app is left unsigned: SideStore signs it with your own Apple ID when it
# installs it, so no Apple Developer account or Xcode team is needed here.
# The JS bundle is embedded, so the app runs without Metro.
#
#   pnpm ipa:mobile
#   EXPO_PUBLIC_API_URL=https://… pnpm ipa:mobile   # another API than production
set -euo pipefail

cd "$(dirname "$0")/.."

if [[ "$(uname -s)" != "Darwin" ]]; then
  echo "build-ipa: iOS builds need macOS with Xcode." >&2
  exit 1
fi
for tool in xcodebuild pod; do
  if ! command -v "$tool" >/dev/null; then
    echo "build-ipa: '$tool' not found (install Xcode and CocoaPods)." >&2
    exit 1
  fi
done

echo "API: ${EXPO_PUBLIC_API_URL:-https://opdex.zweird.workers.dev (production)}"

# ios/ is generated (gitignored): regenerate it from app.json every time.
CI=1 npx expo prebuild --platform ios --clean

workspace=$(find ios -maxdepth 1 -name '*.xcworkspace' | head -n 1)
scheme=$(basename "$workspace" .xcworkspace)
derived=build/derived-data
log=build/xcodebuild.log
mkdir -p build
echo "Building with Xcode, a few minutes (log: $(pwd)/$log)…"

# Xcode's summary only names the failed phase: keep the whole log and show
# its errors (a failed JS bundle prints them above the summary).
if ! xcodebuild \
  -workspace "$workspace" \
  -scheme "$scheme" \
  -configuration Release \
  -sdk iphoneos \
  -destination 'generic/platform=iOS' \
  -derivedDataPath "$derived" \
  CODE_SIGNING_ALLOWED=NO \
  CODE_SIGNING_REQUIRED=NO \
  CODE_SIGN_IDENTITY="" \
  build >"$log" 2>&1; then
  echo "build-ipa: the Xcode build failed. Errors from $(pwd)/$log:" >&2
  # Diagnostics only, not the compiler command lines that mention "error".
  grep -nE "^error:|: error: |^ +ERROR |Error: |Cannot find module|BUILD FAILED" "$log" |
    cut -c 1-300 | tail -n 40 >&2 || true
  exit 1
fi

app="$derived/Build/Products/Release-iphoneos/$scheme.app"
if [[ ! -d "$app" ]]; then
  echo "build-ipa: $app was not built." >&2
  exit 1
fi

# An .ipa is a zip with the app under Payload/.
staging=build/ipa
rm -rf "$staging" "build/$scheme.ipa"
mkdir -p "$staging/Payload"
cp -R "$app" "$staging/Payload/"
(cd "$staging" && zip -qry "../$scheme.ipa" Payload)
rm -rf "$staging"

echo "Built $(pwd)/build/$scheme.ipa"
echo "Send it to the iPhone (AirDrop, Files), then SideStore > My Apps > +."
