import { Quaternion, Vector3 } from 'three';
import { muoviVolto } from './aspetto.js';
import { rng } from './rumore.js';

/* =====================================================================
   IL PORTAMENTO (23 dicembre 2026)

   I movimenti registrati sono gli stessi per tutti: camminavano tutti allo
   stesso modo, e parlando guardavano ognuno nel vuoto. Qui, sopra il
   movimento registrato, ogni persona mette del suo:
   - la schiena più o meno curva, secondo l'età;
   - un modo di tenere le mani: alla cintura, sul mantello, giunte in
     grembo, dietro la schiena, a reggere la veste;
   - lo sguardo: verso chi parla, verso la merce, verso chi si avvicina;
   - il respiro, le palpebre, la bocca di chi sta parlando.
   Solo da vicino (VICINO): da lontano resta il movimento registrato.

   Livello: IPOTESI, come i movimenti.
   ===================================================================== */

export const VICINO = 26, VOLTO = 12;
const Q = new Quaternion(), Q2 = new Quaternion(), P = new Quaternion(), X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1);
const V = Array.from({ length: 8 }, () => new Vector3());
const giro = a => Math.atan2(Math.sin(a), Math.cos(a)), stringi = (v, a, b) => Math.max(a, Math.min(b, v));
/* I movimenti in cui le mani sono libere di stare dove vuole la persona. */
const MANI_LIBERE = new Set(['cammina', 'cammina2', 'cammina_lento', 'passeggia', 'lento', 'fermo', 'attesa', 'guarda', 'ascolta']);
const OSSA = ['Spine', 'Spine1', 'Neck', 'Head', 'LeftArm', 'LeftForeArm', 'RightArm', 'RightForeArm', 'LeftFingerBase', 'RightFingerBase', 'LeftHandFinger1', 'RightHandFinger1'];

/** Come si tiene una persona: sempre allo stesso modo, dal suo seme. */
export function portamento(info, eta, seme, conMantello) {
  const R = rng(seme), vecchio = stringi((eta - 0.72) / 0.22, 0, 1), donna = info.sesso === 'f', r = R();
  let mani = null;
  if (info.ruolo === 'chierico' || info.ruolo === 'monaco') mani = r < 0.6 ? 'grembo' : null;
  else if (donna && eta > 0.3) mani = r < 0.28 ? 'grembo' : r < 0.45 ? 'veste' : conMantello && r < 0.7 ? 'mantello' : null;
  else if (vecchio > 0.5) mani = r < 0.45 ? 'dietro' : r < 0.6 ? 'cintura' : null;
  else if (eta > 0.45) mani = r < 0.17 ? 'cintura' : r < 0.25 ? 'dietro' : conMantello && r < 0.55 ? 'mantello' : null;
  return { curvo: vecchio * R.tra(0.12, 0.34) + R.tra(-0.03, 0.06), testa: R.tra(-0.05, 0.07), dondola: R.tra(0.01, 0.05), mani, lato: R.vero(0.6) ? 'Right' : 'Left', dita: R.tra(0.45, 0.9), curioso: R.tra(0.25, 0.8), ciglio: R.tra(2.4, 5.5), fase: R.tra(0, 50), yaw: 0, pitch: 0, peso: 0 };
}

/** Quale passo registrato: i vecchi lenti, i ragazzi svelti, i signori senza fretta. */
export function sceltaPasso(info, R) {
  if (info.eta > 0.9) return R.scegli(['lento', 'lento', 'cammina_lento', 'vecchio']);
  if (info.eta > 0.75) return R.scegli(['cammina_lento', 'lento', 'passeggia']);
  if (info.eta < 0.3) return R.scegli(['cammina', 'cammina2', 'cammina2']);
  if (['nobile', 'clero'].includes(info.ceto)) return R.scegli(['passeggia', 'passeggia', 'cammina_lento', 'cammina2']);
  return R.scegli(['cammina2', 'cammina2', 'cammina', 'passeggia', 'cammina_lento']);
}

/** Dopo un movimento registrato, le ossa tornano com'erano: altrimenti le aggiunte si sommerebbero a ogni fotogramma. */
export function togliAggiunte(f) {
  if (!f.aggiunte) return;
  f.aggiunte.forEach((q, k) => f.ossa[OSSA[k]]?.quaternion.copy(q)); f.aggiunte = null;
}

