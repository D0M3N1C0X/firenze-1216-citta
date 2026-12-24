/* =====================================================================
   LE STANZE IN CUI SI SALE (23 dicembre 2026)

   La torre degli Amidei e, in fondo, la casa con bottega di Calimala.

   Di che cosa ci fosse dentro questa torre nel 1216 nessuna fonte letta
   finora dice qualcosa: disposizione, arredi e usi sono un'ipotesi del
   modello, dal tipo delle case-torri fiorentine (strumenti/monumenti/
   FONTI.md, § 9). Le schede hanno la stessa forma dei luoghi (luoghi.js),
   con l'inglese in «en». Il codice della stanza è quello dei «piani» in
   public/monumenti/indice.json.
   ===================================================================== */

const CASALI = 'N. Casali, sulle case-torri di Firenze, riassunta in tornabuoni1.com, «Firenze e le sue case torri» (16 giugno 2022) [da verificare sul libro]';
const LUOGO = { livello: 'ipotesi', nota: 'un locale per piano, collegato agli altri da botole con scale a pioli: è lo schema descritto per le case-torri; il numero e l\'altezza dei piani di questa torre non si conoscono' };
const LUOGO_EN = 'one room per floor, joined to the others by trapdoors with ladders: the layout described for tower houses; the number and height of the floors of this tower are not known';

const DAVANZATI = 'Confronto con Palazzo Davanzati, metà del Trecento: a terra una loggia usata come bottega, la cucina al terzo piano (visittuscany.com, «Il museo di Palazzo Davanzati a Firenze», consultato il 23 dicembre 2026)';
const LUOGO_CASA = { livello: 'ipotesi', nota: 'la casa è una di quelle generate lungo via Calimala; una stanza grande per piano e la scala contro il muro di fondo sono una scelta del modello' };
const LUOGO_CASA_EN = 'the house is one of those generated along via Calimala; one large room per floor and the stair against the back wall are the model\'s choice';

