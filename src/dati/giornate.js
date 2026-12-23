/* =====================================================================
   LE GIORNATE DEL RACCONTO

   La città mostra due giornate del 1216, quelle in cui il copione porta
   il notaio per le strade:

   - il 10 febbraio, la promessa rotta (copione, II3) e le scene di
     febbraio che non hanno una data precisa (II2, III1);
   - la mattina di Pasqua, 10 aprile, il delitto (copione, atto IV).

   Le date sono giuliane, come nelle fonti. Per il sole conta la stagione
   astronomica, quindi si usa il giorno dell'anno nel calendario
   gregoriano prolettico (doy): nel Duecento lo scarto è di 7 giorni.

   IL GIORNO DELLA SETTIMANA DEL 10 FEBBRAIO. Il dossier e il copione lo
   dicono giovedì (dossier, § 2). Il calcolo sul calendario giuliano dà
   mercoledì; giovedì era l'11. Verificato il 2 ottobre 2026 con due
   metodi (numero del giorno giuliano e calendario gregoriano prolettico),
   controllando che il 10 aprile 1216, Pasqua, risulti domenica.
   [da verificare con il medievista: la lettura di Faini, p. 16]
   Per il modello conta solo che fosse un giorno feriale.
   ===================================================================== */

export const GIORNATE = {
  // il convito di Campi (copione, atto I): la data non è tramandata, solo
  // che è «ai primi dell'anno» (Faini p. 16, n. 37). Qui, a metà gennaio,
  // a mezzogiorno: ipotesi
  gennaio: {
    id: 'gennaio',
    nome: 'Gennaio',
    titolo: 'Gennaio 1216 · il convito di Campi',
    nota: 'per i fiorentini ancora 1215; il giorno non è tramandato: qui metà gennaio',
    doy: 22,                    // 22 gennaio gregoriano
    gregoriano: '22 gennaio',
    festa: true,
    rondini: false,
    foschia: 1.5,
    nuvole: 0.6,                // cielo d'inverno, più coperto: scelta d'atmosfera, non un dato
    campane: 'ore',
    gente: 0,
    ora: 12.5,
    gruppi: []
  },
  febbraio: {
    id: 'febbraio',
    nome: '10 febbraio',
    titolo: '10 febbraio 1216',
    nota: 'per i fiorentini ancora 1215: l\'anno nuovo comincia il 25 marzo',
    doy: 48,                    // 17 febbraio gregoriano
    gregoriano: '17 febbraio',
    festa: false,               // botteghe aperte, banchi al mercato
    rondini: false,             // in Toscana arrivano tra marzo e aprile [da verificare]
    nuvole: 0.5,
    foschia: 1.35,              // mattina d'inverno sull'Arno: scelta d'atmosfera, non un dato
    campane: 'ore',             // solo i rintocchi delle ore canoniche
    gente: 280,                 // 190 fino al 13 ottobre 2026, quando la città è arrivata alle mura
    ora: 7.6,
    oraMax: 17.6,               // la giornata intera, fino a dopo il tramonto (alle 17.12): poi ricomincia dall'alba
    // dove la gente si ferma a parlare; al mercato e alle botteghe di Calimala ci sono i banchi (mondo/mestieri.js)
    gruppi: [[70, -195, 3], [35, -70, 2], [-60, 110, 2], [15, -38, 2], [272, -340, 2]]
  },
  pasqua: {
    id: 'pasqua',
    nome: 'Pasqua',
    titolo: 'Domenica 10 aprile 1216',
    nota: 'la mattina di Pasqua',
    doy: 108,                   // 17 aprile gregoriano
    gregoriano: '17 aprile',
    festa: true,                // botteghe chiuse per la festa
    rondini: true,
    foschia: 1,
    nuvole: 0.32,
    campane: 'festa',
    gente: 220,                 // 150 fino al 13 ottobre 2026
    ora: 8.5,
    // dove la gente si ferma a parlare: davanti alle chiese, ai capi del ponte, al mercato
    gruppi: [[15, -38, 3], [47, -54, 4], [-114, -121, 3], [70, -200, 4], [-70, 140, 3], [-52, 86, 2], [-40, -112, 2], [60, -72, 2], [160, -528, 4],
      // in Santa Reparata, alla messa (ipotesi)
      [186, -549, 5], [197, -544, 4], [204, -551, 3]]
  }
};

/*
   LA GIORNATA DEL 1300 (?epoca=1300, mondo/epoca.js)

   Il 1° maggio 1300, Calendimaggio: «la sera di calen di maggio, anno MCCC»
   (Villani IX, 39). Giuliano; nel calendario gregoriano prolettico è il
   9 maggio, perché nel 1300 lo scarto sale a 8 giorni (il 1300 è bisestile
   solo nel calendario giuliano). Era domenica: calcolato il 6/11/2026 con il
   numero del giorno giuliano (PIANO-1300.md, § 2). La sera, prima del
   tramonto (alle 19.08 di tempo solare, mondo/sole.js): si comincia alle
   18.10, la zuffa è alle 18.40. Il ballo delle
   donne in piazza Santa Trinita e la zuffa arriveranno con le figure del
   1300; qui la gente si raduna già in piazza (ipotesi).
*/
GIORNATE.maggio = {
  id: 'maggio',
  epoca: '1300',
  nome: '1° maggio',
  titolo: 'Calendimaggio, 1° maggio 1300',
  nota: 'domenica; la sera dei balli e delle brigate',
  doy: 129,                   // 9 maggio gregoriano
  gregoriano: '9 maggio',
  festa: true,                // domenica: botteghe chiuse
  rondini: true,
  nuvole: 0.28,
  foschia: 0.8,               // una sera di maggio: scelta d'atmosfera, non un dato
  campane: 'ore',
  gente: 320,
  ora: 18 + 10 / 60,          // le 18.10: la zuffa è alle 18.40 (mondo/zuffa.js)
  oraMax: 20.4,
  // dove la gente si ferma: piazza Santa Trinita, il capo del ponte, il mercato, San Giovanni
  gruppi: [[-165, -207, 5], [-150, -192, 4], [-178, -220, 3], [15, -38, 3], [70, -200, 3], [160, -528, 3]]
};

export const GIORNATA_PREDEFINITA = 'pasqua';
