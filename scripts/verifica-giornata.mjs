/* =====================================================================
   LA GIORNATA DEGLI ABITANTI, PROVATA SENZA DISEGNARE — in npm run verifica

   Costruisce la pianta del 10 febbraio come verifica.mjs, mette in città
   figure finte (senza maglie: contano solo i passi) e fa passare la
   giornata intera, dall'alba al tramonto. Controlla che:
   - dalle 8 alle 16 ogni artigiano con cui si parla sia al suo posto;
   - prima dell'alba e dopo il tramonto non lavori nessuno;
   - qualcuno compri, qualcuno porti merci, qualcuno si incontri;
   - nessuno resti fermo per strada senza niente da fare;
   - la gente giri intorno a botti, carri e panche, e nessuno lavori o compri lì dentro.
   ===================================================================== */
import { AnimationClip, Object3D } from 'three';
import { readFileSync } from 'node:fs';
import { FIUME, STRADE } from '../src/dati/osm.js';
import { strade1216 } from '../src/dati/strade-1216.js';
import { TRACCIATO, dentroTracciato } from '../src/dati/cerchia.js';
import { FIUME as C_FIUME, Griglia, PIAZZA, STRADA } from '../src/mondo/griglia.js';
import { Cantiere } from '../src/mondo/cantiere.js';
import { costruisciMonumenti } from '../src/mondo/monumenti.js';
import { soloIndice } from '../src/mondo/modelli.js';
import { lottizza } from '../src/mondo/edifici.js';
import { apriCasaBottega } from '../src/mondo/casa-bottega.js';
import { costruisciMura, costruisciPalizzata } from '../src/mondo/mura.js';
import { costruisciBorghi } from '../src/mondo/fondale.js';
import { costruisciMestieri, figureDeiMestieri, grigliaDeiMestieri, postiDiChiCompra, VIE_MERCATO } from '../src/mondo/mestieri.js';
import { segnaStradeVive, stradeVive } from '../src/mondo/strade-vive.js';
import { GIORNATE } from '../src/dati/giornate.js';
import { ARTIGIANI } from '../src/dati/artigiani.js';
import { Abitanti } from '../src/mondo/abitanti.js';
import { ORARI, PASSO_OROLOGIO, VitaQuotidiana, bottegaAperta, gentePerOra, turno } from '../src/mondo/vita-quotidiana.js';

const leggi = f => JSON.parse(readFileSync(new URL('../public/' + f, import.meta.url), 'utf8'));
const errori = [];

// gli orari, da soli
for (let r = 0; r < 1; r += 0.01) {
  const v = turno(r);
  if (v.esce >= ORARI.pieno[0] || v.smette <= ORARI.pieno[1]) errori.push(`turno(${r.toFixed(2)}): fuori dall'orario pieno`);
  if (!bottegaAperta(r, ORARI.pieno[0]) || !bottegaAperta(r, ORARI.pieno[1]) || bottegaAperta(r, 6.5) || bottegaAperta(r, 17.5)) errori.push(`bottegaAperta(${r.toFixed(2)}): orario sbagliato`);
}
for (let h = 0; h <= 24; h += 0.1) if (!(gentePerOra(h) >= 0 && gentePerOra(h) <= 1)) errori.push(`gentePerOra(${h})`);

// la pianta
soloIndice(leggi('monumenti/indice.json'));
const griglia = new Griglia(-1100, 1100);
griglia.poligono(FIUME, C_FIUME);
const strade = strade1216(STRADE);
for (const s of strade) if (s.area) griglia.poligono(s.punti, PIAZZA, false); else griglia.spezzata(s.punti, s.larghezza, STRADA, false);
const cant = new Cantiere(), X = TRACCIATO.map(p => p[0]), Z = TRACCIATO.map(p => p[1]);
costruisciMonumenti(cant, griglia); costruisciMura(cant, griglia);
const lotti = lottizza(griglia, strade.filter(s => !s.fuori), { dentro: dentroTracciato, riquadro: [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z)], riempimento: 28000 });
const borghi = costruisciBorghi(cant, griglia, strade); costruisciPalizzata(cant, griglia);
apriCasaBottega(cant, griglia, lotti);
costruisciMestieri(cant, griglia, lotti, strade);
grigliaDeiMestieri(griglia, false);
// botti, carri, panche e casse di un giorno di lavoro (mondo/strade-vive.js): la gente deve girarci intorno
const vive = stradeVive({ lotti, borghi, strade, griglia });
segnaStradeVive(griglia, vive, false);
const INGOMBRO = 8, dentro = (x, z) => griglia.get(x, z) === INGOMBRO;

