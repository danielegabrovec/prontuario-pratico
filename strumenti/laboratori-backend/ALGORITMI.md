# Laboratorio Backend · sorgenti

Apri LEGGIMI.md prima di eseguire le operazioni in un ambiente temporaneo.

## Collegare Django a SQLite · django

[python/servizio_django.py](python/servizio_django.py) · 8–15

Specifica il file già creato e un tempo massimo per il blocco.

IMMEDIATE acquisisce il diritto di scrittura all’apertura della transazione atomica e riduce i conflitti durante il passaggio da lettura a scrittura.

## Mappare una tabella con Django ORM · django

[python/servizio_django.py](python/servizio_django.py) · 22–32

Associa il modello alla tabella articoli con la sua chiave primaria.

managed=False lascia la creazione dello schema al laboratorio e permette le normali operazioni sui record.

## Registrare rotte e applicazione WSGI · django

[python/servizio_django.py](python/servizio_django.py) · 83–84

Usa due percorsi, uno per la raccolta e uno per il singolo articolo.

Il convertitore int passa il codice come intero alla vista.

## Controllare X-Laboratorio nella vista Django · django

[python/regole.py](python/regole.py) · 28–31

Confronta l’intestazione con la chiave temporanea del processo.

La stessa funzione viene usata da Flask e rifiuta con 401 sia la chiave assente sia quella errata.

## Filtrare e ordinare con QuerySet · django

[python/servizio_django.py](python/servizio_django.py) · 35–36

Restringi le righe per quantità e codice prima di applicare il criterio testuale.

L’ordine crescente rende il cursore ripetibile a dati invariati.

## Leggere un articolo per chiave primaria · django

[python/servizio_django.py](python/servizio_django.py) · 39–40

Restituisci un dizionario pronto per JSON oppure None.

Il codice applicativo trasforma l’assenza in 404 senza intercettare errori di connessione.

## Inserire e riconoscere una chiave duplicata · django

[python/servizio_django.py](python/servizio_django.py) · 43–50

Esegui create nella transazione e intercetta IntegrityError fuori dal blocco.

Dopo il rollback verifica se il codice esiste prima di rispondere 409.

## Aggiornare con Django ORM e If-Match · django

[python/servizio_django.py](python/servizio_django.py) · 53–57

Usa codice e versione nello stesso filtro SQL.

Se il conteggio è zero la bozza non è più attuale e il servizio restituisce 412.

## Cancellare solo la versione letta in Django · django

[python/servizio_django.py](python/servizio_django.py) · 60–64

Filtra prima di cancellare e controlla il contatore restituito da delete.

Il campione non include cancellazioni a cascata che aumenterebbero il totale.

## Restituire JsonResponse con ETag · django

[python/servizio_django.py](python/servizio_django.py) · 67–80

Le liste richiedono safe=False e il singolo prodotto espone una versione fra virgolette.

Dopo DELETE invia 204 senza corpo e impedisci la memorizzazione della risposta.

## Configurare Flask, SQLite e SQLAlchemy · flask

[python/servizio_flask.py](python/servizio_flask.py) · 9–16

Crea un motore per il processo e registra l’attivazione dei vincoli per ogni nuova connessione.

URL.create accetta il percorso del file separatamente dalla sintassi dell’URL.

## Descrivere la tabella con Mapped · flask

[python/servizio_flask.py](python/servizio_flask.py) · 23–32

Indica i tipi dei campi e la chiave primaria nel modello.

Esporta esplicitamente le cinque proprietà pubbliche invece di serializzare lo stato interno della sessione.

## Associare metodi e URL in Flask · flask

[python/servizio_flask.py](python/servizio_flask.py) · 77–82

La raccolta riceve GET e POST, la risorsa riceve GET, PUT e DELETE.

Consegna al dominio il metodo, i parametri e una funzione che legge il corpo solo se richiesto.

