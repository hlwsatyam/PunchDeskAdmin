#!/usr/bin/env bash
# Quick-start helper for PunchDesk Mobile
# Usage:
#   ./build.sh install   - install deps
#   ./build.sh dev       - start expo dev server (scan QR with Expo Go)
#   ./build.sh apk       - cloud-build APK via EAS
#   ./build.sh local-apk - local build (requires Android Studio)

set -e
cd "$(dirname "$0")"

case "$1" in
  install)
    echo "📦 Installing dependencies..."
    yarn install
    echo "✅ Done. Next: ./build.sh dev"
    ;;
  dev)
    echo "🚀 Starting Expo dev server..."
    echo "📱 Install 'Expo Go' from Play Store, scan the QR code that appears"
    npx expo start
    ;;
  apk)
    echo "☁️  Cloud APK build via EAS..."
    if ! command -v eas &> /dev/null; then
      echo "Installing EAS CLI..."
      npm install -g eas-cli
    fi
    echo "👉 If first time: run 'eas login' then 'eas build:configure'"
    eas build -p android --profile preview
    ;;
  local-apk)
    echo "🔨 Local APK build (requires Android SDK + Gradle)..."
    npx expo prebuild -p android --clean
    cd android && ./gradlew assembleRelease
    echo "✅ APK at: android/app/build/outputs/apk/release/app-release.apk"
    ;;
  *)
    echo "PunchDesk Mobile build helper"
    echo "Usage: ./build.sh {install|dev|apk|local-apk}"
    exit 1
    ;;
esac
