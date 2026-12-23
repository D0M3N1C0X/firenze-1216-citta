// npm run racconto: scrive unity/Firenze1216/Assets/Dati/racconto.json per le scene recitate dell'app.
// Copione (testi, scelte, note del quaderno), scene (luogo, giornata, ora, punto di vista), regia (attori, folla,
// battute, voci) e le pose ferme (in sella, seduti) della città nel browser. Non serve costruire la città.
import { writeFileSync, mkdirSync } from 'node:fs';
import { COPIONE } from '../src/dati/copione.js';
import { SCENE, TIPI_NOTA } from '../src/dati/scene.js';
import { REGIA, VOCI, SCENE_VIOLENTE, POSA_A_TERRA } from '../src/dati/regia.js';
import { POSA_SELLA, POSA_SEDUTA } from '../src/mondo/abitanti.js';
import { COPIONE_EN, SCENE_EN, TIPI_NOTA_EN } from '../src/dati/copione-en.js';
import { COMPITI } from '../src/dati/compiti.js';
import { LUOGHI } from '../src/dati/luoghi.js';
import { LUOGHI_1300 } from '../src/dati/trecento-luoghi.js';

/** Le note del quaderno; «N11a / N11b / N11c» (la frase scelta in II3) diventa tre note, una per scelta, con quella frase. */
function note(c, en) {
  const out = [];
  for (const n of c.note) {
    const ids = n.id.split('/').map(x => x.trim());
    if (ids.length > 1) ids.forEach((id, i) => out.push({ id, tipo: n.tipo, chi: n.chi || '', testo: `«${c.scelte[i].replace(/^«|»$/g, '')}»`, en: en?.note?.[id] || '' }));
    else out.push({ id: n.id, tipo: n.tipo, chi: n.chi || '', testo: n.testo, en: en?.note?.[n.id] || '' });
  }
  return out;
}

const scene = SCENE.map(s => {
  const c = COPIONE[s.id], r = REGIA[s.id] || { battute: [] };
  return {
    id: s.id, titolo: c.titolo, testo: c.testo, scelte: c.scelte, note: note(c, COPIONE_EN[s.id]), base: c.base, facoltativo: !!c.facoltativo,
    testimoni: c.testimoni || [],
    // l'inglese (copione-en.js, bozza da rivedere): vuoto dove manca, e l'app legge l'italiano
    en: { titolo: COPIONE_EN[s.id]?.titolo || '', testo: COPIONE_EN[s.id]?.testo || [], scelte: COPIONE_EN[s.id]?.scelte || [], testimoni: COPIONE_EN[s.id]?.testimoni || [],
      adattamento: SCENE_EN[s.id]?.adattamento || '', fuori: SCENE_EN[s.id]?.fuori || '', ramo: SCENE_EN[s.id]?.ramo || '' },
    luogo: s.luogo || '', mondo: s.mondo || 'citta', giornata: s.giornata || '', ora: r.ora ?? s.ora ?? 10,
    vista: s.vista ? { c: true, x: s.vista.x, z: s.vista.z, y: s.vista.y ?? 0, vx: s.vista.verso[0], vz: s.vista.verso[1], volo: !!s.vista.volo } : { c: false },
    fuori: s.fuori || '', gruppo: s.gruppo || '', ramo: s.ramo || '', adattamento: r.adattamento ?? s.adattamento ?? '',
    quaderno: !!r.quaderno || !!s.fuori, sangue: !!r.sangue,
    // JsonUtility di Unity non legge oggetti liberi: la regia della scena passa come testo JSON, e la legge Racconto.cs
    regia: JSON.stringify({ attori: r.attori || [], folla: r.folla || [], battute: r.battute })
  };
});
const voci = Object.entries(VOCI).map(([nome, v]) => ({ nome, ...v }));
const pose = (nome, P) => ({ nome, ossa: Object.entries(P).map(([osso, [x, y, z]]) => ({ osso, x, y, z })) });
const out = { scene, voci, violente: SCENE_VIOLENTE, tipiNota: Object.entries(TIPI_NOTA).map(([k, t]) => ({ ...t, nomeEn: TIPI_NOTA_EN[k].nome, testoEn: TIPI_NOTA_EN[k].testo })), pose: [pose('in sella', POSA_SELLA), pose('seduto', POSA_SEDUTA), pose('a terra', POSA_A_TERRA)] };
mkdirSync(new URL('../../unity/Firenze1216/Assets/Dati/', import.meta.url), { recursive: true });      // in un clone senza asset la cartella non c'è
const f = new URL('../../unity/Firenze1216/Assets/Dati/racconto.json', import.meta.url);
writeFileSync(f, JSON.stringify(out, null, 1));
console.log(`racconto: ${scene.length} scene, violente: ${SCENE_VIOLENTE.join(' ')}`);

