#!/bin/bash
# Installa quello che serve agli strumenti 3D del progetto (figure, animali, attrezzi, case, monumenti…), senza
# l'applicazione Blender (7 dicembre 2026):
#   - Blender 4.5.4 come modulo Python (bpy), in un ambiente Python 3.11 tutto suo
#   - l'estensione MPFB 2.0.18 (MakeHuman per Blender) da extensions.blender.org
#   - le risorse libere di MakeHuman (CC0: corpi, occhi, capelli, sopracciglia, ciglia, denti…)
# Dove: $FIRENZE_BLENDER (di base ~/.firenze/blender) per Python; MPFB e risorse dove Blender 4.5 le cerca
# (~/.config/blender/4.5/extensions/…). Rifarlo non fa danni: salta ciò che c'è già.
#   bash citta/strumenti/installa-blender.sh
# Poi: $FIRENZE_BLENDER/bin/python citta/strumenti/lancia-blender.py citta/strumenti/figure/figure.py -- 0
set -euo pipefail
QUI=$(cd "$(dirname "$0")" && pwd)
DOVE=${FIRENZE_BLENDER:-$HOME/.firenze/blender}
BPY=4.5.4
MPFB_URL=https://extensions.blender.org/download/sha256:c075b3e9b94b8e5556a5f03f4653602d02ea306de08126e8f55ed6dee28a2dad/add-on-mpfb-v2.0.18.zip
RISORSE_URL=https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip
EXT=$HOME/.config/blender/4.5/extensions
MPFB=$EXT/user_default/mpfb
DATI=$EXT/.user/user_default/mpfb/data

PY=$(command -v python3.11 || true)
[ -n "$PY" ] || { echo "Serve Python 3.11 (bpy $BPY è fatto per lui): apt install python3.11 python3.11-venv, o brew install python@3.11"; exit 1; }
if [ ! -x "$DOVE/bin/python" ]; then echo "• ambiente Python in $DOVE"; "$PY" -m venv "$DOVE"; fi
if ! "$DOVE/bin/python" -c "import bpy; assert bpy.app.version_string.startswith('$BPY')" 2>/dev/null; then
  echo "• Blender $BPY come modulo (circa 300 MB)"; "$DOVE/bin/pip" install -q --upgrade pip; "$DOVE/bin/pip" install -q "bpy==$BPY" mido
fi
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
if [ ! -f "$MPFB/blender_manifest.toml" ]; then
  echo "• MPFB 2.0.18"; mkdir -p "$MPFB"; curl -fsSL --retry 6 --retry-delay 5 --retry-all-errors "$MPFB_URL" -o "$T/mpfb.zip"; (cd "$MPFB" && unzip -q -o "$T/mpfb.zip")
fi
if [ ! -d "$DATI/proxymeshes" ]; then
  echo "• risorse di MakeHuman (CC0, circa 600 MB)"; mkdir -p "$DATI"; curl -fsSL --retry 6 --retry-delay 5 --retry-all-errors "$RISORSE_URL" -o "$T/risorse.zip"
  mkdir -p "$T/r" && (cd "$T/r" && unzip -q "$T/risorse.zip")
  # dentro lo zip le cartelle (hair, eyes, proxymeshes…) stanno in una sottocartella: si cerca quella che le contiene
  R=$(dirname "$(find "$T/r" -maxdepth 4 -type d -name proxymeshes | head -1)")
  cp -r "$R"/. "$DATI"/
fi
echo "• prova"
"$DOVE/bin/python" - <<'PY'
import bpy, addon_utils
addon_utils.enable('bl_ext.user_default.mpfb', default_set=True)
from bl_ext.user_default.mpfb.services.locationservice import LocationService
import os
d = LocationService.get_user_data('proxymeshes')
print('Blender', bpy.app.version_string, '· MPFB acceso · corpi:', len(os.listdir(d)))
os._exit(0)
PY
echo "Pronto. Lanciare gli strumenti con: $DOVE/bin/python $QUI/lancia-blender.py <script> [-- argomenti]"
