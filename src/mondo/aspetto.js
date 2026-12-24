import {
  BufferGeometry, Color, DoubleSide, Float32BufferAttribute, MeshStandardMaterial, SRGBColorSpace, Skeleton, SkinnedMesh, Sphere,
  Uint16BufferAttribute, Uint32BufferAttribute, Vector3
} from 'three';
import { clone as clonaScheletro } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { NEL_1300 } from './epoca.js';
import { PROFILO } from './qualita.js';
import { hash2 } from './rumore.js';

/* =====================================================================
   L'ASPETTO DELLE PERSONE (23 dicembre 2026)

   Le figure di Blender sono 87 (36 con le immagini leggere), le persone in
   città più di 400: la stessa faccia, con la stessa veste, passava cinque
   volte. Qui ogni persona riceve, dal suo seme:
   - un viso: naso, mascella, mento, zigomi, guance, labbra, sopracciglia,
     palpebre, orecchie; con l'età le guance scendono, vengono le rughe e i
     capelli si fanno grigi;
   - pelle, capelli, occhi, barba di qualche giorno o piena;
   - statura e corporatura;
   - i colori delle vesti, secondo il ceto, e la lana che si vede da vicino;
   - il copricapo, rifatto sulla forma della testa: cappuccio alzato o
     calato sulle spalle, cuffia allacciata, berretto, cappello di paglia,
     velo con o senza soggolo, capelli scoperti.
   E può battere le palpebre e muovere la bocca (mondo/portamento.js).

   I pezzi di stoffa di una persona diventano una maglia sola, con uno
   scheletro solo: prima erano una decina di maglie ciascuna con il suo.
   Le geometrie delle vesti sono in comune fra chi ha lo stesso corpo e lo
   stesso copricapo; solo il viso è di ognuno.

   Livello: IPOTESI. Fogge e colori: strumenti/kit/FONTI.md, § 12.
   ===================================================================== */

/* I tipi di stoffa: a ognuno una tinta per persona (uTinte). «altro» porta il colore nei vertici. */
const VESTE = 0, CALZE = 1, SCARPE = 2, CUOIO = 3, CAPO = 4, MANTELLO = 5, GREMBIULE = 6, LINO = 7, ALTRO = 8, PAGLIA = 9;
const TIPO = {
  veste: VESTE, calze: CALZE, scarpe: SCARPE, cuoio: CUOIO, cappuccio: CAPO, mantello: MANTELLO, grembiule: GREMBIULE, cuffia: LINO, velo: LINO
};
/* I copricapi di Blender: qui si rifanno. La mantellina del cappuccio (batolo) resta quella. */
const COPRICAPI = new Set(['cappuccio', 'cuffia', 'velo', 'velo-dietro', 'tonsura', 'ghirlanda']);

const lin = c => c.map(v => Math.pow(v / 255, 2.2));
/* Tinte vegetali su lana: guado, robbia, erba guada, noce, e la lana non tinta. */
const LANE = [[132, 116, 94], [106, 92, 76], [150, 138, 116], [96, 90, 84], [122, 100, 74], [160, 148, 126], [84, 72, 60]].map(lin);
const POVERE = [[104, 112, 128], [116, 58, 42], [108, 116, 82], [98, 74, 50], [148, 122, 78], [88, 52, 56]].map(lin);
const BUONE = [[62, 84, 128], [146, 66, 46], [74, 104, 66], [54, 66, 102], [150, 118, 74], [108, 58, 74], [84, 116, 130], [128, 92, 54]].map(lin);
const GRANA = [[152, 38, 38], [124, 30, 38], [140, 46, 60]].map(lin);
const LINI = [[226, 220, 204], [214, 206, 188], [204, 194, 172], [232, 228, 216]].map(lin);
const PELLI = [[0.94, 0.80, 0.70], [0.90, 0.75, 0.64], [0.86, 0.70, 0.58], [0.80, 0.64, 0.52], [0.92, 0.77, 0.68], [0.84, 0.66, 0.53]];
const CAPELLI = [[0.05, 0.035, 0.025], [0.09, 0.055, 0.035], [0.15, 0.09, 0.05], [0.24, 0.15, 0.08], [0.34, 0.23, 0.12], [0.20, 0.085, 0.04]];
const GRIGI = [[0.29, 0.268, 0.225], [0.45, 0.428, 0.365], [0.60, 0.58, 0.505]];
const IRIDI = [[0.16, 0.075, 0.035], [0.10, 0.05, 0.03], [0.22, 0.12, 0.05], [0.22, 0.20, 0.09], [0.20, 0.27, 0.30]];

/* Che cosa si porta in testa, secondo chi si è: [foggia, peso]. */
const FOGGE = {
  artigiano: [['cappuccio', 3], ['calato', 2], ['cuffia', 4], ['berretto', 2], ['capelli', 2]],
  popolano: [['cappuccio', 4], ['calato', 2], ['cuffia', 3], ['berretto', 2], ['capelli', 2], ['paglia', 0.6]],
  contadino: [['cappuccio', 3], ['cuffia', 2], ['paglia', 4], ['capelli', 1]],
  mercante: [['cappuccio', 3], ['calato', 2], ['berretto', 4], ['cuffia', 1], ['capelli', 2]],
  cavaliere: [['cappuccio', 1], ['calato', 2], ['berretto', 2], ['capelli', 4]],
  vecchio: [['cappuccio', 3], ['berretto', 3], ['cuffia', 2], ['capelli', 2]],
  monaco: [['cappuccio', 3], ['calato', 0]],
  ragazzo: [['cappuccio', 2], ['calato', 1.5], ['cuffia', 1], ['capelli', 4]],
  bambino: [['cappuccio', 1], ['cuffia', 2], ['capelli', 3]],
  popolana: [['velo', 4], ['cuffia', 3]],
  fantesca: [['velo', 2], ['cuffia', 4]],
  contadina: [['velo', 3], ['cuffia', 2], ['paglia', 2]],
  mercantessa: [['soggolo', 3], ['velo', 4]],
  nobildonna: [['soggolo', 2], ['velo', 4]],
  vecchia: [['soggolo', 4], ['velo', 2]]
};

const liscio = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const gobba = (x, s) => Math.exp(-(x * x) / (s * s));
const misto = (a, b, t) => a + (b - a) * t;

/* =============================================================== il corpo */

/** Un pezzo di maglia in tabelle semplici, con le ossa per numero. */
function leggi(geo) {
  const { position: P, normal: N, skinIndex: S, skinWeight: W } = geo.attributes, n = P.count;
  const out = { n, pos: new Float32Array(n * 3), nor: new Float32Array(n * 3), si: new Uint16Array(n * 4), sw: new Float32Array(n * 4), ix: Array.from(geo.index.array) };
  for (let i = 0; i < n; i++) {
    out.pos.set([P.getX(i), P.getY(i), P.getZ(i)], i * 3); out.nor.set([N.getX(i), N.getY(i), N.getZ(i)], i * 3);
    out.si.set([S.getX(i), S.getY(i), S.getZ(i), S.getW(i)], i * 4); out.sw.set([W.getX(i), W.getY(i), W.getZ(i), W.getW(i)], i * 4);
  }
  return out;
}

/** I vertici nello stesso punto (le cuciture della foto): per ognuno, il primo del gruppo. */
function saldati(pos, vicino = 0.0004) {
  const m = new Map(), out = new Uint32Array(pos.length / 3), q = v => Math.floor(v / (vicino * 4)), k = (a, b, c) => (a * 73856093) ^ (b * 19349663) ^ (c * 83492791);
  for (let i = 0; i < out.length; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; let trovato = -1;
    // un punto al bordo di una casella può avere il gemello in quella accanto
    for (const a of new Set([q(x - vicino), q(x + vicino)])) for (const b of new Set([q(y - vicino), q(y + vicino)])) for (const c of new Set([q(z - vicino), q(z + vicino)]))
      if (trovato < 0) for (const j of m.get(k(a, b, c)) || []) if (Math.abs(pos[j * 3] - x) < vicino && Math.abs(pos[j * 3 + 1] - y) < vicino && Math.abs(pos[j * 3 + 2] - z) < vicino) { trovato = j; break; }
    if (trovato < 0) { trovato = i; const c = k(q(x), q(y), q(z)); if (m.has(c)) m.get(c).push(i); else m.set(c, [i]); }
    out[i] = trovato;
  }
  return out;
}

/** Le normali morbide di una maglia, senza spigoli lungo le cuciture. */
function normali(pos, ix, sal = saldati(pos)) {
  const s = new Float32Array(pos.length), out = new Float32Array(pos.length);
  for (let k = 0; k < ix.length; k += 3) {
    const [a, b, c] = [ix[k], ix[k + 1], ix[k + 2]].map(i => i * 3);
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    for (const i of [ix[k], ix[k + 1], ix[k + 2]]) for (let q = 0; q < 3; q++) s[sal[i] * 3 + q] += n[q];
  }
  for (let i = 0; i < sal.length; i++) {
    const j = sal[i] * 3, l = Math.hypot(s[j], s[j + 1], s[j + 2]) || 1;
    for (let q = 0; q < 3; q++) out[i * 3 + q] = s[j + q] / l;
  }
  return out;
}

/**
 * La veste è il corpo stesso, colorato: aderiva come una calzamaglia. Si
 * scosta un poco dal corpo, le maniche di più, e sul petto delle donne la
 * stoffa va da un rilievo all'altro invece di seguirli.
 */
function allarga(p, donna, U) {
  const sal = saldati(p.pos), vicini = new Map(), lati = new Map();
  for (let k = 0; k < p.ix.length; k += 3) for (let q = 0; q < 3; q++) {
    const a = sal[p.ix[k + q]], b = sal[p.ix[k + (q + 1) % 3]];
    if (!vicini.has(a)) vicini.set(a, new Set()); if (!vicini.has(b)) vicini.set(b, new Set());
    vicini.get(a).add(b); vicini.get(b).add(a);
    const l = a < b ? `${a},${b}` : `${b},${a}`; lati.set(l, (lati.get(l) || 0) + 1);
  }
  const bordo = new Set(); for (const [l, n] of lati) if (n === 1) for (const i of l.split(',')) bordo.add(+i);
  const alto = Math.max(...[...bordo].map(i => p.pos[i * 3 + 1]));
  const nuovo = Float32Array.from(p.pos);
  if (donna) {
    const davanti = [...vicini.keys()].filter(i => p.pos[i * 3 + 2] > 0.4 * U && Math.abs(p.pos[i * 3]) < 5 * U && p.pos[i * 3 + 1] > alto - 14 * U), s2 = (1.35 * U) ** 2;
    for (const i of davanti) {
      if (bordo.has(i)) continue;
      const x = p.pos[i * 3], y = p.pos[i * 3 + 1]; let z = 0, w = 0;
      for (const j of davanti) { const e = Math.exp(-((p.pos[j * 3] - x) ** 2 + (p.pos[j * 3 + 1] - y) ** 2) / s2); z += p.pos[j * 3 + 2] * e; w += e; }
      nuovo[i * 3 + 2] = misto(p.pos[i * 3 + 2], z / w, liscio(5 * U, 3.6 * U, Math.abs(x)) * liscio(alto - 2 * U, alto - 5 * U, y));
    }
  }
  const nor = normali(p.pos, p.ix, sal);
  for (let i = 0; i < p.n; i++) {
    const j = sal[i], ax = Math.abs(nuovo[j * 3]), collo = bordo.has(j) && ax < 6 * U;
    const manica = liscio(6 * U, 9 * U, ax);
    const o = collo || bordo.has(j) ? 0 : misto(0.004, 0.009, manica);
    for (let q = 0; q < 3; q++) p.pos[i * 3 + q] = nuovo[j * 3 + q] + nor[i * 3 + q] * o;
  }
  p.nor = normali(p.pos, p.ix, sal);
}

