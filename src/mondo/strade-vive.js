import { AnimationMixer, BufferGeometry, DoubleSide, Float32BufferAttribute, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as clonaScheletro } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { materialeColori, partiDi } from './attrezzi.js';
import { tipoDi } from './case-blender.js';
import { PIAZZA, STRADA } from './griglia.js';
import { quota } from './terreno.js';
import { rng } from './rumore.js';
import { vieVicine } from './uso-strade.js';

/* =====================================================================
   LE STRADE VISSUTE (23 dicembre 2026)

   Che cosa sta per strada, secondo il carattere della via (uso-strade.js):
   - vie bottegaie e piazze: botti, casse, sacchi, carretti; il carro con
     l'asino legato dove la via è larga;
   - vie abitate: panche, ceste, qualche botte, i panni su una pertica
     sotto le finestre;
   - vicoli: i panni su una corda da una casa all'altra, cani, maiali;
   - borghi: cataste di legna, paglia, galline.
   Le cose stanno contro il muro fra una casa e l'altra, dove non ci sono
   né la porta né l'arco della bottega, e fermano chi cammina. Carri,
   casse e sacchi ci sono solo nei giorni di lavoro.

   Oggetti di strumenti/arredo/arredo.py, animali di strumenti/animali.
   Livello: ipotesi, tutto (strumenti/kit/FONTI.md, § 10).
   ===================================================================== */

const H0 = 4.3, HP = 3.4, SPORTO = 0.9;                 // il piano terra, i piani, lo sporto delle case di legno (strumenti/case/case.py)
// mezzo ingombro a terra: lungo la facciata, e in fuori
const INGOMBRO = { botte: [0.4, 0.4], cassa: [0.5, 0.35], sacchi: [0.65, 0.35], ceste: [0.35, 0.35], catasta: [0.85, 0.5], panca: [0.8, 0.2], carretto: [1.1, 0.4], carro: [1.85, 0.8], paglia: [0.8, 0.7], tino: [0.6, 0.6] };
const LAVORO = new Set(['cassa', 'sacchi', 'carretto', 'carro']);
// che cosa si trova in ogni tipo di via: [cosa, quanto spesso]
const COSE = {
  bottegaia: [['botte', 0.14], ['cassa', 0.1], ['sacchi', 0.09], ['ceste', 0.06], ['carretto', 0.1], ['carro', 0.05], ['tino', 0.03]],
  piazza: [['botte', 0.12], ['cassa', 0.08], ['sacchi', 0.08], ['ceste', 0.08], ['carretto', 0.08], ['carro', 0.12]],
  abitata: [['panca', 0.13], ['ceste', 0.09], ['botte', 0.08], ['catasta', 0.05], ['tino', 0.03], ['carretto', 0.03]],
  vicolo: [['ceste', 0.09], ['botte', 0.06]],
  borgo: [['catasta', 0.14], ['paglia', 0.1], ['botte', 0.08], ['panca', 0.07], ['carretto', 0.08], ['tino', 0.04], ['carro', 0.03]]
};

/**
 * Dove sta che cosa. Pura: la usano la città e la verifica. I banchi dei
 * mestieri devono essere già segnati nella griglia (grigliaDeiMestieri).
 * Rende { oggetti: [{ nome, x, z, y, dir, scala, a, b, lavoro }], animali: [{ tipo, x, z, dir, legato, lavoro }] }
 */
