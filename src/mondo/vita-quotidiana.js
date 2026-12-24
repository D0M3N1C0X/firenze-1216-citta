import { trovaCammino } from './cammino.js';
import { haAttrezzo } from './attrezzi.js';
import { rng } from './rumore.js';
import { Discorso } from './portamento.js';

/* =====================================================================
   LA GIORNATA DEGLI ABITANTI (22 dicembre 2026)

   Nei giorni di lavoro del 1216 la gente ha qualcosa da fare:
   - chi lavora ai banchi e nelle botteghe esce di casa poco prima
     dell'alba, arriva al suo posto, lavora, a mezzogiorno mangia un
     boccone, verso il tramonto torna a casa;
   - chi fa la spesa va da un banco all'altro, si ferma a trattare, poi
     porta la cesta a casa ed esce di nuovo più tardi;
   - chi porta le merci va e viene con un sacco o una cesta fra una casa e
     un banco; chi conduce un mulo si ferma a scaricare;
   - chi si incrocia per strada a volte si ferma, si saluta e parla. Questo
     succede anche a Pasqua, quando le botteghe sono chiuse.
   Di notte in strada non resta quasi nessuno.

   Livello: IPOTESI, tutto: orari, tragitti, chi fa che cosa. Che si
   lavorasse con la luce del giorno è la sola cosa ragionevole da supporre;
   gli orari delle botteghe fiorentine del 1216 non li abbiamo letti in
   nessuna fonte (strumenti/kit/FONTI.md, § 11, lacune 93-95).

   Le regole (orari, percorsi) sono funzioni pure: le controlla
   scripts/verifica-giornata.mjs. Le figure le muove mondo/abitanti.js.
   ===================================================================== */

/** Ore solari. Gli artigiani sono tutti al loro posto da «pieno[0]» a «pieno[1]»: lì li trova il percorso per la classe. */
export const ORARI = { escono: [6.6, 7.2], pieno: [8, 16], smettono: [16.15, 16.9], spesa: [7.7, 16.2], pasto: [11.8, 12.7] };
/** Quante ore passano in città per ogni secondo vero: un minuto vero, mezz'ora. */
export const PASSO_OROLOGIO = 30 / 3600;
/** Entro quanti metri di strada dal lavoro si abita: si arriva prima di «pieno[0]» anche al passo più lento. */
const CASA_LAVORO = 75;

/** Quanta della gente è per strada a quell'ora, da 0 a 1. */
export function gentePerOra(ora) {
  const P = [[5.5, 0.06], [6.5, 0.2], [7.2, 0.7], [8, 1], [11.5, 1], [12.3, 0.7], [13.3, 0.9], [15.5, 1], [16.6, 0.75], [17.4, 0.25], [18.2, 0.06]];
  if (ora <= P[0][0]) return P[0][1];
  for (let k = 1; k < P.length; k++) if (ora <= P[k][0]) { const [a, u] = P[k - 1], [b, v] = P[k]; return u + (v - u) * (ora - a) / (b - a); }
  return P[P.length - 1][1];
}
/** Il turno di chi lavora, da un numero a caso (0-1) che è sempre lo stesso per lui. */
export const turno = r => ({ esce: ORARI.escono[0] + (ORARI.escono[1] - ORARI.escono[0]) * r, smette: ORARI.smettono[0] + (ORARI.smettono[1] - ORARI.smettono[0]) * ((r * 7.3) % 1) });
/** Una bottega qualsiasi, da un numero a caso: quando alza e quando chiude lo sportello. */
export const bottegaAperta = (r, ora) => ora >= 6.9 + r * 0.8 && ora < 16.3 + ((r * 5.7) % 1) * 0.8;

/* ------------------------------------------------------------ le vie */
/** I percorsi sul grafo delle strade { nodi: [{ x, z, vicini: [{ n, larg }] }], archi: [[a, b, larg]] }. */
export class Vie {
  constructor(grafo, griglia) { this.g = grafo; this.griglia = griglia; }

