import {
  AnimationMixer, Bone, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, Skeleton, SkinnedMesh,
  Euler, Quaternion, Uint16BufferAttribute, Vector3
} from 'three';
import { clone as clonaScheletro } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { rng, smooth } from './rumore.js';
import { creaPersona } from './aspetto.js';
import { Discorso, VICINO, aggiungi, portamento, sceltaPasso, togliAggiunte, voltoVivo } from './portamento.js';
import { PROFILO } from './qualita.js';

/* =====================================================================
   GLI ABITANTI

   Figure generate nel codice: uno scheletro di 19 ossa, un'unica maglia
   per corpo e vesti, una camminata calcolata a ogni fotogramma. Niente
   modelli scaricati, quindi niente licenze altrui e niente peso.

   LE VESTI (livello: ipotesi). Seguono i tratti generali dell'abito
   maschile e femminile dell'Italia comunale fra XII e XIII secolo: la
   gonnella (tunica) più corta per chi lavora e lunga per i ceti alti, le
   calze, il mantello, il cappuccio o la cuffia di lino; per le donne la
   veste lunga e, per le sposate, il capo coperto. I colori: lana non
   tinta per i più, tinte di guado (blu), robbia (rosso mattone) e verde
   per chi può permetterselo, il rosso di grana per pochissimi.
   Riferimento da controllare: M. G. Muzzarelli, Guardaroba medievale,
   Bologna, Il Mulino, 1999 [da verificare: capitoli sul Duecento].

   Il numero di persone in strada è un'ipotesi, e cambia con la giornata
   (dati/giornate.js): a Pasqua la gente va e viene dalle chiese, il
   10 febbraio lavora, compra e vende.
   ===================================================================== */

// posizioni di riposo per una persona alta 1,70 m; S = lato sinistro (+x)
const RIPOSO = {
  radice: [0, 0, 0], anche: [0, 0.95, 0], schiena: [0, 1.08, 0], petto: [0, 1.28, 0], collo: [0, 1.47, 0], testa: [0, 1.55, 0],
  spallaS: [0.19, 1.42, 0], gomitoS: [0.215, 1.13, 0], polsoS: [0.225, 0.88, 0],
  spallaD: [-0.19, 1.42, 0], gomitoD: [-0.215, 1.13, 0], polsoD: [-0.225, 0.88, 0],
  cosciaS: [0.092, 0.92, 0], ginocchioS: [0.092, 0.5, 0], cavigliaS: [0.092, 0.085, 0],
  cosciaD: [-0.092, 0.92, 0], ginocchioD: [-0.092, 0.5, 0], cavigliaD: [-0.092, 0.085, 0]
};
const PADRE = {
  anche: 'radice', schiena: 'anche', petto: 'schiena', collo: 'petto', testa: 'collo',
  spallaS: 'petto', gomitoS: 'spallaS', polsoS: 'gomitoS', spallaD: 'petto', gomitoD: 'spallaD', polsoD: 'gomitoD',
  cosciaS: 'anche', ginocchioS: 'cosciaS', cavigliaS: 'ginocchioS', cosciaD: 'anche', ginocchioD: 'cosciaD', cavigliaD: 'ginocchioD'
};
const NOMI = Object.keys(RIPOSO);
const IDX = Object.fromEntries(NOMI.map((n, i) => [n, i]));

/* --------------------------------------------------- a cavallo
   La posa in sella di una figura di Blender: rotazioni da aggiungere a
   quelle di riposo delle ossa (scheletro cmu_mb, assi locali di glTF:
   y lungo l'osso). Cosce in avanti e aperte sul dorso, ginocchia appena
   piegate, piedi nelle staffe, braccia lungo i fianchi e avambracci in
   avanti, con le mani davanti all'arcione dove si tengono le redini.
   Regolata a occhio l'8–9 ottobre, guardando il cavaliere di fianco e di
   fronte nella città.
   Chi va a cavallo nel 1216 sta seduto in sella con le gambe lunghe: la
   posa è un'ipotesi, non viene da una registrazione. */
export const POSA_SELLA = {
  LeftUpLeg: [-0.8, 0, -0.38], RightUpLeg: [-0.8, 0, 0.38],
  LeftLeg: [0.55, 0, 0], RightLeg: [0.55, 0, 0],
  LeftFoot: [-0.25, 0, 0], RightFoot: [-0.25, 0, 0],
  LeftArm: [0, 0, -0.75], RightArm: [0, 0, 0.75],
  LeftForeArm: [0, -1.1, 0], RightForeArm: [0, 1.1, 0],
  Spine: [0.04, 0, 0]
};

/* Seduti a tavola (il convito di Campi): cosce in avanti, ginocchia piegate
   ad angolo retto, avambracci in avanti sulla tavola. Una posa ferma. */
export const POSA_SEDUTA = {
  LeftUpLeg: [-1.5, 0, -0.08], RightUpLeg: [-1.5, 0, 0.08],
  LeftLeg: [1.45, 0, 0], RightLeg: [1.45, 0, 0],
  LeftFoot: [-0.15, 0, 0], RightFoot: [-0.15, 0, 0],
  LeftArm: [0, 0, -0.8], RightArm: [0, 0, 0.8],
  LeftForeArm: [0, -1.3, 0], RightForeArm: [0, 1.3, 0],
  Spine: [0.1, 0, 0]
};

/* I gesti di chi lavora seduto: un piccolo movimento sopra POSA_SEDUTA,
   calcolato qui perché fra i movimenti registrati non ce n'è uno da seduti
   al telaio o con il fuso. Rende le rotazioni da aggiungere al riposo. */
const onda = (t, T, f = 0) => Math.sin((t / T + f) * Math.PI * 2);
const GESTI = {
  // la navetta passa da una mano all'altra, poi un colpo di cassa; i piedi sui pedali
  tesse(t) {
    const a = onda(t, 2.6), colpo = Math.max(0, onda(t, 1.3, 0.3)) ** 4, su = 0.95 - 0.12 * colpo;
    return { LeftArm: [su, -0.7, -0.4 - 0.18 * a], RightArm: [su, 0.7, 0.4 - 0.18 * a], LeftForeArm: [0.1 + 0.15 * a + 0.4 * colpo, 0, 0], RightForeArm: [0.1 - 0.15 * a + 0.4 * colpo, 0, 0],
      LeftLeg: [1.3 + 0.12 * a, 0, 0], RightLeg: [1.3 - 0.12 * a, 0, 0], Spine: [0.16 + 0.05 * colpo, 0, 0.03 * a], Neck: [0.22, 0.12 * a, 0] };
  },
  // la rocca nella sinistra, alta; la destra tira il filo e fa girare il fuso
  fila(t) {
    const a = onda(t, 3.4);
    return { LeftArm: [0.4, -0.7, -0.5], LeftForeArm: [1.4, 0, 0], RightArm: [0.15 + 0.1 * a, 0.75, 0.4], RightForeArm: [0.75 + 0.3 * a, 0, 0], Spine: [0.06, 0, 0], Neck: [0.18, -0.12 + 0.1 * a, 0] };
  },
  // le mani sulla tavola: una tiene, l'altra sposta le monete
  conta(t) {
    const a = onda(t, 1.9), b = onda(t, 7);
    return { LeftArm: [0.75, -0.55, -0.5], RightArm: [0.75 + 0.06 * a, 0.55, 0.5 + 0.1 * a], LeftForeArm: [0.1, 0, 0], RightForeArm: [0.1 + 0.15 * b, 0, 0], Spine: [0.16, 0, 0], Neck: [0.28 + 0.06 * b, 0.1 * b, 0] };
  },
  // il boccale alla bocca ogni tanto, e intanto si chiacchiera
  beve(t) {
    const su = Math.max(0, Math.min(1, 1.6 * onda(t, 9) - 0.6)), b = onda(t, 5.3);
    return { LeftArm: [0.75, -0.55, -0.6], LeftForeArm: [0.15, 0, 0], RightArm: [0.75 + 0.45 * su, 0.55 - 0.15 * su, 0.5], RightForeArm: [0.15 + 1.35 * su, 0, 0], Spine: [0.1 - 0.06 * su, 0, 0], Neck: [-0.12 * su, 0.25 * b, 0] };
  }
};

