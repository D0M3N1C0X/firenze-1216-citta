/* =====================================================================
   GLI ARTIGIANI CON CUI SI PARLA (22 dicembre 2026)

   Undici persone al lavoro, una per mestiere, nei giorni feriali del 1216.
   Le PERSONE SONO INVENTATE e per questo non hanno un nome: parlano per far
   capire un mestiere. Quello che dicono no: ogni risposta porta il suo
   livello (documentato, dedotto, ipotesi) e la fonte su cui si regge.

   Dove le fonti lette sono riassunti o testi divulgativi e non il
   documento, lo dice la nota [da verificare]. Molto di quello che si
   racconta di solito sulle Arti fiorentine viene da statuti del Trecento:
   qui non si usa come se valesse per il 1216.

   Testi: [italiano, inglese]. Le postazioni: mondo/botteghe.js e
   mondo/mestieri.js. Li controlla scripts/verifica.mjs.
   ===================================================================== */

const FIORINO = 'E. Faini, «Prima del fiorino», in Firenze prima di Arnolfo, Firenze, Mandragora, 2016';
const FAINI = 'E. Faini, Firenze nell\'età romanica (1000-1211), Firenze, Olschki, 2010';
const MUNRO = 'J. H. Munro, «The Rise, Expansion, and Decline of the Italian Wool-Based Cloth Industries, 1100-1730», Studies in Medieval and Renaissance History, s. III, 9, 2012';
const HARSCH = 'M. Harsch, La teinture et les matières tinctoriales à la fin du Moyen Âge, tesi di dottorato, Università di Padova';
const PIETRE = 'P. Bastogi, F. Fratini, «Geologia, litologia, cave e deterioramento delle pietre fiorentine», Memorie descrittive della Carta geologica d\'Italia, LXVI, 2004';
const STALEY = 'E. Staley, The Guilds of Florence, London, Methuen, 1906 [da verificare: letto attraverso Wikipedia, «Florentine guilds»]';
const NOSTRA = 'Ricostruzione nostra, senza una fonte fiorentina di quegli anni';

