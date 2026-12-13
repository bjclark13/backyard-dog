#!/bin/sh
# Copies the web game into the app, without the lines marked web-only, then adds the app's own files.
set -eu
out="$TARGET_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH/web"
mkdir -p "$out"
sed -e '/web-only/d' -e 's#<script src="touch.js"></script>#&<script src="app.js"></script>#' "$SRCROOT/../index.html" > "$out/index.html"
cp "$SRCROOT/../game.js" "$SRCROOT/../touch.js" "$SRCROOT/../PressStart2P.ttf" "$out/"
cp "$SRCROOT/web/hero.js" "$SRCROOT/web/app.js" "$out/"
cp "$SRCROOT/../godot/fonts/OFL.txt" "$out/"