  /** Il punto più vicino su una strada: { a, b, t, x, z, larg, d }. */
  aggancia(x, z) {
    let best = null;
    for (const [a, b, larg] of this.g.archi) {
      const A = this.g.nodi[a], B = this.g.nodi[b], dx = B.x - A.x, dz = B.z - A.z;
      const t = Math.max(0, Math.min(1, ((x - A.x) * dx + (z - A.z) * dz) / (dx * dx + dz * dz || 1)));
      const px = A.x + dx * t, pz = A.z + dz * t, d = Math.hypot(px - x, pz - z);
      if (!best || d < best.d) best = { a, b, t, x: px, z: pz, larg, d };
    }
    return best;
  }

  /** Per le strade da un aggancio all'altro: [{ x, z, larg }], o null. «larg» vale per il tratto che comincia lì. */
  traStrade(p, q) {
    const { nodi } = this.g, inizio = { x: p.x, z: p.z, larg: p.larg }, fine = { x: q.x, z: q.z, larg: q.larg };
    if ((p.a === q.a && p.b === q.b) || (p.a === q.b && p.b === q.a)) return [inizio, fine];
    const D = (u, v) => Math.hypot(u.x - v.x, u.z - v.z);
    const costo = new Map(), da = new Map(), chiusi = new Set(), coda = [];
    const metti = (n, c, prima) => { if (c < (costo.get(n) ?? Infinity)) { costo.set(n, c); da.set(n, prima); coda.push([c + D(nodi[n], q), n]); } };
    metti(p.a, D(p, nodi[p.a]), -1); metti(p.b, D(p, nodi[p.b]), -1);
    let best = Infinity, ultimo = -1;
    while (coda.length) {
      let m = 0; for (let k = 1; k < coda.length; k++) if (coda[k][0] < coda[m][0]) m = k;
      const [f, n] = coda[m]; coda[m] = coda[coda.length - 1]; coda.pop();
      if (f >= best) break;
      if (chiusi.has(n)) continue;
      chiusi.add(n);
      if (n === q.a || n === q.b) { const c = costo.get(n) + D(nodi[n], q); if (c < best) { best = c; ultimo = n; } }
      for (const v of nodi[n].vicini) if (!chiusi.has(v.n)) metti(v.n, costo.get(n) + D(nodi[n], nodi[v.n]), n);
    }
    if (ultimo < 0) return null;
    const giro = []; for (let n = ultimo; n >= 0; n = da.get(n)) giro.unshift(n);
    const out = [inizio];
    giro.forEach((n, k) => out.push({ x: nodi[n].x, z: nodi[n].z, larg: k + 1 < giro.length ? nodi[n].vicini.find(v => v.n === giro[k + 1]).larg : q.larg }));
    out.push(fine);
    return out;
  }

  /**
   * L'intero cammino da un posto a un altro. Un posto è { x, z } più, se serve, «passo»: il punto libero
   * da cui ci si arriva (chi sta dietro un banco ci entra di lato). Con «strada» ci si ferma sulla strada.
   */
  cammino(da, a, { strada = false, aggancio = null } = {}) {
    const p = aggancio || this.agganciaPosto(da), q = this.agganciaPosto(a);
    if (!p || !q) return null;
    const via = this.traStrade(p, q);
    if (!via) return null;
    const corto = (u, v) => trovaCammino(this.griglia, u, v, { margine: 12 })?.map(([x, z]) => ({ x, z, larg: 0 }));
    let testa = [], coda = [];
    if (!aggancio) {
      const l = corto([da.passo?.x ?? da.x, da.passo?.z ?? da.z], [p.x, p.z]);
      if (!l) return null;
      testa = [{ x: da.x, z: da.z, larg: 0 }, ...l.slice(0, -1)];
    }
    if (!strada) {
      const l = corto([q.x, q.z], [a.passo?.x ?? a.x, a.passo?.z ?? a.z]);
      if (!l) return null;
      coda = [...l.slice(1), { x: a.x, z: a.z, larg: 0 }];
      via[via.length - 1].larg = 0;
    }
    const punti = [...testa, ...via, ...coda];
    return punti.filter((v, k) => !k || Math.hypot(v.x - punti[k - 1].x, v.z - punti[k - 1].z) > 0.05);
  }
  /** I posti non si spostano: l'aggancio si calcola una volta sola. */
  agganciaPosto(p) { return (p.aggancio ||= this.aggancia(p.passo?.x ?? p.x, p.passo?.z ?? p.z)); }
}
export const lunghezzaVia = v => v.reduce((s, p, k) => k ? s + Math.hypot(p.x - v[k - 1].x, p.z - v[k - 1].z) : 0, 0);

