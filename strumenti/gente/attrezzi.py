# =====================================================================
# GLI ATTREZZI IN MANO ALLA GENTE, modellati da script, per l'app Unity.
#
#   python attrezzi.py   (con Blender come modulo; o blender -b --python attrezzi.py)
#
# Scrive ../../../unity/Firenze1216/Assets/Modelli/Attrezzi/<nome>.glb e
# indice.json. Ogni attrezzo è una maglia sola con i colori nei vertici.
# L'origine è il punto dove lo si impugna (o dove poggia, per ceste e
# secchi); l'asse lungo va verso +Z di Blender (in su). indice.json dice a
# quale movimento serve (movimenti.py) e in quale mano va.
#
# Forme: ipotesi, su attrezzi di sempre (sega a telaio, zappa, scure,
# scopa di saggina). Fatti a mano da codice, senza materiale di altri.
# =====================================================================
import bpy, os, sys, json, math, random
from mathutils import Vector

QUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(QUI, '..', 'vegetazione'))
sys.path.insert(0, os.path.join(QUI, '..', 'campagna'))
import vegetazione as V
from campagna import cassa
# per la città nel browser: ATTREZZI_USCITA=../../public/vita/attrezzi, e in fondo i nomi da fare (gli altri restano come sono)
USCITA = os.path.abspath(os.environ.get('ATTREZZI_USCITA') or os.path.join(QUI, '..', '..', '..', 'unity', 'Firenze1216', 'Assets', 'Modelli', 'Attrezzi'))

LEGNO, FERRO, VIMINI, TELA, COCCIO = (0.42, 0.33, 0.23), (0.2, 0.2, 0.21), (0.55, 0.43, 0.26), (0.72, 0.66, 0.52), (0.6, 0.36, 0.24)


def manico(P, R, l, r=0.016, z0=-0.1):
    V.tubo(P, [(0, 0, z0), (0, 0, z0 + l)], [r, r * 0.9], LEGNO, R, n=6, nodoso=0.06)


def anello(P, R, raggio, z, spessore, colore, n=12, alto=0.03):
    """Un cerchio di doghe o di vimini: n tavolette attorno all'asse."""
    for k in range(n):
        a = 2 * math.pi * k / n
        c, s = math.cos(a), math.sin(a)
        x, y = c * raggio, s * raggio
        w = raggio * math.pi / n * 1.05
        vs = [P.b.verts.new((x - s * w * sx + c * spessore * sr, y + c * w * sx + s * spessore * sr, z + dz)) for dz in (0, alto) for sx, sr in ((-1, 0), (1, 0), (1, 1), (-1, 1))]
        for idx in ((0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)):
            sc = 0.85 + 0.3 * R.random()
            P.faccia([vs[i] for i in idx], [tuple(min(1, q * sc) for q in colore) + (1,)] * 4)


def sega(R, P):          # la sega a telaio: due montanti, la traversa, la lama sotto e la corda tesa sopra
    for x in (-0.3, 0.3): cassa(P, x - 0.012, x + 0.012, -0.01, 0.01, -0.18, 0.2, LEGNO, R)
    cassa(P, -0.3, 0.3, -0.01, 0.01, 0.0, 0.025, LEGNO, R)
    cassa(P, -0.3, 0.3, -0.002, 0.002, -0.18, -0.14, FERRO, R)
    cassa(P, -0.3, 0.3, -0.004, 0.004, 0.18, 0.188, TELA, R)


def martello(R, P):
    manico(P, R, 0.36); cassa(P, -0.06, 0.05, -0.018, 0.018, 0.22, 0.26, FERRO, R)


def zappa(R, P):
    manico(P, R, 1.25, r=0.018, z0=-0.45); cassa(P, 0.0, 0.2, -0.07, 0.07, 0.76, 0.775, FERRO, R)


def scure(R, P):
    manico(P, R, 0.8, r=0.018, z0=-0.3); cassa(P, 0.0, 0.14, -0.012, 0.012, 0.4, 0.5, FERRO, R)


def scopa(R, P):         # il manico e un mazzo di saggina legato in fondo
    manico(P, R, 1.3, r=0.014, z0=-0.5)
    for k in range(9):
        a = 2 * math.pi * k / 9
        V.tubo(P, [(0, 0, -0.5), (math.cos(a) * 0.09, math.sin(a) * 0.09, -0.9)], [0.02, 0.012], (0.62, 0.52, 0.3), R, n=4)


