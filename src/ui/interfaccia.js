import { LIVELLI } from '../mondo/materiali.js';
import { LUOGHI as TUTTI, dellEpoca } from '../dati/luoghi.js';
import { TRECENTO } from '../dati/trecento-luoghi.js';
import { MONDO, mondoDi } from '../mondo/dove.js';
import { voce } from './voce.js';
import { applicaTesti, fase as faseL, giornata as giornataL, impostaLingua, inglese, lang, ora as oraL, scheda as schedaL, schedaOggi, suLingua, t } from './lingua.js';
import { COLORI_RESTA } from '../dati/oggi-luoghi.js';
import { EPOCA } from '../mondo/epoca.js';
import { ARTIGIANI, GRUPPI_ARTIGIANI } from '../dati/artigiani.js';
import { creaAnnunci } from '../collana/annunci.js';

// per i lettori di schermo (collana): il luogo vicino si annuncia
const annuncia = creaAnnunci('annuncio');

// i luoghi del mondo in cui si è: la città, oppure un luogo a parte (Campi)
const LUOGHI = TUTTI.filter(l => mondoDi(l) === MONDO && dellEpoca(l, EPOCA));

/* =====================================================================
   L'INTERFACCIA

   Pensata per chiunque, anche per chi non ha mai usato un videogioco:
   due scelte grandi all'ingresso (visita guidata o esplora da solo), una
   barra che dice quanto manca al caricamento, pulsanti grandi con parole
   di tutti i giorni, un aiuto, e le impostazioni (lingua, giornata,
   immagini, testo più grande, movimento ridotto, voce, mappa) che il
   dispositivo ricorda. Tutti i testi passano da ui/lingua.js: italiano o
   inglese, e si cambia senza ricaricare la città.
   ===================================================================== */

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// [da verificare] (e in inglese [to be checked]) e «le fonti divergono» restano visibili anche nella scheda
const evidenzia = s => esc(s).replace(/\[(da verificare|to be checked)[^\]]*\]/g, m => `<span class="verifica">${m}</span>`);
const badge = l => `<span class="badge" style="background:${LIVELLI[l].colore}">${t('livello.' + l)}</span>`;
const badgeResta = k => `<span class="badge" style="background:${COLORI_RESTA[k]}">${t('oggi.resta.' + k)}</span>`;

// le preferenze restano sul dispositivo; se il browser non le salva, si va avanti senza
const ricorda = (k, v) => { try { localStorage.setItem('citta.' + k, JSON.stringify(v)); } catch (e) { /* niente */ } };
const ricordato = (k, def) => { try { const v = localStorage.getItem('citta.' + k); return v === null ? def : JSON.parse(v); } catch (e) { return def; } };

const DESTRA = ['#scheda', '#elenco', '#aiuto', '#impostazioni'];

