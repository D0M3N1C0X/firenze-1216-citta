/* =====================================================================
   I COMPITI E I SIGILLI (30 novembre 2026)

   Il gioco per i ragazzi delle superiori (decisioni di Domenico del 26 e
   del 30 novembre 2026): compiti che danno uno scopo al camminare per la
   città, e un sigillo nel quaderno per ognuno, senza punti né voti. Quattro
   specie:
     - luogo:     una caccia. L'indizio dice che cosa cercare; la mappa
                  mostra una zona (non il punto); arrivati, il sigillo.
     - domande:   dopo ogni atto del racconto, tre o quattro domande su che
                  cosa è successo e perché, con la spiegazione anche quando
                  si sbaglia (il sigillo si prende comunque, a fine giro).
     - fonti:     due cronisti raccontano lo stesso fatto in modo diverso:
                  chi dice che cosa, e perché possono non essere d'accordo.
     - confronto: lo stesso luogo nel 1216 e nel 1300: bisogna esserci
                  stati in tutte e due le epoche, poi una domanda su che cosa
                  è cambiato.

   Le notizie vengono solo da ciò che il progetto ha già con la sua fonte:
   storia/copione.md (con le pagine di Faini) e src/dati/trecento-luoghi.js
   (Villani, Compagni, Dante letti su Wikisource). Nessuna citazione nuova.
   Dove una risposta è un'interpretazione, la spiegazione lo dice.

   Le esporta scripts/esporta-racconto.mjs in unity/.../Dati/compiti.json;
   in Unity li legge Compiti.cs.
   ===================================================================== */

