import {
  AgXToneMapping, Clock, PCFShadowMap, PerspectiveCamera, SRGBColorSpace, Scene, WebGLRenderer
} from 'three';
import { creaPioggia } from './collana/pioggia.js';
import { installaFoschiaAltezza } from './collana/foschia.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';

import { FIUME, STRADE } from './dati/osm.js';
import { strade1216 } from './dati/strade-1216.js';
import { EPOCA, NEL_1300 } from './mondo/epoca.js';
import { PALIZZATA_1300, RIEMPIMENTO_1300, componiStrade1300, lottiBorghi1300 } from './mondo/citta-1300.js';
import { costruisciMonumenti1300 } from './mondo/monumenti-1300.js';
import { ORA_ZUFFA, Zuffa } from './mondo/zuffa.js';
import { TRACCIATO, dentroTracciato } from './dati/cerchia.js';
import { COPIONE } from './dati/copione.js';
import { LUOGHI, dellEpoca } from './dati/luoghi.js';
import { GIORNATA_PREDEFINITA, GIORNATE } from './dati/giornate.js';
import { SCENE } from './dati/scene.js';
import { figureNegliInterni } from './dati/interni.js';
import { creaMateriali, impostaAnisotropia, impostaQuotaMuri } from './mondo/materiali.js';
import { Cielo, NUVOLE_U } from './mondo/cielo.js';
import { creaAcqua, creaTerreno, quota, quotaPianura, impostaStrade, VICINO } from './mondo/terreno.js';
import { costruisciCampi } from './mondo/campi.js';
import { MONDO, mondoDi } from './mondo/dove.js';
import { distanzaFiume, preparaCampo } from './mondo/fiume.js';
import { FIUME as C_FIUME, Griglia, PIAZZA, STRADA } from './mondo/griglia.js';
import { Cantiere } from './mondo/cantiere.js';
import { costruisciLotti, lottizza, pozziNeiCortili } from './mondo/edifici.js';
import { KIT, caricaKit } from './mondo/kit.js';
import { caricaModelli } from './mondo/modelli.js';
import { PONTE_ASSE, costruisciMonumenti, quotaPavimento, sulPonte } from './mondo/monumenti.js';
import { costruisciBorghi } from './mondo/fondale.js';
import { costruisciMura, costruisciPalizzata, ipotesiLatoSud } from './mondo/mura.js';
import { caricaAlberi, creaVegetazione } from './mondo/vegetazione.js';
import { CaseBlender, caricaCase } from './mondo/case-blender.js';
import { mascheraStrade } from './mondo/strade-suolo.js';
import { AttrezziInMano, caricaAttrezzi } from './mondo/attrezzi.js';
import { Vita, caricaVita, segnaArredo, vitaDiStrada } from './mondo/vita.js';
import { Campagna, caricaCampagna, lottizzaCampi, segnaRecinti, stagioneDi } from './mondo/campagna.js';
import { StradeVive, caricaStradeVive, stradeVive } from './mondo/strade-vive.js';
import { impostaFango, vieVicine } from './mondo/uso-strade.js';
import { merceDeiMestieri } from './mondo/interni-botteghe.js';
import { costruisciMestieri, figureDeiMestieri, grigliaDeiMestieri, postiDiChiCompra, suoniDeiMestieri, VIE_MERCATO } from './mondo/mestieri.js';
import { Abitanti } from './mondo/abitanti.js';
import { ORARI, PASSO_OROLOGIO, VitaQuotidiana } from './mondo/vita-quotidiana.js';
import { costruisciOggi, diradaAlberi, postoLibero } from './mondo/oggi.js';
import { COLORI_RESTA, oggiDi } from './dati/oggi-luoghi.js';
import { caricaAnimali, caricaFigure } from './mondo/figure.js';
import { PROFILO, qualitaIniziale, rapportoPixel, usaProfilo } from './mondo/qualita.js';
import { Suoni } from './mondo/suoni.js';
import { alba, formatoOra, oraCanonica } from './mondo/sole.js';
import { Controlli } from './controlli.js';
import { Interfaccia } from './ui/interfaccia.js';
import { giornata as giornataL, suLingua, t } from './ui/lingua.js';
import { Racconto } from './ui/racconto.js';
import { Dialogo } from './ui/dialogo.js';
import { SALITE } from './mondo/salite.js';
import { apriCasaBottega } from './mondo/casa-bottega.js';
import { Salire } from './ui/salire.js';
import { STANZE } from './dati/stanze.js';
import { Visita } from './ui/visita.js';
import { PercorsoBotteghe } from './ui/percorso-botteghe.js';
import { GIORNATA_PERCORSO } from './dati/percorso-botteghe.js';
import { Mappa } from './ui/mappa.js';
import { TAPPE } from './dati/visita.js';

/* =====================================================================
   FIRENZE 1216 — LA CITTÀ  ·  prototipo v0.3: dal capo del Ponte Vecchio a Santa Reparata
   1 unità = 1 metro. Origine al capo nord del ponte; x est, z sud.
   ===================================================================== */

const params = new URLSearchParams(location.search);
// cede il passo al browser perché aggiorni il messaggio. Un MessageChannel
// e non un setTimeout: i timer di una scheda in background vengono
// rallentati fino a fermare la costruzione, i messaggi no.
/** Il rettangolo che contiene la cerchia: dove la lottizzazione cerca posto. */
const RIQUADRO_CERCHIA = [Math.min(...TRACCIATO.map(p => p[0])), Math.min(...TRACCIATO.map(p => p[1])), Math.max(...TRACCIATO.map(p => p[0])), Math.max(...TRACCIATO.map(p => p[1]))];

const pausa = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });

// a Campi la schermata d'avvio parla del convito, non della mattina di Pasqua
if (MONDO === 'campi') {
  document.title = 'Campi, il convito del 1216 — Firenze 1216';
  const chiave = (sel, k, html) => { const el = document.querySelector(sel); if (html) el.dataset.tHtml = k; else el.dataset.t = k; };
  chiave('#titolo', 'campi.titolo');
  chiave('#avvio .intro', 'campi.intro', true);
  document.querySelector('#avvio .intro').removeAttribute('data-t');
  chiave('#avvio details ul', 'campi.nonE.lista', true);
}

// nel 1300 la schermata d'avvio parla della città dei cronisti; la visita guidata è del 1216 e qui non si offre
if (NEL_1300 && MONDO === 'citta') {
  document.title = 'Firenze, Calendimaggio 1300 — la città dei cronisti';
  const chiave = (sel, k, html) => { const el = document.querySelector(sel); if (html) { el.dataset.tHtml = k; el.removeAttribute('data-t'); } else el.dataset.t = k; };
  chiave('#titolo', 'avvio1300.titolo');
  chiave('#avvio .intro', 'avvio1300.intro', true);
  chiave('#avvio details ul', 'avvio1300.nonE.lista', true);
  document.querySelector('#b-visita-inizio').hidden = true;
  document.querySelector('#entra').classList.add('primario');
}

// senza WebGL la città non si può disegnare: lo si dice subito, in parole semplici
if (!document.createElement('canvas').getContext('webgl2')) {
  document.querySelector('.caricamento').innerHTML = `<p class="errore">${t('errore.webgl')}</p>`;
  document.querySelector('.scelte-avvio').hidden = true;
  throw new Error('WebGL 2 non disponibile');
}
// la foschia si dirada salendo (collana/foschia.js, scelta d'aspetto): la
// piana dell'Arno sfuma, Fiesole e San Miniato restano più netti
installaFoschiaAltezza({ metri: 1, base: 0, spessore: 150, fondo: 0.5 });
const renderer = new WebGLRenderer({ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: params.has('cattura') });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = SRGBColorSpace;
renderer.toneMapping = AgXToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = PCFShadowMap;            // con il raggio dell'ombra (cielo.js): bordi più morbidi
document.getElementById('app').appendChild(renderer.domElement);