export class Interfaccia {
  /**
   * @param {object} az azioni: entra(modo), visita(), percorso(), certezza(on), volo(on), inVolo(), ora(h), vai(luogo),
   *   qualita(v), giorno(id), racconto(), movimentoRidotto(on), leggiTappe(on), mappa(on), lingua(l)
   */
  constructor(az) {
    this.az = az;
    this.vicino = null;
    this.pronta = false;
    this.scelta = null;
    this.dentro = false;
    this.aperta = null;          // la scheda aperta, per ridisegnarla se cambia la lingua
    applicaTesti();
    voce.lingua = inglese() ? 'en-GB' : 'it-IT';

    // l'ingresso: si può scegliere anche prima che la città sia pronta
    $('#b-visita-inizio').addEventListener('click', () => this.scegli('visita'));
    $('#entra').addEventListener('click', () => this.scegli('esplora'));
    $('#b-percorso-inizio').addEventListener('click', () => this.scegli('percorso'));
    $('#b-percorso-elenco').addEventListener('click', () => { this.chiudiDestra(); az.percorso(); });

    $('#b-certezza').addEventListener('click', () => this.certezza());
    $('#b-volo').addEventListener('click', () => this.volo());
    // la linea del tempo: 1216 e 1300 sono due città, oggi si sovrappone a quella che c'è
    for (const b of document.querySelectorAll('#linea-tempo button')) b.addEventListener('click', () => this.scegliEpoca(b.dataset.epoca));
    // a Campi non ci sono né il 1300 né una Firenze di oggi da mostrare
    if (MONDO === 'campi') $('#linea-tempo').hidden = true;
    // le giornate dell'epoca: nel 1216 il 10 febbraio e la Pasqua, nel 1300 il 1° maggio
    const giorni = EPOCA === '1300' ? ['maggio'] : ['febbraio', 'pasqua'];
    for (const b of document.querySelectorAll('#seg-giorno button')) b.hidden = !giorni.includes(b.dataset.v);
    this.inOggi = false;
    this.segnaEpoca();
    $('#b-luoghi').addEventListener('click', () => this.alterna('#elenco'));
    $('#b-aiuto').addEventListener('click', () => this.alterna('#aiuto'));
    $('#b-impostazioni').addEventListener('click', () => this.alterna('#impostazioni'));
    // sul telefono la barra tiene una riga sola: gli altri comandi si aprono con «Altri comandi» (stile.css)
    $('#b-altro').addEventListener('click', () => $('#b-altro').setAttribute('aria-expanded', $('#barra').classList.toggle('tutta')));
    $('#b-racconto').addEventListener('click', () => az.racconto());
    for (const id of ['#b-visita-elenco', '#b-visita-aiuto']) $(id).addEventListener('click', () => { this.chiudiDestra(); az.visita(); });
    $('#cursore-ora').addEventListener('input', e => az.ora(+e.target.value));
    for (const b of document.querySelectorAll('.destra > .chiudi')) b.addEventListener('click', () => { b.parentElement.hidden = true; if (b.parentElement.id === 'scheda') this.aperta = null; });

    // impostazioni
    for (const b of document.querySelectorAll('#seg-lingua button')) b.addEventListener('click', () => impostaLingua(b.dataset.v));
    this.segna('#seg-lingua', lang());
    for (const b of document.querySelectorAll('#seg-giorno button')) b.addEventListener('click', () => az.giorno(b.dataset.v));
    for (const b of document.querySelectorAll('#seg-qualita button')) b.addEventListener('click', () => { az.qualita(b.dataset.v); this.segna('#seg-qualita', b.dataset.v); ricorda('qualita', b.dataset.v); this.qualitaScelta = b.dataset.v; });
    const testo = $('#i-testo'), movimento = $('#i-movimento');
    testo.checked = ricordato('testoGrande', false);
    movimento.checked = ricordato('movimentoRidotto', matchMedia('(prefers-reduced-motion: reduce)').matches);
    const applica = () => {
      document.documentElement.classList.toggle('testo-grande', testo.checked);
      document.documentElement.classList.toggle('movimento-ridotto', movimento.checked);
      az.movimentoRidotto(movimento.checked);
    };
    testo.addEventListener('change', () => { ricorda('testoGrande', testo.checked); applica(); this.misuraBarra?.(); });
    // leggere da sola ogni tappa; la mappa nell'angolo
    // la pioggia (collana): una scelta d'atmosfera, non il meteo di quel giorno
    const pioggia = $('#i-pioggia');
    pioggia.checked = ricordato('pioggia', false);
    pioggia.addEventListener('change', () => { ricorda('pioggia', pioggia.checked); az.pioggia?.(pioggia.checked); });
    this.pioggia = pioggia.checked;
    // il 10 febbraio l'ora scorre e la gente vive la sua giornata (mondo/vita-quotidiana.js)
    const scorre = $('#i-scorre');
    scorre.checked = this.scorre = ricordato('scorre', true);
    scorre.addEventListener('change', () => { ricorda('scorre', scorre.checked); this.scorre = scorre.checked; });
    const leggi = $('#i-voce'), mappa = $('#i-mappa');
    if (!voce.disponibile) $('#riga-voce').hidden = true;
    leggi.checked = ricordato('leggiTappe', false);
    mappa.checked = ricordato('mappa', true);
    leggi.addEventListener('change', () => { ricorda('leggiTappe', leggi.checked); az.leggiTappe?.(leggi.checked); if (!leggi.checked) voce.ferma(); });
    mappa.addEventListener('change', () => { ricorda('mappa', mappa.checked); az.mappa?.(mappa.checked); });
    this.leggiTappe = leggi.checked;
    this.conMappa = mappa.checked;
    movimento.addEventListener('change', () => { ricorda('movimentoRidotto', movimento.checked); applica(); });
    this.applicaPreferenze = applica;
    this.qualitaScelta = ricordato('qualita', null);          // null: nessuno l'ha mai scelta
    this.qualitaRicordata = this.qualitaScelta || 'alta';
    this.segna('#seg-qualita', this.qualitaRicordata);
    this.soloLeggera = () => { const b = $('#seg-qualita button[data-v="alta"]'); b.disabled = true; suLingua(() => { b.title = t('imp.soloLeggere'); }); b.title = t('imp.soloLeggere'); $('#nota-qualita').hidden = false; };

    addEventListener('keydown', e => {
      if (e.repeat || !this.dentro || (e.target.closest && e.target.closest('input'))) return;
      if (e.code === 'KeyC' && !az.inVolo() && !$('#b-certezza').hidden) this.certezza();
      if (e.code === 'KeyF') this.volo();
      if (e.code === 'KeyO' && MONDO !== 'campi') this.oggi();
      if (e.code === 'KeyI' && this.vicino) this.apri(this.vicino);
      if (e.code === 'KeyR') az.racconto();
      if (e.code === 'Escape') this.chiudiDestra();
    });

    this.disegnaLegenda();
    this.disegnaElenco();
    $('#elenco-luoghi').addEventListener('click', e => {
      const a = e.target.closest('button[data-artigiano]');
      if (a) { this.chiudiDestra(); return az.artigiano(a.dataset.artigiano); }
      const b = e.target.closest('button[data-id]');
      if (!b) return;
      const l = LUOGHI.find(x => x.id === b.dataset.id);
      az.vai(l); this.apri(l);
    });
    $('#vicino').addEventListener('click', e => { if (e.target.closest('.leggi') && this.vicino) this.apri(this.vicino); });

    // a Campi non c'è la visita della città: si entra nel castello
    if (MONDO === 'campi') this.soloEsplora('campi.entra');

    // la lingua cambia: si ridisegna quello che non è testo fisso della pagina
    suLingua(() => {
      voce.ferma();
      voce.lingua = inglese() ? 'en-GB' : 'it-IT';
      this.segna('#seg-lingua', lang());
      this.disegnaLegenda();
      this.disegnaElenco();
      if (this.giornataMostrata) this.giornata(...this.giornataMostrata);
      if (this.oraMostrata) this.ora(...this.oraMostrata);
      const v = this.vicino; this.vicino = undefined; this.luogoVicino(v);
      if (this.aperta && !$('#scheda').hidden) this.apri(this.aperta);
      if (!this.pronta && this.ultimoCarico) this.caricamento(...this.ultimoCarico);
      if (this.pronta && !this.dentro) $('#progresso').textContent = t('carico.pronta');
      this.az.lingua?.(lang());
    });
  }