## Autorizzare prima della lettura in Flask · flask

[python/regole.py](python/regole.py) · 74–84

Controlla la chiave all’ingresso della funzione comune.

Anche una richiesta di sola lettura deve superare il controllo prima di interrogare il database.

## Comporre select e filtri SQLAlchemy · flask

[python/servizio_flask.py](python/servizio_flask.py) · 35–38

Applica la soglia dell’ID e l’intervallo di quantità nella query.

Trasforma ogni entità in dati indipendenti mentre la sessione è ancora aperta.

## Recuperare un record con Session.get · flask

[python/servizio_flask.py](python/servizio_flask.py) · 41–44

Passa il tipo mappato e la chiave alla sessione.

Estrai i valori prima della chiusura per non dover riaprire la connessione durante la risposta.

## Salvare con commit e rollback automatici · flask

[python/servizio_flask.py](python/servizio_flask.py) · 47–54

Alla fine del blocco SQLAlchemy tenta il commit.

Se la chiave esiste già, verifica il conflitto dopo l’uscita dalla transazione fallita.

## Scrivere una bozza con SQLAlchemy · flask

[python/servizio_flask.py](python/servizio_flask.py) · 57–61

Costruisci un UPDATE con la versione letta e non modificare l’ID.

Il conteggio delle righe distingue un aggiornamento valido da una bozza superata.

## Eliminare con una condizione sulla versione · flask

[python/servizio_flask.py](python/servizio_flask.py) · 64–68

Esegui DELETE dentro una transazione breve.

Se un altro client ha già aggiornato il prodotto il filtro non trova righe e la richiesta è rifiutata.

## Impostare ETag nel JSON di Flask · flask

[python/servizio_flask.py](python/servizio_flask.py) · 83–90

Passa il token senza virgolette a set_etag, che prepara l’intestazione.

Quando l’operazione è una cancellazione riuscita restituisci un corpo vuoto.

## Collegare Spring Boot a SQLite con JDBC · spring

[spring/src/main/java/it/prontuario/Inventario.java](spring/src/main/java/it/prontuario/Inventario.java) · 12–24

Apri in lettura e scrittura un file esistente e abilita le chiavi esterne.

Il pool limita le connessioni, ma SQLite ammette comunque un solo scrittore alla volta.

## Mappare una riga SQL su un record Java · spring

[spring/src/main/java/it/prontuario/Deposito.java](spring/src/main/java/it/prontuario/Deposito.java) · 9–17

Centralizza la proiezione delle cinque colonne e leggi i valori per nome.

La stessa funzione costruisce gli oggetti per la lista e per il dettaglio.

## Associare il controller alla risorsa REST · spring

[spring/src/main/java/it/prontuario/Risorsa.java](spring/src/main/java/it/prontuario/Risorsa.java) · 8–12

Assegna il percorso comune alla classe e inietta il deposito nel costruttore.

I metodi aggiungono soltanto la parte specifica della rotta.

## Filtrare le richieste prima del controller · spring

[spring/src/main/java/it/prontuario/Accesso.java](spring/src/main/java/it/prontuario/Accesso.java) · 17–27

Imposta no-store e confronta i byte della chiave temporanea.

In assenza di credenziali interrompi la catena prima che venga aperta una transazione.

## Scorrere una ricerca con JdbcTemplate · spring

[spring/src/main/java/it/prontuario/Deposito.java](spring/src/main/java/it/prontuario/Deposito.java) · 19–24

Lega cursore e soglie con parametri separati.

Applica la corrispondenza testuale prima del limite e chiudi lo stream anche quando hai già abbastanza risultati.

## Recuperare una riga con JdbcTemplate · spring

[spring/src/main/java/it/prontuario/Deposito.java](spring/src/main/java/it/prontuario/Deposito.java) · 26–29

La chiave primaria seleziona al massimo una riga.

