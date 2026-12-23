import { ARTIGIANI } from '../dati/artigiani.js';
import { APERTURA, CHIUSURA, DURATE, tappeDi } from '../dati/percorso-botteghe.js';

/* =====================================================================
   LE SCHEDE DA STAMPARE DEL PERCORSO TRA LE BOTTEGHE

   Una pagina a sé per gli studenti (domande e righe per scrivere) e una
   per il docente (tempi, tracce, livelli, fonti). Nascono dagli stessi
   dati del percorso, così non possono dire cose diverse. Niente DOM: si
   possono generare anche fuori dal browser.
   ===================================================================== */

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const T = {
  titolo: ['Percorso tra le botteghe', 'The workshop trail'],
  sotto: ['Firenze, mercoledì 10 febbraio 1216', 'Florence, Wednesday 10 February 1216'],
  docente: ['Scheda del docente', 'Teacher\'s sheet'], studente: ['Scheda degli studenti', 'Student sheet'],
  nome: ['Nome', 'Name'], classe: ['Classe', 'Class'], data: ['Data', 'Date'], stampa: ['Stampa', 'Print'],
  guarda: ['Guarda', 'Look'], parla: ['Parla con', 'Talk to'], chiedi: ['Fatevi dire', 'Ask'], traccia: ['Traccia', 'Answer guide'], fonte: ['Fonte', 'Source'],
  sicuro: ['Quanto è sicuro?', 'How certain is it?'], min: ['min', 'min'],
  documentato: ['documentato', 'documented'], dedotto: ['dedotto', 'deduced'], ipotesi: ['ipotesi', 'hypothesis'],
  prima: ['Prima di cominciare', 'Before you start'],
  primaLista: [[
    'Aprite la città qualche minuto prima della lezione: per prepararsi impiega fino a un minuto, di più sui computer lenti.',
    'Alla LIM scegliete «Lavagna»: le tracce restano nascoste finché non premete «Mostra la traccia». Sui dispositivi degli studenti scegliete «Studente», senza tracce.',
    'Distribuite le schede: una a testa, oppure una ogni due.',
    'Spiegate i tre livelli: documentato (lo dice una fonte), dedotto (si ricava da indizi), ipotesi (ricostruito, senza una prova diretta).'
  ], [
    'Open the city a few minutes before the lesson: it takes up to a minute to prepare, longer on slow computers.',
    'On the whiteboard choose "Whiteboard": the answer guides stay hidden until you press "Show the answer guide". On student devices choose "Student", without them.',
    'Hand out the sheets: one each, or one per pair.',
    'Explain the three levels: documented (a source says so), deduced (worked out from clues), hypothesis (reconstructed, without direct proof).'
  ]],
  attenzione: ['Da dire alla classe', 'Tell the class'],
  attenzioneTesto: ['Gli artigiani sono persone inventate e il posto di quasi tutte le botteghe è un\'ipotesi. Il progetto non è ancora stato rivisto da un medievista: dove si legge [da verificare], la fonte va ancora controllata. I minuti sono stime, da provare in classe.', 'The craftspeople are invented and the position of almost every workshop is a hypothesis. No medievalist has reviewed the project yet: where you read [da verificare], the source is still to be checked. The timings are estimates, to be tried in class.'],
  ordine: ['Dalla più sicura alla meno sicura:', 'From the most to the least certain:'],
  dopo: ['Per continuare', 'To go further'],
  dopoTesto: ['Cercate nella vostra città il nome di una via o di una piazza che ricorda un mestiere. Chi ci lavorava, e quale fonte ve lo dice?', 'Look in your own town for a street or square named after a trade. Who worked there, and which source tells you?'],
  licenza: ['Testo CC BY 4.0 · Domenico Perroni · Cosa fatta capo ha, la città', 'Text CC BY 4.0 · Domenico Perroni · Cosa fatta capo ha, the city']
};

