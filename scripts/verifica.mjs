/* =====================================================================
   VERIFICA DEI DATI DELLA CITTÀ — npm run verifica

   Costruisce la pianta del suolo come fa la città (strade, monumenti,
   case), senza disegnare niente, e controlla:
   - che ogni luogo con una scheda si possa raggiungere a piedi dal punto
     d'ingresso della città, passando per le strade e le porte;
   - che ogni scena del copione con una vista punti a un luogo esistente,
     a una giornata esistente, e che il punto di vista sia percorribile;
   - che ogni nota citata da una scena abbia un tipo valido.
   Esce con codice 1 se qualcosa non va.
   ===================================================================== */

import { FIUME, STRADE } from '../src/dati/osm.js';
import { strade1216 } from '../src/dati/strade-1216.js';
import { AVVISI, TRACCIATO, dentroTracciato } from '../src/dati/cerchia.js';
import { LUOGHI } from '../src/dati/luoghi.js';
import { GIORNATE } from '../src/dati/giornate.js';
import { SCENE, TIPI_NOTA } from '../src/dati/scene.js';
import { COPIONE } from '../src/dati/copione.js';
import { DOMANDE, TAPPE } from '../src/dati/visita.js';
import { percorso } from '../src/mondo/percorso.js';
import { DOMANDE_EN, LUOGHI_EN, OGGI_EN, TAPPE_EN } from '../src/dati/inglese.js';
import { COLORI_RESTA, OGGI_LUOGHI } from '../src/dati/oggi-luoghi.js';
import { EDIFICI_OGGI, RIQUADRO_OGGI } from '../src/dati/oggi.js';
import { FIUME as C_FIUME, Griglia, PIAZZA, STRADA } from '../src/mondo/griglia.js';
import { Cantiere } from '../src/mondo/cantiere.js';
import { costruisciMonumenti } from '../src/mondo/monumenti.js';
import { soloIndice } from '../src/mondo/modelli.js';
import { SALITE } from '../src/mondo/salite.js';
import { apriCasaBottega } from '../src/mondo/casa-bottega.js';
import { trovaCammino } from '../src/mondo/cammino.js';
import { STANZE } from '../src/dati/stanze.js';
import { costruisciCampi } from '../src/mondo/campi.js';
import { Griglia as G2 } from '../src/mondo/griglia.js';
import { lottizzaCampi, segnaRecinti, stagioneDi, TIPI_CAMPO } from '../src/mondo/campagna.js';
import { segnaStradeVive, stradeVive } from '../src/mondo/strade-vive.js';
import { segnaArredo, vitaDiStrada } from '../src/mondo/vita.js';
import { readFileSync } from 'node:fs';
import { lottizza } from '../src/mondo/edifici.js';
import { costruisciMura, costruisciPalizzata } from '../src/mondo/mura.js';
import { costruisciBorghi } from '../src/mondo/fondale.js';
import { costruisciMestieri, grigliaDeiMestieri } from '../src/mondo/mestieri.js';
import { ARTIGIANI, GRUPPI_ARTIGIANI } from '../src/dati/artigiani.js';
import { APERTURA, CHIUSURA, DURATE, GIORNATA_PERCORSO, TAPPE_BOTTEGHE, tappeDi } from '../src/dati/percorso-botteghe.js';
import { schedaBotteghe } from '../src/ui/scheda-botteghe.js';
import { EDIFICIO, FIUME as C_FIUME2, MONUMENTO } from '../src/mondo/griglia.js';

// i monumenti modellati in Blender cambiano la pianta (Santa Reparata si
// percorre dentro): qui non si caricano le maglie, ma si segna che ci sono,
// così la griglia è la stessa del browser
soloIndice(JSON.parse(readFileSync(new URL('../public/monumenti/indice.json', import.meta.url), 'utf8')));