export function stradeVive({ lotti, borghi = [], strade, griglia }) {
  const oggetti = [], animali = [], via = vieVicine(strade);
  const aperta = (x, z) => { const v = griglia.get(x, z); return v === STRADA || v === PIAZZA; };
  // libero: tutto il rettangolo davanti al muro è strada, e resta un passaggio di m metri
  const libero = (x, z, tx, tz, a, b, passaggio) => {
    for (let u = -a; u <= a + 0.01; u += Math.max(0.3, a / 2)) for (let v = -b + 0.35; v <= b + passaggio; v += 0.45) if (!aperta(x + tx * u + tz * v, z + tz * u - tx * v)) return false;
    return true;
  };
  const legno = [];                                       // le facciate con lo sporto, per i panni nei vicoli
  for (const L of [...lotti, ...borghi]) {
    if (L.retro) continue;
    const R = rng(L.seme * 17 + 5), tx = L.nz, tz = -L.nx, ox = -L.nx, oz = -L.nz;
    const fx = L.px + tx * L.W / 2, fz = L.pz + tz * L.W / 2;
    const casa = L.tipo === 'casa', sporge = casa && tipoDi(L).nome.endsWith('legno');
    if (sporge) legno.push([fx + ox * SPORTO, fz + oz * SPORTO]);
    const v = via(fx + ox * 1.5, fz + oz * 1.5); if (!v) continue;
    const { car } = v, largo = v.s.larghezza || 4.2, lungo = Math.atan2(-tz, tx), fuori = Math.atan2(ox, oz);
    const yBase = quota(L.px + tx * L.W / 2 + L.nx * L.D / 2, L.pz + tz * L.W / 2 + L.nz * L.D / 2);

    // a terra, contro il muro all'inizio della facciata
    let r = R(), nome = null;
    for (const [n, p] of COSE[car.tipo]) { if (r < p) { nome = n; break; } r -= p; }
    if (nome === 'carro' && largo < 5.5 && car.tipo !== 'piazza') nome = 'carretto';
    if (nome === 'carretto' && largo < 4 && car.tipo !== 'piazza') nome = 'ceste';
    if (nome) {
      const [a, b] = INGOMBRO[nome], u = Math.max(0.55, a * 0.6), d = b + (nome === 'carro' ? 0.5 : 0.08);
      const x = L.px + tx * u + ox * d, z = L.pz + tz * u + oz * d;
      if (libero(x, z, tx, tz, a, b, car.tipo === 'vicolo' ? 1.0 : 1.6)) {
        const parallelo = nome === 'carretto' || nome === 'carro' ? Math.PI / 2 : 0;
        const o = { nome, x, z, y: quota(x, z), dir: lungo + parallelo + (parallelo ? R.tra(-0.05, 0.05) : R.tra(-0.12, 0.12)), scala: nome === 'botte' ? R.tra(0.85, 1.1) : 1, tx, tz, a, b, lavoro: LAVORO.has(nome) };
        oggetti.push(o);
        // l'asino legato accanto al carro
        if (nome === 'carro') { const s = a + 1.5, ax = x + tx * s, az = z + tz * s; if (libero(ax, az, tx, tz, 1.0, 0.5, 0.8)) animali.push({ tipo: R.vero(0.6) ? 'asino' : 'mulo', x: ax, z: az, dir: Math.atan2(tx, tz), legato: true, lavoro: true }); }
      }
    }

    // i panni su una pertica, sotto le finestre del primo piano
    if (casa && L.W > 4.4 && largo > 3 && R.vero(car.panni * 0.45)) {
      const d = (sporge ? SPORTO : 0) + 0.02, q = R.tra(0.35, 0.65) * L.W, piano = R.vero(0.75) ? 0 : 1;
      oggetti.push({ nome: 'pertica-' + R.intero(0, 3), x: L.px + tx * q + ox * d, z: L.pz + tz * q + oz * d, y: yBase + H0 + piano * HP + 0.72, dir: fuori, scala: 1, appeso: true });
    }

    // gli animali che girano: ognuno resta attorno al suo posto
    const p = { borgo: [['gallina', 0.13, 4], ['cane', 0.03, 1], ['maiale', 0.03, 2]], vicolo: [['cane', 0.03, 1], ['maiale', 0.03, 1], ['gallina', 0.03, 2]], piazza: [['piccione', 0.3, 7], ['cane', 0.04, 1]], abitata: [['gallina', 0.03, 3], ['cane', 0.02, 1], ['piccione', 0.03, 4]], bottegaia: [['cane', 0.03, 1], ['piccione', 0.04, 4]] }[car.tipo];
    for (const [tipo, quanto, n] of p) if (R.vero(quanto)) {
      const cx = fx + ox * R.tra(1, Math.min(3, largo * 0.6)), cz = fz + oz * R.tra(1, Math.min(3, largo * 0.6));
      for (let k = 0; k < n; k++) { const x = cx + R.tra(-1, 1) * (n > 1 ? 1.4 : 0), z = cz + R.tra(-1, 1) * (n > 1 ? 1.4 : 0); if (aperta(x, z)) animali.push({ tipo, x, z, dir: R.tra(0, 6.28) }); }
    }
  }

  // nei vicoli i panni su una corda, da una casa all'altra: non dove gli sporti di legno chiudono il cielo
  for (const s of strade) {
    if (s.area || !s.punti || (s.larghezza || 4.2) > 2.7 || s.porta || s.fuori || s.fuoriVecchia) continue;
    const R = rng(Math.round(Math.abs(s.punti[0][0] * 7 + s.punti[0][1] * 13)) + 9);
    for (let k = 0; k + 1 < s.punti.length; k++) {
      const [ax, az] = s.punti[k], [bx, bz] = s.punti[k + 1], l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l;
      for (let d = R.tra(3, 9); d < l - 2; d += R.tra(6, 15)) {
        const x = ax + ux * d, z = az + uz * d;
        // una casa da ogni parte a cui legare la corda
        const muro = lato => [1.3, 1.8, 2.3].find(m => !aperta(x - uz * m * lato, z + ux * m * lato));
        const m1 = muro(1), m2 = muro(-1);
        if (!m1 || !m2 || legno.some(([p, q]) => Math.hypot(p - x, q - z) < 4.5)) continue;
        oggetti.push({ nome: 'corda-' + R.intero(0, 3), x, z, y: quota(x, z) + R.tra(5, 6.4), dir: Math.atan2(-ux, -uz), scala: 1, larga: (m1 + m2 + 0.4) / 3, appeso: true });
      }
    }
  }
  return { oggetti, animali };
}

