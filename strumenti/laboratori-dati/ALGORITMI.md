# Repository di algoritmi e connessioni

Inizia da LEGGIMI.md. I riferimenti indicano file e righe nel progetto estratto.

## Creare la tabella dei prodotti · sqlite

algoritmi/sqlite.sql · 2–9

Crea la tabella una sola volta nel database di prova vuoto.

Il codice è la chiave primaria. Prezzo e quantità hanno limiti espliciti. Un nome duplicato viola il vincolo univoco. La modalità STRICT controlla i tipi memorizzati.

Controllo · Tabella atlante_prodotti creata

## Inserire il campione iniziale · sqlite

algoritmi/sqlite.sql · 12–15

Registra tre articoli con prezzo unitario in centesimi.

La gomma ha giacenza zero e permette di provare le ricerche sugli esauriti. Un secondo inserimento degli stessi codici deve fallire.

Controllo · 3 prodotti · 6 pezzi · 12,40 EUR

## Creare un indice composto · sqlite

algoritmi/sqlite.sql · 18–18

Ordina le chiavi per reparto, pezzi e codice.

La prima colonna viene confrontata per uguaglianza, la seconda per intervallo. Il motore può preferire una scansione su tre righe.

Controllo · Indice ix_atlante_scorte

## Cercare per chiave primaria · sqlite

algoritmi/sqlite.sql · 21–21

Leggi una singola riga dal codice numerico.

In una console il valore 2 è fissato dal campione. Nel codice applicativo usa il parametro del driver illustrato nella sezione Connessioni.

Controllo · 2 · Penna · 2 pezzi · 120 centesimi

## Cercare per prefisso · sqlite

algoritmi/sqlite.sql · 24–26

Trova le descrizioni che iniziano per pen.

Il carattere percentuale finale ammette qualsiasi seguito. Per ricerche da input utente il backend rende letterali i caratteri speciali prima di aggiungere il suffisso.

Controllo · 2 · Penna

## Filtrare per reparto e intervallo · sqlite

algoritmi/sqlite.sql · 29–31

Cerca i prodotti di Scrittura con una giacenza da uno a dieci pezzi.

Gli estremi sono inclusi. L’ordinamento per codice rende stabile il risultato a parità di quantità.

Controllo · 2 · Penna

## Individuare le scorte esaurite · sqlite

algoritmi/sqlite.sql · 34–34

Seleziona le righe con quantità zero.

La quantità è obbligatoria. Lo zero indica un prodotto conosciuto senza giacenza e si distingue da un articolo inesistente.

Controllo · 3 · Gomma

## Paginare per chiave crescente · sqlite

algoritmi/sqlite.sql · 37–38

Richiedi due articoli successivi al codice 1.

Il cursore è l’ultimo codice della pagina precedente. Per un ordine non univoco includi anche la chiave primaria nella condizione di ripresa.

Controllo · 2 · Penna, 3 · Gomma

## Calcolare il valore totale · sqlite

algoritmi/sqlite.sql · 41–43

Moltiplica quantità e prezzo intero e somma i risultati.

Allarga il tipo prima della moltiplicazione. Su un archivio vuoto SUM può restituire NULL. Dimensiona la precisione in base alla dimensione massima del lotto.

Controllo · 3 articoli · 6 pezzi · 1240 centesimi

## Raggruppare le quantità per reparto · sqlite

algoritmi/sqlite.sql · 46–47

Conta articoli e pezzi per ogni reparto.

COUNT conta anche la gomma esaurita mentre SUM aggiunge zero alla quantità di Scrittura.

Controllo · Carta · 4 pezzi, Scrittura · 2 pezzi

## Cercare una proprietà JSON · sqlite

algoritmi/sqlite.sql · 50–52

Trova i documenti con colore blu.

Confronta il testo estratto dalla proprietà. Prima di scegliere l’indice osserva l’espressione effettivamente usata dal filtro.

Controllo · 1 · Quaderno, 2 · Penna

## Numerare i prodotti per reparto · sqlite

algoritmi/sqlite.sql · 55–57

Ordina ogni reparto per quantità decrescente.

Il codice risolve le parità. La numerazione riparte da uno per ciascun reparto senza aggregare le righe.

Controllo · Quaderno 1 · Penna 1 · Gomma 2

## Creare la vista delle disponibilità · sqlite

algoritmi/sqlite.sql · 60–61

Memorizza una query per gli articoli disponibili.

La vista viene interrogata come una tabella. Esegui CREATE VIEW come comando separato dopo la creazione del campione.

Controllo · SELECT id FROM scorte_disponibili ORDER BY id restituisce 1 e 2

## Evitare il doppio prelievo · sqlite

algoritmi/sqlite.sql · 64–65

Sottrai tre quaderni solo quando la quantità è sufficiente.

La disponibilità è controllata nella stessa istruzione che modifica la riga. Due richieste concorrenti sul campione aggiornano una riga e zero righe.

Controllo · Un successo · un rifiuto · totale 4,90 EUR

## Ripristinare la quantità del campione · sqlite

algoritmi/sqlite.sql · 68–68

Ripristina i quattro pezzi solo se il saldo è uno.

Questa istruzione è destinata al campione dopo il collaudo di concorrenza. In un gestionale registra un movimento di rettifica con causale.

Controllo · 4 quaderni · totale 12,40 EUR

## Creare il registro dei movimenti · sqlite

algoritmi/sqlite.sql · 71–75

Collega le variazioni alla tabella prodotti.

Ogni movimento ha il proprio codice. Il vincolo impedisce riferimenti a prodotti sconosciuti quando le chiavi esterne sono attive.

Controllo · Tabella movimenti_atlante

## Inserire entrate e uscite · sqlite

algoritmi/sqlite.sql · 78–79

Registra cinque quaderni in entrata, uno in uscita e due penne.

Il delta è positivo per un ingresso e negativo per un’uscita. Il registro del laboratorio è un esempio separato e non aggiorna automaticamente la tabella prodotti.

Controllo · 3 movimenti

## Riconciliare prodotti e movimenti · sqlite

algoritmi/sqlite.sql · 82–85

Calcola la giacenza anche per gli articoli senza movimenti.

Usa LEFT JOIN partendo dai prodotti. COALESCE assegna zero alla gomma che non ha righe nel registro.

Controllo · Quaderno 4 · Penna 2 · Gomma 0

## Trovare prodotti senza movimenti · sqlite

algoritmi/sqlite.sql · 88–91

Seleziona gli articoli privi di corrispondenze nel registro.

La sottoquery è correlata al codice. NOT EXISTS evita le ambiguità di NOT IN quando una colonna può contenere valori nulli.

Controllo · 3 · Gomma

## Ricostruire il saldo progressivo · sqlite

algoritmi/sqlite.sql · 94–97

Mostra il saldo dopo ogni movimento.

Il frame ROWS include le righe fino a quella corrente. Qui l’identificativo rappresenta l’ordine di registrazione del campione.

Controllo · Quaderno 5 → 4 · Penna 2

## Attivare il registro WAL · sqlite

algoritmi/sqlite.sql · 100–100

Imposta WAL nel file SQLite di prova.

Controlla la modalità restituita. Il file di database e i file ausiliari devono essere scrivibili. Usa un backup coerente prima di spostarli.

Controllo · wal

## Abilitare le chiavi esterne · sqlite

algoritmi/sqlite.sql · 103–103

Abilita i vincoli a ogni apertura SQLite.

Imposta il pragma prima di iniziare la transazione. La funzione apri_sqlite lo ripete anche nelle nuove sessioni.

Controllo · Vincoli attivi sulla connessione

## Creare una tabella virtuale FTS5 · sqlite

algoritmi/sqlite.sql · 106–106

Definisci un indice di testo con il tokenizer unicode61.

Richiede una build di SQLite con FTS5. La tabella è una copia separata da mantenere allineata dopo le modifiche.

Controllo · Tabella ricerca_atlante

## Caricare i nomi in FTS5 · sqlite

algoritmi/sqlite.sql · 109–109

Trasferisci codice e nome nell’indice testuale.

Fai coincidere rowid con il codice del prodotto. Se il campione viene modificato occorre aggiornare anche questa tabella.

Controllo · 3 nomi indicizzati

## Cercare nel testo per radice · sqlite

algoritmi/sqlite.sql · 112–112

Cerca la radice pen nel campione.

Verifica la sintassi specifica del motore. Una ricerca sul prefisso di una parola può differire dalla ricerca sul prefisso di tutto il campo.

Controllo · 2 · Penna

