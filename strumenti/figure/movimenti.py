# =====================================================================
# I MOVIMENTI: dal database CMU allo scheletro cmu_mb di MPFB.
#
#   blender -b --python movimenti.py
#
# Scrive ../../public/figure/movimenti.glb (solo lo scheletro con le
# animazioni) e ../../public/figure/movimenti.json (durata e velocità di
# ogni clip, per sincronizzare il passo con lo spostamento nel modello).
#
# Il trasferimento: il primo fotogramma di ogni BVH della conversione
# cgspeed è una posa a T. Per ogni osso si calcola quanto ha ruotato,
# nello spazio del mondo, rispetto a quella posa, e si applica la stessa
# rotazione allo scheletro di destinazione messo anche lui in posa a T.
# Funziona perché i due scheletri hanno gli stessi nomi e la stessa
# struttura, e guardano entrambi verso -Y.
#
# Dati: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu),
# conversione BVH di B. Hahne (cgspeed). Uso libero, anche in prodotti;
# non si ridistribuiscono i file grezzi: per questo mocap/ è fuori da git.
# =====================================================================
import bpy, os, json, math, sys
from mathutils import Matrix, Vector, Quaternion
from bl_ext.user_default.mpfb.services.humanservice import HumanService

QUI = os.path.dirname(os.path.abspath(__file__))
USCITA = os.path.abspath(os.path.join(QUI, '..', '..', 'public', 'figure'))
FPS = 30

# nome della clip -> (file, tipo). «ciclo»: si cerca un passo intero che
# si ripeta; «tratto»: un tratto lungo con estremi simili
CLIP = {
    'cammina': ('08_01.bvh', 'ciclo'),
    'cammina2': ('35_01.bvh', 'ciclo'),
    'cammina_lento': ('37_01.bvh', 'ciclo'),
    'passeggia': ('104_19.bvh', 'ciclo'),
    'fermo': ('77_02.bvh', 'tratto'),
    'attesa': ('141_20.bvh', 'tratto'),
    'guarda': ('77_01.bvh', 'tratto'),
    'parla': ('18_08.bvh', 'tratto'),
}
# I movimenti in più per l'app Unity (16 novembre 2026: la gente che lavora, si saluta, sta seduta).
# Si aggiungono con GENTE=unity; la città nel browser, ferma, resta con gli otto di sopra.
# I nomi dicono che cosa si vede, non che cosa faceva l'attore: «strofina» era lavare i vetri,
# «beve» una bibita, «dirige» il traffico. Che cosa farne nel 1216 è un'ipotesi da dichiarare.
CLIP_UNITY = {
    # lavori
    'sega': ('62_03.bvh', 'tratto'), 'martella': ('62_07.bvh', 'tratto'), 'spazza': ('13_23.bvh', 'tratto'),
    'strofina': ('13_20.bvh', 'tratto'), 'zappa': ('79_04.bvh', 'tratto'), 'spacca_legna': ('79_01.bvh', 'tratto'),
    'cuce': ('79_05.bvh', 'tratto'), 'trita': ('79_10.bvh', 'tratto'), 'solleva': ('26_10.bvh', 'tratto'),
    'sposta_cassa': ('79_25.bvh', 'tratto'), 'raccoglie': ('111_17.bvh', 'tratto'),
    # portare
    'porta': ('113_26.bvh', 'ciclo'),
    # incontrarsi
    'stretta_di_mano': ('18_01.bvh', 'tratto'), 'ascolta': ('19_08.bvh', 'tratto'), 'discute': ('22_21.bvh', 'tratto'),
    'inchino': ('113_02.bvh', 'tratto'), 'saluta': ('113_27.bvh', 'tratto'), 'ride': ('13_14.bvh', 'tratto'), 'indica': ('13_27.bvh', 'tratto'),
    # stare
    'seduto': ('13_04.bvh', 'tratto'), 'si_alza': ('13_01.bvh', 'tratto'), 'mangia': ('79_42.bvh', 'tratto'), 'beve': ('13_09.bvh', 'tratto'),
    'tiene_un_bimbo': ('79_89.bvh', 'tratto'), 'piange': ('79_72.bvh', 'tratto'), 'sbadiglia': ('113_23.bvh', 'tratto'),
    # andature
    # («triste» da 91_13 e «ubriaco» da 91_09 camminavano a otto: il passo scelto non era un passo; tolti il 16 novembre)
    'zoppica': ('91_16.bvh', 'ciclo'), 'triste': ('82_10.bvh', 'ciclo'), 'vecchio': ('17_05.bvh', 'ciclo'), 'lento': ('07_04.bvh', 'ciclo'),
    # la zuffa
    'tira': ('18_03.bvh', 'tratto'), 'resiste': ('19_03.bvh', 'tratto'),
    # il racconto (17 novembre 2026, scene recitate): azioni che si fanno una volta e finiscono in un'altra posa.
    # «evento:a-b» = da a a b secondi della registrazione, scelti guardando la velocità della mano e l'altezza delle
    # anche; non si ripetono. Il lancio del tagliere (I2), il colpo, la caduta (IV3), chi si china sul ferito.
    'getta': ('113_24.bvh', 'evento:1.6-4.4'), 'colpisce': ('02_05.bvh', 'evento:0.8-3.0'),
    'cade': ('90_16.bvh', 'evento:1.6-6.0'), 'si_inginocchia': ('23_03.bvh', 'evento:0.0-6.8'),
    # chi gioca, in terza persona (24 novembre 2026): la corsa e la corsetta, a cicli come la camminata
    'corre': ('09_01.bvh', 'ciclo'), 'corsetta': ('16_35.bvh', 'ciclo'),
    # 1° dicembre 2026 («fermi ma vivi», «gesti mentre parlano»): le descrizioni sono quelle dell'indice CMU
    'litiga': ('18_10.bvh', 'tratto'), 'litiga2': ('19_11.bvh', 'tratto'),              # quarrel - angry hand gestures
    'discute2': ('80_48.bvh', 'tratto'), 'scrolla': ('111_25.bvh', 'tratto'),           # arguing; shrug
    'fermo2': ('111_28.bvh', 'tratto'), 'fermo3': ('113_21.bvh', 'tratto'),             # standing still
    'aspetta': ('40_10.bvh', 'tratto'), 'si_guarda_intorno': ('77_04.bvh', 'tratto'),   # wait for bus; looking around
    'ride_forte': ('80_44.bvh', 'tratto'), 'piange_forte': ('80_45.bvh', 'tratto'),     # laughing; crying
    'saluta_mano': ('141_16.bvh', 'tratto'),                                            # wave hello
}
if os.environ.get('GENTE') == 'unity':
    CLIP.update(CLIP_UNITY)
    USCITA = os.path.abspath(os.path.join(QUI, '..', '..', '..', 'unity', 'Firenze1216', 'Assets', 'Modelli', 'Gente'))