/** Gli oggetti a terra fermano chi cammina; quelli dei giorni di lavoro si tolgono nei giorni di festa. */
export function segnaStradeVive(griglia, vive, festa) {
  if (vive.vecchie) for (let q = vive.vecchie.length - 2; q >= 0; q -= 2) griglia.c[vive.vecchie[q]] = vive.vecchie[q + 1];
  const vecchie = vive.vecchie = [];
  let n = 0;
  for (const o of vive.oggetti) {
    if (o.appeso || (festa && o.lavoro)) continue;
    griglia.rettangolo(o.x, o.z, o.tx, o.tz, o.a, o.b, (i, j) => { const k = j * griglia.n + i, v = griglia.c[k]; if (v === STRADA || v === PIAZZA) { vecchie.push(k, v); griglia.c[k] = 8; } });
    n++;
  }
  return n;
}

/* --------------------------------------------------- i panni stesi */
// lino e lana al naturale, più qualche panno tinto [ipotesi]
const PANNI = [[0.78, 0.75, 0.68], [0.74, 0.7, 0.6], [0.8, 0.78, 0.74], [0.62, 0.54, 0.42], [0.42, 0.34, 0.27], [0.46, 0.22, 0.18], [0.28, 0.35, 0.46], [0.42, 0.44, 0.28]];

/** Una fila di panni lunga «lunga» metri, appesa a una corda che cede di «cede»; con «pertica», l'asta e i due bracci dal muro. */
function filaDiPanni(R, lunga, cede, pertica) {
  const pos = [], col = [], z0 = pertica ? 0.5 : 0;
  const quad = (a, b, c, d, k) => { for (const p of [a, b, c, a, c, d]) { pos.push(...p); col.push(...k); } };
  const y = x => -cede * (1 - (2 * x / lunga) ** 2);
  const asta = (a, b, r, k) => {               // un'asta a sezione quadrata fra due punti
    const v = b.map((q, i) => q - a[i]), l = Math.hypot(...v), t = Math.abs(v[1]) > l * 0.9 ? [1, 0, 0] : [0, 1, 0];
    const u = [v[1] * t[2] - v[2] * t[1], v[2] * t[0] - v[0] * t[2], v[0] * t[1] - v[1] * t[0]].map((q, _, w) => q / Math.hypot(...w) * r);
    const w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]].map(q => q / l);
    const c = p => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([m, n]) => p.map((q, i) => q + u[i] * m + w[i] * n)), A = c(a), B = c(b);
    for (let i = 0; i < 4; i++) quad(A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i], k);
  };
  const LEGNO = [0.2, 0.14, 0.09], CORDA = [0.45, 0.38, 0.26];
  if (pertica) {
    asta([-lunga / 2 - 0.1, 0, z0], [lunga / 2 + 0.1, 0, z0], 0.02, LEGNO);
    for (const x of [-lunga / 2 + 0.05, lunga / 2 - 0.05]) asta([x, -0.02, 0], [x, -0.02, z0 + 0.05], 0.022, LEGNO);
  } else for (let i = 0; i < 8; i++) { const a = -lunga / 2 + lunga * i / 8, b = a + lunga / 8; asta([a, y(a), 0], [b, y(b), 0], 0.008, CORDA); }
  for (let x = -lunga / 2 + (pertica ? 0.12 : 0.3); x < lunga / 2 - 0.35;) {
    const w = Math.min(R.tra(0.35, 0.8), lunga / 2 - 0.1 - x), h = R.tra(0.5, 1.15), c = R.scegli(PANNI), f = R.tra(0, 6), n = 7, m = 5;
    const P = (i, j) => {                      // le pieghe: nulle sulla corda, più larghe in basso
      const u = i / n, v = j / m, xx = x + w * (0.5 + (u - 0.5) * (1 - 0.1 * v));
      return [xx, y(xx) - h * v - 0.05 * v * Math.sin(u * 3.14), z0 + 0.012 + (0.02 + 0.055 * v) * Math.sin(u * 13 + f) + 0.03 * v * Math.sin(f)];
    };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const k = 0.86 + 0.2 * R(); quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), c.map(q => q * k)); }
    x += w + R.tra(0.04, 0.3);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/* --------------------------------------------------------- i modelli */