## Leggere il piano di esecuzione · sqlite

algoritmi/sqlite.sql · 115–115

Esamina come viene cercato il reparto in base alla quantità.

Nel campione piccolo la scansione può costare meno dell’indice. Ripeti il confronto con prove/indice.py su un archivio dedicato.

Controllo · Piano dipendente da dati, statistiche e versione

## Creare la tabella dei prodotti · pg

algoritmi/pg.sql · 2–9

Crea la tabella una sola volta nel database di prova vuoto.

Il codice è la chiave primaria. Prezzo e quantità hanno limiti espliciti. Un nome duplicato viola il vincolo univoco.

Controllo · Tabella atlante_prodotti creata

## Inserire il campione iniziale · pg

algoritmi/pg.sql · 12–15

Registra tre articoli con prezzo unitario in centesimi.

La gomma ha giacenza zero e permette di provare le ricerche sugli esauriti. Un secondo inserimento degli stessi codici deve fallire.

Controllo · 3 prodotti · 6 pezzi · 12,40 EUR

## Creare un indice composto · pg

algoritmi/pg.sql · 18–18

Ordina le chiavi per reparto, pezzi e codice.

La prima colonna viene confrontata per uguaglianza, la seconda per intervallo. Il motore può preferire una scansione su tre righe.

Controllo · Indice ix_atlante_scorte

## Cercare per chiave primaria · pg

algoritmi/pg.sql · 21–21

Leggi una singola riga dal codice numerico.

In una console il valore 2 è fissato dal campione. Nel codice applicativo usa il parametro del driver illustrato nella sezione Connessioni.

Controllo · 2 · Penna · 2 pezzi · 120 centesimi

## Cercare per prefisso · pg

algoritmi/pg.sql · 24–26

Trova le descrizioni che iniziano per pen.

Il carattere percentuale finale ammette qualsiasi seguito. Per ricerche da input utente il backend rende letterali i caratteri speciali prima di aggiungere il suffisso.

Controllo · 2 · Penna

## Filtrare per reparto e intervallo · pg

algoritmi/pg.sql · 29–31

Cerca i prodotti di Scrittura con una giacenza da uno a dieci pezzi.

Gli estremi sono inclusi. L’ordinamento per codice rende stabile il risultato a parità di quantità.

Controllo · 2 · Penna

## Individuare le scorte esaurite · pg

algoritmi/pg.sql · 34–34

Seleziona le righe con quantità zero.

La quantità è obbligatoria. Lo zero indica un prodotto conosciuto senza giacenza e si distingue da un articolo inesistente.

Controllo · 3 · Gomma

## Paginare per chiave crescente · pg

algoritmi/pg.sql · 37–38

Richiedi due articoli successivi al codice 1.

Il cursore è l’ultimo codice della pagina precedente. Per un ordine non univoco includi anche la chiave primaria nella condizione di ripresa.

Controllo · 2 · Penna, 3 · Gomma

## Calcolare il valore totale · pg

algoritmi/pg.sql · 41–43

Moltiplica quantità e prezzo intero e somma i risultati.

Allarga il tipo prima della moltiplicazione. Su un archivio vuoto SUM può restituire NULL. Dimensiona la precisione in base alla dimensione massima del lotto.

Controllo · 3 articoli · 6 pezzi · 1240 centesimi

## Raggruppare le quantità per reparto · pg

algoritmi/pg.sql · 46–47

Conta articoli e pezzi per ogni reparto.

COUNT conta anche la gomma esaurita mentre SUM aggiunge zero alla quantità di Scrittura.

Controllo · Carta · 4 pezzi, Scrittura · 2 pezzi

## Cercare una proprietà JSON · pg

algoritmi/pg.sql · 50–52

Trova i documenti con colore blu.

Confronta il testo estratto dalla proprietà. Prima di scegliere l’indice osserva l’espressione effettivamente usata dal filtro.

Controllo · 1 · Quaderno, 2 · Penna

## Numerare i prodotti per reparto · pg

algoritmi/pg.sql · 55–57

Ordina ogni reparto per quantità decrescente.

Il codice risolve le parità. La numerazione riparte da uno per ciascun reparto senza aggregare le righe.

Controllo · Quaderno 1 · Penna 1 · Gomma 2

## Creare la vista delle disponibilità · pg

algoritmi/pg.sql · 60–61

Memorizza una query per gli articoli disponibili.

La vista viene interrogata come una tabella. Esegui CREATE VIEW come comando separato dopo la creazione del campione.

Controllo · SELECT id FROM scorte_disponibili ORDER BY id restituisce 1 e 2

## Evitare il doppio prelievo · pg

algoritmi/pg.sql · 64–65

Sottrai tre quaderni solo quando la quantità è sufficiente.

La disponibilità è controllata nella stessa istruzione che modifica la riga. Due richieste concorrenti sul campione aggiornano una riga e zero righe.

Controllo · Un successo · un rifiuto · totale 4,90 EUR

## Ripristinare la quantità del campione · pg

algoritmi/pg.sql · 68–68

Ripristina i quattro pezzi solo se il saldo è uno.

Questa istruzione è destinata al campione dopo il collaudo di concorrenza. In un gestionale registra un movimento di rettifica con causale.

Controllo · 4 quaderni · totale 12,40 EUR

## Creare il registro dei movimenti · pg

algoritmi/pg.sql · 71–75

Collega le variazioni alla tabella prodotti.

Ogni movimento ha il proprio codice. Il vincolo impedisce riferimenti a prodotti sconosciuti quando le chiavi esterne sono attive.

Controllo · Tabella movimenti_atlante

## Inserire entrate e uscite · pg

algoritmi/pg.sql · 78–79

Registra cinque quaderni in entrata, uno in uscita e due penne.

Il delta è positivo per un ingresso e negativo per un’uscita. Il registro del laboratorio è un esempio separato e non aggiorna automaticamente la tabella prodotti.

Controllo · 3 movimenti

## Riconciliare prodotti e movimenti · pg

algoritmi/pg.sql · 82–85

Calcola la giacenza anche per gli articoli senza movimenti.

Usa LEFT JOIN partendo dai prodotti. COALESCE assegna zero alla gomma che non ha righe nel registro.

Controllo · Quaderno 4 · Penna 2 · Gomma 0

## Trovare prodotti senza movimenti · pg

algoritmi/pg.sql · 88–91

Seleziona gli articoli privi di corrispondenze nel registro.

La sottoquery è correlata al codice. NOT EXISTS evita le ambiguità di NOT IN quando una colonna può contenere valori nulli.

Controllo · 3 · Gomma

## Ricostruire il saldo progressivo · pg

algoritmi/pg.sql · 94–97

Mostra il saldo dopo ogni movimento.

Il frame ROWS include le righe fino a quella corrente. Qui l’identificativo rappresenta l’ordine di registrazione del campione.

Controllo · Quaderno 5 → 4 · Penna 2

## Indicizzare un campo JSONB · pg

algoritmi/pg.sql · 100–100

Crea un indice GIN per le verifiche di contenimento.

L’operatore di contenimento sfrutta una classe diversa dalla ricerca su una proprietà estratta come testo. Valuta il costo delle scritture.

Controllo · Indice ix_atlante_extra

## Cercare per contenimento JSONB · pg

algoritmi/pg.sql · 103–104

Verifica la presenza della proprietà colore nel documento.

La ricerca richiede l’uguaglianza del valore JSON e conserva gli altri attributi del documento.

Controllo · Quaderno e Penna

## Cercare nel testo per radice · pg

algoritmi/pg.sql · 107–109

Cerca la radice pen nel campione.

Verifica la sintassi specifica del motore. Una ricerca sul prefisso di una parola può differire dalla ricerca sul prefisso di tutto il campo.

Controllo · 2 · Penna

## Creare una funzione di ricerca · pg

algoritmi/pg.sql · 112–116

Restituisci le scorte sotto una soglia inclusiva.

La funzione opera con i permessi del chiamante. Il nome della tabella è qualificato per non dipendere dal percorso di ricerca.

Controllo · Funzione scorte_minime

## Richiamare la ricerca sotto soglia · pg

algoritmi/pg.sql · 119–119

Passa zero alla routine appena creata.

La gomma è l’unico elemento esaurito. Prova anche la soglia 2 per includere la penna.

Controllo · 3 · Gomma

## Leggere il piano di esecuzione · pg

algoritmi/pg.sql · 122–123

Esamina come viene cercato il reparto in base alla quantità.

