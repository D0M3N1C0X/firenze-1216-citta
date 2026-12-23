#!/bin/sh
# La città ha una fonte sola: citta/ in questo repository privato. Il
# repository pubblico ne è la copia pubblicata. Questo controllo trova le
# modifiche fatte direttamente nel pubblico e mai riportate qui: alla
# prossima pubblicazione andrebbero perse.
#
#   sh citta/scripts/controlla-pubblico.sh [commit del pubblico, già scaricato]
#
# Ogni file che nel pubblico è diverso da citta/ deve avere la sua versione
# pubblica già passata dalla storia privata (cioè qui è più nuovo). Se è stato
# unito a mano con modifiche private, quella versione non compare mai tale e
# quale: si dichiara in scripts/gia-riportati.txt, una riga «impronta file».
set -e
cd "$(git rev-parse --show-toplevel)"
PUBBLICO=https://github.com/D0M3N1C0X/firenze-1216-citta.git
if [ -n "${1:-}" ]; then BASE=$1; else git fetch -q "$PUBBLICO" main; BASE=$(git rev-parse FETCH_HEAD); fi
ELENCO=citta/scripts/gia-riportati.txt

PERSI=""
for f in $(git diff --name-only --diff-filter=AM HEAD:citta "$BASE^{tree}"); do
  PUB=$(git rev-parse "$BASE:$f")
  grep -q "^$PUB " "$ELENCO" 2>/dev/null && continue
  VISTO=""
  for c in $(git log --format=%H -- "citta/$f"); do
    [ "$(git rev-parse -q --verify "$c:citta/$f" 2>/dev/null)" = "$PUB" ] && { VISTO=1; break; }
  done
  [ -z "$VISTO" ] && PERSI="$PERSI
  $PUB $f"
done
if [ -n "$PERSI" ]; then
  echo "Il repository pubblico ha versioni che in citta/ non ci sono:$PERSI" >&2
  echo "Riportale in citta/ (git show $BASE:<file>) e fai il commit. Se le hai unite a mano" >&2
  echo "con le modifiche private, aggiungi le righe qui sopra a $ELENCO." >&2
  exit 1
fi
echo "citta/ contiene tutto ciò che è nel repository pubblico"