const scene = new Scene();
const camera = new PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 40000);
// dal gioco si arriva su una scena: ?scena=IV3 (dati/scene.js)
const scenaIniziale = SCENE.find(s => s.id === params.get('scena')) || null;
// una scena di un altro mondo (dal gioco si arriva con ?scena=I1, che è a Campi): si va lì
if (scenaIniziale?.vista && mondoDi(scenaIniziale) !== MONDO) {
  if (mondoDi(scenaIniziale) === 'citta') params.delete('luogo'); else params.set('luogo', mondoDi(scenaIniziale));
  location.replace('?' + params.toString());
}
// le scene del copione e la visita sono nel 1216: chi ci arriva dal 1300 torna al 1216
if (NEL_1300 && (scenaIniziale || params.has('racconto') || params.has('visita') || params.has('percorso'))) { params.delete('epoca'); location.replace('?' + params.toString()); }
// ?percorso=breve&classe=studente: il percorso tra le botteghe, dal link del docente
const conPercorso = params.has('percorso') && !scenaIniziale && MONDO === 'citta';
// le giornate dell'epoca: nel 1300 c'è solo il 1° maggio (dati/giornate.js)
const giornataDellEpoca = g => g && (g.epoca || '1216') === EPOCA ? g : null;
let giornata = giornataDellEpoca(GIORNATE[params.get('giorno')]) || giornataDellEpoca(GIORNATE[scenaIniziale?.giornata]) || GIORNATE[MONDO === 'campi' ? 'gennaio' : NEL_1300 ? 'maggio' : GIORNATA_PREDEFINITA];
let ora = +(params.get('ora') || scenaIniziale?.ora || giornata.ora);
let qualita = 'alta';         // dalle impostazioni ricordate, sotto
let movimentoRidotto = false;
let piove = false, coperturaAsciutta = null;   // la pioggia (collana), vedi impostaPioggia
let mondo = null;
let modelli = null;          // le figure di Blender, caricate una volta sola
let animali = null;          // cavalli, muli e asini di Blender
let certezzaAccesa = false;
// il 1216 o oggi (mondo/oggi.js): la città di oggi si costruisce la prima volta che serve
let epoca = '1216', oggi = null, costruendoOggi = null;

const ui = new Interfaccia({
  entra,
  visita: () => apriVisita(),
  percorso: () => apriPercorso(),
  certezza: on => impostaCertezza(on),
  giorno: id => { if (MONDO === 'citta' && id !== giornata.id) impostaGiornata(id); },
  volo: on => mondo.controlli.impostaVolo(on),
  epoca: e => impostaEpoca(e === 'base' ? '1216' : e),
  ricostruisci: e => ricostruisci(e),
  inVolo: () => mondo?.controlli.volo,
  ora: h => { ora = h; impostaOra(); },
  vai: l => vaiA(l),
  artigiano: id => vaiArtigiano(id),
  qualita: v => {
    if (v === qualita || telefono) return;
    // costruita leggera, la città non ha le foto grandi né le altre persone: per la qualità alta si ricarica, nello stesso punto
    if (v === 'alta' && costruitaLeggera) { ui.avviso(t('avviso.ricarico'), 60000); pausa().then(() => riapri(u => u.searchParams.delete('qualita'))); return; }
    cambiaQualita();
  },
  racconto: () => { if (NEL_1300) return ricostruisci('1216', { racconto: '' }); visita.chiudi(false); percorso.chiudi(); racconto.alterna(); },
  movimentoRidotto: on => { movimentoRidotto = on; if (mondo) mondo.controlli.movimentoRidotto = on; },
  leggiTappe: on => { visita.leggiDaSola = on; },
  mappa: on => mappa?.mostra(on),
  pioggia: on => impostaPioggia(on)
});
// Su schermi mobili, in assenza di una preferenza salvata, si parte dal profilo
// bilanciato: evita di attivare subito GTAO, ombre ad alta risoluzione e DPR 2.
// Lo stesso per chi arriva dal link del percorso: i computer di scuola sono spesso modesti.
// ?qualita=alta o media: la qualità chiesta dal link.
const preferenzaQualita = params.get('qualita') || ui.qualitaScelta;
const mobilePerDefault = matchMedia('(max-width: 768px), (any-pointer: coarse)').matches;
const telefono = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600;
qualita = qualitaIniziale(preferenzaQualita, mobilePerDefault || conPercorso, telefono);
// Se l'ultima volta la pagina è stata chiusa dal browser mentre si apriva (di solito
// per la memoria), non si riprova con la qualità alta: si riaprirebbe e chiuderebbe da capo.
const AVVIO = 'citta.avvio';
let interrotta = false;
try {
  interrotta = sessionStorage.getItem(AVVIO) === 'alta' && qualita === 'alta';
  if (interrotta) qualita = 'media';
  sessionStorage.setItem(AVVIO, qualita);
} catch (e) { /* senza memoria della sessione si parte e basta */ }
const avvioRiuscito = () => { try { sessionStorage.removeItem(AVVIO); } catch (e) { /* idem */ } };
addEventListener('pagehide', avvioRiuscito);       // chi esce o ricarica da sé; una pagina chiusa dal browser non ci passa
usaProfilo(qualita);
const costruitaLeggera = qualita !== 'alta';
let scala = 1;               // con la qualità leggera, quanto si riduce l'immagine se va ancora a scatti (controllaScioltezza)
const pixelPerPixel = () => rapportoPixel(innerWidth, innerHeight, devicePixelRatio, scala);
renderer.setPixelRatio(pixelPerPixel());
if (costruitaLeggera) renderer.domElement.addEventListener('webglcontextlost', () => { if (performance.now() > 60000) riapri(); });      // i dati dei muri non sono più in memoria: si riapre dov'era
if (telefono) ui.soloLeggera();
ui.segna('#seg-qualita', qualita); // l'indicatore deve riflettere il profilo realmente attivo
ui.applicaPreferenze();
// la mappa con «tu sei qui» (ui/mappa.js): solo in città, dopo che le strade sono pronte
let mappa = null;
const racconto = new Racconto({
  vai: s => vaiScena(s),
  scheda: l => ui.apri(l),
  aperto: on => ui.statoRacconto(on)
});
// la visita guidata (dati/visita.js): a ogni tappa la città porta nel punto di vista
// parlare con gli artigiani nelle botteghe (dati/artigiani.js)
// le scale della torre degli Amidei e della casa con bottega (mondo/salite.js)
const salire = new Salire({
  controlli: () => mondo.controlli,
  sfuma: () => !movimentoRidotto,
  arrivo: (piano, su) => { if (piano?.id === 'cucina' && su) ui.avviso(t('salire.passaggio'), 8000); }
});
const dialogo = new Dialogo({
  inizia: f => mondo.abitanti.conversa(f, camera.position),
  finisce: f => mondo.abitanti.conversa(f, null)
});
let certezzaDallaVisita = false;
const visita = new Visita({
  vai: t => vaiTappa(t),
  scheda: l => ui.apri(l),
  aperta: (on, finita) => {
    if (on) return;
    if (certezzaDallaVisita) { certezzaDallaVisita = false; impostaCertezza(false); }
    if (finita) {
      collocaVista(mondo.controlli, { x: 20, z: -46, verso: [9, -27] });
      ui.avviso(t('avviso.dopoVisita'), 7000);
    }
  }
});
visita.leggiDaSola = ui.leggiTappe;
// il percorso tra le botteghe, per la classe (dati/percorso-botteghe.js)
const percorso = new PercorsoBotteghe({
  apertura: vista => vaiPercorso(() => collocaVista(mondo.controlli, vista)),
  vai: tappa => vaiPercorso(() => vaiArtigiano(tappa.chi[0], true)),
  parla: async id => {
    dialogo.chiudi();
    await vaiPercorso(() => vaiArtigiano(id, true), false);
    dialogo.avvicina(mondo.abitanti.figure.find(f => f.artigiano === id) || null);
    dialogo.apri();
  },
  aperto: on => { document.body.classList.toggle('in-percorso', on); if (!on) dialogo.chiudi(); },
  avviso: testo => ui.avviso(testo, 6000)
});
if (conPercorso) ui.soloEsplora('percorso.entra');
// la data sulla carta d'avvio, nella lingua della pagina già mentre la città si prepara
const dataAvvio = () => { const g = giornataL(giornata); document.querySelector('#avvio .data').textContent = `${g.titolo} · ${g.nota}`; };
dataAvvio(); suLingua(dataAvvio);
if (scenaIniziale) ui.scenaIniziale(t('scena.dalGioco', { id: scenaIniziale.id, t: COPIONE[scenaIniziale.id].titolo }));
// chi arriva dal gioco (?gioco) ci torna con un pulsante. Il gioco apre la città in una scheda
// nuova: chiuderla riporta alla sua schermata, con la partita dov'era
if (params.has('gioco')) for (const b of document.querySelectorAll('.torna-gioco')) {
  b.hidden = false;
  b.addEventListener('click', () => {
    window.close();
    // un browser chiude da sé solo le schede aperte da un link: se questa resta, lo si dice
    setTimeout(() => ui.avviso(t('gioco.chiudi'), 7000), 300);
  });
}