/** La pagina da stampare. @param {{durata: string, docente: boolean, lg: 0|1}} opz */
export function schedaBotteghe({ durata, docente, lg }) {
  const t = k => esc(T[k][lg]), L = c => esc(c[lg]), D = DURATE[durata];
  const min = n => docente ? ` <small>${n} ${t('min')}</small>` : '';
  const righe = n => '<div class="riga"></div>'.repeat(n);
  const sicuro = `<p class="sicuro">${t('sicuro')} ${['documentato', 'dedotto', 'ipotesi'].map(k => `<span>☐ ${t(k)}</span>`).join(' ')}</p>`;
  const domanda = d => `<div class="d"><p class="q">${L(d.q)}</p>${docente
    ? `<p><b>${t('chiedi')}:</b> «${L(d.chiedi)}» (${L(ARTIGIANI[d.da[0]].nome).toLowerCase()})</p><p><b>${t('traccia')}.</b> ${L(d.r)}</p><p class="fonte"><b>${t(d.livello)}</b> · ${t('fonte')}: <span lang="it">${esc(d.fonte)}</span></p>`
    : righe(2) + sicuro}</div>`;
  // il titolo resta sulla stessa pagina della prima domanda
  const tappe = tappeDi(durata).map((tp, i) => `<section><div class="insieme">
    <h2>${i + 1}. ${L(tp.titolo)}${min(D.tappa)}</h2>
    <p><b>${t('guarda')}.</b> ${L(tp.guarda)}</p>
    <p><b>${t('parla')}:</b> ${tp.chi.map(c => L(ARTIGIANI[c].nome).toLowerCase()).join(' · ')}</p>
    ${domanda(tp.domande[0])}</div>${tp.domande.slice(1).map(domanda).join('')}
  </section>`).join('');
  return `<!doctype html><html lang="${lg ? 'en' : 'it'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t('titolo')} · ${t(docente ? 'docente' : 'studente')}</title><style>
@page { size: A4; margin: 12mm 15mm; }
body { font: 11pt/1.36 Georgia, 'Times New Roman', serif; color: #1f1a14; background: #fff; max-width: 178mm; margin: 0 auto; padding: 16px; }
h1 { font-size: 21pt; line-height: 1.1; margin: 0 0 2px; } h2 { font-size: 14pt; margin: 0 0 4px; } small { font-size: 10pt; font-weight: normal; color: #5d4d39; }
p { margin: 0 0 5px; } .sub { color: #5d4d39; margin-bottom: 12px; }
.campi { display: flex; gap: 16px; margin: 0 0 14px; } .campi span { flex: 1; border-bottom: 1px solid #777; padding-bottom: 2px; } .campi span:first-child { flex: 2.4; }
section { margin: 0 0 9px; padding-top: 7px; border-top: 1px solid #c9b999; } h2, h2 + p { break-after: avoid; }
.insieme { break-inside: avoid; } .d { break-inside: avoid; margin: 7px 0 9px; } .q { font-weight: bold; } .riga { height: 7.2mm; border-bottom: 1px solid #aaa; }
.sicuro { margin-top: 6px; font-size: 10.5pt; } .sicuro span { margin-left: 10px; white-space: nowrap; } .fonte { font-size: 9.5pt; line-height: 1.35; color: #443827; }
ul { margin: 0 0 6px; padding-left: 18px; } li { margin: 2px 0; } .licenza { font-size: 9pt; color: #5d4d39; }
button { font: 600 15px system-ui, sans-serif; min-height: 44px; padding: 8px 20px; margin: 0 0 16px; border: 0; border-radius: 10px; background: #2c2318; color: #fff; }
@media print { button { display: none; } body { padding: 0; } }
</style></head><body><button onclick="print()">${t('stampa')}</button>
<h1>${t('titolo')}</h1><p class="sub">${t('sotto')} · ${t(docente ? 'docente' : 'studente')} · ${D.minuti} ${t('min')}</p>
${docente ? `<section><h2>${t('prima')}</h2><ul>${T.primaLista[lg].map(x => `<li>${esc(x)}</li>`).join('')}</ul><p><b>${t('attenzione')}.</b> ${t('attenzioneTesto')}</p></section>`
    : `<div class="campi"><span>${t('nome')}</span><span>${t('classe')}</span><span>${t('data')}</span></div>`}
<section><h2>${L(APERTURA.titolo)}${min(D.apertura)}</h2><p>${L(APERTURA.testo)}</p><p>${L(APERTURA.compito)}</p></section>
${tappe}
<section><h2>${L(CHIUSURA.titolo)}${min(D.chiusura)}</h2><p>${L(CHIUSURA.testo)}</p><p>${L(CHIUSURA.compito)}</p>
${docente ? '' : `<div class="d"><p>${t('ordine')}</p>${righe(3)}</div>`}<div class="d"><p class="q">${L(CHIUSURA.domanda)}</p>${docente ? '' : righe(3)}</div></section>
<section><h2>${t('dopo')}</h2><p>${t('dopoTesto')}</p></section>
<p class="licenza">${t('licenza')}</p></body></html>`;
}