def cesta(R, P):         # di vimini, con il manico ad arco: si porta al braccio
    for j in range(5): anello(P, R, 0.17 + j * 0.012, -0.32 + j * 0.045, 0.012, VIMINI, alto=0.04)
    cassa(P, -0.16, 0.16, -0.16, 0.16, -0.325, -0.315, VIMINI, R)
    V.tubo(P, [(-0.2, 0, -0.12), (-0.14, 0, -0.02), (0, 0, 0.0), (0.14, 0, -0.02), (0.2, 0, -0.12)], [0.012] * 5, VIMINI, R, n=5)


def secchio(R, P):       # di doghe, cerchiato, con il manico di corda
    for j in range(4): anello(P, R, 0.13 + j * 0.006, -0.42 + j * 0.065, 0.014, LEGNO, n=10, alto=0.065)
    for z in (-0.4, -0.2): anello(P, R, 0.15, z, 0.004, FERRO, n=10, alto=0.02)
    cassa(P, -0.12, 0.12, -0.12, 0.12, -0.425, -0.415, LEGNO, R)
    V.tubo(P, [(-0.14, 0, -0.17), (-0.08, 0, -0.03), (0, 0, 0.0), (0.08, 0, -0.03), (0.14, 0, -0.17)], [0.008] * 5, TELA, R, n=4)


def sacco(R, P):         # pieno, legato in cima: si porta in spalla
    V.ciuffo(P, (0, 0, -0.2), 0.17, TELA, R, schiaccia=1.5, suddivisioni=3)
    V.tubo(P, [(0, 0, 0.1), (0.02, 0, 0.2)], [0.05, 0.07], TELA, R, n=6)


def brocca(R, P):
    V.ciuffo(P, (0, 0, -0.1), 0.1, COCCIO, R, schiaccia=1.2, suddivisioni=2)
    V.tubo(P, [(0, 0, 0.0), (0, 0, 0.09)], [0.045, 0.055], COCCIO, R, n=8, nodoso=0.02)
    V.tubo(P, [(0.05, 0, 0.07), (0.12, 0, 0.02), (0.1, 0, -0.08)], [0.012] * 3, COCCIO, R, n=5)


def ciotola(R, P):
    for j in range(3): anello(P, R, 0.05 + j * 0.02, j * 0.018, 0.008, LEGNO, n=10, alto=0.02)
    cassa(P, -0.045, 0.045, -0.045, 0.045, -0.004, 0.004, LEGNO, R)


def bastone(R, P):
    V.tubo(P, [(0, 0, -0.95), (0.01, 0, -0.4), (0, 0.01, 0.0), (0, 0, 0.12)], [0.014, 0.016, 0.018, 0.02], LEGNO, R, n=6, nodoso=0.2)


def sgabello(R, P):      # tre gambe e un sedile tondo, alto mezzo metro: l'origine è al centro del sedile, in cima
    for j in range(2): anello(P, R, 0.08 + j * 0.07, -0.04, 0.07, LEGNO, n=10, alto=0.04)
    cassa(P, -0.09, 0.09, -0.09, 0.09, -0.04, 0.0, LEGNO, R)
    for a in (0.5, 2.6, 4.7):
        V.tubo(P, [(math.cos(a) * 0.1, math.sin(a) * 0.1, -0.04), (math.cos(a) * 0.2, math.sin(a) * 0.2, -0.5)], [0.02, 0.016], LEGNO, R, n=5)


# --- le cose che porta chi passa (26 novembre 2026), secondo il mestiere (Passanti.cs)
def fascina(R, P):       # un fascio di legna legato, appeso alla mano per la corda: i rami di traverso, sotto la mano
    for k in range(9):
        y, z = R.uniform(-0.05, 0.05), -0.16 + R.uniform(-0.04, 0.04)
        V.tubo(P, [(-0.42 + R.uniform(-0.05, 0.03), y, z), (0.42 + R.uniform(-0.03, 0.06), y + R.uniform(-0.02, 0.02), z + R.uniform(-0.02, 0.02))],
               [0.014, 0.01], (0.4 + R.uniform(-0.06, 0.04), 0.31, 0.22), R, n=5, nodoso=0.15)
    for x in (-0.22, 0.22):
        V.tubo(P, [(x, 0, -0.1), (x * 0.3, 0, 0.0)], [0.006, 0.006], TELA, R, n=4)


