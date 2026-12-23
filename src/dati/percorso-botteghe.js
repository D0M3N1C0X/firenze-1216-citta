import { ARTIGIANI } from './artigiani.js';

/* =====================================================================
   IL PERCORSO TRA LE BOTTEGHE, PER LA CLASSE (23 dicembre 2026)

   Dall'Arno al Mercato Vecchio, nella giornata di lavoro del 10 febbraio
   1216: a ogni tappa si guarda, si parla con un artigiano e si risponde.
   Due durate: 20 minuti (cinque tappe) e 50 (nove).

   Le domande non aggiungono fatti nuovi: ognuna poggia su una risposta di
   dati/artigiani.js (da: [artigiano, numero della domanda, da 0]) e da lì
   prende il livello di certezza e la fonte. La traccia (r) è per il
   docente: gli studenti non la vedono. La prima domanda di ogni tappa vale
   anche per il percorso breve; la seconda solo per quello completo.

   Testi: [italiano, inglese]. Li controlla scripts/verifica.mjs.
   ===================================================================== */

export const GIORNATA_PERCORSO = { id: 'febbraio', ora: 10 };      // la mattina, con tutti al lavoro

export const APERTURA = {
  titolo: ['Chi fa vivere questa città?', 'Who keeps this city alive?'],
  testo: ['È mercoledì 10 febbraio 1216, un giorno di lavoro. Dall\'Arno si sale fino al Mercato Vecchio, di bottega in bottega.', 'It is Wednesday 10 February 1216, a working day. We go from the Arno up to the Mercato Vecchio, from workshop to workshop.'],
  compito: ['A ogni tappa guardate, parlate con chi lavora e chiedetevi sempre: come facciamo a saperlo?', 'At every stop look, talk to the person at work, and always ask: how do we know?'],
  vista: { x: 20, z: -46, verso: [9, -27] }
};