/** Quello che serve sapere di una figura di Blender per vestirne una persona. Si calcola una volta sola. */
function studia(v) {
  if (v.studio) return v.studio;
  const pezzi = [], S = { donna: v.info.sesso === 'f', monaco: v.info.ruolo === 'monaco', pezzi, vesti: new Map(), forme: new Map() };
  let maglia = null;
  v.scene.updateMatrixWorld(true);
  v.scene.traverse(o => {
    if (!o.isSkinnedMesh) return;
    maglia ||= o;
    const m = o.material.name, nome = o.name.replace(/_\d+$/, '');
    if (m === 'pelle') S.pelle = o;
    else if (/low-poly/.test(m)) S.occhi = o;
    else if (/eyebrow/.test(m)) return;                  // le sopracciglia le dipinge la pelle
    else if (o.material.map) S.capelli = o;
    else pezzi.push({ nome, mat: m, colore: o.material.color.clone(), geo: o.geometry });
  });
  if (!S.pelle || !S.occhi) return (v.studio = { vuoto: true });
  // la sola ossatura, da copiare per ogni persona
  S.nomi = maglia.skeleton.bones.map(b => b.name); S.inverse = maglia.skeleton.boneInverses;
  S.osso = Object.fromEntries(S.nomi.map((n, i) => [n, i]));
  S.ossatura = clonaScheletro(v.scene);
  const via = []; S.ossatura.traverse(o => { if (o.isSkinnedMesh) via.push(o); });
  for (const o of via) o.parent.remove(o);
  const posto = n => { const b = maglia.skeleton.bones[S.osso[n]]; return b ? b.getWorldPosition(new Vector3()) : new Vector3(); };

  // le misure della testa: U è metà della distanza fra gli occhi; tutto il resto si misura in U
  const E = S.occhi.geometry.attributes.position; let sx = 0, sy = 0, sz = 0, n = 0, zMax = -9;
  for (let i = 0; i < E.count; i++) { if (E.getX(i) > 0) { sx += E.getX(i); n++; } sy += E.getY(i); sz += E.getZ(i); zMax = Math.max(zMax, E.getZ(i)); }
  S.U = sx / n; S.yo = sy / E.count; S.zo = zMax - 0.0118 * (S.U / 0.0305); S.zOcchio = zMax;
  const P = S.pelle.geometry.attributes.position, { U, yo } = S;
  S.C = new Vector3(0, yo + 0.8 * U, S.zo - 2.95 * U);
  const punti = [], dentroTesta = i => P.getY(i) > yo - 4.4 * U && Math.abs(P.getX(i)) < 3.6 * U;
  for (let i = 0; i < P.count; i++) if (dentroTesta(i)) punti.push([P.getX(i) - S.C.x, P.getY(i) - S.C.y, P.getZ(i) - S.C.z]);
  Object.defineProperty(S, 'tavola', { get() { return (this._tavola ||= tavolaDellaTesta(this, dentroTesta)); } });
  /** Quanto è larga la testa in una direzione. */
  S.raggio = d => {
    const T = S.tavola, el = Math.acos(Math.max(-1, Math.min(1, d[1] / Math.hypot(...d)))) / Math.PI * (T.ne - 1), az = ((Math.atan2(d[0], d[2]) / Math.PI / 2 + 1) % 1) * T.na;
    const e0 = Math.min(T.ne - 2, Math.floor(el)), a0 = Math.floor(az) % T.na, a1 = (a0 + 1) % T.na, u = az - Math.floor(az), v = el - e0, t = T.r;
    return misto(misto(t[e0 * T.na + a0], t[e0 * T.na + a1], u), misto(t[(e0 + 1) * T.na + a0], t[(e0 + 1) * T.na + a1], u), v);
  };
  /** Quanto è larga la testa, o il collo, a una certa altezza e in una direzione orizzontale. */
  S.fetta = (sn, cs, y) => { let r = 0; for (const p of punti) { if (Math.abs(p[1] + S.C.y - y) > 0.55 * U) continue; const s = p[0] * sn + p[2] * cs; if (s > r && s > 0.9 * Math.hypot(p[0], p[2])) r = s; } return r || 1.9 * U; };

  // dove finiscono le maniche e il collo della veste, per dipingerne il bordo sulla pelle senza i denti dei triangoli
  const V = pezzi.find(p => p.mat === 'veste' && p.nome !== 'gonna');
  const A = posto('LeftForeArm'), B = posto('LeftHand'), AB = B.clone().sub(A), l2 = AB.lengthSq();
  let polso = 0, spalla = -9;
  if (V) {
    const Q = V.geo.attributes.position;
    for (let i = 0; i < Q.count; i++) {
      const x = Math.abs(Q.getX(i)), y = Q.getY(i), z = Q.getZ(i);
      if (x > A.x) polso = Math.max(polso, ((x - A.x) * AB.x + (y - A.y) * AB.y + (z - A.z) * AB.z) / l2);
      if (x < 2.2 * U && z > 0.02) spalla = Math.max(spalla, y);
    }
  }
  S.gambe = [posto('LeftUpLeg'), posto('LeftLeg')];
  // il grembiule: largo, orlo di sopra e di sotto; lo dipinge la veste, così le gambe non lo bucano
  const G = pezzi.find(p => p.nome === 'grembiule')?.geo; if (G) { G.computeBoundingBox(); const { min, max } = G.boundingBox; S.grembiule = [(max.x - min.x) * 0.42, min.y, max.y]; }
  S.spalla = posto('LeftArm').x; S.gomito = A; S.mano = B; S.polso = polso; S.scollo = spalla > 0 ? spalla : posto('Neck').y; S.collo = posto('Neck');
  S.punti = punti;
  // il busto, per appoggiarci il velo e la mantellina
  S.busto = [];
  if (V) { const Q = V.geo.attributes.position; for (let i = 0; i < Q.count; i++) if (Math.abs(Q.getX(i)) < 7.5 * U) S.busto.push([Q.getX(i), Q.getY(i), Q.getZ(i)]); }
  S.segni = segniDelViso(S);
  return (v.studio = S);
}

/** La forma della testa vista dal suo centro: per ogni direzione, quanto dista la pelle. */
function tavolaDellaTesta(S, dentro) {
  const g = S.pelle.geometry, P = g.attributes.position, I = g.index.array, { C } = S, ne = 25, na = 40, tri = [];
  for (let k = 0; k < I.length; k += 3) {
    if (!dentro(I[k]) || !dentro(I[k + 1]) || !dentro(I[k + 2])) continue;
    const v = [0, 1, 2].map(q => [P.getX(I[k + q]) - C.x, P.getY(I[k + q]) - C.y, P.getZ(I[k + q]) - C.z]), c = [0, 1, 2].map(q => v[0][q] + v[1][q] + v[2][q]), l = Math.hypot(...c) || 1;
    c.forEach((_, q) => { c[q] /= l; });
    tri.push({ v, c, min: Math.min(...v.map(w => (w[0] * c[0] + w[1] * c[1] + w[2] * c[2]) / (Math.hypot(...w) || 1))) - 1e-4 });
  }
  let r = new Float32Array(ne * na);
  for (let e = 0; e < ne; e++) for (let a = 0; a < na; a++) {
    const el = e / (ne - 1) * Math.PI, az = a / na * Math.PI * 2, d = [Math.sin(el) * Math.sin(az), Math.cos(el), Math.sin(el) * Math.cos(az)]; let best = 0;
    for (const t of tri) {
      if (d[0] * t.c[0] + d[1] * t.c[1] + d[2] * t.c[2] < t.min) continue;
      const [A, B, D] = t.v, e1 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], e2 = [D[0] - A[0], D[1] - A[1], D[2] - A[2]];
      const p = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]], det = e1[0] * p[0] + e1[1] * p[1] + e1[2] * p[2]; if (Math.abs(det) < 1e-12) continue;
      const u = -(A[0] * p[0] + A[1] * p[1] + A[2] * p[2]) / det; if (u < -1e-3 || u > 1.001) continue;
      const q = [-A[1] * e1[2] + A[2] * e1[1], -A[2] * e1[0] + A[0] * e1[2], -A[0] * e1[1] + A[1] * e1[0]], w = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / det; if (w < -1e-3 || u + w > 1.001) continue;
      best = Math.max(best, (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / det);
    }
    r[e * na + a] = best;
  }
  // verso il collo non c'è pelle: vale la direzione appena sopra; poi una passata morbida, che non scende mai sotto la pelle
  for (let e = 1; e < ne; e++) for (let a = 0; a < na; a++) if (!r[e * na + a]) r[e * na + a] = r[(e - 1) * na + a] || 2.6 * S.U;
  const m = Float32Array.from(r);
  for (let e = 1; e < ne - 1; e++) for (let a = 0; a < na; a++) { let s = 0; for (const [i, j] of [[0, 0], [0, 1], [0, -1], [1, 0], [-1, 0]]) s += r[(e + i) * na + (a + j + na) % na]; m[e * na + a] = Math.max(r[e * na + a], s / 5); }
  return { ne, na, r: m };
}

/* ================================================================ il viso */