/* ------------------------------------------------------ cacce al luogo */
const LUOGHI = [
  { id: 'caccia-amidei', epoca: '1216', luogo: 'amidei',
    titolo: { it: 'La torre degli offesi', en: 'The tower of the offended' },
    indizio: { it: 'La famiglia offesa dal matrimonio mancato aveva le sue case presso Santo Stefano, a due passi dal ponte. Trova la sua torre.',
               en: 'The family offended by the broken marriage had its houses by Santo Stefano, a few steps from the bridge. Find its tower.' },
    sigillo: { it: 'Sigillo della torre', en: 'Seal of the tower' } },
  { id: 'caccia-marte', epoca: '1216', luogo: 'marte',
    titolo: { it: 'La pietra di Marte', en: 'The stone of Mars' },
    indizio: { it: 'Al capo del ponte c\'è una statua antica, consumata. Fu lì, la mattina di Pasqua, che Buondelmonte cadde.',
               en: 'At the head of the bridge stands an old, worn statue. It was there, on Easter morning, that Buondelmonte fell.' },
    sigillo: { it: 'Sigillo di Marte', en: 'Seal of Mars' } },
  { id: 'caccia-sopra-porta', epoca: '1216', luogo: 'santa-maria-sopra-porta',
    titolo: { it: 'Il secondo consiglio', en: 'The second council' },
    indizio: { it: 'Dopo il matrimonio mancato, le famiglie offese si riunirono in una chiesa vicino a una porta della città vecchia. Il suo nome dice dove sta.',
               en: 'After the broken marriage, the offended families met in a church by a gate of the old city. Its name says where it stands.' },
    sigillo: { it: 'Sigillo del consiglio', en: 'Seal of the council' } },
  { id: 'caccia-donati', epoca: '1216', luogo: 'case-donati',
    titolo: { it: 'La casa della proposta', en: 'The house of the proposal' },
    indizio: { it: 'Una donna dei Donati chiamò Buondelmonte in segreto e gli offrì sua figlia. Trova le case della sua famiglia.',
               en: 'A woman of the Donati called Buondelmonte in secret and offered him her daughter. Find her family\'s houses.' },
    sigillo: { it: 'Sigillo dei Donati', en: 'Seal of the Donati' } },
  { id: 'caccia-porta', epoca: '1216', luogo: 'porta-santa-maria',
    titolo: { it: 'La porta del giuramento', en: 'The gate of the oath' },
    indizio: { it: 'Il 10 febbraio la gente delle due parti entrò nel cuore della città da una porta che porta il nome della Madonna.',
               en: 'On 10 February the people of both sides entered the heart of the city through a gate named after the Virgin.' },
    sigillo: { it: 'Sigillo della porta', en: 'Seal of the gate' } },
  { id: 'caccia-reparata', epoca: '1216', luogo: 'santa-reparata',
    titolo: { it: 'Il registro dei morti', en: 'The register of the dead' },
    indizio: { it: 'Nella cattedrale c\'è un registro dove, all\'11 aprile, qualcuno scrisse: «Obiit Dominus Bondelmonte».',
               en: 'In the cathedral there is a register where, under 11 April, someone wrote: «Obiit Dominus Bondelmonte».' },
    sigillo: { it: 'Sigillo del registro', en: 'Seal of the register' } },
  { id: 'caccia-mercato', epoca: '1216', luogo: 'mercato-vecchio',
    titolo: { it: 'Il cuore del commercio', en: 'The heart of trade' },
    indizio: { it: 'Nella città vecchia c\'è una piazza dove si compra e si vende di tutto. Trova il mercato.',
               en: 'In the old city there is a square where everything is bought and sold. Find the market.' },
    sigillo: { it: 'Sigillo del mercato', en: 'Seal of the market' } },
  { id: 'caccia-calendimaggio', epoca: '1300', luogo: 'santa-trinita-1300',
    titolo: { it: 'La sera di Calendimaggio', en: 'The evening of Calendimaggio' },
    indizio: { it: 'La sera del 1° maggio 1300, in una piazza vicino all\'Arno, le brigate dei Cerchi e dei Donati vennero alle mani.',
               en: 'On the evening of 1 May 1300, in a square near the Arno, the bands of the Cerchi and the Donati came to blows.' },
    sigillo: { it: 'Sigillo di Calendimaggio', en: 'Seal of Calendimaggio' } },
  { id: 'caccia-priori', epoca: '1300', luogo: 'priori-cantiere',
    titolo: { it: 'Il palazzo storto', en: 'The crooked palace' },
    indizio: { it: 'I priori non si sentono sicuri: dal 1298 si costruiscono un palazzo tutto loro, e lo mettono di sbieco.',
               en: 'The priors do not feel safe: since 1298 they have been building a palace of their own, and they set it askew.' },
    sigillo: { it: 'Sigillo dei priori', en: 'Seal of the priors' } },
  { id: 'caccia-popolo', epoca: '1300', luogo: 'palazzo-popolo',
    titolo: { it: 'La prima casa del Comune', en: 'The Commune\'s first house' },
    indizio: { it: 'Prima il governo stava in case prese in affitto. Poi il Primo Popolo gli fece un palazzo di pietre squadrate.',
               en: 'At first the government met in rented houses. Then the First People built it a palace of squared stones.' },
    sigillo: { it: 'Sigillo del Popolo', en: 'Seal of the People' } },
  { id: 'caccia-grano', epoca: '1300', luogo: 'loggia-grano',
    titolo: { it: 'Il grano e la Madonna', en: 'The grain and the Madonna' },
    indizio: { it: 'In una loggia si vende il grano; su un pilastro una Madonna dipinta, dicono, fa miracoli dal 1292.',
               en: 'Grain is sold in a loggia; on one pillar a painted Madonna, they say, has worked miracles since 1292.' },
    sigillo: { it: 'Sigillo del grano', en: 'Seal of the grain' } }
].map(c => ({ ...c, tipo: 'luogo' }));

/* ------------------------------------------------------ domande dopo ogni atto */
const D = (it, en, risposte, giusta, spiega) => ({ testo: { it, en }, risposte, giusta, spiega });
const R = (it, en) => ({ it, en });

