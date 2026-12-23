/* =====================================================================
   LE DUE QUALITÀ

   «alta» è la città com'è pensata. «media» («Più leggere» nelle
   Impostazioni) è per LIM, computer di scuola e telefoni: stesse case,
   stessi artigiani, stessi dialoghi e tappe, ma meno passanti, dettaglio
   solo da vicino e foto dei materiali più piccole. Chi disegna legge
   PROFILO; con «alta» i valori sono quelli di sempre.
   ===================================================================== */
export const PROFILI = {
  alta: {
    leggera: false,
    gente: 1.5,             // quanti passanti, rispetto a dati/giornate.js
    genteVista: 160, genteOmbra: 50, genteAnimata: 70,       // metri: si vedono, fanno ombra, si animano a ogni fotogramma
    caseVicine: 70,         // metri: le case con finestre, imposte e sporti
    kitVicino: 40,          // metri: i pezzi del kit (finestre, porte) con i conci uno per uno
    oltre: Infinity,        // metri: a piedi, oltre questa distanza i particolari non si disegnano
    attrezzi: 55, animali: 28,
    ombre: 4096, ombreMetri: 120, ombreOgni: 1,              // la mappa delle ombre, e ogni quanti fotogrammi si rifà
    anisotropia: 16,
    pixel: Infinity         // quanti pixel si disegnano al massimo
  },
  media: {
    leggera: true,
    gente: 0.6,
    genteVista: 75, genteOmbra: 20, genteAnimata: 30,
    caseVicine: 42,
    kitVicino: 20,
    oltre: 220,
    attrezzi: 30, animali: 8,
    ombre: 2048, ombreMetri: 60, ombreOgni: 3,
    anisotropia: 4,
    pixel: 1920 * 1080      // una LIM in 4K ne ha quattro volte tanti
  }
};
export const PROFILO = { ...PROFILI.alta };
export function usaProfilo(qualita) { Object.assign(PROFILO, PROFILI[qualita]); }

/**
 * La qualità con cui si parte: la scelta di chi guarda, altrimenti secondo il
 * dispositivo. Un telefono non ha la memoria per quella alta, e Safari chiude
 * la pagina: lì resta quella leggera, qualunque cosa chieda il link.
 */
export function qualitaIniziale(preferenza, mobile, telefono = false) {
  if (telefono) return "media";
  if (preferenza === "alta" || preferenza === "media") return preferenza;
  return mobile ? "media" : "alta";
}

/** Quanti pixel disegnare per ogni pixel dello schermo. */
export function rapportoPixel(larghezza, altezza, dpr, scala = 1) {
  if (!PROFILO.leggera) return Math.min(dpr, 2);
  return Math.min(1, Math.sqrt(PROFILO.pixel / (larghezza * altezza))) * scala;
}