/* I punti del viso, cercati per posto nella foto della pelle: vale per i due corpi, uomo e donna. */
const FOTO = {
  palpebra: [[0.8357, 0.4876], [0.8342, 0.4814], [0.8347, 0.4770]], piega: [[0.8315, 0.4913], [0.8290, 0.4826], [0.8309, 0.4750]],
  sotto: [[0.8443, 0.4822]], angolo: [[0.9046, 0.4979]], labbroSu: [[0.9085, 0.5176]], labbroGiu: [[0.9114, 0.5174]], naso: [[0.8685, 0.5169]], mento: [[0.9544, 0.5169]]
};
function segniDelViso(S) {
  const g = S.pelle.geometry, P = g.attributes.position, T = g.attributes.uv, { U, yo } = S;
  const cerca = ([u, w]) => { let b = 9, k = 0; for (let i = 0; i < T.count; i++) { const d = Math.hypot(T.getX(i) - u, T.getY(i) - w); if (d < b) { b = d; k = i; } } return k; };
  const tutti = (i, lato = 1) => { const out = []; for (let k = 0; k < P.count; k++) if (Math.hypot(P.getX(k) - P.getX(i) * lato, P.getY(k) - P.getY(i), P.getZ(k) - P.getZ(i)) < 0.03 * U) out.push(k); return out; };
  const y = k => P.getY(cerca(FOTO[k][0]));
  const R = { palpebra: [], piega: [], yChiuso: y('sotto') + 0.02 * U, yBocca: (y('labbroSu') + y('labbroGiu')) / 2 };
  for (const q of FOTO.palpebra) { const i = cerca(q); R.palpebra.push(...tutti(i, 1), ...tutti(i, -1)); }
  for (const q of FOTO.piega) { const i = cerca(q); R.piega.push(...tutti(i, 1), ...tutti(i, -1)); }
  const a = cerca(FOTO.angolo[0]), n = cerca(FOTO.naso[0]), m = cerca(FOTO.mento[0]);
  R.angolo = [Math.abs(P.getX(a)), P.getY(a)]; R.naso = P.getY(n); R.mento = P.getY(m); R.zLabbra = P.getZ(cerca(FOTO.labbroGiu[0]));
  R.bB = (R.yBocca - yo) / U; R.bN = (R.naso - yo) / U; R.bM = (R.mento - yo) / U;
  return R;
}

/** I tratti di una persona: numeri intorno a zero. */
function tratti(R, S, eta) {
  const g = (s = 1) => (R() + R() + R() - 1.5) * 1.05 * s, vecchio = liscio(0.68, 0.96, eta), piccolo = 1 - liscio(0.2, 0.42, eta);
  const adulto = 1 - piccolo * 0.6, uomo = S.donna ? 0 : 1;
  return {
    nasoLungo: g(1) * adulto + vecchio * 0.5, nasoGobba: Math.max(-0.5, g(1)) * adulto, nasoLargo: g(1) + vecchio * 0.3, nasoGiu: g(0.8) + vecchio * 0.7,
    mascella: g(1) * adulto + uomo * 0.25, mento: g(1) * adulto, mentoGiu: g(0.9) * adulto, zigomi: g(1), guance: g(1.1) - vecchio * 0.9 + piccolo * 0.6,
    labbra: g(1) - vecchio * 0.8, bocca: g(1), sorriso: 1.15 + g(0.8) - vecchio * 0.3, cigliaDentro: 0.45 + g(0.8), cigliaFuori: g(0.8) - vecchio * 0.6,
    fronte: g(1), palpebre: Math.max(0, g(0.5) + 0.08 + vecchio * 0.35), orecchie: g(1) + vecchio * 0.5, viso: g(1), storto: g(0.6), pappagorgia: vecchio * (0.4 + R() * 0.8), vecchio
  };
}

/** Sposta un punto della testa secondo i tratti. a, b, c sono in U dal mezzo degli occhi. */
function modella(t, S, x, y, z, out) {
  const { U, yo, zo } = S, G = S.segni, a = Math.abs(x) / U, b = (y - yo) / U, c = (z - zo) / U, s = Math.sign(x);
  let dx = 0, dy = 0, dz = 0;
  if (b < 3.4 && b > -4.6 && c > -5) {
    const davanti = liscio(-2.6, -0.8, c), { bB, bN, bM } = G;
    // naso
    const punta = gobba(a, 0.62) * gobba(b - bN, 0.62) * davanti, dorso = gobba(a, 0.45) * gobba(b - bN * 0.42, 0.42) * davanti;
    dz += punta * 0.17 * t.nasoLungo + dorso * 0.13 * t.nasoGobba;
    dy -= punta * 0.13 * t.nasoGiu;
    dx += a * 0.24 * t.nasoLargo * gobba(a, 0.95) * gobba(b - bN - 0.05, 0.5) * davanti;
    // mascella, mento, larghezza del viso
    const basso = liscio(bN + 0.2, bB - 0.5, b < -4 ? -4 : b) * 0 + (1 - liscio(bB - 0.1, bN + 0.5, b)) * liscio(-4.6, bM - 0.2, b), dietro = liscio(-3.6, -2.4, c);
    dx += a * basso * dietro * (0.075 * t.mascella + 0.03 * t.viso);
    dx += a * 0.03 * t.viso * gobba(b + 0.8, 1.6) * liscio(-3, -1.5, c);
    const m = gobba(a, 0.95) * gobba(b - bM - 0.35, 0.62) * davanti;
    dz += m * 0.16 * t.mento; dy -= gobba(a, 1.5) * (1 - liscio(bM, bB - 0.25, b)) * liscio(-4.6, bM - 0.3, b) * davanti * 0.13 * t.mentoGiu;
    // zigomi e guance; con gli anni le guance si scavano e scendono
    const z1 = gobba(a - 1.75, 0.65) * gobba(b + 0.85, 0.5) * liscio(-2.6, -1.2, c), g1 = gobba(a - 1.45, 0.6) * gobba(b - bB - 0.35, 0.7) * liscio(-2.8, -1.4, c);
    dx += z1 * 0.09 * t.zigomi + g1 * 0.13 * t.guance; dz += z1 * 0.07 * t.zigomi + g1 * 0.1 * t.guance;
    const cascante = gobba(a - 1.35, 0.5) * gobba(b - bM - 0.55, 0.5) * liscio(-2.8, -1.2, c);
    dx += cascante * 0.12 * t.pappagorgia; dy -= cascante * 0.16 * t.pappagorgia;
    // bocca
    const lab = gobba(a, 1.05) * gobba(b - bB, 0.42) * davanti;
    dy += (b - bB) * 0.28 * t.labbra * lab; dz += lab * 0.045 * t.labbra;
    dx += a * 0.11 * t.bocca * gobba(b - bB, 0.4) * gobba(a, 1.4) * davanti;
    dy += gobba(a - G.angolo[0] / U, 0.3) * gobba(b - bB, 0.28) * davanti * 0.085 * t.sorriso;
    // sopracciglia e fronte: di suo la figura le aveva sempre aggrottate
    dy += gobba(a - 0.42, 0.42) * gobba(b - 0.45, 0.3) * davanti * 0.125 * t.cigliaDentro + gobba(a - 1.45, 0.45) * gobba(b - 0.5, 0.35) * davanti * 0.09 * t.cigliaFuori;
    dz += gobba(a, 1.3) * gobba(b - 0.55, 0.4) * davanti * 0.06 * t.fronte;
    // orecchie
    const o = liscio(2.35, 2.75, a) * gobba(b + 0.4, 1.3) * gobba(c + 3.3, 1);
    dx += o * 0.09 * Math.max(-0.6, t.orecchie); dy += o * (b + 0.4) * 0.09 * t.orecchie;
    // nessuno è uguale a destra e a sinistra
    dy += s * liscio(0.1, 0.8, a) * 0.03 * t.storto * davanti;
    // gli occhi restano dove sono: il bulbo non si sposta
    const occhio = 1 - gobba(a - 1, 0.5) * gobba(b, 0.22) * davanti;
    dx *= occhio; dy *= occhio; dz *= occhio;
  }
  out[0] = x + s * dx * U; out[1] = y + dy * U; out[2] = z + dz * U;
}

/** Quanta barba cresce in un punto del viso (0–1); la stessa forma è nello shader della pelle. */
function dovelaBarba(a, b, c, bB) {
  const alto = a < 0.85 ? bB + 0.68 : misto(bB + 0.55, -0.3, liscio(0.95, 2.5, a));
  let m = (1 - liscio(alto - 0.16, alto + 0.1, b)) * liscio(-4.3, -3.7, b) * liscio(-3.1, -2.5, c);
  const e = Math.hypot(a / 0.98, (b - bB + 0.02) / 0.3); m *= liscio(0.85, 1.25, e);
  return m;
}

/** Il viso di una persona: una copia della pelle con le posizioni sue, il resto in comune. */
function faccia(S, t, barba) {
  const base = S.pelleLetta ||= { ...leggi(S.pelle.geometry) };
  const sal = S.pelleSaldata ||= saldati(base.pos), n0 = S.pelleNormali ||= normali(base.pos, base.ix, sal);
  const pos = Float32Array.from(base.pos), o = [0, 0, 0], { U, yo, zo } = S;
  for (let i = 0; i < base.n; i++) {
    if (base.pos[i * 3 + 1] < yo - 4.6 * U) continue;
    modella(t, S, base.pos[i * 3], base.pos[i * 3 + 1], base.pos[i * 3 + 2], o);
    if (barba.lunga) {
      const m = dovelaBarba(Math.abs(o[0]) / U, (o[1] - yo) / U, (o[2] - zo) / U, S.segni.bB), j = sal[i] * 3;
      const giu = gobba(o[0] / U, 1.3) * (1 - liscio(S.segni.bM, S.segni.bB - 0.3, (o[1] - yo) / U));
      for (let q = 0; q < 3; q++) o[q] += n0[j + q] * m * barba.lunga * U * 0.16;
      o[1] -= m * giu * barba.lunga * U * 0.75; o[2] += m * giu * barba.lunga * U * 0.2;
    }
    pos.set(o, i * 3);
  }
  // palpebre: quanto scendono, e il movimento per chiuderle
  const chiudi = [], G = S.segni, avanti = S.zOcchio + 0.05 * U;
  for (const [lista, k] of [[G.palpebra, 1], [G.piega, 0.55]]) for (const i of lista) {
    const y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    chiudi.push([i, (G.yChiuso - y) * k, (Math.max(z, avanti) - z) * k]);
  }
  for (const [i, dy, dz] of chiudi) { pos[i * 3 + 1] += dy * t.palpebre * 0.45; pos[i * 3 + 2] += dz * t.palpebre * 0.45; }
  for (const c of chiudi) { c[1] *= 1 - t.palpebre * 0.45; c[2] *= 1 - t.palpebre * 0.45; }
  // la bocca che si apre: il labbro di sotto e il mento scendono
  const apri = [];
  for (let i = 0; i < base.n; i++) {
    const x = base.pos[i * 3], y = base.pos[i * 3 + 1], z = base.pos[i * 3 + 2], a = Math.abs(x) / U, b = (y - G.yBocca) / U;
    if (a > 1.7 || b < -1.8 || b > 0.4 || z < G.zLabbra - 1.5 * U) continue;
    const giu = b < 0 ? gobba(a, 0.95) * (1 - 0.5 * liscio(-0.5, -1.7, b)) * liscio(-1.8, -1.2, b) : 0, su = b >= 0 ? gobba(a, 0.7) * (1 - liscio(0.05, 0.35, b)) : 0;
    if (giu + su > 0.02) apri.push([i, -0.3 * U * giu + 0.05 * U * su, -0.05 * U * giu]);
  }
  // le normali: quelle di Blender, più quanto è cambiata la forma
  const n1 = normali(pos, base.ix, sal), nor = new Float32Array(base.nor);
  for (let i = 0; i < nor.length; i += 3) {
    const x = nor[i] + n1[i] - n0[i], y = nor[i + 1] + n1[i + 1] - n0[i + 1], z = nor[i + 2] + n1[i + 2] - n0[i + 2], l = Math.hypot(x, y, z) || 1;
    nor[i] = x / l; nor[i + 1] = y / l; nor[i + 2] = z / l;
  }
  const geo = new BufferGeometry(), da = S.pelle.geometry;
  geo.setIndex(da.index); for (const k of ['uv', 'skinIndex', 'skinWeight']) geo.setAttribute(k, da.attributes[k]);
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  return { geo, volto: { attr: geo.attributes.position, fermo: Float32Array.from(pos), chiudi, apri, occhi: 0, bocca: 0 } };
}