Se lo stream è vuoto solleva un rifiuto 404 invece di restituire un oggetto con campi fittizi.

## Inserire senza sostituire una riga esistente · spring

[spring/src/main/java/it/prontuario/Deposito.java](spring/src/main/java/it/prontuario/Deposito.java) · 31–37

Ignora esclusivamente il conflitto sulla chiave primaria.

Il metodo distingue il nuovo inserimento dal duplicato attraverso il numero di righe scritte.

## Aggiornare con una transazione Spring · spring

[spring/src/main/java/it/prontuario/Deposito.java](spring/src/main/java/it/prontuario/Deposito.java) · 39–45

Usa la vecchia versione nella clausola WHERE e la nuova nel SET.

L’eccezione applicativa è unchecked e interrompe la transazione se il conteggio non è uno.

## Proteggere DELETE con JDBC · spring

[spring/src/main/java/it/prontuario/Deposito.java](spring/src/main/java/it/prontuario/Deposito.java) · 47–51

Associa due parametri alla cancellazione e conta le righe.

Dopo la ricreazione dello stesso ID il token della vecchia riga non è più valido.

## Inviare una risposta HTTP con ETag in Java · spring

[spring/src/main/java/it/prontuario/Risorsa.java](spring/src/main/java/it/prontuario/Risorsa.java) · 14–16

Costruisci la risposta a partire dal record scritto o letto.

Il costruttore HTTP prepara il validatore di versione e il convertitore JSON serializza il corpo.

## Aprire SQLite nella configurazione Laravel · laravel

[laravel/config/database.php](laravel/config/database.php) · 2–13

Usa un percorso fornito dal processo e abilita i vincoli.

busy_timeout è espresso in millisecondi, quindi 5000 corrisponde a cinque secondi.

## Mappare gli articoli con Eloquent · laravel

[laravel/app/Articolo.php](laravel/app/Articolo.php) · 6–18

La tabella non usa i timestamp automatici e l’ID è assegnato dal chiamante.

Limita sia i campi assegnabili sia quelli restituiti e conserva i numeri come interi.

## Definire le rotte API in Laravel · laravel

[laravel/public/index.php](laravel/public/index.php) · 16–28

Registra le cinque operazioni con verbi distinti.

whereNumber restringe il segmento del codice e il middleware è comune a tutte le richieste.

## Proteggere le rotte con un middleware Laravel · laravel

[laravel/app/Accesso.php](laravel/app/Accesso.php) · 9–16

Ferma la richiesta quando la chiave manca o è errata.

Il laboratorio usa una credenziale di servizio locale e non gestisce identità personali.

## Scorrere i risultati Eloquent per cursore · laravel

[laravel/app/Risorsa.php](laravel/app/Risorsa.php) · 15–23

Restringi prima l’intervallo di quantità e ordina per ID.

Applica il limite alle corrispondenze e reindicizza l’elenco per produrre un array JSON.

## Trovare per ID o rispondere 404 · laravel

[laravel/app/Risorsa.php](laravel/app/Risorsa.php) · 25–29

Rifiuta un ID fuori intervallo prima della query.

Se il codice è valido e non esiste, Laravel trasforma l’eccezione del modello nella risposta di risorsa assente.

## Creare un modello dentro una transazione · laravel

[laravel/app/Risorsa.php](laravel/app/Risorsa.php) · 31–40

Dopo la validazione usa create nella transazione e intercetta il conflitto univoco.

La risposta di creazione include il prodotto e la sua prima versione.

## Aggiornare con Eloquent e If-Match · laravel

[laravel/app/Risorsa.php](laravel/app/Risorsa.php) · 42–52

Confronta prima ID del corpo e percorso.

Vincola poi il comando al token atteso e restituisci la versione nuova soltanto dopo il commit.

## Cancellare una riga Eloquent in sicurezza · laravel

[laravel/app/Risorsa.php](laravel/app/Risorsa.php) · 54–63

