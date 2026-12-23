# =====================================================================
# LE FIGURE: corpi MakeHuman (MPFB, CC0) vestiti alla fiorentina del 1216.
#
#   blender -b --python figure.py            tutte le varianti
#   blender -b --python figure.py -- 3       solo la variante 3 (prove)
#
# Scrive ../../public/figure/figura-NN.glb e figure.json (chi è chi).
#
# LE VESTI (livello: ipotesi; riferimento da controllare: M. G. Muzzarelli,
# Guardaroba medievale, 1999). Per tenere le figure leggere e senza
# compenetrazioni la parte aderente dell'abito è «dipinta» sul corpo:
# busto e maniche della gonnella, le calze sulle gambe, le scarpe. Sono
# invece geometria vera la gonna della gonnella o della veste, il mantello,
# il cappuccio con la sua mantellina, il velo e la cuffia, la cintura.
# Tutto è pesato sulle ossa, quindi si muove con il corpo.
# =====================================================================
import bpy, bmesh, os, sys, json, math, random
from mathutils import Vector
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.locationservice import LocationService
from bl_ext.user_default.mpfb.services.targetservice import TargetService

QUI = os.path.dirname(os.path.abspath(__file__))
PIEGHE = True          # simulazione del tessuto (più lenta); False per prove rapide
USCITA = os.path.abspath(os.path.join(QUI, '..', '..', 'public', 'figure'))
DATI = lambda tipo: LocationService.get_user_data(tipo)

# --------------------------------------------------------------- tinte
lin = lambda c: tuple((v / 255) ** 2.2 for v in c) + (1,)
LANA = [(112, 92, 70), (88, 76, 64), (132, 118, 96), (78, 74, 70), (104, 84, 60), (146, 134, 112), (96, 88, 66)]
TINTE = [(46, 66, 116), (134, 60, 40), (62, 92, 56), (110, 74, 46), (40, 52, 88), (156, 112, 56), (92, 50, 64), (120, 48, 36), (70, 104, 120)]
GRANA = [(150, 30, 32), (118, 22, 28)]
LINO = [(226, 220, 204), (214, 206, 188)]
CUOIO = [(58, 42, 30), (44, 34, 26), (74, 54, 36)]

NERO = [(34, 30, 30), (42, 36, 32)]                 # chierici
SAIO = [(92, 86, 78), (80, 70, 60)]                 # monaci [da verificare: colore dell'abito vallombrosano]
PELLI = [(0.9, 0.76, 0.66), (0.86, 0.7, 0.58), (0.8, 0.64, 0.52), (0.92, 0.8, 0.7), (0.76, 0.6, 0.48)]
CAPELLI_COL = [(0.18, 0.12, 0.08), (0.12, 0.09, 0.07), (0.28, 0.18, 0.1), (0.08, 0.07, 0.06), (0.36, 0.26, 0.16)]

# I ruoli: chi si vede per strada la mattina di Pasqua (livello: ipotesi).
# età secondo MakeHuman: 0,19 = 11 anni, 0,3 ≈ 16, 0,5 = 25, 0,8 ≈ 64.
RUOLI = [
    ('artigiano',   dict(sesso='m', eta=(0.5, 0.8),   ceto='popolo',   n=4, orlo=(0.44, 0.52), grembiule=0.75, capo=['cuffia', 'nudo', 'nudo', 'cappuccio'], mantello=0.05)),
    ('popolano',    dict(sesso='m', eta=(0.5, 0.86),  ceto='popolo',   n=4, orlo=(0.4, 0.5),   capo=['cappuccio', 'cappuccio', 'nudo'], mantello=0.15)),
    ('mercante',    dict(sesso='m', eta=(0.55, 0.82), ceto='mercante', n=4, orlo=(0.2, 0.3),   borsa=0.8, capo=['cappuccio', 'nudo'], mantello=0.6)),
    ('cavaliere',   dict(sesso='m', eta=(0.5, 0.75),  ceto='nobile',   n=3, orlo=(0.06, 0.12), spada=0.7, capo=['nudo', 'nudo', 'cappuccio'], mantello=0.85)),
    ('chierico',    dict(sesso='m', eta=(0.55, 0.85), ceto='clero',    n=2, orlo=(0.04, 0.07), tonsura=True, capo=['nudo'], mantello=0.5, colori=NERO)),
    ('monaco',      dict(sesso='m', eta=(0.55, 0.85), ceto='clero',    n=2, orlo=(0.04, 0.07), scapolare=True, cordone=True, capo=['cappuccio'], mantello=0, colori=SAIO)),
    ('popolana',    dict(sesso='f', eta=(0.5, 0.85),  ceto='popolo',   n=4, orlo=(0.03, 0.05), grembiule=0.4, capo=['velo', 'velo', 'cuffia'], mantello=0.1)),
    ('fantesca',    dict(sesso='f', eta=(0.42, 0.7),  ceto='popolo',   n=2, orlo=(0.04, 0.06), grembiule=1.0, capo=['cuffia', 'velo'], mantello=0)),
    ('mercantessa', dict(sesso='f', eta=(0.5, 0.8),   ceto='mercante', n=3, orlo=(0.02, 0.04), capo=['velo'], mantello=0.5)),
    ('nobildonna',  dict(sesso='f', eta=(0.5, 0.75),  ceto='nobile',   n=2, orlo=(0.012, 0.025), capo=['velo'], mantello=0.8)),
    ('fanciulla',   dict(sesso='f', eta=(0.3, 0.36),  ceto='mercante', n=2, orlo=(0.02, 0.04), capo=['trecce'], ghirlanda=1.0, mantello=0)),
    ('ragazzo',     dict(sesso='m', eta=(0.17, 0.24), ceto='popolo',   n=2, orlo=(0.3, 0.36),  capo=['nudo', 'cappuccio'], mantello=0)),
    ('ragazza',     dict(sesso='f', eta=(0.17, 0.24), ceto='popolo',   n=2, orlo=(0.05, 0.08), capo=['trecce', 'cuffia'], mantello=0)),
]
# ---------------------------------------------------------------- il 1300
# EPOCA=1300 (variabile d'ambiente): le stesse persone, vestite come nel 1300,
# in ../../public/figure-1300/ (la città le carica con ?epoca=1300). Decisione
# del 9 novembre 2026: cappucci e guarnacche, per ceto. Gli uomini portano
# quasi tutti il cappuccio con la mantellina; i mercanti e i cavalieri la veste
# lunga (la guarnacca) quasi alla caviglia; i colori più vivi per i ricchi.
# Riferimento da controllare: la pittura fiorentina del primo Trecento (Giotto)
# e M. G. Muzzarelli, Guardaroba medievale, 1999 [da verificare]. Ipotesi.
EPOCA = os.environ.get('EPOCA', '1216')
if EPOCA == '1300':
    USCITA = os.path.abspath(os.path.join(QUI, '..', '..', 'public', 'figure-1300'))
    VIVI = [(168, 30, 36), (36, 68, 148), (38, 108, 72), (176, 116, 40), (120, 30, 80)]
    MODIFICHE = {
        'artigiano': dict(capo=['cappuccio', 'cappuccio', 'cuffia', 'nudo'], orlo=(0.38, 0.46)),
        'popolano':  dict(capo=['cappuccio', 'cappuccio', 'cappuccio', 'nudo'], orlo=(0.3, 0.42)),
        'mercante':  dict(capo=['cappuccio'], orlo=(0.06, 0.12), mantello=0.35),
        'cavaliere': dict(capo=['cappuccio', 'cappuccio', 'nudo'], orlo=(0.03, 0.07), mantello=0.6),
        'ragazzo':   dict(capo=['cappuccio', 'nudo']),
    }
    for _ruolo, _spec in RUOLI: _spec.update(MODIFICHE.get(_ruolo, {}))
    TINTE = TINTE + VIVI
    GRANA = GRANA + VIVI[:2]

# ---------------------------------------------------------------- l'app Unity
# GENTE=unity (16 novembre 2026: più volti e più vesti): alle 36 persone di sempre, che restano le
# stesse, se ne aggiungono altre 44: un secondo giro di ogni ruolo con un altro seme, e cinque ruoli
# nuovi (vecchi, contadini, bambini). Escono in unity/Firenze1216/Assets/Modelli/Gente/<epoca>/.
# I ruoli nuovi sono ipotesi come gli altri: età, orli e copricapi scelti a occhio.
IN_PIU = []
if os.environ.get('GENTE') == 'unity':
    USCITA = os.path.abspath(os.path.join(QUI, '..', '..', '..', 'unity', 'Firenze1216', 'Assets', 'Modelli', 'Gente', EPOCA))
    if os.environ.get('USCITA_PROVA'): USCITA = os.environ['USCITA_PROVA']
    IN_PIU = [(r, dict(s)) for r, s in RUOLI] + [
        ('vecchio',    dict(sesso='m', eta=(0.92, 0.99), ceto='popolo',   n=3, orlo=(0.3, 0.42),  capo=['nudo', 'nudo', 'cappuccio'], mantello=0.5)),
        ('vecchia',    dict(sesso='f', eta=(0.92, 0.99), ceto='popolo',   n=3, orlo=(0.03, 0.05), capo=['velo'], mantello=0.5)),
        ('contadino',  dict(sesso='m', eta=(0.5, 0.85),  ceto='popolo',   n=3, orlo=(0.46, 0.54), capo=['cappuccio', 'nudo', 'cuffia'], mantello=0)),
        ('contadina',  dict(sesso='f', eta=(0.5, 0.85),  ceto='popolo',   n=2, orlo=(0.06, 0.1),  grembiule=0.8, capo=['cuffia', 'velo'], mantello=0)),
        # 8-10 anni (nella scala di MakeHuman 0,19 sono dieci anni): più piccoli hanno la testa da bimbo di tre anni
        ('bambino',    dict(sesso='m', eta=(0.155, 0.19), ceto='popolo',   n=2, orlo=(0.36, 0.44), capo=['nudo'], mantello=0)),
        ('bambina',    dict(sesso='f', eta=(0.155, 0.19), ceto='popolo',   n=2, orlo=(0.06, 0.1),  capo=['trecce', 'cuffia'], mantello=0)),
    ]

