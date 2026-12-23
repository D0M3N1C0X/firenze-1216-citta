#!/usr/bin/env python3
# =====================================================================
# LE LAUDE DEL DUECENTO, SUONATE PER IL GIOCO (30 novembre 2026)
#
#   python3 laude.py <melodia.musicxml|.xml|.mxl|.mid> <nome> [--stili festa,chiesa,lutto] [--prova]
#
# Decisione di Domenico del 30 novembre 2026: la musica del gioco viene dalle laude del Laudario di Cortona (Toscana,
# seconda metà del Duecento; le melodie sono di pubblico dominio), arrangiate qui e suonate con strumenti virtuali
# liberi (FluidR3_GM, licenza MIT: apt install fluidsynth fluid-soundfont-gm). Le melodie si prendono da edizioni
# moderne con licenza libera (CPDL), una voce sola: la prima parte del file.
#
# Ogni lauda diventa fino a tre brani, uno per stile:
#   festa   la città nei giorni di lavoro e di festa: flauto dolce con la melodia, la viella che la segue un'ottava
#           sotto con qualche abbellimento, il bordone (la finale e la quinta), il tamburello
#   chiesa  le scene solenni (Pasqua, Santa Reparata, il corteo): le voci (il coro) e un organo a canne sul bordone
#   lutto   la morte e il dolore: il flauto solo, lento, su un bordone di viola
# Due giri della melodia, con un finale sulla nota finale. Scrive unity/.../Assets/Resources/Musica/<nome>-<stile>.ogg e
# aggiunge la lauda a Resources/Musica/musica.json (titolo, fonte, licenza, durata per stile), che Musica.cs legge.
# Con --prova scrive solo i file MIDI in /tmp, per ascoltarli prima.
# =====================================================================
import json, os, re, subprocess, sys, zipfile, tempfile
import xml.etree.ElementTree as ET
import mido

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.abspath(os.path.join(QUI, '..', '..', '..'))
USCITA = os.environ.get('MUSICA_USCITA') or os.path.join(RADICE, 'unity', 'Firenze1216', 'Assets', 'Resources', 'Musica')      # MUSICA_USCITA: per provare altrove
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
PASSO = 480                      # tick per battito

# strumenti General MIDI (numeri da 0)
FLAUTO, VIELLA, VIOLA, CORO, ORGANO, LIUTO = 74, 40, 41, 52, 19, 24


def leggi_musicxml(f):
    """La prima voce della prima parte: [(altezza MIDI o None per la pausa, durata in battiti)]."""
    if f.endswith('.mxl'):
        z = zipfile.ZipFile(f)
        nome = next(n for n in z.namelist() if n.endswith(('.xml', '.musicxml')) and not n.startswith('META-INF'))
        radice = ET.fromstring(z.read(nome))
    else:
        radice = ET.parse(f).getroot()
    for e in radice.iter():
        if '}' in e.tag: e.tag = e.tag.split('}', 1)[1]
    parte = radice.find('part')
    note, divisioni = [], 1
    PASSI = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
    for misura in parte.findall('measure'):
        d = misura.find('attributes/divisions')
        if d is not None: divisioni = int(d.text)
        for n in misura.findall('note'):
            if n.find('chord') is not None: continue
            v = n.find('voice')
            if v is not None and v.text not in ('1', None): continue
            dur = n.find('duration')
            if dur is None: continue                      # note di abbellimento
            battiti = int(dur.text) / divisioni
            if n.find('rest') is not None: note.append((None, battiti)); continue
            p = n.find('pitch')
            alt = p.find('alter')
            alto = 12 * (int(p.find('octave').text) + 1) + PASSI[p.find('step').text] + (int(float(alt.text)) if alt is not None else 0)
            # le legature: si somma alla nota di prima
            if n.find("tie[@type='stop']") is not None and note and note[-1][0] == alto: note[-1] = (alto, note[-1][1] + battiti)
            else: note.append((alto, battiti))
    return note