La condizione SQL contiene anche la versione.

Un conteggio diverso da uno interrompe la transazione e impedisce di confermare una cancellazione mai avvenuta.

## Restituire il modello Laravel con ETag · laravel

[laravel/app/Risorsa.php](laravel/app/Risorsa.php) · 10–13

Serializza solo le proprietà visibili e usa come ETag la versione dell’articolo.

Dopo il salvataggio il client sostituisce la copia precedente del token.

## Controllare il file prima di aprire il database · http

[python/regole.py](python/regole.py) · 21–25

Parti da un file già creato con le tabelle del laboratorio.

Una directory errata deve interrompere l’avvio invece di creare un archivio vuoto per errore.

## Distinguere If-Match assente e malformato · http

[python/regole.py](python/regole.py) · 34–40

In questo contratto l’assenza del token produce 428 e il formato sbagliato 400.

La verifica della versione sul database avviene solo dopo questi controlli.

## Validare un articolo JSON in Python · http

[python/regole.py](python/regole.py) · 43–56

Rifiuta campi inattesi, valori booleani scambiati per interi e prezzi fuori intervallo.

La chiave di versione viene generata sul server e non è accettata nel corpo.

## Verificare soglie e cursore prima della query · http

[python/regole.py](python/regole.py) · 59–71

Tratta separatamente filtro di testo e numeri.

Il limite accettato è da 1 a 100 e il cursore indica l’ultimo ID già mostrato.

## Associare il metodo alla modifica richiesta · http

[python/regole.py](python/regole.py) · 85–99

Separa DELETE dai comandi con corpo JSON.

Per una PUT confronta l’ID con il percorso e invia la versione attesa al deposito.

## Controllare i parametri HTTP in Java · spring

[spring/src/main/java/it/prontuario/Filtro.java](spring/src/main/java/it/prontuario/Filtro.java) · 16–24

Accetta solo i quattro modi documentati.

Limita la dimensione della pagina e rifiuta il minimo maggiore del massimo prima di aprire lo stream.

## Cercare per prefisso, testo o parole in Java · spring

[spring/src/main/java/it/prontuario/Filtro.java](spring/src/main/java/it/prontuario/Filtro.java) · 26–38

Scomponi i caratteri accentati prima di confrontare le stringhe.

Con il criterio contiene i simboli % e _ restano letterali.

## Calcolare la distanza di Levenshtein in Java · spring

[spring/src/main/java/it/prontuario/Filtro.java](spring/src/main/java/it/prontuario/Filtro.java) · 40–52

Calcola le distanze con due righe di memoria e confronta punti di codice.

Il laboratorio accetta al massimo una modifica per la ricerca simile.

## Validare una richiesta JSON con un record · spring

[spring/src/main/java/it/prontuario/Articolo.java](spring/src/main/java/it/prontuario/Articolo.java) · 13–23

Accetta le quattro chiavi previste e controlla i limiti prima di creare il record.

La versione viene generata a ogni creazione e modifica.

## Verificare il formato dell’ETag in Java · spring

[spring/src/main/java/it/prontuario/Articolo.java](spring/src/main/java/it/prontuario/Articolo.java) · 25–29

Il laboratorio accetta un solo token forte di 32 cifre esadecimali.

Mantieni le virgolette durante il trasporto ed eliminale solo dopo la verifica.

## Collegare richiesta PUT e transazione Spring · spring

[spring/src/main/java/it/prontuario/Risorsa.java](spring/src/main/java/it/prontuario/Risorsa.java) · 36–43

Il controller legge corpo, ID e If-Match da tre origini distinte.

Solo il deposito esegue la scrittura e soltanto dopo viene costruita la risposta.

## Tradurre un rifiuto in risposta HTTP Spring · spring

[spring/src/main/java/it/prontuario/Risorsa.java](spring/src/main/java/it/prontuario/Risorsa.java) · 53–56

