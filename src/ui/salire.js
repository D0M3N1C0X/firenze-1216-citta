import { rampaVicina } from '../mondo/salite.js';
import { suLingua, t } from './lingua.js';

/* =====================================================================
   SALIRE E SCENDERE

   Accanto a una scala compare il pulsante «Sali» o «Scendi» (tasto G).
   Lo schermo si scurisce un momento e si è nell'altra stanza, accanto
   alla stessa scala, con lo sguardo verso il centro.
   ===================================================================== */

const $ = s => document.querySelector(s);

export class Salire {
  /** @param {object} az { controlli(), sfuma(): se usare la dissolvenza, arrivo(piano, daSotto) } */
  constructor(az) {
    this.az = az; this.rampa = null; this.inCorso = false;
    $('#sali').addEventListener('click', () => this.vai());
    addEventListener('keydown', e => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.target.closest?.('input')) return;
      if (e.code === 'KeyG' && !$('#sali').hidden) this.vai();
    });
    suLingua(() => { const r = this.rampa; this.rampa = null; this.mostra(r); });
  }

  /** Da chiamare spesso: mostra il pulsante se c'è una scala a portata di mano. */
  aggiorna(attivo) {
    const c = this.az.controlli();
    this.mostra(attivo && !this.inCorso && !c.volo ? rampaVicina(c.pos, c.piano) : null);
  }

  mostra(r) {
    if (r?.salita === this.rampa?.salita && r?.k === this.rampa?.k && r?.su === this.rampa?.su) return;
    this.rampa = r;
    const b = $('#sali');
    b.hidden = !r;
    if (r) b.innerHTML = `${t(`salire.${r.su ? 'su' : 'giu'}.${r.k < 0 ? 'terra' : r.salita.piani[r.k].id}`)} <kbd>G</kbd>`;
  }

  async vai() {
    const r = this.rampa, c = this.az.controlli();
    if (!r || this.inCorso) return;
    this.inCorso = true; this.mostra(null); c.ferma();
    const velo = $('#dissolvenza'), sfuma = this.az.sfuma(), prima = c.piano;
    try {
      if (sfuma) { velo.classList.add('su'); await new Promise(f => setTimeout(f, 280)); }
      // intanto ci si può essere spostati altrove («Vai a…», la visita): allora non si sale più
      if (c.piano !== prima || c.volo || Math.hypot(c.pos.x - r.punto[0], c.pos.z - r.punto[1]) > 4) return;
      const [x, z] = r.arrivo, [cx, cz] = r.salita.centro, piano = r.salita.piani[r.k] || null;
      c.colloca(x, z, Math.atan2(-(cx - x), -(cz - z)), -0.08);
      if (piano) c.impostaPiano(piano);
      c.aggiorna(0.016);
      this.az.arrivo?.(piano, r.su);
    } finally { velo.classList.remove('su'); this.inCorso = false; }
  }
}