  /** La legenda in parole di tutti i giorni; le definizioni precise restano in materiali.js e nel PIANO. */
  disegnaLegenda() {
    if (this.inOggi) {
      $('#legenda').innerHTML = `<b>${esc(t('oggi.legenda'))}</b>` + Object.entries(COLORI_RESTA)
        .map(([k, c]) => `<div><i style="background:${c}"></i><span>${esc(t('oggi.resta.' + k))}</span></div>`).join('');
      return;
    }
    $('#legenda').innerHTML = `<b>${esc(t('legenda.titolo'))}</b>` + Object.entries(LIVELLI)
      .map(([k, l]) => `<div><i style="background:${l.colore}"></i><span>${t('livello.' + k)}<small>${t('legenda.' + k)}</small></span></div>`).join('');
  }

  /** I luoghi principali, poi le porte della cerchia in un gruppo che si apre. */
  disegnaElenco() {
    const colore = l => (this.inOggi && COLORI_RESTA[schedaOggi(l)?.resta]) || LIVELLI[l.forma.livello].colore;
    const voceElenco = l => `<li><button data-id="${l.id}"><i style="background:${colore(l)}"></i>${esc(schedaL(l).nome)}</button></li>`;
    const porte = LUOGHI.filter(l => l.gruppo === 'porte');
    // gli artigiani con cui si parla (dati/artigiani.js), per gruppo: solo nella città del 1216
    const lg = inglese() ? 1 : 0, chi = Object.entries(ARTIGIANI);
    const botteghe = MONDO !== 'citta' || EPOCA !== '1216' || this.inOggi ? '' : `<li class="gruppo"><details><summary>${esc(t('elenco.botteghe', { n: chi.length }))}</summary><ul>${Object.entries(GRUPPI_ARTIGIANI)
      .map(([g, nome]) => `<li class="sottotitolo">${esc(nome[lg])}</li>` + chi.filter(([, a]) => a.gruppo === g).map(([id, a]) => `<li><button data-artigiano="${id}"><i style="background:${LIVELLI.ipotesi.colore}"></i>${esc(a.nome[lg])}</button></li>`).join('')).join('')}</ul></details></li>`;
    $('#elenco-luoghi').innerHTML = botteghe + LUOGHI.filter(l => !l.gruppo).map(voceElenco).join('') +
      (porte.length ? `<li class="gruppo"><details><summary>${esc(t('elenco.porte', { n: porte.length }))}</summary><ul>${porte.map(voceElenco).join('')}</ul></details></li>` : '');
  }

