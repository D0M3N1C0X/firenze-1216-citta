/* =====================================================================
   IL GIOCO: GRADI, SBLOCCHI, CAPITOLI, SCOPERTE (7 dicembre 2026)

   Decisioni di Domenico del 7 dicembre 2026: migliorare i primi cinque
   minuti, la motivazione (i sigilli devono dare qualcosa), l'esplorazione
   (camminare deve premiare) e i comandi; i capitoli devono stare in una
   lezione, e chi vuole può esplorare liberamente.

   - GRADI: più sigilli e scoperte si raccolgono, più si sale nell'archivio
     del notaio. Ogni grado sblocca qualcosa.
   - SBLOCCHI: che cosa si apre e quando (un grado, o la fine di un atto).
   - CAPITOLI: il racconto in pezzi da una lezione (circa 40 minuti), con la
     prima scena e i compiti che gli appartengono; alla fine il riepilogo
     per l'insegnante.
   - SCOPERTE: cose da trovare camminando, vicino ai luoghi (a qualche metro:
     bisogna guardarsi intorno). Ognuna porta una notizia presa dalle schede
     del progetto (src/dati/luoghi.js, trecento-luoghi.js) con il suo tipo di
     nota del quaderno: documento, visto, riferito. Le voci di città
     inventate lo dicono («invenzione»), come nel resto del progetto.

   Le esporta scripts/esporta-racconto.mjs in unity/.../Dati/gioco.json; in
   Unity le leggono Regole/ (le regole, provate dai test) e Progressione.cs,
   Scoperte.cs, Guida.cs.
   ===================================================================== */

const T = (it, en) => ({ it, en });

/** I gradi dell'archivio: da quanti punti (un sigillo 2, una scoperta 1). */
export const GRADI = [
  { id: 'garzone', punti: 0, nome: T('Garzone di bottega', 'Shop boy'), testo: T('Hai appena cominciato: il maestro ti ha dato un quaderno.', 'You have just begun: the master has given you a notebook.') },
  { id: 'scrivano', punti: 8, nome: T('Scrivano', 'Scribe'), testo: T('Sai guardare e annotare. Il maestro ti lascia girare la città da solo.', 'You know how to look and take notes. The master lets you roam the city alone.') },
  { id: 'notaio', punti: 20, nome: T('Notaio', 'Notary'), testo: T('Distingui ciò che hai visto da ciò che ti hanno detto. Puoi aprire l\'archivio del 1300.', 'You can tell what you saw from what you were told. You may open the archive of 1300.') },
  { id: 'cronista', punti: 36, nome: T('Cronista', 'Chronicler'), testo: T('Confronti le fonti come un cronista: sai perché non sono d\'accordo.', 'You compare sources like a chronicler: you know why they disagree.') },
  { id: 'maestro', punti: 56, nome: T('Maestro dell\'archivio', 'Master of the archive'), testo: T('Hai trovato quasi tutto. Il quaderno è diventato una cronaca.', 'You have found almost everything. The notebook has become a chronicle.') }
];

/** Che cosa si apre. «grado»: dal grado in su; «dopo»: finito quel capitolo (il suo ultimo atto). */
export const SBLOCCHI = [
  { id: 'epoca-1300', grado: 'notaio', dopo: 'atto-2', cosa: T('La Firenze del 1300', 'Florence in 1300'),
    testo: T('Ottant\'anni dopo: le torri mozzate, le mura nuove in cantiere, i cronisti al lavoro.', 'Eighty years later: towers cut down, new walls being built, chroniclers at work.') },
  { id: 'cappuccio-verde', grado: 'scrivano', cosa: T('Un cappuccio verde per l\'allievo', 'A green hood for the pupil'), colore: [62, 92, 56] },
  { id: 'cappuccio-rosso', grado: 'cronista', cosa: T('Un cappuccio rosso di grana', 'A red hood dyed with grain'), colore: [150, 30, 32] },
  { id: 'archivio', grado: 'scrivano', cosa: T('L\'archivio delle scoperte nel quaderno', 'The archive of discoveries in the notebook'),
    testo: T('Le scoperte raccolte si rileggono nel quaderno, ognuna con la sua fonte.', 'The discoveries you collected can be reread in the notebook, each with its source.') }
];

