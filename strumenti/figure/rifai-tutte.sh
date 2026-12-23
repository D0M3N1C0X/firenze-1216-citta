#!/bin/bash
# Rifà tutte le figure dell'app (le 87 per epoca e i personaggi), una per volta, saltando quelle già rifatte dopo
# il segno (.rifatte-dal): si può interrompere e riprendere. Serve Blender come modulo Python con MPFB (vedi
# LEGGIMI). Uso: BLENDER_PY=/percorso/python LANCIA=/percorso/lancia_figure.py bash rifai-tutte.sh
set -u
# di base Blender e il lanciatore installati da citta/strumenti/installa-blender.sh (7 dicembre 2026)
BLENDER_PY=${BLENDER_PY:-${FIRENZE_BLENDER:-$HOME/.firenze/blender}/bin/python}
LANCIA=${LANCIA:-$(cd "$(dirname "$0")/.." && pwd)/lancia-blender.py}
# LOG=/percorso/file: vi finisce quel che dice Blender (per esempio le righe «BOCCA linea …» del taglio delle labbra)
cd "$(dirname "$0")"
GENTE_DIR=../../../unity/Firenze1216/Assets/Modelli/Gente
SEGNO=$GENTE_DIR/.rifatte-dal
[ -f "$SEGNO" ] || touch "$SEGNO"
for EP in 1216 1300; do
  for n in $(seq 0 86); do
    f=$(printf "%s/%s/figura-%02d.glb" $GENTE_DIR $EP $n)
    [ -f "$f" ] && [ "$f" -nt "$SEGNO" ] && continue
    GENTE=unity EPOCA=$EP "$BLENDER_PY" "$LANCIA" "$PWD/figure.py" -- $n >> "${LOG:-/dev/null}" 2>&1 || echo "figura $EP $n: errore"
    echo "fatta $EP $n"
  done
done
for n in $(seq 0 16); do
  nome=$(python3 -c "import re;s=open('figure.py').read();i=s.index('PERSONAGGI = [');print(re.findall(r\"\\(\\s*'([a-z-]+)',\s*'\", s[i:])[$n])")
  f=$GENTE_DIR/personaggi/$nome.glb
  [ -f "$f" ] && [ "$f" -nt "$SEGNO" ] && continue
  PERSONAGGI=1 "$BLENDER_PY" "$LANCIA" "$PWD/figure.py" -- $n >> "${LOG:-/dev/null}" 2>&1 || echo "personaggio $n: errore"
  echo "fatto $nome"
done
echo "tutte rifatte"