  /** Un solo pulsante d'ingresso (Campi, o chi arriva dal gioco su una scena). */
  soloEsplora(chiave) {
    for (const id of ['#b-visita-inizio', '#b-visita-elenco', '#b-visita-aiuto', '#b-percorso-inizio']) $(id).hidden = true;
    if (MONDO === 'campi') $('#b-percorso-elenco').hidden = true;
    const b = $('#entra');
    b.dataset.tHtml = chiave; b.innerHTML = t(chiave);
    b.classList.add('primario');
    $('.scelte-avvio').style.gridTemplateColumns = '1fr';
  }

  scegli(modo) {
    if (this.pronta) { this.az.entra(modo); return; }
    this.scelta = modo;
    for (const id of ['#b-visita-inizio', '#entra']) $(id).setAttribute('aria-busy', 'true');
    // la conferma sta sul pulsante scelto, che si vede anche sugli schermi bassi
    const b = $(modo === 'visita' ? '#b-visita-inizio' : modo === 'percorso' ? '#b-percorso-inizio' : '#entra');
    (b.querySelector('small') || b).textContent = t('carico.entro');
  }

  /** Il caricamento: frazione da 0 a 1, che cosa si sta facendo, quanto manca in secondi. */
  caricamento(f, fase, restano) {
    this.ultimoCarico = [f, fase, restano];
    const pc = Math.round(Math.max(0, Math.min(1, f)) * 100);
    // il tempo che resta non risale mai: una stima che cresce sembra un passo indietro
    if (this.restano !== undefined) restano = Math.min(this.restano, restano);
    this.restano = restano;
    $('#riempimento').style.width = pc + '%';
    $('#traccia').setAttribute('aria-valuenow', pc);
    const quanto = restano > 1.5 ? t('carico.ancora', { n: restano < 10 ? Math.ceil(restano) : Math.round(restano / 5) * 5 }) : pc >= 90 ? t('carico.quasi') : '';
    $('#progresso').textContent = t('carico.titolo', { pc, quanto });
    if (!this.scelta && fase) $('#fase').textContent = faseL(fase);
  }
  progresso(msg) { $('#fase').textContent = faseL(msg); }

  pronto() {
    this.pronta = true;
    $('.caricamento').classList.add('pronto');
    $('#progresso').textContent = t('carico.pronta');
    $('#fase').textContent = '';
    for (const id of ['#b-visita-inizio', '#entra']) $(id).removeAttribute('aria-busy');
    if (this.scelta) this.az.entra(this.scelta);
    else ($('#b-visita-inizio').hidden ? $('#entra') : $('#b-visita-inizio')).focus();
  }

  /** Se qualcosa va storto: lo si dice in parole semplici, con un pulsante per riprovare. */
  errore(dettaglio) {
    $('.caricamento').innerHTML = `<p class="errore"><b>${esc(t('errore.titolo'))}</b><br>${esc(t('errore.testo', { e: dettaglio }))}</p>`;
    $('.scelte-avvio').innerHTML = `<button class="grande primario" onclick="location.reload()">${esc(t('errore.riprova'))}</button>`;
    $('#come').hidden = true;
  }

  mostra() {
    this.dentro = true;
    $('#avvio').hidden = true;
    for (const s of ['#testata', '#barra']) $(s).hidden = false;
    // i riquadri in basso stanno sempre sopra la barra, anche quando va a capo
    const barra = $('#barra');
    this.misuraBarra = () => document.documentElement.style.setProperty('--sopra-barra', (barra.getBoundingClientRect().height + 28) + 'px');
    this.misuraBarra();
    if (window.ResizeObserver) new ResizeObserver(this.misuraBarra).observe(barra);
  }

  /** Un messaggio breve in alto, che sparisce da solo. */
  avviso(testo, ms = 5000) {
    const a = $('#avviso');
    a.textContent = testo; a.hidden = false;
    clearTimeout(this.tAvviso);
    this.tAvviso = setTimeout(() => { a.hidden = true; }, ms);
  }
  nascondiAvviso() { $('#avviso').hidden = true; }