def pulisci():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for a in list(bpy.data.actions):
        bpy.data.actions.remove(a)


def tempo_fotogramma(path):
    with open(path) as f:
        for riga in f:
            if riga.startswith('Frame Time:'):
                return float(riga.split(':')[1])
    return 1 / 120


def ordine(arm):
    """Ossa dal genitore ai figli."""
    out = []
    def visita(b):
        out.append(b)
        for c in b.children:
            visita(c)
    for b in arm.data.bones:
        if b.parent is None:
            visita(b)
    return out


def rotazioni_mondo(obj):
    return {pb.name: (obj.matrix_world @ pb.matrix).to_3x3().normalized() for pb in obj.pose.bones}


def direzioni_mondo(obj):
    out = {}
    for pb in obj.pose.bones:
        d = (obj.matrix_world @ pb.tail) - (obj.matrix_world @ pb.head)
        out[pb.name] = d.normalized() if d.length > 1e-6 else None
    return out


ARTI = {'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand',
        'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'}


def posa_T_destinazione(arm, dir_src_T):
    """Rotazione (spazio armatura) di ogni osso di destinazione in posa a T:
    l'osso a riposo viene girato il minimo indispensabile perché punti
    come il corrispondente osso del BVH nel fotogramma a T."""
    R = {}
    for b in arm.data.bones:
        rest = b.matrix_local.to_3x3().normalized()
        d_rest = (b.tail_local - b.head_local).normalized()
        d_src = dir_src_T.get(b.name)
        # si raddrizzano solo braccia e gambe: clavicole, schiena e collo
        # restano come sono, o le spalle si alzano
        if b.name in ARTI and d_src is not None and b.length > 1e-4:
            R[b.name] = d_rest.rotation_difference(d_src).to_matrix() @ rest
        else:
            R[b.name] = rest
    return R


