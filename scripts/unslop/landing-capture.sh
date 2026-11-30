#!/usr/bin/env bash
# Capture the landing page in several variants.
#   bash scripts/unslop/landing-capture.sh <outdir>
set -euo pipefail
OUT="$1"; mkdir -p "$OUT"
BASE="http://localhost:3000"
AB="agent-browser --session land-after"
V=0

nav() { V=$((V+1)); $AB open "$BASE/?v=$V#/" >/dev/null; }
shot() {
  $AB wait --load networkidle >/dev/null 2>&1 || true
  $AB wait 800 >/dev/null
  $AB eval "document.querySelectorAll('nextjs-portal').forEach(function(e){e.remove()})" >/dev/null 2>&1 || true
  $AB screenshot "$OUT/$1.png" --full >/dev/null
}

$AB close >/dev/null 2>&1 || true

# English desktop light
$AB set viewport 1280 900 >/dev/null
$AB set media light >/dev/null
nav "/"
$AB storage local set hb-lang '{"state":{"lang":"en"},"version":0}' >/dev/null
$AB eval "sessionStorage.removeItem('hb-session')" >/dev/null
nav "/"; shot "en-desktop-light"

# English mobile light
$AB set viewport 390 844 >/dev/null
nav "/"; shot "en-mobile-light"

# Arabic desktop light
$AB set viewport 1280 900 >/dev/null
$AB storage local set hb-lang '{"state":{"lang":"ar"},"version":0}' >/dev/null
nav "/"; shot "ar-desktop-light"

# Arabic mobile light
$AB set viewport 390 844 >/dev/null
nav "/"; shot "ar-mobile-light"

# English desktop dark
$AB set viewport 1280 900 >/dev/null
$AB storage local set hb-lang '{"state":{"lang":"en"},"version":0}' >/dev/null
$AB set media dark >/dev/null
nav "/"; shot "en-desktop-dark"

$AB close >/dev/null
echo "saved -> $OUT"