/** Palpebre (0 aperte, 1 chiuse) e bocca (0 chiusa, 1 aperta). Cambia solo i pochi vertici che servono. */
export function muoviVolto(volto, occhi, bocca) {
  if (Math.abs(occhi - volto.occhi) < 0.01 && Math.abs(bocca - volto.bocca) < 0.01) return;
  volto.occhi = occhi; volto.bocca = bocca;
  const A = volto.attr.array, F = volto.fermo;
  for (const [l, k] of [[volto.chiudi, occhi], [volto.apri, bocca]]) for (const [i, dy, dz] of l) { A[i * 3 + 1] = F[i * 3 + 1] + dy * k; A[i * 3 + 2] = F[i * 3 + 2] + dz * k; }
  volto.attr.needsUpdate = true;
}

/* ============================================================ i copricapi */

/** Una maglia a griglia nu × nv dalla funzione f(i, j) → [x, y, z]. */
function rete(nu, nv, f, pesi) {
  const pos = [], ix = [], si = [], sw = [];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p = f(i / (nu - 1), j / (nv - 1), j); pos.push(...p); const w = pesi(p); si.push(...w[0]); sw.push(...w[1]); }
  for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) { const a = j * nu + i, b = a + 1, c = a + nu, d = c + 1; ix.push(a, c, b, b, c, d); }
  const p = new Float32Array(pos);
  return { n: p.length / 3, pos: p, nor: normali(p, ix), si: new Uint16Array(si), sw: new Float32Array(sw), ix };
}

/** Testa, collo e spalle: chi porta la stoffa, secondo l'altezza. */
function pesiTesta(S, sciolto = false) {
  const { U, yo, osso } = S, H = osso.Head, N = osso.Neck1 ?? osso.Neck, T = osso.Spine1;
  return ([, y]) => {
    const b = (y - yo) / U, h = liscio(-4.6, -2.7, b), t = sciolto ? 1 - liscio(-8, -5.2, b) : 1 - liscio(-6.4, -4.8, b), n = Math.max(0, 1 - h - t), s = h + n + t;
    return [[H, N, T, 0], [h / s, n / s, t / s, 0]];
  };
}
const solo = (S, nome) => () => [[S.osso[nome], 0, 0, 0], [1, 0, 0, 0]];
const ondulato = (x, y, s) => { const h = (i, j) => hash2(i, j, s) * 2 - 1, ix = Math.floor(x), iy = Math.floor(y), u = liscio(0, 1, x - ix), v = liscio(0, 1, y - iy); return misto(misto(h(ix, iy), h(ix + 1, iy), u), misto(h(ix, iy + 1), h(ix + 1, iy + 1), u), v); };

/**
 * Una stoffa intorno alla testa, aperta sul viso. Si va dalla nuca (angolo 0)
 * verso il viso, fino ad «apre(su)» gradi; su è 1 sopra la fronte, 0 alle
 * tempie, −1 sotto il mento. Il bordo è risvoltato, perché si veda lo spessore.
 */
function intornoAlViso(S, { apre, scosta, giu, seme, spesso = 0.006, stringe = 0.022, nu = 33, nv = 15 }) {
  const { C } = S, k = S.U / 0.0305;
  return rete(nu, nv + 3, (u, _, j) => {
    const be = u * Math.PI * 2 - Math.PI / 2, s = Math.sin(be), t = Math.min(1, j / (nv - 1)), risvolto = Math.max(0, j - nv + 1);
    const al = Math.max(0.001, t) * apre(s) * Math.PI / 180 - (risvolto >= 2 ? 0.07 * (risvolto - 1) : 0);
    const d = [Math.sin(al) * Math.cos(be), Math.sin(al) * s, -Math.cos(al)];
    let r = S.raggio(d) + (scosta(al, s, d) + (risvolto === 0 ? 0 : risvolto === 1 ? spesso : risvolto === 2 ? spesso * 0.2 : -spesso)) * k;
    r += 0.0035 * k * ondulato(u * 16 % 16, t * 5, seme);
    const fondo = giu - C.y; if (d[1] < 0 && r * d[1] < fondo) r = fondo / d[1];
    // sotto le orecchie la stoffa segue il collo, non si allarga
    if (d[1] < -0.15) { const o = Math.hypot(d[0], d[2]), m = S.fetta(d[0] / (o || 1), d[2] / (o || 1), C.y + d[1] * r) + stringe * k; if (o * r > m) return [C.x + d[0] / o * m, C.y + d[1] * r, C.z + d[2] / o * m]; }
    return [C.x + d[0] * r, C.y + d[1] * r, C.z + d[2] * r];
  }, pesiTesta(S));
}

/** Fin dove arriva la stoffa: una linea dritta sulla fronte (alta «fronte»), poi giù lungo le tempie e sotto. */
const apertura = (fronte, tempie, sotto) => s => s > 0 ? Math.max(tempie, 180 - Math.asin(Math.min(1, (fronte + 0.1 * (1 - s)) / Math.max(s, 1e-3))) * 180 / Math.PI) : misto(tempie, sotto, liscio(0, 0.9, -s));

/**
 * Una stoffa che cade dal collo sulle spalle: ogni filo scende dritto finché
 * non trova il corpo, e allora ci si posa sopra. «da» e «a» sono gli angoli
 * intorno al collo (0 davanti), «lungo(th)» i metri di stoffa.
 */
function cade(S, { da, a, y0, r0, lungo, pesi, scosto = 0.012, onde = 0.006, volte = 11, nu = 45, nv = 11, seme = 3, stretto = 1 }) {
  const { busto, collo, C } = S, k = S.U / 0.0305, cache = new Map();
  const corpo = (i, sn, cs, y) => { const q = Math.round(y / 0.008), c = i * 4096 + q; if (cache.has(c)) return cache.get(c); let r = 0; for (const p of busto) { const dy = Math.abs(p[1] - y); if (dy > 0.034 * k) continue; const dz = p[2] - collo.z, l = Math.hypot(p[0], dz); if (p[0] * sn + dz * cs > 0.95 * l) r = Math.max(r, l - dy * 0.35); } cache.set(c, r); return r; };
  const fili = [];
  for (let i = 0; i < nu; i++) {
    const th = da + (a - da) * i / (nu - 1), sn = Math.sin(th), cs = Math.cos(th), passo = lungo(th) / (nv - 1) / 3, filo = []; let r = r0(sn, cs), y = y0(th);
    for (let j = 0; j < nv; j++) {
      filo.push([r, y]);
      for (let q = 0; q < 3; q++) { let f = 0; while (f < 1.45 && r + passo * Math.sin(f) < corpo(i, sn, cs, y - passo * Math.cos(f)) + scosto * k) f += 0.12; r += passo * Math.sin(Math.max(f, 0.07)); y -= passo * Math.cos(f); }
    }
    fili.push(filo);
  }
  // un filo non sta da solo: segue i vicini
  const giro = Math.abs(a - da) > 6.2, F = (i, j, q) => fili[giro ? (i + nu - 1) % (nu - 1) : Math.max(0, Math.min(nu - 1, i))][j][q];
  return rete(nu, nv, (u, v, j) => {
    const i = Math.round(u * (nu - 1)), t0 = da + (a - da) * u, th = Math.PI + (t0 - Math.PI) * misto(stretto, 1, liscio(0, 0.7, v)), m = q => (F(i - 2, j, q) + 2 * F(i - 1, j, q) + 3 * F(i, j, q) + 2 * F(i + 1, j, q) + F(i + 2, j, q)) / 9;
    const r = Math.max(m(0), F(i, j, 0) - 0.004 * k) + onde * k * v * (Math.sin(th * volte) + 0.6 * ondulato(th * 3 + 9, v * 2, seme));
    return [Math.sin(th) * r, m(1), misto(C.z * 0.4 + collo.z * 0.6, collo.z, liscio(0, 0.4, v)) + Math.cos(th) * r];
  }, pesi);
}