// ------------------------------------------------ i compiti e i sigilli (30 novembre 2026): compiti.json
// Tutti con la stessa forma per JsonUtility; per «fonti» e «confronto» la loro domanda va in domande[0].
const idLuoghi = { '1216': new Set(LUOGHI.map(l => l.id)), '1300': new Set([...LUOGHI.map(l => l.id), ...LUOGHI_1300.map(l => l.id)]) };
const idScene = new Set(scene.map(s => s.id));
const vuoto = { it: '', en: '' };
const errori = [];
const compiti = COMPITI.map(c => {
  const domande = c.domande || (c.domanda ? [{ testo: c.domanda, risposte: c.risposte, giusta: c.giusta, spiega: c.spiega }] : []);
  for (const d of domande) {
    if (!(d.giusta >= 0 && d.giusta < d.risposte.length)) errori.push(`${c.id}: risposta giusta fuori elenco`);
    for (const r of d.risposte) if (!r.it || !r.en) errori.push(`${c.id}: risposta senza italiano o inglese`);
  }
  if (c.tipo === 'luogo' && !idLuoghi[c.epoca]?.has(c.luogo)) errori.push(`${c.id}: luogo ${c.luogo} non c'è nel ${c.epoca}`);
  if (c.tipo === 'confronto' && !(idLuoghi['1216'].has(c.luogo) && idLuoghi['1300'].has(c.luogo))) errori.push(`${c.id}: luogo ${c.luogo} non c'è in tutte e due le epoche`);
  if (c.tipo === 'domande' && !idScene.has(c.dopo)) errori.push(`${c.id}: scena ${c.dopo} non c'è`);
  return { id: c.id, tipo: c.tipo, epoca: c.epoca || '', luogo: c.luogo || '', dopo: c.dopo || '',
    titolo: c.titolo, indizio: c.indizio || vuoto, sigillo: c.sigillo,
    a: c.a ? { chi: c.a.chi, dice: c.a.dice } : { chi: '', dice: vuoto }, b: c.b ? { chi: c.b.chi, dice: c.b.dice } : { chi: '', dice: vuoto },
    domande };
});
if (errori.length) { console.error('compiti:\n  ' + errori.join('\n  ')); process.exit(1); }
writeFileSync(new URL('../../unity/Firenze1216/Assets/Dati/compiti.json', import.meta.url), JSON.stringify({ compiti }, null, 1));
const quanti = t => compiti.filter(c => c.tipo === t).length;
console.log(`compiti: ${compiti.length} (luoghi ${quanti('luogo')}, domande ${quanti('domande')}, fonti ${quanti('fonti')}, confronti ${quanti('confronto')})`);

// ------------------------------------------------ il gioco: gradi, sblocchi, capitoli, scoperte (7 dicembre 2026): gioco.json
{
  const { GRADI, SBLOCCHI, CAPITOLI, SCOPERTE, PUNTI } = await import('../src/dati/gioco.js');
  const err = [];
  const due = (t, chi) => { if (!t || !t.it || !t.en) err.push(`${chi}: manca l'italiano o l'inglese`); };
  const idCompiti = new Set(compiti.map(c => c.id)), idGradi = new Set(GRADI.map(g => g.id)), idCapitoli = new Set(CAPITOLI.map(c => c.id));
  GRADI.forEach((g, k) => { due(g.nome, g.id); due(g.testo, g.id); if (k && g.punti <= GRADI[k - 1].punti) err.push(`${g.id}: i punti devono crescere`); });
  for (const s of SBLOCCHI) { due(s.cosa, s.id); if (s.grado && !idGradi.has(s.grado)) err.push(`${s.id}: grado ${s.grado} non c'è`); if (s.dopo && !idCapitoli.has(s.dopo)) err.push(`${s.id}: capitolo ${s.dopo} non c'è`); }
  for (const c of CAPITOLI) {
    due(c.titolo, c.id); due(c.obiettivi, c.id);
    if (!idScene.has(c.scena) || !idScene.has(c.fine)) err.push(`${c.id}: scena ${c.scena} o ${c.fine} non c'è`);
    for (const k of c.compiti) if (!idCompiti.has(k)) err.push(`${c.id}: compito ${k} non c'è`);
  }
  const visti = new Set();
  for (const s of SCOPERTE) {
    due(s.titolo, s.id); due(s.testo, s.id);
    if (visti.has(s.id)) err.push(`${s.id}: due volte`); visti.add(s.id);
    if (!idLuoghi[s.epoca]?.has(s.vicino)) err.push(`${s.id}: il luogo ${s.vicino} non c'è nel ${s.epoca}`);
    if (!['documento', 'visto', 'riferito'].includes(s.tipo)) err.push(`${s.id}: tipo ${s.tipo}?`);
    if (!s.fonte) err.push(`${s.id}: manca la fonte`);
  }
  const massimo = compiti.length * PUNTI.sigillo + SCOPERTE.length * PUNTI.scoperta;
  if (GRADI[GRADI.length - 1].punti > massimo) err.push(`l'ultimo grado chiede ${GRADI[GRADI.length - 1].punti} punti, ma se ne possono avere ${massimo}`);
  if (err.length) { console.error('gioco:\n  ' + err.join('\n  ')); process.exit(1); }
  const uscita = { punti: PUNTI, gradi: GRADI, sblocchi: SBLOCCHI.map(s => ({ ...s, grado: s.grado || '', dopo: s.dopo || '', testo: s.testo || { it: '', en: '' }, colore: s.colore || [] })),
    capitoli: CAPITOLI, scoperte: SCOPERTE.map(s => ({ ...s, a: s.a })) };
  mkdirSync(new URL('../../unity/Firenze1216/Assets/Dati/', import.meta.url), { recursive: true });
  writeFileSync(new URL('../../unity/Firenze1216/Assets/Dati/gioco.json', import.meta.url), JSON.stringify(uscita, null, 1));
  console.log(`gioco: ${GRADI.length} gradi, ${SBLOCCHI.length} sblocchi, ${CAPITOLI.length} capitoli, ${SCOPERTE.length} scoperte (punti possibili ${massimo})`);
}