// quanto pesa ogni fase sul tempo di caricamento (misure del 22/10/2026 su questo Mac):
// servono alla barra dell'avvio, che così avanza più o meno con il tempo vero
const PESI = {
  'Impasto la calce e cuocio i coppi…': 0.22, 'Il cielo del mattino…': 0.002, 'Il letto dell\'Arno e le colline…': 0.09,
  'Le strade del 1216…': 0.005, 'Il ponte, le chiese, le torri…': 0.015, 'Le mura, le porte, il fossato…': 0.003,
  'Le case, una per una…': 0.50, 'Muro su muro…': 0.145, 'La gente esce di casa…': 0.02
};
const PESI_CAMPI = { 'Impasto la calce e cuocio i coppi…': 0.55, 'Il cielo di gennaio…': 0.05, 'La piana di Campi…': 0.15, 'Il castello dei Mazzinghi…': 0.1, 'Gli invitati prendono posto…': 0.15 };
const tempiCaricamento = [];
/** L'ultima durata del caricamento su questo dispositivo, per dire quanto manca (o la salva). */
function ricordaDurata(s) {
  const k = 'citta.durata.' + MONDO;
  try { if (s) localStorage.setItem(k, s.toFixed(1)); else return +localStorage.getItem(k) || 0; } catch (e) { return 0; }
}
const opzComandi = () => ({ scene, avviso: k => ui.avviso(t(k)), gesto: () => ui.nascondiAvviso() });