Nel campione piccolo la scansione può costare meno dell’indice. Ripeti il confronto con prove/indice.py su un archivio dedicato.

Controllo · Piano dipendente da dati, statistiche e versione

## Creare la tabella dei prodotti · mysql

algoritmi/mysql.sql · 2–9

Crea la tabella una sola volta nel database di prova vuoto.

Il codice è la chiave primaria. Prezzo e quantità hanno limiti espliciti. Un nome duplicato viola il vincolo univoco.

Controllo · Tabella atlante_prodotti creata

## Inserire il campione iniziale · mysql

algoritmi/mysql.sql · 12–15

Registra tre articoli con prezzo unitario in centesimi.

La gomma ha giacenza zero e permette di provare le ricerche sugli esauriti. Un secondo inserimento degli stessi codici deve fallire.

Controllo · 3 prodotti · 6 pezzi · 12,40 EUR

## Creare un indice composto · mysql

algoritmi/mysql.sql · 18–18

Ordina le chiavi per reparto, pezzi e codice.

La prima colonna viene confrontata per uguaglianza, la seconda per intervallo. Il motore può preferire una scansione su tre righe.

Controllo · Indice ix_atlante_scorte

## Cercare per chiave primaria · mysql

algoritmi/mysql.sql · 21–21

Leggi una singola riga dal codice numerico.

In una console il valore 2 è fissato dal campione. Nel codice applicativo usa il parametro del driver illustrato nella sezione Connessioni.

Controllo · 2 · Penna · 2 pezzi · 120 centesimi

## Cercare per prefisso · mysql

algoritmi/mysql.sql · 24–26

Trova le descrizioni che iniziano per pen.

Il carattere percentuale finale ammette qualsiasi seguito. Per ricerche da input utente il backend rende letterali i caratteri speciali prima di aggiungere il suffisso.

Controllo · 2 · Penna

## Filtrare per reparto e intervallo · mysql

algoritmi/mysql.sql · 29–31

Cerca i prodotti di Scrittura con una giacenza da uno a dieci pezzi.

Gli estremi sono inclusi. L’ordinamento per codice rende stabile il risultato a parità di quantità.

Controllo · 2 · Penna

## Individuare le scorte esaurite · mysql

algoritmi/mysql.sql · 34–34

Seleziona le righe con quantità zero.

La quantità è obbligatoria. Lo zero indica un prodotto conosciuto senza giacenza e si distingue da un articolo inesistente.

Controllo · 3 · Gomma

## Paginare per chiave crescente · mysql

algoritmi/mysql.sql · 37–38

Richiedi due articoli successivi al codice 1.

Il cursore è l’ultimo codice della pagina precedente. Per un ordine non univoco includi anche la chiave primaria nella condizione di ripresa.

Controllo · 2 · Penna, 3 · Gomma

## Calcolare il valore totale · mysql

algoritmi/mysql.sql · 41–43

Moltiplica quantità e prezzo intero e somma i risultati.

Allarga il tipo prima della moltiplicazione. Su un archivio vuoto SUM può restituire NULL. Dimensiona la precisione in base alla dimensione massima del lotto.

Controllo · 3 articoli · 6 pezzi · 1240 centesimi

## Raggruppare le quantità per reparto · mysql

algoritmi/mysql.sql · 46–47

Conta articoli e pezzi per ogni reparto.

COUNT conta anche la gomma esaurita mentre SUM aggiunge zero alla quantità di Scrittura.

Controllo · Carta · 4 pezzi, Scrittura · 2 pezzi

## Cercare una proprietà JSON · mysql

algoritmi/mysql.sql · 50–52

Trova i documenti con colore blu.

Confronta il testo estratto dalla proprietà. Prima di scegliere l’indice osserva l’espressione effettivamente usata dal filtro.

Controllo · 1 · Quaderno, 2 · Penna

## Numerare i prodotti per reparto · mysql

algoritmi/mysql.sql · 55–57

Ordina ogni reparto per quantità decrescente.

Il codice risolve le parità. La numerazione riparte da uno per ciascun reparto senza aggregare le righe.

Controllo · Quaderno 1 · Penna 1 · Gomma 2

## Creare la vista delle disponibilità · mysql

algoritmi/mysql.sql · 60–61

Memorizza una query per gli articoli disponibili.

La vista viene interrogata come una tabella. Esegui CREATE VIEW come comando separato dopo la creazione del campione.

Controllo · SELECT id FROM scorte_disponibili ORDER BY id restituisce 1 e 2

## Evitare il doppio prelievo · mysql

algoritmi/mysql.sql · 64–65

Sottrai tre quaderni solo quando la quantità è sufficiente.

La disponibilità è controllata nella stessa istruzione che modifica la riga. Due richieste concorrenti sul campione aggiornano una riga e zero righe.

Controllo · Un successo · un rifiuto · totale 4,90 EUR

## Ripristinare la quantità del campione · mysql

algoritmi/mysql.sql · 68–68

Ripristina i quattro pezzi solo se il saldo è uno.

Questa istruzione è destinata al campione dopo il collaudo di concorrenza. In un gestionale registra un movimento di rettifica con causale.

Controllo · 4 quaderni · totale 12,40 EUR

## Creare il registro dei movimenti · mysql

algoritmi/mysql.sql · 71–75

Collega le variazioni alla tabella prodotti.

Ogni movimento ha il proprio codice. Il vincolo impedisce riferimenti a prodotti sconosciuti quando le chiavi esterne sono attive.

Controllo · Tabella movimenti_atlante

## Inserire entrate e uscite · mysql

algoritmi/mysql.sql · 78–79

Registra cinque quaderni in entrata, uno in uscita e due penne.

Il delta è positivo per un ingresso e negativo per un’uscita. Il registro del laboratorio è un esempio separato e non aggiorna automaticamente la tabella prodotti.

Controllo · 3 movimenti

## Riconciliare prodotti e movimenti · mysql

algoritmi/mysql.sql · 82–85

Calcola la giacenza anche per gli articoli senza movimenti.

Usa LEFT JOIN partendo dai prodotti. COALESCE assegna zero alla gomma che non ha righe nel registro.

Controllo · Quaderno 4 · Penna 2 · Gomma 0

## Trovare prodotti senza movimenti · mysql

algoritmi/mysql.sql · 88–91

Seleziona gli articoli privi di corrispondenze nel registro.

La sottoquery è correlata al codice. NOT EXISTS evita le ambiguità di NOT IN quando una colonna può contenere valori nulli.

Controllo · 3 · Gomma

## Ricostruire il saldo progressivo · mysql

algoritmi/mysql.sql · 94–97

Mostra il saldo dopo ogni movimento.

Il frame ROWS include le righe fino a quella corrente. Qui l’identificativo rappresenta l’ordine di registrazione del campione.

Controllo · Quaderno 5 → 4 · Penna 2

## Aggiungere un indice FULLTEXT · mysql

algoritmi/mysql.sql · 100–100

Indicizza la colonna nome per la ricerca in modalità booleana.

Verifica lunghezza minima dei termini e parole ignorate. La ricerca MATCH usa le stesse colonne dell’indice.

Controllo · Indice ft_atlante

## Cercare nel testo per radice · mysql

algoritmi/mysql.sql · 103–104

Cerca la radice pen nel campione.

Verifica la sintassi specifica del motore. Una ricerca sul prefisso di una parola può differire dalla ricerca sul prefisso di tutto il campo.

Controllo · 2 · Penna

## Creare una procedura parametrica · mysql

algoritmi/mysql.sql · 107–109

Incapsula il filtro sulla quantità in una procedura.

Esegui il blocco come comando autonomo. I parametri sono valori e non nomi di tabella.

Controllo · Procedura scorte_minime

## Richiamare la ricerca sotto soglia · mysql

algoritmi/mysql.sql · 112–112

Passa zero alla routine appena creata.

La gomma è l’unico elemento esaurito. In MySQL consuma anche gli eventuali risultati successivi prima della prossima query.

Controllo · 3 · Gomma

## Leggere il piano di esecuzione · mysql

algoritmi/mysql.sql · 115–115

Esamina come viene cercato il reparto in base alla quantità.

Nel campione piccolo la scansione può costare meno dell’indice. Ripeti il confronto con prove/indice.py su un archivio dedicato.

Controllo · Piano dipendente da dati, statistiche e versione

## Creare la tabella dei prodotti · sqlserver

algoritmi/sqlserver.sql · 2–9

Crea la tabella una sola volta nel database di prova vuoto.

Il codice è la chiave primaria. Prezzo e quantità hanno limiti espliciti. Un nome duplicato viola il vincolo univoco.