const t0 = Date.now();
const griglia = new Griglia(-1100, 1100);
griglia.poligono(FIUME, C_FIUME);
const strade = strade1216(STRADE);
for (const s of strade) {
  if (s.area) griglia.poligono(s.punti, PIAZZA, false);
  else griglia.spezzata(s.punti, s.larghezza, STRADA, false);
}
const cant = new Cantiere();
costruisciMonumenti(cant, griglia);
costruisciMura(cant, griglia);
const RIQUADRO = [Math.min(...TRACCIATO.map(p => p[0])), Math.min(...TRACCIATO.map(p => p[1])), Math.max(...TRACCIATO.map(p => p[0])), Math.max(...TRACCIATO.map(p => p[1]))];
const lotti = lottizza(griglia, strade.filter(s => !s.fuori), { dentro: dentroTracciato, riquadro: RIQUADRO, riempimento: 28000 });
const casaBottega = apriCasaBottega(cant, griglia, lotti);
const borghi = costruisciBorghi(cant, griglia, strade);
// i banchi dei giorni di lavoro occupano la strada: la verifica li mette, così nessun punto di vista finisce sotto un banco
const mestieri = costruisciMestieri(cant, griglia, lotti, strade);
grigliaDeiMestieri(griglia, false);
costruisciPalizzata(cant, griglia);
// la campagna: i campi lungo le strade fuori porta, e le siepi e i graticci che fermano chi cammina (mondo/campagna.js)
const primaDeiCampi = griglia.c.slice();
const campagna = lottizzaCampi({ strade: strade.filter(s => s.fuori), griglia });
const cambiata = griglia.c.some((v, k) => v !== primaDeiCampi[k]);
const recinti = segnaRecinti(griglia, campagna);
// le strade vissute (mondo/strade-vive.js), come in un giorno di lavoro
const vive = stradeVive({ lotti, borghi, strade, griglia });
console.log(`strade vissute: ${vive.oggetti.length} oggetti (${segnaStradeVive(griglia, vive, false)} a terra), ${vive.animali.length} animali`);
// e l'arredo della vita di strada (?vita, mondo/vita.js): anche con quello ogni luogo deve restare raggiungibile
const vitaDati = vitaDiStrada({ lotti, borghi, strade, griglia, campi: campagna.campi, luoghi: LUOGHI.filter(l => (l.mondo || 'citta') === 'citta') });
const arredoSegnato = segnaArredo(griglia, vitaDati);
console.log(`vita di strada: ${vitaDati.arredo.length} oggetti (${arredoSegnato} a terra), ${vitaDati.gente.length} persone con un gesto`);
console.log(`pianta pronta in ${((Date.now() - t0) / 1000).toFixed(1)} s · ${strade.length} strade · ${lotti.length} lotti · ${borghi.length} case nei borghi`);
for (const a of AVVISI) console.warn('! ' + a);

// dove si arriva a piedi dal punto d'ingresso della città (main.js: 20, −46):
// una visita della griglia, cella per cella, come cammina chi gioca
const passabile = v => v !== EDIFICIO && v !== MONUMENTO && v !== C_FIUME2 && v !== 8 && v < 100;   // 8: siepi e graticci
const raggiunta = new Uint8Array(griglia.n * griglia.n);
{
  const coda = new Int32Array(griglia.n * griglia.n);
  let testa = 0, fine = 0;
  const k0 = griglia.i(-46) * griglia.n + griglia.i(20);
  raggiunta[k0] = 1; coda[fine++] = k0;
  while (testa < fine) {
    const k = coda[testa++], i = k % griglia.n, j = (k / griglia.n) | 0;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ii = i + di, jj = j + dj;
      if (ii < 0 || jj < 0 || ii >= griglia.n || jj >= griglia.n) continue;
      const kk = jj * griglia.n + ii;
      if (!raggiunta[kk] && passabile(griglia.c[kk])) { raggiunta[kk] = 1; coda[fine++] = kk; }
    }
  }
}
const aPiedi = (x, z) => raggiunta[griglia.i(z) * griglia.n + griglia.i(x)] === 1;

// Campi, il luogo a parte (?luogo=campi): la sua pianta, come la costruisce il browser
const grigliaCampi = new G2();
costruisciCampi(null, grigliaCampi);
const pianta = x => (x?.mondo || 'citta') === 'campi' ? grigliaCampi : griglia;

const errori = [];