// le figure finte: i ruoli, le stature e i tempi dei movimenti sono quelli veri
const infoMov = leggi('vita/gente/movimenti.json'), G = GIORNATE.febbraio, M = figureDeiMestieri(G, true);
const clip = Object.fromEntries(Object.entries(infoMov).map(([n, i]) => [n, new AnimationClip(n, i.durata, [])]));
const varianti = leggi('vita/gente/1216/figure.json').map(info => ({ info, scene: new Object3D(), clip, scala: 1 }));
const mulo = { nome: 'mulo', scene: new Object3D(), clip: { passo: new AnimationClip('passo', 1, []), fermo: new AnimationClip('fermo', 1, []) }, info: { passo: { velocita: 1.2 } } };
const ab = new Abitanti(new Object3D(), strade, griglia, () => 0, { modelli: { varianti, infoMov }, animali: { mulo }, numero: 420, numeroAnimali: 25, centro: { x: 60, z: -210, r: 215, parte: 0.4 }, raggio: 5000, extra: VIE_MERCATO, gruppi: G.gruppi, fermi: M.fermi, seduti: M.seduti });
let ora = 6.5;
const inizio = performance.now();
const vita = new VitaQuotidiana(ab, { lavoro: true, lotti, banchi: postiDiChiCompra(G), ora });
console.log(`giornata: ${vita.alLavoro.length} al lavoro su ${M.fermi.length + M.seduti.length}, ${vita.banchi.length} posti per chi compra, ${vita.porte.length} porte di casa, pronti in ${(performance.now() - inizio).toFixed(0)} ms`);
for (const id of Object.keys(ARTIGIANI)) if (!vita.alLavoro.some(f => f.artigiano === id)) errori.push(`giornata: «${id}» non ha una casa da cui andare al lavoro`);

// passa la giornata, a dieci fotogrammi al secondo, guardando dal mercato
for (const f of [...M.fermi, ...M.seduti]) if (dentro(f.x, f.z)) errori.push(`giornata: ${f.artigiano || 'uno al banco'} sta dentro un oggetto della strada (${f.x.toFixed(1)}, ${f.z.toFixed(1)})`);
for (const b of vita.banchi) if (dentro(b.x, b.z)) errori.push(`giornata: chi compra finisce dentro un oggetto della strada (${b.x.toFixed(1)}, ${b.z.toFixed(1)})`);
let campioni = 0, sopra = 0;
const cam = { x: 60, z: -350 }, dt = 0.1, visto = {}, fermi = new Map(), oziosi = new Set();
let lento = 0, incontri = 0, prima = 0, passo = 0;
for (; ora < G.oraMax; ora += dt * PASSO_OROLOGIO) {
  const t = performance.now();
  vita.aggiorna(dt, ora, cam); const t1 = performance.now() - t;
  ab.aggiorna(dt, cam); lento = Math.max(lento, t1);
  if (vita.incontri.length > prima) incontri += vita.incontri.length - prima; prima = vita.incontri.length;
  if (passo++ % 50) continue;
  for (const k of Object.keys(vita.conta())) visto[k] = (visto[k] || 0) + 1;
  for (const f of vita.alLavoro) {
    if (ora >= ORARI.pieno[0] && ora <= ORARI.pieno[1] && f.vq.fa !== 'lavora') errori.push(`giornata: ${f.artigiano || 'uno al banco'} alle ${ora.toFixed(2)} non è al suo posto (${f.vq.fa})`);
    if ((ora < 6.6 || ora > 17.5) && f.vq.fa === 'lavora') errori.push(`giornata: ${f.artigiano || 'uno al banco'} lavora alle ${ora.toFixed(2)}`);
  }
  for (const f of vita.mobili) {
    if (!f.nascosto) { campioni++; if (dentro(f.x, f.z)) sopra++; }
    const p = fermi.get(f);
    if (f.nascosto || f.fermo || !p || Math.hypot(p.x - f.x, p.z - f.z) > 0.5) fermi.set(f, { x: f.x, z: f.z, t: vita.t });
    else if (vita.t - p.t > 30) oziosi.add(`${f.vq.ruolo} ${f.vq.fa} a ${f.x.toFixed(0)}, ${f.z.toFixed(0)}`);
  }
}
for (const k of ['spesa: compra', 'spesa: va a casa', 'portatore: porta', 'portatore: scarica', 'mulattiere: scarica', 'bottega: va', 'bottega: torna']) if (!visto[k]) errori.push(`giornata: in tutto il giorno nessuno fa «${k}»`);
if (incontri < 20) errori.push(`giornata: solo ${incontri} incontri per strada`);
if (oziosi.size) errori.push(`giornata: ${oziosi.size} persone bloccate per strada: ${[...oziosi].slice(0, 5).join(' · ')}`);
console.log(`giornata: ${incontri} incontri vicino a chi guarda, il fotogramma più lento ${lento.toFixed(0)} ms`);
console.log(`giornata: ${vive.oggetti.length} oggetti per strada; la gente ci passa sopra nello ${(100 * sopra / campioni).toFixed(2)} % dei casi`);
if (sopra > campioni * 0.005) errori.push(`giornata: la gente attraversa gli oggetti per strada (${sopra} volte su ${campioni})`);
if (errori.length) { console.error([...new Set(errori)].slice(0, 25).map(e => '✗ ' + e).join('\n')); process.exit(1); }
console.log('✓ la giornata degli abitanti funziona dall\'alba al tramonto');