Controllo · Tabella atlante_prodotti creata

## Inserire il campione iniziale · sqlserver

algoritmi/sqlserver.sql · 12–15

Registra tre articoli con prezzo unitario in centesimi.

La gomma ha giacenza zero e permette di provare le ricerche sugli esauriti. Un secondo inserimento degli stessi codici deve fallire.

Controllo · 3 prodotti · 6 pezzi · 12,40 EUR

## Creare un indice composto · sqlserver

algoritmi/sqlserver.sql · 18–18

Ordina le chiavi per reparto, pezzi e codice.

La prima colonna viene confrontata per uguaglianza, la seconda per intervallo. Il motore può preferire una scansione su tre righe.

Controllo · Indice ix_atlante_scorte

## Cercare per chiave primaria · sqlserver

algoritmi/sqlserver.sql · 21–21

Leggi una singola riga dal codice numerico.

In una console il valore 2 è fissato dal campione. Nel codice applicativo usa il parametro del driver illustrato nella sezione Connessioni.

Controllo · 2 · Penna · 2 pezzi · 120 centesimi

## Cercare per prefisso · sqlserver

algoritmi/sqlserver.sql · 24–26

Trova le descrizioni che iniziano per pen.

Il carattere percentuale finale ammette qualsiasi seguito. Per ricerche da input utente il backend rende letterali i caratteri speciali prima di aggiungere il suffisso.

Controllo · 2 · Penna

## Filtrare per reparto e intervallo · sqlserver

algoritmi/sqlserver.sql · 29–31

Cerca i prodotti di Scrittura con una giacenza da uno a dieci pezzi.

Gli estremi sono inclusi. L’ordinamento per codice rende stabile il risultato a parità di quantità.

Controllo · 2 · Penna

## Individuare le scorte esaurite · sqlserver

algoritmi/sqlserver.sql · 34–34

Seleziona le righe con quantità zero.

La quantità è obbligatoria. Lo zero indica un prodotto conosciuto senza giacenza e si distingue da un articolo inesistente.

Controllo · 3 · Gomma

## Paginare per chiave crescente · sqlserver

algoritmi/sqlserver.sql · 37–38

Richiedi due articoli successivi al codice 1.

Il cursore è l’ultimo codice della pagina precedente. Per un ordine non univoco includi anche la chiave primaria nella condizione di ripresa.

Controllo · 2 · Penna, 3 · Gomma

## Calcolare il valore totale · sqlserver

algoritmi/sqlserver.sql · 41–43

Moltiplica quantità e prezzo intero e somma i risultati.

Allarga il tipo prima della moltiplicazione. Su un archivio vuoto SUM può restituire NULL. Dimensiona la precisione in base alla dimensione massima del lotto.

Controllo · 3 articoli · 6 pezzi · 1240 centesimi

## Raggruppare le quantità per reparto · sqlserver

algoritmi/sqlserver.sql · 46–47

Conta articoli e pezzi per ogni reparto.

COUNT conta anche la gomma esaurita mentre SUM aggiunge zero alla quantità di Scrittura.

Controllo · Carta · 4 pezzi, Scrittura · 2 pezzi

## Cercare una proprietà JSON · sqlserver

algoritmi/sqlserver.sql · 50–52

Trova i documenti con colore blu.

Confronta il testo estratto dalla proprietà. Prima di scegliere l’indice osserva l’espressione effettivamente usata dal filtro.

Controllo · 1 · Quaderno, 2 · Penna

## Numerare i prodotti per reparto · sqlserver

algoritmi/sqlserver.sql · 55–57

Ordina ogni reparto per quantità decrescente.

Il codice risolve le parità. La numerazione riparte da uno per ciascun reparto senza aggregare le righe.

Controllo · Quaderno 1 · Penna 1 · Gomma 2

## Creare la vista delle disponibilità · sqlserver

algoritmi/sqlserver.sql · 60–61

Memorizza una query per gli articoli disponibili.

La vista viene interrogata come una tabella. Esegui CREATE VIEW come comando separato dopo la creazione del campione.

Controllo · SELECT id FROM scorte_disponibili ORDER BY id restituisce 1 e 2

## Evitare il doppio prelievo · sqlserver

algoritmi/sqlserver.sql · 64–65

Sottrai tre quaderni solo quando la quantità è sufficiente.

La disponibilità è controllata nella stessa istruzione che modifica la riga. Due richieste concorrenti sul campione aggiornano una riga e zero righe.

Controllo · Un successo · un rifiuto · totale 4,90 EUR

## Ripristinare la quantità del campione · sqlserver

algoritmi/sqlserver.sql · 68–68

Ripristina i quattro pezzi solo se il saldo è uno.

Questa istruzione è destinata al campione dopo il collaudo di concorrenza. In un gestionale registra un movimento di rettifica con causale.

Controllo · 4 quaderni · totale 12,40 EUR

## Creare il registro dei movimenti · sqlserver

algoritmi/sqlserver.sql · 71–75

Collega le variazioni alla tabella prodotti.

Ogni movimento ha il proprio codice. Il vincolo impedisce riferimenti a prodotti sconosciuti quando le chiavi esterne sono attive.

Controllo · Tabella movimenti_atlante

## Inserire entrate e uscite · sqlserver

algoritmi/sqlserver.sql · 78–79

Registra cinque quaderni in entrata, uno in uscita e due penne.

Il delta è positivo per un ingresso e negativo per un’uscita. Il registro del laboratorio è un esempio separato e non aggiorna automaticamente la tabella prodotti.

Controllo · 3 movimenti

## Riconciliare prodotti e movimenti · sqlserver

algoritmi/sqlserver.sql · 82–85

Calcola la giacenza anche per gli articoli senza movimenti.

Usa LEFT JOIN partendo dai prodotti. COALESCE assegna zero alla gomma che non ha righe nel registro.

Controllo · Quaderno 4 · Penna 2 · Gomma 0

## Trovare prodotti senza movimenti · sqlserver

algoritmi/sqlserver.sql · 88–91

Seleziona gli articoli privi di corrispondenze nel registro.

La sottoquery è correlata al codice. NOT EXISTS evita le ambiguità di NOT IN quando una colonna può contenere valori nulli.

Controllo · 3 · Gomma

## Ricostruire il saldo progressivo · sqlserver

algoritmi/sqlserver.sql · 94–97

Mostra il saldo dopo ogni movimento.

Il frame ROWS include le righe fino a quella corrente. Qui l’identificativo rappresenta l’ordine di registrazione del campione.

Controllo · Quaderno 5 → 4 · Penna 2

## Indicizzare solo gli esauriti · sqlserver

algoritmi/sqlserver.sql · 100–100

Crea un indice filtrato sulle quantità a zero.

La colonna inclusa permette di leggere il nome nell’indice. Valuta se la frazione di prodotti esauriti è abbastanza piccola.

Controllo · Indice ix_atlante_esauriti

## Cercare un prefisso Unicode · sqlserver

algoritmi/sqlserver.sql · 103–103

Cerca la radice pen nel campione.

La N indica una costante Unicode. Questo esempio verifica un prefisso del campo e non richiede il servizio Full-Text Search.

Controllo · 2 · Penna

## Creare una procedura parametrica · sqlserver

algoritmi/sqlserver.sql · 106–110

Incapsula il filtro sulla quantità in una procedura.

Esegui il blocco come comando autonomo. I parametri sono valori e non nomi di tabella.

Controllo · Procedura scorte_minime

## Richiamare la ricerca sotto soglia · sqlserver

algoritmi/sqlserver.sql · 113–113

Passa zero alla routine appena creata.

La gomma è l’unico elemento esaurito. Prova anche la soglia 2 per includere la penna.

Controllo · 3 · Gomma

## Confrontare prima e dopo una modifica · sqlserver

algoritmi/sqlserver.sql · 116–117

Restituisci i valori precedente e successivo all’aggiornamento.

Il collaudo annulla questa modifica con rollback. Nella console eseguila solo in una transazione di prova.

Controllo · 0 → 1 · poi rollback

## Saltare una riga e leggere la successiva · sqlserver

algoritmi/sqlserver.sql · 120–121

Ordina per nome e usa il codice per risolvere le parità.

Gli inserimenti fra due pagine possono cambiare gli offset. Per una scansione crescente preferisci la paginazione per chiave.

Controllo · Penna e Quaderno

## Validare i documenti MongoDB · mongo

algoritmi/mongo.py · 6–16

Applica un validatore alla raccolta nuova.

