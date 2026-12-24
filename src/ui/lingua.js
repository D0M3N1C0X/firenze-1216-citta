import { DOMANDE_EN, GIORNATE_EN, LUOGHI_EN, OGGI_EN, OGGI_PORTA_EN, TAPPE_EN, portaEN } from '../dati/inglese.js';
import { oggiDi } from '../dati/oggi-luoghi.js';

/* =====================================================================
   LA LINGUA DELLA PAGINA: italiano o inglese (28 ottobre 2026)

   L'italiano resta la lingua di riferimento: i testi italiani stanno nei
   file dei dati, le traduzioni in dati/inglese.js. La lingua si sceglie
   nelle Impostazioni o con ?lang=en; il dispositivo la ricorda. Al primo
   arrivo vale quella del browser: italiano per chi lo usa in italiano,
   inglese per tutti gli altri. Si cambia senza ricaricare la città.
   Il racconto (le scene del copione del gioco) per ora è solo in italiano.
   ===================================================================== */

const PAROLE = {
  'avvio.sopra': ['Cosa fatta capo ha · la città', 'Cosa fatta capo ha · the city'],
  'avvio.titolo': ['Firenze, la mattina di Pasqua del 1216', 'Florence on Easter morning 1216'],
  'giorno.febbraio': ['10 febbraio', '10 February'],
  'giorno.pasqua': ['Pasqua', 'Easter'],
  'giorno.maggio': ['1° maggio', '1 May'],
  'avvio1300.titolo': ['Firenze, la sera di Calendimaggio del 1300', 'Florence on the evening of Calendimaggio, 1300'],
  'avvio1300.intro': ['La città dei cronisti: quella in cui vivono Dante, Dino Compagni e Giovanni Villani, quando il delitto del 1216 è già diventato un racconto. Le case arrivano fino alle mura nuove, che si stanno costruendo.', 'The chroniclers\' city: the one where Dante, Dino Compagni and Giovanni Villani live, when the murder of 1216 has already become a story. The houses reach the new walls, which are being built.'],
  'avvio1300.nonE.lista': ['<li><b>Non è una ricostruzione validata.</b> È un prototipo, e un medievista non l\'ha ancora visto.</li><li><b>Le case sono generate.</b> Le torri sono mozzate a cinquanta braccia, come dice Villani; il resto è un\'ipotesi.</li><li><b>Fuori dalla cerchia vecchia</b> ci sono solo le strade che una fonte mette prima del 1300, e alcune vicino alle chiese di allora, segnate come ipotesi.</li><li><b>Il ballo e la zuffa di Santa Trinita non ci sono ancora.</b></li>', '<li><b>It is not a validated reconstruction.</b> It is a prototype, and no medievalist has seen it yet.</li><li><b>The houses are generated.</b> The towers are cut down to fifty braccia, as Villani says; the rest is a hypothesis.</li><li><b>Outside the old walls</b> there are only the streets that a source places before 1300, and some near the churches of the time, marked as hypotheses.</li><li><b>The dance and the brawl in Santa Trinita are not there yet.</b></li>'],
  'campi.titolo': ['Campi, il convito di gennaio 1216', 'Campi, the January 1216 banquet'],
  'campi.data': ['Gennaio 1216 · il castello dei Mazzinghi, sei miglia a nord-ovest di Firenze', 'January 1216 · the Mazzinghi castle, six miles north-west of Florence'],
  'campi.intro': ['Il convito in cui comincia la storia: un castello da percorrere a piedi, costruito a partire dalle fonti. Dove le fonti si fermano, il modello lo dice: l\'interruttore <b>Che cosa è certo</b> colora ogni cosa secondo quanto ne sappiamo.', 'The banquet where the story begins: a castle to walk through, built from the sources. Where the sources stop, the model says so: the <b>What is certain</b> switch colours everything by how much we know.'],
  'campi.nonE.lista': ['<li><b>Non è una ricostruzione validata.</b> È un prototipo, e un medievista non l\'ha ancora visto.</li><li><b>Il castello non c\'è più.</b> Recinto, sala e arredo sono ricostruiti sul tipo dei castelli del contado: sono un\'ipotesi.</li><li><b>Gli invitati non hanno un volto.</b> Chi sia ciascuno non lo diciamo: lo racconta il gioco, con le fonti.</li>', '<li><b>It is not a validated reconstruction.</b> It is a prototype, and no medievalist has seen it yet.</li><li><b>The castle is gone.</b> Walls, hall and furnishings are rebuilt on the type of the castles of the countryside: they are a hypothesis.</li><li><b>The guests have no faces.</b> We do not say who each one is: the game tells it, with the sources.</li>'],
  'errore.webgl': ['<b>Questo browser non riesce a disegnare la città in 3D.</b><br>Prova con Safari, Chrome o Firefox aggiornati, o su un altro computer.', '<b>This browser cannot draw the city in 3D.</b><br>Try an up-to-date Safari, Chrome or Firefox, or another computer.'],
  'avvio.intro': ['Una città da percorrere a piedi, ricostruita a partire dalle fonti. Dove le fonti non dicono niente, la città lo dice.', 'A city to walk through, rebuilt from the sources. Where the sources say nothing, the city tells you so.'],
  'avvio.visita': ['Visita guidata<small>dieci tappe, pochi minuti</small>', 'Guided visit<small>ten stops, a few minutes</small>'],
  'avvio.esplora': ['Esplora da solo<small>vai dove vuoi</small>', 'Explore on your own<small>go wherever you like</small>'],
  'avvio.come': ['Per camminare, tocca la strada dove vuoi andare. Per guardarti intorno, trascina.', 'To walk, tap the street where you want to go. To look around, drag.'],
  'avvio.nonE': ['Che cosa non è', 'What it is not'],
  'avvio.nonE.lista': ['<li><b>Non è una ricostruzione validata.</b> È un prototipo, e un medievista non l\'ha ancora visto.</li><li><b>Le case sono generate.</b> Solo le chiese e le torri con un nome hanno la pianta di un edificio vero.</li><li><b>Il delitto non c\'è.</b> Il modello mostra il luogo, non l\'uccisione.</li>',
    '<li><b>It is not a validated reconstruction.</b> It is a prototype, and no medievalist has seen it yet.</li><li><b>The houses are generated.</b> Only the churches and the named towers have the plan of a real building.</li><li><b>The murder is not shown.</b> The model shows the place, not the killing.</li>'],
  'avvio.crediti': ['Dati cartografici © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> (ODbL) · texture Poly Haven (CC0) · persone MakeHuman (CC0) con i movimenti del <a href="http://mocap.cs.cmu.edu" target="_blank" rel="noopener">CMU Motion Capture Database</a> · Firenze oggi: edifici della <a href="https://www502.regione.toscana.it/geoscopio/cartoteca.html" target="_blank" rel="noopener">Regione Toscana</a> (CC BY)',
    'Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> (ODbL) · textures Poly Haven (CC0) · people MakeHuman (CC0) with movements from the <a href="http://mocap.cs.cmu.edu" target="_blank" rel="noopener">CMU Motion Capture Database</a> · Florence today: buildings from the <a href="https://www502.regione.toscana.it/geoscopio/cartoteca.html" target="_blank" rel="noopener">Tuscany Region</a> (CC BY)'],
  'carico.titolo': ['Preparo la città: {pc}%{quanto}', 'Preparing the city: {pc}%{quanto}'],
  'carico.ancora': [' · ancora circa {n} secondi', ' · about {n} seconds left'],
  'carico.quasi': [' · quasi pronta', ' · almost ready'],
  'carico.pronta': ['La città è pronta.', 'The city is ready.'],
  'carico.inizio': ['Preparo la città…', 'Preparing the city…'],
  'carico.entro': ['entro appena la città è pronta…', 'going in as soon as the city is ready…'],
  'errore.titolo': ['Non sono riuscito a preparare la città.', 'I could not prepare the city.'],
  'errore.testo': ['Ricarica la pagina; se succede ancora, prova con un altro browser. (Dettaglio tecnico: {e})', 'Reload the page; if it happens again, try another browser. (Technical detail: {e})'],
  'errore.riprova': ['Riprova', 'Try again'],
  'barra.ora': ['Ora', 'Time'],
  'barra.certezza': ['Che cosa è certo', 'What is certain'],
  'barra.certezza.t': ['Colora la città secondo quanto ne sappiamo (tasto C)', 'Colour the city by how much we know (key C)'],
  'barra.volo': ['Dall\'alto', 'From above'],
  'barra.volo.t': ['Guarda la città dall\'alto (tasto F)', 'Look at the city from above (key F)'],
  'barra.oggi': ['Oggi', 'Today'],
  'zuffa.presto': ['Fra poco, in piazza Santa Trinita, le brigate dei Cerchi e dei Donati arrivano al ballo delle donne. Per vederla: «Vai a…», Piazza Santa Trinita.', 'Soon, in piazza Santa Trinita, the bands of the Cerchi and the Donati will reach the women\'s dance. To watch: «Go to…», Piazza Santa Trinita.'],
  'zuffa.inizia': ['La sera, verso il tramonto: in piazza Santa Trinita arrivano le brigate a cavallo (Villani IX, 39).', 'Evening, towards sunset: the bands on horseback ride into piazza Santa Trinita (Villani IX, 39).'],
  'zuffa.naso': ['«e a Ricoverino di messer Ricovero de\' Cerchi per disaventura fu tagliato il naso dal volto» (Villani IX, 39).', '«and Ricoverino, son of messer Ricovero de\' Cerchi, by misfortune had his nose cut from his face» (Villani IX, 39).'],
  'zuffa.dopo': ['«e per la detta zuffa la sera tutta la città fu per gelosia sotto l\'arme». Per Compagni fu un agguato preparato a cena: la scheda della piazza racconta le due versioni.', '«and because of the brawl the whole city spent the evening under arms, in suspicion». For Compagni it was an ambush planned at supper: the square\'s card tells both versions.'],
  'tempo.gruppo': ['Epoca', 'Period'],
  'tempo.t': ['La stessa città in tre momenti: il 1216, il 1300 dei cronisti, oggi (tasto O per oggi)', 'The same city at three moments: 1216, the chroniclers\' 1300, today (key O for today)'],
  'tempo.oggi': ['Oggi', 'Today'],
  'tempo.ricostruisco': ['Ricostruisco la città del {e} nello stesso punto: ci vuole un po\'…', 'Rebuilding the city of {e} at the same spot: this takes a while…'],
  'tempo.racconto': ['Il racconto e la visita sono nel 1216: torno al 1216…', 'The story and the visit are set in 1216: going back to 1216…'],
  'barra.oggi.t': ['Guarda come è oggi questo stesso punto (tasto O)', 'See this same spot as it is today (key O)'],
  'barra.racconto': ['Racconto', 'Story'],
  'barra.racconto.t': ['Le scene del gioco, nei loro luoghi (tasto R)', 'The scenes of the game, in their places (key R)'],
  'barra.luoghi': ['Vai a…', 'Go to…'],
  'barra.luoghi.a': ['Vai a un luogo', 'Go to a place'],
  'barra.luoghi.t': ['Vai in un luogo e leggi la sua scheda', 'Go to a place and read its card'],
  'barra.aiuto': ['Aiuto', 'Help'],
  'barra.aiuto.t': ['Come si usa', 'How to use it'],
  'barra.impostazioni': ['Impostazioni', 'Settings'],
  'barra.impostazioni.t': ['Giornata, immagini, testo grande, movimento ridotto, lingua', 'Day, images, larger text, reduced motion, language'],
  'barra.ora.t': ['L\'ora del giorno', 'The time of day'],
  'ora.solare': ['{h} ora solare · {c}', '{h} solar time · {c}'],
  'legenda.titolo': ['Che cosa è certo', 'What is certain'],
  'livello.documentato': ['Documentato', 'Documented'],
  'livello.dedotto': ['Dedotto', 'Deduced'],
  'livello.ipotesi': ['Ipotesi', 'Hypothesis'],
  'legenda.documentato': ['lo dicono le fonti, o c\'è ancora oggi', 'the sources say so, or it still stands'],
  'legenda.dedotto': ['ricavato da indizi: resti senza data, piante più tarde, confronti', 'worked out from clues: undated remains, later maps, comparisons'],
  'legenda.ipotesi': ['ricostruito per somiglianza, senza una prova diretta', 'rebuilt by comparison, without direct proof'],
  'scheda.luogo': ['Luogo', 'Place'],
  'scheda.forma': ['Forma', 'Shape'],
  'scheda.fonti': ['Fonti', 'Sources'],
  'scheda.fonti.it': ['Fonti (in italiano)', 'Sources (in Italian)'],
  'scheda.leggi': ['Leggi la scheda', 'Read the card'],
  'scheda.leggiFonti': ['Leggi la scheda, con le fonti', 'Read the card, with its sources'],
  'scheda.chiudi': ['Chiudi la scheda', 'Close the card'],
  'ascolta': ['Ascolta', 'Listen'],
  'ascolta.domanda': ['Ascolta la domanda', 'Listen to the question'],
  'elenco.titolo': ['Vai a…', 'Go to…'],
  'elenco.visita': ['Ricomincia la visita guidata', 'Start the guided visit again'],
  'elenco.porte': ['Le porte della cerchia ({n})', 'The gates of the walls ({n})'],
  'elenco.chiudi': ['Chiudi l\'elenco', 'Close the list'],
  'aiuto.titolo': ['Come si usa', 'How to use it'],
  'aiuto.lista': ['<li><b>Camminare</b>Tocca o clicca la strada dove vuoi andare: ci vai a piedi, girando gli angoli da solo.</li><li><b>Guardarti intorno</b>Trascina con il dito o con il mouse.</li><li><b>Con due dita</b>Allargale per avvicinarti, stringile per tornare indietro, ruotale per girarti; dall\'alto, trascinale in su per salire.</li><li><b>Andare in un luogo</b>«Vai a…» apre l\'elenco dei luoghi; la mappa nell\'angolo apre la pianta. Ogni luogo ha una scheda con le fonti.</li><li><b>Parlare con gli artigiani</b>Nei giorni di lavoro, avvicinati a chi lavora e premi «Parla» (o il tasto P). Li trovi in «Vai a…», sotto «Botteghe e mestieri».</li><li><b>Vedere dall\'alto</b>Premi «Dall\'alto», poi tocca un punto della città per volarci sopra.</li><li><b>Sapere che cosa è certo</b>«Che cosa è certo» colora ogni edificio secondo quanto ne sappiamo.</li><li><b>La linea del tempo</b>«1216», «1300» e «Oggi» mostrano lo stesso punto in tre momenti: la città del delitto, quella dei cronisti che lo raccontano, e com\'è adesso. Per passare fra il 1216 e il 1300 la città si ricostruisce, e ci vuole un po\'.</li><li><b>Il racconto</b>«Racconto» mostra le scene del gioco, ciascuna nel suo luogo.</li><li><b>Con la tastiera</b>Frecce o W A S D per camminare, Maiuscolo per andare più svelti.</li>',
    '<li><b>Walking</b>Tap or click the street where you want to go: you walk there, turning the corners by yourself.</li><li><b>Looking around</b>Drag with your finger or the mouse.</li><li><b>With two fingers</b>Spread them to move closer, pinch to step back, twist them to turn; from above, drag them up to rise.</li><li><b>Going to a place</b>«Go to…» opens the list of places; the map in the corner opens the plan. Every place has a card with its sources.</li><li><b>Talking to craftspeople</b>On working days, walk up to someone at work and press «Talk» (or the P key). You will find them in «Go to…», under «Workshops and trades».</li><li><b>Seeing from above</b>Press «From above», then tap a point of the city to fly over it.</li><li><b>Knowing what is certain</b>«What is certain» colours every building by how much we know about it.</li><li><b>The timeline</b>«1216», «1300» and «Today» show the same spot at three moments: the city of the murder, the city of the chroniclers who told it, and the city as it is now. Moving between 1216 and 1300 rebuilds the city, which takes a while.</li><li><b>The story</b>«Story» shows the scenes of the game, each in its place (in Italian).</li><li><b>With the keyboard</b>Arrows or W A S D to walk, Shift to go faster.</li>'],
  'aiuto.visita': ['Fai la visita guidata', 'Take the guided visit'],
  'aiuto.chiudi': ['Chiudi l\'aiuto', 'Close help'],
  'imp.titolo': ['Impostazioni', 'Settings'],
  'imp.giornata': ['Giornata', 'Day'],
  'imp.immagini': ['Immagini', 'Images'],
  'imp.belle': ['Più belle', 'Finer'],
  'imp.leggere': ['Più leggere', 'Lighter'],
  'imp.testo': ['Testo più grande', 'Larger text'],
  'imp.movimento': ['Movimento ridotto<small>il passo non ondeggia, niente dissolvenze</small>', 'Reduced motion<small>no swaying step, no fades</small>'],
  'imp.voce': ['Leggi ad alta voce le tappe<small>con la voce del dispositivo</small>', 'Read the stops aloud<small>with the device\'s voice</small>'],
  'imp.mappa': ['Mappa nell\'angolo', 'Map in the corner'],
  'imp.scorre': ['L\'ora va avanti da sola<small>il 10 febbraio: un minuto vero, mezz\'ora in città</small>', 'Time moves on by itself<small>on 10 February: one real minute, half an hour in the city</small>'],
  'avviso.nuovoGiorno': ['È notte. La giornata ricomincia dall\'alba.', 'Night has fallen. The day starts again from dawn.'],
  'imp.pioggia': ['Pioggia<small>scelta d\'atmosfera: il tempo di quel giorno non lo sappiamo</small>', 'Rain<small>an atmospheric choice: we do not know the weather that day</small>'],
  'imp.lingua': ['Lingua', 'Language'],
  'imp.chiudi': ['Chiudi le impostazioni', 'Close settings'],
  'nota.campi': ['A Campi c\'è un giorno solo: il convito di gennaio.', 'At Campi there is only one day: the January banquet.'],
  'nota.maggio': ['Il 1° maggio 1300 era domenica, la festa di Calendimaggio: la sera le brigate di giovani e i balli delle donne. È la sera in cui, per Villani, comincia la discordia fra Bianchi e Neri, in piazza Santa Trinita; Compagni la racconta in un altro modo.', 'On 1 May 1300, a Sunday, Florence celebrated Calendimaggio: in the evening, bands of young men and women dancing. According to Villani, it is the evening when the feud between Whites and Blacks begins, in piazza Santa Trinita; Compagni tells it differently.'],
  'nota.pasqua': ['La mattina del delitto: botteghe chiuse, campane a festa.', 'The morning of the murder: shops closed, bells ringing for the feast.'],
  'nota.febbraio': ['Il giorno della promessa rotta: botteghe aperte, mercato.', 'The day of the broken promise: shops open, market.'],
  'avviso.inizio': ['Tocca la strada dove vuoi andare. Trascina per guardarti intorno.', 'Tap the street where you want to go. Drag to look around.'],
  'avviso.volo': ['Tocca un punto della città per volarci sopra. Per tornare a piedi, premi di nuovo «Dall\'alto».', 'Tap a point of the city to fly over it. To walk again, press «From above» once more.'],
  'avviso.dopoVisita': ['Ora esplora da solo: tocca la strada dove vuoi andare, trascina per guardarti intorno.', 'Now explore on your own: tap the street where you want to go, drag to look around.'],
  'avviso.interrotta': ['L\'ultima volta la pagina si è chiusa da sola: ho aperto la città con le immagini più leggere.', 'Last time the page closed by itself: I opened the city with lighter images.'],
  'avviso.ricarico': ['Riapro la città con le immagini più belle…', 'Reopening the city with the best images…'],
  'imp.soloLeggere': ['Sui telefoni la città si apre sempre con le immagini più leggere.', 'On phones the city always opens with lighter images.'],
  'avviso.lento': ['Questo computer fa fatica: ho alleggerito le immagini. Puoi cambiarlo in Impostazioni.', 'This computer is struggling: I made the images lighter. You can change it in Settings.'],
  'avviso.cielo': ['Lì non c\'è una strada: tocca un punto della strada, o la facciata di una casa per andarci davanti.', 'There is no street there: tap a point of the street, or a house front to walk up to it.'],
  'avviso.lontano': ['È lontano: per arrivarci prima usa «Vai a…» o «Dall\'alto».', 'It is far away: to get there sooner use «Go to…» or «From above».'],
  'avviso.muro': ['Da qui a piedi non ci si arriva: forse è dietro un muro o dall\'altra parte del fiume.', 'You cannot walk there from here: it may be behind a wall or across the river.'],
  'salire.su.camera': ['Sali nella camera', 'Climb to the bedchamber'],
  'salire.su.sala': ['Sali nella sala', 'Climb to the hall'],
  'salire.su.cucina': ['Sali fino alla cucina, in cima', 'Climb to the kitchen, at the top'],
  'salire.su.terrazza': ['Sali sulla terrazza', 'Climb to the terrace'],
  'salire.giu.cucina': ['Scendi in cucina', 'Go down to the kitchen'],
  'salire.giu.sala': ['Scendi fino alla sala', 'Go down to the hall'],
  'salire.giu.camera': ['Scendi nella camera', 'Go down to the bedchamber'],
  'salire.su.bottega-sala': ['Sali nella sala', 'Climb to the hall'],
  'salire.su.bottega-camera': ['Sali nella camera', 'Climb to the bedchamber'],
  'salire.su.bottega-cucina': ['Sali in cucina, sotto il tetto', 'Climb to the kitchen, under the roof'],
  'salire.giu.bottega-camera': ['Scendi nella camera', 'Go down to the bedchamber'],
  'salire.giu.bottega-sala': ['Scendi nella sala', 'Go down to the hall'],
  'salire.giu.terra': ['Scendi al piano terra', 'Go down to the ground floor'],
  'salire.passaggio': ['Hai passato altri solai, rimasti al buio: non sappiamo che cosa ci fosse.', 'You have passed more floors, left dark: we do not know what was there.'],
  'dialogo.titolo': ['Parla con un artigiano', 'Talk to a craftsperson'],
  'dialogo.parla': ['Parla: {chi}', 'Talk: {chi}'],
  'dialogo.chiudi': ['Saluta e vai', 'Say goodbye'],
  'dialogo.inventato': ['La persona è inventata; quello che racconta ha il livello di certezza e la fonte scritti sotto ogni risposta.', 'The person is invented; what they tell you carries its level of certainty and its source under each answer. Sources are in Italian.'],
  'avviso.botteghe': ['Le botteghe sono aperte nei giorni di lavoro: siamo a mercoledì 10 febbraio 1216.', 'The workshops are open on working days: it is now Wednesday 10 February 1216.'],
  'elenco.botteghe': ['Botteghe e mestieri ({n})', 'Workshops and trades ({n})'],
  'percorso.classe': ['Per la classe', 'For the class'],
  'percorso.titolo': ['Percorso tra le botteghe', 'The workshop trail'],
  'percorso.entra': ['Entra nel percorso<small>le botteghe di Firenze, 10 febbraio 1216</small>', 'Enter the trail<small>the workshops of Florence, 10 February 1216</small>'],
  'percorso.apri': ['In classe: percorso tra le botteghe', 'In class: the workshop trail'],
  'percorso.intro': ['Dall\'Arno al Mercato Vecchio, in un giorno di lavoro del 1216. A ogni tappa si guarda, si parla con chi lavora e si risponde.', 'From the Arno to the Mercato Vecchio, on a working day in 1216. At every stop you look, talk to the person at work, and answer.'],
  'percorso.durata': ['Durata', 'Length'],
  'percorso.breve': ['20 minuti', '20 minutes'],
  'percorso.completo': ['50 minuti', '50 minutes'],
  'percorso.modo': ['Schermo', 'Screen'],
  'percorso.lavagna': ['Lavagna', 'Whiteboard'],
  'percorso.studente': ['Studente', 'Student'],
  'percorso.nota.lavagna': ['{n} tappe. Per il docente: le tracce con le fonti si aprono a richiesta.', '{n} stops. For the teacher: answer guides and sources open on request.'],
  'percorso.nota.studente': ['{n} tappe, senza le tracce: le risposte si scrivono sulla scheda.', '{n} stops, without answer guides: answers go on the sheet.'],
  'percorso.comincia': ['Comincia', 'Start'],
  'percorso.materiali': ['Da stampare e da mandare', 'To print and to send'],
  'percorso.schedaStudenti': ['Scheda degli studenti', 'Student sheet'],
  'percorso.schedaDocente': ['Scheda del docente', 'Teacher\'s sheet'],
  'percorso.link': ['Copia il link per gli studenti', 'Copy the link for students'],
  'percorso.copiato': ['Link copiato: apre il percorso senza le tracce.', 'Link copied: it opens the trail without the answer guides.'],
  'percorso.bloccata': ['Il browser ha bloccato la scheda: consenti le finestre per questa pagina e riprova.', 'The browser blocked the sheet: allow pop-ups for this page and try again.'],
  'percorso.apertura': ['Per cominciare', 'To begin'],
  'percorso.chiusura': ['Per finire', 'To finish'],
  'percorso.tappa': ['Tappa {i} di {n}', 'Stop {i} of {n}'],
  'percorso.minuti': ['circa {m} minuti', 'about {m} minutes'],
  'percorso.guarda': ['Guarda', 'Look'],
  'percorso.parla': ['Parla con', 'Talk to'],
  'percorso.chiedi': ['Chiedi:', 'Ask:'],
  'percorso.rispondi': ['Rispondi', 'Answer'],
  'percorso.discutete': ['Discutete', 'Discuss'],
  'percorso.scrivi': ['Scrivi le risposte sulla scheda.', 'Write your answers on the sheet.'],
  'percorso.mostra': ['Mostra la traccia', 'Show the answer guide'],
  'percorso.nascondi': ['Nascondi la traccia', 'Hide the answer guide'],
  'percorso.livelli': ['Mostra quanto è sicuro', 'Show how certain it is'],
  'percorso.nascondiLivelli': ['Nascondi', 'Hide'],
  'percorso.fine': ['Fine: esplorate da soli', 'Finish: explore freely'],
  'percorso.esci': ['Esci dal percorso', 'Leave the trail'],
  'vicino.leggi': ['Leggi la scheda', 'Read the card'],
  'vicino.annuncio': ['Vicino a: {nome}', 'Near: {nome}'],
  'visita.sopra': ['Visita guidata · tappa {i} di {n}', 'Guided visit · stop {i} of {n}'],
  'visita.esci': ['Esci dalla visita', 'Leave the visit'],
  'visita.indietro': ['◀ Indietro', '◀ Back'],
  'visita.avanti': ['Avanti ▶', 'Next ▶'],
  'visita.fine': ['Esplora da solo ▶', 'Explore on your own ▶'],
  'visita.domande': ['Quattro domande per la classe', 'Four questions for the class'],
  'domande.sopra': ['Domande per la classe · {k} di {n}', 'Questions for the class · {k} of {n}'],
  'domande.titolo': ['Domande per la classe', 'Questions for the class'],
  'domande.risposte': ['Le risposte', 'The answers'],
  'domande.giusto': ['Giusto.', 'Right.'],
  'domande.no': ['Non proprio.', 'Not quite.'],
  'domande.prossima': ['Prossima domanda ▶', 'Next question ▶'],
  'domande.risultato': ['Vedi il risultato ▶', 'See the result ▶'],
  'domande.fine': ['{g} risposte giuste su {n}', '{g} right answers out of {n}'],
  'domande.finetesto': ['Ogni risposta ha la sua scheda, con le fonti: si trovano tutte in «Vai a…».', 'Every answer has its card, with sources: you will find them all in «Go to…».'],
  'domande.ricomincia': ['Ricomincia la visita', 'Start the visit again'],
  'mappa.apri': ['Apri la pianta della città', 'Open the plan of the city'],
  'mappa.titolo': ['La pianta della città', 'The plan of the city'],
  'mappa.nota': ['La freccia rossa sei tu. Tocca un luogo per andarci.', 'The red arrow is you. Tap a place to go there.'],
  'mappa.qui': ['Tu sei qui', 'You are here'],
  'oggi.costruisco': ['Costruisco la Firenze di oggi: novemila edifici, qualche secondo…', 'Building today\'s Florence: nine thousand buildings, a few seconds…'],
  'oggi.pronta': ['Firenze oggi, nello stesso punto. Forma e altezza di ogni edificio sono misurate (Regione Toscana, 2011); finestre e tetti sono disegnati. Tocca «{e}» per tornare indietro.', 'Florence today, at the same spot. The shape and height of every building are measured (Tuscany Region, 2011); windows and roofs are drawn. Tap «{e}» to go back.'],
  'oggi.torna': ['Di nuovo nel {e}.', 'Back in {e}.'],
  'oggi.quando': ['Firenze oggi', 'Florence today'],
  'oggi.ora': ['ore {h}', '{h}'],
  'oggi.legenda': ['Che cosa resta del 1216', 'What is left of 1216'],
  'oggi.resta.si': ['C\'è ancora', 'Still there'],
  'oggi.resta.parte': ['In parte', 'In part'],
  'oggi.resta.no': ['Non c\'è più', 'Gone'],
  'oggi.resta.incerto': ['Da verificare', 'To be checked'],
  'oggi.resta.inventato': ['Invenzione', 'Invented'],
  'scheda.oggi': ['Oggi', 'Today'],
  'scheda.allora': ['Nel 1216', 'In 1216'],
  'scheda.guardaOggi': ['Guarda com\'è oggi', 'See it as it is today'],
  'scheda.guarda1216': ['Guarda com\'era nel {e}', 'See it as it was in {e}'],
  'scheda.nel1300': ['Nel 1300', 'In 1300'],
  'oggi.errore': ['La Firenze di oggi non si è potuta costruire: resti nel {e}.', 'Today\'s Florence could not be built: you stay in {e}.'],
  'mappa.chiudi': ['Chiudi la pianta', 'Close the plan'],
  'racconto.solo': ['', 'The scenes of the game are in Italian for now.'],
  'barra.altro': ['Altri comandi', 'More controls'],
  'aiuto.gioco': ['Per la classe c\'è anche <a href="./gioco/" target="_blank" rel="noopener">il gioco «Cosa fatta capo ha»</a>, da fare insieme alla LIM: ogni scena ha un pulsante che apre qui il suo luogo.', 'For the classroom there is also <a href="./gioco/" target="_blank" rel="noopener">the game «Cosa fatta capo ha»</a>, played together on the interactive whiteboard: each scene has a button that opens its place here. The game is in Italian for now.'],
  'gioco.torna': ['Torna al gioco', 'Back to the game'],
  'gioco.torna.t': ['Chiude la città e torna alla schermata del gioco', 'Closes the city and goes back to the game screen'],
  'gioco.chiudi': ['Il gioco è nella scheda accanto: chiudi questa per tornarci.', 'The game is in the other tab: close this one to go back to it.'],
  'scena.dalGioco': ['Dal gioco: scena {id}, «{t}»', 'From the game: scene {id}, «{t}» (in Italian)'],
  'scena.entra': ['Entra nella scena<small>la città si apre lì, con il racconto</small>', 'Enter the scene<small>the city opens there, with the story</small>'],
  'campi.entra': ['Entra nel castello<small>gli invitati sono già a tavola</small>', 'Enter the castle<small>the guests are already at table</small>']
};