/** I capitoli da una lezione. «scena»: dove comincia; «compiti»: quelli del capitolo (il riepilogo li conta). */
export const CAPITOLI = [
  { id: 'atto-1', scena: 'P1', fine: 'I3', minuti: 40, titolo: T('Il convito di Campi', 'The banquet at Campi'),
    compiti: ['domande-I', 'caccia-mercato'], obiettivi: T('Che cosa accade al banchetto; chi è il notaio e come si annota ciò che si vede.', 'What happens at the banquet; who the notary is and how to note what one sees.') },
  { id: 'atto-2', scena: 'II1', fine: 'II3', minuti: 35, titolo: T('La pace mancata', 'The failed peace'),
    compiti: ['domande-II', 'caccia-donati', 'caccia-porta', 'fonti-donna'], obiettivi: T('Come si faceva la pace fra famiglie; perché il matrimonio si rompe; le fonti che non concordano sui nomi.', 'How families made peace; why the marriage breaks down; sources disagreeing on names.') },
  { id: 'atto-3', scena: 'III1', fine: 'III3c', minuti: 35, titolo: T('La decisione', 'The decision'),
    compiti: ['domande-III', 'caccia-sopra-porta', 'caccia-amidei', 'fonti-proverbio'], obiettivi: T('Il consiglio, il proverbio, che cosa fa il notaio di ciò che sa.', 'The council, the proverb, what the notary does with what he knows.') },
  { id: 'atto-4', scena: 'IV1', fine: 'IV4', minuti: 40, titolo: T('Pasqua', 'Easter'),
    compiti: ['domande-IV', 'caccia-marte', 'caccia-reparata', 'fonti-vestito', 'fonti-sdegno', 'fonti-podesta'], obiettivi: T('Il delitto, i testimoni che raccontano cose diverse, come nasce una memoria.', 'The murder, witnesses who tell different things, how a memory is born.') }
];

