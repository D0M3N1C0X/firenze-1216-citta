/* =====================================================================
   I LUOGHI E LE LORO SCHEDE

   Ogni luogo ha due livelli di certezza distinti:
   - LUOGO: che cosa sappiamo dell'esistenza e della posizione;
   - FORMA: che cosa sappiamo dell'aspetto che vedi.
   Una chiesa può essere documentatissima e avere, nel modello, una
   facciata del tutto ipotetica. Il modello colora secondo la FORMA,
   perché è la forma che l'occhio prende per vera.

   Convenzioni del progetto: la fonte accanto a ogni affermazione;
   [da verificare] dove non c'è stato il controllo sulla fonte primaria;
   «le fonti divergono» dove le fonti non concordano.
   Le pagine di Faini rimandano a E. Faini, «Il convito del 1216»,
   Annali di Storia di Firenze, I (2006), pp. 9–36.
   ===================================================================== */

import { PORTE } from './cerchia.js';
import { LUOGHI_1300 } from './trecento-luoghi.js';

export const LUOGHI = [
  {
    id: 'capo-ponte',
    nome: 'Il capo del Ponte Vecchio',
    pos: [9, -29], raggio: 14,
    luogo: { livello: 'documentato', nota: '«appiè di Marzo, in capo del Ponte Vecchio» (pseudo-Brunetto; Faini pp. 15–16)' },
    forma: { livello: 'ipotesi', nota: 'lo slargo, le case e il fondo stradale sono ricostruiti' },
    testo: 'Qui, la mattina di Pasqua del 1216, Buondelmonte dei Buondelmonti fu abbattuto da cavallo e ucciso. Veniva d\'Oltrarno, dove aveva casa, e aveva appena passato il ponte. Il modello mostra il luogo, non il delitto: la città continua la sua mattina di festa.',
    fonti: [
      'Cronaca dello pseudo-Brunetto, ed. Schiaffini 1954, pp. 118–119',
      'G. Villani, Nuova Cronica VI, 38',
      'E. Faini, Il convito del 1216, pp. 11, 15–16'
    ]
  },
  {
    id: 'marte',
    nome: 'La pietra di Marte',
    pos: [17, -31], raggio: 8,
    luogo: { livello: 'documentato', nota: '«a piè del ponte Vecchio dal lato di qua, apunto a piè del pilastro ov\'era la \'nsegna di Mars» (Villani VI, 38); Dante, Par. XVI 145–147. Le fonti divergono: Vossilla (1994, da Cinelli) la mette dal lato d\'Oltrarno' },
    forma: { livello: 'ipotesi', nota: 'una statua equestre tardoromana secondo Vossilla [da verificare]; il pilastro e le rotture sono inventati' },
    testo: 'I fiorentini la chiamavano Marte e credevano che la città dipendesse da lei. Per Dante è «quella pietra scema / che guarda \'l ponte»: una statua mutila, già allora un frammento. Secondo la tradizione cadde in Arno con la piena del 1178 e fu ripescata verso il 1200. Era forse una statua equestre tardoromana, un cavaliere che i fiorentini chiamavano Marte: qui è mostrata così, spezzata, ma la forma della rottura è inventata.',
    fonti: [
      'Dante, Paradiso XVI 145–147; Inferno XIII 146–150',
      'G. Villani, Nuova Cronica VI, 38: «a piè del pilastro ov\'era la \'nsegna di Mars» (Faini p. 11)',
      'R. Davidsohn, Storia di Firenze, via Faini p. 11 e n. 12',
      'Scomparsa con l\'alluvione del 1333 [da verificare: Villani XII, 1]',
      'Statua equestre tardoromana; la colloca in Oltrarno: F. Vossilla, «Storia d\'una fontana», Mitteilungen des Kunsthistorischen Institutes in Florenz 38 (1994), da G. Cinelli [da verificare sul testo]'
    ]
  },
  {
    id: 'ponte',
    nome: 'Il Ponte Vecchio del 1216',
    pos: [-17, 20], raggio: 30,
    luogo: { livello: 'documentato', nota: 'nel 1216 è l\'unico ponte di Firenze' },
    forma: { livello: 'ipotesi', nota: 'cinque arcate secondo le fonti divulgative, nove secondo un\'altra: le fonti divergono; larghezza e assenza di botteghe sono ipotesi' },
    testo: 'Nel 1216 l\'Arno si passa solo qui. Il ponte alla Carraia si comincia nel 1218, quello di Rubaconte nel 1237, Santa Trinita nel 1252. Questo ponte era stato ricostruito dopo il crollo per la piena del 1177, con cinque arcate [da verificare]. Il ponte che vedi oggi è un altro: fu rifatto nel 1345, dopo che la piena del 1333 aveva travolto anche questo. Di come fosse davvero non abbiamo una descrizione: arcate e carreggiata sono ricostruite per analogia.',
    fonti: [
      'Date dei ponti: G. Villani, Nuova Cronica [da verificare: capitoli]',
      'Crollo del 1177 e cinque arcate: Wikipedia, «Ponte Vecchio» [da verificare su fonte scientifica]',
      'Ricostruzione del 1345 [da verificare: fonte scientifica]'
    ]
  },
  {
    id: 'amidei',
    nome: 'La torre degli Amidei',
    pos: [15, -61], raggio: 10,
    luogo: { livello: 'dedotto', nota: 'la torre che oggi porta il nome degli Amidei; i congiurati si riunirono «in casa gli Amidei da Santo Stefano» (Villani; Faini p. 11)' },
    forma: { livello: 'dedotto', nota: 'porte a doppia ghiera, leoni di marmo, filaretto e finestre dalla torre di oggi, ricostruita sulle fotografie dopo il 1944; l\'altezza del 1216 è un\'ipotesi' },
    testo: 'È uno dei punti fermi del modello: l\'impronta viene dalla torre di oggi, in via Por Santa Maria. Nel 1216 le torri potevano essere molto più alte di adesso. Furono mozzate dal governo del Primo Popolo intorno al 1250, a 50 braccia, circa 29 metri [da verificare]. L\'altezza che vedi è quindi un\'ipotesi. Si può entrare dalla porta di sinistra e salire, una scala dopo l\'altra, fino in cima: le stanze sono ricostruite per somiglianza, e ognuna dice che cosa non sappiamo.',
    fonti: [
      'G. Villani, Nuova Cronica VI, 38, citato da Faini p. 11',
      'Pseudo-Brunetto: l\'agguato preparato in casa Amidei (Faini p. 15)',
      'Mozzatura delle torri: Villani VII [da verificare]',
      'La torre di oggi, documentata dal 1241: Wikipedia, «Torre degli Amidei», da E. Pieri, Firenze. Guida di architettura (1992)'
    ]
  },
  {
    id: 'santo-stefano',
    nome: 'Santo Stefano al Ponte',
    pos: [52, -54], raggio: 14,
    luogo: { livello: 'documentato', nota: 'chiesa attestata dal XII secolo [da verificare: 1116]' },
    forma: { livello: 'ipotesi', nota: 'la facciata romanica di oggi è datata 1233 [da verificare]: nel 1216 non c\'era ancora' },
    testo: 'La chiesa che dà il nome al luogo dell\'agguato: le case degli Amidei sono «da Santo Stefano». La pianta segue quella dell\'edificio attuale. La facciata è semplificata, perché quella che si vede oggi è di qualche anno successiva al delitto.',
    fonti: ['Faini p. 11 (Villani)', 'Datazioni: [da verificare] su una guida scientifica degli edifici sacri fiorentini']
  },
  {
    id: 'santi-apostoli',
    nome: 'Santi Apostoli',
    pos: [-107, -118], raggio: 16,
    luogo: { livello: 'documentato', nota: 'chiesa dell\'XI secolo [da verificare]' },
    forma: { livello: 'dedotto', nota: 'la pianta basilicale sopravvive; alzato e facciata semplificati' },
    testo: 'Una delle chiese più antiche della città, sul Borgo che porta il suo nome. Davanti c\'è il Limbo, il piccolo cimitero dei bambini morti senza battesimo, da cui viene il nome della piazza [da verificare].',
    fonti: ['[da verificare] su una guida scientifica']
  },
  {
    id: 'porta-santa-maria',
    nome: 'Porta Santa Maria',
    pos: [84, -194], raggio: 12,
    luogo: { livello: 'ipotesi', nota: 'le fonti divergono: all\'altezza di via Vacchereccia, oppure all\'incrocio con borgo Santi Apostoli e via Lambertesca (DOSSIER-TOPOGRAFICO.md, § 2)' },
    forma: { livello: 'ipotesi', nota: 'una torre di porta con il fornice ad arco: nessuna porta della cerchia del 1172–75 è sopravvissuta' },
    testo: 'Il 10 febbraio 1216 Buondelmonte entra in città da Porta Santa Maria per andare a giurare la donna dei Donati, invece dell\'Amidei. Ma quale porta? Le fonti la collocano in due punti diversi di via Por Santa Maria: all\'altezza di via Vacchereccia, dove correva la cinta più antica, oppure più vicino al ponte, all\'incrocio con borgo Santi Apostoli e via Lambertesca, sulla cerchia del 1172–1175. Forse erano due porte con lo stesso nome. Qui è mostrata la prima: è una delle domande per il medievista.',
    fonti: ['Pseudo-Brunetto, ed. Schiaffini p. 118; Faini pp. 14–16', 'Posizione: Wikipedia, «Via Por Santa Maria» e «Mura di Firenze», da Bargellini-Guarnieri [da verificare]', 'Domanda per il medievista: DOSSIER-TOPOGRAFICO.md, n. 34']
  },
  {
    id: 'santa-maria-sopra-porta',
    nome: 'Santa Maria sopra Porta',
    pos: [15, -178], raggio: 12,
    luogo: { livello: 'dedotto', nota: 'oggi San Biagio, in piazza di Parte Guelfa; documentata dal 1038, rifatta nella seconda metà del Duecento, forse più vicino a via Por Santa Maria e con un altro orientamento (Bargellini-Guarnieri) [da verificare]' },
    forma: { livello: 'ipotesi', nota: 'chiesa romanica a navata unica, per analogia con le chiese fiorentine coeve' },
    testo: 'Qui, dopo il 10 febbraio, gli amici e i parenti di Oddo Arrighi si riunirono per decidere che cosa fare di Buondelmonte. Le proposte furono bastonarlo, sfregiarlo o ucciderlo. Mosca dei Lamberti chiuse il consiglio con «cosa fatta cappa à»: una cosa fatta fino in fondo non si può più disfare. All\'Inferno, nei versi di Dante, è Mosca stesso a ricordare di averlo detto: «Capo ha cosa fatta». Nel Trecento, nello stesso luogo, ebbe sede la Parte Guelfa.',
    fonti: ['Pseudo-Brunetto, ed. Schiaffini p. 118; Faini p. 15', 'Dante, Inferno XXVIII 103–111', 'Sede della Parte Guelfa: Faini p. 17']
  },
  {
    id: 'mannelli',
    nome: 'La torre dei Mannelli',
    pos: [-36, 75], raggio: 10,
    luogo: { livello: 'dedotto', nota: 'torre superstite al capo d\'Oltrarno del ponte; datazione [da verificare]' },
    forma: { livello: 'ipotesi', nota: 'altezza e coronamento ipotetici' },
    testo: 'Dall\'altra parte del ponte. Molto più tardi, nel 1565, i Mannelli rifiuteranno di farla attraversare dal corridoio vasariano, che le gira intorno [da verificare]. Ai Mannelli appartiene anche il committente del codice Chigi con la miniatura del delitto (dossier, § 4).',
    fonti: ['Dossier storico, § 4 (codice Chigi L.VIII.296)', 'Corridoio vasariano: [da verificare]']
  },
  {
    id: 'strade',
    nome: 'Strade di terra',
    pos: [30, -110], raggio: 18,
    luogo: { livello: 'dedotto', nota: 'tracciato di via Por Santa Maria, sopravvissuto fino a oggi' },
    forma: { livello: 'dedotto', nota: 'fondo in terra battuta' },
    testo: 'Nel 1216 le strade di Firenze sono quasi tutte di terra. Sarà il podestà Rubaconte da Mandello, nel 1237, a farle lastricare, «che prima n\'erano poche lastricate». La larghezza delle strade nel modello è un\'ipotesi.',
    fonti: ['G. Villani, Nuova Cronica VI [da verificare: capitolo e citazione esatta]']
  },
  {
    id: 'fiume',
    nome: 'L\'Arno senza lungarni',
    pos: [-60, -40], raggio: 22,
    luogo: { livello: 'documentato', nota: 'il letto del fiume è quello di oggi, da OpenStreetMap' },
    forma: { livello: 'ipotesi', nota: 'rive naturali e case sull\'acqua: i lungarni sono successivi [da verificare: date dei singoli tratti]' },
    testo: 'Gli argini e i lungarni che vedi oggi sono in gran parte dell\'Ottocento. Nel 1216 le case scendono fino all\'acqua, con gli sporti di legno sul fiume. Le rive sono in terra, ghiaia ed erba. Il contorno del letto è quello di oggi, quindi più stretto e più regolare di allora.',
    fonti: ['Contorno del fiume: © OpenStreetMap contributors (ODbL)', 'Storia dei lungarni: [da verificare]']
  },
  {
    id: 'case',
    nome: 'Le case di questo modello',
    pos: [-40, -96], raggio: 20,
    luogo: { livello: 'ipotesi', nota: 'i lotti sono generati lungo le strade, non rilevati' },
    forma: { livello: 'ipotesi', nota: 'tipi edilizi presi dall\'architettura fiorentina del Due e Trecento' },
    testo: 'Le case-torri, gli sporti di legno sulle strade, le botteghe al piano terra con l\'arco largo: sono i tipi della Firenze del Duecento. Ma ogni singola casa che vedi è generata dal programma. A Pasqua le botteghe sono chiuse; il 10 febbraio sono aperte. Solo le torri con un nome hanno l\'impronta di una torre vera.',
    fonti: ['Tipi edilizi: G. Fanelli, Firenze. Architettura e città, 1973 [da verificare: pagine]']
  },
  {
    id: 'battistero',
    nome: 'Il Battistero di San Giovanni',
    pos: [137, -547], raggio: 30,
    luogo: { livello: 'documentato', nota: 'esiste da prima del 1216; impronta da OpenStreetMap' },
    forma: { livello: 'documentato', nota: 'l\'edificio c\'è ancora: ottagono di 34 m sui lati, tre ordini di marmo bianco e verde, lanterna del 1150, scarsella; ipotesi i battenti di legno e il disegno delle specchiature' },
    testo: 'È il cuore religioso e civico della città: i fiorentini vi sono battezzati tutti. Nel 1216 dentro non ci sono ancora i mosaici d\'oro: quelli della scarsella cominciano nel 1225, quelli della cupola verso il 1270. Le porte di bronzo arriveranno nel Trecento e nel Quattrocento; le due colonne di porfido alla porta est, invece, ci sono già: i Pisani le hanno donate un secolo prima.',
    fonti: [
      'Dimensioni, lanterna (1150, Villani), scarsella, colonne di porfido (1115 o 1117), mosaici dal 1225: Wikipedia, «Battistero di San Giovanni (Firenze)» [da verificare su una guida scientifica]',
      'Altezza circa 39 m: Wikipedia (en), «Florence Baptistery»'
    ]
  },
  /* --- dal 2 ottobre 2026: le case delle famiglie, il mercato, la cattedrale --- */
  {
    id: 'case-donati',
    nome: 'Le case dei Donati',
    pos: [276, -338], raggio: 18,
    luogo: { livello: 'dedotto', nota: 'la torre che oggi porta il nome dei Donati, presso piazza dei Donati e il Corso [da verificare: se qui abitavano Forese e Gualdrada nel 1216]' },
    forma: { livello: 'ipotesi', nota: 'l\'impronta della torre è reale; alzato e case intorno sono ricostruiti' },
    testo: 'Madonna Gualdrada, moglie di messer Forese Donati, chiamò in segreto Buondelmonte e gli mostrò la propria figlia: «Cavaliere vituperato, hai preso moglie per paura degli Uberti e dei Fifanti». Dove avvenne la chiamata le fonti non lo dicono. Il 10 febbraio Buondelmonte giurò la figlia dei Donati invece della promessa degli Amidei. Le fonti divergono sul nome della donna: Gualdrada moglie di Forese nello pseudo-Brunetto, Aldruda moglie di Forteguerra in Compagni.',
    fonti: [
      'Pseudo-Brunetto, ed. Schiaffini p. 118; Faini p. 14',
      'D. Compagni, Cronica I, 2; Faini p. 12',
      'Impronta della torre: © OpenStreetMap contributors (ODbL)'
    ]
  },
  {
    id: 'case-buondelmonti',
    nome: 'Le case dei Buondelmonti',
    pos: [-318, 276], raggio: 30,
    luogo: { livello: 'dedotto', nota: 'nel popolo di San Felice in Piazza, in Oltrarno (Stefani; Faini p. 23); il punto preciso non lo conosciamo' },
    forma: { livello: 'ipotesi', nota: 'case generate; la strada verso San Felice è tracciata a mano' },
    testo: 'Buondelmonte del fu Tegliaio aveva casa in Oltrarno, nel popolo di San Felice in Piazza; la famiglia teneva ancora il castello di Montebuoni, fuori città. Nel 1216 non era un ragazzo: era vedovo di una certa Ghisola. La mattina di Pasqua veniva da qui e passò il ponte. Al di qua dell\'Arno c\'è anche una torre che oggi porta il nome dei Buondelmonti [da verificare: datazione e rapporto con il ramo di Buondelmonte].',
    fonti: [
      'M. di Coppo Stefani, Cronaca fiorentina, rubr. 64; Faini p. 23',
      'G. Villani, Nuova Cronica VI, 38; Faini p. 11',
      'Documenti d\'archivio del 1212–1214 citati da Faini pp. 21, 23'
    ]
  },
  {
    id: 'case-uberti',
    nome: 'Le case degli Uberti',
    pos: [165, -150], raggio: 35,
    luogo: { livello: 'dedotto', nota: 'dove alla fine del Duecento si apriranno la piazza e il palazzo dei Priori, sulle case abbattute degli Uberti [da verificare: Villani, date]' },
    forma: { livello: 'ipotesi', nota: 'case e torri generate' },
    testo: 'Gli Uberti sono una delle grandi casate aristocratiche della città, parenti e alleati di Oddo Arrighi. Messer Schiatta degli Uberti è quello che, la mattina di Pasqua, abbatte Buondelmonte da cavallo con una mazza. Dopo il 1258 il Comune farà abbattere le loro case, e al loro posto nascerà a poco a poco la piazza della Signoria [da verificare: date]. Nel 1216 qui non c\'è nessuna piazza.',
    fonti: [
      'Pseudo-Brunetto: Schiatta degli Uberti e la mazza; Faini p. 15',
      'Le case abbattute e la piazza dei Priori: G. Villani [da verificare: libro e capitolo]'
    ]
  },
  {
    id: 'case-lamberti',
    nome: 'Le case dei Lamberti',
    pos: [60, -264], raggio: 22,
    luogo: { livello: 'dedotto', nota: 'due strade portano ancora il nome della famiglia: via dei Lamberti, presso Orsanmichele, e via Lambertesca [da verificare: dove erano le case nel 1216]' },
    forma: { livello: 'ipotesi', nota: 'case generate' },
    testo: 'Mosca dei Lamberti era l\'uomo più autorevole del gruppo: nel consiglio di Santa Maria sopra Porta fu lui a chiudere la discussione con «cosa fatta cappa à». Negli anni seguenti fu podestà di Viterbo, di Todi e di Reggio, dove morì nel 1243. Dante lo mette all\'Inferno tra i seminatori di discordia.',
    fonti: [
      'La carriera di Mosca: Faini p. 21',
      'Pseudo-Brunetto, ed. Schiaffini p. 118; Faini pp. 15–16',
      'Dante, Inferno XXVIII 103–111',
      'Toponimi: © OpenStreetMap contributors (ODbL)'
    ]
  },
  {
    id: 'torre-fifanti',
    nome: 'La torre dei Fifanti',
    pos: [-42, 170], raggio: 12,
    luogo: { livello: 'dedotto', nota: 'la torre che oggi porta il nome dei Fifanti, in Oltrarno [da verificare: datazione e rapporto con Oddo Arrighi]' },
    forma: { livello: 'ipotesi', nota: 'impronta reale; altezza e coronamento ipotetici' },
    testo: 'Messer Oddo Arrighi dei Fifanti è la parte offesa. Ferito da Buondelmonte al convito di Campi, riunisce i suoi per decidere la pace con il matrimonio e, dopo la promessa rotta, la vendetta. La mattina di Pasqua è lui a dare il colpo finale. Morirà nei primi anni Quaranta del Duecento, ucciso dai Buondelmonti in uno scontro a Campi.',
    fonti: [
      'Faini pp. 14–16, 19–20',
      'Impronta della torre: © OpenStreetMap contributors (ODbL)'
    ]
  },
  {
    id: 'mercato-vecchio',
    nome: 'Il Mercato Vecchio',
    pos: [63, -365], raggio: 32,
    luogo: { livello: 'dedotto', nota: 'il mercato sul luogo del foro romano, dove oggi è piazza della Repubblica [da verificare: prima attestazione del nome]' },
    forma: { livello: 'ipotesi', nota: 'forma, misure e banchi ricostruiti: il quartiere fu demolito nel 1885–1895' },
    testo: 'Il cuore commerciale della città, nel punto dove si incrociavano le strade della Firenze romana. Nei giorni di lavoro, come il 10 febbraio, i banchi stanno a file: i beccai, il pesce, il pane, gli ortolani, e verso Calimala le tavole dei cambiatori; in un angolo un notaio scrive per chi glielo chiede. A Pasqua la piazza è vuota. Le file e i banchi sono un\'ipotesi del modello. Alla fine dell\'Ottocento il quartiere fu demolito per aprire l\'attuale piazza della Repubblica: per ricostruirlo servono il catasto e le fotografie di prima dello sventramento.',
    fonti: [
      'Sventramento del Mercato Vecchio, 1885–1895 [da verificare: date]',
      'Catasto generale toscano, progetto CASTORE della Regione Toscana [da verificare: licenza]',
      'F. Sznura, L\'espansione urbana di Firenze nel Dugento, 1975 [da verificare]',
      'I banchi e le file dei mestieri: ipotesi (strumenti/kit/FONTI.md, § 7)'
    ]
  },
  {
    id: 'cambiatori',
    nome: 'I cambiatori',
    pos: [77, -367], raggio: 12,
    luogo: { livello: 'ipotesi', nota: 'sul lato del Mercato Vecchio verso Calimala: dove stessero nel 1216 non lo sappiamo (lacuna 56)' },
    forma: { livello: 'ipotesi', nota: 'tavola coperta da un panno verde, bilancia, denari, registro: per analogia con le immagini di Due e Trecento' },
    testo: 'In una città dove girano monete di zecche diverse, qualcuno deve cambiarle e pesarle. I cambiatori lavorano seduti dietro una tavola, con la bilancia e il registro: da «banco» viene la parola banchiere. Qui stanno in fila sul lato del mercato verso Calimala, la via dei mercanti di panni, che avevano bisogno di loro ogni giorno. Si vedono solo nei giorni di lavoro.',
    fonti: [
      'Il nome «bancherius» nei registri notarili genovesi del XII secolo: chi cambiava seduto dietro un banco o una tavola (meer.com, «Il bancherius nel basso medioevo») [da verificare su una fonte scientifica]',
      'L\'Arte del Cambio a Firenze: data della prima attestazione [da verificare]'
    ]
  },
  {
    id: 'calimala',
    nome: 'Le botteghe di Calimala',
    pos: [86, -275], raggio: 28,
    luogo: { livello: 'dedotto', nota: 'via Calimala porta il nome dell\'arte dei mercanti di panni' },
    forma: { livello: 'ipotesi', nota: 'banchi davanti alle botteghe, con le pezze colorate e la canna per misurare (lacuna 57)' },
    testo: 'I mercanti di Calimala comprano panni in Francia e nelle Fiandre, li fanno rifinire e tingere a Firenze e li rivendono: è l\'arte più ricca della città, e la via porta il suo nome. Nei giorni di lavoro le pezze stanno sul banco davanti alla bottega, e il mercante le misura con la canna, quattro braccia, circa 2,33 metri. I colori sono un\'ipotesi.',
    fonti: [
      'Arte di Calimala: mercanti e rifinitori di panni stranieri (Wikipedia, «Arte di Calimala») [da verificare: G. Filippi, L\'Arte dei Mercanti di Calimala in Firenze, 1889]',
      'La canna di quattro braccia [da verificare: la misura nel 1216]'
    ]
  },
  {
    // solo nel 1216: è una casa generata, scelta in mondo/casa-bottega.js
    id: 'casa-bottega', epoca: '1216',
    nome: 'La casa con bottega',
    pos: [90.4, -320.5], raggio: 10, davanti: [85.2, -321.2],
    luogo: { livello: 'ipotesi', nota: 'una casa qualunque di via Calimala, generata dal programma: nessuna fonte la ricorda' },
    forma: { livello: 'ipotesi', nota: 'bottega ad arco e porta di casa accanto, tre piani sopra; l\'interno è ricostruito per confronto con case più tarde' },
    testo: 'In questa casa si entra. Passa dalla porta accanto all\'arco: davanti c\'è la bottega, con il banco e le pezze sugli scaffali; dietro il tramezzo il fondaco, dove si tengono le balle di panno e i conti. Dalla scala in fondo si sale nella sala, nella camera e nella cucina sotto il tetto. Come fosse davvero l\'interno di una bottega fiorentina nel 1216 non lo sappiamo: le case di mercanti che si visitano oggi, come Palazzo Davanzati, sono di un secolo dopo.',
    fonti: [
      'Confronto: Palazzo Davanzati, metà del Trecento, con le botteghe a terra e la cucina al terzo piano (visittuscany.com, «Il museo di Palazzo Davanzati a Firenze») [da verificare su fonte scientifica]',
      'Disposizione, misure e arredi: ipotesi del modello (strumenti/monumenti/FONTI.md, § 10, lacuna 100)'
    ]
  },
  {
    id: 'fucina',
    nome: 'La fucina e il maniscalco',
    pos: [81, -164], raggio: 10,
    luogo: { livello: 'ipotesi', nota: 'su via Por Santa Maria, vicino alla porta, dove si ferma chi arriva a cavallo: un\'ipotesi del modello (lacuna 59)' },
    forma: { livello: 'ipotesi', nota: 'tettoia, forgia con la cappa, mantice, incudine, tinozza' },
    testo: 'Il fabbro batte il ferro all\'incudine accanto alla forgia; il garzone tiene pronta la tinozza per temprare. In strada un cavallo aspetta il maniscalco. Dove lavorassero i fabbri nel 1216 non lo sappiamo: qui stanno vicino alla porta perché chi arriva a cavallo ne ha bisogno. Si sentono da lontano, ma solo nei giorni di lavoro.',
    fonti: ['Posto e forma: ipotesi del modello (strumenti/kit/FONTI.md, § 7)']
  },
  {
    id: 'cerchia',
    nome: 'La cerchia del 1172–1175',
    // in piazza dei Giudici, dove finisce il tratto di muro sicuro e comincia la domanda del lato sud
    pos: [246, 58], raggio: 26,
    luogo: { livello: 'dedotto', nota: 'il tracciato si legge nelle vie di oggi: via dei Fossi, del Giglio, de\' Pucci, Verdi, de\' Benci, dei Vagellai e altre (dati/cerchia.js)' },
    forma: { livello: 'ipotesi', nota: 'altezza, spessore e merli del muro non li conosciamo; in Oltrarno la palizzata è disegnata a mano' },
    testo: 'Tra il 1172 e il 1175 il Comune costruì in fretta, in pietre di fiume e materiali di recupero, una cerchia molto più ampia di quella del 1078: per la prima volta comprendeva l\'Oltrarno. Nel 1216 è il muro che chiude Firenze. Le mura non ci sono più, ma molte strade di oggi corrono dove correvano il muro e il fosso: per questo il modello costruisce il muro sull\'asse di quelle vie. Qui, in piazza dei Giudici, c\'era la postierla d\'Altafronte e qui finisce il tratto sicuro. Più a ovest non sappiamo se il muro corresse lungo il fiume o dietro le case di via Lambertesca e di borgo Santi Apostoli: nel secondo caso la torre degli Amidei e Santo Stefano sarebbero rimaste fuori. Il modello non sceglie: premi «Che cosa è certo» e vedrai le due linee possibili, trasparenti. In Oltrarno il muro non c\'era: chiudevano le case, con le pareti verso fuori senza aperture, e una palizzata.',
    fonti: [
      'Wikipedia, «Mura di Firenze», consultata il 7 e il 12 ottobre 2026, che rimanda a Davidsohn, Storia di Firenze (1968), pp. 789–790, a E. Scampoli, Firenze, archeologia di una città (2010), p. 233, e a Bargellini-Guarnieri, Le strade di Firenze [da verificare su quelle opere]',
      'Date di inizio: 1172 o 1173, le fonti divergono [da verificare]',
      'Il lato sud sulla riva destra: lungo via dei Vagellai e dei Saponai, «a ridosso» di via Lambertesca, borgo Santi Apostoli e via del Parione (stessa fonte); PIANO.md, lacuna 33',
      'Il recinto di Santo Spirito è «dopo il 1260»: per questo via Maggio resta fuori (stessa fonte)'
    ]
  },
  {
    id: 'casa-del-notaio',
    nome: 'La casa del notaio (luogo del gioco)',
    pos: [-26.6, -163.2], raggio: 10,
    luogo: { livello: 'ipotesi', nota: 'il notaio è un personaggio del gioco: la sua casa la sceglie il gioco, non le fonti' },
    forma: { livello: 'ipotesi', nota: 'una delle case generate di via delle Terme' },
    testo: 'Qui il gioco mette la casa del notaio che racconta la storia: in via delle Terme, a due passi da Santa Maria sopra Porta, dove si è tenuto il consiglio. È un\'invenzione dichiarata. Il notaio non è esistito, e la sua casa, con la bottega e il banco aperto sulla strada nei giorni di lavoro, è una qualsiasi delle case della via. Le scene che si svolgono qui, la sera del messaggio e il quaderno chiuso, sono inventate anche nel copione.',
    fonti: [
      'Lo scrittoio davanti alla casa, nei giorni di lavoro: ipotesi (strumenti/kit/FONTI.md, § 7)',
      'Il copione del gioco, scene III3b e III3c: «invenzione» (storia/copione.md)',
      'Via delle Terme: tracciato medievale, dal nome delle terme romane [da verificare]'
    ]
  },
  {
    id: 'santa-reparata',
    nome: 'Santa Reparata',
    pos: [192, -547], raggio: 24,
    luogo: { livello: 'documentato', nota: 'la cattedrale di Firenze nel 1216; i resti sono sotto il Duomo, nell\'area archeologica. La facciata stava circa 9,5 m davanti a quella di oggi' },
    forma: { livello: 'dedotto', nota: 'pianta dagli scavi del 1965–1974: tre navate, sette coppie di pilastri, cripta sotto il presbiterio, absidi, portico; ipotesi le altezze, le finestre, la facciata di marmo e il campanile' },
    testo: 'La mattina di Pasqua il notaio del gioco può essere qui, alla messa, quando arriva la notizia dal ponte. Il giorno dopo, l\'11 aprile, l\'obituario della cattedrale registra soltanto: «Obiit Dominus Bondelmonte», è morto messer Buondelmonte. Né come, né per mano di chi. Si entra dal portale grande: tre navate divise da sette coppie di pilastri, il tetto di legno a vista, il presbiterio rialzato sopra la cripta. Il Duomo che vediamo oggi sarà cominciato sopra questa chiesa l\'8 settembre 1296, e Santa Reparata resterà in uso fino al 1375.',
    fonti: [
      'Obituario di Santa Reparata: R. Davidsohn, Forschungen IV, p. 53; Faini n. 38',
      'Area archeologica di Santa Reparata: Opera di Santa Maria del Fiore',
      'Pianta, misure, pilastri, cripta, portico, date 1296 e 1375: Wikipedia, «Santa Reparata (Firenze)», da Morozzi, Toker, Herrmann, Santa Reparata. L\'antica cattedrale fiorentina, 1974'
    ]
  },
  /* --- dal 9 ottobre 2026: un luogo a parte, fuori dalla città (?luogo=campi) --- */
  {
    id: 'campi',
    mondo: 'campi',
    nome: 'Il castello dei Mazzinghi a Campi',
    pos: [-6, -12], raggio: 16,
    luogo: { livello: 'documentato', nota: 'il convito «nella terra di Campi, apresso a Florenzia VJ milgla» (pseudo-Brunetto; Faini p. 13); il castello dei Mazzinghi c\'era dal X secolo' },
    forma: { livello: 'ipotesi', nota: 'il castello fu distrutto nel 1260 e la Rocca Strozzi di oggi è del Trecento: recinto, cassero, sala e arredo sono ricostruiti sul tipo dei castelli del contado' },
    testo: 'Messer Mazzingo Tegrimi dei Mazzinghi è stato fatto cavaliere e ha invitato «tutta la buona gente di Firenze». Le tavole sono assi posate su cavalletti, coperte da tovaglie: alla fine del pasto si tolgono, e la cronaca ne tiene il ricordo, perché la rissa scoppia «quando furono levate le tavole». Un tagliere di legno e una coppa ogni due commensali, coltelli e pane; niente forchette. Come fosse davvero questa sala non lo sappiamo: il castello dei Mazzinghi non c\'è più.',
    fonti: [
      'Pseudo-Brunetto, ed. Schiaffini 1954, pp. 118–119; Faini pp. 13–14',
      'Il castello dei Mazzinghi, distrutto dopo Montaperti (1260); la Rocca Strozzi dal 1366: castellitoscani.com, «Rocca degli Strozzi»; museionline, «Rocca Strozzi» [da verificare]',
      'Tavole su cavalletti, tovaglie, un piatto e una coppa ogni due commensali (Trecento): edatlas, «Vita quotidiana: mobili e suppellettili nelle case del \'300»'
    ]
  }
].concat(schedePorte());