const FATTURE = {
  /** Il cappuccio alzato, con la punta che ricade dietro. */
  cappuccio(S) {
    const { U, yo } = S;
    return [[CAPO, intornoAlViso(S, {
      apre: apertura(0.4, 112, 113), seme: 11, giu: yo - 6.4 * U, spesso: 0.007,
      scosta: (al, s, d) => 0.013 + 0.012 * liscio(1.5, 0.2, al) + 0.05 * gobba(Math.acos(Math.max(-1, Math.min(1, -d[2] * 0.86 + d[1] * 0.5))), 0.42) + 0.006 * liscio(0.2, 1, s)
    })]];
  },
  /** Il cappuccio calato: un rotolo di stoffa dietro il collo. */
  calato(S) {
    const { U, yo, collo } = S, k = U / 0.0305, y0 = yo - 5.5 * U;
    const p = solo(S, 'Spine1');
    return [[CAPO, rete(29, 11, (u, v) => {
      const th = (u - 0.5) * 2 * 2.6, dietro = liscio(0.4, 2.2, Math.PI - Math.abs(th)), fi = v * Math.PI * 2, rt = misto(0.012, 0.036, dietro) * k * (1 + 0.16 * ondulato(u * 9, v * 3 % 3, 5));
      const rr = misto(0.062, 0.078, dietro) * k + Math.cos(fi) * rt;
      return [Math.sin(th) * rr * 1.06, y0 + misto(-0.022, 0.018, dietro) * k + Math.sin(fi) * rt * 0.85, collo.z - Math.cos(th) * rr * 1.0 + 0.006];
    }, p)]];
  },
  /** La cuffia di lino, allacciata sotto il mento. */
  cuffia(S) {
    const { U, yo, C } = S, k = U / 0.0305, testa = solo(S, 'Head');
    const calotta = intornoAlViso(S, { apre: apertura(0.4, 106, 72), seme: 23, giu: yo - 2.9 * U, spesso: 0.003, scosta: al => 0.0085 + 0.002 * Math.sin(al * 9) });
    const laccio = rete(25, 3, (u, v) => {
      const th = (u - 0.5) * 2 * 1.75, avanti = 0.42 + 0.1 * Math.cos(th), d = [Math.sin(th), -Math.cos(th), avanti], l = Math.hypot(...d); d.forEach((_, i) => { d[i] /= l; });
      const r = S.raggio(d) + 0.003 * k;
      return [C.x + d[0] * r, C.y + d[1] * r, C.z + d[2] * r + (v - 0.5) * 0.014 * k];
    }, testa);
    return [[LINO, calotta], [LINO, laccio]];
  },
  /** Il berretto di lana, tondo, con l'orlo arrotolato. */
  berretto(S) {
    const { C, U } = S, k = U / 0.0305, su = 0.007;
    return [[CAPO, rete(33, 16, (u, _, j) => {
      const th = u * Math.PI * 2, davanti = Math.cos(th), orlo = j - 11, t = Math.min(1, j / 11), al = Math.max(0.001, t * misto(98, 71, (davanti + 1) / 2) * Math.PI / 180) + (orlo > 0 ? 0.03 * [0, 1, 1.2, 0, -1.6][orlo] : 0);
      const d = [Math.sin(al) * Math.sin(th), Math.cos(al), Math.sin(al) * davanti];
      const r = S.raggio(d) + (su * (1 - 0.3 * liscio(0.75, 1, t)) + 0.004 * gobba(al - 0.9, 0.5) + 0.02 * gobba(al - 0.75, 0.55) * liscio(0.3, -0.9, davanti) + (orlo > 0 ? [0, 0.002, 0.003, 0, -0.007][orlo] : 0) + 0.007 * ondulato(u * 9 % 9, t * 4, 31) * liscio(0, 0.4, t)) * k;
      return [C.x + d[0] * r, C.y + d[1] * r, C.z + d[2] * r];
    }, solo(S, 'Head'))]];
  },
  /** Il cappello di paglia di chi lavora nei campi. */
  paglia(S) {
    const { C, U } = S, k = U / 0.0305, su = 0.009;
    return [[PAGLIA, rete(37, 17, (u, _, j) => {
      const th = u * Math.PI * 2, davanti = Math.cos(th), t = Math.min(1, j / 9), falda = Math.max(0, j - 9) / 7, al = Math.max(0.001, t * misto(80, 66, (davanti + 1) / 2) * Math.PI / 180);
      const d = [Math.sin(al) * Math.sin(th), Math.cos(al), Math.sin(al) * davanti], r = S.raggio(d) + (su + 0.012 * gobba(al - 0.6, 0.5)) * k, w = falda * 0.125 * k;
      const x = C.x + d[0] * r + Math.sin(th) * w, z = C.z + d[2] * r + davanti * w;
      return [x, C.y + d[1] * r - 0.03 * k * falda * falda + 0.008 * k * falda * Math.sin(th * 3 + 1), z];
    }, solo(S, 'Head'))]];
  },
  /** Il velo: posato sui capelli, scende sulle spalle. */
  velo(S, soggolo = false) {
    const { U, yo } = S, k = U / 0.0305, giu = yo - 2.3 * U;
    const sopra = intornoAlViso(S, { apre: apertura(soggolo ? 0.26 : 0.36, soggolo ? 116 : 112, 96), seme: 41, giu, stringe: 0.034, spesso: 0.003, scosta: (al, s) => 0.011 + 0.006 * liscio(0.6, 2, al) * liscio(0.3, -0.4, s) });
    // la parte che ricade dietro le spalle, fino alle scapole
    const aperto = soggolo ? 1.1 : 1.3;
    const sotto = cade(S, { da: aperto, a: Math.PI * 2 - aperto, stretto: 0.77, y0: () => giu + 0.035 * k, r0: (sn, cs) => S.fetta(sn, cs, giu + 0.01 * k) + 0.02 * k, lungo: th => misto(0.13, 0.33, liscio(1, 2.6, Math.min(th, Math.PI * 2 - th))) * k, pesi: pesiTesta(S, true), onde: 0.007, volte: 9, seme: 43 });
    return [[LINO, sopra], [LINO, sotto]];
  },
  soggolo(S) { return FATTURE.velo(S, true); },
  /** Le ragazze: una ghirlanda di foglie e fiori sui capelli sciolti. */
  ghirlanda(S) {
    const { C, U } = S, k = U / 0.0305;
    const m = rete(61, 7, (u, v) => {
      const th = u * Math.PI * 2, al = misto(82, 58, (Math.cos(th) + 1) / 2) * Math.PI / 180, fi = v * Math.PI * 2, rt = (0.0075 + 0.003 * Math.abs(Math.sin(th * 15))) * k, d = [Math.sin(al) * Math.sin(th), Math.cos(al), Math.sin(al) * Math.cos(th)], r = S.raggio(d) + 0.004 * k + Math.cos(fi) * rt;
      return [C.x + d[0] * r, C.y + d[1] * r + Math.sin(fi) * rt, C.z + d[2] * r];
    }, solo(S, 'Head'));
    m.colori = i => { const a = i % 61, fiore = a % 5 === 2; return fiore ? (a % 2 ? [0.72, 0.62, 0.5] : [0.55, 0.12, 0.13]) : [0.07 + 0.03 * (a % 3), 0.15 + 0.03 * (a % 2), 0.04]; };
    return [[ALTRO, m]];
  },
  capelli() { return []; }
};

/* ============================================================== le vesti */

/** Tutta la stoffa di un corpo con un copricapo, in una maglia sola. In comune fra chi li ha uguali. */
function stoffa(S, foggia, chioma) {
  const chiave = foggia + (chioma?.uuid || '');
  if (S.vesti.has(chiave)) return S.vesti.get(chiave);
  if (!S.panni) {
    S.panni = [];
    for (const p of S.pezzi) {
      if (COPRICAPI.has(p.nome) || p.nome === 'batolo' || p.nome === 'cintura' || p.nome === 'grembiule') continue;   // il grembiule lo dipinge la veste
      const l = leggi(p.geo); if (p.mat === 'veste' && p.nome !== 'gonna') allarga(l, S.donna, S.U);
      if (p.nome === 'mantello') for (let i = 0; i < l.n; i++) l.pos[i * 3 + 2] -= 0.016;       // staccato quanto basta perché la veste non lo buchi
      S.panni.push({ ...(p.nome === 'gonna' || p.nome.startsWith('scapolare') || p.nome.startsWith('mantello') ? gonnaInGrembo(l, S) : l), nome: p.nome, tipo: TIPO[p.mat] ?? ALTRO, colore: TIPO[p.mat] === undefined ? p.colore : null, orlo: p.nome === 'gonna' || p.nome.startsWith('mantello') ? 1 : 0 });
    }
    const gonna = S.panni.find(p => p.nome === 'gonna'); S.orlo = 0;
    const cinta = S.pezzi.find(p => p.nome === 'cintura');
    if (cinta) { const Y = cinta.geo.attributes.position; let y = 0; for (let i = 0; i < Y.count; i++) y += Y.getY(i) / Y.count; S.panni.push({ ...cintura(S, y), nome: 'cintura', tipo: CUOIO }); }
    if (gonna) { let y = 9; for (let i = 0; i < gonna.n; i++) y = Math.min(y, gonna.pos[i * 3 + 1]); S.orlo = y; }
  }
  const conBatolo = foggia === 'cappuccio' || foggia === 'calato';
  const parti = S.panni.slice();
  if (conBatolo) parti.push({ ...mantellina(S), tipo: CAPO });
  for (const [tipo, m] of FATTURE[foggia](chioma ? conChioma(S, chioma) : S)) parti.push({ ...m, tipo });
  const n = parti.reduce((s, p) => s + p.n, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), col = new Float32Array(n * 3), tp = new Float32Array(n * 2), ix = [];
  let o = 0;
  for (const p of parti) {
    pos.set(p.pos, o * 3); nor.set(p.nor, o * 3); si.set(p.si, o * 4); sw.set(p.sw, o * 4);
    for (let i = 0; i < p.n; i++) { col.set(p.colori ? p.colori(i) : p.colore ? [p.colore.r, p.colore.g, p.colore.b] : [1, 1, 1], (o + i) * 3); tp.set([p.tipo, p.orlo || 0], (o + i) * 2); }
    for (const i of p.ix) ix.push(i + o);
    o += p.n;
  }
  const g = new BufferGeometry();
  g.setIndex(n > 65535 ? new Uint32BufferAttribute(ix, 1) : new Uint16BufferAttribute(ix, 1));
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setAttribute('skinIndex', new Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new Float32BufferAttribute(sw, 4));
  g.setAttribute('colore', new Float32BufferAttribute(col, 3)); g.setAttribute('tipo', new Float32BufferAttribute(tp, 2));
  S.vesti.set(chiave, g);
  return g;
}

/**
 * La gonna di Blender segue quasi solo il bacino: a chi si siede o si china
 * le gambe uscivano dal panno. Qui il davanti segue le cosce e gli stinchi, e
 * fra un ginocchio e l'altro il panno resta teso; il dietro un po' meno.
 */
function gonnaInGrembo(l, S) {
  const { osso } = S, [aL, gL] = S.gambe, L = 0.15;
  for (let i = 0; i < l.n; i++) {
    const x = l.pos[i * 3], y = l.pos[i * 3 + 1], z = l.pos[i * 3 + 2];
    const k = misto(0.8, 1, liscio(-0.05, 0.03, z)) * liscio(aL.y + 0.07, aL.y - 0.05, y); if (k < 0.01) continue;
    const giu = liscio(gL.y + 0.07, gL.y - 0.07, y), largo = L + 0.1 * giu, sin = liscio(-largo, largo, x), m = new Map();
    for (let q = 0; q < 4; q++) m.set(l.si[i * 4 + q], (m.get(l.si[i * 4 + q]) || 0) + l.sw[i * 4 + q] * (1 - k));
    for (const [n, w] of [['LeftUpLeg', sin * (1 - giu)], ['RightUpLeg', (1 - sin) * (1 - giu)], ['LeftLeg', sin * giu], ['RightLeg', (1 - sin) * giu]]) m.set(osso[n], (m.get(osso[n]) || 0) + w * k);
    const v = [...m].sort((a, b) => b[1] - a[1]).slice(0, 4), t = v.reduce((s, e) => s + e[1], 0); while (v.length < 4) v.push([0, 0]);
    l.si.set(v.map(e => e[0]), i * 4); l.sw.set(v.map(e => e[1] / t), i * 4);
  }
  return l;
}