def libro(R, P):         # un libro chiuso, coperta di cuoio e fermagli, posato sul palmo
    cassa(P, -0.09, 0.09, -0.12, 0.12, 0.0, 0.05, (0.86, 0.8, 0.66), R)
    cassa(P, -0.1, 0.1, -0.13, 0.13, 0.0, 0.006, (0.34, 0.2, 0.13), R)
    cassa(P, -0.1, 0.1, -0.13, 0.13, 0.044, 0.05, (0.34, 0.2, 0.13), R)
    cassa(P, -0.1, -0.09, -0.13, 0.13, 0.0, 0.05, (0.3, 0.18, 0.12), R)
    for y in (-0.06, 0.06): cassa(P, 0.09, 0.11, y - 0.012, y + 0.012, 0.01, 0.04, (0.7, 0.6, 0.3), R)


def rotolo(R, P):        # una pezza di panno arrotolata (l'Arte della lana), posata sul palmo e contro il braccio
    col = R.choice([(0.55, 0.12, 0.1), (0.2, 0.28, 0.45), (0.36, 0.42, 0.24), (0.7, 0.62, 0.46)])
    V.tubo(P, [(0, -0.3, 0.07), (0, 0.3, 0.07)], [0.07, 0.07], col, R, n=10, nodoso=0.0)
    for y in (-0.31, 0.31): V.tubo(P, [(0, y, 0.07), (0, y * 1.02, 0.07)], [0.04, 0.04], (0.4, 0.33, 0.24), R, n=8)


# --- gli oggetti del racconto (regia.js, scene recitate del 17 novembre 2026)
def tagliere(R, P):      # il tagliere di legno con la carne sopra (I2): lo si tiene in mano, piatto
    cassa(P, -0.2, 0.2, -0.14, 0.14, -0.012, 0.012, LEGNO, R)
    for k in range(4):
        V.ciuffo(P, (R.uniform(-0.12, 0.12), R.uniform(-0.07, 0.07), 0.03), 0.045, (0.5, 0.24, 0.16), R, schiaccia=0.5, suddivisioni=1)


def coltello(R, P):      # il coltello di Buondelmonte dopo il colpo (I3): manico di legno, lama di ferro
    cassa(P, -0.012, 0.012, -0.01, 0.01, -0.06, 0.05, LEGNO, R)
    cassa(P, -0.03, 0.03, -0.012, 0.012, 0.05, 0.06, FERRO, R)
    cassa(P, -0.014, 0.014, -0.003, 0.003, 0.06, 0.25, (0.62, 0.62, 0.64), R)


def mazza(R, P):         # la mazza di Schiatta degli Uberti (IV2b, «con una mazza in mano»): manico e testa di ferro
    manico(P, R, 0.62, r=0.017, z0=-0.12)
    V.ciuffo(P, (0, 0, 0.5), 0.055, FERRO, R, schiaccia=1.4, suddivisioni=1)
    for a in range(6):
        c, s_ = math.cos(a * math.pi / 3), math.sin(a * math.pi / 3)
        cassa(P, c * 0.05 - 0.008, c * 0.05 + 0.008, s_ * 0.05 - 0.008, s_ * 0.05 + 0.008, 0.44, 0.56, FERRO, R)


def registro(R, P):      # il registro dei morti di Santa Reparata (IV4): coperta di cuoio, fogli di pergamena, tenuto aperto
    for lato in (-1, 1):
        x0, x1 = (-0.2, 0.0) if lato < 0 else (0.0, 0.2)
        cassa(P, x0, x1, -0.14, 0.14, -0.006, 0.0, (0.36, 0.22, 0.14), R)
        cassa(P, x0 + lato * 0.008 if lato > 0 else x0 + 0.008, x1 - 0.008 if lato > 0 else x1, -0.13, 0.13, 0.0, 0.018, (0.86, 0.8, 0.66), R)


def bara(R, P):          # la bara del corteo (IV4): un piano di assi su due stanghe, a spalla di quattro uomini; l'origine al centro del piano
    cassa(P, -0.3, 0.3, -1.0, 1.0, -0.04, 0.0, LEGNO, R)
    for x in (-0.36, 0.36): V.tubo(P, [(x, -1.5, -0.03), (x, 1.5, -0.03)], [0.03, 0.03], LEGNO, R, n=6, nodoso=0.05)
    for y in (-0.8, 0.0, 0.8): cassa(P, -0.38, 0.38, y - 0.03, y + 0.03, -0.07, -0.04, LEGNO, R)