const DA_TERRA = Object.keys(INGOMBRO);
export async function caricaStradeVive() {
  const loader = new GLTFLoader(), colori = materialeColori(), out = {};
  await Promise.all(DA_TERRA.map(async n => { out[n] = await partiDi(`./vita/arredo/${n}.glb`, loader, colori); }));
  const stoffa = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, side: DoubleSide });
  for (let k = 0; k < 4; k++) {
    out['pertica-' + k] = [{ geo: filaDiPanni(rng(61 + k), 2.1, 0, true), mat: stoffa }];
    out['corda-' + k] = [{ geo: filaDiPanni(rng(71 + k), 3, 0.18, false), mat: stoffa }];
  }
  return out;
}

const SU = new Vector3(0, 1, 0), VICINO = 85, VICINO_ANIMALI = 40;
// da che parte guarda il modello: cavalli e asini verso +z, i piccoli (strumenti/animali/piccoli.py) verso −z
const GIRATO = { cane: Math.PI, gallina: Math.PI, piccione: Math.PI, maiale: Math.PI };
const RAGGIO = { cane: 3, gallina: 1.8, piccione: 1.4, maiale: 2.5 };

export class StradeVive {
  constructor(scene, vive, modelli, animali, { griglia, massimo = 24, festa = false }) {
    Object.assign(this, { scene, vive, animali, griglia, massimo, festa, visibile: true, ultimo: null, tAnimali: 0, vivi: new Map(), riposo: {}, R: rng(5) });
    const per = {};
    const m = new Matrix4(), q = new Quaternion(), p = new Vector3(), s = new Vector3();
    for (const o of vive.oggetti) {
      m.compose(p.set(o.x, o.y, o.z), q.setFromAxisAngle(SU, o.dir), s.set(o.scala * (o.larga || 1), o.scala, o.scala));
      (per[o.nome] ||= []).push({ x: o.x, z: o.z, lavoro: o.lavoro, m: m.clone() });
    }
    this.gruppi = Object.entries(per).filter(([n]) => modelli[n]).map(([nome, lista]) => ({ lista, mesh: modelli[nome].map(({ geo, mat }) => {
      const im = new InstancedMesh(geo, mat, lista.length);
      im.name = 'strade-vive:' + nome; im.count = 0; im.visible = false; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; scene.add(im);
      return im;
    }) }));
    console.info(`strade vissute: ${vive.oggetti.length} oggetti, ${vive.animali.length} animali`);
  }

  giornata(festa) { this.festa = festa; segnaStradeVive(this.griglia, this.vive, festa); this.ultimo = null; for (const a of [...this.vivi.keys()]) this.togli(a); }
  visibili(on) { this.visibile = on; this.ultimo = null; if (!on) { for (const g of this.gruppi) for (const im of g.mesh) im.visible = false; for (const a of [...this.vivi.keys()]) this.togli(a); } }

