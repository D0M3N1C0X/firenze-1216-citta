// npm run voci (30 novembre 2026): il copione per chi registra le voci del racconto, voce per voce, in italiano e in
// inglese. Divide ogni paragrafo come lo divide Racconto.cs (Leggi): le parti fuori dalle virgolette le legge la voce
// del racconto, le frasi tra «» (o “ ”) le voci che la regia dà a quel paragrafo, nell'ordine; i pezzi vuoti si
// saltano. Ogni pezzo ha un codice, scena-paragrafo-pezzo (per esempio I2a-1-2), che è anche il nome del suo file.
// Scrive:
//   storia/voci/copione-voci-it.html e -en.html   da stampare: per ogni voce le sue battute, in ordine, con il codice
//   storia/voci/battute.json                      l'elenco per lo strumento che importa le registrazioni
//                                                 (strumenti/voci/importa.py)
// Legge unity/.../Dati/racconto.json (npm run racconto prima).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const R = JSON.parse(readFileSync(new URL('../../unity/Firenze1216/Assets/Dati/racconto.json', import.meta.url)));
const USCITA = new URL('../../storia/voci/', import.meta.url);
mkdirSync(USCITA, { recursive: true });

/** Come Racconto.Leggi: [{ voce, testo }] dei pezzi non vuoti di un paragrafo. */
export function pezzi(paragrafo, voci) {
  const out = []; let k = 0, i = 0;
  while (i < paragrafo.length) {
    const a1 = paragrafo.indexOf('«', i), a2 = paragrafo.indexOf('“', i);
    const a = a1 < 0 ? a2 : a2 < 0 ? a1 : Math.min(a1, a2);
    let pezzo, voce;
    if (a === i) {
      let c = paragrafo.indexOf(paragrafo[a] === '«' ? '»' : '”', a); if (c < 0) c = paragrafo.length - 1;
      pezzo = paragrafo.substring(a + 1, c); i = c + 1;
      voce = k < voci.length && voci[k] ? voci[k] : 'racconto'; k++;
    } else {
      const fine = a < 0 ? paragrafo.length : a;
      pezzo = paragrafo.substring(i, fine); i = fine; voce = 'racconto';
    }
    if (pezzo.trim().length) out.push({ voce, testo: pezzo.trim() });
  }
  return out;
}

const battute = [];
for (const s of R.scene) {
  const regia = JSON.parse(s.regia || '{}');
  for (const lingua of ['it', 'en']) {
    const testo = lingua === 'en' && s.en?.testo?.length ? s.en.testo : s.testo;
    const titolo = lingua === 'en' && s.en?.titolo ? s.en.titolo : s.titolo;
    testo.forEach((par, p) => {
      const voci = regia.battute?.[p]?.voci || [];
      pezzi(par, voci).forEach((x, k) => battute.push({ id: `${s.id}-${p + 1}-${k + 1}`, lingua, scena: s.id, titolo, voce: x.voce, testo: x.testo }));
    });
  }
}
writeFileSync(new URL('battute.json', USCITA), JSON.stringify(battute, null, 1));