# ---------------------------------------------------------------- i personaggi del racconto
# PERSONAGGI=1 (17 novembre 2026, scene recitate nell'app): una figura per ogni persona con un nome nel copione
# (citta/src/dati/copione.js), in unity/Firenze1216/Assets/Modelli/Gente/personaggi/. Il ruolo dà la forma della veste;
# «forza» fissa i colori (RGB 0-255) e le scelte. I colori delle casate vengono dagli stemmi (lacuna 82, da verificare):
# che nel 1216 le famiglie vestissero i propri colori è un'IPOTESI, scelta solo per riconoscerle. Buondelmonte è in
# bianco perché così lo descrive Villani la mattina di Pasqua («vestito nobilemente di nuovo di roba tutta bianca»,
# VI, 38); la ghirlanda è nel copione («forse una ghirlanda»).
BIANCO, ORO_, ROSSO_, AZZURRO_, ARGENTO_, NERO_ = (226, 222, 210), (196, 152, 52), (150, 30, 32), (40, 62, 132), (196, 196, 190), (36, 32, 30)
PERSONAGGI = [
    ('buondelmonte',  'cavaliere', 0.58, dict(veste=BIANCO, mantello=BIANCO, calze=BIANCO, capo='nudo', spada=True, ghirlanda=True)),
    ('oddo-arrighi',  'cavaliere', 0.66, dict(veste=ROSSO_, mantello=ARGENTO_, calze=ROSSO_, capo='nudo', spada=True)),              # Fifanti: di rosso alla ruota d'argento
    ('uberto-infangati', 'cavaliere', 0.6, dict(veste=(70, 104, 120), mantello=(110, 74, 46), capo='cappuccio', cappuccio=(110, 74, 46))),   # stemma non trovato: colori neutri
    ('mazzingo-mazzinghi', 'cavaliere', 0.62, dict(veste=(62, 92, 56), mantello=(156, 112, 56), capo='nudo', spada=True)),          # stemma non trovato
    ('lambertuccio-amidei', 'cavaliere', 0.72, dict(veste=ROSSO_, mantello=ORO_, calze=ORO_, capo='nudo', spada=True)),                # Amidei: d'oro a fasce rosse
    ('figlia-amidei', 'fanciulla', 0.33, dict(veste=ORO_, calze=ROSSO_, capo='trecce', ghirlanda=True)),
    ('gualdrada-donati', 'nobildonna', 0.74, dict(veste=ROSSO_, mantello=ARGENTO_, capo='velo')),                                    # Donati: troncato di rosso e d'argento
    ('figlia-donati', 'fanciulla', 0.34, dict(veste=BIANCO, calze=ROSSO_, capo='trecce', ghirlanda=True)),
    ('schiatta-uberti', 'cavaliere', 0.64, dict(veste=NERO_, mantello=AZZURRO_, calze=ORO_, capo='nudo', spada=True)),               # Uberti: oro, nero, azzurro
    ('mosca-lamberti', 'cavaliere', 0.6, dict(veste=AZZURRO_, mantello=ORO_, calze=AZZURRO_, capo='nudo', spada=True)),              # Lamberti: d'azzurro a palle d'oro
    ('sanzanome', 'mercante', 0.8, dict(orlo=0.04, veste=(52, 40, 34), mantello=(34, 30, 30), capo='cappuccio', cappuccio=(34, 30, 30))),     # giudice e notaio: veste lunga scura (ipotesi)
    ('cilia', 'fantesca', 0.5, dict(veste=(110, 74, 46), capo='cuffia')),
    ('giullare', 'popolano', 0.55, dict(veste=(176, 116, 40), calze=(62, 92, 56), capo='cappuccio', cappuccio=(150, 30, 32))),
    ('messo-podesta', 'popolano', 0.6, dict(veste=(40, 52, 88), mantello=(150, 30, 32), capo='cappuccio', cappuccio=(150, 30, 32))),
    ('sagrestano', 'chierico', 0.78, dict(veste=NERO_, capo='nudo')),
    ('servitore', 'popolano', 0.45, dict(veste=(120, 110, 90), capo='nudo')),
    # chi gioca (24 novembre 2026, terza persona): l'allievo più giovane di Sanzanome, sui diciott'anni; veste al
    # ginocchio da chi lavora al banco, il cappuccio, la borsa per il quaderno. Colori sobri, senza casata (ipotesi).
    ('allievo', 'mercante', 0.36, dict(statura=0.63, orlo=0.32, veste=(58, 74, 98), calze=(74, 56, 40), capo='cappuccio', cappuccio=(96, 70, 46))),
]

VARIANTI = []
for ruolo, spec in RUOLI:
    for k in range(spec['n']):
        i = len(VARIANTI)
        r = random.Random(1216 + i * 31)
        VARIANTI.append({'n': i, 'ruolo': ruolo, 'sesso': spec['sesso'], 'eta': round(r.uniform(*spec['eta']), 3),
                         'ceto': spec['ceto'], 'seme': 1216 + i * 31})
for ruolo, spec in IN_PIU:
    for k in range(spec['n']):
        i = len(VARIANTI)
        r = random.Random(7919 + i * 53)
        VARIANTI.append({'n': i, 'ruolo': ruolo, 'sesso': spec['sesso'], 'eta': round(r.uniform(*spec['eta']), 3),
                         'ceto': spec['ceto'], 'seme': 7919 + i * 53})
if os.environ.get('PERSONAGGI'):
    USCITA = os.environ.get('USCITA_PROVA') or os.path.abspath(os.path.join(QUI, '..', '..', '..', 'unity', 'Firenze1216', 'Assets', 'Modelli', 'Gente', 'personaggi'))
    VARIANTI = [{'n': i, 'ruolo': ruolo, 'nome': nome, 'sesso': dict(RUOLI)[ruolo]['sesso'], 'eta': eta, 'ceto': dict(RUOLI)[ruolo]['ceto'], 'seme': 4000 + i * 97, 'forza': forza}
                for i, (nome, ruolo, eta, forza) in enumerate(PERSONAGGI)]
SPEC = dict(RUOLI)
SPEC.update(dict(IN_PIU[len(RUOLI):]))
# i copricapi in più per l'app (26 novembre 2026): il cappello di feltro a tesa corta, quello di paglia a tesa larga di
# chi lavora nei campi, il soggolo delle donne sposate (la fascia di lino sotto il mento con la cuffietta tonda, Duecento)
if os.environ.get('GENTE') == 'unity':
    for ruolo, piu in (('mercante', ['cappello']), ('popolano', ['cappello']), ('artigiano', ['cappello']), ('vecchio', ['cappello']),
                       ('contadino', ['paglia', 'paglia', 'cappello']), ('contadina', ['paglia']),
                       ('mercantessa', ['soggolo', 'soggolo']), ('nobildonna', ['soggolo', 'soggolo']), ('vecchia', ['soggolo'])):
        if ruolo in SPEC: SPEC[ruolo] = dict(SPEC[ruolo], capo=list(SPEC[ruolo]['capo']) + piu)


def pulisci():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.images, bpy.data.armatures):
        for x in list(coll):
            if x.users == 0:
                coll.remove(x)


def materiale(nome, colore, ruv=0.85, immagine=None):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = colore
    bsdf.inputs['Roughness'].default_value = ruv
    if immagine:
        tex = m.node_tree.nodes.new('ShaderNodeTexImage')
        tex.image = immagine
        m.node_tree.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
    m.use_backface_culling = False
    return m


def osso_dominante(obj, v):
    best, w = None, 0
    for g in v.groups:
        if g.weight > w:
            best, w = obj.vertex_groups[g.group].name, g.weight
    return best


TRONCO = {'Hips', 'LowerBack', 'Spine', 'Spine1', 'LHipJoint', 'RHipJoint', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg',
          'LeftShoulder', 'RightShoulder', 'Neck', 'Neck1'}


def misure(corpo):
    """Ellissi del corpo a varie quote (corpo a riposo, braccia escluse:
    nella posa ad A le mani pendono all'altezza dei fianchi), e la testa."""
    dom = [osso_dominante(corpo, v) for v in corpo.data.vertices]
    vs = [corpo.matrix_world @ v.co for v in corpo.data.vertices]
    tronco = [v for v, d in zip(vs, dom) if d in TRONCO]
    def fetta(z, banda=0.025):
        p = [v for v in tronco if abs(v.z - z) < banda]
        if not p: return None
        cx = (max(v.x for v in p) + min(v.x for v in p)) / 2; cy = (max(v.y for v in p) + min(v.y for v in p)) / 2
        return cx, cy, max(abs(v.x - cx) for v in p), max(abs(v.y - cy) for v in p)
    testa = [v for v, d in zip(vs, dom) if d == 'Head']
    tc = sum(testa, Vector()) / len(testa)
    tr = Vector((max(abs(v.x - tc.x) for v in testa), max(abs(v.y - tc.y) for v in testa), max(abs(v.z - tc.z) for v in testa)))
    return fetta, tc, tr


def nuova_mesh(nome, rig, verts, facce, pesi, mat):
    me = bpy.data.meshes.new(nome)
    me.from_pydata(verts, [], facce)
    me.update()
    # coordinate di texture cilindriche, in metri: servono alla trama della lana
    uv = me.uv_layers.new(name='UVMap')
    cx = sum(v[0] for v in verts) / len(verts); cy = sum(v[1] for v in verts) / len(verts)
    for poly in me.polygons:
        for li in poly.loop_indices:
            x, y, z = verts[me.loops[li].vertex_index]
            uv.data[li].uv = (math.atan2(x - cx, y - cy) * 0.25, z)
    ob = bpy.data.objects.new(nome, me)
    bpy.context.scene.collection.objects.link(ob)
    gruppi = {}
    for i, wl in enumerate(pesi):
        tot = sum(w for _, w in wl) or 1
        for osso, w in wl:
            if w <= 0: continue
            if osso not in gruppi: gruppi[osso] = ob.vertex_groups.new(name=osso)
            gruppi[osso].add([i], w / tot, 'REPLACE')
    ob.parent = rig
    mod = ob.modifiers.new('scheletro', 'ARMATURE'); mod.object = rig
    me.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    return ob