/** Le scoperte. «vicino»: il luogo; «a»: quanti metri più in là [est, sud] (coordinate del browser). */
const S = (id, epoca, vicino, a, tipo, titolo, testo, fonte) => ({ id, epoca, vicino, a, tipo, titolo, testo, fonte });
export const SCOPERTE = [
  S('bilancia-cambiatore', '1216', 'cambiatori', [6, -4], 'visto', T('La bilancia del cambiatore', 'The money changer\'s scales'),
    T('Sulla tavola, la bilancia e il registro: da «banco» viene la parola banchiere.', 'On the table, the scales and the ledger: the word "banker" comes from "banco", bench.'), 'luoghi.js · cambiatori'),
  S('pezza-calimala', '1216', 'calimala', [-7, 5], 'visto', T('Una pezza di panno di Francia', 'A bolt of French cloth'),
    T('I mercanti di Calimala comprano panni in Francia e nelle Fiandre, li fanno tingere a Firenze e li rivendono: è l\'arte più ricca della città.', 'The Calimala merchants buy cloth in France and Flanders, have it dyed in Florence and sell it on: the richest guild in the city.'), 'luoghi.js · calimala'),
  S('ferro-fucina', '1216', 'fucina', [5, 6], 'visto', T('Un ferro di cavallo appena battuto', 'A freshly forged horseshoe'),
    T('Dove lavorassero i fabbri nel 1216 non lo sappiamo: il gioco li mette vicino a una porta, dove passano i cavalli.', 'Where smiths worked in 1216 we do not know: the game puts them near a gate, where horses pass.'), 'luoghi.js · fucina'),
  S('banchi-mercato', '1216', 'mercato-vecchio', [10, -8], 'visto', T('I banchi in fila', 'The stalls in rows'),
    T('Nei giorni di lavoro i banchi stanno a file: i beccai, il pesce, il pane, gli ortolani.', 'On working days the stalls stand in rows: butchers, fish, bread, greengrocers.'), 'luoghi.js · mercato-vecchio'),
  S('pietra-marte', '1216', 'marte', [-4, 3], 'documento', T('I versi di Dante sulla pietra', 'Dante\'s lines on the stone'),
    T('Per Dante la statua di Marte è «quella pietra scema / che guarda \'l ponte»: già allora un frammento.', 'For Dante the statue of Mars is "quella pietra scema / che guarda \'l ponte", that broken stone watching the bridge: already a fragment.'), 'luoghi.js · marte'),
  S('arcate-ponte', '1216', 'ponte', [8, 0], 'documento', T('Il ponte rifatto', 'The rebuilt bridge'),
    T('Il ponte era stato ricostruito dopo il crollo per la piena del 1177. Nel 1216 l\'Arno si passa solo qui.', 'The bridge had been rebuilt after the flood of 1177 swept it away. In 1216 this is the only crossing of the Arno.'), 'luoghi.js · ponte'),
  S('torre-alta', '1216', 'amidei', [-6, -6], 'visto', T('Quanto era alta la torre?', 'How tall was the tower?'),
    T('Nel 1216 le torri potevano essere molto più alte di oggi: verso il 1250 il Primo Popolo le fece mozzare a 50 braccia.', 'In 1216 towers could be far taller than today: around 1250 the First People had them cut down to 50 braccia.'), 'luoghi.js · amidei'),
  S('limbo', '1216', 'santi-apostoli', [5, -5], 'riferito', T('Il Limbo', 'The Limbo'),
    T('Davanti alla chiesa, dicono, c\'è il piccolo cimitero dei bambini morti senza battesimo: il Limbo. [da verificare]', 'In front of the church, they say, lies the little cemetery of children who died unbaptised: the Limbo. [to be verified]'), 'luoghi.js · santi-apostoli'),
  S('battistero-mosaici', '1216', 'battistero', [9, 7], 'visto', T('Senza mosaici d\'oro', 'No golden mosaics yet'),
    T('Dentro il Battistero i mosaici d\'oro non ci sono ancora: quelli della scarsella cominciano nel 1225, quelli della cupola verso il 1270.', 'Inside the Baptistery there are no golden mosaics yet: those of the apse begin in 1225, those of the dome around 1270.'), 'luoghi.js · battistero'),
  S('buondelmonte-vedovo', '1216', 'case-buondelmonti', [-5, 6], 'documento', T('Un vedovo, non un ragazzo', 'A widower, not a boy'),
    T('Nei documenti Buondelmonte del fu Tegliaio, nel 1216, è vedovo di una certa Ghisola: non è il ragazzo delle cronache.', 'In the documents Buondelmonte son of the late Tegliaio is, in 1216, the widower of one Ghisola: not the boy of the chronicles.'), 'luoghi.js · case-buondelmonti'),
  S('mosca-podesta', '1216', 'case-lamberti', [6, 4], 'documento', T('Mosca, podestà', 'Mosca, podestà'),
    T('Negli anni seguenti Mosca dei Lamberti fu podestà di Viterbo, di Todi e di Reggio.', 'In the following years Mosca dei Lamberti was podestà of Viterbo, Todi and Reggio.'), 'luoghi.js · case-lamberti'),
  S('obituario', '1216', 'santa-reparata', [-8, -5], 'documento', T('Una riga nel registro', 'One line in the register'),
    T('All\'11 aprile l\'obituario della cattedrale registra soltanto: «Obiit Dominus Bondelmonte», è morto messer Buondelmonte.', 'Under 11 April the cathedral\'s obituary records only: "Obiit Dominus Bondelmonte", lord Buondelmonte died.'), 'luoghi.js · santa-reparata'),
  S('strade-terra', '1216', 'strade', [4, 4], 'visto', T('Fango sulle scarpe', 'Mud on your shoes'),
    T('Nel 1216 le strade sono quasi tutte di terra: le farà lastricare il podestà Rubaconte nel 1237.', 'In 1216 the streets are almost all earth: the podestà Rubaconte will have them paved in 1237.'), 'luoghi.js · strade'),
  S('voce-grano', '1216', 'mercato-vecchio', [-12, 6], 'riferito', T('Due donne al mercato', 'Two women at the market'),
    T('«Dicono che dopo il convito di Campi i Fifanti non mangino più alla stessa tavola dei Buondelmonti.» (invenzione: una voce di città)', '"They say that since the banquet at Campi the Fifanti no longer eat at the same table as the Buondelmonti." (invention: a city rumour)'), 'invenzione'),
  S('voce-ponte', '1216', 'capo-ponte', [7, -6], 'riferito', T('Un barcaiolo', 'A boatman'),
    T('«Il ponte è uno solo, e chi viene d\'Oltrarno passa sempre di qui.» (invenzione: una voce di città)', '"There is only one bridge, and whoever comes from Oltrarno always passes here." (invention: a city rumour)'), 'invenzione'),
  S('torri-mozze', '1300', 'case', [6, 6], 'visto', T('Le torri mozze', 'The cut-down towers'),
    T('Nel 1300 le torri sono tutte più basse: cinquanta braccia al massimo. Le pietre tagliate servirono a murare l\'Oltrarno.', 'In 1300 all towers are lower: fifty braccia at most. The cut stones were used to wall the Oltrarno.'), 'trecento-luoghi.js · case'),
  S('carraia-crolla', '1300', 'fiume', [10, -4], 'riferito', T('Il ponte che crollerà', 'The bridge that will collapse'),
    T('Il ponte alla Carraia crollerà il 1° maggio 1304, sotto la folla che guardava un inferno messo in scena sull\'Arno.', 'The Carraia bridge will collapse on 1 May 1304, under the crowd watching a hell staged on the Arno.'), 'trecento-luoghi.js · fiume'),
  S('madonna-grano', '1300', 'loggia-grano', [-5, 4], 'riferito', T('I pellegrini della loggia', 'The pilgrims of the loggia'),
    T('Su un pilastro della loggia del grano una Madonna dipinta, dal luglio 1292, si dice faccia miracoli: vengono pellegrini da tutta la Toscana.', 'On a pillar of the grain loggia a painted Madonna, since July 1292, is said to work miracles: pilgrims come from all over Tuscany.'), 'trecento-luoghi.js · loggia-grano')
];

/** Quanti punti vale ciascuna cosa, per i gradi. */
export const PUNTI = { sigillo: 2, scoperta: 1 };