const DOMANDE = [
  { id: 'domande-I', dopo: 'I3', atto: 'I',
    titolo: { it: 'Atto I · Il convito', en: 'Act I · The banquet' },
    sigillo: { it: 'Sigillo del convito', en: 'Seal of the banquet' },
    domande: [
      D('Che cosa getta Oddo Arrighi in faccia a Uberto degli Infangati?', 'What does Oddo Arrighi throw in Uberto degli Infangati\'s face?',
        [R('Il tagliere', 'The trencher'), R('Una coppa di vino', 'A cup of wine'), R('Un coltello', 'A knife')], 0,
        R('Il tagliere, la tavola di legno su cui si mangiava. Lo racconta lo pseudo-Brunetto (Faini, p. 14).',
          'The trencher, the wooden board people ate from. The pseudo-Brunetto tells it (Faini, p. 14).')),
      D('Chi ferisce Oddo al braccio, quando le tavole sono levate?', 'Who wounds Oddo in the arm, once the tables are cleared?',
        [R('Uberto degli Infangati', 'Uberto degli Infangati'), R('Buondelmonte', 'Buondelmonte'), R('Mosca dei Lamberti', 'Mosca dei Lamberti')], 1,
        R('Buondelmonte, «villanamente», dice lo pseudo-Brunetto (Faini, p. 14). Da questa ferita nasce tutto il resto.',
          'Buondelmonte, «villanamente» (in a base way), says the pseudo-Brunetto (Faini, p. 14). Everything else comes from this wound.')),
      D('Il notaio che guarda la scena è…', 'The notary watching the scene is…',
        [R('un personaggio inventato', 'an invented character'), R('un testimone citato da Villani', 'a witness named by Villani'), R('Sanzanome da giovane', 'Sanzanome as a young man')], 0,
        R('Inventato: è la classe, che guarda dentro la storia. Sanzanome, il suo maestro, invece è esistito davvero.',
          'Invented: it is the class, looking inside the story. Sanzanome, his master, really existed.'))
    ] },
  { id: 'domande-II', dopo: 'II3', atto: 'II',
    titolo: { it: 'Atto II · La pace mancata', en: 'Act II · The failed peace' },
    sigillo: { it: 'Sigillo della pace', en: 'Seal of the peace' },
    domande: [
      D('Come si pensa di fare la pace dopo la ferita?', 'How is peace to be made after the wound?',
        [R('Con un matrimonio: Buondelmonte sposerà una ragazza della famiglia offesa', 'With a marriage: Buondelmonte will marry a girl of the offended family'),
         R('Con una multa pagata al Comune', 'With a fine paid to the Commune'), R('Con l\'esilio di Buondelmonte', 'With Buondelmonte\'s exile')], 0,
        R('Il consiglio decide una pace con un matrimonio: era un modo normale di chiudere le offese fra famiglie (pseudo-Brunetto; Faini, p. 14).',
          'The council decides on a peace through marriage: a normal way to settle offences between families (pseudo-Brunetto; Faini, p. 14).')),
      D('Come si chiama la donna dei Donati che offre la figlia a Buondelmonte?', 'What is the name of the Donati woman who offers her daughter to Buondelmonte?',
        [R('Gualdrada', 'Gualdrada'), R('Aldruda', 'Aldruda'), R('Dipende dalla cronaca: Gualdrada o Aldruda', 'It depends on the chronicle: Gualdrada or Aldruda')], 2,
        R('Le fonti divergono: «Gualdrada moglie di Forese» nello pseudo-Brunetto, «Aldruda moglie di Forteguerra» in Compagni (Faini, pp. 12, 15).',
          'The sources disagree: «Gualdrada wife of Forese» in the pseudo-Brunetto, «Aldruda wife of Forteguerra» in Compagni (Faini, pp. 12, 15).')),
      D('La cronaca dice «giovedì 10 febbraio». Che giorno era, davvero, nel 1216?', 'The chronicle says «Thursday 10 February». What day was it really, in 1216?',
        [R('Giovedì', 'Thursday'), R('Mercoledì', 'Wednesday'), R('Domenica', 'Sunday')], 1,
        R('Mercoledì. Il 1216 era bisestile: dal 10 febbraio alla Pasqua del 10 aprile passano 60 giorni, e il conto sul calendario giuliano porta a un mercoledì. Anche le cronache possono sbagliare un dettaglio.',
          'Wednesday. 1216 was a leap year: from 10 February to Easter on 10 April there are 60 days, and counting on the Julian calendar gives a Wednesday. Chronicles can get a detail wrong too.'))
    ] },
  { id: 'domande-III', dopo: 'III3c', atto: 'III',
    titolo: { it: 'Atto III · La decisione', en: 'Act III · The decision' },
    sigillo: { it: 'Sigillo della decisione', en: 'Seal of the decision' },
    domande: [
      D('Dove si tiene il secondo consiglio delle famiglie offese?', 'Where is the second council of the offended families held?',
        [R('In Santa Maria sopra Porta', 'In Santa Maria sopra Porta'), R('In Santa Reparata', 'In Santa Reparata'), R('Nella casa del notaio', 'In the notary\'s house')], 0,
        R('In Santa Maria sopra Porta (pseudo-Brunetto; Faini, pp. 15–16).', 'In Santa Maria sopra Porta (pseudo-Brunetto; Faini, pp. 15–16).')),
      D('Oltre alla morte, che cosa si propone contro Buondelmonte?', 'Besides death, what is proposed against Buondelmonte?',
        [R('Bastonarlo o ferirlo al volto', 'To beat him or wound his face'), R('Mandarlo in esilio', 'To send him into exile'), R('Fargli pagare una multa', 'To make him pay a fine')], 0,
        R('Le proposte del bastone e della ferita al volto sono nella cronaca (pseudo-Brunetto; Faini, pp. 15–16). Poi prevale la morte.',
          'The proposals of the stick and the wound to the face are in the chronicle (pseudo-Brunetto; Faini, pp. 15–16). Then death prevails.')),
      D('Quale proverbio decide la vendetta?', 'Which proverb decides the vengeance?',
        [R('«Cosa fatta capo ha»', '«Cosa fatta capo ha» (what is done is done)'), R('«Chi la fa l\'aspetti»', '«Chi la fa l\'aspetti» (what goes around comes around)'), R('«Occhio per occhio»', '«An eye for an eye»')], 0,
        R('«Cosa fatta capo ha»: nello pseudo-Brunetto «cosa fatta cappa à». Una cosa fatta ha la sua fine: chi colpisce deve colpire davvero. È il titolo del progetto.',
          '«Cosa fatta capo ha»: in the pseudo-Brunetto «cosa fatta cappa à». A deed done has its end: whoever strikes must strike for real. It is the title of the project.'))
    ] },
  { id: 'domande-IV', dopo: 'IV4', atto: 'IV',
    titolo: { it: 'Atto IV · Pasqua', en: 'Act IV · Easter' },
    sigillo: { it: 'Sigillo di Pasqua', en: 'Seal of Easter' },
    domande: [
      D('Quando è ucciso Buondelmonte?', 'When is Buondelmonte killed?',
        [R('Il giorno del giuramento, il 10 febbraio', 'On the day of the oath, 10 February'), R('La mattina di Pasqua, il 10 aprile 1216', 'On Easter morning, 10 April 1216'), R('A Calendimaggio', 'At Calendimaggio')], 1,
        R('La mattina di Pasqua, il 10 aprile 1216 (Faini, p. 16). Il registro di Santa Reparata lo segna all\'11 aprile.',
          'On Easter morning, 10 April 1216 (Faini, p. 16). The register of Santa Reparata records him under 11 April.')),
      D('Chi colpisce Buondelmonte con una mazza?', 'Who strikes Buondelmonte with a mace?',
        [R('Schiatta degli Uberti', 'Schiatta degli Uberti'), R('Oddo Arrighi', 'Oddo Arrighi'), R('Lambertuccio Amidei', 'Lambertuccio Amidei')], 0,
        R('Schiatta degli Uberti, secondo lo pseudo-Brunetto (Faini, p. 15).', 'Schiatta degli Uberti, according to the pseudo-Brunetto (Faini, p. 15).')),
      D('Dove cade Buondelmonte?', 'Where does Buondelmonte fall?',
        [R('In Mercato Vecchio', 'In the Old Market'), R('Al capo del ponte, presso la statua di Marte', 'At the head of the bridge, by the statue of Mars'), R('Sulla porta di Santa Reparata', 'At the door of Santa Reparata')], 1,
        R('Al capo del ponte, presso la statua di Marte: lo dicono sia lo pseudo-Brunetto sia Villani (Faini, pp. 11, 15).',
          'At the head of the bridge, by the statue of Mars: both the pseudo-Brunetto and Villani say so (Faini, pp. 11, 15).')),
      D('Villani e Compagni datano il fatto al 1215. Perché, probabilmente?', 'Villani and Compagni date the event to 1215. Why, probably?',
        [R('Perché a Firenze l\'anno nuovo cominciava il 25 marzo, e la storia comincia prima', 'Because in Florence the new year began on 25 March, and the story begins before that'),
         R('Perché sbagliarono a contare', 'Because they miscounted'), R('Perché usavano gli anni del podestà', 'Because they counted by the podestà\'s years')], 0,
        R('A Firenze l\'anno cominciava il 25 marzo: il convito e il giuramento cadono prima, e quindi nel 1215 fiorentino. Secondo Faini è probabilmente per questo che i due cronisti scrivono 1215.',
          'In Florence the year began on 25 March: the banquet and the oath fall before it, so in the Florentine 1215. According to Faini this is probably why the two chroniclers write 1215.'))
    ] }
].map(c => ({ ...c, tipo: 'domande' }));