/** Applica POSA_SELLA (o una posa data) alla copia di una figura. */
export function posaInSella(r, posa = POSA_SELLA) {
  const q = new Quaternion(), e = new Euler(), { ossa, riposo } = r.userData;
  for (const [nome, [x, y, z]] of Object.entries(posa))
    if (ossa[nome]) ossa[nome].quaternion.copy(riposo[nome]).multiply(q.setFromEuler(e.set(x, y, z)));
}
const angolo = a => Math.atan2(Math.sin(a), Math.cos(a));

/* ------------------------------------------------------ costruttore */
class Corpo {
  constructor() { this.p = []; this.c = []; this.si = []; this.sw = []; this.ix = []; }
  vert(x, y, z, col, pesi) {
    this.p.push(x, y, z); this.c.push(...col);
    const w = pesi.slice(0, 4); while (w.length < 4) w.push([0, 0]);
    const tot = w.reduce((a, b) => a + b[1], 0) || 1;
    for (const [b, p] of w) { this.si.push(b); this.sw.push(p / tot); }
    return this.p.length / 3 - 1;
  }
  /** Superficie di rotazione attorno all'asse verticale in (cx, cz). profilo: [[y, r], ...] dall'alto in basso. */
  tornio(cx, cz, profilo, n, col, pesi, opz = {}) {
    const a0 = opz.a0 ?? 0, a1 = opz.a1 ?? Math.PI * 2, chiuso = a1 - a0 >= Math.PI * 2 - 1e-6;
    const sz = opz.sz ?? 1, sx = opz.sx ?? 1, nn = chiuso ? n : n + 1;
    const base = this.p.length / 3;
    for (const [y, r] of profilo) for (let i = 0; i < nn; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x = cx + Math.sin(a) * r * sx, z = cz + Math.cos(a) * r * sz;
      this.vert(x, y, z, typeof col === 'function' ? col(x, y, z) : col, pesi(x, y, z, Math.sin(a)));
    }
    for (let k = 0; k + 1 < profilo.length; k++) for (let i = 0; i < n; i++) {
      const a = base + k * nn + i, b = base + k * nn + (i + 1) % nn, c = a + nn, d = b + nn;
      if (!chiuso && i === n) continue;
      this.ix.push(a, c, b, b, c, d);
    }
    if (opz.chiudiSotto) {
      const y = profilo.at(-1)[0], cIdx = this.vert(cx, y, cz, typeof col === 'function' ? col(cx, y, cz) : col, pesi(cx, y, cz, 0));
      const last = base + (profilo.length - 1) * nn;
      for (let i = 0; i < n; i++) this.ix.push(last + i, cIdx, last + (i + 1) % nn);
    }
  }
  /** Tubo da p0 a p1 (raggi r0 → r1). */
  tubo(p0, p1, r0, r1, n, m, col, pesi, schiaccia = 1) {
    const d = new Vector3(...p1).sub(new Vector3(...p0)), L = d.length(); d.normalize();
    const u = Math.abs(d.y) < 0.9 ? new Vector3(0, 1, 0).cross(d).normalize() : new Vector3(1, 0, 0).cross(d).normalize();
    const v = d.clone().cross(u).normalize();
    const base = this.p.length / 3;
    for (let k = 0; k <= m; k++) {
      const t = k / m, r = r0 + (r1 - r0) * t;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2;
        const x = p0[0] + d.x * L * t + (u.x * Math.cos(a) + v.x * Math.sin(a) * schiaccia) * r;
        const y = p0[1] + d.y * L * t + (u.y * Math.cos(a) + v.y * Math.sin(a) * schiaccia) * r;
        const z = p0[2] + d.z * L * t + (u.z * Math.cos(a) + v.z * Math.sin(a) * schiaccia) * r;
        this.vert(x, y, z, col, pesi(t));
      }
    }
    for (let k = 0; k < m; k++) for (let i = 0; i < n; i++) {
      const a = base + k * n + i, b = base + k * n + (i + 1) % n, c = a + n, dd = b + n;
      this.ix.push(a, b, c, b, dd, c);
    }
  }
  /** Ellissoide. */
  sfera(c, rx, ry, rz, n, col, pesi, taglio = -1) {
    const base = this.p.length / 3, m = Math.ceil(n / 2);
    for (let k = 0; k <= m; k++) {
      const fi = Math.PI * k / m, y = Math.cos(fi);
      // sotto il «taglio» la sfera si appiattisce: cuffie e scarpe
      for (let i = 0; i <= n; i++) {
        const a = i / n * Math.PI * 2;
        const yy = Math.max(taglio, y);
        const rr = Math.sin(fi);
        this.vert(c[0] + Math.sin(a) * rr * rx, c[1] + yy * ry, c[2] + Math.cos(a) * rr * rz, typeof col === 'function' ? col(Math.sin(a) * rr, yy, Math.cos(a) * rr) : col, pesi);
      }
    }
    for (let k = 0; k < m; k++) for (let i = 0; i < n; i++) {
      const a = base + k * (n + 1) + i, b = a + 1, cc = a + n + 1, d = cc + 1;
      this.ix.push(a, cc, b, b, cc, d);
    }
  }
  geometria() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new Float32BufferAttribute(this.c, 3));
    g.setAttribute('skinIndex', new Uint16BufferAttribute(this.si, 4));
    g.setAttribute('skinWeight', new Float32BufferAttribute(this.sw, 4));
    g.setIndex(this.ix);
    g.computeVertexNormals();
    return g;
  }
}

/* -------------------------------------------------------- tavolozze */
const lin = c => c.map(v => Math.pow(v / 255, 2.2));      // da sRGB a lineare
const PELLE = [[222, 182, 150], [205, 160, 125], [190, 145, 110], [228, 192, 165], [176, 130, 98]].map(lin);
const CAPELLI = [[38, 28, 22], [58, 40, 28], [24, 20, 18], [92, 64, 40], [120, 112, 104]].map(lin);
const LANA_GREZZA = [[112, 92, 70], [88, 76, 64], [132, 118, 96], [78, 74, 70], [104, 84, 60], [146, 134, 112], [96, 88, 66]].map(lin);
const TINTE = [[46, 66, 116], [134, 60, 40], [62, 92, 56], [110, 74, 46], [40, 52, 88], [156, 112, 56], [92, 50, 64], [120, 48, 36], [70, 104, 120]].map(lin);
const GRANA = [[150, 30, 32], [118, 22, 28]].map(lin);
const LINO = [[226, 220, 204], [214, 206, 188]].map(lin);
const CUOIO = [[58, 42, 30], [44, 34, 26], [74, 54, 36]].map(lin);

