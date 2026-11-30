#!/usr/bin/env bash
# Full screenshot matrix for the unslop verification.
#   bash scripts/unslop/matrix.sh <outdir> <lang> <theme> <width> <height>
# Captures patient routes and doctor routes (forced full loads so the session store hydrates).
set -euo pipefail
OUT="$1"; LANG_="$2"; THEME="${3:-light}"; W="${4:-1440}"; H="${5:-900}"
mkdir -p "$OUT"
BASE="http://localhost:3000"; V=0
AB="agent-browser --session matrix-$LANG_-$THEME-$W"
nav() { V=$((V+1)); $AB open "$BASE/?v=$V#$1" >/dev/null; }
shot() { $AB wait --load networkidle >/dev/null 2>&1 || true; $AB wait 700 >/dev/null; $AB screenshot "$OUT/$1.png" --full >/dev/null; }
login() { # login <role> <email> <password>
  $AB eval "(async()=>{const r=await fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({role:'$1',email:'$2',password:'$3'})});const j=await r.json();sessionStorage.setItem('hb-session',JSON.stringify({state:{user:j.user,token:j.token,expiresAt:j.expiresAt},version:0}));return 'ok'})()" >/dev/null
}
logout() { $AB eval "sessionStorage.removeItem('hb-session')" >/dev/null; }

$AB close >/dev/null 2>&1 || true
$AB set viewport "$W" "$H" >/dev/null
if [ "$THEME" = "dark" ]; then $AB set media dark >/dev/null; else $AB set media light >/dev/null; fi

nav "/"
$AB storage local set hb-lang "{\"state\":{\"lang\":\"$LANG_\"},\"version\":0}" >/dev/null

# public
logout; nav "/"; shot "landing"
nav "/login"; shot "login"
nav "/register"; shot "register"

# patient
login PATIENT ahmed.elsayed@healthandbeyond.xyz Patient@123
nav "/dashboard"; shot "p-dashboard"
nav "/records"; shot "p-records"
nav "/doctors"; shot "p-doctors"
nav "/campaigns"; shot "p-campaigns"
nav "/notifications"; shot "p-notifications"
nav "/notifications?tab=requests"; shot "p-requests"
nav "/profile"; shot "p-profile"
logout

# doctor
login DOCTOR mohamed.alhassan@healthandbeyond.xyz Doctor@123
nav "/dashboard"; shot "d-dashboard"
nav "/records"; shot "d-records"
nav "/records/new"; shot "d-add-record"
nav "/scan"; shot "d-scan"
nav "/profile"; shot "d-profile"
logout
$AB close >/dev/null
echo "done -> $OUT ($(ls "$OUT" | wc -l) files)"