/**
 * Da dove si entra in un posto occupato da un banco: il punto libero più vicino che non sta sul davanti e
 * da cui si arriva alla strada (dietro un banco può esserci un angolo chiuso).
 */
export function passoLaterale(vie, x, z, davanti) {
  const g = vie.griglia, l = davanti ? Math.hypot(davanti[0] - x, davanti[1] - z) || 1 : 1;
  const fx = davanti ? (davanti[0] - x) / l : 0, fz = davanti ? (davanti[1] - z) / l : 0, viste = new Set();
  // si ragiona per celle della griglia, come fa la ricerca del cammino
  const centro = v => g.min + (g.i(v) + 0.5) * g.cella;
  for (const ancheDavanti of davanti ? [false, true] : [true]) for (let d = 0; d <= 4; d += 0.25) for (let k = 0; k < (d ? 24 : 1); k++) {
    const a = k / 24 * Math.PI * 2, ex = Math.cos(a), ez = Math.sin(a);
    if (d && !ancheDavanti && ex * fx + ez * fz > 0.72) continue;
    const px = centro(x + ex * d), pz = centro(z + ez * d), c = px * 1e4 + pz;
    if (viste.has(c) || !g.percorribile(px, pz)) continue;
    viste.add(c);
    const q = vie.aggancia(px, pz);
    if (q.d < 40 && trovaCammino(g, [q.x, q.z], [px, pz], { margine: 12 })) return { x: px, z: pz };
  }
  return null;
}

/** Le porte di casa: la porta accanto alla bottega nelle case che ce l'hanno (strumenti/case/case.py: a 0,82 della larghezza). */
export function porteDiCasa(lotti, griglia, vie) {
  const out = [];
  for (const L of lotti) {
    if (L.tipo !== 'casa' || L.retro || L.interno || L.visitabile || L.W < 6) continue;
    const a = L.W * 0.82, x = L.px + L.nz * a, z = L.pz - L.nx * a, fuori = { x: x - L.nx * 0.8, z: z - L.nz * 0.8 };
    if (!griglia.percorribile(fuori.x, fuori.z)) continue;
    const p = { x: x - L.nx * 0.15, z: z - L.nz * 0.15, passo: fuori };
    if (vie.agganciaPosto(p).d > 9) continue;
    out.push(p);
  }
  return out;
}