/* ---------------------------------------------------------- figura */
/** Costruisce la maglia di una figura a partire da un seme. */
export function creaFigura(seme) {
  const R = rng(seme);
  const donna = R.vero(0.48);
  const ceto = R() < 0.62 ? 'popolo' : R() < 0.8 ? 'mercante' : 'nobile';
  const pelle = R.scegli(PELLE), capelli = R.scegli(CAPELLI);
  const veste = ceto === 'popolo' ? (R.vero(0.45) ? R.scegli(TINTE).map(v => v * 0.8) : R.scegli(LANA_GREZZA)) : ceto === 'mercante' ? (R.vero(0.8) ? R.scegli(TINTE) : R.scegli(LANA_GREZZA)) : (R.vero(0.5) ? R.scegli(GRANA) : R.scegli(TINTE));
  const calze = ceto === 'nobile' && R.vero(0.5) ? R.scegli(GRANA) : R.scegli([...LANA_GREZZA, ...TINTE.slice(0, 3)]);
  const scarpe = R.scegli(CUOIO);
  const mantello = (ceto !== 'popolo' && R.vero(0.6)) || R.vero(0.15) ? (ceto === 'nobile' ? R.scegli([...TINTE, ...GRANA]) : R.scegli([...LANA_GREZZA, ...TINTE])) : null;
  const orlo = donna ? 0.04 : ceto === 'popolo' ? R.tra(0.42, 0.55) : ceto === 'mercante' ? R.tra(0.2, 0.32) : R.tra(0.06, 0.14);
  const copricapo = donna ? (R.vero(0.75) ? 'velo' : 'trecce') : R.scegli(['cuffia', 'cappuccio', 'cappuccio', 'nudo', 'nudo', ceto === 'nobile' ? 'berretto' : 'cappuccio']);
  const barba = !donna && R.vero(0.45);
  const vari = v => v.map(c => c * R.tra(0.9, 1.1));

  const C = new Corpo();
  const P = RIPOSO;
  const w1 = b => () => [[IDX[b], 1]];

  // --- gambe: calze, poi le scarpe
  for (const lato of ['S', 'D']) {
    const s = lato === 'S' ? 1 : -1;
    const [cx, cy] = [P['coscia' + lato][0], P['coscia' + lato][1]];
    C.tubo([cx, cy + 0.04, 0], [cx, P['ginocchio' + lato][1], 0.01], 0.072, 0.05, 8, 3, calze,
      t => [[IDX['coscia' + lato], 1 - smooth(0.75, 1, t) * 0.5], [IDX['ginocchio' + lato], smooth(0.75, 1, t) * 0.5]]);
    C.tubo([cx, P['ginocchio' + lato][1], 0.01], [cx * 1.0 + 0.004 * s, 0.1, 0], 0.05, 0.036, 8, 3, calze,
      t => [[IDX['ginocchio' + lato], 1 - smooth(0.85, 1, t) * 0.4], [IDX['caviglia' + lato], smooth(0.85, 1, t) * 0.4]]);
    C.sfera([cx, 0.045, 0.05], 0.048, 0.045, 0.125, 8, scarpe, w1('caviglia' + lato)(), -0.95);
  }

  // --- busto (la parte alta della veste) e gonna
  const vestePesi = (x, y) => {
    const ka = smooth(1.42, 1.2, y), kb = smooth(1.2, 1.0, y);
    return [[IDX.petto, 1 - ka], [IDX.schiena, ka * (1 - kb)], [IDX.anche, kb]];
  };
  const largo = donna ? 0.9 : 1;
  C.tornio(0, 0, [[1.47, 0.07], [1.45, 0.17], [1.38, 0.2 * largo], [1.25, 0.175], [1.1, 0.155], [1.0, 0.165]], 14, veste, vestePesi, { sz: 0.66 });
  // gonna: segue le gambe in proporzione alla distanza dalla vita
  const svasa = donna ? 0.3 : ceto === 'popolo' ? 0.24 : 0.27;
  const prof = [];
  for (let k = 0; k <= 6; k++) { const t = k / 6; const y = 1.0 + (orlo - 1.0) * t; prof.push([y, 0.165 + (svasa - 0.165) * Math.pow(t, 0.8)]); }
  C.tornio(0, 0, prof, 18, veste, (x, y, z, sa) => {
    const k = smooth(1.0, orlo, y) * 0.9;
    const lato = smooth(-0.55, 0.55, sa);
    return [[IDX.anche, 1 - k], [IDX.cosciaS, k * lato], [IDX.cosciaD, k * (1 - lato)]];
  }, { sz: 0.78 });
  // cintura
  if (!donna || R.vero(0.5)) C.tornio(0, 0, [[1.03, 0.172], [0.995, 0.172]], 14, R.scegli(CUOIO), () => [[IDX.anche, 1]], { sz: 0.7 });

  // --- braccia: maniche e mani
  for (const lato of ['S', 'D']) {
    const sp = P['spalla' + lato], go = P['gomito' + lato], po = P['polso' + lato];
    C.tubo([sp[0] * 0.92, sp[1] + 0.02, 0], go, 0.058, 0.045, 8, 3, veste,
      t => [[IDX.petto, (1 - smooth(0, 0.35, t)) * 0.45], [IDX['spalla' + lato], 1 - (1 - smooth(0, 0.35, t)) * 0.45]]);
    C.tubo(go, po, 0.045, 0.038, 8, 3, veste,
      t => [[IDX['spalla' + lato], (1 - smooth(0, 0.25, t)) * 0.5], [IDX['gomito' + lato], 1 - (1 - smooth(0, 0.25, t)) * 0.5]]);
    C.sfera([po[0], po[1] - 0.075, 0.01], 0.034, 0.08, 0.022, 8, pelle, w1('polso' + lato)());
  }
  // mantello: dalle spalle alle ginocchia, aperto davanti
  if (mantello) {
    const fino = donna ? 0.25 : R.tra(0.35, 0.6);
    const pr = [[1.47, 0.12], [1.42, 0.24], [1.2, 0.27], [0.9, 0.3], [fino, 0.34]];
    C.tornio(0, -0.01, pr, 16, vari(mantello), (x, y, z, sa) => {
      const k = smooth(1.0, fino, y) * 0.5, lato = smooth(-0.6, 0.6, sa);
      return [[IDX.petto, smooth(1.0, 1.35, y)], [IDX.anche, (1 - smooth(1.0, 1.35, y)) * (1 - k)], [IDX.cosciaS, k * lato], [IDX.cosciaD, k * (1 - lato)]];
    }, { a0: Math.PI * 0.62, a1: Math.PI * 1.38, sz: 0.85 });
  }

  // --- collo e testa
  C.tubo([0, 1.44, 0], [0, 1.55, 0.005], 0.05, 0.045, 8, 1, pelle, t => [[IDX.collo, 1 - t * 0.5], [IDX.testa, t * 0.5]]);
  const testa = [0, 1.615, 0.01];
  const ombraOcchi = pelle.map(v => v * 0.55), labbra = [pelle[0] * 0.85, pelle[1] * 0.62, pelle[2] * 0.6];
  C.sfera(testa, 0.088, 0.112, 0.1, 18, (x, y, z) => {
    // capelli dietro e sopra, viso davanti; barba sotto
    if (barba && y < -0.22 && z > -0.2) return capelli;
    if (y > 0.4 || (z < -0.15 && y > -0.4)) return capelli;
    // il viso, appena accennato: orbite, sopracciglia, bocca
    if (z > 0.7 && y > 0.06 && y < 0.24 && Math.abs(Math.abs(x) - 0.36) < 0.16) return ombraOcchi;
    if (z > 0.7 && y >= 0.24 && y < 0.32 && Math.abs(Math.abs(x) - 0.36) < 0.18) return capelli;
    if (z > 0.85 && y > -0.42 && y < -0.32 && Math.abs(x) < 0.2) return labbra;
    return pelle;
  }, [[IDX.testa, 1]]);
  C.sfera([0, 1.6, 0.104], 0.016, 0.03, 0.02, 6, pelle.map(v => v * 0.92), [[IDX.testa, 1]]);   // naso
  if (copricapo === 'cuffia') C.sfera([0, 1.635, 0.0], 0.096, 0.1, 0.104, 12, R.scegli(LINO), [[IDX.testa, 1]], -0.05);
  else if (copricapo === 'cappuccio') {
    const col = vari(R.vero(0.5) ? veste : R.scegli(LANA_GREZZA));
    // il cappuccio sta indietro: il viso resta scoperto
    C.sfera([0, 1.645, -0.045], 0.106, 0.12, 0.1, 12, col, [[IDX.testa, 1]], -0.2);
    C.tornio(0, 0, [[1.53, 0.1], [1.47, 0.2], [1.36, 0.27]], 14, col, (x, y) => [[IDX.collo, smooth(1.4, 1.52, y)], [IDX.petto, 1 - smooth(1.4, 1.52, y)]], { sz: 0.8 });
  } else if (copricapo === 'berretto') C.tornio(0, 0.005, [[1.74, 0.05], [1.72, 0.092], [1.67, 0.1]], 12, vari(R.scegli(TINTE)), () => [[IDX.testa, 1]], { chiudiSotto: false });
  else if (copricapo === 'velo') {
    const lino = R.scegli(LINO);
    C.sfera([0, 1.64, -0.005], 0.1, 0.115, 0.11, 12, lino, [[IDX.testa, 1]], -0.15);
    C.tornio(0, -0.01, [[1.6, 0.104], [1.5, 0.12], [1.42, 0.2], [1.36, 0.25]], 14, lino, (x, y) => [[IDX.testa, smooth(1.48, 1.58, y)], [IDX.petto, 1 - smooth(1.48, 1.58, y)]], { a0: Math.PI * 0.7, a1: Math.PI * 1.3, sz: 0.95 });
  } else if (copricapo === 'trecce') {
    C.tubo([0, 1.6, -0.09], [0, 1.25, -0.12], 0.03, 0.02, 6, 3, capelli, t => [[IDX.testa, 1 - t], [IDX.petto, t]]);
  }

  const altezza = (donna ? R.tra(1.5, 1.64) : R.tra(1.6, 1.76)) * (R.vero(0.08) ? 0.68 : 1);   // qualche ragazzo
  return { geometria: C.geometria(), altezza, ceto, donna };
}

