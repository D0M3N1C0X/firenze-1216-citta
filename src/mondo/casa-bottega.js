import { matriceLotto } from './cantiere.js';
import { NEL_1300 } from './epoca.js';
import { INDICE, MODELLI, posaModello } from './modelli.js';
import { apriInterno, quotaMassima, sistemaLocale } from './monumenti.js';
import { registraSalita } from './salite.js';

/* =====================================================================
   LA CASA CON BOTTEGA IN CUI SI ENTRA (via Calimala, solo nel 1216)

   Una delle case generate lungo Calimala, dietro un banco di panni, lascia
   il posto a un modello con l'interno vero: bottega e fondaco a terra,
   sala, camera e cucina ai piani (casa_bottega in strumenti/monumenti/
   monumenti.py). Il lotto resta quello della lottizzazione: cambia solo
   che cosa ci sta sopra. Livello: ipotesi, tutto (FONTI.md, § 10).
   ===================================================================== */

/** Il centro della facciata del lotto scelto, a est di Calimala. */
const FRONTE = [90.01, -318.1];

/**
 * Sceglie il lotto, lo toglie alle case comuni (L.visitabile) e apre la
 * casa. Va chiamata subito dopo lottizza(). Senza il modello, o se il lotto
 * non ha più le sue misure, resta una casa come le altre.
 */
export function apriCasaBottega(cant, griglia, lotti) {
  const A = INDICE.casa_bottega;
  if (NEL_1300 || !A || !MODELLI.casa_bottega) return null;
  const L = lotti.find(l => l.tipo === 'casa' && !l.retro && Math.hypot(l.px + l.nz * l.W / 2 - FRONTE[0], l.pz - l.nx * l.W / 2 - FRONTE[1]) < 0.5);
  if (!L || Math.abs(L.W - A.W) > 0.05 || Math.abs(L.D - A.D) > 0.05) { console.warn('casa con bottega: il lotto su Calimala non ha le misure del modello'); return null; }
  L.visitabile = true;
  const S = sistemaLocale(L.px, L.pz, L.nx, L.nz), y = quotaMassima(S, 0, A.W, -A.D, 0);
  posaModello(cant, 'casa_bottega', matriceLotto(L.px, y, L.pz, L.nx, L.nz), 'ipotesi');
  apriInterno(griglia, S, A, y, 'casa_bottega', false);
  registraSalita('casa-bottega', S, A, y);
  return L;
}