Mappa l’eccezione applicativa sullo stato previsto dal contratto.

Il client può distinguere un conflitto da un errore di validazione.

## Validare le proprietà prima di usare Eloquent · laravel

[laravel/app/Regole.php](laravel/app/Regole.php) · 9–21

Accetta soltanto un codice, un nome, la quantità e il prezzo in centesimi.

Rifiuta una quantità numerica inviata come stringa per evitare conversioni implicite.

## Estrarre If-Match in PHP · laravel

[laravel/app/Regole.php](laravel/app/Regole.php) · 23–29

Controlla il formato dell’intera intestazione prima di rimuovere le virgolette.

Il valore viene passato come parametro al filtro Eloquent.

## Validare filtri e paginazione in Laravel · laravel

[laravel/app/Regole.php](laravel/app/Regole.php) · 31–45

Confronta le quantità dopo la conversione in interi.

Mantieni separati il limite di pagina e il massimo numero di pezzi consentito.

## Cercare parole e lettere accentate in PHP · laravel

[laravel/app/Regole.php](laravel/app/Regole.php) · 54–64

Usa intl per scomporre il testo e mbstring per la conversione in minuscolo.

Il nome scritto nel database non viene alterato dalla ricerca.

## Misurare la distanza fra parole in PHP · laravel

[laravel/app/Regole.php](laravel/app/Regole.php) · 66–79

Confronta caratteri multibyte con due righe di distanze.

Prova pena per trovare Penna con una sola inserzione.

## Chiamare una API con fetch ed ETag · js

[web/app.js](web/app.js) · 9–18

Invia If-Match soltanto quando possiedi una versione.

Gestisci esplicitamente la risposta 204, che non contiene JSON da decodificare.

## Evitare il doppio invio di un modulo · js

[web/app.js](web/app.js) · 24–36

Blocca i controlli durante la richiesta e ripristinali nel blocco finally.

Se la riga attiva è stata rimossa sposta il focus sul campo del nome.

## Riempire il modulo e conservare la versione · js

[web/app.js](web/app.js) · 38–49

Memorizza il token insieme al prodotto, separatamente dai campi editabili.

Un articolo esistente conserva lo stesso ID durante la modifica.

## Avvertire prima di perdere una bozza · js

[web/app.js](web/app.js) · 51–55

Confronta il testo visualizzato con la copia originale prima di cambiare riga.

Annullando la conferma la bozza rimane nel modulo.

## Rendere una tabella con dati JSON · js

[web/app.js](web/app.js) · 57–69

Inserisci il nome come testo e assegna a ogni pulsante il codice del prodotto.

L’attributo aria-pressed identifica l’articolo selezionato.

## Caricare la versione quando si sceglie la riga · js

[web/app.js](web/app.js) · 75–79

Richiedi la singola risorsa quando l’utente seleziona il prodotto.

La risposta contiene l’ETag che servirà a modificare o cancellare.

## Verificare se esiste una pagina successiva · js

[web/app.js](web/app.js) · 80–87

Chiedi sei righe per mostrarne cinque.

La sesta segnala che si può continuare e il nuovo cursore è l’ID della quinta, non quello della sesta.

## Convertire il prezzo del form in centesimi · js

[web/app.js](web/app.js) · 94–99

Separa parte intera e decimale e completa con uno zero la cifra singola.

Sia 1.9 sia 1,90 diventano 190 e tre decimali bloccano l’invio.

## Aggiornare l’elenco dopo il salvataggio · js

[web/app.js](web/app.js) · 101–107

Azzera i filtri dopo una scrittura.

Se il caricamento fallisce segnala che la riga è già stata salvata e che va aggiornata solo la lista.

## Scegliere POST o PUT dal modulo · js

[web/app.js](web/app.js) · 108–116

Con una riga attiva invia la bozza come PUT e allega la versione.

