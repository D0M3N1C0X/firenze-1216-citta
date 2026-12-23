"""Le foto dei materiali per la versione leggera (LIM, computer di scuola, telefoni).

Da public/texture/<nome>/*.jpg (2048 px) a public/texture/leggere/<nome>/*.jpg
(1024 px): un quarto della memoria grafica. Solo i materiali che la città usa
(FOTO e SECONDE in src/mondo/materiali.js). Serve Pillow.

    python3 strumenti/texture/alleggerisci.py
"""
from pathlib import Path
from PIL import Image

RADICE = Path(__file__).resolve().parents[2] / 'public' / 'texture'
FOTO = ['conci', 'pietrame', 'intonaco', 'coppi', 'terra', 'legno', 'lastre', 'ghiaia']
SECONDE = ['coppiVecchi', 'intonacoTerra', 'fango']
LATO = 1024

for nome in FOTO + SECONDE:
    for f in ['colore'] if nome in SECONDE else ['colore', 'rilievo', 'ruvidita']:
        usc = RADICE / 'leggere' / nome / f'{f}.jpg'
        usc.parent.mkdir(parents=True, exist_ok=True)
        im = Image.open(RADICE / nome / f'{f}.jpg')
        im.resize((LATO, LATO), Image.LANCZOS).save(usc, quality=86 if f == 'rilievo' else 80, optimize=True)