/** Il punto percorribile più vicino entro r metri, come fa la città quando ti porta a un luogo. */
function vicinoPercorribile(g, x, z, r = 40) {
  if (g.percorribile(x, z)) return 0;
  for (let d = 1; d <= r; d += 1) for (let a = 0; a < Math.PI * 2; a += Math.PI / 16)
    if (g.percorribile(x + Math.cos(a) * d, z + Math.sin(a) * d)) return d;
  return null;
}

/** Come vicinoPercorribile, ma il punto deve anche essere collegato all'ingresso. */
function vicinoRaggiunto(x, z, r = 40) {
  for (let d = 0; d <= r; d += 1) for (let a = 0; a < Math.PI * 2; a += Math.PI / 16)
    if (griglia.percorribile(x + Math.cos(a) * d, z + Math.sin(a) * d) && aPiedi(x + Math.cos(a) * d, z + Math.sin(a) * d)) return d;
  return null;
}

for (const l of LUOGHI) {
  if (l.epoca === '1300') continue;            // i luoghi del 1300 li controlla verifica-1300.mjs
  const campi = (l.mondo || 'citta') === 'campi';
  const d = campi ? vicinoPercorribile(pianta(l), l.pos[0], l.pos[1]) : vicinoRaggiunto(l.pos[0], l.pos[1]);
  if (d === null) errori.push(`luogo «${l.nome}»: nessun punto ${campi ? 'percorribile' : 'raggiungibile a piedi dall\'ingresso'} entro 40 m da ${l.pos}`);
}

// i piani alti (mondo/salite.js): ogni scala si prende a piedi, dalla strada fino in cima, e ogni stanza ha la sua scheda in due lingue
for (const n of ['amidei', 'casa-bottega']) if (!SALITE.some(s => s.nome === n)) errori.push(`salite: «${n}» non ha i piani alti`);
if (!casaBottega) errori.push('casa con bottega: su Calimala non c\'è il lotto del modello');
for (const s of SALITE) {
  if (s.scale.length !== s.piani.length) errori.push(`salita ${s.nome}: ${s.scale.length} scale per ${s.piani.length} piani`);
  if (!griglia.percorribile(...s.scale[0]) || !aPiedi(...s.scale[0])) errori.push(`salita ${s.nome}: la prima scala non si raggiunge dalla strada`);
  s.piani.forEach((p, k) => {
    for (const q of [s.arrivi[k], s.scale[k + 1]]) if (q && !p.griglia.percorribile(...q)) errori.push(`salita ${s.nome}, ${p.id}: non si sta in piedi accanto alla scala (${q.map(v => v.toFixed(1))})`);
    if (s.scale[k + 1] && !trovaCammino(p.griglia, s.arrivi[k], s.scale[k + 1])) errori.push(`salita ${s.nome}, ${p.id}: non si va da una scala all'altra`);
    const st = STANZE[p.id];
    if (!st) errori.push(`salita ${s.nome}: la stanza ${p.id} non ha una scheda`);
    else if (!st.fonti.length || ['nome', 'testo', 'luogo', 'forma'].some(c => !st.en[c])) errori.push(`stanza ${p.id}: scheda incompleta`);
  });
  console.log(`salita ${s.nome}: ${s.piani.map(p => p.id).join(', ')}`);
}

const ids = new Set(LUOGHI.map(l => l.id));
const idScene = new Set();
for (const s of SCENE) {
  if (idScene.has(s.id)) errori.push(`scena ${s.id}: codice ripetuto`);
  idScene.add(s.id);
  const c = COPIONE[s.id];
  if (!c) { errori.push(`scena ${s.id}: non c'è nel copione (rigenera con node scripts/copione-estrai.mjs)`); continue; }
  if (s.giornata && !GIORNATE[s.giornata]) errori.push(`scena ${s.id}: giornata «${s.giornata}» inesistente`);
  if (s.luogo && !ids.has(s.luogo)) errori.push(`scena ${s.id}: luogo «${s.luogo}» inesistente`);
  if (!s.fuori && !s.luogo) errori.push(`scena ${s.id}: né un luogo né il motivo per cui è fuori dalla città`);
  if (s.vista && !s.giornata) errori.push(`scena ${s.id}: una vista senza giornata`);
  for (const n of c.note) if (!TIPI_NOTA[n.tipo]) errori.push(`scena ${s.id}, nota ${n.id}: tipo «${n.tipo}» sconosciuto`);
  if (s.vista && !s.vista.volo && !pianta(s).percorribile(s.vista.x, s.vista.z)) errori.push(`scena ${s.id}: la vista (${s.vista.x}, ${s.vista.z}) non è percorribile`);
  else if (s.vista && !s.vista.volo && (s.mondo || 'citta') === 'citta' && !aPiedi(s.vista.x, s.vista.z)) errori.push(`scena ${s.id}: la vista (${s.vista.x}, ${s.vista.z}) non si raggiunge a piedi dall'ingresso`);
  if (s.luogo && ids.has(s.luogo) && (LUOGHI.find(l => l.id === s.luogo).mondo || 'citta') !== (s.mondo || 'citta')) errori.push(`scena ${s.id}: il luogo è in un altro mondo`);
}

