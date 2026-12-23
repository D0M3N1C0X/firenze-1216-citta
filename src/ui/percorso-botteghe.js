import { ARTIGIANI } from '../dati/artigiani.js';
import { APERTURA, CHIUSURA, DURATE, MODI, tappeDi } from '../dati/percorso-botteghe.js';
import { LIVELLI } from '../mondo/materiali.js';
import { inglese, suLingua, t } from './lingua.js';
import { schedaBotteghe } from './scheda-botteghe.js';
import { voce } from './voce.js';

/* =====================================================================
   IL PERCORSO TRA LE BOTTEGHE, IN CLASSE (dati/percorso-botteghe.js)

   Prima si sceglie: 20 o 50 minuti, lavagna o studente. Poi un pannello
   per tappa: che cosa guardare, con chi parlare, a che cosa rispondere.
   Alla lavagna il docente può mostrare la traccia, con livello e fonte;
   lo studente scrive sulla scheda. L'indirizzo ricorda la tappa
   (?percorso=breve&classe=lavagna&tappa=3): ricaricando si resta lì, e lo
   stesso indirizzo, con classe=studente, si manda alla classe.
   ===================================================================== */

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const segna = s => esc(s).replace(/\[da verificare[^\]]*\]/g, m => `<span class="verifica">${m}</span>`);
const L = coppia => coppia[inglese() ? 1 : 0];
const badge = l => `<span class="badge" style="background:${LIVELLI[l].colore}">${esc(t('livello.' + l))}</span>`;

