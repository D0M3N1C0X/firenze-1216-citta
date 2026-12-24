# Il kit edilizio: fonti, livelli, anacronismi

Il kit sono i pezzi che il generatore delle case posa migliaia di volte: finestre, porte, botteghe, chiusure e arredo di strada. Li modella `kit.py` in Blender, li carica `src/mondo/kit.js` e li posa `src/mondo/edifici.js`.

Il criterio l'ha scelto Domenico l'8 ottobre 2026: **Firenze più la Toscana coeva** (San Gimignano, Volterra, Lucca, Siena, Pisa). Quando il modello viene da un'altra città lo si dichiara come **«dedotto per analogia»**. Ogni pezzo ha il dettaglio pieno a ogni distanza: i conci uno per uno, con lo spessore vero.

Due livelli di certezza, come nel resto della città:

- **dedotto**: la forma ricalca edifici superstiti, di Firenze o di città toscane vicine, di età compatibile;
- **ipotesi**: forma plausibile, senza un riscontro preciso.

Il livello del *pezzo* riguarda la sua forma. Il livello della *casa* su cui è posato resta quello della casa: quasi sempre «ipotesi», perché le case sono generate.

## 1. I pezzi e le loro fonti

| Pezzo | Riferimento | Livello | Fonte |
|---|---|---|---|
| Finestra ad arco a tutto sesto, ghiera di conci radiali, davanzale (80×150 e 70×125 cm) | finestre delle case-torri superstiti, a Firenze e in Toscana | dedotto | [Torre della Castagna](https://it.wikipedia.org/wiki/Torre_della_Castagna); [Torri di via Cavalca, Pisa](https://it.wikipedia.org/wiki/Torri_di_via_Cavalca) |
| Finestra architravata su mensoline modanate, con lunetta e arco di scarico (80×130) | case-torri pisane: architravi su mensole e grandi archi di scarico, schema datato alla metà del XII secolo | dedotto per analogia (Pisa) | [Pisa, Enciclopedia dell'Arte Medievale (Treccani), che cita Redi 1991](https://www.treccani.it/enciclopedia/pisa_(Enciclopedia-dell'-Arte-Medievale)/); [Case torri Miniati](https://www.turismo.pisa.it/en/place/miniati-tower-houses) |
| Feritoia ad arco (22×110) | aperture strette nei piani bassi delle torri | dedotto **[da verificare** su una torre fiorentina precisa**]** | — |
| Portale a «doppio arco», detto senese: architrave, lunetta e arco a tutto sesto (foro 120×295) | il portale al piano terra della torre della Castagna, che ha scampato la mozzatura del Duecento | dedotto | [Torre della Castagna](https://it.wikipedia.org/wiki/Torre_della_Castagna); [Arco senese, Il Capochiave](https://ilcapochiave.it/2018/03/03/arco-senese-quando-la-statica-diventa-architettura/) |
| Portale ad arco a tutto sesto con stipiti e ghiera (120×250) | porte di casa a conci | dedotto | come la finestra ad arco |
| Arco di bottega (240, 300, 340 cm; imposta a 2,30 m) | piani terra aperti da archi larghi e dati in affitto agli artigiani: a Pisa almeno dal Duecento | dedotto per analogia (Pisa) | [Case torri Miniati](https://www.turismo.pisa.it/en/place/miniati-tower-houses); [Treccani, Pisa](https://www.treccani.it/enciclopedia/pisa_(Enciclopedia-dell'-Arte-Medievale)/) |
| Sportelli della bottega: il basso abbassato a banco, l'alto alzato a tettoia | è la forma che si vede nella pittura e negli edifici di Due e Trecento | ipotesi (lacuna 30) | — |
| Battenti di tavole con bandelle, chiodi e anello | — | ipotesi | — |
| Scuri a due ante; impannata di tela oliata su telaio | nel 1216 le finestre delle case non avevano vetri **[da verificare]** | ipotesi | — |
| Pozzo: puteale circolare a conci, due pilastrini, trave e carrucola | la città beveva da «innumerevoli pozzi» alimentati dalle filtrazioni dell'Arno. La fonte è dell'Ottocento e non data il fatto | ipotesi | [L'Ingegneria civile e le arti industriali, 1883](https://digit.biblio.polito.it/4488/1/06_ING.CIV.ART.IND_1883_GIU.pdf) |
| Anello di ferro murato a 1,5 m, per legare cavalli e muli | i ferri «da cavallo» sono attestati a Firenze dal tardo Duecento, cioè qualche decennio dopo il 1216 | ipotesi | [Ferro (architecture), Wikipedia](https://en.wikipedia.org/wiki/Ferro_(architecture)); J. Superti, *I cavalli di Firenze. La storia dei ferri* (2014), riassunto in [The Florentine](https://www.theflorentine.net/?p=3900) |
| Portafiaccola | — | non usato nel 1216 | vedi § 2 |
| Panca di via | — | non usato nel 1216 | vedi § 2 |
| Scala esterna | — | non usato | vedi § 2 |

## 2. Gli anacronismi controllati

Prima di posare l'arredo di strada ho cercato per ogni pezzo una fonte che lo collochi nel 1216 (registro, n. 11).

- **Portafiaccole e reggistendardi.** Gli esempi noti sono quattro e cinquecenteschi, come quelli del Caparra a palazzo Strozzi (circa 1500). Per il Duecento non ho trovato date. Nel 1216 non si usano; restano nel kit per la Firenze della Catena, ~1480.
- **Panca di via.** Le fonti la descrivono come elemento del palazzo fiorentino del Rinascimento ([Firenze, i suoi cortili e il Rinascimento](https://www.meer.com/it/46670-firenze-i-suoi-cortili-e-il-rinascimento)). Nel 1216 non si usa; resta nel kit per il ~1480.
- **Scala esterna.** Il «profferlo» è documentato soprattutto nel Lazio, a Viterbo ([San Pellegrino](https://www.italia.it/it/lazio/viterbo/quartiere-san-pellegrino)). Per Firenze non ho trovato né esempi né norme: gli statuti fiorentini del Duecento sopravvivono solo a frammenti ([Zorzi, Statuti di Firenze](https://www.storiadifirenze.org/pdf_ex_eprints/02-Zorzi-Statuti%20di%20Firenze.pdf)). Non si usa in nessuna fase finché non c'è una fonte (lacuna 41).
- **Anelli di ferro.** Sono attestati dal tardo Duecento. Li uso nel 1216 come ipotesi: è un oggetto semplice e l'uso dei cavalli in città è sicuro, ma è un'estensione all'indietro (lacuna 40). Ne ha uno circa una casa su tre, la metà delle torri.
- **Pozzi nelle piazze.** Non ho trovato un pozzo pubblico documentato nel Mercato Vecchio o in piazza San Giovanni nel 1216. Una piazza con un pozzo sarebbe un'affermazione precisa senza fonte, quindi i pozzi stanno negli spazi liberi chiusi tra le case: cortili e orti (lacuna 39).
- **Tabernacoli.** Non sono nel kit. Quelli che si vedono oggi agli angoli delle strade sono in gran parte più tardi **[da verificare]**.

## 3. Il legno in alto

Domenico ha scelto «pietra in basso, legno in alto» (lacuna 23 del PIANO). Il piano terra è sempre di pietra. In circa un terzo delle case, cioè metà di quelle che non sono di conci, i piani alti sono una parete di tavole su un'intelaiatura di travi: solai a ogni piano, ritti agli spigoli e tra le finestre. Le finestre sono rettangolari, con una cornice di travetti; lo sporto sulla strada è più frequente che nelle case di pietra. È un'ipotesi. Che le case di legno esistessero è probabile, ma in quale proporzione non lo sappiamo.

## 4. Che cosa NON è

- Non è un rilievo di Firenze: nessun pezzo copia una finestra fiorentina precisa, salvo il portale a doppio arco, che riprende la torre della Castagna.
- Non è un catalogo completo dell'edilizia toscana: mancano le bifore, gli archi acuti, i ballatoi con le mensole di pietra, le porte del morto.
- Le misure (finestre da 70–80 cm, archi di bottega da 2,4–3,4 m) sono plausibili, non misurate.

## 5. Lacune (seguono le 33–36 del dossier topografico)

37. **L'arco nel 1216.** A tutto sesto o già acuto, nell'edilizia civile fiorentina? Da quando l'arco acuto? E le finestre architravate pisane valgono anche per Firenze?
38. **Le chiusure.** Vetro, tela, carta o soli scuri? Che cosa dicono gli inventari e la pittura più vicina al 1216?
39. **I pozzi.** C'erano pozzi pubblici nelle piazze nel 1216? Dove? Si può partire dagli scavi di piazza della Repubblica e dai fondi dell'Archivio di Stato su fonti e pozzi comunali. Sulla storia dell'acqua a Firenze gli studi sono pochi ([Publiacqua](https://www.publiacqua.it/sites/publiacqua/files/558b6e5b748e55d9ac66fd4c0f730f25.pdf)).
40. **Gli anelli e i ferri prima del tardo Duecento.** Superti li data da allora: c'è qualcosa di più antico? Il volume da vedere è A. M. Adorisio, *Per uso e per decoro* (1996).
41. **Le scale esterne a Firenze.** C'erano? Una pista è il progetto *Costruire ai tempi di Arnolfo* (G. C. Romby) **[da verificare]**.

## 6. Registro delle verifiche (segue la numerazione del PIANO)

11. **08/10/2026 — Anacronismi dell'arredo di strada.** Esclusi dal 1216 portafiaccole e panche di via, perché le attestazioni note sono rinascimentali; esclusa ovunque la scala esterna, documentata nel Lazio. Ammessi gli anelli, ma come ipotesi, perché sono attestati dal tardo Duecento. Fonti nel § 2.
12. **08/10/2026 — Pozzi.** Nessuno nelle piazze, per mancanza di fonti; nei cortili come ipotesi, dalla notizia generica degli «innumerevoli pozzi» (1883).
13. **08/10/2026 — Portale a doppio arco.** Dalla torre della Castagna, dove è documentato, è esteso a tutte le torri e a circa due porte di casa su cinque: dedotto per analogia.
14. **28/10/2026 — I mestieri.** Dieci pezzi nuovi, tutti «ipotesi» per la forma; i posti dei mestieri sono ipotesi motivate (§ 7). Lacune 56–59.

## 7. I mestieri (28 ottobre 2026)

Le botteghe e i banchi dei giorni di lavoro: li posa `src/mondo/mestieri.js`, solo il 10 febbraio (a Pasqua il mercato è vuoto e le botteghe sono chiuse). Le figure sono generiche, come in tutta la città.

| Pezzo | Che cosa mostra | Livello | Motivo o fonte |
|---|---|---|---|
| Tavola del cambiatore | asse su cavalletti coperta da un panno verde, bilancia a due piatti, pile di denari, registro, cassetta; il cambiatore seduto dietro | ipotesi | i cambiatori lavoravano seduti dietro un banco o una tavola: il nome *bancherius* compare nei registri notarili genovesi del XII secolo ([meer.com](https://www.meer.com/it/27405-il-bancherius-nel-basso-medioevo)); il panno verde è un'ipotesi |
| Pezze di panno | pile di stoffe piegate, in sei colori (scarlatto, azzurro, verde, bruno, greggio, paonazzo) | ipotesi | l'Arte di Calimala rifiniva e tingeva i panni importati dalla Francia e dalle Fiandre ([Wikipedia, «Arte di Calimala»](https://en.wikipedia.org/wiki/Arte_di_Calimala)); i colori sono un'ipotesi **[da verificare]** |
| Banco del mercante di panni | asse su cavalletti, la canna per misurare, le forbici | ipotesi | la canna fiorentina di quattro braccia, circa 2,33 m **[da verificare: la misura nel 1216]** |
| Banchi del beccaio, del pesce, dell'ortolano, del fornaio | ceppo e carne appesa; ceste e tinozza; cavoli, rape e sacchi; pani tondi e la pala | ipotesi | il Mercato Vecchio era il centro del commercio; le notizie sui banchi sono del Trecento (i beccai lodati da Antonio Pucci) **[da verificare per il Duecento]** |
| Fucina | tettoia, forgia di pietra con la brace e la cappa, mantice, incudine sul ceppo, tinozza, ferri di cavallo | ipotesi | — |
| Scrittoio del notaio | piano inclinato con la pergamena, calamaio di corno e penna, registri, sgabello | ipotesi | il notaio è il protagonista del gioco; la forma dello scrittoio viene dalle miniature di Due e Trecento **[da verificare]** |
| Tenda contro la facciata | tela su due pali, sopra il banco davanti alla casa | ipotesi | — |

**Dove sono, e perché.**

- **Il mercato del cibo** sta al Mercato Vecchio, a file per mestiere: beccai a nord, poi pesce, pane, ortolani. Che lì ci fosse il mercato è dedotto (scheda «Il Mercato Vecchio»); le file sono un'ipotesi.
- **I cambiatori** stanno in fila sul lato del mercato verso Calimala, la via dei mercanti di panni, che con il denaro lavoravano ogni giorno: ipotesi.
- **I mercanti di panni** hanno il banco davanti alle botteghe di via Calimala: la via porta il nome della loro arte (dedotto); i banchi in strada sono un'ipotesi.
- **La fucina e il maniscalco** stanno su via Por Santa Maria, vicino alla porta, dove si ferma chi arriva a cavallo: ipotesi.
- **I notai** hanno lo scrittoio davanti alla casa del notaio del gioco e in un angolo del mercato: ipotesi.

**Lacune** (seguono le 51–55 del dossier topografico):

56. **I cambiatori nel 1216.** Dove tenevano la tavola: al Mercato Vecchio, al Mercato Nuovo, vicino a Orsanmichele? Da quando è attestata l'Arte del Cambio?
57. **Le botteghe di Calimala.** Nel 1216 i panni si vendevano nei fondaci o su banchi in strada? Quali colori uscivano dalla rifinitura fiorentina?
58. **Il Mercato Vecchio nel Duecento.** Come erano disposti i banchi di beccai, pescivendoli, ortolani e fornai? C'erano tettoie stabili?
59. **I fabbri dentro le mura.** Dove lavoravano, e c'erano regole contro il fuoco?

## 8. Le botteghe al lavoro e gli artigiani che parlano (22 dicembre 2026)

Sei postazioni in più e undici artigiani con cui si parla, uno per mestiere, solo il 10 febbraio. I pezzi stanno in `kit.py`, le posizioni in `src/mondo/botteghe.js`, i dialoghi con la fonte di ogni risposta in `src/dati/artigiani.js`. Le persone sono inventate e non hanno un nome.

| Pezzo | Che cosa mostra | Livello | Motivo o fonte |
|---|---|---|---|
| Telaio | orizzontale, a pedali, con due licci e la cassa; un solo tessitore | ipotesi | il telaio a pedali arriva in Occidente nell'XI secolo, quello largo a due tessitori nel XIII (Munro 2012, p. 54) |
| Filatrice | sgabello, ceste, rocca e fuso; niente filatoio | ipotesi | il filatoio a ruota si diffonde dal XIII secolo circa (Munro 2012, p. 53) |
| Tintoria e stenditoio | due caldaie murate (robbia e guado), tino per sciacquare, tre pezze ad asciugare | ipotesi | guado in pani e robbia in Harsch (tesi), pp. 6-8, che per Firenze prima del 1300 scrive: «non si sa quasi nulla» (p. 7) |
| Forno | basamento, volta, bocca con la brace, legna | ipotesi | nessuna fonte fiorentina letta **[da verificare]** |
| Osteria | tavola con due panche, brocche, botte, la frasca sul palo | ipotesi | la frasca è un'usanza medievale diffusa **[da verificare per Firenze]** |
| Legnaiolo | trave sui cavalletti, banco con l'ascia, tavole | ipotesi | attrezzi comuni **[da verificare]** |
| Muratori | muro a sacco in costruzione, ponteggio con le travi nelle buche, calce, concio | ipotesi | muri a sacco e buche pontaie si vedono nelle torri superstiti; pietraforte cavata anche a Boboli e Costa San Giorgio (Bastogi e Fratini 2004, pp. 28-29) |

**Dove sono, e perché.** Il telaio in Calimala, vicino ai panni; la tintoria in piazza del Pesce, vicino all'Arno per l'acqua; il forno accanto al mercato; l'osteria sulla strada del ponte; il legnaiolo e i muratori verso via dell'Arte della Lana, dove la strada si allarga. Sono tutte scelte nostre, fatte anche perché le botteghe si vedano.

**Dal Trecento non si prende.** Gli statuti delle Arti, i nomi dei tintori specializzati, i divieti a tessitori e tintori sono più tardi: i dialoghi non li usano, oppure lo dicono.

**Gesti e attrezzi.** I movimenti di chi sta in piedi sono registrazioni di attori di oggi (CMU); quelli di chi tesse, fila, conta e beve sono calcolati in `src/mondo/abitanti.js`. Livello: ipotesi.

**Lacune** (seguono la 82):

83. **I tintori prima del 1300.** Dove stavano le tintorie nel primo Duecento? C'erano già lungo l'Arno, e con quali materie?
84. **Tessere e filare nel 1216.** Botteghe o case? Quanto era diffuso il telaio a pedali a Firenze?
85. **Forni e osterie.** Quante erano, dove, e con quali segni?
86. **I primi consoli dei cambiatori.** Il «consul cambiatorum» del 1203 va controllato su Faini 2010, appendice B, p. 30.

## 9. Gli interni delle botteghe (23 dicembre 2026)

Dietro l'arco delle botteghe aperte si vede una stanza: pareti intonacate, solaio di travi, terra battuta, un tavolo, scaffali con la merce. La disegna `src/mondo/interni-botteghe.js` senza aggiungere oggetti alla scena.

| Che cosa | Livello | Motivo o fonte |
|---|---|---|
| Stanza profonda 3,4 m, travi, intonaco, terra battuta | ipotesi | nessuna fonte letta sull'interno di una bottega fiorentina del 1216 **[da verificare]** |
| Scaffali a parete e tavolo | ipotesi | scelta nostra, perché la merce si veda dalla strada **[da verificare]** |
| Merce del mestiere: panni da tessitori, tintore e mercante; pane dal fornaio; orci dall'oste; legno e ferri da legnaiolo, muratori e fabbro | ipotesi | segue l'artigiano che lavora davanti |
| Merce delle altre botteghe | ipotesi | sorteggiata casa per casa |

**Lacuna** (segue la 86):

87. **L'interno di una bottega nel primo Duecento.** Quanto era profondo, come era arredato, la merce stava su scaffali, in casse o appesa?

## 10. Le strade vissute (23 dicembre 2026)

Ogni via ha un carattere, sempre lo stesso: bottegaia, abitata, vicolo, borgo o piazza. Viene dalla larghezza, dalla posizione e, a parità, da un sorteggio sul nome (`src/mondo/uso-strade.js`). Da qui dipendono il fango, i muri consumati, il tono delle case e che cosa c'è per strada (`src/mondo/strade-vive.js`). Nessuna di queste differenze viene da una fonte.

| Che cosa | Livello | Motivo o fonte |
|---|---|---|
| Fango, pozzanghere, paglia; asciutto d'estate | ipotesi | che nel 1216 le vie fossero quasi tutte di terra: Villani VII, 26 (`src/mondo/strade-suolo.js`); quanto fango, via per via, è una scelta nostra |
| Muri sporchi in basso, verdi d'umido, con le colature | ipotesi | scelta d'aspetto |
| Botti, casse, sacchi, carretti nelle vie di botteghe; panche e ceste nelle altre; legna e paglia nei borghi | ipotesi | scelta nostra **[da verificare]** |
| Panni stesi, su una corda nei vicoli o su una pertica sotto le finestre | ipotesi | scelta nostra **[da verificare]** |
| Galline, cani, piccioni e maiali liberi per strada | ipotesi | scelta nostra **[da verificare per Firenze]** |
| Maiale scuro con la fascia chiara | ipotesi | somiglia alla razza che si dice dipinta nel Buon Governo di Siena, del Trecento **[da verificare]**: per il 1216 non prova niente |

**Lacune** (seguono la 87):

88. **I maiali in città.** Giravano liberi nella Firenze del primo Duecento? C'erano divieti prima degli statuti del Trecento?
89. **I panni ad asciugare.** Dove si stendevano: sulla via, nelle corti, sulle altane, lungo l'Arno?
90. **Carri e carretti.** Quali veicoli entravano in città, e in quali vie?
91. **Lo sgombero delle strade.** Chi toglieva fango, letame e legna dalla via, e con quali regole?

## 11. La giornata degli abitanti (22 dicembre 2026)

Il 10 febbraio l'ora scorre da sola e la gente segue una giornata (`src/mondo/vita-quotidiana.js`): esce di casa, apre bottega, compra, porta merci, si incontra, torna a casa. **È tutto un'ipotesi nostra**: non abbiamo letto nessuna fonte sugli orari o sui tragitti dei fiorentini del 1216.

| Che cosa | Livello | Motivo o fonte |
|---|---|---|
| Si lavora con la luce: si esce dalle 6.36 alle 7.12 (il sole sorge alle 6.48), si smette dalle 16.09 alle 16.54 (tramonta alle 17.12) | ipotesi | l'alba e il tramonto sono calcolati (`src/mondo/sole.js`); gli orari di lavoro no **[da verificare]** |
| Si abita vicino al lavoro, entro 75 m di strada | ipotesi | scelta nostra, perché il tragitto si veda **[da verificare]** |
| Un boccone sul posto intorno a mezzogiorno | ipotesi | nessuna fonte letta **[da verificare]** |
| Chi compra va da un banco all'altro; chi porta sacchi e ceste fa la spola fra le case e i banchi; i muli si fermano a scaricare | ipotesi | quanti siano e dove vadano è scelto a caso |
| Ci si saluta con la mano o con un inchino e si parla per qualche secondo | ipotesi | i gesti sono di attori di oggi (CMU) |
| Di notte in strada quasi nessuno | ipotesi | scelta nostra **[da verificare]** |

Le passeggiate durano quanto nella realtà, ma l'orologio corre trenta volte più svelto: un tragitto di un minuto occupa mezz'ora della giornata.

**Lacune** (seguono le 88–92, riservate alle strade e alle case):

93. **L'orario di lavoro nel primo Duecento.** Una campana apriva e chiudeva la giornata delle botteghe? Quando si mangiava?
94. **Casa e bottega.** Chi lavorava al mercato e nelle botteghe abitava sopra, accanto, o in un altro quartiere?
95. **Chi portava le merci in città.** Portatori a pagamento, garzoni, contadini con i loro animali? Con quali carichi?

## 12. Le persone viste da vicino (23 dicembre 2026)

I modelli di Blender restano 36, o 87 con la qualità alta; ognuno però serve per più persone, che adesso hanno ciascuna un viso, un'età, una statura, vesti e copricapo suoi (`src/mondo/aspetto.js`) e un modo suo di stare e di muoversi (`src/mondo/portamento.js`). **È tutto un'ipotesi nostra**: per questa parte non abbiamo letto nessuna fonte. Le proporzioni sono scelte a caso, con pesi decisi da noi, e non sono una statistica.

| Che cosa | Livello | Motivo o fonte |
|---|---|---|
| Uomini: cappuccio con la mantellina, alzato o calato; cuffia di lino legata sotto il mento; berretto di lana; cappello di paglia per i campi; capo scoperto | ipotesi | fogge che di solito si attribuiscono al Duecento in Europa **[da verificare per Firenze]** |
| Donne: velo che ricade sulle spalle, velo con il soggolo, cuffia; ghirlanda per le ragazze | ipotesi | come sopra; quali donne portassero il soggolo **[da verificare]** |
| Lane non tinte e tinture smorte per il popolo, tinte più piene per i mercanti, rosso per i nobili | ipotesi | scelta nostra, come le tinte del § 7 **[da verificare]** |
| Quasi tutti rasati, ma non ogni giorno; la barba piena in pochi, più fra i vecchi | ipotesi | scelta nostra **[da verificare]** |
| Rughe, capelli grigi, pelle segnata dal sole per chi lavora all'aperto | ipotesi | scelta nostra, per far vedere le età |
| Mani alla cintura, in grembo, dietro la schiena; chi ascolta guarda chi parla; si parla uno per volta | ipotesi | i movimenti sono di attori di oggi (CMU), le aggiunte sono calcolate |

**Lacune** (seguono la 96, della torre degli Amidei):

97. **I copricapi a Firenze intorno al 1216.** Chi portava cappuccio, cuffia, berretto; da quando le donne sposate portavano il soggolo?
98. **I colori del vestire.** Quali tinte erano alla portata di un artigiano fiorentino, e c'erano già limiti di ceto?
99. **Barbe e capelli.** Come li portavano gli uomini nel primo Duecento toscano?