async function costruisci() {
  const t0 = performance.now();
  let tf = t0, fase = '', fatto = 0;
  const pesi = MONDO === 'campi' ? PESI_CAMPI : PESI;
  const durata = ricordaDurata() || (MONDO === 'campi' ? 25 : 40);
  const mostra = f => {
    const passati = (performance.now() - t0) / 1000;
    // all'inizio conta di più la durata dell'ultima volta; da metà in poi il passo di adesso
    const totale = f > 0.5 ? passati / f : Math.max(durata, passati / Math.max(f, 0.05));
    ui.caricamento(f, fase, Math.max(0, totale - passati));
  };
  const passo = async msg => {
    const t = performance.now();
    if (fase) { tempiCaricamento.push(`${fase} ${((t - tf) / 1000).toFixed(1)}s`); fatto += pesi[fase] || 0; }
    tf = t; fase = msg; mostra(fatto); await pausa();
  };
  await passo('Impasto la calce e cuocio i coppi…');
  // le figure si caricano mentre si fa il resto; se mancano si usano quelle generate
  const ricca = !PROFILO.leggera && MONDO === 'citta';      // più persone diverse, sui computer che ce la fanno
  const attrezziPronti = MONDO === 'citta' ? caricaAttrezzi().catch(e => { console.warn('attrezzi non caricati:', e); return null; }) : null;
  const figure = caricaFigure(ricca).catch(e => { console.warn('figure di Blender non caricate:', e); return null; });
  const bestie = caricaAnimali().catch(e => { console.warn('animali di Blender non caricati:', e); return null; });
  // il kit edilizio (finestre, porte, botteghe, pozzi): senza, le case usano forme semplici
  const kit = params.has('senzakit') ? null : caricaKit().catch(e => { console.warn('kit edilizio non caricato:', e); return null; });
  // i monumenti modellati in Blender: senza, quelli generati
  const monumentiBlender = params.has('senzamodelli') ? null : caricaModelli().catch(e => { console.warn('monumenti di Blender non caricati:', e); return null; });
  // gli ulivi e i cipressi di Blender: senza, le forme semplici
  const alberiBlender = params.has('senzamodelli') ? null : caricaAlberi().catch(e => { console.warn('alberi di Blender non caricati:', e); return null; });
  // i tipi di casa di Blender (strumenti/case/case.py): senza, le case generate
  const caseBlender = params.has('senzamodelli') || params.has('senzacase') ? null : caricaCase().catch(e => { console.warn('case di Blender non caricate:', e); return null; });
  // viti, siepi, graticci e ortaggi (strumenti/campagna/campagna.py): senza, restano i colori dei campi e il grano
  const modelliCampagna = params.has('senzamodelli') ? null : caricaCampagna().catch(e => { console.warn('modelli della campagna non caricati:', e); return null; });
  // la prova della vita di strada (?vita): attrezzi e arredo preparati per l'app Unity
  const modelliVive = MONDO !== 'citta' || params.has('senzavive') || params.has('vita') ? null : caricaStradeVive().catch(e => { console.warn('strade vissute non caricate:', e); return null; });
  const modelliVita = params.has('vita') ? caricaVita().catch(e => { console.warn('vita di strada non caricata:', e); return null; }) : null;
  await Promise.all([
    kit, monumentiBlender, alberiBlender, caseBlender, modelliCampagna, modelliVita,
    creaMateriali(qualita, (k, n) => mostra(fatto + pesi[fase] * k / n)),
    MONDO === 'citta' ? preparaCampo() : null
  ]);
  impostaAnisotropia(Math.min(PROFILO.anisotropia, renderer.capabilities.getMaxAnisotropy()));
  console.info(`materiali e fiume in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
  if (MONDO === 'campi') return costruisciCampiMondo(passo, figure, bestie, t0);

  await passo('Il cielo del mattino…');
  const cielo = new Cielo(renderer, scene);

  await passo('Il letto dell\'Arno e le colline…');
  // le strade del 1216 servono già qui: gli alberi non crescono sulle strade fuori porta
  // nel 1300 (?epoca=1300) i dati della città grande si caricano solo adesso, in un pezzo a parte
  const d1300 = NEL_1300 ? await carica1300() : null;
  const strade = NEL_1300 ? d1300.strade : strade1216(STRADE);
  const terreno = creaTerreno(scene, qualita);
  // gli alberi si ricordano: dove oggi ci sono le case, nella Firenze di oggi si tolgono
  const primaDegliAlberi = scene.children.length;
  const vegetazione = creaVegetazione(scene, { evita: strade.filter(s => NEL_1300 ? s.fuoriVecchia : s.fuori) });
  const alberi = scene.children.slice(primaDegliAlberi);
  const acqua = creaAcqua(scene, cielo.dir);

  await passo(NEL_1300 ? 'Le strade del 1300…' : 'Le strade del 1216…');
  // da −1100 a 1100 m: la cerchia del 1172–75 e i borghi fuori porta; nel 1300 fino alla cerchia nuova
  const griglia = NEL_1300 ? new Griglia(-2000, 1800) : new Griglia(-1100, 1100);
  griglia.poligono(FIUME, C_FIUME);
  for (const s of strade) {
    if (s.area) griglia.poligono(s.punti, PIAZZA, false);
    else griglia.spezzata(s.punti, s.larghezza, STRADA, false);
  }

  // il suolo delle strade: terra con i solchi dei carri; nel 1300 il lastrico (mondo/strade-suolo.js)
  impostaStrade(mascheraStrade(strade, { lato: qualita === 'alta' ? 4096 : 2048, lastre: s => NEL_1300 && !s.porta && (!s.fuoriVecchia || (s.larghezza || 0) >= 5 && s.livello !== 'ipotesi') }));

  await passo('Il ponte, le chiese, le torri…');
  const cantiere = new Cantiere();
  const monumenti = costruisciMonumenti(cantiere, griglia);
  // nel 1300: il cantiere dei Priori, il guasto, la loggia del grano, il palazzo del Popolo (mondo/monumenti-1300.js)
  if (NEL_1300) console.info('monumenti del 1300:', costruisciMonumenti1300(cantiere, griglia).join(', '));

  await passo('Le mura, le porte, il fossato…');
  costruisciMura(cantiere, griglia);
  ipotesiLatoSud(cantiere);
  if (NEL_1300) { d1300.muraOltrarno1300(cantiere, griglia); d1300.porteInCantiere(cantiere, griglia); }

  await passo('Le case, una per una…');
  // la città casa per casa fino alle mura (dati/cerchia.js); fuori, i borghi
  // nel 1300 la città vecchia è più fitta: più tentativi di riempire gli isolati (ipotesi)
  const lotti = lottizza(griglia, strade.filter(s => NEL_1300 ? !s.fuoriVecchia : !s.fuori), { dentro: dentroTracciato, riquadro: RIQUADRO_CERCHIA, riempimento: NEL_1300 ? RIEMPIMENTO_1300 : 28000 });
  apriCasaBottega(cantiere, griglia, lotti);       // la casa di Calimala in cui si entra (mondo/casa-bottega.js)
  // a blocchi, ridando la mano al browser: così la pagina non si blocca e la barra avanza
  for (let i = 0; i < lotti.length; i += 250) {
    costruisciLotti(cantiere, lotti.slice(i, i + 250));
    mostra(fatto + pesi[fase] * 0.72 * Math.min(1, (i + 250) / lotti.length)); await pausa();
  }
  const borghi = NEL_1300 ? await borghi1300(cantiere, griglia, strade, d1300, f => mostra(fatto + pesi[fase] * (0.72 + 0.14 * f))) : costruisciBorghi(cantiere, griglia, strade);
  mostra(fatto + pesi[fase] * 0.86); await pausa();
  // nel 1300 la palizzata resta solo a est di San Felice: a ovest c'è il muro duecentesco (mondo/mura-1300.js)
  if (NEL_1300) costruisciPalizzata(cantiere, griglia, PALIZZATA_1300);
  else costruisciPalizzata(cantiere, griglia);
  const pozzi = KIT.pezzi ? pozziNeiCortili(cantiere, griglia, dentroTracciato, 60, RIQUADRO_CERCHIA) : [];

  // i mestieri dei giorni di lavoro: banchi, botteghe allestite, chi vende e chi compra
  const mestieri = costruisciMestieri(cantiere, griglia, lotti, strade);
  console.info(`mestieri: ${mestieri.panni} botteghe di panni, ${mestieri.figure} figure ai banchi`);
  merceDeiMestieri(mestieri.artigiani);      // sugli scaffali, la merce del mestiere

  // le case di Blender, per istanze, su tutti i lotti «casa» della città e dei borghi
  const caseB = MONDO === 'citta' && await caseBlender ? new CaseBlender(scene, [...lotti, ...borghi], { festa: giornata.festa, griglia, via: vieVicine(strade) }) : null;

  // la campagna coltivata lungo le strade fuori porta, e il colore dei campi sul terreno (mondo/campagna.js)
  const campagna = MONDO === 'citta' && !params.has('senzacampi') ? new Campagna(scene, {
    lott: lottizzaCampi({ strade: strade.filter(s => NEL_1300 ? s.fuoriVecchia : s.fuori), griglia, dentroNuova: d1300?.dentroLimite }),
    terreno: terreno.vicino, griglia, stagione: stagioneDi(giornata.doy)
  }) : null;
  if (campagna) segnaRecinti(griglia, campagna.lott);      // siepi e graticci fermano chi cammina
  // le strade vissute: carretti, botti, panni stesi, animali (mondo/strade-vive.js); non dove ci sono i banchi dei mestieri
  let vive = null;
  if (await modelliVive) {
    grigliaDeiMestieri(griglia, false); vive = stradeVive({ lotti, borghi, strade, griglia }); grigliaDeiMestieri(griglia, true);
  }
  // la vita di strada (?vita): arredo lungo le facciate, gente con un gesto, insegne, stemmi (mondo/vita.js)
  let vita = null;
  if (MONDO === 'citta' && await modelliVita) {
    const dati = vitaDiStrada({ lotti, borghi, strade, griglia, campi: campagna?.lott.campi, luoghi: LUOGHI.filter(l => mondoDi(l) === 'citta') });
    segnaArredo(griglia, dati);
    vita = new Vita(scene, dati);
  }

  await passo('Muro su muro…');
  cantiere.costruisci(scene);

  await passo('La gente esce di casa…');
  // dove si cammina: il ponte, il pavimento di Santa Reparata, altrimenti il terreno
  const quotaIn = (x, z) => sulPonte(x, z) ?? quotaPavimento(x, z) ?? quota(x, z);
  impostaQuotaMuri(quota, VICINO);     // il piede dei muri sporco, alla quota del terreno
  modelli = params.has('manichini') ? null : await figure;
  animali = modelli ? await bestie : null;
  const controlli = new Controlli(camera, renderer.domElement, griglia, quotaIn, opzComandi());
  const partenza = params.get('da');
  // ?da=x,z,direzione: da dove si parte (lo usa anche la linea del tempo); se lì c'è una casa, il posto libero più vicino
  if (partenza) { const [x, z, y] = partenza.split(',').map(Number); const q = postoLibero(griglia, x, z) || [x, z]; controlli.colloca(q[0], q[1], y || 0, 0); }
  else if (scenaIniziale?.vista) collocaVista(controlli, scenaIniziale.vista);
  else controlli.colloca(20, -46, 2.62, -0.02);

  mondo = { cielo, acqua, griglia, cantiere, monumenti, lotti, strade, controlli, quotaIn, suoni: new Suoni(), mestieri, alberi, vegetazione, case: caseB, campagna, vita };
  if (vive) mondo.vive = new StradeVive(scene, vive, await modelliVive, animali, { griglia, massimo: PROFILO.animali });
  await attrezziPronti;
  mondo.mani = new AttrezziInMano(scene);
  // banchi e cose per strada vanno nella griglia prima della gente, che cerca subito i suoi percorsi
  mondo.vive?.giornata(giornata.festa); grigliaDeiMestieri(griglia, giornata.festa);
  mondo.abitanti = creaAbitanti();
  creaZuffa();
  impostaGiornata(giornata.id, { ora });
  impostaComposizione();
  if (PROFILO.leggera) applicaProfilo();
  controlli.movimentoRidotto = movimentoRidotto;
  mappa = new Mappa({ vai: l => { vaiA(l); ui.apri(l); } }, LUOGHI.filter(l => mondoDi(l) === 'citta' && !l.gruppo && dellEpoca(l, EPOCA)), TAPPE.map(t => t.luogo).filter(Boolean));
  mappa.prepara(strade);
  mappa.mostra(ui.conMappa);
  await passo('');
  ricordaDurata((performance.now() - t0) / 1000);
  console.info(tempiCaricamento.join(' · '));
  console.info(`città pronta in ${((performance.now() - t0) / 1000).toFixed(1)} s · lotti ${lotti.length} · borghi ${borghi.length} · oggetti ${cantiere.mesh.length}` +
    (KIT.pezzi ? ` · kit ${(cantiere.triangoliKit / 1e6).toFixed(1)} M triangoli · pozzi ${pozzi.length}` : ' · senza kit'));
  ui.pronto();
  setTimeout(avvioRiuscito, 20000);
  if (interrotta) ui.avviso(t('avviso.interrotta'), 12000);
  if (params.has('subito')) entra();
  if (params.has('visita')) apriVisita();
  if (params.get('epoca') === 'oggi') impostaEpoca('oggi');
}

/**
 * Dalla linea del tempo, verso l'altra epoca: la pagina si ricarica nello
 * stesso punto e con la stessa direzione (?da), e la città si ricostruisce
 * (mondo/epoca.js). Le scene e la giornata non passano: sono dell'epoca di prima.
 */
function ricostruisci(e, altri = {}) {
  const u = new URL(location.href);
  if (e === '1216') u.searchParams.delete('epoca'); else u.searchParams.set('epoca', e);
  for (const k of ['scena', 'racconto', 'visita', 'percorso', 'classe', 'tappa', 'giorno', 'ora', 'gioco']) u.searchParams.delete(k);
  const c = mondo?.controlli;
  if (c && !c.volo) u.searchParams.set('da', `${c.pos.x.toFixed(1)},${c.pos.z.toFixed(1)},${c.yaw.toFixed(2)}`);
  u.searchParams.set('subito', '');
  for (const [k, v] of Object.entries(altri)) u.searchParams.set(k, v);
  ui.avviso(t(altri.racconto !== undefined || altri.visita !== undefined || altri.percorso !== undefined ? 'tempo.racconto' : 'tempo.ricostruisco', { e }), 60000);
  // con pausa() e non con un setTimeout, che il browser può rallentare fino a non partire più
  pausa().then(() => location.assign(u));
}

/** I dati e i costruttori del 1300, in un pezzo a parte che la città del 1216 non scarica. */
async function carica1300() {
  const [osm, strade, cerchia, mura] = await Promise.all([
    import('./dati/osm-1300.js'), import('./dati/strade-1300.js'), import('./dati/cerchia-1300.js'), import('./mondo/mura-1300.js')
  ]);
  return {
    strade: componiStrade1300(strade, osm.STRADE),
    dentroLimite: cerchia.dentroLimite, limite: cerchia.LIMITE,
    muraOltrarno1300: mura.muraOltrarno1300, porteInCantiere: mura.porteInCantiere
  };
}

/**
 * I borghi del 1300: le case lungo le strade fra la cerchia vecchia e la
 * nuova, sempre più rade allontanandosi dal centro (decisione del 6/11/2026).
 * Fitte vicino alla cerchia vecchia, dove i borghi esistevano già nel 1216;
 * verso le mura nuove orti e campi. Le proporzioni sono ipotesi.
 */
async function borghi1300(cantiere, griglia, strade, d1300, avanza) {
  const lotti = lottiBorghi1300(griglia, strade, d1300.dentroLimite, d1300.limite);
  for (let i = 0; i < lotti.length; i += 250) {
    costruisciLotti(cantiere, lotti.slice(i, i + 250));
    avanza(Math.min(1, (i + 250) / lotti.length)); await pausa();
  }
  return lotti;
}

/**
 * Campi, il castello del convito: un luogo a parte (?luogo=campi). Niente
 * città, niente fiume: la piana, il castello, gli invitati a tavola.
 */
async function costruisciCampiMondo(passo, figure, bestie, t0) {
  await passo('Il cielo di gennaio…');
  const cielo = new Cielo(renderer, scene);
  await passo('La piana di Campi…');
  creaTerreno(scene, qualita, quotaPianura, false);
  creaVegetazione(scene, { pianura: { quota: quotaPianura, libero: 70 }, tentativi: 3000 });
  await passo('Il castello dei Mazzinghi…');
  const griglia = new Griglia();
  const cantiere = new Cantiere();
  const campi = costruisciCampi(cantiere, griglia);
  cantiere.costruisci(scene);
  await passo('Gli invitati prendono posto…');
  modelli = params.has('manichini') ? null : await figure;
  animali = modelli ? await bestie : null;
  impostaQuotaMuri(campi.quotaIn, { x: 0, z: 0, lato: 2000 });
  const controlli = new Controlli(camera, renderer.domElement, griglia, campi.quotaIn, opzComandi());
  collocaVista(controlli, scenaIniziale?.vista || campi.partenza);
  mondo = { cielo, acqua: null, griglia, cantiere, monumenti: null, lotti: [], strade: [], controlli, quotaIn: campi.quotaIn, suoni: new Suoni(), campi };
  mondo.abitanti = creaAbitanti();
  impostaGiornata(giornata.id, { ora });
  impostaComposizione();
  if (PROFILO.leggera) applicaProfilo();
  controlli.movimentoRidotto = movimentoRidotto;
  await passo('');
  ricordaDurata((performance.now() - t0) / 1000);
  console.info(`Campi pronto in ${((performance.now() - t0) / 1000).toFixed(1)} s · oggetti ${cantiere.mesh.length}`);
  ui.pronto();
  setTimeout(avvioRiuscito, 20000);
  if (interrotta) ui.avviso(t('avviso.interrotta'), 12000);
  if (params.has('subito')) entra();
}

function creaAbitanti() {
  if (MONDO === 'campi') {
    const C = mondo.campi;
    return new Abitanti(scene, [], mondo.griglia, mondo.quotaIn, {
      modelli, animali, numero: 0,
      seduti: C.seduti.filter((_, i) => i % 7 !== 3),     // qualche posto vuoto
      fermi: C.fermi, cavalliFermi: C.cavalli
    });
  }
  // con le immagini belle metà gente in più, e una parte resta fra il ponte e il mercato, dove si lavora e si vende (ipotesi)
  const quanta = params.has('gente') ? +params.get('gente') : Math.round(giornata.gente * PROFILO.gente);
  const abitanti = new Abitanti(scene, mondo.strade, mondo.griglia, mondo.quotaIn, {
    modelli,
    animali,
    // muli, asini e cavalli: più nei giorni di lavoro che a Pasqua (ipotesi)
    numeroAnimali: Math.round(+(params.get('gente') || giornata.gente) * (giornata.festa ? 0.04 : 0.09)),
    numeroCavalieri: Math.round(+(params.get('gente') || giornata.gente) * (giornata.festa ? 0.025 : 0.035)),
    numero: quanta,
    centro: NEL_1300 ? null : { x: 60, z: -210, r: 215, parte: 0.4 },
    raggio: 5000,             // tutta la città, fino ai borghi: le strade sono già solo quelle
    extra: [{ punti: [PONTE_ASSE.A, PONTE_ASSE.B], larghezza: 5.5 }, ...(NEL_1300 ? [] : VIE_MERCATO)],
    gruppi: giornata.gruppi,
    // in chiesa e nella torre degli Amidei (dati/interni.js); ai banchi nei giorni di lavoro (mondo/mestieri.js)
    fermi: [...figureNegliInterni(giornata), ...figureDeiMestieri(giornata, Boolean(modelli)).fermi, ...(modelli && mondo.vita ? mondo.vita.persone(giornata.festa) : [])],
    seduti: figureDeiMestieri(giornata).seduti,
    cavalliFermi: figureDeiMestieri(giornata).cavalliFermi
  });
  // nel 1216 ognuno ha la sua giornata: chi lavora, chi compra, chi porta merci, chi si incontra (mondo/vita-quotidiana.js)
  mondo.quotidiana = modelli && !NEL_1300 ? new VitaQuotidiana(abitanti, { lavoro: !giornata.festa, lotti: mondo.lotti, banchi: postiDiChiCompra(giornata), ora }) : null;
  mondo.mani?.togli();
  if (modelli) mondo.mani?.daiA(abitanti.figure);          // chi lavora nelle botteghe
  if (modelli && mondo.vita) { mondo.vita.attacca(abitanti, giornata.festa); mondo.vita.portano(abitanti); }      // gli attrezzi in mano
  return abitanti;
}

/**
 * La zuffa di Calendimaggio (mondo/zuffa.js): solo nel 1300, il 1° maggio,
 * con le figure e i cavalli di Blender. La sera la città ha un orologio che
 * va da solo (un secondo vero, dodici della città): alle 18.40 la scena parte.
 */
function creaZuffa() {
  mondo.zuffa = null;
  if (!NEL_1300 || MONDO !== 'citta' || giornata.id !== 'maggio' || !modelli || !animali) return;
  mondo.zuffa = new Zuffa(mondo.abitanti, {
    griglia: mondo.griglia, varianti: modelli.varianti, animali,
    avvisa: k => ui.avviso(t(k), k === 'zuffa.dopo' ? 14000 : k === 'zuffa.presto' ? 12000 : 9000)
  });
}
const OROLOGIO_SERA = 12 / 3600;          // ore della città per secondo vero
let tOrologio = 0;
/** Nei giorni di lavoro l'ora scorre da sola, ma non mentre si legge, si parla o si guarda altro. */
const tempoFermo = () => !ui.scorre || !mondo.controlli.attivo || racconto.aperto || visita.aperta || percorso.aperto || dialogo.aperto || epoca === 'oggi' || certezzaAccesa || params.has('cattura');
function scorriGiornata(dt) {
  if (!mondo.quotidiana?.lavoro || tempoFermo()) return;
  ora += dt * PASSO_OROLOGIO;
  if (ora >= giornata.oraMax) { ora = alba(giornata.doy) - 0.3; ui.avviso(t('avviso.nuovoGiorno'), 6000); impostaOra(); }
  if ((tOrologio += dt) > 1) { tOrologio = 0; impostaOra(); const r = document.querySelector('#cursore-ora'); if (r && !r.matches(':active')) r.value = ora; }
}

/** Cambia giornata (giornate.js): sole, foschia, botteghe, campane, gente. */
function impostaGiornata(id, opz = {}) {
  const g = GIORNATE[id];
  if (!g) return;
  const cambia = g !== giornata;
  giornata = g;
  if (opz.ora !== undefined) ora = opz.ora; else if (cambia) ora = g.ora;
  ui.giornata(g, alba(g.doy), ora);
  if (!mondo) return;
  mondo.cielo.giornata(g);
  if (piove) { coperturaAsciutta = NUVOLE_U.copertura.value; NUVOLE_U.copertura.value = 0.9; }   // la giornata riporta le sue nuvole: con la pioggia restano coperte
  mondo.cantiere.giornata(g);
  mondo.case?.giornata(g.festa);
  mondo.campagna?.stagione(stagioneDi(g.doy));
  if (epoca === 'oggi') mostra1216(false);
  mondo.suoni.giornata(g);
  impostaFango(g.doy);
  if (MONDO === 'citta') { mondo.vive?.giornata(g.festa); grigliaDeiMestieri(mondo.griglia, g.festa); mondo.suoni.mestieri(suoniDeiMestieri(g)); mondo.siLavora = true; }
  if (cambia) {
    dialogo.chiudi(); dialogo.avvicina(null);
    mondo.abitanti.distruggi();
    mondo.abitanti = creaAbitanti();
    creaZuffa();
    if (certezzaAccesa || epoca === 'oggi') mondo.abitanti.visibili(false);
  }
  impostaOra();
}

/** Accende o spegne tutto quello che è del 1216: case, monumenti, mura, mestieri, gente, campagna. */
function mostra1216(on) {
  for (const m of mondo.cantiere.mesh) m.visible = on;
  mondo.case?.visibili(on);
  mondo.campagna?.visibili(on);
  mondo.vita?.visibili(on);
  mondo.vive?.visibili(on && !certezzaAccesa);
  mondo.mani?.visibili(on && !certezzaAccesa);
  if (on) { mondo.cantiere.giornata(giornata); mondo.cantiere.certezza(certezzaAccesa); }
  mondo.abitanti.visibili(on && !certezzaAccesa);
  mondo.suoni.mestieri(on ? suoniDeiMestieri(giornata) : []);
}

/**
 * Il 1216 o oggi, nello stesso punto. La prima volta la Firenze di oggi si
 * costruisce (qualche secondo); poi si scambia con il 1216 in un attimo.
 */
async function impostaEpoca(e) {
  if (costruendoOggi && !oggi) return;           // la si sta ancora costruendo
  if (MONDO !== 'citta' || !mondo || e === epoca) return ui.statoEpoca(epoca === 'oggi');
  if (e === 'oggi' && !oggi) {
    ui.avviso(t('oggi.costruisco'), 60000);
    ui.statoEpoca(true);
    try {
      const t0 = performance.now();
      // i luoghi della storia hanno un segno anche oggi, del colore di che cosa ne resta (dati/oggi-luoghi.js)
      const segni = LUOGHI.filter(l => mondoDi(l) === 'citta' && !l.gruppo && dellEpoca(l, EPOCA) && oggiDi(l)).map(l => ({ pos: l.pos, colore: COLORI_RESTA[oggiDi(l).resta] }));
      oggi = await (costruendoOggi ||= costruisciOggi(scene, { pausa, segni }));
      console.info(`Firenze di oggi in ${((performance.now() - t0) / 1000).toFixed(1)} s · ${oggi.volumi.length} volumi · oggetti ${oggi.gruppo.children.length}`);
      oggi.gruppo.visible = false;
      mappa?.preparaOggi(oggi.volumi);
    } catch (err) {
      console.error(err); costruendoOggi = null;
      ui.statoEpoca(false); ui.avviso(t('oggi.errore', { e: EPOCA }), 7000);
      return;
    }
  }
  const adesso = e === 'oggi';
  if (adesso && certezzaAccesa) impostaCertezza(false);
  epoca = e;
  mostra1216(!adesso);
  oggi.gruppo.visible = adesso;
  // con gli alberi di Blender il riquadro lo toglie chi gestisce il dettaglio; altrimenti si diradano le istanze
  if (mondo.vegetazione?.lod) mondo.vegetazione.escludi(adesso ? oggi.riquadro : null); else diradaAlberi(mondo.alberi, oggi.riquadro, adesso);
  // si cammina sulla griglia dell'epoca; chi si trova dentro un muro dell'altra si sposta di poco
  const c = mondo.controlli;
  c.ferma(); c.esciPiano();
  c.griglia = adesso ? oggi.griglia : mondo.griglia;
  c.quotaIn = adesso ? oggi.quotaIn : mondo.quotaIn;
  c.yLiscia = null;
  if (!c.volo) { const q = postoLibero(c.griglia, c.pos.x, c.pos.z); if (q) { c.pos.x = q[0]; c.pos.z = q[1]; } }
  mappa?.epoca(adesso, l => COLORI_RESTA[oggiDi(l)?.resta]);
  ui.statoEpoca(adesso);
  ui.avviso(t(adesso ? 'oggi.pronta' : 'oggi.torna', { e: EPOCA }), adesso ? 9000 : 3000);
}

function impostaOra() {
  if (!mondo) return;
  mondo.cielo.imposta(ora);
  mondo.acqua?.material.uniforms.sunDirection.value.copy(mondo.cielo.dir);
  mondo.case?.orario(ora);
  // l'incudine, le monete e il brusio del mercato solo quando c'è chi lavora
  const siLavora = !mondo.quotidiana || (ora > 7.5 && ora < ORARI.smettono[1]);
  if (siLavora !== mondo.siLavora && epoca !== 'oggi') { mondo.siLavora = siLavora; if (MONDO === 'citta') mondo.suoni.mestieri(siLavora ? suoniDeiMestieri(giornata) : []); }
  ui.ora(formatoOra(ora), oraCanonica(ora, giornata.doy));
}

/* ----------------------------------------------------- post-produzione */
let composer = null, gtao = null;
function impostaComposizione() {
  const w = innerWidth, h = innerHeight, pr = renderer.getPixelRatio();
  composer = new EffectComposer(renderer);
  composer.setPixelRatio(pr);
  composer.setSize(w, h);
  composer.addPass(new RenderPass(scene, camera));
  if (qualita === 'alta') {
    gtao = new GTAOPass(scene, camera, w, h);
    gtao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.4, thickness: 1.2, scale: 1.0, samples: 16 });
    gtao.blendIntensity = 0.85;
    composer.addPass(gtao);
  } else gtao = null;
  // niente bloom: il disco del sole di Sky.js supera il massimo della mezza
  // precisione e la sfocatura spargerebbe l'infinito su tutto lo schermo
  composer.addPass(new OutputPass());
  composer.addPass(new SMAAPass(w * pr, h * pr));
}

/** Ombre e nuvole secondo la qualità. */
function applicaProfilo() {
  mondo.cielo.dimensioneOmbre(PROFILO.ombre, PROFILO.ombreMetri);
  mondo.cielo.nuvoleAccese(!PROFILO.leggera);          // le nuvole e la loro ombra solo con la qualità alta
  renderer.shadowMap.autoUpdate = PROFILO.ombreOgni === 1; renderer.shadowMap.needsUpdate = true;
}

/** Ricarica la pagina nello stesso punto, nella stessa giornata e alla stessa ora. */
function riapri(cambia = () => {}) {
  const u = new URL(location.href), c = mondo?.controlli;
  if (c && !c.volo) u.searchParams.set('da', `${c.pos.x.toFixed(1)},${c.pos.z.toFixed(1)},${c.yaw.toFixed(2)}`);
  u.searchParams.set('giorno', giornata.id); u.searchParams.set('ora', ora.toFixed(2));
  if (c?.attivo) u.searchParams.set('subito', '');
  u.searchParams.delete('scena');
  cambia(u);
  location.replace(u);
}

function cambiaQualita() {
  qualita = qualita === 'alta' ? 'media' : 'alta';
  usaProfilo(qualita);
  renderer.setPixelRatio(pixelPerPixel());
  applicaProfilo();
  impostaComposizione();
  return qualita;
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setPixelRatio(pixelPerPixel());
  renderer.setSize(innerWidth, innerHeight);
  if (composer) impostaComposizione();
});

/** Mette l'osservatore nel punto di vista di una scena (dati/scene.js). */
function collocaVista(c, v) {
  const yaw = Math.atan2(-(v.verso[0] - v.x), -(v.verso[1] - v.z));
  if (v.volo) {
    c.impostaVolo(true);
    c.pos.set(v.x, v.y, v.z); c.yaw = yaw;
    c.pitch = -Math.atan2(v.y - 2, Math.hypot(v.verso[0] - v.x, v.verso[1] - v.z));
  } else {
    c.impostaVolo(false);
    c.colloca(v.x, v.z, yaw, v.pitch ?? 0.04);
  }
  ui.statoVolo(c.volo);
}

/** La città va nella giornata, all'ora e nel punto di vista di una scena. */
function vaiScena(s) {
  if (epoca === 'oggi') impostaEpoca('1216');
  // una scena in un altro mondo (Campi o la città): si riapre la pagina lì
  if (mondoDi(s) !== MONDO) {
    const q = new URLSearchParams(location.search);
    for (const k of ['luogo', 'giorno', 'ora', 'da', 'scena']) q.delete(k);
    if (mondoDi(s) !== 'citta') q.set('luogo', mondoDi(s));
    q.set('scena', s.id); q.set('racconto', '');
    location.search = q.toString();
    return;
  }
  if (s.giornata) impostaGiornata(s.giornata, { ora: s.ora ?? GIORNATE[s.giornata].ora });
  if (s.vista && mondo) collocaVista(mondo.controlli, s.vista);
}

function entra(modo) {
  ui.mostra();
  mondo.controlli.attivo = true;
  mondo.suoni.avvia(camera);
  if (scenaIniziale || params.has('racconto')) racconto.apri(scenaIniziale?.id);
  else if (conPercorso) percorso.apriDa(params);
  else if (modo === 'visita' && MONDO === 'citta') apriVisita();
  else if (modo === 'percorso') apriPercorso();
  else if (!params.has('subito')) ui.avviso(t('avviso.inizio'), 7000);
}

function impostaCertezza(on) {
  certezzaAccesa = on;
  ui.statoCertezza(on);
  mondo.cantiere.certezza(on); mondo.case?.certezza(on); mondo.campagna?.certezza(on); mondo.vive?.visibili(!on); mondo.abitanti.visibili(!on); mondo.mani?.visibili(!on);
}

function apriVisita() {
  if (NEL_1300) return ricostruisci('1216', { visita: '' });
  racconto.chiudi(); percorso.chiudi();
  visita.apri(0);
}

/** Il percorso tra le botteghe: nel 1216, senza altri pannelli aperti a sinistra. */
function apriPercorso() {
  if (NEL_1300) return ricostruisci('1216', { percorso: '' });
  racconto.chiudi(); visita.chiudi(false); dialogo.chiudi();
  percorso.apri();
}

/** Una tappa del percorso: il giorno di lavoro, i colori della certezza spenti, poi davanti all'artigiano. */
async function vaiPercorso(colloca, sfuma = !movimentoRidotto) {
  if (epoca === 'oggi') await impostaEpoca('1216');
  dialogo.chiudi();
  const velo = document.getElementById('dissolvenza');
  if (sfuma) { velo.classList.add('su'); await new Promise(r => setTimeout(r, 280)); }
  if (giornata.id !== GIORNATA_PERCORSO.id || ora < ORARI.pieno[0] || ora > ORARI.pieno[1]) impostaGiornata(GIORNATA_PERCORSO.id, { ora: GIORNATA_PERCORSO.ora });
  if (certezzaAccesa) impostaCertezza(false);
  await colloca();
  if (sfuma) { mondo.controlli.aggiorna(0.016); velo.classList.remove('su'); }
}

/** Una tappa della visita: si va nel punto di vista, con una breve dissolvenza. */
async function vaiTappa(t) {
  if (epoca === 'oggi') await impostaEpoca('1216');
  const sfuma = !movimentoRidotto && mondo;
  const velo = document.getElementById('dissolvenza');
  if (sfuma) { velo.classList.add('su'); await new Promise(r => setTimeout(r, 280)); }
  if (MONDO === 'citta' && giornata.id !== 'pasqua') impostaGiornata('pasqua');
  collocaVista(mondo.controlli, t.vista);
  if (t.certezza && !certezzaAccesa) { certezzaDallaVisita = true; impostaCertezza(true); }
  if (!t.certezza && certezzaDallaVisita) { certezzaDallaVisita = false; impostaCertezza(false); }
  if (sfuma) { mondo.controlli.aggiorna(0.016); velo.classList.remove('su'); }
}

/**
 * In classe si sta un po' più indietro, per vedere tutta la bottega ma sempre
 * entro la distanza per parlare, e di lato se un cliente copre l'artigiano.
 */
function postoInClasse(a, q) {
  const verso = Math.atan2(q[0] - a.x, q[1] - a.z);
  const coperto = p => mondo.abitanti.figure.some(f => {
    if (!f.fermo || f.artigiano === a.id) return false;
    const dx = p[0] - a.x, dz = p[1] - a.z, l = Math.hypot(dx, dz), s = ((f.x - a.x) * dx + (f.z - a.z) * dz) / l;
    return s > 0.4 && s < l && Math.abs((f.x - a.x) * dz - (f.z - a.z) * dx) / l < 0.6;
  });
  for (const lato of [0, 0.35, -0.35, 0.7, -0.7]) for (const r of [4.6, 4, 3.5]) {
    const p = [a.x + Math.sin(verso + lato) * r, a.z + Math.cos(verso + lato) * r];
    if (mondo.griglia.percorribile(...p) && !coperto(p)) return p;
  }
  return q;
}

/** Davanti a un artigiano che lavora; se è festa si passa al giorno di lavoro. */
async function vaiArtigiano(id, inClasse = false) {
  const a = mondo?.mestieri?.artigiani.find(x => x.id === id);
  if (!a) return;
  if (epoca === 'oggi') await impostaEpoca('1216');
  if (giornata.festa) { impostaGiornata('febbraio'); ui.avviso(t('avviso.botteghe'), 7000); }
  // prima delle 8 e dopo le 16 può non essere al suo posto
  if (mondo.quotidiana && (ora < ORARI.pieno[0] || ora > ORARI.pieno[1])) { ora = 9.5; ui.giornata(giornata, alba(giornata.doy), ora); impostaOra(); }
  let q = postoLibero(mondo.griglia, ...a.davanti) || a.davanti;
  if (inClasse) q = postoInClasse(a, q);
  mondo.controlli.impostaVolo(false); ui.statoVolo(false);
  // e la bottega resta a destra del pannello, dove sullo schermo c'è posto
  const scarto = inClasse && innerWidth > 640 ? 0.3 : 0;
  mondo.controlli.colloca(q[0], q[1], Math.atan2(-(a.x - q[0]), -(a.z - q[1])) + scarto, -0.06);
}
/** L'artigiano più vicino con cui parlare, entro cinque metri (già in conversazione: sette). */
function artigianoVicino(p) {
  if (epoca === 'oggi' || certezzaAccesa || mondo.controlli.volo || mondo.controlli.piano) return null;
  let best = null, bd = 5;
  for (const f of mondo.abitanti.figure) {
    if (!f.artigiano || f.nascosto || !f.fermo) continue;       // chi è a casa o per strada non è al lavoro
    const d = Math.hypot(f.x - p.x, f.z - p.z) - (f === dialogo.figura ? 2 : 0);
    if (d < bd) { bd = d; best = f; }
  }
  return best;
}

function vaiA(l) {
  const c = mondo.controlli;
  c.esciPiano();
  // un luogo in cui si entra dice da dove guardarlo, per non arrivare già dentro
  if (l.davanti && !c.volo) { const [x, z] = l.davanti; c.colloca(x, z, Math.atan2(-(l.pos[0] - x), -(l.pos[1] - z)), 0.08); return; }
  // si guarda il luogo da qualche metro, da un punto dove si può stare
  for (let r = 8; r < 40; r += 2) for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
    const x = l.pos[0] + Math.cos(a) * r, z = l.pos[1] + Math.sin(a) * r;
    if (c.griglia.percorribile(x, z)) {
      const yaw = Math.atan2(-(l.pos[0] - x), -(l.pos[1] - z));
      if (c.volo) { c.pos.set(x, c.pos.y, z); c.yaw = yaw; }
      else c.colloca(x, z, yaw, 0.08);
      return;
    }
  }
  c.impostaVolo(true); c.colloca(l.pos[0], l.pos[1] + 80, 0, -0.6);
}

/* ------------------------------------------------------------- ciclo */
// Nei primi secondi dentro la città si contano i fotogrammi: se va a scatti e
// nessuno ha scelto la qualità, si alleggeriscono le immagini e lo si dice.
const scioltezza = { t: 0, n: 0, fatto: false };
function controllaScioltezza(vero) {
  if (scioltezza.fatto) return;
  scioltezza.t += vero; scioltezza.n++;
  if (scioltezza.t < 4) return;
  scioltezza.fatto = true;
  const fps = scioltezza.n / scioltezza.t;
  if (fps < 12 && qualita === 'alta' && !preferenzaQualita && !ui.qualitaScelta) {
    cambiaQualita();
    ui.segna('#seg-qualita', 'media');
    ui.avviso(t('avviso.lento'), 7000);
  }
}
/**
 * Con la qualità leggera, se va ancora a scatti si disegnano meno pixel: due
 * passi al massimo. Se un passo non aiuta (il freno non è la scheda video),
 * si torna indietro e non si tocca più.
 */
const misura = { t: 0, n: 0, prima: 0, fatto: false };
function adattaPixel(vero) {
  if (!PROFILO.leggera || misura.fatto) return;
  if (vero > 0.5) { misura.t = misura.n = 0; return; }        // scheda in secondo piano, o un caricamento
  misura.t += vero; misura.n++;
  if (misura.t < 4) return;
  const fps = misura.n / misura.t;
  misura.t = misura.n = 0;
  const cambia = s => { scala = s; renderer.setPixelRatio(pixelPerPixel()); impostaComposizione(); };
  if (misura.prima && fps < misura.prima * 1.1) { cambia(Math.min(1, scala / 0.8)); misura.fatto = true; return; }
  if (fps >= 24) { misura.prima = 0; return; }
  if (scala < 0.7) { misura.fatto = true; return; }
  misura.prima = fps; cambia(scala * 0.8);
}

/* La pioggia (collana, src/collana/pioggia.js): dalle impostazioni, per
   qualsiasi giornata. Copre il cielo e ne scurisce l'ombra delle nuvole;
   è una scelta d'atmosfera [disegno], come la foschia. */
const pioggia = creaPioggia(5000, { metri: 1 });
scene.add(pioggia.mesh);
function impostaPioggia(on){
  piove = on;
  pioggia.accendi(on ? 1 : 0);
  if (on) { coperturaAsciutta ??= NUVOLE_U.copertura.value; NUVOLE_U.copertura.value = 0.9; }
  else if (coperturaAsciutta !== null) { NUVOLE_U.copertura.value = coperturaAsciutta; coperturaAsciutta = null; }
}
if (ui.pioggia) impostaPioggia(true);

const orologio = new Clock();
let tHud = 0, fotogramma = 0;
function ciclo() {
  requestAnimationFrame(ciclo);
  const vero = orologio.getDelta(), dt = Math.min(0.05, vero);
  if (mondo) {
    const c = mondo.controlli;
    c.aggiorna(dt, Math.min(vero, 0.5));
    if (c.attivo) { controllaScioltezza(vero); adattaPixel(vero); }
    if (PROFILO.ombreOgni > 1 && fotogramma++ % PROFILO.ombreOgni === 0) renderer.shadowMap.needsUpdate = true;
    // a piedi, fra le case, i particolari lontani non si vedono: in volo, sulle torri e lungo il fiume sì
    const oltre = !PROFILO.leggera || c.volo || c.piano ? Infinity : PROFILO.oltre * (MONDO === 'citta' && distanzaFiume(camera.position.x, camera.position.z) < 45 ? 2.5 : 1);
    mondo.cielo.segui(camera.position);
    mondo.cielo.passa(dt);
    pioggia.update(dt, camera);
    if (mondo.acqua) mondo.acqua.material.uniforms.time.value += dt * 0.55;
    // la sera del 1° maggio 1300 l'ora va avanti da sola, fino a dopo la zuffa
    if (mondo.zuffa && c.attivo && ora < giornata.oraMax) {
      ora = Math.min(giornata.oraMax, ora + dt * OROLOGIO_SERA);
      if ((tOrologio += dt) > 1) { tOrologio = 0; impostaOra(); const r = document.querySelector('#cursore-ora'); if (r) r.value = ora; }
    }
    scorriGiornata(dt);
    mondo.zuffa?.aggiorna(dt, ora);
    if (!mondo.abitanti.nascosti) mondo.quotidiana?.aggiorna(dt, ora, camera.position);
    mondo.abitanti.aggiorna(dt, camera.position);
    mondo.cantiere.aggiornaLod(camera.position, oltre);
    mondo.vegetazione?.aggiorna?.(camera.position);
    mondo.case?.aggiorna(camera.position, camera, oltre * 2);
    mondo.campagna?.aggiorna(camera.position);
    mondo.vita?.aggiorna(camera.position);
    mondo.vive?.aggiorna(dt, camera.position);
    mondo.mani?.aggiorna(camera.position);
    mondo.suoni.aggiorna(dt, camera, mondo.abitanti);
    if (mappa && c.attivo) mappa.aggiorna(camera.position.x, camera.position.z, c.yaw);
    if ((tHud += dt) > 0.25) {
      tHud = 0;
      let best = null, bd = Infinity;
      for (const l of LUOGHI) {
        if (mondoDi(l) !== MONDO || !dellEpoca(l, EPOCA)) continue;
        const d = Math.hypot(camera.position.x - l.pos[0], camera.position.z - l.pos[1]);
        if (d < l.raggio && d < bd) { bd = d; best = l; }
      }
      if (c.piano) best = STANZE[c.piano.id];
      if (MONDO === 'citta') {
        salire.aggiorna(c.attivo && epoca !== 'oggi' && !racconto.aperto && !visita.aperta && !percorso.aperto);
        const f = c.attivo && !racconto.aperto && !visita.aperta ? artigianoVicino(camera.position) : null;
        if (dialogo.aperto && f !== dialogo.figura) dialogo.chiudi();
        else if (dialogo.aperto) mondo.abitanti.conversa(f, camera.position);
        dialogo.avvicina(f);
      }
      ui.luogoVicino(c.attivo && !dialogo.aperto && !racconto.aperto && !visita.aperta && !percorso.aperto ? best : null);
    }
    composer.render(dt);
  }
}

// per le verifiche dalla console: ?debug
if (params.has('debug')) window.citta = {
  salite: SALITE,
  renderer, scene, camera, get mondo() { return mondo; }, get oggi() { return oggi; }, impostaEpoca, get composer() { return composer; }, get giornata() { return giornata; }, impostaGiornata, racconto, vaiScena,
  get figure() { return modelli; }, get animali() { return animali; }, tempi: tempiCaricamento, visita, percorso, ui, dialogo, salire, vaiArtigiano,
  /** Salva un fotogramma a piena risoluzione (solo con il server di sviluppo). */
  async cattura(nome = 'cattura') {
    composer.render(0.016);
    const url = renderer.domElement.toDataURL('image/png');
    return (await fetch('/__cattura?nome=' + nome, { method: 'POST', body: url })).text();
  },
  /** Fa passare dei secondi della giornata senza disegnarli (mondo/vita-quotidiana.js). */
  avanza(secondi) {
    for (let k = 0; k < secondi * 20; k++) { ora += 0.05 * PASSO_OROLOGIO; mondo.quotidiana?.aggiorna(0.05, ora, camera.position); mondo.abitanti.aggiorna(0.05, camera.position); }
    impostaOra();
    return mondo.quotidiana?.conta();
  },
  /** Mette l'osservatore in un punto e lo fa guardare in una direzione. */
  guarda(x, z, yaw, pitch = 0, y) {
    const c = mondo.controlli;
    if (y !== undefined) { c.impostaVolo(true); c.pos.set(x, y, z); c.yaw = yaw; c.pitch = pitch; }
    else { c.impostaVolo(false); c.colloca(x, z, yaw, pitch); }
    c.aggiorna(0.016);
  }
};

costruisci().catch(e => { console.error(e); ui.errore(e.message); });
ciclo();