  /** Si disegna solo quello che sta vicino a chi guarda. */
  aggiorna(dt, cam) {
    if (!this.visibile) return;
    if (!this.ultimo || Math.hypot(cam.x - this.ultimo[0], cam.z - this.ultimo[1]) > 8) {
      this.ultimo = [cam.x, cam.z]; this.tAnimali = 0;
      for (const { lista, mesh } of this.gruppi) {
        const qui = lista.filter(o => !(this.festa && o.lavoro) && Math.hypot(o.x - cam.x, o.z - cam.z) < VICINO);
        for (const im of mesh) { qui.forEach((o, k) => im.setMatrixAt(k, o.m)); im.count = qui.length; im.visible = qui.length > 0; im.instanceMatrix.needsUpdate = true; }
      }
    }
    if (!this.animali) return;
    if ((this.tAnimali -= dt) <= 0) {
      this.tAnimali = 0.7;
      const qui = this.vive.animali.filter(a => this.animali[a.tipo] && !(this.festa && a.lavoro)).map(a => [Math.hypot(a.x - cam.x, a.z - cam.z), a]).filter(([d]) => d < VICINO_ANIMALI).sort((a, b) => a[0] - b[0]).slice(0, this.massimo).map(([, a]) => a);
      const tieni = new Set(qui);
      for (const a of [...this.vivi.keys()]) if (!tieni.has(a)) this.togli(a);
      for (const a of qui) if (!this.vivi.has(a)) this.metti(a);
    }
    for (const [a, v] of this.vivi) this.muovi(a, v, dt);
  }

  metti(a) {
    const mod = this.animali[a.tipo];
    let v = this.riposo[a.tipo]?.pop();
    if (!v) {
      const radice = clonaScheletro(mod.scene);
      // i piccoli non sono tutti uguali: manti più chiari e più scuri
      const manto = GIRATO[a.tipo] ? this.R.scegli(MANTI[a.tipo]) : null;
      radice.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (manto) { o.material = o.material.clone(); o.material.color.multiplyScalar(manto); } } });
      v = { radice, mixer: new AnimationMixer(radice), azione: null };
    }
    Object.assign(v, { x: a.x, z: a.z, dir: a.dir, meta: null, attesa: this.R.tra(0, 4) });
    this.scene.add(v.radice); this.vivi.set(a, v);
    this.clip(v, mod, a.legato ? 'fermo' : this.R.scegli(FERMI[a.tipo]));
    v.mixer.update(this.R.tra(0, 3));
  }
  togli(a) { const v = this.vivi.get(a); this.scene.remove(v.radice); this.vivi.delete(a); (this.riposo[a.tipo] ||= []).push(v); }
  clip(v, mod, nome) {
    const c = mod.clip[nome] || mod.clip.fermo || Object.values(mod.clip)[0], nuova = v.mixer.clipAction(c);
    if (v.azione === nuova) return;
    v.azione?.fadeOut(0.25); nuova.reset().fadeIn(0.25).play(); v.azione = nuova;
  }

  /** Sta fermo, becca o annusa; ogni tanto fa qualche passo, senza allontanarsi e senza entrare nei muri. */
  muovi(a, v, dt) {
    const mod = this.animali[a.tipo];
    if (!a.legato) {
      if (v.meta) {
        const dx = v.meta[0] - v.x, dz = v.meta[1] - v.z, d = Math.hypot(dx, dz), passo = (mod.info.passo?.velocita || 0.5) * dt;
        const giro = Math.atan2(Math.sin(Math.atan2(dx, dz) - v.dir), Math.cos(Math.atan2(dx, dz) - v.dir));
        v.dir += Math.max(-4 * dt, Math.min(4 * dt, giro));
        const nx = v.x + Math.sin(v.dir) * passo, nz = v.z + Math.cos(v.dir) * passo;
        if (d < 0.12 + passo || !this.libera(nx, nz) || (v.attesa -= dt) < 0) { v.meta = null; v.attesa = this.R.tra(2, 7); this.clip(v, mod, this.R.scegli(FERMI[a.tipo])); }
        else { v.x = nx; v.z = nz; }
      } else if ((v.attesa -= dt) < 0) {
        const g = this.R.tra(0, 6.28), r = this.R.tra(0.4, RAGGIO[a.tipo]);
        v.meta = [a.x + Math.cos(g) * r, a.z + Math.sin(g) * r]; v.attesa = 8;
        this.clip(v, mod, 'passo');
      }
    }
    v.radice.position.set(v.x, quota(v.x, v.z), v.z); v.radice.rotation.y = v.dir + (GIRATO[a.tipo] || 0);
    v.mixer.update(dt);
  }
  libera(x, z) { const v = this.griglia.get(x, z); return v === STRADA || v === PIAZZA; }
}
const MANTI = { cane: [0.12, 0.3, 0.5, 0.75], gallina: [0.15, 0.4, 0.45, 0.5], piccione: [0.35, 0.5], maiale: [0.4, 0.55] };
const FERMI = { cane: ['fermo', 'annusa'], gallina: ['becca', 'becca', 'fermo'], piccione: ['becca', 'fermo'], maiale: ['grufola', 'grufola', 'fermo'], asino: ['fermo'], mulo: ['fermo'] };