/**
 * Una scheda per ogni porta e postierla della cerchia (dati/cerchia.js),
 * tranne quella d'Altafronte, che sta nella scheda della cerchia. Stanno
 * nell'elenco dei luoghi in un gruppo a parte («porte»).
 */
function schedePorte() {
  const FONTE = 'Wikipedia, «Mura di Firenze», consultata il 12 ottobre 2026, che rimanda a Bargellini-Guarnieri, Le strade di Firenze [da verificare]';
  const VIA = { 'Piazza dei Pitti': 'la strada davanti a palazzo Pitti, all\'ingresso di piazza San Felice', 'Piazza Mentana': 'piazza Mentana', 'Via di San Niccolò': 'via di San Niccolò, all\'incrocio con via del Giardino Serristori', 'Borgo San Frediano': 'il fondo di via di Santo Spirito' };
  const FOSSO = new Set(['porta-san-piero', 'porta-ghibellina', 'porta-san-simone', 'porta-dei-buoi']);
  return PORTE.filter(p => p.pos && p.id !== 'postierla-altafronte').map(p => {
    const dove = VIA[p.via] || p.via.replace(/^Via /, 'via ').replace(/^Borgo /, 'borgo ').replace(/^Corso /, 'corso ').replace(/^Piazza /, 'piazza ');
    const oltrarno = p.lato === 'oltrarno';
    const testo = oltrarno
      ? `In Oltrarno, nel 1216, non c'era un vero muro: lo chiudevano le case, con le pareti verso fuori senza aperture, e una palizzata fatta in fretta. La fonte ricorda qui una porta, dove oggi è ${dove}. La porta di legno che vedi è un'ipotesi, come la palizzata.`
      : p.tipo === 'porta'
        ? `Una delle porte della cerchia del 1172–75, dove oggi è ${dove}. Da qui la strada usciva verso i borghi e la campagna.${FOSSO.has(p.id) ? ' Davanti al muro correva un fossato: si passava su un terrapieno.' : ''} La torre che vedi è un'ipotesi: ha la stessa forma data a Porta Santa Maria.`
        : `Una postierla: un passaggio stretto nel muro, per chi andava a piedi, dove oggi è ${dove}. Il varco ad arco che vedi è un'ipotesi.`;
    return {
      id: p.id, gruppo: 'porte', nome: p.nome, pos: p.pos, raggio: 12, porta: p,
      luogo: { livello: oltrarno ? 'ipotesi' : 'dedotto', nota: oltrarno ? `la fonte nomina la porta e la via; il punto è dove la via incontra la palizzata disegnata a mano` : `la fonte la mette in ${dove}; il punto è dove la via incontra il muro, ricostruito sull'asse delle vie di oggi` },
      forma: { livello: 'ipotesi', nota: oltrarno ? 'porta di legno nella palizzata' : p.tipo === 'porta' ? 'torre di porta, come Porta Santa Maria' : 'varco ad arco nel muro' },
      testo,
      fonti: [FONTE]
    };
  });
}


// i luoghi nuovi del 1300 (dati/trecento-luoghi.js): hanno «epoca»: «1300» e si mostrano solo in quella città
LUOGHI.push(...LUOGHI_1300);

/** I luoghi di un'epoca: quelli senza epoca valgono sempre (nel 1300 con la parte «nel 1300»). */
export const dellEpoca = (l, epoca) => !l.epoca || l.epoca === epoca;
