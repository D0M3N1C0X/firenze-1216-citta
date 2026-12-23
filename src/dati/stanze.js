/* =====================================================================
   LE STANZE DELLA TORRE DEGLI AMIDEI (23 dicembre 2026)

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
  }
};