Usa numeri interi per codice e quantità. Il validatore rifiuta valori fuori limite anche quando il client non è il backend del laboratorio.

Controllo · Raccolta prodotti con validatore

## Creare indici per nome, scorta e testo · mongo

algoritmi/mongo.py · 19–23

Definisci un vincolo univoco e indici di ricerca distinti.

La chiave normalizzata serve per il prefisso. L’indice di testo in italiano esegue una ricerca linguistica.

Controllo · Quattro indici applicativi

## Creare il documento di un prodotto · mongo

algoritmi/mongo.py · 26–29

Prepara una copia con chiave normalizzata e identificativo numerico.

Il campo chiave va mantenuto allineato al nome anche nelle modifiche successive. Il documento può includere proprietà annidate.

Controllo · Tre prodotti dopo il caricamento

## Trovare il documento per codice · mongo

algoritmi/mongo.py · 32–33

Usa _id numerico e una proiezione esplicita.

Richiedi solo nome e pezzi. Se il documento manca ricevi None. La stringa 2 e il numero 2 sono chiavi diverse.

Controllo · Penna · 2 pezzi

## Cercare un prefisso letterale · mongo

algoritmi/mongo.py · 36–38

Normalizza il prefisso con la stessa regola usata in scrittura.

La funzione escape tratta i simboli del testo come caratteri letterali. L’ancora iniziale limita la ricerca all’inizio della chiave.

Controllo · PEN trova Penna, .* non trova righe

## Filtrare reparto e quantità in MongoDB · mongo

algoritmi/mongo.py · 41–43

Combina uguaglianza e intervallo chiuso.

L’ordine dei campi segue quello dell’indice composto. La chiave primaria rende stabile l’ordine a parità di quantità.

Controllo · Penna

## Paginare con il codice del documento · mongo

algoritmi/mongo.py · 46–47

Riparti dall’ultimo _id letto.

In questo esempio le chiavi sono numeri progressivi. Se usi ObjectId costruisci il tipo giusto prima della query.

Controllo · Penna e Gomma

## Cercare e ordinare per rilevanza · mongo

algoritmi/mongo.py · 50–53

Interroga l’indice testuale e ordina i documenti per punteggio.

Questa ricerca usa termini e lingua dell’indice. Per la parte iniziale del nome usa il confronto sulla chiave normalizzata.

Controllo · Penna

## Filtrare una proprietà annidata · mongo

algoritmi/mongo.py · 56–57

Leggi il colore del prodotto senza estrarre tutto il documento.

Il punto identifica il percorso nella struttura extra. La proiezione limita i campi restituiti.

Controllo · Quaderno e Penna

## Aggregare il valore dell’inventario · mongo

algoritmi/mongo.py · 60–65

Calcola i centesimi direttamente nella pipeline.

La conversione a intero lungo precede la moltiplicazione. Il valore predefinito gestisce il caso di raccolta vuota.

Controllo · 1240 centesimi

## Aggregare le scorte per reparto · mongo

algoritmi/mongo.py · 68–72

Raggruppa i prodotti usando il nome del reparto.

La fase di ordinamento è esplicita. Il raggruppamento non garantisce da solo un ordine di uscita.

Controllo · Carta 4 · Scrittura 2

## Eseguire un prelievo atomico · mongo

algoritmi/mongo.py · 75–80

Modifica un documento se la giacenza è sufficiente.

Il filtro e il decremento vengono applicati alla stessa riga logica. L’opzione AFTER restituisce il documento aggiornato.

Controllo · Un solo prelievo su due · saldo 4,90 EUR

## Leggere le statistiche della ricerca · mongo

algoritmi/mongo.py · 83–84

Controlla quante righe sono state lette per un prefisso.

Confronta nReturned con totalDocsExamined e totalKeysExamined. Il piano può variare con la dimensione della raccolta.

Controllo · Un documento restituito

## Cercare i documenti con scorta zero · mongo

algoritmi/mongo.py · 87–88

Restituisci solo i nomi degli esauriti e gli identificativi.

Un campo mancante non equivale a zero. Il validatore impone che la quantità sia sempre presente.

Controllo · Gomma

## Numerare i prodotti per reparto · mongo

algoritmi/mongo.py · 91–98

Calcola la posizione del prodotto nella propria categoria.

La numerazione richiede un solo campo di ordinamento. Il documento ordine contiene quantità negata e codice per risolvere le parità.

Controllo · Quaderno 1 · Penna 1 · Gomma 2

## Creare un indice Search sugli hash · redis

algoritmi/cache.py · 5–8

Definisci un indice sugli hash con prefisso atlante.

Il nome è testo, il reparto è un tag e i pezzi sono numerici. Il laboratorio richiede Redis con Search disponibile.

Controllo · Indice ix_atlante

## Creare hash e indici secondari · redis

algoritmi/cache.py · 11–20

Scrivi insieme il prodotto e le chiavi per trovarlo.

Il batch transazionale evita l’interleaving di altri client. Non annulla gli errori delle singole istruzioni. Usalo per l’inserimento iniziale in un archivio vuoto.

Controllo · Un hash, due indici e un insieme per reparto

## Leggere più campi di un hash · redis

algoritmi/cache.py · 23–24

Richiedi nome, pezzi e centesimi per codice.

I valori sono stringhe decodificate e un campo assente produce None. Converti esplicitamente le quantità prima di calcolare.

Controllo · Penna · 2 pezzi · 120 centesimi

## Ricercare un prefisso con un sorted set · redis

algoritmi/cache.py · 27–31

Individua la parte dell’indice che inizia con il testo scelto.

I membri hanno tutti punteggio zero. Il separatore distingue nomi e identificativi. L’estremo superiore usa un byte successivo ai prefissi UTF-8 validi.

Controllo · PEN restituisce il codice 2

## Paginare per punteggio crescente · redis

algoritmi/cache.py · 34–35

Usa il codice come punteggio e riprendi dal successivo.

L’estremo inferiore è esclusivo. La strategia richiede punteggi univoci rappresentabili senza perdita.

Controllo · Codici 2 e 3

## Combinare un tag e un intervallo · redis

algoritmi/cache.py · 38–40

Combina il reparto con i limiti sulla giacenza.

NOCONTENT restituisce le chiavi senza tutto il contenuto. I dati sono letti con il protocollo RESP2 nel client Python.

Controllo · atlante:2

## Trovare parole con un dato prefisso · redis

algoritmi/cache.py · 43–45

Cerca le parole del nome che iniziano per pen.

Il testo di esempio è fisso. Non concatenare direttamente input libero nella grammatica di Search. Per i nomi letterali usa il percorso lessicografico.

Controllo · atlante:2

## Trovare gli articoli di un reparto · redis

algoritmi/cache.py · 48–49

Raccogli i codici di un reparto dal relativo insieme.

L’ordinamento avviene nel client. Per insiemi grandi usa una scansione incrementale e gestisci eventuali ripetizioni.

Controllo · Scrittura · 2 e 3

## Leggere i prezzi con una pipeline · redis

algoritmi/cache.py · 52–57

Raggruppa le letture per ridurre i viaggi di rete.

La pipeline non transazionale non garantisce un’istantanea sotto modifiche concorrenti. Il totale è verificato a scritture terminate.

Controllo · 1240 centesimi

## Controllare e sottrarre in uno script Lua · redis

algoritmi/cache.py · 60–69

Verifica il saldo e sottrai i pezzi in un’unica esecuzione.

Il codice della chiave è separato dagli argomenti. Lo script è breve e restituisce un valore negativo per il rifiuto.

Controllo · Un successo, un rifiuto e 1 quaderno rimasto

## Impostare e controllare la scadenza · redis

algoritmi/cache.py · 72–75

Salva per un minuto il risultato di una lettura.

La copia può essere superata da una modifica prima della scadenza. Invalida la cache quando aggiorni la fonte autorevole.

Controllo · TTL iniziale di circa 60 secondi

## Registrare e recuperare un evento · redis

algoritmi/cache.py · 78–80

Aggiungi un evento allo stream e rileggilo per ID.

Usa lo stesso identificativo ai due estremi della ricerca. Per consumatori durevoli aggiungi gruppi, conferme e un criterio di conservazione.

Controllo · Evento di lettura del prodotto 2

## Cercare i valori numerici uguali a zero · redis

algoritmi/cache.py · 83–85

Scegli un intervallo con estremi zero.

Solo gli articoli con quantità indicizzata uguale a zero entrano nei risultati. Attendi che Search abbia completato l’indicizzazione iniziale.