/* ---------------------------------------------------------- la regia */
const COMPRA = ['parla', 'guarda', 'attesa', 'parla', 'guarda'];       // non «indica»: il braccio va in alto, verso il cielo
const NOBILI = ['cavaliere', 'nobildonna', 'chierico', 'monaco'];
const PORTATORI = ['popolano', 'artigiano', 'contadino', 'ragazzo'];
const SALUTI = [['saluta', 'inchino'], ['saluta', 'saluta'], ['inchino', 'inchino']];
const distanza = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export class VitaQuotidiana {
  /**
   * @param {import('./abitanti.js').Abitanti} abitanti
   * @param {object} opz lavoro (giorno feriale), lotti, banchi [{ x, z, dir }] dove si ferma chi compra, ora
   */
  constructor(abitanti, { lavoro, lotti = [], banchi = [], ora }) {
    this.ab = abitanti; this.lavoro = lavoro; this.R = rng(1216); this.t = 0; this.giro = 0; this.prossimoIncontro = 0; this.incontri = [];
    this.vie = new Vie(abitanti.g, abitanti.griglia);
    this.mobili = abitanti.figure.filter(f => f.modello && !f.fermo && !f.animale);
    for (const f of this.mobili) f.vq = { ruolo: 'passante', soglia: this.R() };
    if (lavoro) this.prepara(lotti, banchi);
    this.assesta(ora);
  }

  prepara(lotti, banchi) {
    const { ab, vie, R } = this, gr = ab.griglia;
    this.porte = porteDiCasa(lotti, gr, vie);
    this.banchi = banchi.map(b => ({ ...b, passo: passoLaterale(vie, b.x, b.z), chi: null })).filter(b => b.passo && distanza(b, b.passo) < 1.2 && vie.agganciaPosto(b).d < 40);
    // chi lavora: una casa vicina da cui si arriva a piedi
    this.alLavoro = [];
    for (const f of [...ab.figure]) {
      const p = f.posto;
      if (!p?.mestiere) continue;
      const passo = passoLaterale(vie, p.x, p.z, p.davanti);
      if (!passo) continue;
      const posto = { x: p.x, z: p.z, dir: p.dir, passo };
      const casa = this.casaVicina(posto, R);
      if (!casa) continue;
      // chi lavora seduto ha un doppio in piedi per la strada
      const cammina = f.statico ? ab.gemello(f) : f;
      f.vq = { ruolo: 'bottega', posto, casa: casa.porta, viaCasa: casa.via, viaPosto: casa.andata, ...turno(R()), clip: p.clip, cammina, attrezzi: f.attrezzi || null };
      if (!f.statico && !f.artigiano && haAttrezzo('ciotola')) { f.attrezzi = [...(f.attrezzi || []), 'ciotola']; f.inMano = f.vq.attrezzi || []; f.vq.mangia = R(); }
      this.alLavoro.push(f);
    }
    // chi cammina: una parte fa la spesa, una parte porta merci, gli altri passano
    for (const f of this.mobili) {
      const r = f.variante.info.ruolo, q = R();
      if (f.conduce) { f.vq.ruolo = 'mulattiere'; continue; }
      if (!f.inCentro || NOBILI.includes(r)) continue;
      if (PORTATORI.includes(r) && q < 0.45) { f.vq.ruolo = 'portatore'; f.vq.carico = R.vero(0.65) ? 'sacco' : 'cesta'; f.attrezzi = [f.vq.carico]; f.inMano = []; }
      else if (q < 0.75) { f.vq.ruolo = 'spesa'; if (R.vero(0.6)) f.attrezzi = ['cesta']; }
    }
  }

  /** Una porta vicina, con la strada per il lavoro e per il ritorno. */
  casaVicina(posto, R) {
    const vicine = this.porte.filter(p => distanza(p, posto) < CASA_LAVORO * 0.8).map(p => ({ p, d: distanza(p, posto) * (0.6 + 0.8 * R()) })).filter(c => distanza(c.p, posto) > 6).sort((a, b) => Math.abs(a.d - 30) - Math.abs(b.d - 30));
    for (const { p } of vicine.slice(0, 25)) {
      const andata = this.vie.cammino(p, posto);
      if (andata && lunghezzaVia(andata) < CASA_LAVORO) return { porta: p, andata, via: [...andata].reverse().map((v, k, l) => ({ ...v, larg: l[k + 1]?.larg ?? 0 })) };
    }
    return null;
  }

  attivo(f, ora) { return !this.lavoro || f.vq.soglia <= gentePerOra(ora); }

  /** Mette tutti dove devono essere a quell'ora, senza farceli andare: all'inizio e quando si sposta il cursore dell'ora. */
  assesta(ora) {
    this.ora = ora;
    const { ab, R } = this;
    for (const i of this.incontri) this.sciogli(i);
    this.incontri = [];
    if (!this.lavoro) return;
    for (const b of this.banchi) b.chi = null;
    for (const f of this.alLavoro) {
      if (f.conversa) continue;
      const v = f.vq;
      if (ora >= v.esce + 0.35 && ora < v.smette) this.alPosto(f); else this.aCasa(f, v.cammina);
    }
    for (const f of this.mobili) {
      const v = f.vq;
      ab.ferma(f, false); f.punti = null; f.meta = null; v.da = null; v.fa = null; v.banco = null; v.fermate = 0;
      if (f.vq.ruolo === 'portatore') f.inMano = [];
      if (!this.attivo(f, ora)) { this.nascondi(f, true); v.fa = 'casa'; v.fino = this.t + R.tra(2, 20); continue; }
      const eraInCasa = f.nascosto;
      this.nascondi(f, false);
      if (eraInCasa || f.sulGrafo === false) ab.aCaso(f, R);
      if (v.ruolo === 'spesa' && this.oraDiSpesa(ora) && R.vero(0.45)) {
        const b = this.bancoLibero(f, 400);
        if (b) { this.occupa(f, b); f.x = b.x; f.z = b.z; f.dir = b.dir; f.inizio = true; this.compra(f); }
      }
    }
  }

  oraDiSpesa(ora = this.ora) { return ora >= ORARI.spesa[0] && ora < ORARI.spesa[1]; }
  nascondi(f, si) { f.nascosto = si; f.mesh.visible = !si; if (f.conduce) { f.conduce.nascosto = si; f.conduce.mesh.visible = !si; f.conduce.inizio = false; } }

  /* --- chi lavora --- */
  alPosto(f) {
    const v = f.vq, c = v.cammina;
    if (c !== f) this.nascondi(c, true);
    this.nascondi(f, false);
    v.fa = 'lavora';
    if (f.statico) return;
    f.punti = null; f.x = v.posto.x; f.z = v.posto.z; f.dir = v.posto.dir; f.dirLavoro = v.posto.dir;
    this.lavora(f);
  }
  lavora(f) { const v = f.vq; this.ab.ferma(f, true, v.clip || 'fermo'); f.dirLavoro = v.posto.dir; if (f.attrezzi) f.inMano = v.attrezzi || []; }
  aCasa(f, chi) { const v = f.vq; v.fa = 'casa'; f.punti = null; chi.punti = null; this.nascondi(chi, true); this.nascondi(f, true); }
  vaAlLavoro(f) {
    const v = f.vq, c = v.cammina; v.fa = 'va';
    this.nascondi(c, false); c.inMano = []; c.dirLavoro = undefined;
    this.ab.segui(c, v.viaPosto, () => this.alPosto(f), true);
  }
  tornaACasa(f) {
    const v = f.vq, c = v.cammina; v.fa = 'torna';
    if (c !== f) this.nascondi(f, true);
    this.nascondi(c, false); c.inMano = []; c.dirLavoro = undefined;
    this.ab.segui(c, v.viaCasa, () => this.aCasa(f, c), true);
  }
  curaLavoro(f) {
    const v = f.vq, { ora } = this;
    if (f.conversa) return;
    if (v.fa === 'casa' && ora >= v.esce && ora < v.smette - 0.5) this.vaAlLavoro(f);
    else if (v.fa === 'lavora') {
      if (ora >= v.smette || ora < v.esce) return this.tornaACasa(f);
      // il boccone di mezzogiorno, ognuno quando gli tocca; gli artigiani con cui si parla restano al lavoro
      if (v.mangia === undefined) return;
      const da = ORARI.pasto[0] + v.mangia * (ORARI.pasto[1] - ORARI.pasto[0] - 0.3), pasto = ora >= da && ora < da + 0.3;
      if (pasto && !v.aPranzo) { this.ab.ferma(f, true, 'mangia'); f.inMano = ['ciotola']; } else if (!pasto && v.aPranzo) this.lavora(f);
      v.aPranzo = pasto;
    }
  }

  /* --- chi compra --- */
  bancoLibero(f, raggio = 170) {
    const l = this.banchi.filter(b => !b.chi && b !== f.vq.ultimo && distanza(b, f) < raggio).sort((a, b) => distanza(a, f) - distanza(b, f)).slice(0, raggio > 200 ? 60 : 8);
    return l.length ? this.R.scegli(l) : null;
  }
  occupa(f, b) { this.libera(f); b.chi = f; f.vq.banco = b; }
  libera(f) { const b = f.vq.banco; if (b) { b.chi = null; f.vq.ultimo = b; f.vq.banco = null; } }
  compra(f) { f.vq.fa = 'compra'; f.vq.fermate = (f.vq.fermate || 0) + 1; f.vq.fino = this.t + this.R.tra(14, 45); f.punti = null; f.meta = f.vq.banco; this.ab.ferma(f, true, this.R.scegli(COMPRA)); }

  /** Si cammina fino a un posto; poi si fa «poi». Falso se non c'è strada. */
  manda(f, posto, poi, opz = {}) {
    // chi è già per strada parte dal tratto su cui sta; chi è fermo a un banco o su una porta, da lì
    const via = this.vie.cammino(f.vq.da || { x: f.x, z: f.z }, posto, opz);
    if (!via) return false;
    f.vq.da = null; f.meta = null; f.dirLavoro = undefined;
    this.ab.segui(f, via, poi);
    return true;
  }
  versoCasa(f, poi) {
    const l = this.porte.filter(p => { const d = distanza(p, f); return d > 8 && d < 110; });
    for (let k = 0; k < 4 && l.length; k++) {
      const p = this.R.scegli(l);
      if (this.manda(f, p, () => { this.nascondi(f, true); this.ab.ferma(f, true, 'fermo'); f.vq.fa = 'casa'; f.vq.da = p; f.vq.fino = this.t + this.R.tra(10, 50); poi?.(); })) { f.vq.fa = 'va a casa'; return true; }
    }
    return false;
  }
  esceDiCasa(f) {
    // di casa si esce da una porta: quella dove si era entrati, o una vicina al centro
    if (!f.vq.da) { f.vq.da = this.R.scegli(this.porte); }
    f.x = f.vq.da.x; f.z = f.vq.da.z; f.inizio = false;
    this.nascondi(f, false); this.ab.ferma(f, false); f.vq.fermate = 0; f.vq.fa = null;
    if (f.vq.ruolo === 'passante' || f.vq.ruolo === 'mulattiere') this.passeggia(f);
  }
  passeggia(f) { const p = this.vie.aggancia(f.x, f.z), da = f.vq.da || { x: f.x, z: f.z }; const via = this.vie.cammino(da, { ...p, aggancio: p }, { strada: true }); f.vq.da = null; f.vq.fa = null; f.meta = null; if (via && via.length > 1) this.ab.segui(f, via, () => this.ab.torna(f, p)); else this.ab.torna(f, p); }

  /** Che cosa fa adesso chi ha finito quello che stava facendo. */
  cura(f) {
    const v = f.vq, { R, ab } = this;
    if (f.conversa || v.incontro) return;
    const fuori = this.attivo(f, this.ora);
    if (v.fa === 'casa') { if (fuori && this.t > v.fino) this.esceDiCasa(f); else return; }
    if (v.fa === 'compra' || v.fa === 'scarica') {
      if (this.t < v.fino && fuori) return;
      const b = v.banco; if (b) v.da = b;
      this.libera(f); if (v.fa === 'scarica') f.inMano = [];
      v.fa = null; ab.ferma(f, false);
      if (v.ruolo === 'mulattiere') { v.da = null; ab.torna(f, this.vie.aggancia(f.x, f.z)); v.prossima = this.t + R.tra(40, 120); return; }
      if (v.ruolo === 'portatore' && this.versoCasa(f)) return;
    }
    if (v.fa || v.prossima > this.t) return;            // è per strada, o ha appena cercato qualcosa da fare
    if (!fuori) { if (!this.versoCasa(f)) { v.prossima = this.t + 15; if (v.da || f.sulGrafo === false) this.passeggia(f); } return; }
    if (v.ruolo === 'spesa') {
      const b = this.oraDiSpesa() && (v.fermate || 0) < 3 ? this.bancoLibero(f) : null;
      if (b) { this.occupa(f, b); if (this.manda(f, b, () => this.compra(f))) { v.fa = 'va al banco'; return; } this.libera(f); }
      if ((v.fermate || 0) >= 2 && this.versoCasa(f)) return;
      v.fermate = 0; v.prossima = this.t + R.tra(10, 30);
    } else if (v.ruolo === 'portatore') {
      const b = this.oraDiSpesa() ? this.bancoLibero(f) : null;
      if (b) {
        this.occupa(f, b); f.inMano = [v.carico];
        if (this.manda(f, b, () => { v.fa = 'scarica'; v.fino = this.t + R.tra(5, 9); f.punti = null; f.meta = b; ab.ferma(f, true, 'solleva'); })) { v.fa = 'porta'; return; }
        this.libera(f); f.inMano = [];
      }
      v.prossima = this.t + R.tra(10, 30);
    } else if (v.ruolo === 'mulattiere') {
      const l = this.oraDiSpesa() ? this.banchi.filter(b => distanza(b, f) < 260) : [];
      const b = l.length ? R.scegli(l) : null;
      if (b && this.manda(f, b, () => { v.fa = 'scarica'; v.fino = this.t + R.tra(12, 25); f.punti = null; ab.ferma(f, true, 'solleva'); }, { strada: true })) { v.fa = 'porta'; return; }
      v.prossima = this.t + R.tra(20, 60);
    }
    // se non c'era niente da fare e si è fuori dalle strade, ci si torna
    if (v.da || f.sulGrafo === false) this.passeggia(f);
  }

  /* --- chi si incontra --- */
  cercaIncontri(cam) {
    if (this.incontri.length >= 8) return;
    const vicini = this.mobili.filter(f => !f.fermo && !f.nascosto && !f.conduce && !f.vq.incontro && f.vq.ruolo !== 'portatore' && !(f.vq.pausa > this.t) && f.inizio && Math.hypot(f.x - cam.x, f.z - cam.z) < 75);
    for (let i = 0; i < vicini.length; i++) for (let j = i + 1; j < vicini.length; j++) {
      const a = vicini[i], b = vicini[j], d = distanza(a, b);
      if (d > 2.6 || d < 0.7) continue;
      // ci si ferma se ci si viene incontro, non se uno segue l'altro
      if (Math.cos(a.dir - b.dir) > 0.2) continue;
      const riprova = this.t + this.R.tra(15, 40);
      if (!this.R.vero(0.4)) { a.vq.pausa = b.vq.pausa = riprova; continue; }
      const cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2, ux = (b.x - a.x) / d, uz = (b.z - a.z) / d;
      const pa = { x: cx - ux * 0.6, z: cz - uz * 0.6, dir: Math.atan2(ux, uz) }, pb = { x: cx + ux * 0.6, z: cz + uz * 0.6, dir: Math.atan2(-ux, -uz) };
      if (!this.ab.griglia.percorribile(pa.x, pa.z) || !this.ab.griglia.percorribile(pb.x, pb.z)) continue;
      const s = this.R.scegli(SALUTI), inc = { a, b, parlano: this.t + 2.7, fino: this.t + this.R.tra(9, 24), detto: false };
      a.vq.incontro = b.vq.incontro = inc; a.guardaChi = b; b.guardaChi = a; a.meta = pa; b.meta = pb;
      this.ab.ferma(a, true, s[0]); this.ab.ferma(b, true, s[1]);
      this.incontri.push(inc);
      return;
    }
  }
  sciogli(i) { i.discorso?.finisce(); i.a.guardaChi = i.b.guardaChi = null; for (const f of [i.a, i.b]) { f.meta = null; f.vq.incontro = null; f.vq.pausa = this.t + this.R.tra(40, 90); this.ab.ferma(f, false); } }

  aggiorna(dt, ora, cam) {
    // il cursore dell'ora, una scena del racconto, un nuovo giorno: ognuno va direttamente al suo posto
    if (this.lavoro && Math.abs(ora - this.ora) > 0.02) this.assesta(ora);
    this.ora = ora; this.t += dt;
    this.incontri = this.incontri.filter(i => {
      if (this.t > i.fino) { this.sciogli(i); return false; }
      if (!i.detto && this.t > i.parlano) { i.detto = true; i.discorso = new Discorso(this.ab, [i.a, i.b], this.R); }
      i.discorso?.aggiorna(this.t);
      return true;
    });
    if (this.t > this.prossimoIncontro) { this.prossimoIncontro = this.t + 0.4; this.cercaIncontri(cam); }
    if (!this.lavoro) return;
    // poche decisioni per fotogramma: cercare una strada costa
    const chi = this.chi ||= [...this.alLavoro, ...this.mobili], fine = performance.now() + 2;
    for (let k = 0; k < 24 && performance.now() < fine; k++) {
      const f = chi[this.giro = (this.giro + 1) % chi.length];
      if (f.vq.ruolo === 'bottega') this.curaLavoro(f); else this.cura(f);
    }
  }

  /** Che cosa sta facendo la gente, per le prove: { lavora: 30, … }. */
  conta() { const c = {}; for (const f of [...(this.alLavoro || []), ...this.mobili]) { const k = `${f.vq.ruolo}: ${f.vq.incontro ? 'incontro' : f.vq.fa || 'passeggia'}`; c[k] = (c[k] || 0) + 1; } return c; }
}