def leggi_midi(f):
    """Il primo canale con note: [(altezza o None, battiti)]."""
    m = mido.MidiFile(f); tpb = m.ticks_per_beat
    for traccia in m.tracks:
        t, aperte, note, ultima = 0, {}, [], 0
        for msg in traccia:
            t += msg.time
            if msg.type == 'note_on' and msg.velocity > 0:
                if t > ultima: note.append((None, (t - ultima) / tpb))
                aperte[msg.note] = t
            elif msg.type in ('note_off', 'note_on') and msg.note in aperte:
                a = aperte.pop(msg.note); note.append((msg.note, (t - a) / tpb)); ultima = t
        if any(n for n, _ in note): return [x for x in note if x[1] > 0.01]
    return []


def arrangia(melodia, stile):
    """Un file MIDI a più tracce per lo stile, con due giri e il finale."""
    finale = next(n for n, _ in reversed(melodia) if n is not None)
    # la melodia nel registro giusto per il flauto (attorno al La sopra il Do centrale)
    media = sum(n for n, _ in melodia if n) / max(1, sum(1 for n, _ in melodia if n))
    sposta = int(round((69 - media) / 12)) * 12
    mel = [(n + sposta if n else None, d) for n, d in melodia]
    fin = finale + sposta
    tempo = {'festa': 104, 'chiesa': 66, 'lutto': 50}[stile]
    giro = sum(d for _, d in mel)
    m = mido.MidiFile(ticks_per_beat=PASSO)

    def traccia(canale, strumento, eventi, volume=100):
        tr = mido.MidiTrack(); m.tracks.append(tr)
        tr.append(mido.Message('program_change', program=strumento, channel=canale, time=0))
        tr.append(mido.Message('control_change', control=7, value=volume, channel=canale, time=0))
        tr.append(mido.Message('control_change', control=91, value=70, channel=canale, time=0))     # riverbero: una chiesa, una piazza
        eventi.sort(key=lambda e: (e[0], e[1] == 'on'))
        t = 0
        for (tk, kind, nota, vel) in eventi:
            tr.append(mido.Message('note_on' if kind == 'on' else 'note_off', note=nota, velocity=vel, channel=canale, time=int(tk - t))); t = tk

    def melodia_eventi(note, giri, trasporta=0, vel=90, abbellisci=False):
        ev, t = [], 0
        for g in range(giri):
            for k, (n, d) in enumerate(note):
                durata = d * PASSO
                if n is not None:
                    q = n + trasporta
                    if abbellisci and d >= 1 and k % 3 == 1:          # un mordente: la nota, quella sopra, la nota
                        s = int(PASSO * 0.12)
                        ev += [(t, 'on', q, vel), (t + s, 'off', q, 0), (t + s, 'on', q + 2, vel - 15), (t + 2 * s, 'off', q + 2, 0), (t + 2 * s, 'on', q, vel)]
                    else: ev.append((t, 'on', q, vel))
                    ev.append((t + durata * 0.95, 'off', q, 0))
                t += durata
        return ev, t

    giri = 2
    tm = mido.MidiTrack(); m.tracks.append(tm)
    tm.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(tempo), time=0))
    if stile == 'festa':
        ev, fine = melodia_eventi(mel, giri, 0, 92); ev += [(fine, 'on', fin, 80), (fine + 3 * PASSO, 'off', fin, 0)]
        traccia(0, FLAUTO, ev, 100)
        ev2, _ = melodia_eventi(mel, giri, -12, 70, abbellisci=True); ev2 += [(fine, 'on', fin - 12, 70), (fine + 3 * PASSO, 'off', fin - 12, 0)]
        traccia(1, VIELLA, ev2, 85)
        traccia(2, VIOLA, [(0, 'on', fin - 24, 55), (0, 'on', fin - 17, 50), (fine + 3 * PASSO, 'off', fin - 24, 0), (fine + 3 * PASSO, 'off', fin - 17, 0)], 75)
        # il tamburello: un colpo forte e due leggeri per battuta di tre, o forte-leggero per due
        batt = 3 if abs(giro % 3) < 0.01 else 2
        evd, t = [], 0
        while t < fine:
            b = int(round(t / PASSO)) % batt
            evd += [(t, 'on', 45 if b == 0 else 54, 80 if b == 0 else 45), (t + PASSO * 0.2, 'off', 45 if b == 0 else 54, 0)]
            t += PASSO
        traccia(9, 0, evd, 70)
    elif stile == 'chiesa':
        ev, fine = melodia_eventi(mel, giri, -12, 85); ev += [(fine, 'on', fin - 12, 80), (fine + 4 * PASSO, 'off', fin - 12, 0)]
        traccia(0, CORO, ev, 105)
        traccia(1, ORGANO, [(0, 'on', fin - 24, 50), (0, 'on', fin - 17, 45), (fine + 4 * PASSO, 'off', fin - 24, 0), (fine + 4 * PASSO, 'off', fin - 17, 0)], 70)
    else:
        ev, fine = melodia_eventi(mel, 1, 0, 78); ev += [(fine, 'on', fin, 70), (fine + 5 * PASSO, 'off', fin, 0)]
        traccia(0, FLAUTO, ev, 95)
        traccia(1, VIOLA, [(0, 'on', fin - 24, 45), (fine + 5 * PASSO, 'off', fin - 24, 0)], 70)
    return m