// l'inglese (dati/inglese.js): ogni scheda, tappa e domanda italiana ha la sua traduzione
for (const l of LUOGHI) if (!l.gruppo && !LUOGHI_EN[l.id]) errori.push(`inglese: manca la scheda «${l.id}»`);
for (const k of Object.keys(LUOGHI_EN)) if (!LUOGHI.some(l => l.id === k)) errori.push(`inglese: la scheda «${k}» non corrisponde a nessun luogo`);
if (TAPPE_EN.length !== TAPPE.length) errori.push(`inglese: ${TAPPE_EN.length} tappe tradotte su ${TAPPE.length}`);
if (DOMANDE_EN.length !== DOMANDE.length) errori.push(`inglese: ${DOMANDE_EN.length} domande tradotte su ${DOMANDE.length}`);
DOMANDE_EN.forEach((d, k) => { if (d.risposte.length !== DOMANDE[k].risposte.length) errori.push(`inglese: la domanda ${k + 1} ha un numero diverso di risposte`); });

// la Firenze di oggi (dati/oggi-luoghi.js, dati/oggi.js): ogni luogo della città dice che cosa ne resta, in due lingue
for (const l of LUOGHI) if (!l.gruppo && !l.epoca && (l.mondo || 'citta') === 'citta' && !OGGI_LUOGHI[l.id]) errori.push(`oggi: il luogo «${l.id}» non dice che cosa ne resta`);
for (const [k, o] of Object.entries(OGGI_LUOGHI)) {
  if (!ids.has(k)) errori.push(`oggi: la scheda «${k}» non corrisponde a nessun luogo`);
  if (!COLORI_RESTA[o.resta]) errori.push(`oggi: «${k}» ha un valore di «resta» sconosciuto: ${o.resta}`);
  if (!OGGI_EN[k]) errori.push(`oggi: manca l'inglese di «${k}»`);
}
for (const k of Object.keys(OGGI_EN)) if (!OGGI_LUOGHI[k]) errori.push(`oggi: l'inglese di «${k}» non corrisponde a nessuna scheda`);
const [ox0, oz0, ox1, oz1] = RIQUADRO_OGGI;
for (const o of EDIFICI_OGGI) {
  if (!(o.h > 0) || o.p.length < 3) errori.push(`oggi: volume dell'edificio ${o.e} non valido`);
  const fuori = o.p.reduce((a, v) => a + v[0], 0) / o.p.length;
  if (fuori < ox0 - 60 || fuori > ox1 + 60) errori.push(`oggi: volume dell'edificio ${o.e} fuori dal riquadro`);
}
if (oz0 >= oz1 || ox0 >= ox1) errori.push('oggi: riquadro non valido');

// la visita guidata: ogni tappa in un luogo che esiste, da un punto dove si può stare
// la visita guidata nell'app: tra una tappa e la successiva c'è un percorso a piedi per le strade (mondo/percorso.js)
for (let k = 1; k < TAPPE.length; k++) {
  const a = TAPPE[k - 1].vista, b = TAPPE[k].vista;
  if (!b.volo && !percorso(griglia, [a.x, a.z], [b.x, b.z])) errori.push(`visita: nessun percorso a piedi dalla tappa ${k} alla ${k + 1}`);
}
TAPPE.forEach((t, k) => {
  if (t.luogo && !ids.has(t.luogo)) errori.push(`visita, tappa ${k + 1}: luogo «${t.luogo}» inesistente`);
  if (!t.vista.volo && !griglia.percorribile(t.vista.x, t.vista.z)) errori.push(`visita, tappa ${k + 1}: la vista (${t.vista.x}, ${t.vista.z}) non è percorribile`);
  else if (!t.vista.volo && !aPiedi(t.vista.x, t.vista.z)) errori.push(`visita, tappa ${k + 1}: la vista non si raggiunge a piedi dall'ingresso`);
});