  segna(gruppo, v) { for (const b of document.querySelectorAll(gruppo + ' button')) b.setAttribute('aria-pressed', b.dataset.v === v); }

  chiudiDestra() { if (voce.bottone?.closest('#scheda')) voce.ferma(); for (const s of DESTRA) $(s).hidden = true; this.aperta = null; }
  alterna(id) {
    const aperto = !$(id).hidden;
    this.chiudiDestra();
    $(id).hidden = aperto;
  }

  certezza() {
    const on = $('#b-certezza').getAttribute('aria-pressed') !== 'true';
    this.statoCertezza(on);
    this.az.certezza(on);
  }
  statoCertezza(on) {
    $('#b-certezza').setAttribute('aria-pressed', on);
    $('#legenda').hidden = !on;
  }
  volo() {
    const on = $('#b-volo').getAttribute('aria-pressed') !== 'true';
    $('#b-volo').setAttribute('aria-pressed', on);
    this.az.volo(on);
    if (on) this.avviso(t('avviso.volo'), 6000);
  }
  elenco() { this.alterna('#elenco'); }

  /** Oggi sì o no (tasto O, e il pulsante nelle schede «allora e oggi»). */
  oggi() { this.az.epoca(this.inOggi ? 'base' : 'oggi'); }
  /** Dalla linea del tempo: oggi si sovrappone, l'altra epoca ricostruisce la città. */
  scegliEpoca(e) {
    if (e === 'oggi') { if (!this.inOggi) this.az.epoca('oggi'); }
    else if (e === EPOCA) { if (this.inOggi) this.az.epoca('base'); }
    else this.az.ricostruisci(e);
  }
  segnaEpoca() {
    const qui = this.inOggi ? 'oggi' : EPOCA;
    for (const b of document.querySelectorAll('#linea-tempo button')) b.setAttribute('aria-pressed', b.dataset.epoca === qui);
  }
  statoEpoca(oggi) {
    this.inOggi = oggi;
    this.segnaEpoca();
    // la certezza riguarda il 1216: oggi tutto quello che si vede è misurato o disegnato. La
    // legenda dice invece che cosa resta; le giornate sono quelle del 1216
    $('#b-certezza').hidden = oggi;
    $('#seg-giorno').closest('.riga').hidden = oggi;
    this.disegnaLegenda();
    this.disegnaElenco();
    $('#legenda').hidden = !oggi && $('#b-certezza').getAttribute('aria-pressed') !== 'true';
    if (this.giornataMostrata) this.giornata(...this.giornataMostrata);
    if (this.oraMostrata) this.ora(...this.oraMostrata);
    const v = this.vicino; this.vicino = undefined; this.luogoVicino(v);
    if (this.aperta && !$('#scheda').hidden) this.apri(this.aperta);
    this.misuraBarra?.();
  }

  /** Lo stato dei pulsanti quando a cambiarlo è il racconto o la visita, non un clic. */
  statoVolo(on) { $('#b-volo').setAttribute('aria-pressed', on); }
  statoRacconto(on) { $('#b-racconto').setAttribute('aria-pressed', on); }

  /** Sulla schermata d'avvio: la scena da cui arriva chi viene dal gioco. */
  scenaIniziale(testo) {
    const p = $('#avvio-scena'); p.textContent = testo; p.hidden = !testo;
    if (testo) this.soloEsplora('scena.entra');
  }

  /** L'ora in testata: l'ora solare e l'ora canonica (in inglese con i nomi della liturgia). */
  ora(h, canonica) {
    this.oraMostrata = [h, canonica];
    $('#ora').textContent = this.inOggi ? t('oggi.ora', { h }) : t('ora.solare', { h, c: oraL(canonica) });
  }

  /** La giornata mostrata: testata, avvio, impostazioni e limiti del cursore dell'ora (dall'alba). */
  giornata(g0, alba, ora) {
    this.giornataMostrata = [g0, alba, ora];
    const g = giornataL(g0);
    $('#quando').textContent = this.inOggi ? t('oggi.quando') : g.titolo;
    $('#quando').title = this.inOggi ? '' : g.nota;
    $('#avvio .data').textContent = `${g.titolo} · ${g.nota}`;
    this.segna('#seg-giorno', g.id);
    for (const b of document.querySelectorAll('#seg-giorno button')) b.disabled = MONDO === 'campi';
    $('#nota-giorno').textContent = MONDO === 'campi' ? t('nota.campi') : g.id === 'pasqua' ? t('nota.pasqua') : g.id === 'maggio' ? t('nota.maggio') : t('nota.febbraio');
    const r = $('#cursore-ora');
    r.min = (Math.floor((alba - 0.4) * 20) / 20).toFixed(2);
    // la sera del 1° maggio va oltre mezzogiorno: fino a dopo il tramonto
    r.max = String(g.oraMax || 12);
    r.value = ora;
  }