/* ------------------------------------------------------ fonti a confronto */
const FONTI = [
  { id: 'fonti-podesta',
    titolo: { it: 'Il nome del podestà', en: 'The podestà\'s name' },
    a: { chi: 'Villani', dice: { it: 'Il podestà si chiama «Gherardo».', en: 'The podestà is called «Gherardo».' } },
    b: { chi: 'pseudo-Brunetto', dice: { it: 'Il podestà si chiama «Currado».', en: 'The podestà is called «Currado».' } },
    domanda: { it: 'Perché due cronache danno al podestà nomi diversi?', en: 'Why do two chronicles give the podestà different names?' },
    risposte: [R('Perché furono scritte molto dopo, con memorie e testi diversi', 'Because they were written long afterwards, from different memories and texts'),
               R('Perché a Firenze c\'erano due podestà', 'Because Florence had two podestàs'), R('Perché uno dei due cronisti mente apposta', 'Because one of the chroniclers lies on purpose')], giusta: 0,
    spiega: R('Sono cronache scritte molto dopo il 1216: piccole differenze così mostrano che ognuno lavorava con le sue fonti (Faini, pp. 10, 13).',
              'These chronicles were written long after 1216: small differences like this show that each worked from his own sources (Faini, pp. 10, 13).'),
    sigillo: { it: 'Sigillo del podestà', en: 'Seal of the podestà' } },
  { id: 'fonti-donna',
    titolo: { it: 'La donna dei Donati', en: 'The Donati woman' },
    a: { chi: 'pseudo-Brunetto', dice: { it: '«Gualdrada moglie di Forese».', en: '«Gualdrada wife of Forese».' } },
    b: { chi: 'Compagni', dice: { it: '«Aldruda moglie di Forteguerra».', en: '«Aldruda wife of Forteguerra».' } },
    domanda: { it: 'Che cosa cambia fra le due versioni?', en: 'What changes between the two versions?' },
    risposte: [R('Il nome della donna e quello del marito', 'The woman\'s name and her husband\'s'), R('La famiglia: in una è degli Uberti', 'The family: in one she is an Uberti'), R('Niente: è la stessa frase', 'Nothing: it is the same sentence')], giusta: 0,
    spiega: R('Cambiano il nome della donna e del marito, non il suo ruolo nella storia (Faini, pp. 12, 15).', 'The woman\'s and her husband\'s names change, not her role in the story (Faini, pp. 12, 15).'),
    sigillo: { it: 'Sigillo dei due nomi', en: 'Seal of the two names' } },
  { id: 'fonti-vestito',
    titolo: { it: 'Il vestito della Pasqua', en: 'The Easter clothes' },
    a: { chi: 'pseudo-Brunetto', dice: { it: 'Buondelmonte porta una «giubba di sendado», il mantello e una ghirlanda.', en: 'Buondelmonte wears a «giubba di sendado» (a light silk tunic), a cloak and a garland.' } },
    b: { chi: 'Villani', dice: { it: 'Buondelmonte va in «roba tutta bianca», su un «palafreno bianco».', en: 'Buondelmonte rides in «roba tutta bianca» (all in white), on a «palafreno bianco» (white palfrey).' } },
    domanda: { it: 'Chi veste Buondelmonte tutto di bianco, su un cavallo bianco?', en: 'Who dresses Buondelmonte all in white, on a white horse?' },
    risposte: [R('Villani', 'Villani'), R('Lo pseudo-Brunetto', 'The pseudo-Brunetto'), R('Tutti e due', 'Both')], giusta: 0,
    spiega: R('Villani (Faini, pp. 11, 15). Il bianco è un\'immagine forte, come quella di uno sposo o di un innocente: è un\'interpretazione, da discutere in classe.',
              'Villani (Faini, pp. 11, 15). White is a strong image, like that of a bridegroom or an innocent: this is an interpretation, to discuss in class.'),
    sigillo: { it: 'Sigillo del bianco', en: 'Seal of the white' } },
  { id: 'fonti-sdegno',
    titolo: { it: 'Giusto o maledetto?', en: 'Just or cursed?' },
    a: { chi: 'Dante', dice: { it: 'Lo sdegno degli offesi è un «giusto disdegno» (Paradiso XVI).', en: 'The offended family\'s anger is a «giusto disdegno», a just anger (Paradiso XVI).' } },
    b: { chi: 'Villani', dice: { it: 'È un «maladetto isdegno».', en: 'It is a «maladetto isdegno», a cursed anger.' } },
    domanda: { it: 'Dante e Villani giudicano allo stesso modo la rabbia degli offesi?', en: 'Do Dante and Villani judge the offended family\'s anger the same way?' },
    risposte: [R('No: per Dante è giusta, per Villani è maledetta', 'No: for Dante it is just, for Villani it is cursed'), R('Sì: per tutti e due è giusta', 'Yes: both find it just'), R('Sì: per tutti e due è maledetta', 'Yes: both find it cursed')], giusta: 0,
    spiega: R('Lo stesso fatto, due giudizi opposti. Chi scrive una cronaca non racconta soltanto: giudica.', 'The same fact, two opposite judgements. Whoever writes a chronicle does not only tell: he judges.'),
    sigillo: { it: 'Sigillo del giudizio', en: 'Seal of judgement' } },
  { id: 'fonti-proverbio',
    titolo: { it: 'Chi disse il proverbio?', en: 'Who said the proverb?' },
    a: { chi: 'Dante', dice: { it: 'La frase che decise la morte è di Mosca dei Lamberti.', en: 'The phrase that decided the death is Mosca dei Lamberti\'s.' } },
    b: { chi: 'Compagni', dice: { it: 'La dicono gli Uberti, tutti insieme.', en: 'The Uberti say it, all together.' } },
    domanda: { it: 'Che cosa ci dice questa differenza?', en: 'What does this difference tell us?' },
    risposte: [R('Che lo stesso proverbio poteva essere messo in bocca a persone diverse', 'That the same proverb could be put into different people\'s mouths'),
               R('Che i proverbi erano due', 'That there were two proverbs'), R('Che Mosca non esisteva', 'That Mosca did not exist')], giusta: 0,
    spiega: R('È lo stesso proverbio, messo in bocca a chi era più utile al racconto: un uomo solo da condannare, o una famiglia intera.',
              'It is the same proverb, put into the mouth that best served the story: a single man to condemn, or a whole family.'),
    sigillo: { it: 'Sigillo del proverbio', en: 'Seal of the proverb' } }
].map(c => ({ ...c, tipo: 'fonti' }));