// la campagna coltivata lungo le strade fuori porta (mondo/campagna.js): i campi ci sono, stanno solo su
// terreno libero fuori dalla cerchia, non cambiano la pianta del suolo, e ogni giornata ha la sua stagione
{
  if (campagna.campi.length < 100) errori.push(`campagna: solo ${campagna.campi.length} campi lungo le strade fuori porta`);
  if (cambiata) errori.push('campagna: la lottizzazione dei campi ha cambiato la pianta del suolo');
  if (!recinti) errori.push('campagna: nessuna siepe e nessun graticcio sulla pianta del suolo');
  let fuoriPosto = 0;
  for (const c of campagna.campi) {
    if (!TIPI_CAMPO.includes(c.tipo) || !c.tipo) errori.push(`campagna: il campo ${c.n} ha un tipo sconosciuto «${c.tipo}»`);
    for (let a = 1; a < c.w; a += 3) for (let b = c.b0 + 1; b < c.b1; b += 3) {
      const x = c.ox + c.ux * a + c.vx * b, z = c.oz + c.uz * a + c.vz * b;
      if (campagna.di(x, z) === c && ((griglia.get(x, z) !== 0 && griglia.get(x, z) !== 8) || dentroTracciato(x, z))) fuoriPosto++;
    }
  }
  if (fuoriPosto) errori.push(`campagna: ${fuoriPosto} punti dei campi stanno su una strada, su una casa o dentro la cerchia`);
  for (const g of Object.values(GIORNATE)) if (!['inverno', 'primavera', 'maggio', 'estate'].includes(stagioneDi(g.doy))) errori.push(`campagna: la giornata «${g.id}» non ha una stagione`);
  console.log(`campagna: ${recinti} pezzi di siepe e di graticcio fermano chi cammina · ${campagna.campi.length} campi lungo le strade fuori porta (${TIPI_CAMPO.filter(Boolean).map(t => campagna.campi.filter(c => c.tipo === t).length + ' ' + t).join(', ')})`);
}

// gli artigiani (dati/artigiani.js): ognuno ha un posto in città che si raggiunge a piedi, e ogni risposta è in due
// lingue, con il suo livello e la sua fonte
{
  const testo = c => Array.isArray(c) && c.length === 2 && c.every(v => typeof v === 'string' && v.trim());
  for (const [id, a] of Object.entries(ARTIGIANI)) {
    const m = mestieri.artigiani.filter(x => x.id === id);
    if (m.length !== 1) { errori.push(`artigiani: «${id}» è in città ${m.length} volte invece di una`); continue; }
    const d = vicinoRaggiunto(...m[0].davanti, 3);
    if (d === null) errori.push(`artigiani: davanti a «${id}» non ci si arriva a piedi`);
    if (!GRUPPI_ARTIGIANI[a.gruppo]) errori.push(`artigiani: «${id}» ha un gruppo sconosciuto`);
    if (!testo(a.nome) || !testo(a.saluto)) errori.push(`artigiani: a «${id}» manca il nome o il saluto in una lingua`);
    if (a.domande.length < 3) errori.push(`artigiani: «${id}» ha meno di tre domande`);
    a.domande.forEach((q, k) => {
      if (!testo(q.d) || !testo(q.r)) errori.push(`artigiani: «${id}», domanda ${k + 1}: manca una lingua`);
      if (!['documentato', 'dedotto', 'ipotesi'].includes(q.livello)) errori.push(`artigiani: «${id}», domanda ${k + 1}: livello «${q.livello}»`);
      if (!q.fonte?.trim() || q.fonte.includes('undefined')) errori.push(`artigiani: «${id}», domanda ${k + 1}: senza fonte`);
    });
  }
  for (const m of mestieri.artigiani) if (!ARTIGIANI[m.id]) errori.push(`artigiani: «${m.id}» lavora in città ma non ha niente da dire`);
  console.log(`artigiani: ${mestieri.artigiani.length} al lavoro, ${Object.values(ARTIGIANI).reduce((n, a) => n + a.domande.length, 0)} risposte con livello e fonte`);
}