// le ore canoniche: in inglese i nomi della liturgia
const ORE_EN = { 'Mattutino': 'Matins', 'Lodi, all\'alba': 'Lauds, at dawn', 'Prima': 'Prime', 'tra Prima e Terza': 'between Prime and Terce', 'Terza': 'Terce', 'tra Terza e Sesta': 'between Terce and Sext', 'Sesta': 'Sext', 'tra Sesta e Nona': 'between Sext and None', 'Nona': 'None', 'tra Nona e Vespro': 'between None and Vespers', 'Vespro': 'Vespers', 'Compieta': 'Compline', 'Notte': 'Night' };

// le frasi della barra di caricamento
const FASI_EN = {
  'Impasto la calce e cuocio i coppi…': 'Mixing the lime and firing the roof tiles…', 'Il cielo del mattino…': 'The morning sky…', 'Il cielo di gennaio…': 'The January sky…',
  'Il letto dell\'Arno e le colline…': 'The bed of the Arno and the hills…', 'Le strade del 1216…': 'The streets of 1216…', 'Il ponte, le chiese, le torri…': 'The bridge, the churches, the towers…',
  'Le mura, le porte, il fossato…': 'The walls, the gates, the ditch…', 'Le case, una per una…': 'The houses, one by one…', 'Muro su muro…': 'Wall upon wall…',
  'La gente esce di casa…': 'People come out of their houses…', 'La piana di Campi…': 'The plain of Campi…', 'Il castello dei Mazzinghi…': 'The Mazzinghi castle…', 'Gli invitati prendono posto…': 'The guests take their seats…'
};