Controllo · atlante:3

## Scorrere le chiavi del laboratorio · redis

algoritmi/cache.py · 88–89

Scorri le chiavi con prefisso atlante.

COUNT è un suggerimento. Una scansione durante le scritture può restituire duplicati. L’esempio ordina tre elementi in memoria.

Controllo · 3 chiavi

## Creare una tabella con proprietario · supabase

cloud/crea.sql · 3–11

Usa la coppia proprietario e codice come chiave.

Due utenti possono usare lo stesso codice senza condividere la riga. L’identità è derivata dalla sessione.

Controllo · Tabella scorte_atlante

## Separare privilegi SQL e accesso alle righe · supabase

cloud/crea.sql · 13–15

Abilita RLS e limita le operazioni al ruolo autenticato.

Il privilegio concede l’operazione sulla tabella. La policy stabilisce quali righe possono essere coinvolte.

Controllo · Utente anonimo rifiutato

## Impedire il cambio di proprietario · supabase

cloud/crea.sql · 17–20

Controlla sia la riga iniziale sia il valore scritto.

USING limita le righe visibili. WITH CHECK impedisce di trasferire una riga al secondo utente.

Controllo · Cambio proprietario rifiutato

## Indicizzare proprietario e nome · supabase

cloud/crea.sql · 22–23

Crea un indice composto sulla chiave normalizzata.

Verifica il piano prima di attribuire vantaggi all’indice. Un predicato differente o un piccolo campione può indurre una scansione.

Controllo · Indice per proprietario e nome

## Prelevare con una funzione RPC · supabase

cloud/crea.sql · 25–33

Controlla quantità e proprietario nella stessa UPDATE.

La funzione non eleva i privilegi. Un risultato vuoto non distingue fra codice assente, riga non visibile e quantità insufficiente.

Controllo · Un solo prelievo da tre

## Calcolare il totale per utente · supabase

cloud/crea.sql · 35–41

Aggrega le sole righe del proprietario corrente.

La conversione a bigint precede il prodotto. COALESCE evita un totale nullo per un utente senza prodotti.

Controllo · 490 centesimi dopo il prelievo

## Limitare l’esecuzione delle funzioni · supabase

cloud/crea.sql · 43–46

Rimuovi l’accesso implicito del ruolo pubblico.

Concedi l’esecuzione solo al ruolo autenticato. Le funzioni applicano anche la regola per proprietario.

Controllo · Due funzioni riservate agli utenti autenticati

## Cercare un prefisso senza wildcard · supabase

cloud/prefisso.sql · 1–8

Confronta l’inizio della stringa senza interpretare i caratteri SQL.

La funzione restituisce al massimo cinquanta righe. Applica anche i file permessi.sql e concedi.sql prima dell’uso.

Controllo · La percentuale è un carattere letterale

## Creare un bucket privato · supabase

cloud/crea.sql · 49–50

Imposta tipo ammesso e dimensione massima per gli allegati.

Il bucket contiene solo file di testo del laboratorio. Una dimensione limitata non sostituisce la convalida dei contenuti.

Controllo · Bucket inventario-atlante privato

## Proteggere la cartella degli allegati · supabase

cloud/crea.sql · 52–57

Confronta la prima cartella con l’identificativo autenticato.

Applica la stessa condizione in lettura e in scrittura. Il nome della cartella da solo non autorizza il download.

Controllo · Il secondo utente non legge il file

## Aprire il client Supabase locale · supabase

cloud/prova.mjs · 6–11

Usa la chiave pubblicabile del progetto dedicato.

Il laboratorio non persiste la sessione. Non usare una chiave segreta nel client o nel lettore.

Controllo · Client senza sessioni persistenti

## Creare e riautenticare un utente di prova · supabase

cloud/prova.mjs · 17–27

Registra un account sintetico ed esegui una nuova autenticazione.

Il laboratorio locale ha la conferma email disattivata. Il token è assegnato anche a Realtime e non viene stampato.

Controllo · Identità verificata dopo il nuovo accesso

## Leggere i prodotti con il client JS · supabase

cloud/prova.mjs · 35–40

Inserisci il campione e filtra i nomi per prefisso.

La proprietà select elenca solo i campi necessari. Nel test pen è un termine fisso.

Controllo · Penna · 2 pezzi

## Verificare i permessi di due account · supabase

cloud/prova.mjs · 41–45

Controlla la lettura e modifica incrociata con due sessioni distinte.

Una modifica invisibile può restituire zero righe. Il controllo verifica anche inserimento per conto altrui e cambio del proprietario.

Controllo · Nessun trasferimento consentito

## Ricevere variazioni in tempo reale · supabase

cloud/prova.mjs · 49–59

Sottoscrivi le modifiche della tabella pubblicata.

Il canale ascolta gli aggiornamenti. L’attivazione della sottoscrizione può precedere la disponibilità effettiva del flusso Postgres.

Controllo · Canale attivo sul progetto locale

## Controllare la consegna degli eventi · supabase

cloud/prova.mjs · 60–71

Invia due prelievi concorrenti e osserva le due sessioni.

Il test aspetta il flusso iniziale e verifica le notifiche nel suo intervallo di osservazione. Il ritardo non è una garanzia per ambienti ospitati.

Controllo · Un evento al titolare, zero osservati dal secondo account

## Salvare e rimuovere un allegato privato · supabase

cloud/prova.mjs · 74–79

Prova caricamento, download, rifiuto e cancellazione.

Il file di testo ha un nome nel percorso del proprietario. La prova verifica il contenuto effettivamente scaricato.

Controllo · Quaderno

## Autenticare il chiamante della Edge Function · supabase

supabase/functions/riepilogo/index.ts · 2–12

Accetta solo POST e convalida la sessione tramite Auth.

La richiesta alla Data API conserva il token dell’utente. L’endpoint del container è fornito dal runtime Supabase.

Controllo · Accesso anonimo rifiutato

## Chiamare una RPC dalla funzione Edge · supabase

supabase/functions/riepilogo/index.ts · 13–20

Richiedi l’aggregazione con i permessi della sessione.

Un errore della lettura viene distinto da un servizio irraggiungibile. I dettagli interni non vengono inviati al chiamante.

Controllo · Riepilogo del proprietario

## Invocare la funzione con la sessione · supabase

cloud/prova.mjs · 82–85

Verifica la risposta autenticata e la chiamata senza utente.

La somma è espressa in centesimi. Il campione ha già subito il prelievo concorrente.

Controllo · 3 prodotti · 3 pezzi · 490 centesimi

## Rilasciare canali e sessioni · supabase

cloud/prova.mjs · 89–92

Chiudi le sottoscrizioni prima di uscire dalla sessione.

La disconnessione non elimina gli account sintetici. Usa uno stack dedicato ed effimero.

Controllo · Canali rimossi e sessione chiusa

## Connessione Python a SQLite · dbcodice

python/connessioni.py · 17–20, 82–83, 97–103, 67–79

Apri SQLite con sqlite3 e cerca il nome del prodotto 2.

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

    node percorso.mjs sqlite py

Controllo · Penna

## Connessione JavaScript a SQLite · dbcodice

client/leggi.js · 16–22, 9–14

Apri SQLite con node:sqlite e cerca il nome del prodotto 2.

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

    node percorso.mjs sqlite js

Controllo · Penna

## Connessione TypeScript a SQLite · dbcodice

client/leggi.ts · 18–24, 9–16

Apri SQLite con node:sqlite e cerca il nome del prodotto 2.

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

    node percorso.mjs sqlite ts

Controllo · Penna

## Connessione C# a SQLite · dbcodice

csharp/Program.cs · 15–19, 41–53

Apri SQLite con Microsoft.Data.Sqlite e cerca il nome del prodotto 2.

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

    node percorso.mjs sqlite cs

Controllo · Penna

## Connessione Rust a SQLite · dbcodice

rust/src/main.rs · 14–21

Apri SQLite con SQLx SQLite e cerca il nome del prodotto 2.

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

    node percorso.mjs sqlite rust

Controllo · Penna

## Connessione C++ a SQLite · dbcodice

cpp/sql.cpp · 20–22, 39–46, 71–85

Apri SQLite con Qt SQL QSQLITE e cerca il nome del prodotto 2.

Ogni connessione Qt SQL resta nel proprio thread. Distruggi i cursori prima di removeDatabase. I puntatori ai driver nativi sono gestiti con unique_ptr e un distruttore specifico.

    node percorso.mjs sqlite cpp

Controllo · Penna

