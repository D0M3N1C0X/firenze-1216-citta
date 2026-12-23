#!/usr/bin/env python3
# =====================================================================
# LE VOCI REGISTRATE NEL GIOCO (30 novembre 2026)
#
#   python3 importa.py <cartella delle registrazioni> <it|en> [--prova]
#
# Prende le registrazioni di chi ha letto il copione (storia/voci/copione-voci-*.html) e le mette nel gioco, una per
# battuta, in unity/Firenze1216/Assets/Resources/Voci/<lingua>/<codice>.wav: Voce.cs le suona al posto della voce
# dell'iPad, e la bocca segue il volume vero. Accetta due modi (anche mescolati), in qualunque formato che ffmpeg legge
# (m4a del telefono, mp3, wav…):
#   - un file per battuta, chiamato con il suo codice:   I2a-1-2.m4a
#   - un file per voce, chiamato con il nome della voce: cilia.m4a   — tutte le battute di quella voce in ordine, con
#     un silenzio di almeno un secondo fra l'una e l'altra: lo strumento lo taglia dove c'è silenzio. Se i pezzi sono
#     più delle battute (una battuta ripetuta), non indovina: scrive i pezzi numerati in <cartella>/da-controllare/ e
#     dice quali sono, perché si scelga a mano.
# Ogni battuta: mono, 44,1 kHz, volume pari per tutte (−16 LUFS, come la voce parlata dei podcast), silenzi in testa e
# in coda tolti, un decimo di secondo di respiro. Alla fine dice per ogni voce quante battute ci sono e quali mancano.
# Con --prova non scrive niente nel gioco: dice soltanto che cosa farebbe.
# Serve ffmpeg. Le battute le dà storia/voci/battute.json (npm run voci).
# =====================================================================
import json, os, re, subprocess, sys, shutil

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.abspath(os.path.join(QUI, '..', '..', '..'))
BATTUTE = os.path.join(RADICE, 'storia', 'voci', 'battute.json')
GIOCO = os.environ.get('VOCI_USCITA') or os.path.join(RADICE, 'unity', 'Firenze1216', 'Assets', 'Resources', 'Voci')      # VOCI_USCITA: per provare altrove
SUONI = ('.m4a', '.mp3', '.wav', '.aac', '.ogg', '.flac', '.caf', '.aiff', '.aif', '.opus', '.webm')
CODICE = re.compile(r'^[A-Z]+[0-9]*[a-z]?-\d+-\d+$')


def silenzi(f, soglia=-38, durata=1.0):
    """I tratti di silenzio di un file: [(inizio, fine)] in secondi, e la durata del file."""
    p = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', f'silencedetect=noise={soglia}dB:d={durata}', '-f', 'null', '-'],
                       capture_output=True, text=True)
    t = p.stderr
    inizi = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', t)]
    fini = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', t)]
    m = re.search(r'Duration: (\d+):(\d+):([\d.]+)', t)
    tot = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3)) if m else 0
    while len(fini) < len(inizi): fini.append(tot)
    return list(zip(inizi, fini)), tot


def pezzi(f):
    """I tratti di voce fra un silenzio e l'altro (più lunghi di un terzo di secondo)."""
    ss, tot = silenzi(f)
    out, t = [], 0.0
    for a, b in ss:
        if a - t > 0.35: out.append((max(0.0, t - 0.1), a + 0.1))
        t = b
    if tot - t > 0.35: out.append((max(0.0, t - 0.1), tot))
    return out


def scrivi(f, uscita, da=None, a=None):
    """Una battuta pronta per il gioco: mono, 44,1 kHz, −16 LUFS, senza silenzi in testa e in coda."""
    os.makedirs(os.path.dirname(uscita), exist_ok=True)
    taglio = (['-ss', f'{da:.3f}', '-to', f'{a:.3f}'] if da is not None else [])
    filtri = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.1,areverse,'
              'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.1,areverse,'
              'loudnorm=I=-16:TP=-1.5:LRA=11')
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *taglio, '-i', f, '-af', filtri, '-ac', '1', '-ar', '44100', uscita], check=True)


def main():
    if len(sys.argv) < 3 or sys.argv[2] not in ('it', 'en'):
        print(__doc__ if __doc__ else 'uso: importa.py <cartella> <it|en> [--prova]'); sys.exit(2)
    cartella, lingua, prova = sys.argv[1], sys.argv[2], '--prova' in sys.argv
    if not shutil.which('ffmpeg'): sys.exit('serve ffmpeg')
    battute = [b for b in json.load(open(BATTUTE, encoding='utf-8')) if b['lingua'] == lingua]
    per_id = {b['id']: b for b in battute}
    voci = sorted({b['voce'] for b in battute})
    fatte, avvisi = set(), []
    for nome in sorted(os.listdir(cartella)):
        f = os.path.join(cartella, nome); stem, ext = os.path.splitext(nome)
        if ext.lower() not in SUONI or not os.path.isfile(f): continue
        if stem in per_id:                                           # un file per battuta
            if not prova: scrivi(f, os.path.join(GIOCO, lingua, stem + '.wav'))
            fatte.add(stem); print(f'  {stem}  ← {nome}')
        elif stem in voci:                                           # un file per voce: si taglia ai silenzi
            attese = [b for b in battute if b['voce'] == stem]
            pp = pezzi(f)
            if len(pp) == len(attese):
                for b, (a, z) in zip(attese, pp):
                    if not prova: scrivi(f, os.path.join(GIOCO, lingua, b['id'] + '.wav'), a, z)
                    fatte.add(b['id'])
                print(f'  {stem}: {len(pp)} battute tagliate da {nome}')
            else:
                dc = os.path.join(cartella, 'da-controllare', stem)
                avvisi.append(f'{nome}: {len(pp)} pezzi, ma le battute di «{stem}» sono {len(attese)}. I pezzi numerati sono in {dc}: '
                              f'rinominarli con il codice della battuta (o cancellare le ripetizioni) e rifare.')
                if not prova:
                    for k, (a, z) in enumerate(pp): scrivi(f, os.path.join(dc, f'{k + 1:02d}.wav'), a, z)
        elif CODICE.match(stem):
            avvisi.append(f'{nome}: il codice {stem} non c\'è nel copione {lingua} (copione vecchio? npm run voci)')
        else:
            avvisi.append(f'{nome}: non è né un codice di battuta né il nome di una voce ({", ".join(voci)})')
    print(f'\nVoci {lingua}' + (' (prova: niente scritto)' if prova else f' → {os.path.relpath(os.path.join(GIOCO, lingua), RADICE)}'))
    for v in voci:
        tutte = [b['id'] for b in battute if b['voce'] == v]
        ci = [i for i in tutte if i in fatte or os.path.exists(os.path.join(GIOCO, lingua, i + '.wav'))]
        manca = [i for i in tutte if i not in ci]
        print(f'  {v:10s} {len(ci):3d}/{len(tutte):<3d}' + (f'  mancano: {" ".join(manca[:12])}{" …" if len(manca) > 12 else ""}' if manca else '  ✓'))
    for a in avvisi: print('  ! ' + a)


if __name__ == '__main__':
    main()