def drappeggia(ob, corpo, fissati, fotogrammi=50, rigidezza=12, piega=0.8, massa=0.35):
    """Fa cadere il tessuto sul corpo con la simulazione di Blender e ne
    salva la forma finale. «fissati»: indici dei vertici cuciti (vita,
    spalle, collo). Il tessuto in eccesso si raccoglie in pieghe."""
    sc = bpy.context.scene
    g = ob.vertex_groups.new(name='spillo')
    g.add(list(fissati), 1.0, 'REPLACE')
    if 'collisione' not in corpo.modifiers:
        corpo.modifiers.new('collisione', 'COLLISION')
        corpo.collision.thickness_outer = 0.006
        corpo.collision.cloth_friction = 8
    cl = ob.modifiers.new('tessuto', 'CLOTH')
    ob.modifiers.move(len(ob.modifiers) - 1, 0)            # prima dello scheletro
    st = cl.settings
    st.quality = 6; st.mass = massa; st.air_damping = 1.5
    st.tension_stiffness = st.compression_stiffness = rigidezza
    st.shear_stiffness = rigidezza * 0.5; st.bending_stiffness = piega
    st.pin_stiffness = 1.0; st.vertex_group_mass = 'spillo'
    cl.collision_settings.distance_min = 0.006
    cl.collision_settings.use_self_collision = False
    cl.point_cache.frame_start = 1; cl.point_cache.frame_end = fotogrammi
    sc.frame_start, sc.frame_end = 1, fotogrammi
    for f in range(1, fotogrammi + 1):
        sc.frame_set(f)
    with bpy.context.temp_override(object=ob, active_object=ob, selected_objects=[ob]):
        bpy.ops.object.modifier_apply(modifier=cl.name)
    sc.frame_set(1)
    ob.vertex_groups.remove(ob.vertex_groups['spillo'])
    return ob


def tornio(profilo, n, a0, a1, cx, cy, sx, sy, chiuso):
    """profilo: [(z, rx, ry)] dall'alto in basso. Restituisce vertici e facce."""
    verts, facce = [], []
    nn = n if chiuso else n + 1
    for (z, rx, ry) in profilo:
        for i in range(nn):
            a = a0 + (a1 - a0) * i / n
            verts.append((cx + math.sin(a) * rx * sx, cy - math.cos(a) * ry * sy, z))
    for k in range(len(profilo) - 1):
        for i in range(n):
            a = k * nn + i; b = k * nn + (i + 1) % nn
            facce.append((a, b, b + nn, a + nn))
    return verts, facce


def smooth(a, b, v):
    t = max(0.0, min(1.0, (v - a) / (b - a)))
    return t * t * (3 - 2 * t)


# sezioni del volto da variare, con quanta forza al massimo
# più forti e più numerosi dal 1° dicembre 2026 («facce più varie»)
SEZIONI_VOLTO = {'nose': 0.85, 'chin': 0.7, 'cheek': 0.65, 'eyes': 0.45, 'mouth': 0.55, 'forehead': 0.5, 'head': 0.45, 'ears': 0.5, 'eyebrows': 0.5}


def volto(base, r):
    """Un volto diverso per ogni variante: pochi modificatori MakeHuman per
    sezione, con pesi moderati, simmetrici a destra e a sinistra."""
    radice = LocationService.get_mpfb_data('targets')
    for sez, forza in SEZIONI_VOLTO.items():
        cartella = os.path.join(radice, sez)
        if not os.path.isdir(cartella): continue
        nomi = sorted(f for f in os.listdir(cartella) if f.endswith('.target.gz'))
        gruppi = {}
        for f in nomi:
            chiave = f[2:] if f.startswith(('l-', 'r-')) else f
            gruppi.setdefault(chiave.replace('.target.gz', ''), []).append(f)
        # coppie incr/decr: se ne sceglie un verso solo
        scelte = r.sample(sorted(gruppi), min(len(gruppi), r.randint(2, 4)))
        for ch in scelte:
            w = r.uniform(0.1, forza)
            for f in gruppi[ch]:
                TargetService.load_target(base, os.path.join(cartella, f), weight=w)


# ---------------------------------------------------------------- le forme del volto (25 novembre 2026)
# Lo scheletro cmu_mb (quello dei movimenti registrati) non ha palpebre né mascella. Le due forme «occhi_chiusi» e
# «bocca_aperta» si calcolano sul corpo base di MPFB con i pesi dello scheletro completo (rig «default»: orbicularis03/04
# per le palpebre, jaw per la mascella) e si trasferiscono al proxy del corpo e alle sopracciglia vertice per vertice,
# dal punto più vicino del corpo base. In Unity le muove Volto.cs (sbattere gli occhi, parlare).
def _pesi_volto():
    try:
        import importlib
        m = importlib.import_module('bl_ext.user_default.mpfb')
        p = os.path.join(os.path.dirname(m.__file__), 'data', 'rigs', 'standard', 'weights.default.json')
        if os.path.exists(p): return p
    except Exception: pass
    return os.path.join(os.path.dirname(DATI('proxymeshes')), 'rigs', 'standard', 'weights.default.json')
PESI_VOLTO = _pesi_volto()

def forme_volto(base, bersagli):
    from mathutils import Matrix, kdtree
    dg = bpy.context.evaluated_depsgraph_get()
    be = base.evaluated_get(dg); mb = be.to_mesh()
    pos = [base.matrix_world @ v.co for v in mb.vertices]
    be.to_mesh_clear()
    W = json.load(open(PESI_VOLTO))['weights']
    occhi, bocca = {}, {}
    spalancati, aggrottata, alzata, triste, angoli_giu, angoli_su = {}, {}, {}, {}, {}, {}
    stretti, guance, naso, b_o, b_e, b_fv = {}, {}, {}, {}, {}, {}
    for lato in ('L', 'R'):
        su = dict((i, w) for i, w in W.get('orbicularis03.' + lato, []) if i < len(pos))
        giu = dict((i, w) for i, w in W.get('orbicularis04.' + lato, []) if i < len(pos))
        if not su or not giu: continue
        zs = [pos[i].z for i, w in su.items() if w > 0.5] or [pos[i].z for i in su]
        zg = [pos[i].z for i, w in giu.items() if w > 0.5] or [pos[i].z for i in giu]
        h = max(0.0, sum(zs) / len(zs) - sum(zg) / len(zg))
        for i, w in su.items(): occhi[i] = Vector((0, 0, -h * 0.97 * w))
        for i, w in giu.items(): occhi[i] = occhi.get(i, Vector()) + Vector((0, 0, h * 0.15 * w))
        for i, w in su.items(): spalancati[i] = Vector((0, 0, h * 0.35 * w))
        # gli occhi stretti (il sorriso vero, il sospetto, il sole negli occhi): sale la palpebra di sotto, scende un poco quella di sopra
        for i, w in giu.items(): stretti[i] = Vector((0, 0, h * 0.38 * w))
        for i, w in su.items(): stretti[i] = stretti.get(i, Vector()) + Vector((0, 0, -h * 0.14 * w))
    # le espressioni (26 novembre 2026): sopracciglia (gruppo oculi01 del rig completo) e angoli della bocca (oris07,
    # l'angolo delle labbra); Volto.cs le mescola in rabbia, paura, dolore e gioia
    for lato in ('L', 'R'):
        sop = dict((i, w) for i, w in W.get('oculi01.' + lato, []) if i < len(pos))
        if sop:
            xs = [abs(pos[i].x) for i, w in sop.items() if w > 0.3] or [abs(pos[i].x) for i in sop]
            x0, x1 = min(xs), max(xs)
            for i, w in sop.items():
                fi = max(0.0, min(1.0, (x1 - abs(pos[i].x)) / max(1e-4, x1 - x0)))     # 1 verso il naso, 0 verso la tempia
                verso = -1.0 if pos[i].x > 0 else 1.0                                  # verso la mezzeria
                aggrottata[i] = Vector((verso * 0.003 * w * fi, 0, -0.0075 * w * (0.4 + 0.6 * fi)))
                alzata[i] = Vector((0, 0, 0.007 * w))
                triste[i] = Vector((0, 0, w * (0.0095 * fi - 0.0025 * (1 - fi))))
        ang = [(pos[i], w) for i, w in W.get('oris07.' + lato, []) if i < len(pos)]
        if ang:
            sw = sum(w for _, w in ang); c = sum((p * w for p, w in ang), Vector()) / sw
            verso = 1.0 if c.x > 0 else -1.0
            for i, p in enumerate(pos):
                d2 = (p - c).length_squared
                if d2 > 0.0009: continue
                g = math.exp(-d2 / 0.011 ** 2)
                angoli_giu[i] = angoli_giu.get(i, Vector()) + Vector((0, 0.001 * g, -0.0065 * g))
                angoli_su[i] = angoli_su.get(i, Vector()) + Vector((verso * 0.004 * g, 0.0025 * g, 0.006 * g))
    # 1° dicembre 2026: le guance che salgono (risorius03), il naso arricciato del disgusto (levator06)
    for lato in ('L', 'R'):
        for i, w in W.get('risorius03.' + lato, []):
            if i < len(pos): guance[i] = Vector((0, -0.0015 * w, 0.0045 * w))
        for i, w in W.get('levator06.' + lato, []):
            if i < len(pos): naso[i] = Vector((0, -0.001 * w, 0.0042 * w))
    # le forme dei suoni (visemi): «o» (le labbra tonde, gli angoli verso il centro, in avanti), «e» (gli angoli in fuori),
    # «f/v» (il labbro di sotto sale sotto i denti di sopra). Attorno agli angoli (oris07) e alla linea fra gli angoli
    angoli = []
    for lato in ('L', 'R'):
        a_ = [(pos[i], w) for i, w in W.get('oris07.' + lato, []) if i < len(pos)]
        if a_: sw = sum(w for _, w in a_); angoli.append(sum((p * w for p, w in a_), Vector()) / sw)
    if len(angoli) == 2:
        zc = (angoli[0].z + angoli[1].z) / 2; yc = min(angoli[0].y, angoli[1].y); largo = abs(angoli[0].x - angoli[1].x) / 2
        for i, p in enumerate(pos):
            if abs(p.z - zc) > 0.04 or abs(p.x) > largo + 0.025 or p.y > yc + 0.02: continue
            gm = math.exp(-((p.x / (largo + 0.004)) ** 2 + ((p.z - zc) / 0.02) ** 2))
            for c in angoli:
                g = math.exp(-(p - c).length_squared / 0.012 ** 2)
                if g < 0.02: continue
                verso = 1.0 if c.x > 0 else -1.0
                b_o[i] = b_o.get(i, Vector()) + Vector((-verso * 0.007 * g, -0.002 * g, 0))
                b_e[i] = b_e.get(i, Vector()) + Vector((verso * 0.005 * g, 0.0015 * g, 0.001 * g))
            if gm > 0.02:
                su_giu = 1.0 if p.z > zc else -1.0
                b_o[i] = b_o.get(i, Vector()) + Vector((0, -0.004 * gm, su_giu * 0.0012 * gm))
                b_e[i] = b_e.get(i, Vector()) + Vector((0, 0.001 * gm, 0))
                if -0.016 < p.z - zc < -0.001:
                    gl = gm * math.exp(-((p.z - zc + 0.007) / 0.007) ** 2)
                    b_fv[i] = Vector((0, 0.004 * gl, 0.0035 * gl))
    jaw = dict((i, w) for i, w in W.get('jaw', []) if i < len(pos))
    if jaw:
        c = sum((pos[i] for i in jaw), Vector()) / len(jaw)
        perno = c + Vector((0, 0.07, 0.045))          # dietro e sopra il mento, verso l'orecchio (il volto guarda verso −y)
        R = Matrix.Rotation(0.32, 3, 'X')
        for i, w in jaw.items(): bocca[i] = w * ((R @ (pos[i] - perno)) + perno - pos[i])
    albero = kdtree.KDTree(len(pos))
    for i, p in enumerate(pos): albero.insert(p, i)
    albero.balance()
    pesi_corpo = taglia_bocca(bersagli[0][0], jaw, pos, albero, perno, R) if (jaw and os.environ.get('TAGLIO_BOCCA', '1') != '0') else None      # le labbra separate: di serie dal 25 novembre 2026 (TAGLIO_BOCCA=0 per tornare alla bocca chiusa)
    if pesi_corpo is not None: R = Matrix.Rotation(0.17, 3, 'X')        # con le labbra separate basta un'apertura più piccola
    for o, raggio in bersagli:
        if o.data.shape_keys is None: o.shape_key_add(name='Basis', from_mix=False)
        inv = o.matrix_world.inverted().to_3x3()
        dentro = 'teeth' in o.name.lower() or 'tongue' in o.name.lower()
        if dentro:
            # i denti e la lingua: si apre solo la bocca. I denti di sotto e la lingua girano con la mascella, quelli di sopra no
            k = o.shape_key_add(name='bocca_aperta', from_mix=False)
            zm = sum((o.matrix_world @ v.co).z for v in o.data.vertices) / max(1, len(o.data.vertices))
            lingua = 'tongue' in o.name.lower()
            for v in o.data.vertices:
                q = o.matrix_world @ v.co
                w = 0.85 if lingua else (1.0 if q.z < zm else 0.0)
                if w > 0: k.data[v.index].co = v.co + inv @ (w * ((R @ (q - perno)) + perno - q))
            continue
        for nome, spost in (('occhi_chiusi', occhi), ('bocca_aperta', bocca), ('occhi_spalancati', spalancati),
                            ('fronte_aggrottata', aggrottata), ('fronte_alzata', alzata), ('fronte_triste', triste),
                            ('angoli_giu', angoli_giu), ('angoli_su', angoli_su), ('occhi_stretti', stretti), ('guance_su', guance),
                            ('naso_arricciato', naso), ('bocca_o', b_o), ('bocca_e', b_e), ('bocca_fv', b_fv)):
            if not spost and nome not in ('occhi_chiusi', 'bocca_aperta'): continue
            k = o.shape_key_add(name=nome, from_mix=False)
            for v in o.data.vertices:
                q = o.matrix_world @ v.co
                if nome == 'bocca_aperta' and pesi_corpo is not None and o is bersagli[0][0]:
                    # il corpo con le labbra tagliate: la mascella ruota ogni vertice secondo il suo peso, lato per lato
                    w = pesi_corpo[v.index]
                    if w > 0: k.data[v.index].co = v.co + inv @ (w * ((R @ (q - perno)) + perno - q))
                    continue
                _, i, d = albero.find(q)
                if d <= raggio and i in spost: k.data[v.index].co = v.co + inv @ spost[i]