/* ------------------------------------------------------ 1216 contro 1300 */
const CONFRONTI = [
  { id: 'confronto-ponti', luogo: 'ponte',
    titolo: { it: 'I ponti sull\'Arno', en: 'The bridges over the Arno' },
    domanda: { it: 'Nel 1216 il Ponte Vecchio era l\'unico ponte. Quanti ponti ci sono nel 1300?', en: 'In 1216 the Ponte Vecchio was the only bridge. How many bridges are there in 1300?' },
    risposte: [R('Uno', 'One'), R('Due', 'Two'), R('Quattro', 'Four')], giusta: 2,
    spiega: R('Quattro: il Ponte Vecchio, il ponte alla Carraia (1218–1220), il ponte Rubaconte (1237) e il ponte Santa Trinita (1252).', 'Four: the Ponte Vecchio, the Carraia bridge (1218–1220), the Rubaconte bridge (1237) and the Santa Trinita bridge (1252).'),
    sigillo: { it: 'Sigillo dei ponti', en: 'Seal of the bridges' } },
  { id: 'confronto-torre', luogo: 'amidei',
    titolo: { it: 'La torre degli Amidei', en: 'The Amidei tower' },
    domanda: { it: 'Che cosa è successo alla torre degli Amidei fra il 1216 e il 1300?', en: 'What happened to the Amidei tower between 1216 and 1300?' },
    risposte: [R('È stata abbassata, come tutte le torri', 'It was lowered, like all towers'), R('È crollata in una piena', 'It collapsed in a flood'), R('È diventata una chiesa', 'It became a church')], giusta: 0,
    spiega: R('Nel 1250 il Primo Popolo fece tagliare tutte le torri a cinquanta braccia, circa 29 metri.', 'In 1250 the First People had all towers cut down to fifty braccia, about 29 metres.'),
    sigillo: { it: 'Sigillo delle torri', en: 'Seal of the towers' } },
  { id: 'confronto-uberti', luogo: 'case-uberti',
    titolo: { it: 'Le case degli Uberti', en: 'The houses of the Uberti' },
    domanda: { it: 'Dove stavano le case degli Uberti, nel 1300 che cosa c\'è?', en: 'Where the Uberti houses stood, what is there in 1300?' },
    risposte: [R('Un vuoto di macerie, un «guasto»', 'An empty ruin, a «guasto»'), R('Le stesse case, più alte', 'The same houses, taller'), R('Il mercato del grano', 'The grain market')], giusta: 0,
    spiega: R('Nel 1258 il popolo assalì le case degli Uberti, che furono cacciati; le case furono abbattute e lasciate in rovina, perché non si ricostruissero mai.', 'In 1258 the people attacked the Uberti houses and the family was driven out; the houses were torn down and left in ruins, so that they would never be rebuilt.'),
    sigillo: { it: 'Sigillo del guasto', en: 'Seal of the ruin' } },
  { id: 'confronto-strade', luogo: 'strade',
    titolo: { it: 'Le strade', en: 'The streets' },
    domanda: { it: 'Nel 1216 le strade sono di terra battuta. E nel 1300?', en: 'In 1216 the streets are beaten earth. And in 1300?' },
    risposte: [R('Lastricate', 'Paved'), R('Ancora di terra', 'Still earth'), R('Coperte di ghiaia', 'Covered with gravel')], giusta: 0,
    spiega: R('Nel 1237 il podestà Rubaconte da Mandello le fece lastricare tutte.', 'In 1237 the podestà Rubaconte da Mandello had them all paved.'),
    sigillo: { it: 'Sigillo delle lastre', en: 'Seal of the paving' } },
  { id: 'confronto-mura', luogo: 'cerchia',
    titolo: { it: 'Le mura', en: 'The walls' },
    domanda: { it: 'Nel 1300 la città è cresciuta oltre la cerchia del 1172–75. Che cosa sta facendo il Comune?', en: 'By 1300 the city has grown beyond the 1172–75 walls. What is the Commune doing?' },
    risposte: [R('Ha cominciato una cerchia nuova, molto più grande, e l\'ha lasciata a metà', 'It has begun a new, much larger circuit, and left it half done'), R('Ha abbattuto tutte le mura', 'It has torn down all the walls'), R('Niente: le mura bastano', 'Nothing: the walls are enough')], giusta: 0,
    spiega: R('Nel 1284 il Comune comincia le porte di una cerchia nuova; le mura nuove saranno finite solo nel 1333.', 'In 1284 the Commune begins the gates of a new circuit; the new walls will only be finished in 1333.'),
    sigillo: { it: 'Sigillo delle mura', en: 'Seal of the walls' } },
  { id: 'confronto-cattedrale', luogo: 'santa-reparata',
    titolo: { it: 'La cattedrale', en: 'The cathedral' },
    domanda: { it: 'Che cosa succede intorno a Santa Reparata nel 1300?', en: 'What is happening around Santa Reparata in 1300?' },
    risposte: [R('È cominciato il cantiere di una cattedrale nuova, più grande', 'The building site of a new, larger cathedral has begun'), R('È stata abbattuta', 'It has been demolished'), R('È diventata il palazzo dei priori', 'It has become the priors\' palace')], giusta: 0,
    spiega: R('Nel 1300 la cattedrale vecchia è ancora in piedi, ma intorno è cominciato il cantiere di quella nuova, tutta di marmi (sull\'anno dell\'inizio le fonti divergono).', 'In 1300 the old cathedral still stands, but the building site of the new one, all marble, has begun around it (the sources disagree on the starting year).'),
    sigillo: { it: 'Sigillo del cantiere', en: 'Seal of the building site' } }
].map(c => ({ ...c, tipo: 'confronto' }));

export const COMPITI = [...LUOGHI, ...DOMANDE, ...FONTI, ...CONFRONTI];