const ricordata = () => { try { return localStorage.getItem('citta.lingua'); } catch (e) { return null; } };
const richiesta = new URLSearchParams(location.search).get('lang');
let lingua = ['it', 'en'].includes(richiesta) ? richiesta : ricordata() || ((navigator.language || 'it').toLowerCase().startsWith('it') ? 'it' : 'en');
const ascoltatori = [];

export const lang = () => lingua;
export const inglese = () => lingua === 'en';

/** Un testo dell'interfaccia, con i segnaposto {nome} riempiti. */
export function t(k, v = {}) {
  const coppia = PAROLE[k];
  let s = coppia ? coppia[lingua === 'en' ? 1 : 0] : k;
  for (const [n, x] of Object.entries(v)) s = s.replaceAll(`{${n}}`, x);
  return s;
}

export const ora = c => (lingua === 'en' ? ORE_EN[c] || c : c);
export const fase = f => (lingua === 'en' ? FASI_EN[f] || f : f);

/** La scheda di un luogo nella lingua della pagina: { nome, testo, luogo, forma } (le note dei due livelli). */
export function scheda(l) {
  if (lingua === 'en') {
    const e = l.en || (l.porta ? portaEN(l.porta) : LUOGHI_EN[l.id]);
    if (e) return e;
  }
  return { nome: l.nome, testo: l.testo, luogo: l.luogo.nota, forma: l.forma.nota };
}
export const nomeLuogo = l => scheda(l).nome;