## Connessione Python a PostgreSQL · dbcodice

python/connessioni.py · 23–26, 82–83, 97–103, 67–79

Apri PostgreSQL con psycopg e cerca il nome del prodotto 2.

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

    node percorso.mjs pg py

Controllo · Penna

## Connessione JavaScript a PostgreSQL · dbcodice

client/leggi.js · 24–31, 9–14

Apri PostgreSQL con pg e cerca il nome del prodotto 2.

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

    node percorso.mjs pg js

Controllo · Penna

## Connessione TypeScript a PostgreSQL · dbcodice

client/leggi.ts · 26–33, 9–16

Apri PostgreSQL con pg e cerca il nome del prodotto 2.

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

    node percorso.mjs pg ts

Controllo · Penna

## Connessione C# a PostgreSQL · dbcodice

csharp/Program.cs · 21–26, 41–53

Apri PostgreSQL con Npgsql e cerca il nome del prodotto 2.

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

    node percorso.mjs pg cs

Controllo · Penna

## Connessione Rust a PostgreSQL · dbcodice

rust/src/main.rs · 23–32

Apri PostgreSQL con SQLx Postgres e cerca il nome del prodotto 2.

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

    node percorso.mjs pg rust

Controllo · Penna

## Connessione C++ a PostgreSQL · dbcodice

cpp/sql.cpp · 30–34, 39–46, 71–85

Apri PostgreSQL con Qt SQL QPSQL e cerca il nome del prodotto 2.

Ogni connessione Qt SQL resta nel proprio thread. Distruggi i cursori prima di removeDatabase. I puntatori ai driver nativi sono gestiti con unique_ptr e un distruttore specifico.

    node percorso.mjs pg cpp

Controllo · Penna

## Connessione Python a MySQL · dbcodice

python/connessioni.py · 29–33, 82–83, 97–103, 67–79

Apri MySQL con mysql.connector e cerca il nome del prodotto 2.

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

    node percorso.mjs mysql py

Controllo · Penna

## Connessione JavaScript a MySQL · dbcodice

client/leggi.js · 33–39, 9–14

Apri MySQL con mysql2/promise e cerca il nome del prodotto 2.

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

    node percorso.mjs mysql js

Controllo · Penna

## Connessione TypeScript a MySQL · dbcodice

client/leggi.ts · 35–41, 9–16

Apri MySQL con mysql2/promise e cerca il nome del prodotto 2.

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

    node percorso.mjs mysql ts

Controllo · Penna

## Connessione C# a MySQL · dbcodice

csharp/Program.cs · 28–33, 41–53

Apri MySQL con MySqlConnector e cerca il nome del prodotto 2.

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

    node percorso.mjs mysql cs

Controllo · Penna

## Connessione Rust a MySQL · dbcodice

rust/src/main.rs · 34–42

Apri MySQL con SQLx MySQL e cerca il nome del prodotto 2.

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

    node percorso.mjs mysql rust

Controllo · Penna

## Connessione C++ a MySQL · dbcodice

cpp/sql.cpp · 30–34, 39–46, 71–85

Apri MySQL con Qt SQL QMYSQL e cerca il nome del prodotto 2.

Ogni connessione Qt SQL resta nel proprio thread. Distruggi i cursori prima di removeDatabase. I puntatori ai driver nativi sono gestiti con unique_ptr e un distruttore specifico.

    node percorso.mjs mysql cpp

Controllo · Penna

## Connessione Python a SQL Server · dbcodice

python/connessioni.py · 36–42, 82–83, 97–103, 67–79

Apri SQL Server con pyodbc e cerca il nome del prodotto 2.

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

    node percorso.mjs sqlserver py

Controllo · Penna

## Connessione JavaScript a SQL Server · dbcodice

client/leggi.js · 41–50, 9–14

Apri SQL Server con msnodesqlv8 e cerca il nome del prodotto 2.

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

    node percorso.mjs sqlserver js

Controllo · Penna

## Connessione TypeScript a SQL Server · dbcodice

client/leggi.ts · 43–52, 9–16

Apri SQL Server con msnodesqlv8 e cerca il nome del prodotto 2.

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

    node percorso.mjs sqlserver ts

Controllo · Penna

## Connessione C# a SQL Server · dbcodice

csharp/Program.cs · 35–39, 41–53

Apri SQL Server con Microsoft.Data.SqlClient e cerca il nome del prodotto 2.

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

    node percorso.mjs sqlserver cs

Controllo · Penna

## Connessione Rust a SQL Server · dbcodice

rust/src/main.rs · 44–56

Apri SQL Server con odbc-api e cerca il nome del prodotto 2.

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

    node percorso.mjs sqlserver rust

Controllo · Penna

## Connessione C++ a SQL Server · dbcodice

cpp/sql.cpp · 24–28, 39–46, 71–85

Apri SQL Server con Qt SQL QODBC e cerca il nome del prodotto 2.

Ogni connessione Qt SQL resta nel proprio thread. Distruggi i cursori prima di removeDatabase. I puntatori ai driver nativi sono gestiti con unique_ptr e un distruttore specifico.

    node percorso.mjs sqlserver cpp

Controllo · Penna

## Connessione Python a MongoDB · dbcodice

python/connessioni.py · 45–47, 87–89, 67–79

Apri MongoDB con pymongo e cerca il nome del prodotto 2.

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

    node percorso.mjs mongo py

Controllo · Penna

## Connessione JavaScript a MongoDB · dbcodice

client/leggi.js · 52–60, 9–14

Apri MongoDB con mongodb e cerca il nome del prodotto 2.

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

    node percorso.mjs mongo js

Controllo · Penna

## Connessione TypeScript a MongoDB · dbcodice

client/leggi.ts · 54–62, 9–16

Apri MongoDB con mongodb e cerca il nome del prodotto 2.

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

    node percorso.mjs mongo ts

Controllo · Penna

## Connessione C# a MongoDB · dbcodice

csharp/Program.cs · 55–66

Apri MongoDB con MongoDB.Driver e cerca il nome del prodotto 2.

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

    node percorso.mjs mongo cs

Controllo · Penna

## Connessione Rust a MongoDB · dbcodice

rust/src/main.rs · 58–67

Apri MongoDB con mongodb e cerca il nome del prodotto 2.

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

    node percorso.mjs mongo rust

Controllo · Penna

## Connessione C++ a MongoDB · dbcodice

cpp/nosql.cpp · 32–45, 46–56

Apri MongoDB con libmongoc e cerca il nome del prodotto 2.

Ogni connessione Qt SQL resta nel proprio thread. Distruggi i cursori prima di removeDatabase. I puntatori ai driver nativi sono gestiti con unique_ptr e un distruttore specifico.

    node percorso.mjs mongo cpp

Controllo · Penna

## Connessione Python a Redis · dbcodice

python/connessioni.py · 50–52, 90–91, 67–79

Apri Redis con redis e cerca il nome del prodotto 2.

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

    node percorso.mjs redis py

Controllo · Penna

## Connessione JavaScript a Redis · dbcodice

client/leggi.js · 62–69, 9–14

Apri Redis con redis e cerca il nome del prodotto 2.

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

    node percorso.mjs redis js

Controllo · Penna

## Connessione TypeScript a Redis · dbcodice

client/leggi.ts · 64–71, 9–16

Apri Redis con redis e cerca il nome del prodotto 2.

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

    node percorso.mjs redis ts

Controllo · Penna

## Connessione C# a Redis · dbcodice

csharp/Program.cs · 68–75

Apri Redis con StackExchange.Redis e cerca il nome del prodotto 2.

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

    node percorso.mjs redis cs

Controllo · Penna

## Connessione Rust a Redis · dbcodice

rust/src/main.rs · 69–74

Apri Redis con redis e cerca il nome del prodotto 2.

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

    node percorso.mjs redis rust

Controllo · Penna

## Connessione C++ a Redis · dbcodice

cpp/nosql.cpp · 15–25

Apri Redis con hiredis e cerca il nome del prodotto 2.

Ogni connessione Qt SQL resta nel proprio thread. Distruggi i cursori prima di removeDatabase. I puntatori ai driver nativi sono gestiti con unique_ptr e un distruttore specifico.

    node percorso.mjs redis cpp

Controllo · Penna

## Connessione Python a Supabase · dbcodice

python/connessioni.py · 55–58, 92–96, 67–79

Apri Supabase con httpx e cerca il nome del prodotto 2.

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

    node percorso.mjs supabase py

Controllo · Penna

## Connessione JavaScript a Supabase · dbcodice