export const TAPPE_BOTTEGHE = [
  {
    id: 'tintoria', chi: ['tintore'],
    titolo: ['La tintoria', 'The dyer\'s workshop'],
    guarda: ['Cercate le due caldaie e i panni stesi ad asciugare. Di che colore sono?', 'Look for the two vats and the cloth hung out to dry. What colours are they?'],
    domande: [
      { da: ['tintore', 0], q: ['Con che cosa si fanno l\'azzurro e il rosso dei panni?', 'What are the blue and the red of the cloth made from?'],
        r: ['Con le piante: il guado dà l\'azzurro, la radice della robbia il rosso di mattone. Per altri colori si parte dall\'azzurro e si tinge sopra.', 'From plants: woad gives blue, madder root gives brick red. For other colours you start from blue and dye over it.'] },
      { da: ['tintore', 1], q: ['La tintoria è vicino all\'Arno: è un fatto o un\'ipotesi? Che ragionamento c\'è dietro?', 'The dyer works near the Arno: is that a fact or a hypothesis? What is the reasoning?'],
        r: ['È un\'ipotesi di chi ha fatto il modello. Il ragionamento è buono, perché per tingere e sciacquare serve molta acqua, ma nessuna fonte letta dice dove stavano i tintori nel 1216.', 'It is a hypothesis by the makers of the model. The reasoning is sound, since dyeing and rinsing need a lot of water, but no source we have read says where the dyers were in 1216.'] }
    ]
  },
  {
    id: 'osteria', chi: ['oste'], soloCompleto: true,
    titolo: ['L\'osteria', 'The inn'],
    guarda: ['Trovate il segno che dice a tutti: qui si vende vino.', 'Find the sign that tells everyone: wine is sold here.'],
    domande: [
      { da: ['oste', 0], q: ['Perché un ramo e non una scritta?', 'Why a branch and not a written sign?'],
        r: ['Perché lo capisce anche chi non sa leggere. La frasca è un\'usanza medievale diffusa, ma per Firenze nel 1216 non abbiamo una fonte.', 'Because even those who cannot read understand it. The bush is a widespread medieval custom, but we have no source for Florence in 1216.'] },
      { da: ['oste', 1], q: ['Chi passa per questa strada, e perché è un buon posto per un\'osteria?', 'Who uses this street, and why is it a good place for an inn?'],
        r: ['È la strada che va dal ponte al mercato: ci passano mulattieri, contadini, mercanti. La strada si vede dalla pianta della città; che qui ci fosse un\'osteria è un\'ipotesi.', 'It is the street from the bridge to the market: muleteers, farmers and merchants pass by. The street can be seen on the city plan; that an inn stood here is a hypothesis.'] }
    ]
  },
  {
    id: 'fucina', chi: ['fabbro'], soloCompleto: true,
    titolo: ['La fucina', 'The forge'],
    guarda: ['Guardate l\'incudine, il garzone e il cavallo che aspetta. Che cosa sta per succedere?', 'Look at the anvil, the boy and the waiting horse. What is about to happen?'],
    domande: [
      { da: ['fabbro', 0], q: ['Perché il fabbro rimette il ferro nel fuoco tante volte?', 'Why does the smith put the iron back in the fire so many times?'],
        r: ['Perché il ferro si lavora solo finché è rovente: quando si raffredda non prende più la forma.', 'Because iron can be worked only while it is red-hot: once it cools it no longer takes shape.'] },
      { da: ['fabbro', 2], q: ['Il fabbro dice che chi fa le spade «non sta con le mani in mano». Possiamo usarla come prova che in città c\'è tensione?', 'The smith says that sword makers "are not idle". Can we use it as evidence of tension in the city?'],
        r: ['No: il fabbro è inventato e la battuta è un\'ipotesi. Ci aiuta a immaginare il clima, ma per provarlo servono le cronache e i documenti.', 'No: the smith is invented and the line is a hypothesis. It helps us imagine the mood, but to prove it we need chronicles and documents.'] }
    ]
  },
  {
    id: 'cantiere', chi: ['legnaiolo', 'muratore'],
    titolo: ['Il legnaiolo e i muratori', 'The carpenter and the masons'],
    guarda: ['Confrontate i due lavori. Che cosa è di pietra e che cosa è di legno, nelle case intorno?', 'Compare the two trades. In the houses around you, what is stone and what is wood?'],
    domande: [
      { da: ['legnaiolo', 2], q: ['Perché nel 1216 c\'è tanto lavoro per chi costruisce?', 'Why is there so much work for builders in 1216?'],
        r: ['Le mura degli anni Settanta del XII secolo racchiudono una superficie quasi tre volte più grande di prima, e la popolazione cresce: servono case.', 'The walls of the 1170s enclose an area almost three times larger than before, and the population is growing: houses are needed.'] },
      { da: ['muratore', 1], q: ['Com\'è fatto dentro un muro che da fuori sembra tutto di pietre squadrate?', 'What is inside a wall that looks like solid squared stone from outside?'],
        r: ['Ha due facce di pietre squadrate e, in mezzo, sassi e calce: si chiama muratura a sacco. Si vede ancora nelle torri medievali rimaste.', 'It has two faces of squared stone with rubble and lime between them: a rubble-core wall. You can still see it in the surviving medieval towers.'] }
    ]
  },
  {
    id: 'telaio', chi: ['tessitore', 'filatrice'],
    titolo: ['Il telaio e il fuso', 'The loom and the spindle'],
    guarda: ['Seguite il filo: dalla rocca della filatrice al telaio del tessitore.', 'Follow the thread: from the spinner\'s distaff to the weaver\'s loom.'],
    domande: [
      { da: ['filatrice', 1], q: ['Qui manca la ruota per filare, che spesso immaginiamo nel Medioevo. È una dimenticanza?', 'There is no spinning wheel here, though we often imagine one in the Middle Ages. Is it an oversight?'],
        r: ['No, è una scelta. Il filatoio a ruota si diffonde solo dal XIII secolo circa: che nel 1216 a Firenze non ci fosse è una deduzione. Mettercelo rischiava di essere un anacronismo.', 'No, it is a choice. The spinning wheel spreads only from about the 13th century: that Florence had none in 1216 is a deduction. Showing one risked being an anachronism.'] },
      { da: ['filatrice', 2], q: ['Perché una filatrice sola non basta a un tessitore?', 'Why is one spinner not enough for a weaver?'],
        r: ['Il telaio consuma più filo di quanto una persona ne possa fare, e così filano in molte, ognuna a casa sua. Per il 1216 è un\'ipotesi: il lavoro nelle case è descritto in documenti più tardi.', 'The loom uses more thread than one person can make, so many women spin, each at home. For 1216 this is a hypothesis: work in the home is described in later documents.'] }
    ]
  },
  {
    id: 'calimala', chi: ['mercante'], soloCompleto: true,
    titolo: ['I panni di Calimala', 'The cloth of Calimala'],
    guarda: ['Guardate le pezze sul banco. Che differenza c\'è fra chi le fa e chi le vende?', 'Look at the cloth on the stall. What is the difference between those who make it and those who sell it?'],
    domande: [
      { da: ['mercante', 0], q: ['Che viaggio ha fatto un panno prima di arrivare su questo banco?', 'What journey has a piece of cloth made before reaching this stall?'],
        r: ['I migliori vengono da oltralpe, dalla Francia e dalla Fiandra; a Firenze si rifiniscono, si tingono e si rivendono a più prezzo.', 'The best come from beyond the Alps, from France and Flanders; in Florence they are finished, dyed and sold on at a higher price.'] },
      { da: ['mercante', 1], q: ['I mercanti hanno scelto dei consoli. A che cosa servono, se ognuno ha la sua bottega?', 'The merchants have chosen consuls. What are they for, if everyone has their own shop?'],
        r: ['A rappresentarli tutti: chi commercia lontano ha bisogno di compagni di cui fidarsi. I consoli dei mercanti sono nei documenti già alla fine del XII secolo. Aggancio: quali gruppi, oggi, si danno dei rappresentanti?', 'To represent them all: those who trade far away need partners they can trust. The merchants\' consuls appear in documents by the end of the 12th century. Link: which groups today choose representatives?'] }
    ]
  },
  {
    id: 'forno', chi: ['fornaio'],
    titolo: ['Il forno', 'The bakery'],
    guarda: ['Trovate la bocca del forno, la pala e il banco del pane.', 'Find the oven mouth, the peel and the bread stall.'],
    domande: [
      { da: ['fornaio', 1], q: ['Ricostruite il viaggio del pane, dal campo al banco. Chi ci lavora?', 'Trace the journey of bread from field to stall. Who works on it?'],
        r: ['Il contadino che coltiva il grano, il mugnaio con il mulino ad acqua, il fornaio. I mulini ad acqua nella campagna intorno a Firenze sono documentati.', 'The farmer who grows the grain, the miller with the water mill, the baker. Water mills in the countryside around Florence are documented.'] },
      { da: ['fornaio', 2], q: ['Se gli chiedete dell\'Arte, il fornaio dice di non saper niente di carte scritte. Perché gli facciamo rispondere così?', 'Asked about a guild, the baker says he knows nothing of written papers. Why do we make him answer that way?'],
        r: ['Perché le carte dell\'Arte dei fornai conservate cominciano nel Trecento. Per il 1216 non sappiamo, e quando le fonti tacciono è giusto dirlo.', 'Because the surviving papers of the bakers\' guild begin in the 14th century. For 1216 we do not know, and when the sources are silent it is right to say so.'] }
    ]
  },
  {
    id: 'beccaio', chi: ['beccaio'], soloCompleto: true,
    titolo: ['Il banco del beccaio', 'The butcher\'s stall'],
    guarda: ['Siete al Mercato Vecchio. Che cosa si vende sui banchi vicini?', 'You are in the Mercato Vecchio. What is sold on the stalls nearby?'],
    domande: [
      { da: ['beccaio', 2], q: ['Fra due settimane il beccaio venderà molta meno carne. Perché?', 'In two weeks the butcher will sell much less meat. Why?'],
        r: ['Comincia la Quaresima: nel 1216 le Ceneri cadono il 24 febbraio. La Chiesa chiede di non mangiare carne, e si vende pesce.', 'Lent begins: in 1216 Ash Wednesday falls on 24 February. The Church asks people not to eat meat, and fish is sold instead.'] },
      { da: ['beccaio', 1], q: ['Da quando sappiamo che a Firenze ci sono beccai? Ne basta uno, nominato una volta, per dire che è un mestiere antico?', 'Since when do we know there were butchers in Florence? Is one, named once, enough to call it an old trade?'],
        r: ['Un beccaio è ricordato nel 1110. Prova che il mestiere c\'era già allora, ma non dice quanti erano né come lavoravano: il resto si deduce.', 'A butcher is recorded in 1110. It shows that the trade existed by then, but not how many there were or how they worked: the rest is deduced.'] }
    ]
  },
  {
    id: 'cambio', chi: ['cambiatore'],
    titolo: ['La tavola del cambiatore', 'The money changer\'s table'],
    guarda: ['Guardate che cosa fa con le mani. Perché le monete si contano e si pesano?', 'Watch what the hands are doing. Why are coins counted and weighed?'],
    domande: [
      { da: ['cambiatore', 1], q: ['Il cambiatore non ha mai sentito parlare del fiorino. Ha ragione?', 'The money changer has never heard of the florin. Is that right?'],
        r: ['Sì: Firenze conia il suo grosso d\'argento dal 1236 e il fiorino d\'oro dal 1252. Nel 1216 non esistono ancora.', 'Yes: Florence mints its silver grosso from 1236 and the gold florin from 1252. In 1216 neither exists yet.'] },
      { da: ['cambiatore', 0], q: ['Con quali monete si paga a Firenze, e che cosa ci dice dei rapporti con Pisa?', 'Which coins are used in Florence, and what does that tell us about its relations with Pisa?'],
        r: ['Con i denari di Pisa e di Lucca. Firenze non ha una zecca sua: con un patto del 1171 riceve metà del guadagno di quella pisana. Usare la moneta di un\'altra città vuol dire avere bisogno di accordi.', 'With pennies from Pisa and Lucca. Florence has no mint of its own: under a pact of 1171 it receives half the profits of the Pisan one. Using another city\'s coin means needing agreements.'] }
    ]
  }
];