export const ARTIGIANI = {
  tessitore: {
    nome: ['Il tessitore', 'The weaver'], gruppo: 'panni',
    saluto: ['Vieni pure sotto la tettoia, ma lasciami battere la trama: se perdo il ritmo, si vede nel panno.', 'Come in under the shelter, but let me beat the weft: if I lose the rhythm, it shows in the cloth.'],
    domande: [
      { d: ['Come funziona questo telaio?', 'How does this loom work?'],
        r: ['Con i piedi premo i pedali: metà dei fili sale e metà scende. In mezzo faccio passare la navetta, poi tiro la cassa e il filo si stringe agli altri. È un telaio orizzontale: in Occidente i telai a pedali si conoscono da più di un secolo.', 'I press the treadles with my feet: half the threads rise and half sink. I pass the shuttle between them, then pull the beater and the thread packs against the others. It is a horizontal loom: treadle looms have been known in the West for over a century.'],
        livello: 'dedotto', fonte: MUNRO + ', p. 54: il telaio orizzontale a pedali arriva nell\'XI secolo. Che a Firenze nel 1216 fosse questo, lo deduciamo.' },
      { d: ['Perché lavori da solo?', 'Why do you work alone?'],
        r: ['Perché il panno è largo quanto le mie braccia: la navetta la lancio e la riprendo io. Dicono che si facciano telai più larghi, per due tessitori seduti fianco a fianco. Io non ne ho mai visti.', 'Because the cloth is as wide as my reach: I throw the shuttle and catch it myself. They say wider looms are being built, for two weavers side by side. I have never seen one.'],
        livello: 'dedotto', fonte: MUNRO + ', p. 54: il telaio largo a due tessitori è del XIII secolo. Per prudenza qui ne mostriamo uno a un posto.' },
      { d: ['A Firenze si lavora davvero la lana?', 'Is wool really worked in Florence?'],
        r: ['Certo. Guarda i mulini sui fiumi: alcuni non macinano grano, battono i panni. E chi li vende, i panni, in questa città conta.', 'Of course. Look at the mills on the rivers: some do not grind corn, they pound cloth. And those who sell the cloth matter in this city.'],
        livello: 'documentato', fonte: FAINI + ', p. XII («il commercio e la lavorazione dei panni di lana»); per le gualchiere, ' + FIORINO + ', p. 93.' }
    ]
  },
  filatrice: {
    nome: ['La filatrice', 'The spinner'], gruppo: 'panni',
    saluto: ['Siediti, se vuoi. Io le mani non le fermo, ma la lingua è libera.', 'Sit down if you like. My hands do not stop, but my tongue is free.'],
    domande: [
      { d: ['Che cosa tieni in mano?', 'What are you holding?'],
        r: ['Questa è la rocca, con la lana pettinata. Tiro un po\' di fibra, la torco fra le dita e il fuso, girando, la fa diventare filo. Il pesetto in fondo è la fusaiola: lo tiene in moto.', 'This is the distaff, with the combed wool. I draw out some fibre, twist it between my fingers, and the turning spindle makes it thread. The little weight at the end is the whorl: it keeps it spinning.'],
        livello: 'dedotto', fonte: MUNRO + ', p. 53: rocca e fuso sono il modo tradizionale di filare.' },
      { d: ['Non hai una ruota per filare?', 'Do you have no spinning wheel?'],
        r: ['Una ruota? No. Un fuso sta in tasca, e si fila anche camminando.', 'A wheel? No. A spindle fits in a pocket, and you can spin even while walking.'],
        livello: 'dedotto', fonte: MUNRO + ', p. 53: il filatoio a ruota si diffonde solo dal XIII secolo circa. Che nel 1216 qui non ci fosse è una nostra deduzione.' },
      { d: ['Lavori per il tessitore?', 'Do you work for the weaver?'],
        r: ['Oggi sì. Un telaio mangia più filo di quanto una donna sola possa farne, e così filiamo in tante, ognuna a casa sua.', 'Today I do. A loom eats more thread than one woman can make, so many of us spin, each in her own home.'],
        livello: 'ipotesi', fonte: NOSTRA + '. Il lavoro diffuso nelle case è descritto per l\'Arte della Lana in epoca successiva.' }
    ]
  },
  tintore: {
    nome: ['Il tintore', 'The dyer'], gruppo: 'panni',
    saluto: ['Attento alla caldaia, scotta. E non toccare i panni: le mani azzurre restano azzurre.', 'Mind the vat, it is hot. And do not touch the cloth: blue hands stay blue.'],
    domande: [
      { d: ['Da dove vengono questi colori?', 'Where do these colours come from?'],
        r: ['Dalle piante. L\'azzurro lo dà il guado, che si compra in pani secchi. Il rosso di mattone lo dà la radice della robbia. Per altri colori si parte dall\'azzurro e ci si tinge sopra.', 'From plants. Blue comes from woad, bought in dried balls. Brick red comes from the root of madder. For other colours you start from blue and dye over it.'],
        livello: 'dedotto', fonte: HARSCH + ', pp. 6-8 (guado in pani, robbia); ' + MUNRO + ', p. 56 (il guado come base). Le notizie fiorentine sono più tarde: prima del 1300, scrive Harsch, «non si sa quasi nulla» (p. 7).' },
      { d: ['Perché stai vicino all\'Arno?', 'Why are you near the Arno?'],
        r: ['Per l\'acqua: ne serve per riempire le caldaie e per sciacquare i panni finché non esce pulita. Un pozzo non basterebbe.', 'For the water: we need it to fill the vats and to rinse the cloth until it runs clear. A well would not be enough.'],
        livello: 'ipotesi', fonte: NOSTRA + ': il posto della tintoria lo abbiamo scelto noi.' },
      { d: ['Come si chiama il tuo mestiere?', 'What is your trade called?'],
        r: ['Tintore. Chi fa l\'azzurro lo chiamano anche vagellaio, dal vagello, la caldaia del guado.', 'Dyer. Those who make blue are also called vagellai, from the vagello, the woad vat.'],
        livello: 'dedotto', fonte: HARSCH + ', p. 6 e nota 2. Il nome viene da documenti fiorentini più tardi: che si usasse già nel 1216 è una nostra deduzione.' }
    ]
  },
  mercante: {
    nome: ['Il mercante di panni', 'The cloth merchant'], gruppo: 'panni',
    saluto: ['Tocca, tocca: un panno si giudica con le dita prima che con gli occhi.', 'Touch it, go on: cloth is judged with the fingers before the eyes.'],
    domande: [
      { d: ['Da dove arrivano i tuoi panni?', 'Where does your cloth come from?'],
        r: ['I migliori da lontano, d\'oltralpe: Francia e Fiandra. Qui si rifiniscono, si tingono, si rivendono a più prezzo.', 'The best from far away, beyond the Alps: France and Flanders. Here they are finished, dyed and sold on at a higher price.'],
        livello: 'dedotto', fonte: 'Wikipedia, «Arte di Calimala», che non data l\'inizio di questo commercio [da verificare: su uno studio, per il primo Duecento].' },
      { d: ['Siete organizzati, voi di Calimala?', 'Are you of Calimala organised?'],
        r: ['Abbiamo i nostri consoli, da una generazione. Chi compra e vende lontano ha bisogno di compagni di cui fidarsi.', 'We have had our own consuls for a generation. Those who buy and sell far away need partners they can trust.'],
        livello: 'documentato', fonte: 'Archivio di Stato di Firenze, inventario N/34 (consoli nelle Carte Strozziane dal 1192); Wikipedia, «Florentine guilds», per la prima menzione intorno al 1182 [da verificare].' },
      { d: ['Hai notato qualcosa di strano in città?', 'Have you noticed anything strange in town?'],
        r: ['Fra le grandi famiglie si parla solo di nozze, e non tutti sono contenti. Io vendo a tutte le parti, e taccio.', 'Among the great families the talk is all of a wedding, and not everyone is pleased. I sell to all sides, and keep quiet.'],
        livello: 'ipotesi', fonte: 'Battuta inventata. La rottura delle nozze di Buondelmonte è raccontata dai cronisti: vedi il «Racconto».' }
    ]
  },
  cambiatore: {
    nome: ['Il cambiatore', 'The money changer'], gruppo: 'panni',
    saluto: ['Una moneta alla volta, prego: prima si guarda, poi si pesa, poi si parla.', 'One coin at a time, please: first we look, then we weigh, then we talk.'],
    domande: [
      { d: ['Che monete si usano a Firenze?', 'What coins are used in Florence?'],
        r: ['Denari di Pisa, e anche di Lucca. Firenze una moneta sua non ce l\'ha: ha un patto con Pisa e prende metà del guadagno della zecca pisana.', 'Pennies from Pisa, and from Lucca too. Florence has no coin of its own: it has a pact with Pisa and takes half the profits of the Pisan mint.'],
        livello: 'documentato', fonte: FIORINO + ', pp. 90-91: «Firenze non aveva mai avuto una zecca propria»; il patto è del 1171.' },
      { d: ['E il fiorino?', 'And the florin?'],
        r: ['Il fiorino? Mai sentito.', 'The florin? Never heard of it.'],
        livello: 'documentato', fonte: FIORINO + ', pp. 90-91: il grosso d\'argento fiorentino è coniato nel 1236, il fiorino d\'oro nel 1252.' },
      { d: ['Scrivi i conti?', 'Do you write your accounts?'],
        r: ['Tutto: chi deve, quanto, entro quando. La memoria sbaglia, la penna meno.', 'Everything: who owes, how much, by when. Memory slips, the pen less so.'],
        livello: 'documentato', fonte: 'Frammenti d\'un libro di conti di banchieri fiorentini del 1211, citati in ' + FAINI + ', p. XXIX, nota 44.' },
      { d: ['Avete anche voi dei consoli?', 'Do you have consuls too?'],
        r: ['Sì, anche i cambiatori hanno chi li rappresenta.', 'Yes, the money changers have their representatives too.'],
        livello: 'dedotto', fonte: FAINI + ', appendice B, p. 30: un «consul cambiatorum» nel 1203 [da verificare: letto solo in un riassunto]; ' + STALEY + ' per la data 1201.' }
    ]
  },
  fornaio: {
    nome: ['Il fornaio', 'The baker'], gruppo: 'cibo',
    saluto: ['Spostati dalla bocca del forno, che devo girare la pala.', 'Move away from the oven mouth, I need to swing the peel.'],
    domande: [
      { d: ['Come si scalda il forno?', 'How do you heat the oven?'],
        r: ['Si brucia la legna dentro, finché le pietre non hanno bevuto il calore. Poi si spinge via la brace, si pulisce il piano e si infila il pane con la pala.', 'You burn wood inside until the stones have drunk in the heat. Then you push the embers aside, clean the floor and slide the bread in with the peel.'],
        livello: 'dedotto', fonte: 'È il funzionamento di ogni forno a legna a riscaldamento diretto. La forma di questo è un\'ipotesi.' },
      { d: ['Chi macina il tuo grano?', 'Who grinds your grain?'],
        r: ['I mulini ad acqua. Ce ne sono tanti nella campagna qui intorno, e uno è sul Mugnone, vicino alla città.', 'The water mills. There are many in the countryside around here, and one is on the Mugnone, near the city.'],
        livello: 'documentato', fonte: FIORINO + ', p. 93 («il proliferare di mulini ad acqua»); ' + FAINI + ', appendice B, p. 14, per un mulino sul Mugnone nel 1196 [da verificare].' },
      { d: ['Hai un\'Arte, come i mercanti?', 'Do you have a guild, like the merchants?'],
        r: ['Fra noi ci conosciamo e ci aiutiamo. Di carte scritte non so dirti niente.', 'We know and help one another. Of written papers I can tell you nothing.'],
        livello: 'ipotesi', fonte: 'Per i fornai le carte dell\'Arte conservate all\'Archivio di Stato di Firenze cominciano nel Trecento: per il 1216 non sappiamo.' }
    ]
  },
  beccaio: {
    nome: ['Il beccaio', 'The butcher'], gruppo: 'cibo',
    saluto: ['Che ti taglio? Dimmi in fretta, che ho gente.', 'What shall I cut for you? Be quick, I have customers.'],
    domande: [
      { d: ['Perché ti chiamano beccaio?', 'Why are you called a "beccaio"?'],
        r: ['Beccaio, macellaio: è lo stesso. A Firenze si dice così, dal becco, il maschio della capra.', '"Beccaio" means butcher. In Florence we say it that way, from "becco", the billy goat.'],
        livello: 'dedotto', fonte: 'Etimologia corrente nei vocabolari italiani [da verificare: sul TLIO].' },
      { d: ['È un mestiere antico, qui?', 'Is it an old trade here?'],
        r: ['Mio nonno lo faceva, e prima di lui altri. Finché si mangia, c\'è lavoro.', 'My grandfather did it, and others before him. As long as people eat, there is work.'],
        livello: 'dedotto', fonte: STALEY + ', p. 297: un beccaio è ricordato a Firenze nel 1110.' },
      { d: ['Vendi carne tutti i giorni?', 'Do you sell meat every day?'],
        r: ['Quando la Chiesa lo permette. La Quaresima non è ancora cominciata, ma arriva presto, e allora si vende pesce.', 'When the Church allows it. Lent has not begun yet, but it is coming soon, and then it is fish that sells.'],
        livello: 'dedotto', fonte: 'Nel 1216 la Pasqua cade il 10 aprile, quindi le Ceneri sono il 24 febbraio: due settimane dopo questa giornata. L\'astinenza dalla carne in Quaresima è norma generale della Chiesa.' }
    ]
  },
  oste: {
    nome: ['L\'oste', 'The innkeeper'], gruppo: 'cibo',
    saluto: ['Benvenuto! C\'è posto sulla panca. Bianco o vermiglio?', 'Welcome! There is room on the bench. White or red?'],
    domande: [
      { d: ['Che cos\'è quel ramo sul palo?', 'What is that branch on the pole?'],
        r: ['La frasca: vuol dire che qui si vende vino. Chi non sa leggere la capisce lo stesso.', 'The bush: it means wine is sold here. Even those who cannot read understand it.'],
        livello: 'ipotesi', fonte: 'La frasca come segno di chi vende vino è un\'usanza medievale diffusa; per Firenze nel 1216 non abbiamo una fonte [da verificare].' },
      { d: ['Chi viene a bere da te?', 'Who comes to drink here?'],
        r: ['Chi passa il ponte: mulattieri, contadini, qualche mercante. Questa è la strada che dal ponte va al mercato, passano tutti di qui.', 'Those who cross the bridge: muleteers, farmers, the odd merchant. This is the road from the bridge to the market, everyone comes this way.'],
        livello: 'ipotesi', fonte: NOSTRA + '. Che via Por Santa Maria unisse il ponte al centro si vede dalla pianta della città.' },
      { d: ['Come si paga?', 'How do people pay?'],
        r: ['In denari di Pisa o di Lucca. Se hai altro, prima passa dal cambiatore.', 'In pennies of Pisa or Lucca. If you have anything else, see the money changer first.'],
        livello: 'documentato', fonte: FIORINO + ', pp. 90-91.' }
    ]
  },
  fabbro: {
    nome: ['Il fabbro', 'The smith'], gruppo: 'ferro',
    saluto: ['Parla forte, che l\'incudine copre tutto.', 'Speak up, the anvil drowns everything.'],
    domande: [
      { d: ['Che cosa stai facendo?', 'What are you making?'],
        r: ['Un ferro di cavallo. Lo scaldo finché è rosso, lo batto, lo rimetto nel fuoco. Se aspetti troppo si raffredda e non obbedisce più.', 'A horseshoe. I heat it until it is red, beat it, and put it back in the fire. Wait too long and it cools and no longer obeys.'],
        livello: 'dedotto', fonte: 'È la tecnica generale della forgiatura a caldo. La fucina che vedi è un\'ipotesi (strumenti/kit/FONTI.md, § 7).' },
      { d: ['Perché lavori vicino alla porta?', 'Why do you work near the gate?'],
        r: ['Perché chi arriva a cavallo si ferma qui. E perché il fuoco, meglio tenerlo dove c\'è spazio.', 'Because those who arrive on horseback stop here. And because fire is better kept where there is room.'],
        livello: 'ipotesi', fonte: NOSTRA + ': la posizione l\'abbiamo scelta noi.' },
      { d: ['Fai anche spade?', 'Do you make swords too?'],
        r: ['Io chiodi, zappe, ferri. Le lame buone sono un altro mestiere. Ma di questi tempi, chi le fa non sta con le mani in mano.', 'I make nails, hoes, horseshoes. Good blades are another trade. But these days, those who make them are not idle.'],
        livello: 'ipotesi', fonte: NOSTRA + '.' }
    ]
  },
  legnaiolo: {
    nome: ['Il legnaiolo', 'The carpenter'], gruppo: 'ferro',
    saluto: ['Un attimo, finisco il taglio. Ecco. Dimmi.', 'One moment, let me finish the cut. There. Tell me.'],
    domande: [
      { d: ['A che cosa serve questa trave?', 'What is this beam for?'],
        r: ['A un solaio. Guarda le case intorno: i muri sono di pietra, ma pavimenti, tetti, scale e ballatoi li facciamo noi.', 'For a floor. Look at the houses around you: the walls are stone, but floors, roofs, stairs and balconies are our work.'],
        livello: 'dedotto', fonte: 'Dalle buche per le travi e dalle mensole che si vedono ancora sulle torri superstiti di Firenze.' },
      { d: ['Che attrezzi usi?', 'What tools do you use?'],
        r: ['La sega per tagliare, l\'ascia per squadrare, il martello e i cunei. L\'ascia è quella sul banco: chi la sa usare lascia il legno liscio.', 'The saw to cut, the adze to square, hammer and wedges. The adze is the one on the bench: in good hands it leaves the wood smooth.'],
        livello: 'dedotto', fonte: 'Sono gli attrezzi comuni dei carpentieri medievali; per Firenze nel 1216 non abbiamo un inventario [da verificare].' },
      { d: ['C\'è molto lavoro?', 'Is there much work?'],
        r: ['Quanto ne vuoi. Da quando ci sono le mura nuove la città ha quasi tre volte lo spazio di prima, e la gente continua ad arrivare.', 'As much as you want. Since the new walls the city has almost three times the space it had, and people keep arriving.'],
        livello: 'documentato', fonte: FIORINO + ', pp. 92-95: la cinta degli anni Settanta del XII secolo racchiude una superficie «quasi tre volte più grande»; la crescita della popolazione.' }
    ]
  },
  muratore: {
    nome: ['Il muratore', 'The mason'], gruppo: 'ferro',
    saluto: ['Non passare sotto il ponteggio. Qui davanti va bene.', 'Do not walk under the scaffolding. Out here is fine.'],
    domande: [
      { d: ['Che pietra è questa?', 'What stone is this?'],
        r: ['Pietraforte. È dura e color del pane cotto. Viene da vicino: ci sono cave di là d\'Arno, sul colle dietro Santa Felicita.', 'Pietraforte. It is hard, and the colour of baked bread. It comes from close by: there are quarries across the Arno, on the hill behind Santa Felicita.'],
        livello: 'dedotto', fonte: PIETRE + ', pp. 28-29: usata «fin dal Medioevo», con cave antiche a Santa Felicita, Boboli e Costa San Giorgio. Lo studio non dice da quando si cavasse in ognuna.' },
      { d: ['Come si fa un muro così?', 'How do you build a wall like this?'],
        r: ['Due facce di pietre squadrate, fuori e dentro. In mezzo, sassi e calce. Le facce si vedono, ma è il cuore che lo tiene in piedi.', 'Two faces of squared stone, outside and inside. Between them, rubble and lime. The faces are what you see, but the core holds it up.'],
        livello: 'dedotto', fonte: 'Muratura a sacco, come si vede nelle torri medievali superstiti [da verificare: su un rilievo].' },
      { d: ['Costruisci anche torri?', 'Do you build towers too?'],
        r: ['Quando una famiglia può pagarle. Ognuna la vuole più alta di quella del vicino. Io metto pietre, le ragioni sono loro.', 'When a family can pay for them. Each wants theirs taller than the neighbour\'s. I lay stones; the reasons are theirs.'],
        livello: 'dedotto', fonte: 'Le torri delle famiglie sono documentate (vedi le schede dei luoghi); la battuta è inventata.' }
    ]
  }
};
export const GRUPPI_ARTIGIANI = {
  panni: ['Panni e mercanti', 'Cloth and merchants'],
  cibo: ['Cibo e mercato', 'Food and market'],
  ferro: ['Ferro, legno e pietra', 'Iron, wood and stone']
};
