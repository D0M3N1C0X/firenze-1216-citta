import { DataTexture, RGBAFormat, Vector3 } from 'three';

/* =====================================================================
   QUANTO È VISSUTA OGNI VIA

   Ogni via ha un carattere, sempre lo stesso, dal suo nome e dalla sua
   larghezza: bottegaia, abitata, vicolo, borgo. Dal carattere dipendono
   quanto fango c'è e quanto sono consumati i muri (la mappa delle strade,
   mondo/strade-suolo.js, canale blu: la leggono il terreno e i muri), che
   tono hanno le case (case-blender.js) e che cosa sta per strada
   (strade-vive.js).

   Livello: ipotesi, tutto. Che una via avesse più fango o più panni di
   un'altra non lo dice nessuna fonte che abbiamo letto: serve a non fare
   tutte le vie uguali (strumenti/kit/FONTI.md, § 10).
   ===================================================================== */

const nera = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, RGBAFormat); nera.needsUpdate = true;
/** La mappa delle strade e la quota del suolo, per i materiali del terreno e dei muri. */
export const STRADE_U = {
  tStrade: { value: nera }, oStrade: { value: new Vector3(0, 0, 1) },
  tQuotaUso: { value: nera }, oQuotaUso: { value: new Vector3(0, 0, 1) },
  bagnato: { value: 1 }                      // 1 = febbraio, la terra non asciuga
};
/** Da novembre a marzo il fango è bagnato; d'estate resta la terra secca. */
export function impostaFango(doy) { STRADE_U.bagnato.value = doy < 80 || doy > 305 ? 1 : doy < 130 || doy > 270 ? 0.45 : 0.15; }

const numero = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };

// il tono delle case, via per via: moltiplica il colore di ogni casa
const TONI = [[1, 1, 1], [1.05, 0.98, 0.88], [0.9, 0.9, 0.9], [0.98, 0.92, 0.84], [0.86, 0.84, 0.8], [1.06, 1.03, 0.98]];

/** Il carattere di una via: { tipo, uso (0..1: fango e muri consumati), panni (0..1), tono } */
export function carattere(s) {
  const nome = s.nome || `${s.punti?.[0]}`, a = numero(nome), b = numero(nome + '·'), larga = s.larghezza || 4.2;
  const tipo = s.area ? 'piazza' : s.fuori || s.fuoriVecchia || /^Borgo/.test(nome) ? 'borgo' : larga <= 2.7 ? 'vicolo' : larga >= 5 || a < 0.4 ? 'bottegaia' : 'abitata';
  const [u0, u1] = { piazza: [0.45, 0.85], borgo: [0.55, 1], vicolo: [0.5, 1], bottegaia: [0.45, 0.95], abitata: [0.1, 0.6] }[tipo];
  return { tipo, uso: u0 + (u1 - u0) * b, panni: tipo === 'vicolo' ? 0.5 + a / 2 : tipo === 'abitata' ? 0.25 + 0.5 * a : 0.15 * a, tono: TONI[Math.floor(numero('t' + nome) * TONI.length)] };
}

/** Una funzione (x, z) → la via più vicina entro 12 m, o null: { s, car, d }. */
export function vieVicine(strade) {
  const CELLA = 12, celle = new Map(), car = new Map();
  for (const s of strade) {
    if (!s.punti || s.punti.length < 2) continue;
    car.set(s, carattere(s));
    const pts = s.area ? [...s.punti, s.punti[0]] : s.punti;
    for (let k = 0; k + 1 < pts.length; k++) {
      const [ax, az] = pts[k], [bx, bz] = pts[k + 1], q = { s, ax, az, dx: bx - ax, dz: bz - az };
      for (let i = Math.floor((Math.min(ax, bx) - CELLA) / CELLA); i <= Math.floor((Math.max(ax, bx) + CELLA) / CELLA); i++)
        for (let j = Math.floor((Math.min(az, bz) - CELLA) / CELLA); j <= Math.floor((Math.max(az, bz) + CELLA) / CELLA); j++) {
          const c = i * 100003 + j; if (!celle.has(c)) celle.set(c, []); celle.get(c).push(q);
        }
    }
  }
  return (x, z) => {
    let best = null, d = CELLA;
    for (const q of celle.get(Math.floor(x / CELLA) * 100003 + Math.floor(z / CELLA)) || []) {
      const t = Math.max(0, Math.min(1, ((x - q.ax) * q.dx + (z - q.az) * q.dz) / (q.dx * q.dx + q.dz * q.dz || 1)));
      const e = Math.hypot(q.ax + t * q.dx - x, q.az + t * q.dz - z);
      if (e < d) { d = e; best = q.s; }
    }
    return best && { s: best, car: car.get(best), d };
  };
}