export class PercorsoBotteghe {
  /** @param {object} az { apertura(vista), vai(tappa), parla(id), aperto(on), avviso(testo) } */
  constructor(az) {
    this.az = az; this.el = $('#percorso');
    this.durata = 'breve'; this.modo = 'lavagna';
    this.i = null;                    // null: la scelta; 0: l'apertura; da 1: le tappe; l'ultimo: la chiusura
    this.mostrate = new Set();        // le tracce aperte nella tappa
    this.el.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const { azione, v } = b.dataset;
      if (azione === 'durata' || azione === 'modo') { this[azione] = v; this.disegna(); this.el.querySelector(`[data-azione="${azione}"][data-v="${v}"]`).focus(); }
      else if (azione === 'comincia') this.vai(0);
      else if (azione === 'indietro') this.vai(this.i - 1);
      else if (azione === 'avanti') this.vai(this.i + 1);
      else if (azione === 'parla') { voce.ferma(); this.az.parla(v); }
      else if (azione === 'traccia') { const k = +v; if (!this.mostrate.delete(k)) this.mostrate.add(k); this.disegna(); this.el.querySelector(`[data-azione="traccia"][data-v="${v}"]`).focus({ preventScroll: true }); }
      else if (azione === 'ascolta') voce.leggi(this.daLeggere(), b);
      else if (azione === 'scheda') this.stampa(v === 'docente');
      else if (azione === 'link') this.copiaLink();
      else if (azione === 'chiudi') this.chiudi();
    });
    suLingua(() => { if (this.aperto) this.disegna(); });
  }

  get aperto() { return !this.el.hidden; }
  get tappe() { return tappeDi(this.durata); }

  /** La scelta di durata e modo. */
  apri() { this.mostraPannello(); this.i = null; this.disegna(); }

  /** Dall'indirizzo: ?percorso=breve&classe=studente&tappa=3; se manca la durata, si sceglie. */
  apriDa(params) {
    if (!DURATE[params.get('percorso')]) return this.apri();
    this.durata = params.get('percorso');
    this.modo = MODI.includes(params.get('classe')) ? params.get('classe') : 'studente';
    const k = Math.trunc(+params.get('tappa')) || 0;
    this.mostraPannello();
    this.vai(Math.max(0, Math.min(this.tappe.length + 1, k)));
  }

  mostraPannello() { this.el.hidden = false; this.az.aperto(true); }

  chiudi() {
    if (!this.aperto) return;
    voce.ferma();
    this.el.hidden = true;
    this.segnaIndirizzo(true);
    this.az.aperto(false);
  }

  vai(i) {
    const n = this.tappe.length;
    if (i < 0) return this.apri();
    if (i > n + 1) return;
    voce.ferma();
    this.i = i; this.mostrate.clear();
    this.segnaIndirizzo();
    this.disegna();
    this.el.scrollTop = 0;
    (this.el.querySelector('[data-azione="avanti"]') || this.el.querySelector('.passi button:last-child')).focus({ preventScroll: true });
    if (i === 0) this.az.apertura(APERTURA.vista);
    else if (i <= n) this.az.vai(this.tappe[i - 1]);
  }

  segnaIndirizzo(togli = false) {
    const u = new URL(location.href);
    for (const k of ['percorso', 'classe', 'tappa']) u.searchParams.delete(k);
    if (!togli) { u.searchParams.set('percorso', this.durata); u.searchParams.set('classe', this.modo); if (this.i) u.searchParams.set('tappa', this.i); }
    history.replaceState(history.state, '', u);
  }

  linkStudenti() {
    const u = new URL(location.pathname, location.href);
    u.searchParams.set('percorso', this.durata); u.searchParams.set('classe', 'studente');
    if (inglese()) u.searchParams.set('lang', 'en');
    return u.href;
  }
  async copiaLink() {
    const link = this.linkStudenti();
    try { await navigator.clipboard.writeText(link); this.az.avviso(t('percorso.copiato')); }
    catch (e) { const p = this.el.querySelector('.link-studenti'); p.textContent = link; p.hidden = false; }      // senza permesso: si copia a mano
  }

  stampa(docente) {
    const w = window.open('', '_blank');
    if (!w) return this.az.avviso(t('percorso.bloccata'));
    w.document.write(schedaBotteghe({ durata: this.durata, docente, lg: inglese() ? 1 : 0 }));
    w.document.close();
  }

  daLeggere() {
    const n = this.tappe.length;
    if (this.i === 0) return [APERTURA.titolo, APERTURA.testo, APERTURA.compito].map(L).join(' ');
    if (this.i > n) return [CHIUSURA.titolo, CHIUSURA.testo, CHIUSURA.compito, CHIUSURA.domanda].map(L).join(' ');
    const tp = this.tappe[this.i - 1];
    return `${L(tp.titolo)}. ${L(tp.guarda)} ${tp.domande.map(d => L(d.q)).join(' ')}`;
  }

  disegna() {
    const n = this.tappe.length;
    this.el.innerHTML = `<button class="chiudi" data-azione="chiudi" aria-label="${esc(t('percorso.esci'))}">×</button>` +
      (this.i === null ? this.scelta() : this.testata(n) + (this.i === 0 ? this.apertura() : this.i > n ? this.chiusura() : this.tappa(this.tappe[this.i - 1])) + this.passi(n));
  }

  scelta() {
    const seg = (azione, voci, attuale) => `<div class="segmenti" role="group" aria-label="${esc(t('percorso.' + azione))}">${voci.map(v => `<button data-azione="${azione}" data-v="${v}" aria-pressed="${v === attuale}">${esc(t('percorso.' + v))}</button>`).join('')}</div>`;
    return `<p class="sopra">${esc(t('percorso.classe'))}</p>
      <h2>${esc(t('percorso.titolo'))}</h2>
      <p>${esc(t('percorso.intro'))}</p>
      <div class="riga"><span>${esc(t('percorso.durata'))}</span>${seg('durata', Object.keys(DURATE), this.durata)}</div>
      <div class="riga"><span>${esc(t('percorso.modo'))}</span>${seg('modo', MODI, this.modo)}</div>
      <p class="nota">${esc(t('percorso.nota.' + this.modo, { n: this.tappe.length }))}</p>
      <button class="grande primario comincia" data-azione="comincia">${esc(t('percorso.comincia'))}</button>
      <h3>${esc(t('percorso.materiali'))}</h3>
      <button class="leggi" data-azione="scheda" data-v="studente">${esc(t('percorso.schedaStudenti'))}</button>
      ${this.modo === 'lavagna' ? `<button class="leggi" data-azione="scheda" data-v="docente">${esc(t('percorso.schedaDocente'))}</button>
      <button class="leggi" data-azione="link">${esc(t('percorso.link'))}</button><p class="nota link-studenti" hidden></p>` : ''}`;
  }

  testata(n) {
    const D = DURATE[this.durata], min = this.i === 0 ? D.apertura : this.i > n ? D.chiusura : D.tappa;
    const dove = this.i === 0 ? t('percorso.apertura') : this.i > n ? t('percorso.chiusura') : t('percorso.tappa', { i: this.i, n });
    const punti = Array.from({ length: n + 2 }, (_, k) => `<i class="${k < this.i ? 'fatto' : k === this.i ? 'qui' : ''}"></i>`).join('');
    return `<p class="sopra">${esc(dove)}${this.modo === 'lavagna' ? ' · ' + esc(t('percorso.minuti', { m: min })) : ''}</p><div class="punti" aria-hidden="true">${punti}</div>`;
  }
  ascolta() { return voce.disponibile ? `<button class="ascolta" data-azione="ascolta" aria-pressed="false">${esc(t('ascolta'))}</button>` : ''; }

  apertura() { return `<h2>${esc(L(APERTURA.titolo))}</h2>${this.ascolta()}<p>${esc(L(APERTURA.testo))}</p><p>${esc(L(APERTURA.compito))}</p>`; }

  tappa(tp) {
    const lavagna = this.modo === 'lavagna';
    return `<h2>${esc(L(tp.titolo))}</h2>${this.ascolta()}
      <h3>${esc(t('percorso.guarda'))}</h3><p>${esc(L(tp.guarda))}</p>
      <h3>${esc(t('percorso.parla'))}</h3>
      <p class="chiedi">${esc(t('percorso.chiedi'))} ${tp.domande.map(d => `«${esc(L(d.chiedi))}»`).join(' ')}</p>
      ${tp.chi.map(c => `<button class="leggi" data-azione="parla" data-v="${c}">${esc(L(ARTIGIANI[c].nome))}</button>`).join(' ')}
      <h3>${esc(t('percorso.rispondi'))}</h3>
      <ol>${tp.domande.map((d, k) => `<li><p>${esc(L(d.q))}</p>${lavagna ? `<button class="leggi" data-azione="traccia" data-v="${k}" aria-expanded="${this.mostrate.has(k)}">${esc(t(this.mostrate.has(k) ? 'percorso.nascondi' : 'percorso.mostra'))}</button>
        ${this.mostrate.has(k) ? `<div class="traccia-docente"><p>${esc(L(d.r))}</p><p class="fonte">${badge(d.livello)}<span lang="it">${segna(d.fonte)}</span></p></div>` : ''}` : ''}</li>`).join('')}</ol>
      ${lavagna ? '' : `<p class="nota">${esc(t('percorso.scrivi'))}</p>`}`;
  }

  chiusura() {
    const aperta = this.mostrate.has(0), tutte = this.tappe.flatMap(tp => tp.domande);
    return `<h2>${esc(L(CHIUSURA.titolo))}</h2>${this.ascolta()}<p>${esc(L(CHIUSURA.testo))}</p><p>${esc(L(CHIUSURA.compito))}</p>
      ${this.modo === 'lavagna' ? `<button class="leggi" data-azione="traccia" data-v="0" aria-expanded="${aperta}">${esc(t(aperta ? 'percorso.nascondiLivelli' : 'percorso.livelli'))}</button>
      ${aperta ? `<div class="traccia-docente">${Object.keys(LIVELLI).map(l => { const q = tutte.filter(d => d.livello === l); return q.length ? `<p>${badge(l)}</p><ul>${q.map(d => `<li>${esc(L(d.q))}</li>`).join('')}</ul>` : ''; }).join('')}</div>` : ''}` : ''}
      <h3>${esc(t('percorso.discutete'))}</h3><p>${esc(L(CHIUSURA.domanda))}</p>`;
  }

  passi(n) {
    return `<nav class="passi"><button data-azione="indietro">${esc(t('visita.indietro'))}</button>${this.i > n
      ? `<button data-azione="chiudi">${esc(t('percorso.fine'))}</button>` : `<button data-azione="avanti">${esc(t('visita.avanti'))}</button>`}</nav>`;
  }
}