# --- le botteghe della città nel browser (22 dicembre 2026, src/mondo/botteghe.js)
def mannaia(R, P):       # la mannaia del beccaio: manico corto, lama larga
    cassa(P, -0.014, 0.014, -0.011, 0.011, -0.07, 0.07, LEGNO, R)
    cassa(P, -0.075, 0.02, -0.003, 0.003, 0.07, 0.27, (0.5, 0.5, 0.52), R)


def pertica(R, P):       # la pertica del tintore, per girare i panni nella caldaia
    V.tubo(P, [(0, 0, -1.0), (0.01, 0, -0.3), (0, 0, 0.55)], [0.022, 0.02, 0.017], LEGNO, R, n=6, nodoso=0.1)


def pala(R, P):          # la pala del fornaio, con un pane sopra
    V.tubo(P, [(0, 0, -0.5), (0, 0, 0.75)], [0.017, 0.017], LEGNO, R, n=6, nodoso=0.04)
    cassa(P, -0.14, 0.14, -0.009, 0.009, 0.72, 1.08, LEGNO, R)


def rocca(R, P):         # la rocca: un'asta con il pennecchio di lana in cima
    V.tubo(P, [(0, 0, -0.45), (0, 0, 0.5)], [0.011, 0.009], LEGNO, R, n=6, nodoso=0.06)
    V.ciuffo(P, (0, 0, 0.38), 0.075, (0.86, 0.82, 0.72), R, schiaccia=1.9, suddivisioni=2)


def fuso(R, P):          # il fuso che pende dal filo, con la fusaiola di terracotta
    V.tubo(P, [(0, 0, -0.36), (0, 0, 0.0)], [0.0022, 0.0022], (0.86, 0.82, 0.72), R, n=4, nodoso=0.0)
    V.tubo(P, [(0, 0, -0.62), (0, 0, -0.52), (0, 0, -0.36)], [0.004, 0.008, 0.004], LEGNO, R, n=6, nodoso=0.0)
    V.ciuffo(P, (0, 0, -0.48), 0.024, (0.86, 0.82, 0.72), R, schiaccia=1.8, suddivisioni=1)
    V.ciuffo(P, (0, 0, -0.575), 0.022, COCCIO, R, schiaccia=0.6, suddivisioni=1)


def boccale(R, P):       # il boccale di chi beve all'osteria
    V.tubo(P, [(0, 0, -0.05), (0, 0, 0.05)], [0.033, 0.042], LEGNO, R, n=9, nodoso=0.02)