client/leggi.js · 71–80, 9–14

Apri Supabase con fetch e cerca il nome del prodotto 2.

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

    node percorso.mjs supabase js

Controllo · Penna

## Connessione TypeScript a Supabase · dbcodice

client/leggi.ts · 73–82, 9–16

Apri Supabase con fetch e cerca il nome del prodotto 2.

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

    node percorso.mjs supabase ts

Controllo · Penna

## Connessione C# a Supabase · dbcodice

csharp/Program.cs · 77–86

Apri Supabase con HttpClient e cerca il nome del prodotto 2.

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

    node percorso.mjs supabase cs

Controllo · Penna

## Connessione Rust a Supabase · dbcodice

rust/src/main.rs · 76–84

Apri Supabase con reqwest e cerca il nome del prodotto 2.

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

    node percorso.mjs supabase rust

Controllo · Penna

## Connessione C++ a Supabase · dbcodice

cpp/sql.cpp · 48–55, 56–69

Apri Supabase con Qt Network e cerca il nome del prodotto 2.

Ogni connessione Qt SQL resta nel proprio thread. Distruggi i cursori prima di removeDatabase. I puntatori ai driver nativi sono gestiti con unique_ptr e un distruttore specifico.

    node percorso.mjs supabase cpp

Controllo · Penna

## Chiudere le connessioni anche dopo un errore · dbcodice

python/connessioni.py · 67–79

Raggruppa commit, rollback e chiusura in un gestore.

Il blocco finally chiude ogni driver. Per gli archivi non relazionali la gestione della transazione varia con il motore.

## Cercare in MongoDB, Redis e Supabase · dbcodice

python/connessioni.py · 86–96

Recupera un singolo valore da tre tipi di archivio.

Usa un documento filtro, un campo hash o i parametri della Data API. Restituisci None quando manca la riga.

## Leggere la riga con un parametro SQL · dbcodice

python/connessioni.py · 97–103

Usa il segnaposto previsto dal driver e passa il dato a parte.

Solo il segnaposto proviene dalla configurazione del motore. Il codice non viene inserito nel testo SQL.

## Proteggere il backend FastAPI locale · dbcodice

python/server.py · 13–24

Richiedi la chiave su tutte le operazioni del laboratorio.

La configurazione del motore arriva dal processo. La chiave temporanea non è una gestione multiutente delle identità.

## Convalidare un articolo prima di scrivere · dbcodice

python/server.py · 27–40

Controlla tipo, limiti, campi ammessi e nome.

I limiti comuni permettono il confronto dei driver. Il costo è in centesimi interi e il codice entra in un intero con segno a 32 bit.

## Gestire un archivio non disponibile · dbcodice

python/server.py · 43–50

Evita di inoltrare dettagli del driver nella risposta HTTP.

Lo stato 503 segnala l’impossibilità di completare la lettura. In un servizio reale registra il contesto senza credenziali.

## Esporre la lettura in FastAPI · dbcodice

python/server.py · 53–59

Apri la connessione per la durata della richiesta.

Un prodotto non trovato restituisce 404. La funzione sincrona usa i driver Python nel pool di thread di FastAPI.

## Esporre la ricerca per prefisso · dbcodice

python/server.py · 62–67

Convalida il filtro prima di passarlo al motore.

Il server rifiuta input vuoti e caratteri di controllo. La ricerca è limitata a cinquanta risultati.

## Esporre la creazione in FastAPI · dbcodice

python/server.py · 70–77

Scrivi un record usando la configurazione selezionata.

Una chiave ripetuta dà 409. Una richiesta con un valore fuori dai limiti viene respinta prima della transazione.

## Costruire una INSERT parametrizzata · dbcodice

python/scrittura.py · 18–24

Prepara la stessa riga per i quattro motori SQL.

Il numero dei marcatori dipende dai campi. I valori sono una tupla separata dal testo.

## Distinguere chiave duplicata e guasto · dbcodice

python/scrittura.py · 25–34

Esamina i codici di unicità dei driver.

Non tutti gli errori di integrità sono duplicati. Propaga gli errori non riconosciuti per non falsare il risultato.

## Inserire un hash senza sostituire la chiave · dbcodice

python/scrittura.py · 37–50

Verifica l’esistenza e prepara gli indici nella stessa operazione.

Lo script richiede le strutture del campione. In Redis il vincolo riguarda il codice e non il nome del prodotto.

## Creare un documento dal modello HTTP · dbcodice

python/scrittura.py · 58–65

Mappa l’identificativo del modello sul campo _id.

Mantieni anche la chiave normalizzata usata dalla ricerca. DuplicateKeyError diventa conflitto.

## Inserire con la Data API di Supabase · dbcodice

python/scrittura.py · 66–70

Invia il corpo con la sessione configurata.

Il proprietario viene ricavato da auth.uid nel database. Il client non imposta il proprietario.

## Rendere letterali i caratteri di LIKE · dbcodice

python/scrittura.py · 75–89

Separa la gestione della sintassi SQL da quella dei caratteri jolly.

Il parametro protegge la sintassi. L’escape impedisce che una percentuale cercata nel nome corrisponda a qualsiasi testo.

## Cercare lo stesso prefisso in tre motori · dbcodice

python/scrittura.py · 95–107

Applica a ogni sistema la sua ricerca letterale.

La pagina Redis è estratta in ordine lessicografico e riordinata per codice nel client. Oltre cinquanta risultati può differire dalla pagina SQL.

## Esporre la query nel server Node.js · dbcodice

client/server.ts · 5–19

Il server TypeScript importa la funzione del client diretto.

Accetta solo GET e un percorso numerico. La risposta distingue codice inesistente ed errore del driver.

## Esporre la query con ASP.NET Core · dbcodice

csharp/Program.cs · 106–120

Usa il medesimo metodo del programma C# da una Minimal API.

Il vincolo sulla rotta richiede un valore positivo. Questo servizio dimostrativo espone solo la lettura locale.

## Selezionare il driver nel servizio Axum · dbcodice

rust/src/main.rs · 100–108

Scegli il driver senza ricevere stringhe di connessione dal chiamante.

ODBC e Redis sono sincroni in questo esempio. spawn_blocking isola il lavoro dal runtime asincrono.

## Tradurre il risultato Rust in una risposta · dbcodice

rust/src/main.rs · 110–118

Converti la presenza del dato in stato HTTP e JSON.

Distingui la chiave assente da un errore del motore. L’API non restituisce il messaggio interno del driver.

## Provare creazione e ricerca fra backend · dbcodice

prove/http.mjs · 17–31

Crea un prodotto tramite FastAPI e rileggilo dagli altri servizi.

La prova usa un nome con apostrofo, percentuale e trattino basso. Il campo serve a individuare ricerche più ampie del previsto.

## Provare due scritture concorrenti · dbcodice

prove/sql.py · 98–109

Sincronizza due connessioni distinte sullo stesso articolo.

Confronta le righe aggiornate e il valore riletto. La prova ripristina il campione dopo il controllo.

## Provare un rollback reale · dbcodice

prove/sql.py · 79–90

Crea una nuova riga e provoca un conflitto sulla seconda.

La riapertura conferma che la prima riga del lotto non è rimasta nel database. Il test richiede un archivio dedicato.

## Collegare PySide6 a FastAPI per la ricerca · dbcodice

python/finestra.py · 11–16

Leggi tramite FastAPI da PostgreSQL, MySQL, SQLite, SQL Server, Redis, MongoDB o Supabase.

La finestra usa la stessa API sui sette motori. Le credenziali del database rimangono nel processo server.

Controllo · PEN → Penna

## Inviare il prefisso senza bloccare la vista · dbcodice

python/finestra.py · 23–34

Prepara il filtro PEN e avvia la lettura asincrona.

Disabilita il comando finché arriva la risposta. Il timeout impedisce di attendere indefinitamente una lettura senza progressi.

Controllo · PEN → Penna

## Controllare la risposta prima di mostrarla · dbcodice

python/finestra.py · 38–52

Controlla stato, struttura delle righe e tipo del nome.

Sostituisci i dati solo dopo il controllo. Il blocco finally rilascia la risposta e riattiva il comando.

Controllo · PEN → Penna

## Provare la ricerca con Invio in PySide6 · dbcodice

python/finestra.py · 58–67

Collega Invio e il pulsante allo stesso gestore.

Il collaudo usa il controllo reale senza visualizzare la finestra sullo schermo. Controlla la riga Penna restituita da ogni motore.

Controllo · PEN → Penna