function scheletro() {
  const ossa = NOMI.map(n => { const b = new Bone(); b.name = n; return b; });
  for (const n of NOMI) {
    const b = ossa[IDX[n]], p = RIPOSO[n];
    if (PADRE[n]) {
      const q = RIPOSO[PADRE[n]];
      b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
      ossa[IDX[PADRE[n]]].add(b);
    } else b.position.set(...p);
  }
  return ossa;
}

/* =========================================================== PERCORSI */
// Il grafo delle strade del 1216: i nodi sono i vertici delle strade, i
// nodi a meno di 3 m l'uno dall'altro si fondono negli incroci.
function grafo(strade, extra, raggio) {
  const nodi = [], archi = [];
  const trova = (x, z) => {
    for (let i = 0; i < nodi.length; i++) if (Math.hypot(nodi[i].x - x, nodi[i].z - z) < 3) return i;
    nodi.push({ x, z, vicini: [] }); return nodi.length - 1;
  };
  const aggiungi = (pts, larg) => {
    let prec = null;
    for (const [x, z] of pts) {
      if (Math.hypot(x, z) > raggio) { prec = null; continue; }
      const i = trova(x, z);
      if (prec !== null && prec !== i) { nodi[prec].vicini.push({ n: i, larg }); nodi[i].vicini.push({ n: prec, larg }); archi.push([prec, i, larg]); }
      prec = i;
    }
  };
  for (const s of strade) if (!s.area) aggiungi(s.punti, s.larghezza);
  for (const e of extra) aggiungi(e.punti, e.larghezza);
  // dove una strada finisce in mezzo a un'altra l'incrocio non c'era, e interi quartieri restavano staccati:
  // si spezza il tratto attraversato e si uniscono (22 dicembre 2026)
  const stacca = (i, j) => { nodi[i].vicini = nodi[i].vicini.filter(v => v.n !== j); nodi[j].vicini = nodi[j].vicini.filter(v => v.n !== i); };
  const lega = (i, j, larg) => { nodi[i].vicini.push({ n: j, larg }); nodi[j].vicini.push({ n: i, larg }); archi.push([i, j, larg]); };
  for (let i = 0; i < nodi.length; i++) {
    const n = nodi[i];
    if (n.vicini.length !== 1) continue;
    let best = null;
    archi.forEach(([a, b, larg], k) => {
      if (a === i || b === i) return;
      const A = nodi[a], B = nodi[b], dx = B.x - A.x, dz = B.z - A.z, t = Math.max(0, Math.min(1, ((n.x - A.x) * dx + (n.z - A.z) * dz) / (dx * dx + dz * dz || 1)));
      const d = Math.hypot(A.x + dx * t - n.x, A.z + dz * t - n.z);
      if (d < larg / 2 + 2 && (!best || d < best.d)) best = { k, a, b, larg, t, d };
    });
    if (!best) continue;
    const { k, a, b, larg, t } = best, L = Math.hypot(nodi[b].x - nodi[a].x, nodi[b].z - nodi[a].z);
    // vicino a un capo ci si lega a quello; altrimenti la strada attraversata passa da qui
    if (t * L < 3 || (1 - t) * L < 3) { const c = t < 0.5 ? a : b; if (!n.vicini.some(v => v.n === c)) lega(i, c, larg); continue; }
    stacca(a, b); archi.splice(k, 1); lega(a, i, larg); lega(i, b, larg);
  }
  return { nodi, archi };
}

