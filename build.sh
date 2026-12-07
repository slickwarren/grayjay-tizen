#!/usr/bin/env bash
# Builds Grayjay.wgt for the TV from server.env (GRAYJAY_SERVER_URL, GRAYJAY_SERVER_TOKEN).
# Signs with the active Tizen security profile, as the jellyfin-tizen build does.
set -euo pipefail
cd "$(dirname "$0")"

TIZEN="${TIZEN:-$HOME/tizen-studio/tools/ide/bin/tizen}"
[ -f server.env ] || { echo "Missing server.env: copy server.env.example and fill it in." >&2; exit 1; }
set -a; . ./server.env; set +a
: "${GRAYJAY_SERVER_URL:?set GRAYJAY_SERVER_URL in server.env}"
: "${GRAYJAY_SERVER_TOKEN:?set GRAYJAY_SERVER_TOKEN in server.env}"

umask 077
node -e 'process.stdout.write("window.GRAYJAY_CONFIG = " + JSON.stringify({ serverUrl: process.argv[1], token: process.argv[2] }) + ";\n")' \
    "$GRAYJAY_SERVER_URL" "$GRAYJAY_SERVER_TOKEN" > config.js

rm -rf .buildResult Grayjay.wgt
"$TIZEN" build-web -e ".*" -e "*.example" -e "*.example.js" -e build.sh -e README.md -e server.env -e "*.wgt"
"$TIZEN" package -t wgt -o . -- .buildResult
mv -f ./*.wgt Grayjay.wgt 2>/dev/null || true
echo "Built $(pwd)/Grayjay.wgt"
echo "Install: $TIZEN install -n Grayjay.wgt -s <tv-ip>:26101"
