#!/usr/bin/env bash
# Capture app screenshots for the unslop work (before/after).
#   bash scripts/unslop/shots.sh <outdir> [w] [h] [dark]
# Pages: landing, login, dashboard, doctors, profile — EN then AR (patient session).
set -euo pipefail
OUT="$1"; W="${2:-1440}"; H="${3:-900}"; DARK="${4:-0}"
mkdir -p "$OUT"
BASE="http://localhost:3000"
V=0
nav() { V=$((V+1)); $AB open "$BASE/?v=$V#$1" >/dev/null; }
AB="agent-browser --session shots"

shot() { # shot <name>
  $AB wait --load networkidle >/dev/null 2>&1 || true
  $AB wait 900 >/dev/null
  $AB screenshot "$OUT/$1.png" --full >/dev/null
  echo "  saved $1"
}

$AB close >/dev/null 2>&1 || true
$AB set viewport "$W" "$H" >/dev/null
if [ "$DARK" = "1" ]; then $AB set media dark >/dev/null; else $AB set media light >/dev/null; fi

# English
nav "/"
$AB storage local set hb-lang '{"state":{"lang":"en"},"version":0}' >/dev/null
nav "/"; shot "en-landing"
nav "/login"; shot "en-login"

# Patient session via API (sessionStorage key hb-session)
$AB eval "(async()=>{const r=await fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({role:'PATIENT',email:'ahmed.elsayed@healthandbeyond.xyz',password:'Patient@123'})});const j=await r.json();sessionStorage.setItem('hb-session',JSON.stringify({state:{user:j.user,token:j.token,expiresAt:j.expiresAt},version:0}));return 'ok '+j.user.name})()" >/dev/null
nav "/dashboard"; shot "en-dashboard"
nav "/doctors"; shot "en-doctors"
nav "/profile"; shot "en-profile"

# Arabic
$AB storage local set hb-lang '{"state":{"lang":"ar"},"version":0}' >/dev/null
$AB eval "sessionStorage.removeItem('hb-session')" >/dev/null
nav "/"; shot "ar-landing"
$AB eval "sessionStorage.removeItem('hb-session')" >/dev/null
nav "/login"; shot "ar-login"
$AB eval "(async()=>{const r=await fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({role:'PATIENT',email:'ahmed.elsayed@healthandbeyond.xyz',password:'Patient@123'})});const j=await r.json();sessionStorage.setItem('hb-session',JSON.stringify({state:{user:j.user,token:j.token,expiresAt:j.expiresAt},version:0}));return 'ok'})()" >/dev/null
nav "/dashboard"; shot "ar-dashboard"
nav "/doctors"; shot "ar-doctors"
nav "/profile"; shot "ar-profile"
$AB close >/dev/null
echo "done -> $OUT"