Per un codice nuovo invia POST e conserva la risorsa ricevuta.

## Confermare la cancellazione dal browser · js

[web/app.js](web/app.js) · 117–124

Mostra il nome dell’articolo prima della richiesta.

Cancella la selezione solo dopo una risposta positiva del server.

## Codificare i filtri e avanzare con il cursore · js

[web/app.js](web/app.js) · 125–132

Costruisci la query dai campi e riavvia dalla prima pagina quando cambiano i filtri.

Usa il codice dell’ultima riga visibile per avanzare.

## Creare un nuovo archivio di esercizio · node

[strumenti.mjs](strumenti.mjs) · 15–17

Richiama lo script di manutenzione con il percorso come argomento distinto.

Il comando crea interrompe l’esecuzione se il file esiste già.

## Configurare il processo del backend · node

[strumenti.mjs](strumenti.mjs) · 28–35

Passa al servizio soltanto le variabili necessarie.

Il percorso assoluto identifica lo stesso file anche quando il figlio lavora da un’altra directory.

## Avviare il server selezionato da Node · node

[strumenti.mjs](strumenti.mjs) · 36–44

Scegli fra cinque configurazioni note e passa gli argomenti senza una shell.

La variante lts cambia l’interprete, mantenendo lo stesso servizio Django.

## Aspettare che il backend richieda la chiave · node

[strumenti.mjs](strumenti.mjs) · 55–63

Invia una richiesta senza credenziale e attendi 401.

Solo dopo questo riscontro il programma considera il servizio pronto per la prova autenticata.

## Tenere la chiave di servizio fuori dal browser · node

[web/ponte.mjs](web/ponte.mjs) · 15–24

Limita i percorsi e verifica host e origine prima dell’inoltro.

Il ponte aggiunge la chiave sul server e usa X-Vista come vincolo del client locale.

## Limitare il corpo di una richiesta HTTP · node

[web/ponte.mjs](web/ponte.mjs) · 25–31

Conta i byte mentre leggi i blocchi della richiesta.

Oltre 16 KiB il ponte risponde 413 prima di inoltrare il dato.

## Trasmettere ETag senza inoltrare gli errori · node

[web/ponte.mjs](web/ponte.mjs) · 32–39

Copia dal servizio l’intestazione di versione e conserva il codice HTTP.

I dettagli interni degli errori del framework restano fuori dalla pagina.

## Applicare lo stesso contratto a cinque servizi · http

[prove.mjs](prove.mjs) · 17–26

Crea lo schema una volta e avvia i servizi sullo stesso file temporaneo.

Ogni variante deve superare la sequenza di trenta richieste di base.

## Verificare il rifiuto di dati non validi · http

[prove.mjs](prove.mjs) · 27–36

Prova campi di tipo errato, codice fuori intervallo e prezzo frazionario in centesimi.

Controlla che la lettura dopo i rifiuti restituisca il record iniziale.

## Verificare una cancellazione con chiave errata · http

[prove.mjs](prove.mjs) · 37–40

Invia la versione corretta ma una chiave diversa.

Il servizio deve rispondere 401 e l’articolo deve essere ancora leggibile.

## Collegare PySide6 ai backend di prova · http

[prove.mjs](prove.mjs) · 42–48

Trasferisci porta e chiave al client di laboratorio.

Esegui le stesse operazioni con il modello e con la vista Qt in modalità fuori schermo.

## Provare cinque scritture simultanee · http

[prove.mjs](prove.mjs) · 53–63

Ogni processo tenta di modificare lo stesso articolo con la medesima versione.

Una sola scrittura è ammessa e tutte le letture successive devono concordare.

## Verificare e chiudere l’archivio temporaneo · http

[prove.mjs](prove.mjs) · 64–69

Controlla l’integrità dello schema e dell’indice di ricerca.

Chiudi i processi creati per la prova prima di rimuovere la cartella temporanea.