/** La mantellina del cappuccio, posata sulle spalle; dalle spalle in fuori segue le braccia. */
function mantellina(S) {
  const { U, yo, osso } = S, k = U / 0.0305;
  return cade(S, {
    da: -Math.PI, a: Math.PI, y0: () => yo - 4.0 * U, r0: (sn, cs) => S.fetta(sn, cs, yo - 4.4 * U) + 0.017 * k, lungo: () => 0.25 * k, scosto: S.monaco ? 0.03 : 0.018, onde: 0.008, nu: 61, nv: 12,
    pesi: ([x]) => { const b = liscio(4.4 * U, 7.4 * U, Math.abs(x)) * 0.6; return [[osso.Spine1, x > 0 ? osso.LeftArm : osso.RightArm, 0, 0], [1 - b, b, 0, 0]]; }
  });
}

/** La cintura, stretta sopra la veste a tutto giro. */
function cintura(S, y) {
  const punti = S.panni.filter(p => p.tipo === VESTE).flatMap(p => { const o = []; for (let i = 0; i < p.n; i++) if (Math.abs(p.pos[i * 3 + 1] - y) < 0.07 && Math.abs(p.pos[i * 3]) < 0.24) o.push([p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2] - 0.02]); return o; });
  const largo = (th, yy) => { const sn = Math.sin(th), cs = Math.cos(th); let r = 0; for (const p of punti) { if (Math.abs(p[1] - yy) > 0.04) continue; const s = p[0] * sn + p[2] * cs; if (s > r && s > 0.96 * Math.hypot(p[0], p[2])) r = s; } return r || 0.13; };
  return rete(41, 5, (u, v) => { const th = u * Math.PI * 2, r = largo(th, y) + 0.013 + 0.004 * Math.sin(v * Math.PI); return [Math.sin(th) * r, y + (0.5 - v) * 0.034, 0.02 + Math.cos(th) * r]; }, () => [[S.osso.Hips, S.osso.Spine, 0, 0], [0.55, 0.45, 0, 0]]);
}

/** La stessa testa con i capelli addosso: per posarci sopra un berretto. */
function conChioma(S, geo) {
  const P = geo.attributes.position, ne = 19, na = 28, t = new Float32Array(ne * na);
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i) - S.C.x, y = P.getY(i) - S.C.y, z = P.getZ(i) - S.C.z, l = Math.hypot(x, y, z), e = Math.round(Math.acos(y / l) / Math.PI * (ne - 1)), a = Math.round(((Math.atan2(x, z) / Math.PI / 2 + 1) % 1) * na) % na;
    if (l > 4.6 * S.U) continue;
    for (const de of [-1, 0, 1]) for (const da of [-1, 0, 1]) { const k = Math.max(0, Math.min(ne - 1, e + de)) * na + (a + da + na) % na; t[k] = Math.max(t[k], l); }
  }
  const T = Object.create(S);
  T.raggio = d => { const e = Math.acos(Math.max(-1, Math.min(1, d[1] / Math.hypot(...d)))) / Math.PI * (ne - 1), a = ((Math.atan2(d[0], d[2]) / Math.PI / 2 + 1) % 1) * na, e0 = Math.min(ne - 2, Math.floor(e)), a0 = Math.floor(a) % na, a1 = (a0 + 1) % na, u = a - Math.floor(a), v = e - e0;
    return Math.max(S.raggio(d), misto(misto(t[e0 * na + a0], t[e0 * na + a1], u), misto(t[(e0 + 1) * na + a0], t[(e0 + 1) * na + a1], u), v)); };
  return T;
}

/** I capelli di un'altra figura, portati sulla testa di questa. */
function capelliDa(S, Q) {
  if (S === Q) return S.capelli.geometry;
  const chiave = 'capelli-' + Q.capelli.geometry.uuid;
  if (S.vesti.has(chiave)) return S.vesti.get(chiave);
  const da = Q.capelli.geometry, P = da.attributes.position, pos = new Float32Array(P.count * 3);
  const largo = s => s.raggio([1, 0, 0]) + 0.3 * s.U, alto = s => s.raggio([0, 1, 0]), dietro = s => s.raggio([0, 0, -1]);
  const kx = largo(S) / largo(Q) * 1.02, ky = alto(S) / alto(Q) * 1.02, kz = dietro(S) / dietro(Q) * 1.02;
  for (let i = 0; i < P.count; i++) pos.set([(P.getX(i) - Q.C.x) * kx + S.C.x, (P.getY(i) - Q.C.y) * ky + S.C.y, (P.getZ(i) - Q.C.z) * kz + S.C.z], i * 3);
  const g = new BufferGeometry(); g.setIndex(da.index);
  for (const k of ['uv', 'normal', 'skinIndex', 'skinWeight']) g.setAttribute(k, da.attributes[k]);
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  S.vesti.set(chiave, g);
  return g;
}

/* ============================================================== le tinte */
const HSL = {};
const tinta = (c, R, forza = 1) => { const k = new Color(c[0] ?? c.r, c[1] ?? c.g, c[2] ?? c.b); k.getHSL(HSL); return k.setHSL((HSL.h + R.tra(-0.02, 0.02) * forza + 1) % 1, Math.min(1, HSL.s * (1 + R.tra(-0.22, 0.15) * forza)), Math.min(0.9, HSL.l * (1 + R.tra(-0.24, 0.3) * forza))); };

/** Una veste del colore della pelle, da qualche passo, pare che non ci sia: la si tinge più scura. */
function nonPelle(c) {
  c.getHSL(HSL, SRGBColorSpace);
  if ((HSL.h < 0.092 || HSL.h > 0.97) && HSL.s > 0.1 && HSL.s < 0.62 && HSL.l > 0.31) c.setHSL(HSL.h, HSL.s, 0.23 + (HSL.l - 0.31) * 0.2, SRGBColorSpace);
  return c;
}
function tinteDi(S, info, R) {
  const di = m => S.pezzi.find(p => p.mat === m)?.colore, chiaro = new Color(1, 1, 1), religioso = info.ruolo === 'monaco' || info.ruolo === 'chierico';
  const T = Array.from({ length: 10 }, () => chiaro.clone());
  const ceto = info.ceto, base = m => di(m) || new Color(...R.scegli(LANE));
  // nel 1300 i colori sono già quelli scelti per l'epoca: solo qualche differenza fra uno e l'altro
  const nuova = (m, tavole) => NEL_1300 || religioso || R.vero(0.3) ? tinta(base(m), R, religioso ? 0.35 : 1) : tinta(R.scegli(R.scegli(tavole)), R);
  const vesti = ceto === 'nobile' ? [GRANA, BUONE, BUONE] : ceto === 'mercante' ? [BUONE, BUONE, BUONE, LANE] : [LANE, LANE, POVERE, POVERE, BUONE];
  T[VESTE] = nuova('veste', vesti);
  if (ceto === 'popolo' && !religioso) { T[VESTE].getHSL(HSL); T[VESTE].setHSL(HSL.h, HSL.s * 0.78, HSL.l); }
  T[CALZE] = nuova('calze', ceto === 'popolo' ? [LANE, POVERE] : [BUONE, LANE]);
  T[SCARPE] = tinta(base('scarpe'), R); T[CUOIO] = tinta(base('cuoio'), R);
  T[CAPO] = religioso ? tinta(base('cappuccio'), R, 0.3) : nuova('cappuccio', vesti);
  T[MANTELLO] = nuova('mantello', ceto === 'nobile' ? [GRANA, BUONE] : ceto === 'mercante' ? [BUONE, LANE] : [LANE, POVERE]);
  T[GREMBIULE] = R.vero(0.55) ? tinta(R.scegli(LINI), R, 0.8).multiplyScalar(0.72) : tinta(base('grembiule'), R);
  T[LINO] = tinta(R.scegli(LINI), R, 0.4).multiplyScalar(ceto === 'popolo' ? R.tra(0.72, 0.95) : 1);
  if (['popolana', 'contadina', 'fantesca'].includes(info.ruolo) && R.vero(0.3)) T[LINO] = tinta(R.scegli([...LANE, ...POVERE]), R);
  for (const k of [VESTE, CALZE, MANTELLO, GREMBIULE]) nonPelle(T[k]);
  T[PAGLIA] = tinta(lin([204, 172, 108]), R, 0.6);
  return T;
}