ZL = [None]          # la quota della linea delle labbra dell'ultima figura (taglia_bocca), per la barba


def taglia_bocca(corpo, jaw, pos, albero, perno, R):
    """Il proxy del corpo ha le labbra unite: si separano lungo la linea delle labbra e dietro si mette un fondo scuro.
    La linea si trova sul corpo base, che ha la bocca aperta: sulla mezzeria del volto, il bordo alto del labbro di sotto
    (peso della mascella alto) e il bordo basso del labbro di sopra (peso basso); la linea sta in mezzo. Si tagliano i
    lati del proxy che corrono lungo quella linea, davanti; il lato di sotto segue poi la mascella, quello di sopra no.
    Restituisce il peso della mascella di ogni vertice del corpo dopo il taglio (None se la linea non si trova)."""
    import bmesh
    mw = corpo.matrix_world
    mezzo = [i for i in range(len(pos)) if abs(pos[i].x) < 0.006]
    ymin = min(pos[i].y for i in jaw)
    # la superficie esterna, sulla mezzeria: dall'alto in giù, il primo punto con un po' di peso della mascella è il
    # bordo alto del labbro di sotto; il punto senza peso subito sopra è il bordo del labbro di sopra (il labbro di sotto
    # ha un peso basso e graduale, 0,3–0,6: guardato sull'allievo il 25 novembre 2026)
    # il profilo: il punto più avanti ogni 2 mm di altezza (con il mento che sporge, le labbra stanno più indietro del
    # mento di oltre 6 mm: un quarto delle figure, 25 novembre 2026)
    fasce = {}
    for i in mezzo:
        k = round(pos[i].z / 0.002)
        if k not in fasce or pos[i].y < pos[fasce[k]].y: fasce[k] = i
    fuori = sorted((pos[i].z, jaw.get(i, 0.0)) for i in fasce.values())
    zs = next((z for z, w in reversed(fuori) if w >= 0.25), None)
    if zs is not None: ymin = min(pos[i].y for i in mezzo if abs(pos[i].z - zs) < 0.02)      # il davanti, all'altezza delle labbra
    if os.environ.get('TAGLIO_DEBUG'): print('BOCCA fuori (z,w):', [(round(z, 4), round(w, 2)) for z, w in fuori][-40:])
    if zs is None: return None
    sopra = [z for z, w in fuori if z > zs and w < 0.1]
    if not sopra: return None
    # la fessura tra le labbra: sopra il punto dove il peso della mascella finisce, il punto della superficie esterna che
    # rientra di più (le labbra sporgono, la fessura no)
    # cercata sul proxy, che è la pelle vera: sul corpo base i punti dentro la bocca stanno quasi a filo delle labbra
    # (nel vecchio, figura 72 del 1216, il 25 novembre 2026), e lì la fessura si confondeva con l'interno
    def peso(co):
        _, i, d = albero.find(mw @ co)
        return jaw.get(i, 0.0) if d < 0.02 else 0.0
    pelle = [mw @ v.co for v in corpo.data.vertices]
    fessura = [(q.y, q.z) for q in pelle if abs(q.x) < 0.004 and q.y < ymin + 0.012 and zs + 0.006 < q.z < zs + 0.03]
    if not fessura:
        fessura = [(pos[i].y, pos[i].z) for i in mezzo if pos[i].y < ymin + 0.012 and zs + 0.006 < pos[i].z < zs + 0.03 and jaw.get(i, 0.0) < 0.03]
    # non il punto più indietro di tutti (il volto sporge salendo, e vincerebbe sempre il fondo), ma quello che rientra
    # di più rispetto alla pelle subito sopra e subito sotto (8 mm): la fessura tra due labbra (Cilia, 25 novembre 2026)
    profilo = [(q.z, q.y) for q in pelle if abs(q.x) < 0.004 and q.y < ymin + 0.012]
    def rientra(y, z):
        sotto = [b for a, b in profilo if z - 0.008 <= a < z - 0.0005]
        sopra_ = [b for a, b in profilo if z + 0.0005 < a <= z + 0.008]
        return y - max(min(sotto), min(sopra_)) if sotto and sopra_ else -1.0
    zl = max(fessura, key=lambda p: rientra(*p))[1] if fessura else (zs + min(sopra)) / 2        # la linea delle labbra
    if os.environ.get('TAGLIO_DEBUG'): print('BOCCA zs', round(zs, 4), 'ymin', round(ymin, 4), 'fessura', sorted((round(z, 4), round(y, 4)) for y, z in fessura))
    bm = bmesh.new(); bm.from_mesh(corpo.data); bm.verts.ensure_lookup_table()
    def sulla_linea(p):
        q = mw @ p
        return abs(q.x) < 0.019 and abs(q.z - zl) < 0.0045 and q.y < ymin + 0.012
    taglio = [e for e in bm.edges if len(e.link_faces) == 2 and sulla_linea(e.verts[0].co) and sulla_linea(e.verts[1].co)]
    print('BOCCA linea a z', round(zl, 4), 'lati da tagliare:', len(taglio))
    ZL[0] = zl
    if not taglio:
        bm.free(); return None
    centro = sum(((mw @ v.co) for e in taglio for v in e.verts), Vector()) / (2 * len(taglio))
    if os.environ.get('TAGLIO_DEBUG'):
        fr = sorted(((mw @ v.co).z, (mw @ v.co).y) for v in bm.verts if abs((mw @ v.co).x) < 0.004 and zl - 0.06 < (mw @ v.co).z < zl + 0.06)
        print('BOCCA base (z,y,w):', [(round(pos[i].z,4), round(pos[i].y,4), round(jaw.get(i,0.0),2)) for i in sorted(mezzo, key=lambda i: pos[i].z) if zl-0.06<pos[i].z<zl+0.06 and pos[i].y<ymin+0.03]); print('BOCCA centro taglio', [round(c, 4) for c in centro], 'mezzeria del proxy (z, y):', [(round(z, 4), round(y, 4)) for z, y in fr])
    largo = max(abs((mw @ v.co).x - centro.x) for e in taglio for v in e.verts)
    bmesh.ops.split_edges(bm, edges=taglio)
    bm.verts.ensure_lookup_table()
    pesi = []
    for v in bm.verts:
        q = mw @ v.co
        zf = sum((mw @ f.calc_center_median()).z for f in v.link_faces) / len(v.link_faces) if v.link_faces else q.z
        if abs(q.x) < 0.035 and q.y < ymin + 0.03 and zl - 0.03 < q.z < zl + 0.012 and v.link_faces:
            # vicino alla linea: il labbro di sotto (le facce sotto la linea) si muove tutto con la mascella, quello di
            # sopra resta; più in giù il peso sfuma verso quello del corpo base, per non strappare il mento
            # e più al centro che agli angoli, che restano chiusi: la bocca si apre a ovale
            fx = max(0.0, 1.0 - (abs(q.x) / 0.021) ** 2)
            if zf >= zl: pesi.append(0.0)
            else:
                t = max(0.0, min(1.0, (zl - q.z - 0.018) / 0.012))
                pieno = (1 - t) * 1.0 + t * max(peso(v.co), 0.6)
                pesi.append(fx * pieno + (1 - fx) * peso(v.co))
        else:
            pesi.append(peso(v.co))
    bm.to_mesh(corpo.data); bm.free(); corpo.data.update()
    # il fondo scuro della bocca, un ovale poco dietro la linea delle labbra, che segue la testa
    rig = corpo.parent
    n = 16; c = (centro.x, centro.y + 0.022, centro.z - 0.006)
    verts = [c] + [(c[0] + math.cos(2 * math.pi * k / n) * largo * 0.95, c[1], c[2] + math.sin(2 * math.pi * k / n) * 0.016) for k in range(n)]
    facce = [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)]
    nuova_mesh('bocca', rig, verts, facce, [[('Head', 1)]] * len(verts), materiale('bocca', lin((40, 14, 14)), 0.6))
    return pesi


