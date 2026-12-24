import { Color, InstancedMesh, Matrix4 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { matriceLotto } from './cantiere.js';
import { MAT, MAT_CERTEZZA, PIEDE, invecchia } from './materiali.js';
import { quota } from './terreno.js';
import { materialeInterno } from './interni-botteghe.js';
import { bottegaAperta } from './vita-quotidiana.js';
import { rng } from './rumore.js';
import { PROFILO } from './qualita.js';
import { NEL_1300 } from './epoca.js';
import { EDIFICIO, MONUMENTO } from './griglia.js';

/* =====================================================================
   LE CASE DI BLENDER

   I 27 tipi di strumenti/case/case.py (larghezza, piani, finitura dei piani
   alti) prendono il posto delle case generate da edifici.js su ogni lotto
   «casa» (non le torri, non le case sul fiume, che restano generate). Ogni
   lotto prende il tipo più vicino, allungato o accorciato quanto serve;
   tutte le case dello stesso tipo si disegnano insieme, per istanze.

   Il dettaglio è solo vicino (decisione del 9 novembre 2026: «dettaglio
   vicino, semplice lontano»): entro PROFILO.caseVicine metri la casa con le
   finestre, le imposte, lo sporto e la gronda; più lontano la stessa casa
   semplificata. Le case che da un fianco o dal retro non hanno un vicino (nei
   borghi quasi tutte, in città quelle d'angolo) prendono lì le finestre e,
   sul retro, una porta: in città i muri sono in comune e restano ciechi.
   Le botteghe sono chiuse nei giorni di festa e aperte nei
   giorni feriali, come nelle case generate. Con «Che cosa è certo» le case
   prendono il colore dell'ipotesi; con «Oggi» si nascondono. Se i modelli
   non si caricano restano le case generate.
   ===================================================================== */

let MODELLI = null;          // { nome: { info, parti: { vicino: [{ mat, geo }], chiusa, aperta, lontano, … } } }
// le parti che si vedono da vicino e quelle da lontano; quelle dei lati, solo se il lato è libero
const DA_VICINO = ['vicino', 'chiusa', 'aperta', 'fiancoSx', 'fiancoDx', 'retro'];
const DA_LONTANO = ['lontano', 'lontanoSx', 'lontanoDx', 'lontanoRetro'];
const LATO = { fiancoSx: 'sx', fiancoDx: 'dx', retro: 'retro', lontanoSx: 'sx', lontanoDx: 'dx', lontanoRetro: 'retro' };
const ha = (c, parte) => !LATO[parte] || c.liberi[LATO[parte]];

export async function caricaCase() {
  const indice = await fetch('./case/indice.json').then(r => r.json());
  const loader = new GLTFLoader();
  const out = {};
  await Promise.all(Object.entries(indice).map(async ([nome, info]) => {
    const g = await loader.loadAsync(`./case/${nome}.glb`);
    g.scene.updateMatrixWorld(true);
    const parti = Object.fromEntries([...DA_VICINO, ...DA_LONTANO].map(n => [n, []]));
    g.scene.traverse(o => {
      if (!o.isMesh) return;
      // il nodo si chiama come la parte (vicino, chiusa, aperta, lontano, fiancoSx…); le sue primitive, una per materiale
      let n = o; while (n && !parti[n.name]) n = n.parent;
      if (!n) return;
      const geo = o.geometry.clone(); geo.applyMatrix4(o.matrixWorld);
      parti[n.name].push({ mat: o.material.name, geo });
    });
    out[nome] = { info, parti };
  }));
  MODELLI = out;
  return out;
}

/** Questo lotto lo disegnano le case di Blender? (edifici.js non lo costruisce) */
export const daBlender = L => Boolean(MODELLI) && L.tipo === 'casa' && !L.retro;

const LARGHEZZE = [5.2, 6.8, 8.2];
const BIANCO = new Color(1, 1, 1);
const TINTE = {
  pietra: [[1, 0.98, 0.94], [0.95, 0.93, 0.88], [1.04, 1, 0.94], [0.9, 0.88, 0.84]],
  intonaco: [[1, 1, 1], [1, 0.95, 0.86], [1, 0.92, 0.8], [0.96, 0.94, 0.9], [1, 0.9, 0.82], [0.94, 0.9, 0.86]],
  legno: [[0.95, 0.9, 0.85], [0.85, 0.8, 0.76], [1, 0.95, 0.9]]
};

/** Il tipo di un lotto: finitura, larghezza e piani, dal seme del lotto (come edifici.js, ipotesi). */
export function tipoDi(L) {
  const R = rng(L.seme * 7 + 3);
  const f = R();
  const finitura = f < 0.35 ? 'pietra' : f < 0.68 ? 'intonaco' : 'legno';
  const W = LARGHEZZE.reduce((a, b) => Math.abs(b - L.W) < Math.abs(a - L.W) ? b : a);
  let piani = NEL_1300 && !L.borgo ? (R.vero(0.15) ? 4 : R.vero(0.55) ? 3 : 2) : R.vero(0.25) ? 3 : 2 + (R.vero(0.35) ? 1 : 0);
  piani = Math.max(2, Math.min(4, piani));
  const tinta = R.scegli(TINTE[finitura]);
  return { nome: `casa-${Math.round(W * 10)}-${piani}-${finitura}`, W, tinta };
}

/** Da quali lati il lotto non ha un altro edificio accanto (sulla pianta del suolo, 1,5 m fuori dal muro). */
function latiLiberi(g, L) {
  if (!g) return { sx: false, dx: false, retro: false };
  const tx = L.nz, tz = -L.nx;
  const libero = punti => punti.filter(([a, b]) => (v => v !== EDIFICIO && v !== MONUMENTO)(g.get(L.px + tx * a + L.nx * b, L.pz + tz * a + L.nz * b))).length >= punti.length * 0.75;
  const lungo = (n, da, a) => Array.from({ length: n }, (_, k) => da + (a - da) * (k + 0.5) / n);
  return {
    sx: libero(lungo(5, 1, L.D - 1).map(b => [-1.5, b])),
    dx: libero(lungo(5, 1, L.D - 1).map(b => [L.W + 1.5, b])),
    retro: libero(lungo(4, 0.5, L.W - 0.5).map(a => [a, L.D + 1.5]))
  };
}

export class CaseBlender {
  constructor(scene, lotti, opz = {}) {
    this.scene = scene; this.festa = opz.festa ?? true; this.t = 0; this.ultimo = null; this.visibile = true;
    this.materiali = {}; this.certo = false;
    const zero = new Matrix4().makeScale(0, 0, 0); this.zero = zero;
    // le case, raggruppate per tipo
    this.case = [];
    const perTipo = {};
    for (const L of lotti) {
      if (L.visitabile || !daBlender(L)) continue;
      let { nome, W, tinta } = tipoDi(L);
      if (!MODELLI[nome]) continue;
      const D = MODELLI[nome].info.D;
      // le case di una via hanno toni vicini (mondo/uso-strade.js)
      const tono = opz.via?.(L.px + L.nz * L.W / 2 - L.nx * 1.5, L.pz - L.nx * L.W / 2 - L.nz * 1.5)?.car.tono;
      const cx = L.px + L.nz * L.W / 2 + L.nx * L.D / 2, cz = L.pz - L.nx * L.W / 2 + L.nz * L.D / 2;
      const m = matriceLotto(L.px, quota(cx, cz), L.pz, L.nx, L.nz).multiply(new Matrix4().makeScale(L.W / W, 1, L.D / D));
      const c = { nome, m, x: cx, z: cz, tinta: new Color(...tinta.map((v, k) => v * (tono?.[k] ?? 1))), i: (perTipo[nome] ||= []).length, vicina: false, liberi: latiLiberi(opz.griglia, L) };
      perTipo[nome].push(c); this.case.push(c);
    }
    // per ogni tipo e parte, un InstancedMesh per materiale
    this.mesh = [];
    this.tipi = {};
    for (const [nome, lista] of Object.entries(perTipo)) {
      const parti = {};
      for (const [parte, geos] of Object.entries(MODELLI[nome].parti)) {
        const lontano = DA_LONTANO.includes(parte);
        parti[parte] = geos.map(({ mat: nomeMat, geo }) => {
          // da vicino, il buio dietro l'arco è l'interno della bottega (mondo/interni-botteghe.js)
          const mat = parte === 'vicino' && nomeMat === 'scuro' ? `interno:${MODELLI[nome].info.W ?? nome.split('-')[1] / 10}` : nomeMat;
          const im = new InstancedMesh(geo, this.materiale(mat), lista.length);
          im.userData.mat = mat; im.userData.lontano = lontano; im.castShadow = !LATO[parte]; im.receiveShadow = true;
          im.count = lontano ? lista.length : 0;
          if (!lontano) im.frustumCulled = false;
          lista.forEach((c, k) => { if (lontano) im.setMatrixAt(k, ha(c, parte) ? c.m : zero); im.setColorAt(k, c.tinta); });
          im.computeBoundingSphere();
          // una parte dei lati che nessuna casa di questo tipo usa non si disegna mai
          im.userData.serve = lista.some(c => ha(c, parte));
          im.visible = lontano && im.userData.serve;
          scene.add(im); this.mesh.push(im);
          return im;
        });
      }
      this.tipi[nome] = { parti, lista };
    }
    console.info(`case di Blender: ${this.case.length} case in ${Object.keys(perTipo).length} tipi`);
  }

  /** Il materiale della città con quel nome, senza i colori nei vertici (il colore è per istanza). */
  materiale(nome) {
    if (!this.materiali[nome] && nome.startsWith('interno:')) this.materiali[nome] = materialeInterno(+nome.slice(8));
    if (!this.materiali[nome]) {
      const base = MAT[nome] || MAT.conci;
      const m = base.clone(); m.vertexColors = false; m.needsUpdate = true;
      // la copia di un materiale non porta con sé l'invecchiamento (macchie, colature, coppi di toni diversi): lo si rimette
      if (base.userData.invecchia !== undefined) invecchia(m, base.userData.invecchia, base.userData.seconda);
      if (base.userData.piede) PIEDE.applica(m);
      this.materiali[nome] = m;
    }
    return this.materiali[nome];
  }

  giornata(festa) { if (festa !== this.festa) { this.festa = festa; this.ultimo = null; } }
  /** Nei giorni di lavoro ogni bottega apre e chiude a un'ora sua (mondo/vita-quotidiana.js); si guarda ogni tre minuti della città. */
  orario(ora) { const o = Math.round(ora * 20) / 20; if (o !== this.ora) { this.ora = o; if (!this.festa) this.ultimo = null; } }

  /** «Che cosa è certo»: le case comuni sono un'ipotesi, tutte dello stesso grigio. */
  certezza(on) {
    this.certo = on;
    for (const im of this.mesh) im.material = on ? MAT_CERTEZZA.ipotesi : this.materiale(im.userData.mat);
    for (const { parti, lista } of Object.values(this.tipi)) for (const p of DA_LONTANO) for (const im of parti[p]) {
      lista.forEach(c => im.setColorAt(c.i, on ? BIANCO : c.tinta));
      im.instanceColor.needsUpdate = true;
    }
    this.bottega = null; this.ultimo = null;      // le case vicine si rifanno al prossimo aggiornamento
  }

  visibili(on) { this.visibile = on; for (const im of this.mesh) im.visible = on && im.userData.serve && (im.userData.lontano || im.count > 0); }

  /** Vicino il dettaglio, lontano il volume: al più due volte al secondo, e solo se ci si è mossi. */
  aggiorna(cam, camera, oltre) {
    if (!this.visibile) return;
    if (PROFILO.leggera) return this.aggiornaLeggera(cam, camera, oltre);
    const ora = performance.now();
    if (this.ultimo && (ora - this.t < 500 || Math.hypot(cam.x - this.ultimo[0], cam.z - this.ultimo[1]) < 5)) return;
    this.t = ora; this.ultimo = [cam.x, cam.z];
    const tutto = this.bottega !== this.festa; this.bottega = this.festa;
    for (const { parti, lista } of Object.values(this.tipi)) {
      // solo le case che passano da vicine a lontane o viceversa; un tipo dove non cambia niente non si tocca
      let cambiato = tutto;
      for (const c of lista) {
        const vicina = Math.hypot(c.x - cam.x, c.z - cam.z) < PROFILO.caseVicine;
        const aperta = !this.festa && (this.ora === undefined || bottegaAperta(c.i * 0.618 % 1, this.ora));
        if (aperta !== c.aperta) { c.aperta = aperta; if (vicina) cambiato = true; }
        if (vicina === c.vicina) continue;
        c.vicina = vicina; cambiato = true;
        for (const p of DA_LONTANO) if (ha(c, p)) for (const im of parti[p]) im.setMatrixAt(c.i, vicina ? this.zero : c.m);
      }
      if (!cambiato) continue;
      for (const p of DA_VICINO) for (const im of parti[p]) im.count = 0;
      for (const c of lista) {
        if (!c.vicina) continue;
        for (const p of DA_VICINO) if (ha(c, p) && (p === (c.aperta ? 'aperta' : 'chiusa') || (p !== 'chiusa' && p !== 'aperta'))) for (const im of parti[p]) {
          im.setMatrixAt(im.count, c.m);
          im.setColorAt(im.count, this.certo ? BIANCO : c.tinta);
          im.count++;
        }
      }
      for (const p of Object.keys(parti)) for (const im of parti[p]) {
        if (!im.userData.lontano) im.visible = im.count > 0;
        im.instanceMatrix.needsUpdate = true;
        if (im.instanceColor) im.instanceColor.needsUpdate = true;
      }
    }
  }

  /**
   * Con la qualità leggera si disegnano solo le case davanti a chi guarda (con
   * un margine ai lati, per chi si gira) ed entro «oltre» metri; le altre non
   * passano nemmeno per la scheda video. Quelle vicine tutte, per le ombre.
   */
  aggiornaLeggera(cam, camera, oltre = Infinity) {
    const e = camera.matrixWorld.elements, fx = -e[8], fz = -e[10], piano = Math.hypot(fx, fz), t = performance.now();
    const giro = Math.atan2(fx, fz), u = this.ultimo;
    if (u && u.length === 4 && u[3] === oltre && (t - this.t < 100 || (Math.hypot(cam.x - u[0], cam.z - u[1]) < 4 && Math.abs(Math.atan2(Math.sin(giro - u[2]), Math.cos(giro - u[2]))) < 0.12))) return;
    this.t = t; this.ultimo = [cam.x, cam.z, giro, oltre];
    // guardando molto in basso o in alto (in volo) si vede tutt'intorno
    const mezzo = Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect) + 0.35;
    const coseno = piano < 0.75 || mezzo > 3 ? -2 : Math.cos(mezzo);
    for (const { parti, lista } of Object.values(this.tipi)) {
      const usate = Object.entries(parti);
      for (const [, ims] of usate) for (const im of ims) im.count = 0;
      for (const c of lista) {
        const dx = c.x - cam.x, dz = c.z - cam.z, d = Math.hypot(dx, dz), vicina = d < PROFILO.caseVicine;
        if (!vicina && (d > oltre || (d > 60 && (dx * fx + dz * fz) / (d * piano) < coseno))) continue;
        const aperta = !this.festa && (this.ora === undefined || bottegaAperta(c.i * 0.618 % 1, this.ora));
        for (const [p, ims] of usate) {
          if (DA_LONTANO.includes(p) === vicina || !ha(c, p) || (p === 'aperta' && !aperta) || (p === 'chiusa' && aperta)) continue;
          for (const im of ims) { im.setMatrixAt(im.count, c.m); im.setColorAt(im.count, this.certo ? BIANCO : c.tinta); im.count++; }
        }
      }
      for (const [, ims] of usate) for (const im of ims) {
        im.visible = im.count > 0;
        if (im.userData.lontano) { im.castShadow = false; im.frustumCulled = false; }      // le ombre arrivano a 60 m
        im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = im.visible;
      }
    }
  }
}