/* =========================================================== ABITANTI */
export class Abitanti {
  constructor(scene, strade, griglia, quotaIn, opz = {}) {
    this.scene = scene; this.quotaIn = quotaIn; this.griglia = griglia;
    this.mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0 });
    const R = rng(410);
    const g = grafo(strade, opz.extra || [], opz.raggio || 330);
    this.g = g;
    this.figure = [];
    // le figure di Blender, se ci sono; altrimenti quelle generate qui
    const modelli = opz.modelli;
    this.infoMov = modelli?.infoMov;
    const varianti = modelli ? modelli.varianti : [];
    this.varianti = varianti; this.ricca = Boolean(modelli?.ricca); this.persone = 0; this.discorsi = [];
    if (!modelli) for (let i = 0; i < (opz.varianti || 48); i++) varianti.push(creaFigura(1000 + i));
    const altezza = v => modelli ? v.info.altezza : v.altezza;
    const archi = g.archi.filter(([a, b]) => g.nodi[a].vicini.length + g.nodi[b].vicini.length > 2);
    // una parte della gente resta dove si vende e si lavora (opz.centro: { x, z, r, parte })
    const c = opz.centro, alCentro = n => Math.hypot(n.x - c.x, n.z - c.z) < c.r;
    const archiCentro = c ? archi.filter(([a, b]) => alCentro(g.nodi[a]) && alCentro(g.nodi[b])) : [];
    this.alCentro = c ? alCentro : null; this.archiCentro = archiCentro;
    for (let i = 0; i < (opz.numero ?? 140); i++) {
      const v = varianti[i % varianti.length];
      const inCentro = archiCentro.length > 0 && i < (opz.numero ?? 140) * c.parte;
      const [a, b, larg] = R.scegli(inCentro ? archiCentro : archi.length ? archi : g.archi);
      const f = modelli ? this.nuovaModello(v, R, 'cammina') : this.nuova(v, R);
      f.inCentro = inCentro;
      f.da = a; f.a = b; f.t = R(); f.corsiaMax = Math.max(0, larg / 2 - 0.6); f.corsia = R.tra(-1, 1) * f.corsiaMax * 0.7;
      f.ritmo = f.clipVel ? R.tra(0.9, 1.1) : R.tra(0.95, 1.35);
      f.vel = (f.clipVel || 1) * f.ritmo * ((f.v?.altezza ?? altezza(v)) / 1.68);
      if (f.azione && f.clipVel) f.azione.timeScale = f.vel / f.clipVel;
      this.figure.push(f);
    }
    // animali condotti a mano: muli e asini con la soma, qualche cavallo.
    // Chi li conduce cammina al passo dell'animale, alla sua testa.
    const animali = opz.animali;
    if (animali && modelli) {
      const tipi = ['mulo', 'asino', 'mulo', 'cavallo', 'asino'].filter(t => animali[t]);
      // nobili e religiosi non conducono muli da soma
      const guide = this.figure.filter(f => f.modello && !['cavaliere', 'nobildonna', 'chierico', 'monaco'].includes(f.variante.info.ruolo));
      for (let i = 0; i < Math.min(opz.numeroAnimali || 0, guide.length, 40); i++) {
        const guida = guide[(i * 7) % guide.length];
        if (guida.conduce) continue;
        const a = this.nuovoAnimale(animali[tipi[i % tipi.length]], R);
        a.guida = guida; guida.conduce = a;
        guida.vel = guida.velFissa = a.clipVel * R.tra(0.92, 1.04);
        if (guida.azione && guida.clipVel) guida.azione.timeScale = guida.vel / guida.clipVel;
        a.vel = guida.vel;
        this.figure.push(a);
      }
    }
    // cavalieri: pochi, a cavallo per la città, sellati (ipotesi: nobili e
    // mercanti; le donne, che nel Duecento cavalcavano diversamente, no)
    const sellati = ['sellato', 'palafreno'].filter(t => animali?.[t]);
    if (sellati.length && modelli) {
      const chi = varianti.filter(v => ['cavaliere', 'mercante'].includes(v.info?.ruolo));
      for (let i = 0; i < Math.min(opz.numeroCavalieri || 0, 20) && chi.length; i++) {
        const cav = this.nuovoAnimale(animali[sellati[i % sellati.length]], R);
        const [a, b, larg] = R.scegli(archi.length ? archi : g.archi);
        cav.da = a; cav.a = b; cav.t = R(); cav.corsiaMax = Math.max(0, larg / 2 - 1.0); cav.corsia = 0;
        cav.vel = cav.clipVel * R.tra(0.92, 1.04);
        cav.azione.timeScale = cav.vel / cav.clipVel;
        this.monta(cav, chi[(i * 3) % chi.length]);
        this.figure.push(cav);
      }
    }
    // figure in un posto preciso, con un ruolo e un movimento (Campi: i
    // servitori, il giullare, gli stallieri); figure sedute; cavalli fermi
    const perRuolo = ruoli => { const l = varianti.filter(v => ruoli?.includes(v.info?.ruolo)); return l.length ? l : varianti; };
    if (modelli) {
      for (const p of opz.fermi || []) {
        const f = this.nuovaModello(R.scegli(perRuolo(p.ruoli)), R, p.clip || 'fermo');
        Object.assign(f, { fermo: true, x: p.x, z: p.z, dir: p.dir, parla: R.tra(0, 10), artigiano: p.artigiano, attrezzi: p.attrezzi, punta: p.punta, posto: p });
        this.figure.push(f);
      }
      for (const p of opz.seduti || []) this.figure.push(this.nuovaSeduta(R.scegli(perRuolo(p.ruoli)), R, p));
      for (const c of opz.cavalliFermi || []) {
        if (!animali?.[c.tipo]) continue;
        const a = this.nuovoAnimale(animali[c.tipo], R, 'fermo');
        Object.assign(a, { fermo: true, x: c.x, z: c.z, dir: c.dir });
        this.figure.push(a);
      }
    }
    // gruppi fermi a parlare, dove la gente si raduna
    for (const [x, z, n] of (opz.gruppi || [])) {
      const cx = x, cz = z, membri = [];
      for (let k = 0; k < n; k++) {
        const v = varianti[R.intero(0, varianti.length - 1)];
        const a = k / n * Math.PI * 2 + R.tra(-0.3, 0.3), r = 0.75 + 0.15 * n;
        const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
        if (!griglia.percorribile(x, z)) continue;
        const f = modelli ? this.nuovaModello(v, R, k === 0 ? 'parla' : R.scegli(['fermo', 'guarda', 'fermo', 'parla'])) : this.nuova(v, R);
        f.fermo = true; f.x = x; f.z = z;
        f.dir = Math.atan2(cx - f.x, cz - f.z);
        f.parla = R.tra(0, 10);
        this.figure.push(f); membri.push(f);
      }
      if (modelli && membri.length > 1) this.discorsi.push(new Discorso(this, membri, rng(77 + this.discorsi.length)));
    }
    this.tempo = 0;
  }

  nuova(v, R) {
    const mesh = new SkinnedMesh(v.geometria, this.mat);
    const ossa = scheletro();
    mesh.add(ossa[0]);
    mesh.updateMatrixWorld(true);
    mesh.bind(new Skeleton(ossa));
    mesh.scale.setScalar(v.altezza / 1.7);
    mesh.castShadow = true; mesh.receiveShadow = true;
    mesh.frustumCulled = true;
    v.geometria.boundingSphere || v.geometria.computeBoundingSphere();
    this.scene.add(mesh);
    const o = Object.fromEntries(NOMI.map(n => [n, ossa[IDX[n]]]));
    return { mesh, o, fase: R.tra(0, 6.28), x: 0, z: 0, dir: 0, fermo: false, sfasa: R.tra(0, 100), v };
  }

  /** Una figura di Blender: copia dello scheletro e un mixer di animazione. */
  nuovaModello(v, R, ruolo, seme = this.nuovoSeme()) {
    const p = this.persona(v, seme), radice = p.radice, maglie = p.maglie;
    this.scene.add(radice);
    const mixer = new AnimationMixer(radice);
    let nome = ruolo;
    if (ruolo === 'cammina') nome = sceltaPasso(v.info, R);
    const clip = v.clip[nome] || v.clip.cammina2 || Object.values(v.clip)[0];
    const azione = mixer.clipAction(clip);
    azione.play();
    azione.time = R() * clip.duration;
    const info = this.infoMov?.[clip.name] || {};
    return {
      mesh: radice, maglie, mixer, azione, clip: v.clip, clipVel: info.velocita ? info.velocita * v.scala : 0, ombra: true, accum: 0,
      x: 0, z: 0, dir: 0, fermo: false, sfasa: R.tra(0, 100), v: { altezza: v.info.altezza * p.statura }, modello: true, variante: v, ...p.vivo,
      passo: ruolo === 'cammina' ? clip.name : 'cammina2', ritmo: 1
    };
  }

  /** Ogni persona ha un numero suo, da cui vengono viso, vesti e portamento: sempre gli stessi a ogni apertura. */
  nuovoSeme() { return 1216 + ++this.persone * 7919; }

  /** Il corpo di una persona, con il suo viso e le sue vesti (mondo/aspetto.js); se il modello non lo permette, la figura com'è. */
  persona(v, seme) {
    const p = creaPersona(v, rng(seme), this.varianti, this.ricca);
    if (p) return { ...p, vivo: { seme, volto: p.volto, dettagli: p.dettagli, ossa: p.ossa, foggia: p.foggia, porta: portamento(v.info, p.eta, seme + 1, v.info.mantello) } };
    const radice = clonaScheletro(v.scene), maglie = [], ossa = {};
    radice.traverse(o => { if (o.isBone) ossa[o.name] = o; if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; maglie.push(o); } });
    return { radice, maglie, ossa, statura: 1, vivo: { seme } };
  }

  /** Una figura seduta: copia dello scheletro nella posa POSA_SEDUTA, senza animazione. */
  nuovaSeduta(v, R, p) {
    const c = this.persona(v, this.nuovoSeme()), r = c.radice, { maglie, ossa } = c;
    r.userData.riposo = Object.fromEntries(Object.entries(ossa).map(([n, o]) => [n, o.quaternion.clone()]));
    r.userData.ossa = ossa;
    r.updateMatrixWorld(true);
    const anche = (ossa.Hips || r).getWorldPosition(new Vector3()).y;
    posaInSella(r, POSA_SEDUTA);
    this.scene.add(r);
    // il bacino sulla panca: piano della panca a 0,45 m dal pavimento
    return {
      mesh: r, maglie, x: p.x, z: p.z, dir: p.dir, yFisso: p.y + 0.45 + 0.07 - anche, fermo: true, statico: true,
      ombra: true, accum: 0, sfasa: R.tra(0, 100), v: { altezza: v.info.altezza * c.statura }, modello: true, ...c.vivo,
      gesto: GESTI[p.gesto], artigiano: p.artigiano, attrezzi: p.attrezzi, posto: p, variante: v
    };
  }

  /* --- per la giornata (mondo/vita-quotidiana.js): fermarsi, seguire una via, tornare a girare per le strade --- */

  /** Passa a un altro movimento, sfumando. */
  movimento(f, nome, sfuma = 0.35) {
    const c = f.clip?.[nome] || f.clip?.fermo;
    if (!f.mixer || !c) return;
    const info = this.infoMov?.[c.name] || {};
    if (!f.animale) f.clipVel = info.velocita ? info.velocita * f.variante.scala : 0;
    if (f.azione.getClip() !== c) {
      const a = f.mixer.clipAction(c);
      a.reset().play(); a.timeScale = 1; a.crossFadeFrom(f.azione, sfuma, false);
      f.azione = a;
    }
    if (f.clipVel && !f.animale) f.vel = f.velFissa ?? f.clipVel * f.ritmo * (f.v.altezza / 1.68);
  }
  /** Si ferma con un movimento sul posto, oppure riprende a camminare. */
  ferma(f, si, nome) {
    if (!si && f.fermo) f.avvio = 0.15;                    // si riparte piano
    f.fermo = si;
    this.movimento(f, si ? nome : f.inMano?.includes('sacco') ? 'porta' : f.passo);
  }
  /** Segue una via [{ x, z, larg }]; in fondo, «poi». Con «daCapo» parte dal primo punto. */
  segui(f, punti, poi, daCapo = false) {
    f.punti = punti.length > 1 ? punti : [punti[0], punti[0]]; f.k = 0; f.t = 0; f.arrivo = poi; f.sulGrafo = false; f.meta = null;
    f.corsiaMax = Math.max(0, punti[0].larg / 2 - 0.6);
    if (daCapo) { f.x = punti[0].x; f.z = punti[0].z; f.inizio = false; f.corsia = 0; }
    f.corsiaScelta = (f.sfasa % 1) * 1.4 - 0.7;             // ognuno la sua corsia, non tutti in fila in mezzo alla strada
    this.ferma(f, false);
  }
  /** Torna a girare per le strade, dal tratto più vicino (Vie.aggancia). */
  torna(f, p) {
    const avanti = Math.sin(f.dir) * (this.g.nodi[p.b].x - this.g.nodi[p.a].x) + Math.cos(f.dir) * (this.g.nodi[p.b].z - this.g.nodi[p.a].z) >= 0;
    f.da = avanti ? p.a : p.b; f.a = avanti ? p.b : p.a; f.t = avanti ? p.t : 1 - p.t;
    f.punti = null; f.meta = null; f.sulGrafo = true; f.corsiaMax = Math.max(0, p.larg / 2 - 0.6);
    this.ferma(f, false);
  }
  /** In un tratto di strada a caso: del centro, se è una persona del centro. */
  aCaso(f, R) {
    const l = f.inCentro && this.archiCentro.length ? this.archiCentro : this.g.archi, [a, b, larg] = R.scegli(l);
    Object.assign(f, { da: a, a: b, t: R(), punti: null, meta: null, sulGrafo: true, inizio: false, corsiaMax: Math.max(0, larg / 2 - 0.6) });
    f.corsia = R.tra(-0.7, 0.7) * f.corsiaMax;
    this.ferma(f, false);
  }
  /** La stessa persona di una figura seduta, in piedi: per andare e tornare dal lavoro. */
  gemello(f) {
    const g = this.nuovaModello(f.variante, rng(Math.round(f.sfasa * 1000)), 'fermo', f.seme);
    Object.assign(g, { fermo: true, nascosto: true, x: f.x, z: f.z, dir: f.dir });
    g.mesh.visible = false;
    this.figure.push(g);
    return g;
  }

  /** Chi lavora si ferma e si volta verso chi gli parla (ui/dialogo.js); con null torna al lavoro. */
  conversa(f, cam) {
    if (!f) return;
    if (cam) {
      f.conversa = { x: cam.x, z: cam.z };
      f.dirLavoro ??= f.dir;
    } else f.conversa = null;
    if (!f.mixer || !f.clip?.parla || !!cam === !!f.azioneLavoro) return;
    const da = f.azione, a = cam ? f.mixer.clipAction(f.clip.parla) : f.azioneLavoro;
    f.azioneLavoro = cam ? da : null;
    if (a === da) return;
    a.reset().play(); a.crossFadeFrom(da, 0.5, false); f.azione = a;
  }

  /** Chi sta seduto: il gesto del mestiere, oppure la testa verso chi parla. */
  muoviSeduto(f, dt) {
    const { ossa, riposo } = f.mesh.userData, q = this.q ||= new Quaternion(), e = this.e ||= new Euler();
    f.attento = Math.max(0, Math.min(1, (f.attento || 0) + (f.conversa ? dt : -dt) * 2));
    const t = this.tempo + f.sfasa, posa = f.gesto ? f.gesto(t) : {};
    const volta = f.conversa ? Math.max(-1.2, Math.min(1.2, angolo(Math.atan2(f.conversa.x - f.x, f.conversa.z - f.z) - f.dir))) : (f.voltaPrima || 0);
    f.voltaPrima = volta;
    const m = {};
    for (const n of new Set([...Object.keys(POSA_SEDUTA), ...Object.keys(posa), 'Neck', 'Head'])) {
      const a = posa[n] || POSA_SEDUTA[n] || [0, 0, 0], b = n === 'Neck' || n === 'Head' ? [0, volta * 0.5, 0] : POSA_SEDUTA[n] || a;
      m[n] = a.map((v, i) => v + (b[i] - v) * f.attento);
    }
    voltoVivo(f, this.tempo);
    for (const [n, r] of Object.entries(m)) if (ossa[n]) ossa[n].quaternion.copy(riposo[n]).multiply(q.setFromEuler(e.set(...r)));
  }

  /**
   * Dove c'è un banco o una bottega si passa di lato: si guarda un metro e
   * mezzo più avanti e, se è occupato, si cerca la corsia libera più vicina.
   */
  scansa(f, A, B, dx, dz, l) {
    f.guarda = this.tempo + 0.3 + (f.sfasa % 1) * 0.1;
    const s = Math.min(1, f.t + 1.5 / l), libera = c => this.griglia.percorribile(A.x + dx * s - dz / l * c, A.z + dz * s + dx / l * c, 0.25);
    f.corsiaMeta = null;
    if (libera(f.corsia)) return;
    let best = Infinity;
    for (let c = -f.corsiaMax; c <= f.corsiaMax + 1e-3; c += 0.4) if (Math.abs(c - f.corsia) < best && libera(c)) { best = Math.abs(c - f.corsia); f.corsiaMeta = c; }
  }

  /** Un animale di Blender: copia dello scheletro, andatura al passo (o un'altra). */
  nuovoAnimale(v, R, andatura = 'passo') {
    const radice = clonaScheletro(v.scene);
    const maglie = [];
    radice.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; maglie.push(o); } });
    this.scene.add(radice);
    const mixer = new AnimationMixer(radice);
    const clip = v.clip[andatura] || v.clip.passo || Object.values(v.clip)[0];
    const azione = mixer.clipAction(clip);
    azione.play();
    azione.time = R() * clip.duration;
    return {
      mesh: radice, maglie, mixer, azione, clipVel: v.info.passo?.velocita || 1.4, ombra: true, accum: 0,
      x: 0, z: 0, dir: 0, fermo: false, sfasa: R.tra(0, 100), v: { altezza: 1.7 }, modello: true, animale: v.nome, clip: v.clip,
      lato: R.vero(0.5) ? 1 : -1
    };
  }

  /**
   * Mette in sella una figura: copia dello scheletro in posa (POSA_SELLA),
   * seduta sul dorso del cavallo e agganciata all'osso della schiena, così
   * segue il passo e il sobbalzo dell'animale.
   */
  monta(cav, v) {
    const c = this.persona(v, this.nuovoSeme()), r = c.radice, ossa = c.ossa;
    cav.maglie.push(...c.maglie); cav.dettagli = c.dettagli;
    r.userData.riposo = Object.fromEntries(Object.entries(ossa).map(([n, o]) => [n, o.quaternion.clone()]));
    r.userData.ossa = ossa;
    posaInSella(r);
    // la sella: tra le anche e il garrese del cavallo, sopra il dorso
    let dorso = null, garrese = null, corpo = null;
    cav.mesh.traverse(o => { if (o.isBone && o.name === 'Bone') dorso = o; if (o.isBone && o.name === 'Bone001') garrese = o; if (o.isSkinnedMesh && !corpo) corpo = o; });
    garrese ||= dorso;
    cav.mesh.updateMatrixWorld(true);
    const a = dorso.getWorldPosition(new Vector3()), b = garrese.getWorldPosition(new Vector3());
    const sella = a.clone().lerp(b, 0.6);
    let alto = sella.y + 0.2;
    if (corpo) {
      const p = corpo.geometry.attributes.position, w = new Vector3();
      for (let i = 0; i < p.count; i++) {
        w.fromBufferAttribute(p, i).applyMatrix4(corpo.matrixWorld);
        if (Math.abs(w.x - sella.x) < 0.12 && Math.abs(w.z - sella.z) < 0.15) alto = Math.max(alto, w.y);
      }
    }
    r.updateMatrixWorld(true);
    const anche = (ossa.Hips || r).getWorldPosition(new Vector3());
    r.position.set(sella.x - anche.x, alto + 0.08 - anche.y, sella.z - anche.z);
    r.updateMatrixWorld(true);
    dorso.attach(r);
    cav.cavaliere = r;
  }

  visibili(on) { for (const f of this.figure) f.mesh.visible = on && !f.nascosto; this.nascosti = !on; }

  /** Toglie tutte le figure dalla scena, per esempio quando cambia la giornata. */
  distruggi() {
    for (const f of this.figure) { this.scene.remove(f.mesh); f.mixer?.stopAllAction(); f.seme && this.libera(f); }
    this.figure = [];
  }

  /** Il viso e i materiali sono di quella persona sola: con lei se ne vanno anche dalla scheda grafica. */
  libera(f) { for (const m of [...f.maglie, ...(f.dettagli || [])]) { if (m.name === 'pelle') m.geometry.dispose(); m.material.dispose(); m.skeleton?.dispose(); } }

  aggiorna(dt, cam) {
    if (this.nascosti) return;
    this.tempo += dt;
    for (const d of this.discorsi) if (Math.hypot(d.membri[0].x - cam.x, d.membri[0].z - cam.z) < 60) d.aggiorna(this.tempo);
    const g = this.g;
    this.separa();
    for (const f of this.figure) {
      if (f.nascosto) { f.mesh.visible = false; continue; }       // in casa
      if (f.guida) {
        // l'animale segue chi lo conduce: un passo indietro e di lato. Guarda
        // dove va e avanza solo quando è girato da quella parte: quando chi
        // lo conduce torna indietro, prima si volta e poi lo segue
        const g = f.guida, fx = Math.sin(g.dir), fz = Math.cos(g.dir);
        const tx = g.x - fx * 1.1 + fz * f.lato * 0.75, tz = g.z - fz * 1.1 - fx * f.lato * 0.75;
        if (!f.inizio) { f.x = tx; f.z = tz; f.dir = g.dir; f.inizio = true; }
        const mx = tx - f.x, mz = tz - f.z, dist = Math.hypot(mx, mz);
        let dd = (dist > 0.3 ? Math.atan2(mx, mz) : g.dir) - f.dir; dd = Math.atan2(Math.sin(dd), Math.cos(dd));
        f.dir += dd * Math.min(1, dt * 3);
        const allineato = Math.max(0, Math.cos(dd)) ** 2;
        const k = Math.min(1, dt * 3) * allineato;
        let sx = mx * k, sz = mz * k;
        const avanti = sx * Math.sin(f.dir) + sz * Math.cos(f.dir);
        if (avanti < 0) { sx -= avanti * Math.sin(f.dir); sz -= avanti * Math.cos(f.dir); }
        f.x += sx; f.z += sz;
        // chi lo conduce si è fermato a scaricare: sta fermo anche l'animale
        const sta = g.fermo && dist < 0.4;
        if (sta !== Boolean(f.sta)) { f.sta = sta; this.movimento(f, sta ? 'fermo' : 'passo', 0.5); }
        if (f.azione) f.azione.timeScale = sta ? 1 : Math.max(0.3 * g.vel, (g.velEff ?? g.vel) * allineato) / f.clipVel;
      } else if (!f.fermo && (f.punti || f.sulGrafo !== false)) {
        // avanza lungo l'arco; al nodo sceglie una strada nuova. Si avanza
        // solo nella misura in cui si guarda dove si va: in una svolta
        // stretta, o in fondo a un vicolo cieco dove si torna indietro, la
        // figura prima si gira quasi sul posto e poi riparte (prima arretrava
        // per qualche passo guardando avanti)
        const A = f.punti ? f.punti[f.k] : g.nodi[f.da], Bn = f.punti ? f.punti[f.k + 1] : g.nodi[f.a];
        const L = Math.hypot(Bn.x - A.x, Bn.z - A.z) || 1;
        let dv = Math.atan2(Bn.x - A.x, Bn.z - A.z) - f.dir; dv = Math.atan2(Math.sin(dv), Math.cos(dv));
        const allineata = f.inizio ? Math.max(0, Math.cos(dv)) ** 2 : 1;
        f.avvio = Math.min(1, (f.avvio ?? 1) + dt / 0.8);
        const vel = (f.velEff ?? f.vel) * allineata * f.avvio;
        f.t += vel * dt / L;
        // mentre si gira fa piccoli passi: il passo non si ferma del tutto
        if (f.azione && f.clipVel) f.azione.timeScale = Math.max(0.3 * f.vel, vel) / f.clipVel;
        if (f.t >= 1 && f.punti) {
          f.t = 0;
          if (++f.k >= f.punti.length - 1) { const poi = f.arrivo; f.punti = f.arrivo = null; poi?.(); continue; }
          f.corsiaMax = Math.max(0, f.punti[f.k].larg / 2 - 0.6);
          if (f.corsiaMax) f.corsia = f.corsiaScelta * f.corsiaMax;
        } else if (f.t >= 1) {
          const prima = f.da; f.da = f.a; f.t = 0;
          let scelte = g.nodi[f.da].vicini.filter(v => v.n !== prima);
          if (f.inCentro) { const c = scelte.filter(v => this.alCentro(g.nodi[v.n])); if (c.length) scelte = c; else if (this.alCentro(g.nodi[f.da]) && g.nodi[prima]) scelte = []; }
          const s = scelte.length ? scelte[Math.floor(Math.random() * scelte.length)] : { n: prima, larg: 3 };
          f.a = s.n; f.corsiaMax = Math.max(0, s.larg / 2 - 0.6);
        }
        f.corsia = Math.max(-f.corsiaMax, Math.min(f.corsiaMax, f.corsia));
        const A2 = f.punti ? f.punti[f.k] : g.nodi[f.da], B2 = f.punti ? f.punti[f.k + 1] : g.nodi[f.a];
        const dx = B2.x - A2.x, dz = B2.z - A2.z, l = Math.hypot(dx, dz) || 1;
        if (!(f.guarda > this.tempo)) this.scansa(f, A2, B2, dx, dz, l);
        if (f.corsiaMeta != null) f.corsia += Math.max(-1.2 * dt, Math.min(1.2 * dt, f.corsiaMeta - f.corsia));
        const tx = A2.x + dx * f.t + (-dz / l) * f.corsia, tz = A2.z + dz * f.t + (dx / l) * f.corsia;
        const dirT = Math.atan2(dx, dz);
        if (!f.inizio) { f.x = tx; f.z = tz; f.dir = dirT; f.inizio = true; }
        let dd = dirT - f.dir; dd = Math.atan2(Math.sin(dd), Math.cos(dd));
        // si gira più svelto quando deve voltarsi del tutto
        f.dir += dd * Math.min(1, dt * (Math.abs(dd) > 1.2 ? 8 : 5));
        // verso il punto sulla strada, ma senza mai arretrare rispetto a dove guarda
        const k = Math.min(1, dt * 4);
        const px = f.x, pz = f.z;
        let mx = (tx - f.x) * k, mz = (tz - f.z) * k;
        const avanti = mx * Math.sin(f.dir) + mz * Math.cos(f.dir);
        if (avanti < 0) { mx -= avanti * Math.sin(f.dir); mz -= avanti * Math.cos(f.dir); }
        f.x += mx; f.z += mz;
        const mosso = Math.hypot(f.x - px, f.z - pz);
        // un ciclo (due passi) ogni 1,64 volte l'altezza: circa 1,4 m per un adulto
        f.fase += mosso / (0.82 * f.v.altezza) * Math.PI;
      }
      // chi si ferma a un banco o a parlare: gli ultimi passi, e si volta
      if (f.fermo && f.meta) {
        const k = Math.min(1, dt * 3);
        f.x += (f.meta.x - f.x) * k; f.z += (f.meta.z - f.z) * k; f.dir += angolo(f.meta.dir - f.dir) * k;
      }
      if (f.dirLavoro !== undefined && !f.statico) {
        const meta = f.conversa ? Math.atan2(f.conversa.x - f.x, f.conversa.z - f.z) : f.dirLavoro;
        f.dir += angolo(meta - f.dir) * Math.min(1, dt * 4);
      }
      const d = Math.hypot(f.x - cam.x, f.z - cam.z);
      const vis = d < PROFILO.genteVista;
      f.mesh.visible = vis;
      if (!vis) continue;
      f.mesh.position.set(f.x, f.yFisso ?? this.quotaIn(f.x, f.z), f.z);
      f.mesh.rotation.y = f.dir;
      if (f.modello) {
        const ombra = d < PROFILO.genteOmbra;
        if (ombra !== f.ombra) { f.ombra = ombra; for (const m of f.maglie) m.castShadow = ombra; }
        if (f.dettagli && f.occhiVisti !== d < VICINO) { f.occhiVisti = d < VICINO; for (const m of f.dettagli) m.visible = f.occhiVisti; }
        if (f.statico) { if (d < 45 && (f.gesto || f.conversa || f.attento)) this.muoviSeduto(f, dt); continue; }
        // da lontano si anima meno spesso, ma il tempo non si perde
        f.accum += dt;
        if (d > PROFILO.genteAnimata && ((this.tempo * 20 + f.sfasa) | 0) % 3) continue;
        togliAggiunte(f); f.mixer.update(f.accum);
        if (d < VICINO) aggiungi(f, f.accum, this.tempo, d, cam);
        f.accum = 0;
        continue;
      }
      f.mesh.castShadow = d < 50;
      if (d > 70 && ((this.tempo * 20 + f.sfasa) | 0) % 3) continue;   // da lontano si anima meno spesso
      if (f.fermo) this.posaFerma(f); else this.posaCammino(f);
    }
  }

  /** Chi cammina non passa attraverso chi gli sta davanti: si sposta di lato o rallenta. */
  separa() {
    // si guarda solo nelle caselle vicine (un metro di lato), non tutta la città
    const F = this.figure, caselle = this.caselle ||= new Map(), chiave = (i, j) => i * 65536 + j;
    caselle.clear();
    for (const b of F) {
      if (b.nascosto) continue;
      const k = chiave(Math.floor(b.x), Math.floor(b.z)), l = caselle.get(k);
      if (l) l.push(b); else caselle.set(k, [b]);
    }
    for (const a of F) {
      if (a.fermo || a.guida || a.nascosto) continue;
      a.velEff = a.vel;
      const ci = Math.floor(a.x), cj = Math.floor(a.z);
      for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) for (const b of caselle.get(chiave(i, j)) || []) {
        if (a === b) continue;
        const dx = b.x - a.x, dz = b.z - a.z;
        if (dx * dx + dz * dz > 0.64) continue;
        if (b.fermo) { a.corsia += (a.corsia >= 0 ? 0.04 : -0.04); continue; }
        // b è davanti ad a? allora a rallenta e cambia corsia
        if (dx * Math.sin(a.dir) + dz * Math.cos(a.dir) > 0) { a.velEff = Math.min(a.velEff, b.vel * 0.9); a.corsia += (a.corsia >= b.corsia ? 0.03 : -0.03); }
      }
    }
  }

  posaCammino(f) {
    const o = f.o, a = f.fase, s = Math.sin(a), c = Math.cos(a);
    const swS = Math.max(0, c), swD = Math.max(0, -c);
    o.cosciaS.rotation.x = -0.4 * s; o.cosciaD.rotation.x = 0.4 * s;
    o.ginocchioS.rotation.x = 0.85 * swS * swS + 0.08; o.ginocchioD.rotation.x = 0.85 * swD * swD + 0.08;
    o.cavigliaS.rotation.x = -0.3 * s * 0.6 - 0.2 * swS; o.cavigliaD.rotation.x = 0.3 * s * 0.6 - 0.2 * swD;
    o.anche.position.y = 0.95 - 0.012 + 0.018 * Math.cos(2 * a);
    o.anche.rotation.y = 0.07 * s; o.anche.rotation.z = 0.035 * s;
    o.petto.rotation.y = -0.1 * s; o.schiena.rotation.x = 0.04;
    o.spallaS.rotation.x = 0.32 * s; o.spallaD.rotation.x = -0.32 * s;
    o.spallaS.rotation.z = 0.07; o.spallaD.rotation.z = -0.07;
    o.gomitoS.rotation.x = -0.22 - 0.2 * Math.max(0, -s); o.gomitoD.rotation.x = -0.22 - 0.2 * Math.max(0, s);
    o.testa.rotation.y = 0.15 * Math.sin(this.tempo * 0.3 + f.sfasa);
  }

  posaFerma(f) {
    const o = f.o, t = this.tempo + f.sfasa;
    for (const n of ['cosciaS', 'cosciaD', 'ginocchioS', 'ginocchioD', 'cavigliaS', 'cavigliaD']) o[n].rotation.x = 0;
    o.anche.position.y = 0.95;
    o.anche.rotation.z = 0.03 * Math.sin(t * 0.35);
    o.ginocchioS.rotation.x = Math.max(0, 0.08 * Math.sin(t * 0.35));
    o.petto.rotation.x = 0.015 * Math.sin(t * 1.4);
    o.testa.rotation.y = 0.35 * Math.sin(t * 0.21) * Math.sin(t * 0.07);
    o.spallaS.rotation.z = 0.06; o.spallaD.rotation.z = -0.06;
    // chi parla accompagna con la mano
    const parla = Math.sin(t * 0.4) > 0.3;
    o.spallaD.rotation.x = parla ? -0.35 - 0.12 * Math.sin(t * 3.1) : 0.02;
    o.gomitoD.rotation.x = parla ? -1.0 - 0.25 * Math.sin(t * 2.3) : -0.15;
    o.spallaS.rotation.x = 0.02; o.gomitoS.rotation.x = -0.15;
  }
}