  /** Aggiorna il riquadro del luogo più vicino. */
  luogoVicino(l) {
    if (l === this.vicino) return;
    this.vicino = l;
    const v = $('#vicino');
    if (!l) { v.hidden = true; return; }
    v.hidden = false;
    annuncia(t('vicino.annuncio', { nome: schedaL(l).nome }));
    const o = this.inOggi ? schedaOggi(l) : null;
    v.innerHTML = `<b>${esc(schedaL(l).nome)}</b>${o ? badgeResta(o.resta) : badge(l.forma.livello)}<button class="leggi" title="I">${esc(t('vicino.leggi'))}</button>`;
  }

  apri(l) {
    this.chiudiDestra();
    this.aperta = l;
    const s = schedaL(l), o = schedaOggi(l), adesso = this.inOggi && o;
    // allora e oggi: prima la parte dell'epoca in cui si è, e un pulsante per passare all'altra
    const parteOggi = !o ? '' : `<section class="oggi-scheda">
        <h3>${esc(t('scheda.oggi'))} ${badgeResta(o.resta)}</h3>
        <p>${evidenzia(o.testo)}</p>
        <button class="grande cambia-epoca">${esc(t(this.inOggi ? 'scheda.guarda1216' : 'scheda.guardaOggi', { e: EPOCA }))}</button>
      </section>`;
    // nel 1300: che cosa ne è del luogo, e chi lo racconta (dati/trecento-luoghi.js)
    const tr = EPOCA === '1300' && !l.epoca ? TRECENTO[l.id] : null;
    const parteTrecento = !tr ? '' : `<section class="trecento-scheda">
        <h3>${esc(t('scheda.nel1300'))}</h3>
        <p>${evidenzia(inglese() ? tr.en : tr.testo)}</p>
        ${tr.racconta.map(r => `<blockquote lang="it"><p>${esc(r.parole)}</p><cite>${esc(r.chi)}, ${esc(r.dove)}</cite>${inglese() ? `<small lang="en">${esc(r.en)}</small>` : ''}</blockquote>`).join('')}
      </section>`;
    const titoloAllora = o || tr ? `<h3 class="allora">${esc(t('scheda.allora'))}</h3>` : '';
    $('#scheda').hidden = false;
    $('#scheda-corpo').innerHTML = `
      <h2>${esc(s.nome)}</h2>
      ${voce.disponibile ? `<button class="ascolta" aria-pressed="false">${esc(t('ascolta'))}</button>` : ''}
      ${adesso ? parteOggi : ''}
      ${adesso ? '' : parteTrecento}
      ${titoloAllora}
      <div class="livelli">
        <div class="livello"><b>${esc(t('scheda.luogo'))}</b><span>${badge(l.luogo.livello)}${evidenzia(s.luogo)}</span></div>
        <div class="livello"><b>${esc(t('scheda.forma'))}</b><span>${badge(l.forma.livello)}${evidenzia(s.forma)}</span></div>
      </div>
      <p>${evidenzia(s.testo)}</p>
      ${adesso ? '' : parteOggi}
      <h3 style="font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:#6b5a42;margin:16px 0 4px">${esc(inglese() ? t('scheda.fonti.it') : t('scheda.fonti'))}</h3>
      <ul class="fonti" lang="it">${[...(tr?.fonti || []), ...(o?.fonti || []), ...l.fonti].map(f => `<li>${evidenzia(f)}</li>`).join('')}</ul>`;
    $('#scheda').scrollTop = 0;
    $('#scheda .cambia-epoca')?.addEventListener('click', () => this.oggi());
    const b = $('#scheda .ascolta');
    // si legge il racconto della scheda, senza i segni [da verificare]: quelli restano scritti
    if (b) b.addEventListener('click', () => voce.leggi(s.nome + '. ' + (adesso ? o.testo : tr ? (inglese() ? tr.en : tr.testo) + ' ' + s.testo : s.testo).replace(/\s*\[[^\]]*\]/g, ''), b));
  }
}