export const CHIUSURA = {
  titolo: ['Come facciamo a saperlo?', 'How do we know?'],
  testo: ['Avete parlato con persone inventate. Quello che dicono, però, si regge su prove più o meno forti: documentato, dedotto, ipotesi.', 'You have talked to invented people. What they say, though, rests on stronger or weaker evidence: documented, deduced, hypothesis.'],
  compito: ['Scegliete tre cose che avete imparato e mettetele in ordine, dalla più sicura alla meno sicura. Poi controllate.', 'Choose three things you have learned and put them in order, from the most to the least certain. Then check.'],
  domanda: ['Se domani si trovasse un documento del 1216 su una sola di queste botteghe, quale vorreste che fosse? Che cosa ci direbbe che oggi non sappiamo?', 'If a document from 1216 about just one of these workshops were found tomorrow, which would you want it to be? What would it tell us that we do not know today?']
};

/** I minuti sono un consiglio: vanno provati in classe. */
export const DURATE = {
  breve: { minuti: 20, apertura: 2, tappa: 3, chiusura: 3 },
  completo: { minuti: 50, apertura: 4, tappa: 4, chiusura: 10 }
};
export const MODI = ['lavagna', 'studente'];

/** Le tappe di una durata, ciascuna con le sue domande e, per ogni domanda, livello e fonte dell'artigiano. */
export function tappeDi(durata) {
  const breve = durata === 'breve';
  return TAPPE_BOTTEGHE.filter(t => !breve || !t.soloCompleto).map(t => ({
    ...t,
    domande: t.domande.slice(0, breve ? 1 : 2).map(d => {
      const { d: chiedi, livello, fonte } = ARTIGIANI[d.da[0]].domande[d.da[1]];
      return { ...d, chiedi, livello, fonte };
    })
  }));
}