def trasferisci(arm, src, ft, nome):
    sc = bpy.context.scene
    passo = max(1, round((1 / FPS) / ft))
    act = src.animation_data.action
    f0, f1 = int(act.frame_range[0]), int(act.frame_range[1])
    sc.frame_set(f0)
    R_srcT = rotazioni_mondo(src)
    dir_srcT = direzioni_mondo(src)
    R_T = posa_T_destinazione(arm, dir_srcT)
    hips_T = (src.matrix_world @ src.pose.bones['Hips'].head).copy()
    altezza_src = hips_T.z
    altezza_dst = arm.data.bones['Hips'].head_local.z
    scala = altezza_dst / max(1e-6, altezza_src)

    ossa = ordine(arm)
    rest = {b.name: b.matrix_local.to_3x3().normalized() for b in arm.data.bones}
    fotogrammi = []
    for f in range(f0 + 1, f1 + 1, passo):       # si salta la posa a T
        sc.frame_set(f)
        R_src = rotazioni_mondo(src)
        R_des, base = {}, {}
        for b in ossa:
            n = b.name
            if n in R_src:
                delta = R_src[n] @ R_srcT[n].inverted()
                R_des[n] = delta @ R_T[n]
            else:
                # osso senza corrispondente: segue il genitore
                p = b.parent
                R_des[n] = (R_des[p.name] @ (rest[p.name].inverted() @ rest[n])) if p else rest[n]
            if b.parent:
                p = b.parent.name
                rel = rest[p].inverted() @ rest[n]
                base[n] = (rel.inverted() @ R_des[p].inverted() @ R_des[n]).to_quaternion()
            else:
                base[n] = (rest[n].inverted() @ R_des[n]).to_quaternion()
        h = src.matrix_world @ src.pose.bones['Hips'].head
        fotogrammi.append({'q': base, 'h': (h - hips_T) * scala})
    return fotogrammi


def distanza(a, b, ossa):
    d = 0
    for n in ossa:
        d += a['q'][n].rotation_difference(b['q'][n]).angle
    return d + abs(a['h'].z - b['h'].z) * 20


