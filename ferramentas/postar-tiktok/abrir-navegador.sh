#!/usr/bin/env bash
# Opens Brave with the dedicated TikTok profile and the CDP port bound to localhost, so
# postar.mjs can attach videos with Playwright (setInputFiles) without the native file dialog.
# Chrome/Brave 136+ ignore --remote-debugging-port on the default profile, hence --user-data-dir.
set -euo pipefail
NAVEGADOR="${NAVEGADOR:-/usr/bin/brave-browser}"
PORTA="${PORTA_CDP_TIKTOK:-9222}"
PERFIL="${PERFIL_TIKTOK:-$HOME/.config/brave-tiktok}"
if curl -s -m 2 "http://127.0.0.1:${PORTA}/json/version" >/dev/null; then
  echo "Navegador já está aberto na porta ${PORTA}."; exit 0
fi
mkdir -p "$PERFIL"
nohup "$NAVEGADOR" --remote-debugging-port="$PORTA" --remote-debugging-address=127.0.0.1 \
  --user-data-dir="$PERFIL" --no-first-run --window-size=1400,1000 \
  "https://www.tiktok.com/tiktokstudio/upload" >/dev/null 2>&1 &
for _ in $(seq 1 30); do
  curl -s -m 1 "http://127.0.0.1:${PORTA}/json/version" >/dev/null && { echo "Navegador aberto (perfil ${PERFIL}, porta ${PORTA})."; exit 0; }
  sleep 0.5
done
echo "ERRO: o navegador não respondeu na porta ${PORTA}." >&2; exit 1