/* ============================================================ i materiali */
const RUMORE = /* glsl */`
float hP(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float rP(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hP(i), hP(i + vec3(1,0,0)), f.x), mix(hP(i + vec3(0,1,0)), hP(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hP(i + vec3(0,0,1)), hP(i + vec3(1,0,1)), f.x), mix(hP(i + vec3(0,1,1)), hP(i + vec3(1,1,1)), f.x), f.y), f.z); }
/** Il rilievo di un'altezza h (metri), come la mappa dei rilievi di three. */
vec3 rilievo(vec3 pos, vec3 n, float h, float verso){
  vec3 dx = dFdx(pos), dy = dFdy(pos), r1 = cross(dy, n), r2 = cross(n, dx); float det = dot(dx, r1) * verso;
  vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(det) * n - g); }
`;
/** Una persona, un materiale: cambiano solo gli uniform, il programma è lo stesso per tutti. */
function conUniform(mat, chiave, uniformi, vertice, corpo) {
  mat.userData.u = uniformi;
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniformi);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${vertice.testa}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${vertice.corpo}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${corpo.testa}\n${RUMORE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${corpo.colore}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${corpo.ruvido || ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${corpo.rilievo || ''}`);
  };
  mat.customProgramCacheKey = () => chiave;
  return mat;
}

function materialeStoffa(S, T, ricca, opz) {
  const m = new MeshStandardMaterial({ roughness: 0.92, metalness: 0, side: DoubleSide }); m.name = 'stoffa';
  if (ricca) m.defines = { ...m.defines, DA_VICINO: 1 };
  return conUniform(m, 'stoffa' + ricca, {
    uTinte: { value: T }, uSeme: { value: opz.seme }, uUsura: { value: opz.usura }, uOrlo: { value: S.orlo }, uBordo: { value: opz.bordo }, uBordoSi: { value: opz.conBordo ? 1 : 0 }, uManica: { value: 6.5 * S.U }, uGrembiule: { value: new Vector3(...(S.grembiule || [0, 0, 0])) }
  }, {
    testa: 'attribute vec3 colore; attribute vec2 tipo; varying vec3 vCol; varying vec3 vP; varying vec2 vTipo;', corpo: 'vCol = colore; vP = position; vTipo = tipo;'
  }, {
    testa: 'uniform vec3 uTinte[10]; uniform float uSeme, uUsura, uOrlo, uBordoSi, uManica; uniform vec3 uBordo, uGrembiule; varying vec3 vCol; varying vec3 vP; varying vec2 vTipo; float gH;',
    colore: /* glsl */`
      int tp = int(vTipo.x + .5); vec3 q = vP + uSeme; float gr = 0.;
      if (tp == 0 && uGrembiule.x > 0. && vP.z > .03) {
        float largo = uGrembiule.x * mix(.72, 1., smoothstep(uGrembiule.z, uGrembiule.z - .22, vP.y)), e = .004 * sin(vP.y * 31. + uSeme);
        gr = min(min(largo + e - abs(vP.x), vP.y - uGrembiule.y + .006 * sin(vP.x * 28. + uSeme)), uGrembiule.z - vP.y); if (gr > 0.) tp = 6;
      } float lontano = length(vViewPosition);
      vec3 tinta = tp == 8 ? vCol : uTinte[tp];
      float bordo = uBordoSi * vTipo.y * step(vP.y, uOrlo + .055 + .004 * sin(vP.x * 40.)) * step(uOrlo + .012, vP.y);
      tinta = mix(tinta, uBordo, tp == 0 || tp == 5 ? bordo : 0.);
      // la tintura non prende uguale dappertutto; dove si consuma schiarisce, in basso si sporca
      float m = rP(q * 7.) * .6 + rP(q * 23.) * .4; tinta *= .84 + .32 * m;
      float terra = smoothstep(.42, .0, vP.y + .16 * (rP(q * 13.) - .5)) * uUsura; if (tp != 8) tinta = mix(tinta, vec3(.115, .085, .055), terra * .62);
      tinta = mix(tinta, vec3(dot(tinta, vec3(.33))) * 1.25, uUsura * .3 * smoothstep(.5, .9, m));
      if (gr != 0.) tinta *= 1. - .45 * smoothstep(.012, .0, -gr) * step(gr, 0.) - .18 * smoothstep(.0035, .0, abs(gr - .012));   // l'ombra sotto l'orlo, e la cucitura
      gH = 0.;
      #ifdef DA_VICINO
      if (lontano < 14.) {
        float k = smoothstep(14., 6., lontano), fw = length(fwidth(vP)), fine = smoothstep(4.5, 1.2, lontano) * smoothstep(.0016, .0005, fw), filo = smoothstep(.0007, .0002, fw);
        float braccio = tp == 0 ? smoothstep(uManica - .02, uManica + .03, abs(vP.x)) : 0.;
        // pieghe: ad anelli sulle maniche, in lungo sul busto; poi il pelo della lana e la trama
        float pi = mix(rP(q * vec3(30., 8., 30.)) * .7 + rP(q * vec3(15., 26., 15.)) * .3, rP(q * vec3(38., 34., 14.)), braccio);
        float pelo = rP(q * vec3(420., 300., 420.)), trama = tp == 9 ? sin(atan(vP.x, vP.z - .04) * 90.) * sin(length(vP.xz - vec2(0., .04)) * 900. + vP.y * 700.) * .5 + .5 : (sin(vP.y * 2600.) * sin((vP.x + vP.z) * 2600.)) * .5 + .5;
        float forte = tp == 2 || tp == 3 || tp == 8 ? .15 : tp == 7 ? .55 : 1.;
        gH = (pi * .0075 * forte * k + pelo * .0006 * fine * forte + trama * (tp == 9 ? .0011 * fine : .00022 * filo));
        tinta *= 1. + ((pi - .5) * .3 * k * forte + (pelo - .5) * .3 * fine + (trama - .5) * (tp == 9 ? .5 * fine : .1 * filo));
      }
      #endif
      diffuseColor.rgb *= tinta;`,
    ruvido: 'if (tp == 2 || tp == 3) roughnessFactor = .62;',
    rilievo: `#ifdef DA_VICINO
      if (lontano < 14.) normal = rilievo(-vViewPosition, normal, gH, faceDirection);
      #endif`
  });
}

function materialePelle(S, base, ricca, o) {
  const m = new MeshStandardMaterial({ map: base.map, color: new Color(...o.pelle), roughness: 0.62, metalness: 0, side: base.side }); m.name = 'pelle';
  if (ricca) m.defines = { ...m.defines, DA_VICINO: 1 };
  const { U, yo, zo, segni: G } = S;
  return conUniform(m, 'pelle' + ricca, {
    uVolto: { value: [U, yo, zo, G.bB] }, uCapelli: { value: new Color(...o.capelli) }, uBarbaCol: { value: new Color(...o.colBarba) }, uTratti: { value: [o.barba.quanta, o.eta, o.rossore, o.seme] },
    uCapo: { value: [o.tonsura ? 0.12 : 1, G.bN, G.bM, o.soggolo ? 1 : 0] }, uVeste: { value: o.veste }, uLino: { value: o.lino },
    uScollo: { value: [S.scollo + 0.006, 2.1 * U, S.collo.z, o.camicia ? 1 : 0] }, uGomito: { value: S.gomito }, uMano: { value: S.mano }, uPolso: { value: S.polso - 0.015 }, uSporco: { value: o.sporco }, uUsura: { value: o.usura }, uDonna: { value: S.donna ? 1 : 0 }, uCiglia: { value: o.ciglia }
  }, { testa: 'varying vec3 vP;', corpo: 'vP = position;' }, {
    testa: 'uniform vec4 uVolto, uTratti, uCapo, uScollo; uniform vec4 uCiglia; uniform vec3 uCapelli, uBarbaCol, uVeste, uLino, uGomito, uMano; uniform float uPolso, uSporco, uUsura, uDonna; varying vec3 vP; float gH; float gStoffa;\nfloat g2(float x, float s){ return exp(-x * x / (s * s)); }',
    colore: /* glsl */`
      vec3 t = vec3(abs(vP.x), vP.y - uVolto.y, vP.z - uVolto.z) / uVolto.x; float a = t.x, b = t.y, c = t.z, bB = uVolto.w, bN = uCapo.y, bM = uCapo.z;
      float lontano = length(vViewPosition), sm = uTratti.w, eta = uTratti.y; vec3 q = vP + sm; gH = 0.; gStoffa = 0.;
      float avanti = smoothstep(-2.6, -1., c) * step(-4.6, b);
      // il sangue sotto la pelle: guance, naso, orecchie, nocche
      float rosso = avanti * (g2(a - 1.35, .7) * g2(b + 1.1, .55) + .8 * g2(a, .5) * g2(b - bN, .4)) + .7 * smoothstep(2.4, 2.8, a) * g2(b + .4, 1.2);
      diffuseColor.rgb *= mix(vec3(1.), vec3(1.1, .8, .76), clamp(rosso * uTratti.z, 0., 1.));
      diffuseColor.rgb *= .93 + .14 * rP(q * 45.);
      // gli anni: fronte, zampe di gallina, pieghe ai lati della bocca, borse sotto gli occhi
      float zigzag = .1 * sin(a * 3. + sm) + .05 * sin(a * 7.);
      float rughe = (g2(fract((b - 1.05 + zigzag) * 2.1) - .5, .13) * smoothstep(.75, 1.1, b) * smoothstep(2.35, 1.9, b) * smoothstep(1.9, 1.2, a)
        + g2(a - (.62 + (bN - b) * .55), .07) * smoothstep(bB - .25, bB + .1, b) * smoothstep(bN + .35, bN - .1, b) * 1.3
        + g2(fract((b - .02 + (a - 1.7) * .35 * sign(b)) * 4.) - .5, .15) * g2(a - 2.0, .28) * g2(b, .42)
        + g2(b + .47 + .1 * (a - 1.) * (a - 1.), .06) * g2(a - .95, .45)
        + g2(a - .17, .06) * g2(b - .55, .22)) * avanti * eta;
      diffuseColor.rgb *= 1. - .3 * rughe; gH -= rughe * .0011;
      diffuseColor.rgb *= 1. - .1 * eta * avanti * smoothstep(.72, .86, rP(q * 160.) * rP(q * 38. + 4.) * 1.7);
      // le labbra
      float lab = avanti * (1. - smoothstep(.8, 1.2, length(vec2(a / .92, (b - bB) / .3)))); diffuseColor.rgb *= mix(vec3(1.), vec3(1.05, .82, .8), lab * .5 * (1. - eta * .6));
      // le sopracciglia: un arco di peli
      float sa = (a - .32) / 1.5, sy = b - (.56 + uCiglia.x + sin(clamp(sa, 0., 1.) * 2.4) * (.13 + uCiglia.y) - .03 * sa), sg = .17 * uCiglia.z * (1. - .55 * smoothstep(.35, 1., sa));
      float cg = smoothstep(sg, sg * .35, abs(sy)) * smoothstep(-.06, .12, sa) * smoothstep(1.06, .8, sa) * avanti;
      diffuseColor.rgb = mix(diffuseColor.rgb, uBarbaCol * .6, cg * (.72 + .28 * rP(q * vec3(500., 1100., 200.))) * uCiglia.w);
      // i capelli rasi o sotto la stoffa: senza, chi porta il cappuccio sembrava calvo
      float hb = mix((uDonna > .5 ? 1.7 : 1.9) + .2 * a * smoothstep(1.4, .4, a), .75, smoothstep(1.75, 2.35, a) * smoothstep(-1.1, -1.8, c)); hb = mix(hb, -2.3, smoothstep(-3., -3.7, c));
      float peli = rP(q * (uDonna > .5 ? vec3(120., 760., 300.) : vec3(700., 160., 420.))), ciuffo = uDonna > .5 ? .5 : rP(q * vec3(90., 40., 90.));
      float testa = smoothstep(-.14, .14, b - hb + (ciuffo - .5) * .35) * step(-3.4, b) * uCapo.x * (1. - smoothstep(2.5, 2.7, a) * step(b, .8));
      diffuseColor.rgb = mix(diffuseColor.rgb, uCapelli * (.55 + .9 * peli), testa * .96);
      // la barba: stessa forma di dovelaBarba() in aspetto.js
      float alto = a < .85 ? bB + .68 : mix(bB + .55, -.3, smoothstep(.95, 2.5, a));
      float barba = (1. - smoothstep(alto - .16, alto + .1, b + (ciuffo - .5) * .25)) * smoothstep(-4.3, -3.7, b) * smoothstep(-3.1, -2.5, c) * smoothstep(.85, 1.25, length(vec2(a / .98, (b - bB + .02) / .3)));
      float pelo2 = rP(q * vec3(520., 190., 520.)); barba *= uTratti.x;
      float copre = clamp(barba * (uTratti.x > .75 ? 1.15 : .5 + .5 * pelo2), 0., .97);
      diffuseColor.rgb = mix(diffuseColor.rgb, uBarbaCol * (.5 + pelo2), copre);
      gH += (testa * peli + (uTratti.x > .75 ? barba : 0.) * pelo2) * .0014;
      // le mani di chi lavora
      if (vP.y < uVolto.y - 6. * uVolto.x) diffuseColor.rgb *= 1. - uSporco * (.18 + .3 * rP(q * 70.));
      // la bocca aperta è scura
      diffuseColor.rgb *= 1. - .85 * smoothstep(-.62, -.9, c - .28) * step(a, .95) * g2(b - bB, .6) * step(-2.2, c) * smoothstep(.0, .25, .95 - a);
      // il bordo della veste al collo e ai polsi, dipinto qui: quello dei triangoli era a denti
      vec3 pa = vec3(abs(vP.x), vP.yz), ab = uMano - uGomito; float lungo = dot(pa - uGomito, ab) / dot(ab, ab);
      float d = max(uScollo.x - vP.y + .012 * smoothstep(0., .06, vP.z - uScollo.z), (length(vec2(vP.x, vP.z - uScollo.z)) - uScollo.y) * .75);
      if (b > bM - .3) d = -1.;
      if (abs(vP.x) > uGomito.x * .85) d = -1.;
      float manica = vP.y < uVolto.y - 5. * uVolto.x && abs(vP.x) > uGomito.x * .9 ? (uPolso - lungo) * length(ab) : -1.;
      float dm = max(d, manica), aa = max(.0006, fwidth(dm)), panno = smoothstep(-aa, aa, dm), orlo = smoothstep(-aa, aa, max(d + .011, manica + .008)) * uScollo.w;
      if (uCapo.w > .5 && b > -8.5 && abs(vP.x) < uGomito.x * .8) { float sg = smoothstep(.02, .1, (bM + .55 + .33 * a * a * step(a, 1.6) + max(0., a - 1.6) * 1.35) - b) * smoothstep(-5., -4., c + 0.); orlo = max(orlo, sg); }
      vec3 st = mix(uLino, uVeste, panno); float ms = rP(q * 7.) * .6 + rP(q * 23.) * .4; st *= .84 + .32 * ms; st = mix(st, vec3(dot(st, vec3(.33))) * 1.25, uUsura * .3 * smoothstep(.5, .9, ms));
      gStoffa = max(panno, orlo); diffuseColor.rgb = mix(diffuseColor.rgb, st, gStoffa);
      gH += gStoffa * (rP(q * vec3(26., 60., 26.)) * .004 + .0015);
    `,
    ruvido: 'roughnessFactor = mix(roughnessFactor + .1 * eta, .92, max(gStoffa, max(testa, barba)));',
    rilievo: `#ifdef DA_VICINO
      if (lontano < 9.) normal = rilievo(-vViewPosition, normal, (gH + rP(q * 900.) * .00012 * (1. - gStoffa)) * smoothstep(9., 4., lontano), faceDirection);
      #endif`
  });
}