# nome: (funzione, mano, a quali movimenti serve, come si porta). La «presa» è la regola con cui l'attrezzo segue la persona
# (la usano gesti.py per le anteprime e, in Unity, lo script della gente):
#   due mani   l'asse dell'attrezzo passa per le due mani, con la testa lontano dal petto; l'origine alla mano destra
#   impugnato  nella mano destra, con l'asse dell'attrezzo lungo l'asse x dell'osso della mano (scelto il 17 novembre
#              guardando il martello nei quattro versi possibili; per la sega e la brocca non è stato guardato)
#   appeso     alla mano, sempre dritto (pende)
#   verticale  la cima nella mano, il resto dritto verso terra
#   palmo      appoggiato sul palmo, sempre dritto
#   sedile     per terra sotto le anche
ATTREZZI = {
    'sega': (sega, 'destra', ['sega'], 'impugnata'),
    'martello': (martello, 'destra', ['martella'], 'impugnato'),
    'zappa': (zappa, 'due mani', ['zappa'], 'impugnata'),
    'scure': (scure, 'due mani', ['spacca_legna'], 'impugnata'),
    'scopa': (scopa, 'due mani', ['spazza'], 'impugnata'),
    'cesta': (cesta, 'sinistra', ['cammina', 'cammina_lento', 'passeggia', 'fermo', 'porta'], 'appesa al braccio o alla mano'),
    'secchio': (secchio, 'destra', ['cammina_lento', 'fermo', 'porta'], 'appeso alla mano'),
    'sacco': (sacco, 'destra', ['porta', 'cammina_lento'], 'in spalla'),
    'brocca': (brocca, 'destra', ['beve', 'fermo'], 'impugnata per il manico'),
    'ciotola': (ciotola, 'sinistra', ['mangia'], 'tenuta nel palmo'),
    'bastone': (bastone, 'destra', ['vecchio', 'zoppica', 'lento'], 'impugnato in cima'),
    'sgabello': (sgabello, '', ['seduto', 'si_alza', 'discute'], 'per terra, sotto chi siede'),
    'tagliere': (tagliere, 'destra', ['getta', 'porta', 'fermo'], 'tenuto piatto'),
    'coltello': (coltello, 'destra', ['fermo', 'guarda'], 'impugnato'),
    'mazza': (mazza, 'destra', ['fermo', 'attesa', 'cammina'], 'impugnata'),
    'registro': (registro, 'due mani', ['fermo', 'indica'], 'aperto sulle mani'),
    'bara': (bara, '', ['lento'], 'a spalla di quattro uomini'),
    'fascina': (fascina, 'destra', ['cammina', 'cammina_lento'], 'appesa alla mano per la corda'),
    'libro': (libro, 'sinistra', ['cammina', 'cammina_lento', 'passeggia'], 'sul palmo'),
    'rotolo': (rotolo, 'sinistra', ['cammina', 'passeggia'], 'sul palmo, contro il braccio'),
    'mannaia': (mannaia, 'destra', ['trita'], 'impugnata'),
    'pertica': (pertica, 'due mani', ['spazza'], 'impugnata, dentro la caldaia'),
    'pala': (pala, 'due mani', ['spazza', 'fermo'], 'impugnata, verso la bocca del forno'),
    'rocca': (rocca, 'sinistra', ['fila'], 'dritta nella mano, contro la spalla'),
    'fuso': (fuso, 'destra', ['fila'], 'appeso al filo'),
    'boccale': (boccale, 'destra', ['beve'], 'nella mano'),
}
PRESA = {'sega': 'impugnato', 'martello': 'impugnato', 'zappa': 'due mani', 'scure': 'due mani', 'scopa': 'due mani', 'cesta': 'appeso', 'secchio': 'appeso',
         'sacco': 'appeso', 'brocca': 'impugnato', 'ciotola': 'palmo', 'bastone': 'verticale', 'sgabello': 'sedile',
         'tagliere': 'palmo', 'coltello': 'impugnato', 'mazza': 'impugnato', 'registro': 'palmo', 'bara': 'a spalla',
         'fascina': 'appeso', 'libro': 'palmo', 'rotolo': 'palmo',
         'mannaia': 'impugnato', 'pertica': 'due mani', 'pala': 'due mani', 'rocca': 'appeso', 'fuso': 'appeso', 'boccale': 'appeso'}
# dove sta la parte che lavora rispetto all'origine: +1 in cima (zappa, scure), -1 in fondo (scopa)
TESTA = {'zappa': 1, 'scure': 1, 'scopa': -1, 'pertica': -1, 'pala': 1}


def esporta(nome, P, info):
    V.pulisci()
    ob = P.oggetto(nome, V.materiale('attrezzo', None))
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    os.makedirs(USCITA, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(USCITA, nome + '.glb'), export_format='GLB', use_selection=True, export_yup=True,
                              export_apply=True, export_materials='EXPORT', export_normals=True, export_vertex_color='ACTIVE', export_animations=False)
    tri = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    print('ATTREZZO', nome, tri, 'triangoli')
    return dict(info, triangoli=tri)


if __name__ == '__main__':
    solo = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    vecchio = os.path.join(USCITA, 'indice.json')
    indice = json.load(open(vecchio)) if solo and os.path.exists(vecchio) else {}
    for k, (nome, (fa, mano, movimenti, come)) in enumerate(ATTREZZI.items()):
        if solo and nome not in solo: continue
        R = random.Random(300 + k * 11); P = V.Parte(); fa(R, P)
        indice[nome] = esporta(nome, P, {'mano': mano, 'movimenti': movimenti, 'come': come, 'presa': PRESA[nome], 'testa': TESTA.get(nome, 0), 'asse': 'x' if PRESA[nome] == 'impugnato' else ''})
    json.dump(indice, open(os.path.join(USCITA, 'indice.json'), 'w'), indent=1, ensure_ascii=False)
    print('FATTO', list(indice))
    if 'python' in os.path.basename(sys.executable): os._exit(0)