/** Che cosa resta oggi di un luogo (dati/oggi-luoghi.js): null dove il modello di oggi non arriva. */
export function schedaOggi(l) {
  const o = oggiDi(l);
  if (!o) return null;
  return lingua === 'en' ? { ...o, testo: l.gruppo === 'porte' ? OGGI_PORTA_EN : OGGI_EN[l.id] } : o;
}

/** Una tappa della visita, una domanda, una giornata: nella lingua della pagina. */
export const tappa = (t0, i) => (lingua === 'en' && TAPPE_EN[i] ? { ...t0, ...TAPPE_EN[i] } : t0);
export const domanda = (d, k) => (lingua === 'en' && DOMANDE_EN[k] ? { ...d, ...DOMANDE_EN[k] } : d);
export const giornata = g => (lingua === 'en' && GIORNATE_EN[g.id] ? { ...g, ...GIORNATE_EN[g.id] } : g);

/** Si chiama quando la lingua cambia: per ridisegnare un pannello aperto. */
export function suLingua(fn) { ascoltatori.push(fn); }

/** I testi fissi della pagina: data-t (testo), data-t-html, data-t-aria, data-t-title. */
export function applicaTesti(radice = document) {
  document.documentElement.lang = lingua;
  for (const el of radice.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
  for (const el of radice.querySelectorAll('[data-t-html]')) el.innerHTML = t(el.dataset.tHtml);
  for (const el of radice.querySelectorAll('[data-t-aria]')) el.setAttribute('aria-label', t(el.dataset.tAria));
  for (const el of radice.querySelectorAll('[data-t-title]')) el.title = t(el.dataset.tTitle);
}

export function impostaLingua(l) {
  if (!['it', 'en'].includes(l) || l === lingua) return;
  lingua = l;
  try { localStorage.setItem('citta.lingua', l); } catch (e) { /* niente */ }
  applicaTesti();
  for (const fn of ascoltatori) fn(l);
}