/** Gli occhi: la foto ha l'iride bruno-rossa; qui ognuno ha la sua, e il bianco non è bianco. */
function materialeOcchi(base, iride) {
  const m = new MeshStandardMaterial({ map: base.map, roughness: 0.22, metalness: 0, side: base.side, alphaTest: base.alphaTest }); m.name = 'occhi';
  return conUniform(m, 'occhi', { uIride: { value: new Color(...iride) } }, { testa: '', corpo: '' }, {
    testa: 'uniform vec3 uIride;',
    colore: `float lu = dot(diffuseColor.rgb, vec3(.33)), sat = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)) - min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b));
      float ir = smoothstep(.42, .2, lu); diffuseColor.rgb = mix(diffuseColor.rgb * vec3(.84, .8, .76), uIride * (.9 + 5. * lu) * smoothstep(.006, .03, lu), ir);`
  });
}

function materialePeli(base, colore, soglia, nome, chierica) {
  const m = new MeshStandardMaterial({ map: base.map, color: 0xffffff, roughness: 0.7, metalness: 0, side: DoubleSide, alphaTest: soglia }); m.name = nome;
  // della foto si tiene solo il chiaroscuro delle ciocche: il colore è della persona
  return conUniform(m, 'peli', { uPelo: { value: new Color(...colore) }, uChierica: { value: chierica || [0, 0, 0, 0] } }, { testa: 'varying vec3 vP;', corpo: 'vP = position;' }, {
    testa: 'uniform vec3 uPelo; uniform vec4 uChierica; varying vec3 vP;', colore: 'if (uChierica.w > 0. && dot(normalize(vP - uChierica.xyz), vec3(0., .945, -.327)) > uChierica.w + .025 * sin(atan(vP.x, vP.z) * 17.)) discard; float lp = dot(diffuseColor.rgb, vec3(.33)); diffuseColor.rgb = uPelo * (.45 + 3.4 * lp);'
  });
}

/* ============================================================ la persona */
const pesato = (R, l) => { let s = 0; for (const [, p] of l) s += p; let r = R() * s; for (const [n, p] of l) if ((r -= p) < 0) return n; return l[0][0]; };

/**
 * Una persona dal corpo di una figura di Blender e da un caso con seme.
 * @returns {{ radice, maglie, volto, foggia, statura, dettagli }} o null se la figura non è di quelle che si sanno vestire
 */
export function creaPersona(v, R, varianti, ricca = true) {
  const S = studia(v);
  if (S.vuoto) return null;
  const { info } = v, adulto = info.eta > 0.45;
  const eta = Math.max(0.12, Math.min(1, info.eta + (adulto ? R.tra(-0.07, 0.09) : 0)));
  const anni = liscio(0.62, 0.97, eta);
  let foggia = FOGGE[info.ruolo] ? pesato(R, FOGGE[info.ruolo]) : 'capelli';
  // i capelli: i suoi, o quelli di una figura dello stesso sesso
  let testa = S.capelli ? S : null;
  if (!testa && ['capelli', 'calato', 'berretto', 'paglia'].includes(foggia) && !S.donna) {
    const altri = varianti.filter(w => w.info.sesso === info.sesso && !w.info.accessori?.includes('tonsura')).map(studia).filter(q => q.capelli && !/long/.test(q.capelli.material.name));      // i capelli lunghi restano a chi li ha di suo
    testa = altri.length ? R.scegli(altri) : null;
    if (!testa) foggia = 'cuffia';
  }
  if (foggia === 'berretto' && /long/.test(testa?.capelli.material.name)) foggia = 'capelli';       // il ciuffo, sotto il berretto, scende sugli occhi
  if (['cappuccio', 'cuffia', 'velo', 'soggolo'].includes(foggia)) testa = null;
  if (S.donna && foggia === 'paglia') testa = null;
  if (foggia === 'capelli' && info.accessori?.includes('ghirlanda')) foggia = 'ghirlanda';
  const tonsura = Boolean(info.accessori?.includes('tonsura'));

  const grigio = R() < liscio(0.6, 0.92, eta) * 1.1, capelli = (grigio ? R.scegli(GRIGI.slice(eta > 0.88 ? 1 : 0)) : R.scegli(eta < 0.3 ? CAPELLI.slice(1) : CAPELLI)).map(c => c * R.tra(0.85, 1.15));
  const religioso = info.ruolo === 'monaco' || info.ruolo === 'chierico', uomo = !S.donna && eta > 0.42;
  // quasi tutti rasati, ma non ogni giorno; barbe piene poche, più fra i vecchi (ipotesi)
  const piena = uomo && !religioso && R() < (info.ruolo === 'vecchio' ? 0.5 : ['contadino', 'popolano', 'artigiano'].includes(info.ruolo) ? 0.16 : 0.08);
  const barba = !uomo ? { quanta: 0, lunga: 0 } : piena ? { quanta: 1, lunga: R.tra(0.4, info.ruolo === 'vecchio' ? 1.5 : 1) } : { quanta: R.vero(0.25) ? 0.08 : R.tra(0.15, 0.55), lunga: 0 };
  // nella qualità leggera i visi sono tre per ogni modello, e fermi: uno per persona riempirebbe la memoria dei telefoni
  const quale = PROFILO.leggera && !barba.lunga ? R.intero(0, 2) : null;
  let viso = quale === null ? null : S.forme.get(quale);
  if (!viso) { const t = tratti(R, S, eta); viso = { t, ...faccia(S, t, barba) }; if (PROFILO.leggera) viso.volto = null; if (quale !== null) S.forme.set(quale, viso); }
  const { t, geo, volto } = viso;
  const T = tinteDi(S, info, R), lavora = ['artigiano', 'popolano', 'contadino', 'contadina', 'fantesca', 'popolana'].includes(info.ruolo), ricco = info.ceto === 'nobile' || (info.ceto === 'mercante' && R.vero(0.35));
  const seme = R.tra(0, 40), pelle = R.scegli(PELLI).map(c => c * R.tra(0.94, 1.03) * (lavora ? 0.93 : 1.02));

  const radice = clonaScheletro(S.ossatura), ossa = {}; radice.traverse(o => { if (o.isBone) ossa[o.name] = o; });
  const scheletro = new Skeleton(S.nomi.map(n => ossa[n]), S.inverse), maglie = [], dettagli = [];
  const metti = (g, m, ombra = true) => {
    const o = new SkinnedMesh(g, m); o.name = m.name;
    radice.add(o); o.updateMatrixWorld(true); o.bind(scheletro, S.pelle.bindMatrix);
    o.boundingSphere = new Sphere(new Vector3(0, 0.85, 0), 1.35);       // basta per ogni posa: calcolarla costerebbe tutti i vertici
    o.castShadow = ombra; o.receiveShadow = true;
    if (ombra) maglie.push(o); else dettagli.push(o);
    return o;
  };
  const chioma = testa ? capelliDa(S, testa) : null;
  const usura = lavora ? R.tra(0.45, 1) : ricco ? R.tra(0.05, 0.3) : R.tra(0.2, 0.6);
  const gStoffa = stoffa(S, foggia, ['berretto', 'paglia', 'ghirlanda'].includes(foggia) ? chioma : null);
  metti(gStoffa, materialeStoffa(S, T, ricca, { seme, usura, conBordo: ricco && !religioso, bordo: tinta(R.scegli([...GRANA, ...BUONE, lin([196, 160, 84])]), R) }));
  metti(geo, materialePelle(S, S.pelle.material, ricca, {
    pelle, capelli, colBarba: capelli.map(c => c * 0.9), barba, tonsura, usura, eta: anni, rossore: R.tra(0.25, lavora ? 1 : 0.7), seme, soggolo: foggia === 'soggolo', ciglia: [t.cigliaDentro * 0.03, R.tra(-0.07, 0.08), S.donna ? R.tra(0.6, 0.95) : R.tra(0.85, 1.45), S.donna ? 0.75 : 0.92], veste: T[VESTE], lino: T[LINO],
    camicia: R.vero(0.6), sporco: lavora ? R.tra(0.2, 0.9) : 0.05
  }));
  if (testa) metti(chioma, materialePeli(testa.capelli.material, capelli, 0.42, 'capelli', tonsura ? [S.C.x, S.C.y, S.C.z, 0.8] : null));
  // gli occhi si spengono da lontano (mondo/portamento.js)
  metti(S.occhi.geometry, materialeOcchi(S.occhi.material, R.scegli(IRIDI)), false);

  // statura e corporatura
  const statura = adulto ? R.tra(0.955, 1.05) : R.tra(0.94, 1.06), largo = statura * (1 + (R() + R() - 1) * 0.1);
  radice.scale.set(largo, statura, largo);
  return { radice, maglie, volto, foggia, statura, dettagli, ossa, eta };
}