export const STANZE = {
  camera: {
    id: 'amidei-camera', nome: 'La camera', luogo: LUOGO,
    forma: { livello: 'ipotesi', nota: 'letto, cassone, panca, un panno alla parete: arredo ricostruito per somiglianza' },
    testo: 'Le finestre sono poche e strette: in una torre contava prima di tutto difendersi. Le torri diventano case vere e proprie soprattutto fra Duecento e Trecento, quindi una camera nel 1216 è possibile, non provata. I cassoni tenevano panni, biancheria e carte di famiglia [da verificare].',
    fonti: [CASALI, 'L\'uso abitativo delle torri fra XIII e XIV secolo: yourwaytoflorence.com, «Storia» [da verificare su fonte scientifica]'],
    en: { nome: 'The bedchamber', luogo: LUOGO_EN, forma: 'bed, chest, bench, a cloth on the wall: furniture rebuilt by comparison',
      testo: 'The windows are few and narrow: in a tower, defence came first. Towers became proper homes mostly between the 13th and 14th centuries, so a bedchamber in 1216 is possible, not proven. Chests held clothes, linen and family papers [to be checked].' }
  },
  sala: {
    id: 'amidei-sala', nome: 'La sala', luogo: LUOGO,
    forma: { livello: 'ipotesi', nota: 'tavola su cavalletti, panche e scudi: arredo ricostruito per somiglianza; i colori degli scudi non sono uno stemma degli Amidei' },
    testo: 'I cronisti raccontano che la vendetta contro Buondelmonte fu decisa «in casa gli Amidei da Santo Stefano». In quale stanza, e se fosse proprio in questa torre, non lo dicono: qui c\'è solo una sala dove una riunione così sarebbe stata possibile. Da qui in su ci sono altri solai, che il modello lascia al buio perché non sa che cosa metterci.',
    fonti: ['G. Villani, Nuova Cronica VI, 38, citato da Faini p. 11', CASALI],
    en: { nome: 'The hall', luogo: LUOGO_EN, forma: 'trestle table, benches and shields: furniture rebuilt by comparison; the colours on the shields are not an Amidei coat of arms',
      testo: 'The chroniclers say that revenge on Buondelmonte was decided «in casa gli Amidei da Santo Stefano», in the Amidei house by Santo Stefano. They do not say in which room, or whether it was in this tower at all: this is only a hall where such a meeting would have been possible. Above it there are more floors, which the model leaves dark because it does not know what to put there.' }
  },
  cucina: {
    id: 'amidei-cucina', nome: 'La cucina', luogo: LUOGO,
    forma: { livello: 'ipotesi', nota: 'focolare di pietra in mezzo alla stanza e sfiato nel tetto; la cucina all\'ultimo piano è descritta per le case-torri, non per questa' },
    testo: 'La cucina sta in cima, non in basso: il fumo esce da un\'apertura nel tetto, perché i camini a muro arrivano più tardi, e un incendio quassù fa meno danni. L\'acqua e la legna, però, bisogna portarle su per le scale a pioli.',
    fonti: [CASALI, 'L\'incendio come motivo della cucina in alto e il trasporto a mano: deduzione del modello [da verificare]'],
    en: { nome: 'The kitchen', luogo: LUOGO_EN, forma: 'stone hearth in the middle of the room and a smoke hole in the roof; a kitchen on the top floor is described for tower houses, not for this one',
      testo: 'The kitchen is at the top, not at the bottom: smoke leaves through an opening in the roof, because wall chimneys came later, and a fire up here does less damage. Water and firewood, though, have to be carried up the ladders.' }
  },
  terrazza: {
    id: 'amidei-terrazza', nome: 'In cima alla torre', luogo: LUOGO,
    forma: { livello: 'ipotesi', nota: 'l\'altezza di 36 metri, i merli e la terrazza sono ipotesi: la torre di oggi è più bassa e ricostruita' },
    testo: 'Da quassù si controllano il ponte, la strada che entra in città e le torri dei vicini. Intorno al 1250 il Primo Popolo fece abbassare le torri a cinquanta braccia, circa 29 metri [da verificare]: se questa era più alta, la cima dove ti trovi non c\'era più.',
    fonti: ['Mozzatura delle torri: Villani VII [da verificare]', 'Altezza e coronamento: ipotesi del modello (strumenti/monumenti/FONTI.md, § 1 e § 9)'],
    en: { nome: 'The top of the tower', luogo: LUOGO_EN, forma: 'the height of 36 metres, the battlements and the terrace are hypotheses: today\'s tower is lower, and rebuilt',
      testo: 'From up here you can watch the bridge, the road into the city and the neighbours\' towers. Around 1250 the First People had the towers lowered to fifty braccia, about 29 metres [to be checked]: if this one was taller, the top where you are standing was gone.' }
  },

  /* --- la casa con bottega di Calimala (strumenti/monumenti/FONTI.md, § 10) --- */
  'bottega-sala': {
    id: 'bottega-sala', nome: 'La sala sopra la bottega', luogo: LUOGO_CASA,
    forma: { livello: 'ipotesi', nota: 'tavola su cavalletti, panche, cassone, un panno alla parete: arredo ricostruito per somiglianza' },
    testo: 'Qui si mangia e, se serve, si tratta un affare lontano dalla strada. Che un mercante del 1216 abitasse sopra la sua bottega è plausibile, ma per Calimala non abbiamo trovato una fonte che lo dica. Il panno alla parete tiene un po\' di caldo: un camino non c\'è, perché quelli a muro arrivano più tardi [da verificare].',
    fonti: [DAVANZATI, CASALI],
    en: { nome: 'The hall above the shop', luogo: LUOGO_CASA_EN, forma: 'trestle table, benches, chest, a cloth on the wall: furniture rebuilt by comparison',
      testo: 'This is where the household eats and, if need be, talks business away from the street. A merchant of 1216 living above his shop is plausible, but for Calimala we have found no source that says so. The cloth on the wall keeps in a little warmth: there is no fireplace, because wall chimneys came later [to be checked].' }
  },
  'bottega-camera': {
    id: 'bottega-camera', nome: 'La camera', luogo: LUOGO_CASA,
    forma: { livello: 'ipotesi', nota: 'un letto grande, due cassoni, una panca: arredo ricostruito per somiglianza' },
    testo: 'Un letto largo, dove si dormiva in più d\'uno, e i cassoni con i panni di casa [da verificare]. Le finestre hanno scuri di legno e niente vetri: d\'inverno si sceglie fra la luce e il caldo [da verificare]. Quante persone vivessero in una casa così, fra famiglia, garzoni e servitù, non lo sappiamo.',
    fonti: [DAVANZATI, 'Letto, cassoni, scuri senza vetri: ipotesi del modello [da verificare]'],
    en: { nome: 'The bedchamber', luogo: LUOGO_CASA_EN, forma: 'a large bed, two chests, a bench: furniture rebuilt by comparison',
      testo: 'A wide bed, shared by more than one person, and the chests with the household linen [to be checked]. The windows have wooden shutters and no glass: in winter you choose between light and warmth [to be checked]. How many people lived in a house like this, between family, apprentices and servants, we do not know.' }
  },
  'bottega-cucina': {
    id: 'bottega-cucina', nome: 'La cucina sotto il tetto', luogo: LUOGO_CASA,
    forma: { livello: 'ipotesi', nota: 'focolare in mezzo alla stanza e foro nel tetto per il fumo; il saccone per terra è per un garzone' },
    testo: 'Come nella torre, il fuoco sta in alto e il fumo esce da un\'apertura fra i coppi. In un palazzo di mercanti di un secolo dopo, Palazzo Davanzati, la cucina è ancora al terzo piano, sopra le botteghe. Il saccone vicino alla finestra è per il garzone: è un\'idea nostra, non una notizia.',
    fonti: [DAVANZATI, CASALI],
    en: { nome: 'The kitchen under the roof', luogo: LUOGO_CASA_EN, forma: 'hearth in the middle of the room and a hole in the roof for the smoke; the straw mattress on the floor is for an apprentice',
      testo: 'As in the tower, the fire is at the top and the smoke leaves through an opening among the tiles. In a merchants\' palace of a century later, Palazzo Davanzati, the kitchen is still on the third floor, above the shops. The straw mattress by the window is for the apprentice: that is our idea, not a recorded fact.' }
  }
};