/** Porta una mano in un punto del mondo piegando spalla e gomito; forza da 0 a 1. */
function portaMano(f, lato, meta, gomito, forza) {
  const o = f.ossa, a = o[lato + 'Arm'], b = o[lato + 'ForeArm'], c = o[lato + 'Hand'];
  if (!a || !b || !c) return;
  const [A, B, C, d, n, e] = V; a.getWorldPosition(A); b.getWorldPosition(B); c.getWorldPosition(C);
  const l1 = A.distanceTo(B), l2 = B.distanceTo(C); d.copy(meta).sub(A); const l = stringi(d.length(), Math.abs(l1 - l2) + 0.02, (l1 + l2) * 0.985); d.normalize();
  // il gomito: nel piano fra la spalla, la meta e la direzione in cui sporge
  const x = (l1 * l1 - l2 * l2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  n.copy(gomito).addScaledVector(d, -gomito.dot(d)).normalize(); e.copy(A).addScaledVector(d, x).addScaledVector(n, h);
  const volgi = (osso, da, verso, k) => {        // ruota l'osso perché punti da «da» a «verso»
    Q.setFromUnitVectors(da.normalize(), verso.normalize()); osso.parent.getWorldQuaternion(P); Q2.copy(P).invert().multiply(Q).multiply(P).multiply(osso.quaternion);
    osso.quaternion.slerp(Q2, k); osso.updateWorldMatrix(false, true);
  };
  const m = V[6].copy(A).addScaledVector(d, l);
  volgi(a, B.sub(A), e.clone().sub(A), forza);
  b.getWorldPosition(B); c.getWorldPosition(C);
  volgi(b, C.sub(B), m.sub(B), forza);
}

function mani(f, p, tempo) {
  const libero = MANI_LIBERE.has(f.azione?.getClip().name) && !f.attrezzi?.length && !f.conduce && !f.conversa && !f.parlaOra;
  p.peso += ((libero ? 0.92 : 0) - p.peso) * 0.08;
  if (!p.mani || p.peso < 0.02) return;
  const o = f.ossa, s = f.v.altezza / 1.68, sn = Math.sin(f.dir), cs = Math.cos(f.dir), anche = V[7]; if (!o.Hips) return;
  f.mesh.updateWorldMatrix(true, true); o.Hips.getWorldPosition(anche);
  const punto = (avanti, lato, su) => new Vector3(anche.x + (sn * avanti + cs * lato) * s, anche.y + su * s, anche.z + (cs * avanti - sn * lato) * s);
  const verso = (avanti, lato, su) => new Vector3(sn * avanti + cs * lato, su, cs * avanti - sn * lato).normalize();
  const m = 0.012 * Math.sin(tempo * 1.7 + p.fase), lati = p.mani === 'grembo' || p.mani === 'dietro' ? ['Left', 'Right'] : [p.lato];
  for (const l of lati) {
    const q = l === 'Left' ? 1 : -1;
    if (p.mani === 'grembo') portaMano(f, l, punto(0.235, 0.035 * q, 0.14 + m), verso(-0.3, q, -0.5), p.peso);
    else if (p.mani === 'dietro') portaMano(f, l, punto(-0.2, 0.03 * q, 0.06 + m), verso(-0.6, q, 0), p.peso);
    else if (p.mani === 'cintura') portaMano(f, l, punto(0.19, 0.13 * q, 0.1 + m), verso(-0.5, q, 0.1), p.peso);
    else if (p.mani === 'mantello') portaMano(f, l, punto(0.235, 0.07 * q, 0.38 + m), verso(-0.1, q, -0.8), p.peso);
    else portaMano(f, l, punto(0.17, 0.2 * q, -0.1 + m), verso(-0.7, q, 0), p.peso);
  }
}

/** Dove guarda una persona: { yaw, pitch } rispetto a dove è rivolta; mira: sta guardando qualcuno. */
function sguardo(f, p, tempo, cam) {
  let x, z, giu = 0, y = f.v.altezza * 0.93;
  const punta = (px, pz, py) => { x = px; z = pz; const d = Math.max(0.6, Math.hypot(px - f.x, pz - f.z)); giu = Math.atan2(y - py, d); };
  const dc = Math.hypot(cam.x - f.x, cam.z - f.z), g = f.guardaChi;
  if (f.conversa) punta(f.conversa.x, f.conversa.z, 1.62);
  else if (g && g !== f && !g.nascosto) { punta(g.x, g.z, g.v.altezza * (g.statico ? 0.68 : 0.93)); if (Math.sin(tempo * 0.6 + p.fase) > 0.86) x = undefined; }      // ogni tanto si distoglie lo sguardo
  else if (dc < 4.5 && Math.abs(giro(Math.atan2(cam.x - f.x, cam.z - f.z) - f.dir)) < 1.35 && !f.posto?.mestiere && Math.sin(tempo * 0.45 + p.fase) > 1 - p.curioso * 1.6) punta(cam.x, cam.z, 1.62);
  if (x === undefined) {
    const n = tempo * 0.23 + p.fase, compra = f.vq?.fa === 'compra';
    return compra ? { yaw: 0.3 * Math.sin(n * 3), pitch: 0.24 + 0.1 * Math.sin(n * 2.1) } : { yaw: 0.3 * Math.sin(n) * Math.sin(n * 2.7 + 1), pitch: 0.05 * Math.sin(n * 1.9) };
  }
  return { mira: true, yaw: stringi(giro(Math.atan2(x - f.x, z - f.z) - f.dir), -1.15, 1.15), pitch: stringi(giu, -0.4, 0.45) };
}

/** Palpebre e bocca. */
export function voltoVivo(f, tempo) {
  if (!f.volto || !f.porta) return;
  const p = f.porta, t = (tempo + p.fase) % p.ciglio, b = t < 0.17 ? Math.sin(t / 0.17 * Math.PI) : 0;
  const s = tempo * 9 + p.fase, parla = f.parlaOra || f.conversa ? Math.max(0, Math.sin(s) * 0.6 + Math.sin(s * 1.63 + 1) * 0.5) * (Math.sin(s * 0.17) > -0.55 ? 1 : 0) : f.azione?.getClip().name === 'ride' ? 0.55 : 0;
  muoviVolto(f.volto, Math.round(b * 8) / 8, Math.round(parla * 10) / 10);
}

/** Dopo il movimento registrato: quello che ci mette la persona. */
export function aggiungi(f, dt, tempo, d, cam) {
  if (!f.porta || !f.ossa) return;
  const p = f.porta, o = f.ossa;
  f.aggiunte = OSSA.map(n => o[n] ? o[n].quaternion.clone() : null);
  const ruota = (n, asse, a) => o[n]?.quaternion.multiply(Q.setFromAxisAngle(asse, a));
  const lavora = !MANI_LIBERE.has(f.azione?.getClip().name), respiro = Math.sin(tempo * 1.5 + p.fase), curvo = p.curvo * (lavora ? 0.4 : 1);
  ruota('Spine', X, curvo * 0.5 + 0.006 * respiro); ruota('Spine1', X, curvo * 0.5 - 0.012 * respiro);
  if (!f.fermo) ruota('Spine', Z, p.dondola * Math.sin((f.azione?.time || 0) / (f.azione?.getClip().duration || 1) * Math.PI * 2));
  // lo sguardo: il movimento registrato tiene già la testa a modo suo (chi sta fermo fissa in terra), e si corregge da lì
  const s = sguardo(f, p, tempo, cam), k = Math.min(1, dt * 3.5); let yaw = 0, su = -curvo * 0.4;
  if (o.Head && (s.mira || !lavora)) {
    V[0].set(0, 0, 1).applyQuaternion(o.Head.getWorldQuaternion(P));
    const ora = giro(Math.atan2(V[0].x, V[0].z) - f.dir), giu = Math.asin(stringi(-V[0].y, -1, 1));
    yaw = s.mira ? stringi((s.yaw - ora) * 0.9, -1, 1) : stringi((s.yaw - ora) * 0.5, -0.5, 0.5); su = stringi((s.pitch + p.testa - giu) * (s.mira ? 0.85 : 0.7), -0.6, 0.6);
  }
  p.yaw += (yaw - p.yaw) * k; p.pitch += (su - p.pitch) * k;
  ruota('Neck', Y, p.yaw * 0.45); ruota('Neck', X, p.pitch * 0.4); ruota('Head', Y, p.yaw * 0.55); ruota('Head', X, p.pitch * 0.6);
  // le dita non stanno mai tese
  for (const l of ['Left', 'Right']) { ruota(l + 'FingerBase', X, p.dita * 0.6); ruota(l + 'HandFinger1', X, p.dita); }
  mani(f, p, tempo);
  if (d < VOLTO) voltoVivo(f, tempo);
}

/**
 * Una conversazione: parla uno per volta, qualche secondo, e gli altri lo
 * guardano e ascoltano. Prima ognuno ripeteva il suo gesto per conto suo.
 */
export class Discorso {
  constructor(ab, membri, R) { this.ab = ab; this.membri = membri; this.R = R; this.chi = null; this.fino = 0; }
  aggiorna(t) {
    if (t < this.fino || this.membri.some(f => f.conversa)) return;
    const { R, ab } = this, altri = this.membri.filter(f => f !== this.chi && !f.nascosto); if (!altri.length) return;
    const prima = this.chi; this.chi = R.scegli(altri); this.fino = t + R.tra(3.2, 7.5);
    for (const f of this.membri) {
      f.parlaOra = f === this.chi; f.guardaChi = f === this.chi ? prima || this.membri.find(g => g !== f) : this.chi;
      ab.movimento(f, f === this.chi ? R.scegli(['parla', 'parla', 'discute']) : R.scegli(['ascolta', 'ascolta', 'fermo', R.vero(0.25) ? 'ride' : 'ascolta']), 0.6);
    }
  }
  finisce() { for (const f of this.membri) { f.parlaOra = false; f.guardaChi = null; } }
}