// ------------------------------------------------ il copione da stampare
const NOMI = {
  racconto: ['La voce del racconto', 'The story voice'], sanzanome: ['Sanzanome, il maestro (anziano)', 'Sanzanome, the master (old)'],
  uberto: ['Uberto degli Infangati', 'Uberto degli Infangati'], oddo: ['Oddo Arrighi', 'Oddo Arrighi'], cilia: ['Cilia, la fantesca', 'Cilia, the maid'],
  gualdrada: ['Gualdrada Donati', 'Gualdrada Donati'], servitore: ['Un servitore', 'A servant'], fifanti: ['Un uomo dei Fifanti', 'A Fifanti man'],
  messo: ['Il messo del podestà', 'The podestà\'s messenger'], uomo: ['Un uomo', 'A man'], passante: ['Un passante', 'A passer-by']
};
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
for (const lingua of ['it', 'en']) {
  const en = lingua === 'en', L = (it, e) => en ? e : it;
  const mie = battute.filter(b => b.lingua === lingua);
  const voci = [...new Set(mie.map(b => b.voce))].sort((a, b) => (a === 'racconto' ? -1 : b === 'racconto' ? 1 : a.localeCompare(b)));
  let h = `<!doctype html><html lang="${lingua}"><meta charset="utf-8"><title>${L('Copione delle voci', 'Voice script')}</title>
<style>body{font:15px/1.5 Georgia,serif;max-width:46rem;margin:2rem auto;padding:0 1rem;color:#2a1f12;background:#fbf6ea}
h1{color:#5e1712}h2{color:#5e1712;border-bottom:1px solid #c9b48a;margin-top:2.5rem;page-break-before:always}h2:first-of-type{page-break-before:auto}
.b{margin:.6rem 0;padding:.4rem .6rem;border-left:3px solid #c9b48a;background:#fffdf6}.id{font:12px monospace;color:#7a6440}.sc{font-size:12px;color:#7a6440}
.nota{background:#f3ead4;padding:.8rem 1rem;border-radius:6px}</style>
<h1>${L('Le voci del racconto · copione', 'The story voices · script')}</h1>
<div class="nota"><p>${L('Ogni voce ha la sua sezione: chi la legge registra solo quella.', 'Each voice has its own section: whoever reads it records only that one.')}</p>
<p><b>${L('Come registrare', 'How to record')}:</b> ${L('basta un telefono, in una stanza silenziosa, a un palmo dalla bocca. Due modi:', 'a phone is enough, in a quiet room, a hand\'s width from the mouth. Two ways:')}</p>
<ol><li>${L('<b>Un file per battuta</b>, chiamato con il suo codice (per esempio <code>I2a-1-2.m4a</code>).', '<b>One file per line</b>, named with its code (for example <code>I2a-1-2.m4a</code>).')}</li>
<li>${L('<b>Un file solo per voce</b> (per esempio <code>cilia.m4a</code>): tutte le battute in ordine, con <b>due secondi di silenzio</b> fra l\'una e l\'altra. Se si sbaglia, si ripete la battuta da capo dopo il silenzio e si segna il codice: lo strumento lo taglia da solo.', '<b>One file per voice</b> (for example <code>cilia.m4a</code>): all lines in order, with <b>two seconds of silence</b> between them. If you make a mistake, repeat the line from the start after the silence and note its code: the tool cuts it automatically.')}</li></ol>
<p>${L('Le parole tra virgolette sono dette dal personaggio: con calma, come si parla, non come si legge. Le citazioni in volgare antico si leggono come sono scritte.', 'The words in quotation marks are spoken by the character: calmly, as people talk, not as they read. Quotations in old Italian are read as written.')}</p></div>`;
  for (const v of voci) {
    const qui = mie.filter(b => b.voce === v);
    const parole = qui.reduce((n, b) => n + b.testo.split(/\s+/).length, 0);
    h += `<h2>${esc((NOMI[v] || [v, v])[en ? 1 : 0])} <span class="sc">· ${qui.length} ${L('battute', 'lines')}, ${L('circa', 'about')} ${Math.max(1, Math.round(parole / 130))} ${L('minuti', 'minutes')} · ${L('file', 'file')}: <code>${v}</code></span></h2>`;
    let scena = '';
    for (const b of qui) {
      if (b.scena !== scena) { scena = b.scena; h += `<p class="sc"><b>${esc(b.scena)} · ${esc(b.titolo)}</b></p>`; }
      h += `<div class="b"><span class="id">${b.id}</span><br>${esc(b.testo)}</div>`;
    }
  }
  writeFileSync(new URL(`copione-voci-${lingua}.html`, USCITA), h + '</html>');
}
const conta = l => battute.filter(b => b.lingua === l).length;
const perVoce = {}; for (const b of battute.filter(b => b.lingua === 'it')) perVoce[b.voce] = (perVoce[b.voce] || 0) + 1;
console.log(`voci: ${conta('it')} battute in italiano, ${conta('en')} in inglese; per voce: ${Object.entries(perVoce).map(([v, n]) => v + ' ' + n).join(', ')}`);