// il percorso tra le botteghe (dati/percorso-botteghe.js): ogni domanda poggia su una risposta di un artigiano della
// tappa, i minuti tornano, da una tappa all'altra si può andare a piedi, e le tracce non finiscono sulla scheda degli studenti
{
  const testo = c => Array.isArray(c) && c.length === 2 && c.every(v => typeof v === 'string' && v.trim());
  const dove = id => mestieri.artigiani.find(x => x.id === id)?.davanti;
  if (GIORNATE[GIORNATA_PERCORSO.id]?.festa !== false) errori.push('percorso: la giornata non è di lavoro');
  if (!aPiedi(APERTURA.vista.x, APERTURA.vista.z)) errori.push('percorso: l\'apertura non si raggiunge a piedi');
  for (const c of [APERTURA.titolo, APERTURA.testo, APERTURA.compito, CHIUSURA.titolo, CHIUSURA.testo, CHIUSURA.compito, CHIUSURA.domanda]) if (!testo(c)) errori.push('percorso: apertura o chiusura senza una lingua');
  for (const tp of TAPPE_BOTTEGHE) {
    if (!testo(tp.titolo) || !testo(tp.guarda) || !tp.chi.length || tp.domande.length !== 2) errori.push(`percorso, ${tp.id}: tappa incompleta`);
    for (const c of tp.chi) if (!ARTIGIANI[c] || !dove(c)) errori.push(`percorso, ${tp.id}: l'artigiano «${c}» non è in città`);
    for (const d of tp.domande) {
      if (!testo(d.q) || !testo(d.r)) errori.push(`percorso, ${tp.id}: una domanda o una traccia senza una lingua`);
      if (!tp.chi.includes(d.da[0]) || !ARTIGIANI[d.da[0]]?.domande[d.da[1]]) errori.push(`percorso, ${tp.id}: la domanda rimanda a ${d.da}, che non c'è`);
    }
  }
  if (!errori.length) for (const [k, D] of Object.entries(DURATE)) {
    const tappe = tappeDi(k), minuti = D.apertura + D.tappa * tappe.length + D.chiusura;
    if (minuti !== D.minuti) errori.push(`percorso ${k}: ${minuti} minuti invece di ${D.minuti}`);
    for (let i = 1; i < tappe.length; i++) if (!percorso(griglia, dove(tappe[i - 1].chi[0]), dove(tappe[i].chi[0]))) errori.push(`percorso ${k}: nessuna strada fino a «${tappe[i].id}»`);
    for (const lg of [0, 1]) {
      const studenti = schedaBotteghe({ durata: k, docente: false, lg }), docente = schedaBotteghe({ durata: k, docente: true, lg });
      if ((studenti + docente).includes('undefined')) errori.push(`percorso ${k}: una scheda ha un campo vuoto`);
      for (const d of tappe.flatMap(x => x.domande)) {
        const r = d.r[lg].split(/[&<>"]/)[0];
        if (studenti.includes(r)) errori.push(`percorso ${k}: la traccia «${r.slice(0, 40)}…» è sulla scheda degli studenti`);
        if (!docente.includes(r)) errori.push(`percorso ${k}: la traccia «${r.slice(0, 40)}…» manca dalla scheda del docente`);
      }
    }
    console.log(`percorso tra le botteghe, ${k}: ${tappe.length} tappe, ${tappe.flatMap(x => x.domande).length} domande con livello e fonte, ${minuti} minuti`);
  }
}

if (errori.length) {
  console.error(errori.map(e => '✗ ' + e).join('\n'));
  process.exit(1);
}
console.log(`✓ ${LUOGHI.filter(l => !l.epoca).length} luoghi raggiungibili, ${SCENE.length} scene coerenti, ${TAPPE.length} tappe della visita, inglese completo, ${EDIFICI_OGGI.length} volumi di oggi e ${Object.keys(OGGI_LUOGHI).length} schede «allora e oggi»`);