def occhi_separati(rig):
    """Gli occhi in due pezzi (1° dicembre 2026, «occhi vivi»): «occhio.L» e «occhio.R», attaccati all'osso della testa
    con il perno al centro del bulbo, senza pelle né pesi; in Unity Sguardo.cs li gira verso quello che guardano."""
    occ = next((o for o in rig.children if o.type == 'MESH' and 'low-poly' in o.name), None)
    if occ is None: return
    from mathutils import Matrix
    for m in [m for m in occ.modifiers]: occ.modifiers.remove(m)
    occ.vertex_groups.clear()
    mw = occ.matrix_world.copy()
    me = occ.data
    # i vertici di ogni lato (x del mondo > 0: l'occhio sinistro del personaggio, che guarda verso −y)
    import bmesh
    for lato, segno in (('L', 1), ('R', -1)):
        bm = bmesh.new(); bm.from_mesh(me)
        via = [v for v in bm.verts if (mw @ v.co).x * segno <= 0]
        bmesh.ops.delete(bm, geom=via, context='VERTS')
        nuova = bpy.data.meshes.new('occhio.' + lato); bm.to_mesh(nuova); bm.free()
        for mat in me.materials: nuova.materials.append(mat)
        pts = [mw @ v.co for v in nuova.vertices]
        if not pts: continue
        # il centro del bulbo: a metà tra gli estremi (la cornea sporge davanti e sposterebbe la media)
        c = Vector(((max(p.x for p in pts) + min(p.x for p in pts)) / 2, (max(p.y for p in pts) + min(p.y for p in pts)) / 2 + 0.001,
                    (max(p.z for p in pts) + min(p.z for p in pts)) / 2))
        nuova.transform(mw)                                   # in coordinate del mondo…
        nuova.transform(Matrix.Translation(-c))               # …con l'origine al centro del bulbo
        ob = bpy.data.objects.new('occhio.' + lato, nuova)
        bpy.context.scene.collection.objects.link(ob)
        ob.parent = rig; ob.parent_type = 'BONE'; ob.parent_bone = 'Head'
        bpy.context.view_layer.update()
        ob.matrix_world = Matrix.Translation(c)
    bpy.data.objects.remove(occ, do_unlink=True)


# chi porta la barba (1° dicembre 2026, ipotesi: nel Duecento fiorentino molti uomini erano rasati, i chierici sempre)
BARBA = {'popolano': 0.5, 'artigiano': 0.5, 'contadino': 0.55, 'vecchio': 0.6, 'mercante': 0.3, 'cavaliere': 0.25}