def ritaglia(fot, tipo):
    """Sceglie un tratto che si possa ripetere senza scatti."""
    chiave = ['Hips', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftArm', 'RightArm', 'Spine', 'Head']
    n = len(fot)
    if tipo.startswith('evento'):
        a, b = map(float, tipo.split(':')[1].split('-'))
        return fot[int(a * FPS):min(n, int(b * FPS) + 1)], 0.0
    if tipo == 'ciclo':
        lmin, lmax = min(int(0.9 * FPS), max(2, n // 3)), int(1.5 * FPS)
        inizio = range(int(n * 0.15), max(int(n * 0.15) + 1, n - lmax))
    else:
        lmin, lmax = min(int(4 * FPS), max(2, n - 3)), int(9 * FPS)      # le registrazioni corte si prendono quasi intere
        inizio = range(0, max(1, n - lmin))
    best = None
    for i in inizio:
        for L in range(lmin, min(lmax, n - i - 1) + 1):
            d = distanza(fot[i], fot[i + L], chiave)
            if tipo == 'tratto':
                d -= L * 0.002          # a parità di somiglianza, meglio lungo
            if best is None or d < best[0]:
                best = (d, i, L)
    _, i, L = best
    return fot[i:i + L + 1], best[0]


def raddrizza(fot, tipo, rest_root):
    """Gira tutta la clip attorno alla verticale: chi cammina va verso -Y,
    chi sta fermo guarda verso -Y in media. I soggetti CMU si voltano
    durante le registrazioni; nel modello la direzione la decide il codice."""
    if tipo == 'ciclo':
        v = fot[-1]['h'] - fot[0]['h']
        fx, fy = v.x, v.y
    else:
        fx = fy = 0
        for f in (fot[:max(2, int(0.3 * FPS))] if tipo.startswith('evento') else fot):      # un evento: dove guarda all'inizio
            rrel = rest_root @ f['q']['Hips'].to_matrix() @ rest_root.inverted()
            d = rrel @ Vector((0, -1, 0))
            fx += d.x; fy += d.y
    # rotazione attorno a Z che porta la direzione (fx, fy) su (0, -1)
    C = Matrix.Rotation(-math.pi / 2 - math.atan2(fy, fx), 3, 'Z')
    for f in fot:
        R = rest_root @ f['q']['Hips'].to_matrix()
        f['q']['Hips'] = (rest_root.inverted() @ C @ R).to_quaternion()
        f['h'] = C @ f['h']
    return fot


def scrivi_azione(arm, nome, fot, tipo):
    act = bpy.data.actions.new(nome)
    act.use_fake_user = True
    arm.animation_data_create()
    arm.animation_data.action = act
    for pb in arm.pose.bones:
        pb.rotation_mode = 'QUATERNION'
    # spostamento delle anche: si toglie l'avanzamento, resta l'oscillazione
    h0 = fot[0]['h'].copy(); h1 = fot[-1]['h'].copy()
    L = len(fot) - 1
    avanz = (h1 - h0)
    rest_h = arm.data.bones['Hips'].matrix_local.to_3x3().normalized()
    for k, f in enumerate(fot):
        t = k / max(1, L)
        # l'ultimo fotogramma ripete il primo: il ciclo si chiude senza scatto
        evento = tipo.startswith('evento')
        g = fot[0] if k == L and not evento else f
        # un evento tiene lo spostamento (chi cade va avanti); gli altri lo tolgono
        off = g['h'] - (h0 if evento else h0 + avanz * (0 if k == L else t))
        off.z = g['h'].z                 # quota rispetto alla posa a T
        for pb in arm.pose.bones:
            q = g['q'][pb.name]
            if k > 0 and pb.rotation_quaternion.dot(q) < 0:
                q = -q
            pb.rotation_quaternion = q
            pb.keyframe_insert('rotation_quaternion', frame=k)
        hb = arm.pose.bones['Hips']
        hb.location = rest_h.inverted() @ Vector((off.x, off.y, off.z))
        hb.keyframe_insert('location', frame=k)
    durata = L / FPS
    velocita = Vector((avanz.x, avanz.y, 0)).length / durata if tipo == 'ciclo' else 0
    return {'durata': round(durata, 3), 'velocita': round(velocita, 3), 'fotogrammi': L + 1}


def main():
    pulisci()
    bpy.context.scene.render.fps = FPS
    corpo = HumanService.create_human()
    HumanService.add_builtin_rig(corpo, 'cmu_mb')
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    arm.name = 'scheletro'
    print('MATRICE ARMATURA', [round(v, 4) for r in arm.matrix_world for v in r])
    info = {}
    for nome, (file, tipo) in CLIP.items():
        path = os.path.join(QUI, 'mocap', file)
        if not os.path.exists(path):
            print('MANCA', path); continue
        bpy.ops.import_anim.bvh(filepath=path, axis_forward='-Z', axis_up='Y', rotate_mode='NATIVE', use_fps_scale=False)
        src = bpy.context.object
        fot = trasferisci(arm, src, tempo_fotogramma(path), nome)
        tratto, d = ritaglia(fot, tipo)
        tratto = raddrizza(tratto, tipo, arm.data.bones['Hips'].matrix_local.to_3x3().normalized())
        info[nome] = scrivi_azione(arm, nome, tratto, tipo)
        info[nome]['fonte'] = 'CMU ' + file.replace('.bvh', '')
        if tipo.startswith('evento'): info[nome]['una_volta'] = True      # non si ripete: finisce nell'ultima posa
        info[nome]['scarto_chiusura'] = round(d, 3)
        bpy.data.objects.remove(src, do_unlink=True)
        # via anche l'azione grezza del BVH: altrimenti finisce nel file accanto a quella trasferita, e lo raddoppia
        for az in list(bpy.data.actions):
            if az.name not in CLIP: bpy.data.actions.remove(az)
        print('CLIP', nome, info[nome])
    # via il corpo: nel file restano solo lo scheletro e le azioni
    for o in list(bpy.data.objects):
        if o.type == 'MESH':
            bpy.data.objects.remove(o, do_unlink=True)
    arm.animation_data.action = None
    for pb in arm.pose.bones:
        pb.rotation_quaternion = Quaternion(); pb.location = Vector()
    os.makedirs(USCITA, exist_ok=True)
    bpy.ops.object.select_all(action='DESELECT')
    arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    # Il campionamento scrive per ogni osso anche posizione e scala, che sono
    # quelle di questo scheletro di riferimento (un adulto). La città le
    # scarta e tiene solo le rotazioni e la posizione delle anche
    # (src/mondo/figure.js): altrimenti un ragazzo prenderebbe le misure
    # dell'adulto.
    bpy.ops.export_scene.gltf(filepath=os.path.join(USCITA, 'movimenti.glb'), export_format='GLB', use_selection=True,
                              export_animations=True, export_animation_mode='ACTIONS', export_force_sampling=True,
                              export_frame_range=False, export_anim_single_armature=True, export_yup=True)
    with open(os.path.join(USCITA, 'movimenti.json'), 'w') as f:
        json.dump(info, f, indent=1)
    print('FATTO', USCITA)


if __name__ == "__main__":
    main()
