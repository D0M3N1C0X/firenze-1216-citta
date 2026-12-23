import { ARTIGIANI } from '../dati/artigiani.js';
import { LIVELLI } from '../mondo/materiali.js';
import { voce } from './voce.js';
import { inglese, suLingua, t } from './lingua.js';

/* =====================================================================
   PARLARE CON GLI ARTIGIANI

   Chi si avvicina a un artigiano vede il pulsante «Parla» (tasto P). Si
   apre un foglio a sinistra: il saluto, le domande da scegliere e, per
   ogni risposta, il livello di certezza e la fonte. Mentre si parla
   l'artigiano si ferma e si volta; quando ci si allontana riprende.
   ===================================================================== */

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const segna = s => esc(s).replace(/\[da verificare[^\]]*\]/g, m => `<span class="verifica">${m}</span>`);
const L = coppia => coppia[inglese() ? 1 : 0];
export const nomeArtigiano = id => L(ARTIGIANI[id].nome);

export class Dialogo {
  /** @param {object} az inizia(figura), finisce(figura) */
  constructor(az) {
    this.az = az; this.figura = null; this.vicino = null; this.fatte = []; this.scelta = null;
    $('#parla').addEventListener('click', () => this.apri());
    $('#dialogo').addEventListener('click', e => {
      if (e.target.closest('.chiudi')) return this.chiudi();
      const d = e.target.closest('button[data-d]');
      if (d) return this.chiedi(+d.dataset.d);
      const a = e.target.closest('.ascolta');
      if (a) voce.leggi(L(this.scelta === null ? this.dati.saluto : this.dati.domande[this.scelta].r), a);
    });
    addEventListener('keydown', e => {
      if (e.repeat || e.target.closest?.('input')) return;
      if (e.code === 'KeyP' && !e.ctrlKey && !e.metaKey) { if (this.aperto) this.chiudi(); else if (!$('#parla').hidden) this.apri(); }
      if (e.code === 'Escape' && this.aperto) this.chiudi();
    });
    suLingua(() => { const f = this.vicino; this.vicino = undefined; this.avvicina(f); if (this.aperto) this.disegna(); });
  }
  get aperto() { return !$('#dialogo').hidden; }
  get dati() { return ARTIGIANI[this.figura.artigiano]; }

  /** La figura dell'artigiano più vicino, o null. */
  avvicina(f) {
    if (f === this.vicino) return;
    this.vicino = f;
    $('#parla').hidden = !f || this.aperto;
    if (f) $('#parla').innerHTML = `${esc(t('dialogo.parla', { chi: nomeArtigiano(f.artigiano) }))} <kbd>P</kbd>`;
  }

  apri() {
    if (!this.vicino) return;
    this.figura = this.vicino; this.fatte = []; this.scelta = null;
    this.az.inizia(this.figura);
    $('#dialogo').hidden = false; $('#parla').hidden = true;
    this.disegna();
  }
  chiedi(k) { voce.ferma(); this.scelta = k; if (!this.fatte.includes(k)) this.fatte.push(k); this.disegna(); }

  chiudi() {
    if (!this.aperto) return;
    voce.ferma();
    $('#dialogo').hidden = true;
    this.az.finisce(this.figura); this.figura = null;
    $('#parla').hidden = !this.vicino;
  }

  disegna() {
    const D = this.dati, q = this.scelta === null ? null : D.domande[this.scelta], fuoco = document.activeElement?.dataset?.d;
    $('#dialogo').innerHTML = `<button class="chiudi" aria-label="${esc(t('dialogo.chiudi'))}">×</button>
      <h2>${esc(L(D.nome))}</h2>
      ${q ? `<p class="domanda">${esc(L(q.d))}</p>` : ''}
      <blockquote>${esc(L(q ? q.r : D.saluto))}</blockquote>
      ${voce.disponibile ? `<button class="ascolta" aria-pressed="false">${esc(t('ascolta'))}</button>` : ''}
      ${q ? `<p class="fonte"><span class="badge" style="background:${LIVELLI[q.livello].colore}">${esc(t('livello.' + q.livello))}</span><span lang="it">${segna(q.fonte)}</span></p>` : ''}
      <div class="domande">${D.domande.map((d, k) => k === this.scelta ? '' : `<button data-d="${k}" class="${this.fatte.includes(k) ? 'fatta' : ''}">${esc(L(d.d))}</button>`).join('')}</div>
      <p class="inventato">${esc(t('dialogo.inventato'))}</p>`;
    $('#dialogo').scrollTop = 0;
    if (fuoco !== undefined) $('#dialogo .domande button')?.focus();
  }
}