def barba(rig, corpo, var, sp, tinta, r2):
    """La barba o i baffi, dipinti nella foto della pelle di questa figura (1° dicembre 2026): il corpo è troppo rado
    (poche decine di triangoli sulla mascella) per una barba fatta di facce, che veniva a spigoli. Per ogni punto della
    foto si cerca il punto del viso che gli corrisponde e, se cade nella zona della barba, lo si scurisce verso il colore
    dei capelli, con il bordo morbido e un poco di rumore, come i peli. Quattro specie: barba corta (di qualche giorno),
    barbetta (sul mento, con i baffi), barba piena, baffi."""
    forza = var.get('forza', {})
    specie = os.environ.get('BARBA_PROVA') or forza.get('barba')      # BARBA_PROVA=piena…: per provare
    if specie is None:
        if var['sesso'] != 'm' or var['eta'] < 0.45 or sp.get('tonsura') or sp.get('scapolare'): return
        if r2.random() > BARBA.get(var['ruolo'], 0.2): return
        specie = r2.choices(['corta', 'barbetta', 'piena', 'baffi'], weights=[0.4, 0.22, 0.26, 0.12])[0]
    if not specie or ZL[0] is None: return
    zl = ZL[0]
    me = corpo.data; mw = corpo.matrix_world
    uvl = me.uv_layers.active
    mat = next((m for m in me.materials if m and m.use_nodes), None)
    img = next((n.image for n in mat.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image and n.image.size[0]), None) if mat else None
    if uvl is None or img is None: print('BARBA: niente foto della pelle'); return
    import numpy as np
    W_, H_ = img.size
    px = np.empty(W_ * H_ * 4, dtype=np.float32); img.pixels.foreach_get(px); px = px.reshape(H_, W_, 4)
    davanti = min((mw @ v.co).y for v in me.vertices if abs((mw @ v.co).z - zl) < 0.02 and abs((mw @ v.co).x) < 0.02)
    dens = {'corta': 0.38, 'barbetta': 0.78, 'piena': 0.82, 'baffi': 0.8}[specie]
    t = tinta if tinta else (0.2, 0.15, 0.1)
    pelo = np.array([c ** 2.2 * 0.92 for c in t[:3]], dtype=np.float32)       # i colori dei capelli sono sRGB, la foto lineare
    rr = random.Random(var['seme'])

    def morbido(a, b, x): x = min(1.0, max(0.0, (x - a) / (b - a))); return x * x * (3 - 2 * x)

    def ellisse(x, z, cx, cz, rx, rz, bordo=0.3):
        d = math.sqrt(((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2)
        return 1 - morbido(1 - bordo, 1 + bordo, d)

    def quanto(q):
        """Quanta barba in un punto del viso (0–1): forme tonde, con il bordo morbido."""
        ax, dz, dy = abs(q.x), q.z - zl, q.y - davanti
        fuori = 1 - morbido(0.06, 0.085, dy)                                       # non sul collo dietro, non sulle orecchie
        if fuori <= 0 or ax > 0.085: return 0.0
        labbra = 1 - ellisse(ax, dz, 0, 0.0005, 0.029, 0.0105, 0.25)               # le labbra restano scoperte
        baffi = ellisse(ax, dz + 0.0025 * (ax / 0.03) ** 2, 0, 0.0145, 0.033, 0.0085, 0.35)    # un arco che scende agli angoli
        if specie == 'baffi': return baffi * labbra * fuori
        mento = ellisse(ax, dz, 0, -0.042, 0.031, 0.036, 0.3)
        if specie == 'barbetta': return max(baffi, mento) * labbra * fuori
        basso = -0.092 if specie == 'piena' else -0.08
        sopra = 0.006 + 0.36 * max(0.0, ax - 0.032)                                # la linea delle guance sale verso le orecchie
        guance = (1 - morbido(sopra - 0.009, sopra + 0.009, dz)) * morbido(basso, basso + 0.016, dz)
        return max(baffi, mento, guance) * labbra * fuori

    def ciuffi(q):
        """Il rumore dei peli: a ciuffi di due millimetri, non a puntini."""
        k = (math.floor(q.x * 500), math.floor(q.y * 500), math.floor(q.z * 500))
        return (math.sin(k[0] * 12.9898 + k[1] * 78.233 + k[2] * 37.719) * 43758.5453) % 1.0

    # i triangoli del viso, nello spazio della foto. Primo giro: per ogni punto della foto, quanta barba vuole il punto
    # del viso che lo usa; se lo usano più punti (in questa pelle una parte della guancia e della mascella si dividono
    # la foto), vale il meno barbuto, perché la pelle nuda non si sporchi
    voglia = {}
    me.calc_loop_triangles()
    for tri in me.loop_triangles:
        P = [mw @ me.vertices[i].co for i in tri.vertices]
        U = [uvl.data[li].uv for li in tri.loops]
        xs = [u.x * W_ for u in U]; ys = [u.y * H_ for u in U]
        x0, x1 = max(0, int(min(xs))), min(W_ - 1, int(max(xs)) + 1); y0, y1 = max(0, int(min(ys))), min(H_ - 1, int(max(ys)) + 1)
        if (x1 - x0) * (y1 - y0) > 40000: continue                                  # triangoli che coprono mezza foto: non del viso
        den = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
        if abs(den) < 1e-9: continue
        vicino = not all(abs(p.x) > 0.085 or p.z < zl - 0.11 or p.z > zl + 0.05 or p.y > davanti + 0.09 for p in P)
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                a = ((ys[1] - ys[2]) * (x + 0.5 - xs[2]) + (xs[2] - xs[1]) * (y + 0.5 - ys[2])) / den
                b = ((ys[2] - ys[0]) * (x + 0.5 - xs[2]) + (xs[0] - xs[2]) * (y + 0.5 - ys[2])) / den
                c = 1 - a - b
                if a < -0.01 or b < -0.01 or c < -0.01: continue
                if not vicino:
                    if (x, y) in voglia: voglia[(x, y)] = (0.0, voglia[(x, y)][1])
                    continue
                q = P[0] * a + P[1] * b + P[2] * c
                w = quanto(q)
                if (x, y) in voglia: w = min(w, voglia[(x, y)][0])
                voglia[(x, y)] = (w, q)
    # secondo giro: si dipinge
    for (x, y), (w, q) in voglia.items():
        if w <= 0.01 or q is None: continue
        w *= dens * (0.7 + 0.3 * ciuffi(q) + 0.1 * rr.random())                    # i peli: a ciuffi
        px[y, x, :3] = px[y, x, :3] * (1 - w) + pelo * w
    nuova = bpy.data.images.new('pelle-barba', W_, H_)
    nuova.pixels.foreach_set(px.ravel())
    for n in mat.node_tree.nodes:
        if n.type == 'TEX_IMAGE' and n.image == img: n.image = nuova
    print('BARBA', specie)


def crea(var):
    r = random.Random(var['seme'])
    forza = var.get('forza', {})
    pulisci()
    m = var['sesso'] == 'm'
    macro = {'gender': r.uniform(0.92, 1.0) if m else r.uniform(0.0, 0.08), 'age': var['eta'],
             'muscle': r.uniform(0.4, 0.6), 'weight': r.uniform(0.3, 0.55), 'proportions': r.uniform(0.4, 0.6),
             'height': forza.get('statura') or (r.uniform(0.3, 0.55) if var['eta'] <= 0.9 else r.uniform(0.18, 0.34)), 'cupsize': 0.45, 'firmness': 0.5,
             'race': {'caucasian': 0.92, 'african': 0.03, 'asian': 0.05}}
    base = HumanService.create_human(macro_detail_dict=macro)
    volto(base, random.Random(var['seme'] * 13 + 5))       # un caso suo: i volti si possono cambiare senza cambiare le vesti
    HumanService.add_builtin_rig(base, 'cmu_mb')
    rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    rig.name = f'figura-{var["n"]:02d}'
    proxy = ('male1591' if m else 'female1605') if not os.environ.get('CORPO_FINE') else ('male_generic' if m else 'female_generic')      # CORPO_FINE=1: il corpo dettagliato (prova del 25 novembre 2026)
    HumanService.add_mhclo_asset(os.path.join(DATI('proxymeshes'), proxy, proxy + '.proxy'), base, asset_type='Proxymeshes', subdiv_levels=0)
    HumanService.add_mhclo_asset(os.path.join(DATI('eyes'), 'low-poly', 'low-poly.mhclo'), base, asset_type='Eyes', subdiv_levels=0, material_type='MAKESKIN')
    if var['eta'] > 0.25:
        sop = f'eyebrow{r.randint(1, 12):03d}'
        HumanService.add_mhclo_asset(os.path.join(DATI('eyebrows'), sop, sop + '.mhclo'), base, asset_type='Eyebrows', subdiv_levels=0, material_type='MAKESKIN')
    # le ciglia, i denti e la lingua (1° dicembre 2026, «bocca vera dentro», «occhi vivi»): con un caso tutto loro
    r2 = random.Random(var['seme'] * 7 + 3)
    if not os.environ.get('SENZA_BOCCA_DENTRO'):
        cig = f'eyelashes0{r2.randint(1, 4)}'
        for tipo, nome in (('Eyelashes', cig), ('Teeth', 'teeth_base'), ('Tongue', 'tongue01')):
            try: HumanService.add_mhclo_asset(os.path.join(DATI(tipo.lower()), nome, nome + '.mhclo'), base, asset_type=tipo, subdiv_levels=0, material_type='MAKESKIN')
            except Exception as e: print('ASSET', tipo, 'non messo:', e)
        # i denti di MakeHuman sono fitti (migliaia di vertici): dietro le labbra ne basta un ottavo
        for o in rig.children:
            if o.type == 'MESH' and ('teeth' in o.name.lower() or 'tongue' in o.name.lower()):
                bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
                bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
                bpy.ops.mesh.decimate(ratio=0.12 if 'teeth' in o.name.lower() else 0.35)
                bpy.ops.object.mode_set(mode='OBJECT')
                # un colore solo, avorio o rosa (la foto dei denti di MakeHuman, scurita dietro le labbra, sembrava nera)
                o.data.materials.clear()
                o.data.materials.append(materiale('denti', lin((226, 214, 190)), 0.35) if 'teeth' in o.name.lower() else materiale('lingua', lin((176, 86, 82)), 0.5))
    corpo = next(o for o in rig.children if o.type == 'MESH' and proxy in o.name)

    # --- chi è e come veste: lo decide il ruolo
    sp = SPEC[var['ruolo']]
    ceto = var['ceto']
    if 'veste' in forza: veste = lin(forza['veste'])
    elif 'colori' in sp: veste = lin(r.choice(sp['colori']))
    elif ceto == 'popolo': veste = lin(r.choice(LANA) if r.random() < 0.6 else tuple(int(c * 0.8) for c in r.choice(TINTE)))
    elif ceto == 'mercante': veste = lin(r.choice(TINTE) if r.random() < 0.8 else r.choice(LANA))
    else: veste = lin(r.choice(GRANA) if r.random() < 0.5 else r.choice(TINTE))
    calze = lin(r.choice(GRANA) if ceto == 'nobile' and r.random() < 0.5 else r.choice(NERO) if ceto == 'clero' else r.choice(LANA + TINTE[:3]))
    if 'calze' in forza: calze = lin(forza['calze'])
    scarpe = lin(r.choice(CUOIO))
    orlo = forza.get('orlo') or r.uniform(*sp['orlo'])
    capo = forza.get('capo') or r.choice(sp['capo'])
    if os.environ.get('CAPO_PROVA'): capo = os.environ['CAPO_PROVA']      # per provare un copricapo
    mantello = ('mantello' in forza) if forza else r.random() < sp.get('mantello', 0)
    pelle_tinta = r.choice(PELLI)
    capelli_tinta = (0.42, 0.4, 0.38) if var['eta'] > 0.78 and r.random() < 0.7 else r.choice(CAPELLI_COL)
    if var['eta'] > 0.9: capelli_tinta = r.choice([(0.78, 0.77, 0.74), (0.62, 0.61, 0.59)])      # i vecchi: bianchi o grigi, sempre

    # --- pelle: la texture MakeHuman adatta all'età
    eta_pelle = 'young' if var['eta'] < 0.62 else 'middleage' if var['eta'] < 0.78 else 'old'
    nome_pelle = f'{eta_pelle}_caucasian_{"male" if m else "female"}'
    cartella = os.path.join(DATI('skins'), nome_pelle)
    png = next((os.path.join(dp, f) for dp, _, fs in os.walk(cartella) for f in fs if f.endswith('diffuse.png')), None)
    img = bpy.data.images.load(png) if png else None
    if img and max(img.size) > 1024: img.scale(1024, 1024)
    M = {
        'pelle': materiale('pelle', (1, 1, 1, 1), 0.55, img),
        'veste': materiale('veste', veste, 0.9),
        'calze': materiale('calze', calze, 0.9),
        'scarpe': materiale('scarpe', scarpe, 0.7),
    }
    corpo.data.materials.clear()
    for k in ['pelle', 'veste', 'calze', 'scarpe']: corpo.data.materials.append(M[k])
    PELLE = {'Head', 'Neck', 'Neck1', 'LeftHand', 'RightHand', 'LThumb', 'RThumb', 'LeftFingerBase', 'RightFingerBase', 'LeftHandFinger1', 'RightHandFinger1'}
    CALZE = {'LHipJoint', 'RHipJoint', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg'}
    SCARPE = {'LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase'}
    z_sotto = orlo * rig.data.bones['Head'].tail_local.z / 1.7 + 0.04
    for p in corpo.data.polygons:
        conta = {}
        for vi in p.vertices:
            o = osso_dominante(corpo, corpo.data.vertices[vi]); conta[o] = conta.get(o, 0) + 1
        o = max(conta, key=conta.get)
        # le gambe sopra l'orlo stanno sotto la veste: stesso colore, così
        # se la gonna si apre camminando non affiora un'altra tinta
        if o in CALZE and (corpo.matrix_world @ p.center).z > z_sotto:
            o = 'Hips'
        p.material_index = 0 if o in PELLE else 2 if o in CALZE else 3 if o in SCARPE else 1

    # --- misure del corpo a riposo
    fetta, tc, tr = misure(corpo)
    B = {b.name: b for b in rig.data.bones}
    zh = B['Hips'].head_local.z
    zv = zh + 0.1 * (zh / 0.874)                 # vita
    zg = B['LeftLeg'].head_local.z                # ginocchio
    altezza = B['Head'].tail_local.z

    # --- la gonna della gonnella (o della veste): segue anche e cosce
    # profilo: vita, il punto più largo dei fianchi, poi una svasatura
    # regolare fino all'orlo; si controlla solo che copra le gambe
    z_orlo = orlo * altezza / 1.7
    fv = fetta(zv, 0.02) or (0, 0, 0.14, 0.1)
    fianchi = [fetta(zv - 0.02 * i, 0.02) for i in range(1, 14)]
    fianchi = [(f, zv - 0.02 * (i + 1)) for i, f in enumerate(fianchi) if f]
    (fh, zfh) = max(fianchi, key=lambda x: x[0][2]) if fianchi else (fv, zv - 0.15)
    # più stoffa del necessario all'orlo: cadendo si raccoglie in pieghe
    svasa = 0.2 if not m else {'popolo': 0.09, 'mercante': 0.13, 'nobile': 0.17, 'clero': 0.15}[ceto]
    ring = []
    k = 16
    for i in range(k + 1):
        t = i / k
        z = zv + (z_orlo - zv) * t
        if z >= zfh:                             # dalla vita ai fianchi
            u = (zv - z) / max(1e-3, zv - zfh)
            rx = fv[2] + 0.004 + (fh[2] + 0.02 - fv[2]) * math.sin(u * math.pi / 2)
            ry = fv[3] + 0.006 + (fh[3] + 0.025 - fv[3]) * math.sin(u * math.pi / 2)
        else:                                    # dai fianchi all'orlo
            u = (zfh - z) / max(1e-3, zfh - z_orlo)
            rx = fh[2] + 0.02 + svasa * u
            ry = fh[3] + 0.025 + svasa * 0.8 * u
            f = fetta(z, 0.03)
            if f:                                # le gambe stanno dentro
                rx = max(rx, f[2] + 0.03); ry = max(ry, f[3] + 0.04)
        ring.append((z, rx, ry, fv[0], fv[1]))
    cx0, cy0 = ring[0][3], ring[0][4]
    # quanto la gonna segue le gambe: molto la gonnella corta, poco la veste
    # lunga, che altrimenti si dividerebbe in due tubi come un paio di brache
    segue = 0.85 if orlo > 0.35 else 0.6 if orlo > 0.15 else 0.4

    def come_gonna(x, z):
        t = smooth(zv, z_orlo, z) * segue
        lato = smooth(-1.0, 1.0, (x - cx0) / 0.2)
        basso = smooth(zg + 0.05, zg - 0.25, z) * 0.35
        return [('Hips', 1 - t), ('LeftUpLeg', t * lato * (1 - basso)), ('RightUpLeg', t * (1 - lato) * (1 - basso)),
                ('LeftLeg', t * lato * basso), ('RightLeg', t * (1 - lato) * basso)]

    N = 56
    verts, facce = tornio([(z, rx, ry) for (z, rx, ry, _, _) in ring], N, 0, 2 * math.pi, cx0, cy0, 1, 1, True)
    # pieghe impostate: la stoffa raccolta in vita forma cannoni verticali
    lobi = 14 if orlo < 0.2 else 10
    for i, (x, y, z) in enumerate(verts):
        a = (i % N) / N * 2 * math.pi
        t = smooth(zv, z_orlo, z)
        k = 1 + (0.012 + 0.05 * t) * math.sin(lobi * a)
        verts[i] = (cx0 + (x - cx0) * k, cy0 + (y - cy0) * k, z)
    pesi = [come_gonna(x, z) for (x, y, z) in verts]
    gonna = nuova_mesh('gonna', rig, verts, facce, pesi, M['veste'])
    pesi_gonna = pesi
    if PIEGHE:
        drappeggia(gonna, corpo, range(2 * N), rigidezza=15 if ceto == 'popolo' else 10, piega=1.2 if m else 0.6)

    def pannello(nome, a0, a1, z_alto, z_basso, scarto, mat, fissa=True):
        """Un telo davanti o dietro (grembiule, scapolare) che segue la gonna
        e poi cade per conto suo."""
        prof = []
        for i in range(9):
            z = z_alto + (z_basso - z_alto) * i / 8
            if z >= zv:
                f = fetta(z, 0.03) or fv
                prof.append((z, f[2] + scarto, f[3] + scarto))
            else:
                j = min(range(len(ring)), key=lambda q: abs(ring[q][0] - z))
                prof.append((z, ring[j][1] + scarto + 0.02, ring[j][2] + scarto + 0.02))
        nn = 16
        verts, facce = tornio(prof, nn, a0, a1, cx0, cy0, 1, 1, False)
        ob = nuova_mesh(nome, rig, verts, facce, [come_gonna(x, z) if z < zv else [('Spine', 0.6), ('Spine1', 0.4)] for (x, _, z) in verts], mat)
        if PIEGHE and fissa:
            if 'collisione' not in gonna.modifiers:
                gonna.modifiers.new('collisione', 'COLLISION'); gonna.collision.thickness_outer = 0.006
            drappeggia(ob, corpo, range(nn + 1), rigidezza=14, piega=2.0, massa=0.3)
        return ob

    # --- cintura
    if m or r.random() < 0.5:
        f = fetta(zv + 0.01, 0.02) or (0, 0, 0.15, 0.11)
        verts, facce = tornio([(zv + 0.03, f[2] + 0.012, f[3] + 0.012), (zv - 0.005, f[2] + 0.014, f[3] + 0.014)], 28, 0, 2 * math.pi, f[0], f[1], 1, 1, True)
        nuova_mesh('cintura', rig, verts, facce, [[('Hips', 1)]] * len(verts), materiale('cuoio', lin(r.choice(CUOIO)), 0.6))

    # --- mantello: dalle spalle in giù, aperto davanti
    zs = B['LeftArm'].head_local.z
    zc = B['Neck'].head_local.z
    if mantello:
        colore = lin(forza['mantello']) if 'mantello' in forza else lin(r.choice(TINTE + GRANA) if ceto == 'nobile' else r.choice(LANA + TINTE))
        fino = (0.3 if not m else r.uniform(0.35, 0.6)) * altezza / 1.7
        fs = fetta(zs - 0.03, 0.03)
        prof = [(zc + 0.02, 0.075, 0.07), (zs + 0.01, fs[2] + 0.03, fs[3] + 0.04)]
        for i in range(1, 6):
            z = zs - (zs - fino) * i / 5
            f = fetta(z, 0.04) or fs
            prof.append((z, max(fs[2] + 0.04, f[2] + 0.06) + 0.02 * i, max(fs[3] + 0.05, f[3] + 0.07) + 0.02 * i))
        prof = [prof[0], prof[1]] + [(z, rx * 1.12, ry * 1.12) for (z, rx, ry) in prof[2:]]   # stoffa abbondante
        verts, facce = tornio(prof, 34, math.pi * 0.6, math.pi * 1.4, fs[0], fs[1], 1, 1, False)
        pesi = []
        for (x, y, z) in verts:
            a = smooth(zc, zs - 0.25, z)
            b = smooth(zs - 0.25, fino, z) * 0.35
            lato = smooth(-0.6, 0.6, x / 0.2)
            pesi.append([('Neck', (1 - a) * 0.6), ('Spine1', (1 - a) * 0.4 + a * (1 - b) * 0.5), ('Spine', a * (1 - b) * 0.5),
                         ('Hips', b * 0.4), ('LeftUpLeg', b * 0.6 * lato), ('RightUpLeg', b * 0.6 * (1 - lato))])
        ob = nuova_mesh('mantello', rig, verts, facce, pesi, materiale('mantello', colore, 0.92))
        if PIEGHE:
            drappeggia(ob, corpo, range(2 * 35), rigidezza=12, piega=1.5, massa=0.45)

    # --- accessori del mestiere
    accessori = []
    if r.random() < sp.get('grembiule', 0):
        col = lin(r.choice(LINO)) if r.random() < 0.6 or not m else lin(r.choice(CUOIO))
        fondo = max(z_orlo + 0.08, zg - 0.12) if m else z_orlo + 0.25
        pannello('grembiule', -math.pi * 0.3, math.pi * 0.3, zv + 0.01, fondo, 0.02, materiale('grembiule', col, 0.9))
        accessori.append('grembiule')
    if sp.get('scapolare'):
        mat = materiale('scapolare', tuple(c * 0.8 for c in veste[:3]) + (1,), 0.92)
        pannello('scapolare', -math.pi * 0.16, math.pi * 0.16, zs, zg - 0.18, 0.025, mat)
        pannello('scapolare-dietro', math.pi * 0.84, math.pi * 1.16, zs, zg - 0.18, 0.025, mat)
        accessori.append('scapolare')
    if sp.get('cordone'):
        f = fetta(zv + 0.01, 0.02) or fv
        verts, facce = tornio([(zv + 0.012, f[2] + 0.03, f[3] + 0.03), (zv - 0.004, f[2] + 0.032, f[3] + 0.032)], 28, 0, 2 * math.pi, f[0], f[1], 1, 1, True)
        nuova_mesh('cordone', rig, verts, facce, [[('Hips', 1)]] * len(verts), materiale('cordone', lin((200, 190, 160)), 0.95))
        accessori.append('cordone')
    if r.random() < sp.get('borsa', 0):
        # la scarsella appesa alla cintura, sul fianco destro
        x0 = cx0 - (fv[2] + 0.035)
        verts = [(x0 + dx, cy0 + dy, zv - 0.03 + dz) for dz in (0, -0.15) for (dx, dy) in ((-0.02, -0.06), (0.02, -0.06), (0.02, 0.06), (-0.02, 0.06))]
        facce = [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]
        nuova_mesh('scarsella', rig, verts, facce, [[('Hips', 1)]] * 8, materiale('scarsella', lin(r.choice(CUOIO)), 0.6))
        accessori.append('scarsella')
    if (forza.get('spada') if forza else r.random() < sp.get('spada', 0)):
        # la spada nel fodero, appesa a sinistra e inclinata all'indietro
        x0 = cx0 + fv[2] + 0.04
        alto, basso = Vector((x0, cy0 + 0.02, zv - 0.02)), Vector((x0 + 0.03, cy0 + 0.3, zv - 0.82))
        d = (basso - alto).normalized(); u = Vector((1, 0, 0)).cross(d).normalized() * 0.022; w = Vector((0.012, 0, 0))
        verts = [tuple(p + a + b) for p in (alto, basso) for a, b in ((u, w), (-u, w), (-u, -w), (u, -w))]
        facce = [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]
        nuova_mesh('spada', rig, verts, facce, [[('Hips', 1)]] * 8, materiale('fodero', lin((40, 30, 24)), 0.5))
        accessori.append('spada')

    # --- il capo
    def guscio(nome, centro, raggi, z_taglio, faccia_aperta, mat, osso_basso='Neck'):
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=1)
        for v in bm.verts:
            v.co = Vector((centro.x + v.co.x * raggi.x, centro.y + v.co.y * raggi.y, centro.z + v.co.z * raggi.z))
        via = [f for f in bm.faces if f.calc_center_median().z < z_taglio or
               (faccia_aperta and f.calc_center_median().y < centro.y - raggi.y * 0.35 and f.calc_center_median().z < centro.z + raggi.z * 0.45)]
        bmesh.ops.delete(bm, geom=via, context='FACES')
        verts = [tuple(v.co) for v in bm.verts]
        idx = {v: i for i, v in enumerate(bm.verts)}
        facce = [tuple(idx[v] for v in f.verts) for f in bm.faces]
        bm.free()
        pesi = [[('Head', smooth(zc + 0.02, centro.z, z)), (osso_basso, 1 - smooth(zc + 0.02, centro.z, z))] for (_, _, z) in verts]
        return nuova_mesh(nome, rig, verts, facce, pesi, mat)

    if capo == 'cappuccio':
        col = lin(forza['cappuccio']) if 'cappuccio' in forza else lin(r.choice(LANA + TINTE))
        mat = materiale('cappuccio', col, 0.92)
        guscio('cappuccio', tc + Vector((0, 0.012, 0.01)), tr + Vector((0.018, 0.02, 0.02)), tc.z - tr.z * 0.85, True, mat)
        fs = fetta(zs - 0.02, 0.03)
        verts, facce = tornio([(zc + 0.05, 0.075, 0.085), (zc - 0.02, 0.12, 0.11), (zs - 0.06, fs[2] + 0.05, fs[3] + 0.05), (zs - 0.14, fs[2] + 0.07, fs[3] + 0.07)],
                              24, 0, 2 * math.pi, fs[0], fs[1], 1, 1, True)
        pesi = [[('Neck1', smooth(zs - 0.1, zc + 0.05, z)), ('Spine1', 1 - smooth(zs - 0.1, zc + 0.05, z))] for (_, _, z) in verts]
        nuova_mesh('batolo', rig, verts, facce, pesi, mat)
    elif capo == 'cuffia':
        # la cuffia copre capelli e orecchie e lascia il viso scoperto
        guscio('cuffia', tc + Vector((0, 0.008, 0.012)), tr + Vector((0.01, 0.012, 0.008)), tc.z - tr.z * 0.55, True, materiale('cuffia', lin(r.choice(LINO)), 0.95))
    elif capo == 'velo':
        mat = materiale('velo', lin(r.choice(LINO)), 0.95)
        guscio('velo', tc + Vector((0, 0.01, 0.012)), tr + Vector((0.016, 0.018, 0.012)), tc.z - tr.z * 0.6, True, mat)
        fs = fetta(zs - 0.02, 0.03)
        verts, facce = tornio([(tc.z - tr.z * 0.3, tr.x + 0.016, tr.y + 0.018), (zc, tr.x + 0.03, tr.y + 0.03), (zs - 0.08, fs[2] * 0.8, fs[3] + 0.03)],
                              18, math.pi * 0.62, math.pi * 1.38, tc.x, tc.y + 0.01, 1, 1, False)
        pesi = [[('Head', smooth(zc, tc.z, z)), ('Neck1', 1 - smooth(zc, tc.z, z) - smooth(zc, zs - 0.08, z) * 0.5), ('Spine1', smooth(zc, zs - 0.08, z) * 0.5)] for (_, _, z) in verts]
        nuova_mesh('velo-dietro', rig, verts, facce, pesi, mat)
    elif capo in ('cappello', 'paglia'):
        # la cupola e la tesa, attorno alla testa all'altezza della fronte
        paglia = capo == 'paglia'
        col = lin(r.choice([(196, 168, 106), (184, 152, 92), (206, 182, 124)])) if paglia else lin(r.choice(LANA + TINTE))
        rx, ry = tr.x * 0.92 + 0.014, tr.y * 0.86 + 0.014          # la testa all'altezza della fronte
        zb, ztesta = tc.z + tr.z * (0.56 if paglia else 0.48), tc.z + tr.z
        zt = ztesta + (0.035 if paglia else 0.018)
        tesa = 0.1 if paglia else 0.028
        # il feltro: una cupola bassa e tonda con la tesa corta e un poco rialzata; la paglia: cupola più alta, tesa larga e piatta
        prof = [(zt, 0.01, 0.01), (zt - 0.008, 0.5 * rx, 0.5 * ry), (zb + (zt - zb) * 0.45, 0.93 * rx, 0.93 * ry), (zb + 0.006, rx, ry),
                (zb + (0.0 if paglia else 0.012), rx + tesa, ry + tesa), (zb - (0.012 if paglia else 0.0), rx + tesa * (1.08 if paglia else 1.0), ry + tesa * (1.08 if paglia else 1.0))]
        verts, facce = tornio(prof, 24, 0, 2 * math.pi, tc.x, tc.y + 0.012, 1, 1, True)
        nuova_mesh(capo, rig, verts, facce, [[('Head', 1)]] * len(verts), materiale(capo, col, 0.9))
    elif capo == 'soggolo':
        # la fascia sotto il mento (un guscio che scende fino alla mascella e lascia il viso scoperto) e la cuffietta tonda
        mat = materiale('soggolo', lin(r.choice(LINO)), 0.95)
        guscio('soggolo', tc + Vector((0, 0.01, 0.002)), tr + Vector((0.012, 0.012, 0.012)), tc.z - tr.z * 1.05, True, mat)
        rx, ry = tr.x * 0.8, tr.y * 0.74
        zt, zb = tc.z + tr.z + 0.01, tc.z + tr.z * 0.7
        verts, facce = tornio([(zt, 0.005, 0.005), (zt, rx, ry), (zb, rx, ry)], 20, 0, 2 * math.pi, tc.x, tc.y + 0.012, 1, 1, True)
        nuova_mesh('cuffietta', rig, verts, facce, [[('Head', 1)]] * len(verts), mat)
    capelli = None
    if capo in ('cappello', 'paglia'):
        capelli = 'short02' if m else 'braid01'          # sotto il cappello, i capelli corti (le trecce per le donne)
    if capo == 'nudo':
        # gli uomini del Duecento portano la zazzera, i capelli al mento
        capelli = 'short02' if sp.get('tonsura') else r.choice(['bob01', 'bob02', 'bob01', 'short02']) if m else 'braid01'
        # per l'app (16 novembre 2026): «bob01» e «bob02» hanno il ciuffo sull'occhio, un taglio di oggi. Tra i modelli
        # liberi una zazzera pari al mento non c'è: capelli corti pari, e qualcuno lunghi
        if os.environ.get('GENTE') == 'unity' and m and capelli.startswith('bob'): capelli = r.choice(['short02', 'short02', 'short01', 'long01'])
    elif capo == 'trecce':
        capelli = r.choice(['braid01', 'braid01', 'ponytail01'])
    if capelli and os.environ.get('CAPELLI'): capelli = os.environ['CAPELLI']      # per provare un modello di capelli
    if capelli:
        HumanService.add_mhclo_asset(os.path.join(DATI('hair'), capelli, capelli + '.mhclo'), base, asset_type='Hair', subdiv_levels=0, material_type='MAKESKIN')
    if sp.get('tonsura'):
        # la chierica: la sommità del capo rasata, un disco color pelle
        guscio('tonsura', tc + Vector((0, 0.01, 0.022)), tr + Vector((0.016, 0.016, 0.014)), tc.z + tr.z * 0.72, False,
               materiale('tonsura', (pelle_tinta[0] * 0.62, pelle_tinta[1] * 0.42, pelle_tinta[2] * 0.32, 1), 0.5), 'Head')
        accessori.append('tonsura')
    if (forza.get('ghirlanda') if forza else r.random() < sp.get('ghirlanda', 0)):
        # la ghirlanda delle fanciulle: un serto di foglie e fiori
        zg2 = tc.z + tr.z * 0.42
        verts, facce = [], []
        n1, n2, R1, R2 = 28, 6, max(tr.x, tr.y) + 0.012, 0.014
        for i in range(n1):
            a = i / n1 * 2 * math.pi
            for j in range(n2):
                b = j / n2 * 2 * math.pi
                rr = R1 + R2 * math.cos(b) * (1 + 0.35 * math.sin(a * 9))
                verts.append((tc.x + math.sin(a) * rr * (tr.x / max(tr.x, tr.y)), tc.y + 0.01 - math.cos(a) * rr * (tr.y / max(tr.x, tr.y)), zg2 + R2 * math.sin(b)))
        for i in range(n1):
            for j in range(n2):
                a0, a1 = i * n2 + j, ((i + 1) % n1) * n2 + j
                facce.append((a0, a1, ((i + 1) % n1) * n2 + (j + 1) % n2, i * n2 + (j + 1) % n2))
        nuova_mesh('ghirlanda', rig, verts, facce, [[('Head', 1)]] * len(verts), materiale('ghirlanda', lin((70, 104, 52)), 0.8))
        accessori.append('ghirlanda')

    # --- le forme del volto, dal corpo base al proxy e alle sopracciglia (poi il corpo base si toglie)
    try:
        bers = [(corpo, 0.02)] + [(o, 0.015) for o in rig.children if o.type == 'MESH' and ('brow' in o.name.lower() or 'lash' in o.name.lower())]
        bers += [(o, 0.0) for o in rig.children if o.type == 'MESH' and ('teeth' in o.name.lower() or 'tongue' in o.name.lower())]
        forme_volto(base, bers)
    except Exception as e:
        import traceback; traceback.print_exc()
        print('VOLTO non fatto:', e)
    # gli occhi che girano e la barba (1° dicembre 2026)
    try: occhi_separati(rig)
    except Exception as e: print('OCCHI non separati:', e)
    try: barba(rig, corpo, var, sp, capelli_tinta, r2)
    except Exception as e:
        import traceback; traceback.print_exc()
        print('BARBA non fatta:', e)
    # --- via il corpo ad alta risoluzione e gli oggetti di servizio
    bpy.data.objects.remove(base, do_unlink=True)
    for o in rig.children:
        for mod in o.modifiers:
            if mod.type != 'ARMATURE':
                o.modifiers.remove(mod)
    info = dict(var, capo=capo, mantello=mantello, accessori=accessori, capelli=capelli,
                pelle=pelle_tinta, colore_capelli=capelli_tinta, orlo=round(orlo, 2), altezza=round(altezza, 3),
                anche=round(zh, 4), file=f'{var["nome"]}.glb' if var.get('nome') else f'figura-{var["n"]:02d}.glb',
                vertici=sum(len(o.data.vertices) for o in rig.children if o.type == 'MESH'))
    return rig, info


def esporta(rig, file):
    # texture piccole: gli occhi e le sopracciglia si vedono da lontano,
    # i capelli quasi; la pelle resta a 1024
    for img in bpy.data.images:
        if not img.size[0]: continue
        nome = img.name.lower()
        lato = 128 if ('eye' in nome and 'brow' not in nome) or 'teeth' in nome or 'tongue' in nome else 256 if 'brow' in nome or 'lash' in nome else 512 if img.name != 'pelle' and 'diffuse' in nome and 'skinned' not in nome else 1024
        if max(img.size) > lato:
            img.scale(lato, lato)
    bpy.ops.object.select_all(action='DESELECT')
    rig.select_set(True)
    for o in rig.children: o.select_set(True)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.export_scene.gltf(filepath=file, export_format='GLB', use_selection=True, export_animations=False,
                              export_skins=True, export_morph=True, export_morph_normal=False, export_morph_tangent=False, export_yup=True, export_apply=False,
                              export_image_format='JPEG', export_jpeg_quality=82, export_materials='EXPORT')


def main():
    os.makedirs(USCITA, exist_ok=True)
    scelta = [int(sys.argv[sys.argv.index('--') + 1])] if '--' in sys.argv else [v['n'] for v in VARIANTI]
    elenco = []
    percorso_json = os.path.join(USCITA, 'figure.json')
    if os.path.exists(percorso_json) and len(scelta) == 1:
        elenco = [e for e in json.load(open(percorso_json)) if e['n'] not in scelta]
    for n in scelta:
        rig, info = crea(VARIANTI[n])
        esporta(rig, os.path.join(USCITA, info['file']))
        elenco.append(info)
        print('FIGURA', json.dumps(info))
    elenco.sort(key=lambda e: e['n'])
    json.dump(elenco, open(percorso_json, 'w'), indent=1)


if __name__ == '__main__':
    main()
    # MPFB lascia un thread aperto e Blender come modulo Python non esce da solo
    if not bpy.app.binary_path or 'python' in os.path.basename(sys.executable): os._exit(0)