def suona(midi, uscita_ogg):
    with tempfile.TemporaryDirectory() as d:
        mid, wav = os.path.join(d, 'a.mid'), os.path.join(d, 'a.wav')
        midi.save(mid)
        subprocess.run(['fluidsynth', '-ni', '-g', '0.8', '-r', '44100', '-F', wav, SF2, mid], check=True, capture_output=True)
        # volume pari per tutti i brani (−20 LUFS: la musica sta sotto le voci), un attimo di dissolvenza alla fine
        subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', wav, '-af', 'silenceremove=stop_periods=-1:stop_threshold=-60dB:stop_duration=1.5,loudnorm=I=-20:TP=-2,afade=t=in:d=0.3',
                        '-c:a', 'libvorbis', '-q:a', '5', uscita_ogg], check=True)
    p = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', uscita_ogg], capture_output=True, text=True)
    return round(float(p.stdout.strip() or 0), 1)


def main():
    if len(sys.argv) < 3: print(open(__file__).read().split('# ====')[1]); sys.exit(2)
    f, nome = sys.argv[1], sys.argv[2]
    stili = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--stili=')), 'festa,chiesa,lutto').split(',')
    prova = '--prova' in sys.argv
    titolo = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--titolo=')), nome)
    fonte = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--fonte=')), '')
    melodia = leggi_midi(f) if f.lower().endswith(('.mid', '.midi')) else leggi_musicxml(f)
    if not any(n for n, _ in melodia): sys.exit('nessuna nota nel file')
    print(f'{nome}: {sum(1 for n, _ in melodia if n)} note, {sum(d for _, d in melodia):.0f} battiti')
    os.makedirs(USCITA, exist_ok=True)
    indice_f = os.path.join(USCITA, 'musica.json')
    indice = json.load(open(indice_f, encoding='utf-8')) if os.path.exists(indice_f) else {'brani': []}
    indice['brani'] = [b for b in indice['brani'] if b['nome'] != nome or b['stile'] not in stili]
    for s in stili:
        m = arrangia(melodia, s)
        if prova:
            p = f'/tmp/{nome}-{s}.mid'; m.save(p); print('  ', p); continue
        dur = suona(m, os.path.join(USCITA, f'{nome}-{s}.ogg'))
        indice['brani'].append({'nome': nome, 'stile': s, 'file': f'{nome}-{s}', 'titolo': titolo, 'fonte': fonte, 'durata': dur})
        print(f'   {s}: {dur} s')
    if not prova: json.dump(indice, open(indice_f, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)


if __name__ == '__main__':
    main()
