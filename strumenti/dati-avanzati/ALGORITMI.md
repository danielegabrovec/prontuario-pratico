# Dati avanzati · sorgenti

Apri LEGGIMI.md prima di eseguire le operazioni in un ambiente temporaneo.

## Proteggere le operazioni HTTP · fastapi

[python/api.py](python/api.py) · 13–23

Invia la chiave temporanea in ogni richiesta.

La dipendenza globale legge X-Laboratorio come header. Non confondere la chiave temporanea con una sessione utente.

## Rifiutare i campi non ammessi · fastapi

[python/api.py](python/api.py) · 27–40

Rifiuta un campo aggiunto dal chiamante e una quantità negativa.

Pydantic rifiuta i campi extra. Il validatore elimina gli spazi esterni e scarta i nomi vuoti.

## Creare un prodotto con versione · fastapi

[python/api.py](python/api.py) · 84–89

Crea il prodotto 4 per 333 centesimi.

La rotta restituisce 201 al primo salvataggio. Il metodo esegui riconosce il duplicato e lo traduce in 409.

## Leggere la riga con il suo ETag · fastapi

[python/api.py](python/api.py) · 76–81

Recupera la versione corrente prima della modifica.

next restituisce il primo elemento con quel codice. In un archivio grande passa il filtro al driver e indicizza il campo.

## Restituire una versione al client · fastapi

[python/api.py](python/api.py) · 62–63

Restituisci la versione fra virgolette nella risposta.

JSONResponse consente di specificare insieme stato e intestazione. Conserva le virgolette quando riusi la versione.

## Verificare la versione in ingresso · fastapi

[python/api.py](python/api.py) · 53–59

Richiedi l’intestazione prima di aggiornare o eliminare.

L’intestazione assente produce 428. Un token presente con formato errato produce 400.

## Aggiornare solo la versione letta · fastapi

[python/api.py](python/api.py) · 92–99

Invia insieme il nuovo contenuto e la versione precedente.

FastAPI associa if_match all’header If-Match. Se la condizione non modifica righe risponde 412.

## Eliminare senza cancellare dati nuovi · fastapi

[python/api.py](python/api.py) · 102–106

Confronta anche la versione prima di cancellare.

Il gestore passa al deposito solo codice e versione. Una risposta valida è 204 senza corpo.

## Combinare filtri e paginazione · fastapi

[python/api.py](python/api.py) · 66–73

Filtra per quantità e riprendi dal codice precedente.

Query e Literal definiscono limiti e modalità ammesse. Il confronto fra minimo e massimo richiede una verifica aggiuntiva.

## Cercare anche senza accenti · fastapi

[python/ricerche.py](python/ricerche.py) · 6–8

Cerca CAFFE nel nome Caffè.

casefold gestisce anche casi che la semplice conversione in minuscolo non copre. Il campione confronta parole italiane.

## Calcolare la distanza di Levenshtein · fastapi

[python/ricerche.py](python/ricerche.py) · 11–18

Confronta pena con penna.

A ogni carattere aggiorna i costi per inserimento, cancellazione e sostituzione. Conserva solo la riga precedente.

## Selezionare la modalità di ricerca · fastapi

[python/ricerche.py](python/ricerche.py) · 24–38

Scegli una ricerca per prefisso, sottostringa, parole o distanza massima uno.

Le parole intere usano split. Per la modalità simile l’intero nome deve trovarsi entro un solo errore.

## Legare i parametri della scrittura · fastapi

[python/deposito.py](python/deposito.py) · 22–32

Proteggi ogni modifica con codice e versione nella stessa istruzione SQL.

Sostituisci solo i marcatori nelle istruzioni costanti. Il numero di righe aggiornate indica se la versione era valida.

## Sostituire un documento MongoDB · fastapi

[python/deposito.py](python/deposito.py) · 44–57

Usa la versione nel filtro di sostituzione del singolo documento.

La proiezione esclude _id dalle risposte. Il codice resta presente nell’attributo id usato dal contratto.

## Confrontare e scrivere in Redis · fastapi

[python/deposito.py](python/deposito.py) · 60–72

Crea il campo solo se assente e modifica con uno script Lua.

HSETNX impedisce di sostituire un campo già presente. Lo script confronta la versione incorporata nel JSON.

## Scrivere con la Data API di Supabase · fastapi

[python/deposito.py](python/deposito.py) · 75–87

Applica il filtro per ID e versione alla richiesta.

Il token del chiamante determina il proprietario leggibile. Una risposta senza righe non autorizza a concludere che la modifica sia riuscita.

## Proteggere le operazioni HTTP · node

[node/api.ts](node/api.ts) · 35–44

Invia la chiave temporanea in ogni richiesta.

Il confronto avviene solo fra buffer della stessa lunghezza. Ferma la richiesta prima di scegliere la rotta.

## Rifiutare i campi non ammessi · node

[node/api.ts](node/api.ts) · 17–26

Rifiuta un campo aggiunto dal chiamante e una quantità negativa.

Il tipo TypeScript non controlla il JSON ricevuto. Verifica le chiavi e usa Number.isInteger prima della scrittura.

## Creare un prodotto con versione · node

[node/api.ts](node/api.ts) · 55–58

Crea il prodotto 4 per 333 centesimi.

La richiesta senza ID nel percorso va al ramo POST. Il driver decide se il vincolo di unicità è rispettato.

## Leggere la riga con il suo ETag · node

[node/api.ts](node/api.ts) · 49–54

Recupera la versione corrente prima della modifica.

Il percorso decide se cercare un elemento o applicare i filtri alla lista. Per la richiesta singola restituisci 404 se il codice non esiste.

## Restituire una versione al client · node

[node/api.ts](node/api.ts) · 38–41

Restituisci la versione fra virgolette nella risposta.

Il gestore allega ETag solo alle risposte con una singola riga. La versione della lista non è quella del singolo elemento.

## Verificare la versione in ingresso · node

[node/api.ts](node/api.ts) · 28–33

Richiedi l’intestazione prima di aggiornare o eliminare.

Valida il formato prima di rimuovere le virgolette. Non accettare una lista di valori se il contratto ne ammette uno solo.

## Aggiornare solo la versione letta · node

[node/api.ts](node/api.ts) · 59–63

Invia insieme il nuovo contenuto e la versione precedente.

Il corpo deve riportare lo stesso codice del percorso. Inoltra la versione letta dal client separatamente dal nuovo record.

## Eliminare senza cancellare dati nuovi · node

[node/api.ts](node/api.ts) · 64–67

Confronta anche la versione prima di cancellare.

La DELETE richiede un ID e la versione. Una riga già modificata da un’altra richiesta resta nell’archivio.

## Combinare filtri e paginazione · node

[node/ricerca.ts](node/ricerca.ts) · 22–32

Filtra per quantità e riprendi dal codice precedente.

URLSearchParams restituisce stringhe. Verifica i caratteri prima della conversione per rifiutare quantità frazionarie.

## Cercare anche senza accenti · node

[node/ricerca.ts](node/ricerca.ts) · 7–9

Cerca CAFFE nel nome Caffè.

La proprietà Unicode M individua i segni combinanti. La ricerca normalizza una copia e conserva la grafia originale nei risultati.

## Calcolare la distanza di Levenshtein · node

[node/ricerca.ts](node/ricerca.ts) · 11–20

Confronta pena con penna.

Array.from e for of iterano sui punti di codice. Il risultato è l’ultima cella della riga finale.

## Selezionare la modalità di ricerca · node

[node/ricerca.ts](node/ricerca.ts) · 33–41

Scegli una ricerca per prefisso, sottostringa, parole o distanza massima uno.

Il filtro precede ordinamento e paginazione. Il cursore dopo indica l’ultimo ID della pagina precedente.

## Legare i parametri della scrittura · node

[node/deposito.js](node/deposito.js) · 14–24

Proteggi ogni modifica con codice e versione nella stessa istruzione SQL.

Restituisci testo e parametri separati. Il ramo PostgreSQL adatta i marcatori al formato numerato di pg.

## Sostituire un documento MongoDB · node

[node/deposito.js](node/deposito.js) · 61–71

Usa la versione nel filtro di sostituzione del singolo documento.

Il filtro unisce chiave e versione. Il blocco finally chiude il client anche quando il documento non corrisponde.

## Confrontare e scrivere in Redis · node

[node/deposito.js](node/deposito.js) · 75–88

Crea il campo solo se assente e modifica con uno script Lua.

Passa il nome dell’hash come chiave Lua e i dati come argomenti distinti. Attendi la risposta prima di chiudere.

## Scrivere con la Data API di Supabase · node

[node/deposito.js](node/deposito.js) · 93–107

Applica il filtro per ID e versione alla richiesta.

Le condizioni sulla versione e sul codice sono parametri della URL. Prefer richiede al server di restituire la riga.

## Proteggere le operazioni HTTP · aspnet

[csharp/Program.cs](csharp/Program.cs) · 18–25

Invia la chiave temporanea in ogni richiesta.

Il middleware precede gli endpoint e rifiuta la chiave errata. L’header di cache vale anche per le risposte di errore.

## Rifiutare i campi non ammessi · aspnet

[csharp/Program.cs](csharp/Program.cs) · 64–78

Rifiuta un campo aggiunto dal chiamante e una quantità negativa.

Il record di ingresso ha solo quattro proprietà. La deserializzazione rifiuta i campi sconosciuti e i parametri mancanti.

## Creare un prodotto con versione · aspnet

[csharp/Program.cs](csharp/Program.cs) · 42–46

Crea il prodotto 4 per 333 centesimi.

La Minimal API distingue la validazione fallita dal duplicato. La risposta di creazione include la versione della nuova riga.

## Leggere la riga con il suo ETag · aspnet

[csharp/Program.cs](csharp/Program.cs) · 39–40

Recupera la versione corrente prima della modifica.

Il vincolo int seleziona la rotta per ID. SingleOrDefault evidenzia un’eventuale violazione di unicità.

## Restituire una versione al client · aspnet

[csharp/Program.cs](csharp/Program.cs) · 27–32

Restituisci la versione fra virgolette nella risposta.

Assegna il token alla proprietà Headers.ETag prima che il risultato venga serializzato.

## Verificare la versione in ingresso · aspnet

[csharp/Program.cs](csharp/Program.cs) · 48–52

Richiedi l’intestazione prima di aggiornare o eliminare.

PUT e DELETE riusano lo stesso controllo. Leggi IfMatch e conserva il valore atteso separato dal token nuovo.

## Aggiornare solo la versione letta · aspnet

[csharp/Program.cs](csharp/Program.cs) · 55–59

Invia insieme il nuovo contenuto e la versione precedente.

Scrivi restituisce un valore booleano. Un aggiornamento superato non restituisce il contenuto proposto come se fosse stato accettato.

## Eliminare senza cancellare dati nuovi · aspnet

[csharp/Program.cs](csharp/Program.cs) · 48–54

Confronta anche la versione prima di cancellare.

Il ramo DELETE viene valutato prima di leggere il corpo. La cancellazione non richiede un nuovo oggetto prodotto.

## Combinare filtri e paginazione · aspnet

[csharp/Ricerca.cs](csharp/Ricerca.cs) · 6–15

Filtra per quantità e riprendi dal codice precedente.

Leggi restituisce null per le opzioni non valide. L’endpoint traduce questo risultato in 422.

## Cercare anche senza accenti · aspnet

[csharp/Ricerca.cs](csharp/Ricerca.cs) · 17–18

Cerca CAFFE nel nome Caffè.

FormD separa le lettere dai segni. Il filtro conserva gli elementi diversi dalla categoria NonSpacingMark.

## Calcolare la distanza di Levenshtein · aspnet

[csharp/Ricerca.cs](csharp/Ricerca.cs) · 20–34

Confronta pena con penna.

EnumerateRunes evita di dividere le coppie surrogate UTF-16. Il costo di una corrispondenza esatta è zero.

## Selezionare la modalità di ricerca · aspnet

[csharp/Ricerca.cs](csharp/Ricerca.cs) · 36–45

Scegli una ricerca per prefisso, sottostringa, parole o distanza massima uno.

Lo switch distingue il prefisso dalla sottostringa. In modalità parole l’ordine dei termini è libero.

## Legare i parametri della scrittura · aspnet

[csharp/Deposito.cs](csharp/Deposito.cs) · 64–75

Proteggi ogni modifica con codice e versione nella stessa istruzione SQL.

Il comando dipende da una lista chiusa di operazioni. I valori vengono aggiunti dall’apposita funzione Lega.

## Sostituire un documento MongoDB · aspnet

[csharp/Deposito.cs](csharp/Deposito.cs) · 106–118

Usa la versione nel filtro di sostituzione del singolo documento.

Il driver restituisce MatchedCount per la sostituzione e DeletedCount per la cancellazione. Controlla il contatore adatto.

## Confrontare e scrivere in Redis · aspnet

[csharp/Deposito.cs](csharp/Deposito.cs) · 125–137

Crea il campo solo se assente e modifica con uno script Lua.

L’istanza del multiplexer viene riutilizzata. Il risultato numerico dello script distingue successo e rifiuto.

## Scrivere con la Data API di Supabase · aspnet

[csharp/Deposito.cs](csharp/Deposito.cs) · 148–160

Applica il filtro per ID e versione alla richiesta.

La risposta 409 della creazione indica una chiave ripetuta. Per la modifica verifica il numero di righe restituite.

## Proteggere le operazioni HTTP · axum

[rust/src/main.rs](rust/src/main.rs) · 98–105

Invia la chiave temporanea in ogni richiesta.

Il middleware avvolge tutto il router. Qui la chiave serve soltanto per la prova su loopback.

## Rifiutare i campi non ammessi · axum

[rust/src/main.rs](rust/src/main.rs) · 16–30

Rifiuta un campo aggiunto dal chiamante e una quantità negativa.

La struttura Dati usa deny_unknown_fields. La conversione in Articolo aggiunge una versione generata dal server.

## Creare un prodotto con versione · axum

[rust/src/main.rs](rust/src/main.rs) · 77–82

Crea il prodotto 4 per 333 centesimi.

Il gestore distingue l’errore JSON dal conflitto. Un errore di accesso al database viene riportato come indisponibilità del servizio.

## Leggere la riga con il suo ETag · axum

[rust/src/main.rs](rust/src/main.rs) · 71–75

Recupera la versione corrente prima della modifica.

Il parametro Path arriva già convertito in un intero. find termina alla prima corrispondenza nella copia letta dal motore.

## Restituire una versione al client · axum

[rust/src/main.rs](rust/src/main.rs) · 60–62

Restituisci la versione fra virgolette nella risposta.

La tupla contiene stato, header e corpo JSON. L’etichetta viene ricavata prima di trasferire il prodotto alla risposta.

## Verificare la versione in ingresso · axum

[rust/src/main.rs](rust/src/main.rs) · 52–58

Richiedi l’intestazione prima di aggiornare o eliminare.

Controlla i delimitatori con strip_prefix e strip_suffix. La versione è opaca per il chiamante.

## Aggiornare solo la versione letta · axum

[rust/src/main.rs](rust/src/main.rs) · 84–90

Invia insieme il nuovo contenuto e la versione precedente.

La versione viene controllata dal driver nella stessa operazione. In caso di conflitto restituisci PRECONDITION_FAILED e rileggi il record.

## Eliminare senza cancellare dati nuovi · axum

[rust/src/main.rs](rust/src/main.rs) · 92–96

Confronta anche la versione prima di cancellare.

La struttura temporanea contiene solo il codice utile al driver. Una versione superata restituisce 412.

## Combinare filtri e paginazione · axum

[rust/src/ricerca.rs](rust/src/ricerca.rs) · 28–35

Filtra per quantità e riprendi dal codice precedente.

I valori opzionali ricevono i predefiniti nel dominio. Un limite fuori intervallo produce None.

## Cercare anche senza accenti · axum

[rust/src/ricerca.rs](rust/src/ricerca.rs) · 11–13

Cerca CAFFE nel nome Caffè.

La catena di iteratori costruisce una nuova stringa. La normalizzazione non modifica il nome memorizzato.

## Calcolare la distanza di Levenshtein · axum

[rust/src/ricerca.rs](rust/src/ricerca.rs) · 15–26

Confronta pena con penna.

Il vettore dei caratteri della seconda parola consente di accedere alla colonna corrente senza indicizzare la stringa per byte.

## Selezionare la modalità di ricerca · axum

[rust/src/ricerca.rs](rust/src/ricerca.rs) · 36–49

Scegli una ricerca per prefisso, sottostringa, parole o distanza massima uno.

retain esclude le righe non pertinenti prima del sort e del limite. Il risultato viene restituito in ordine di ID.

## Legare i parametri della scrittura · axum

[rust/src/sql.rs](rust/src/sql.rs) · 35–49

Proteggi ogni modifica con codice e versione nella stessa istruzione SQL.

SQLx usa marcatori posizionali diversi fra MySQL e PostgreSQL. Mantieni lo stesso ordine quando colleghi i parametri.

## Sostituire un documento MongoDB · axum

[rust/src/altri.rs](rust/src/altri.rs) · 23–35

Usa la versione nel filtro di sostituzione del singolo documento.

Il client costruisce un filtro BSON. La scrittura condizionata riguarda un solo documento.

## Confrontare e scrivere in Redis · axum

[rust/src/altri.rs](rust/src/altri.rs) · 51–63

Crea il campo solo se assente e modifica con uno script Lua.

Lo script riceve l’ID come campo dell’hash. Il programma passa separatamente il comando di cancellazione.

## Scrivere con la Data API di Supabase · axum

[rust/src/altri.rs](rust/src/altri.rs) · 71–83

Applica il filtro per ID e versione alla richiesta.

Il costruttore della richiesta mantiene distinti i filtri e il corpo. La cancellazione non invia il prodotto come JSON.

## Configurare SQLAlchemy · sqlalchemy

[orm/sqlalchemy_demo.py](orm/sqlalchemy_demo.py) · 33–37

Imposta l’evento di apertura prima di creare una sessione.

Le chiavi esterne vanno abilitate su ogni connessione SQLite.

## Inserire un prodotto con SQLAlchemy · sqlalchemy

[orm/sqlalchemy_demo.py](orm/sqlalchemy_demo.py) · 39–40

Inserire con SQLAlchemy.

Usa il blocco begin per confermare al termine o annullare in caso di eccezione.

## Leggere un prodotto con SQLAlchemy · sqlalchemy

[orm/sqlalchemy_demo.py](orm/sqlalchemy_demo.py) · 41–44

Richiedi un solo risultato e segui la relazione verso il reparto Carta.

Controlla che la sessione sia ancora attiva.

## Aggiornare un prodotto con SQLAlchemy · sqlalchemy

[orm/sqlalchemy_demo.py](orm/sqlalchemy_demo.py) · 45–47

Associa la versione al filtro.

La seconda esecuzione con il vecchio valore non modifica righe.

## Eseguire il rollback con SQLAlchemy · sqlalchemy

[orm/sqlalchemy_demo.py](orm/sqlalchemy_demo.py) · 48–53

Annulla solo il salvataggio interno.

La transazione esterna rimane utilizzabile e legge tre pezzi.

## Eliminare un prodotto con SQLAlchemy · sqlalchemy

[orm/sqlalchemy_demo.py](orm/sqlalchemy_demo.py) · 54–60

La DELETE include la versione corretta.

Una nuova sessione controlla l’assenza del prodotto.

## Configurare EF Core · efcore

[csharp/ProvaEf.cs](csharp/ProvaEf.cs) · 6–14

Apri in lettura e scrittura senza creare file mancanti.

Il progetto usa la tabella già migrata.

## Inserire un prodotto con EF Core · efcore

[csharp/ProvaEf.cs](csharp/ProvaEf.cs) · 30–34

Due contesti distinti simulano due utenti.

Svuota le entità tracciate dopo il primo inserimento.

## Leggere un prodotto con EF Core · efcore

[csharp/ProvaEf.cs](csharp/ProvaEf.cs) · 35–36

Ogni contesto legge la stessa versione di partenza.

La seconda copia rimane invariata dopo il salvataggio della prima.

## Aggiornare un prodotto con EF Core · efcore

[csharp/ProvaEf.cs](csharp/ProvaEf.cs) · 37–41

Il secondo salvataggio riceve una eccezione perché la versione tracciata è superata.

Pulisci il contesto prima della rilettura.

## Eseguire il rollback con EF Core · efcore

[csharp/ProvaEf.cs](csharp/ProvaEf.cs) · 42–48

La modifica a 99 viene annullata nella transazione.

La verifica senza tracking controlla il valore persistito.

## Eliminare un prodotto con EF Core · efcore

[csharp/ProvaEf.cs](csharp/ProvaEf.cs) · 49–52

Rimuovi l’entità con la versione corrente.

Verifica la cancellazione da un altro contesto.

## Configurare Prisma · prisma

[orm/prisma.ts](orm/prisma.ts) · 1–8

Genera il client dallo schema e passa l’adattatore SQLite.

Ogni esecuzione usa un file nuovo.

## Inserire un prodotto con Prisma · prisma

[orm/prisma.ts](orm/prisma.ts) · 10–10

Il modello mappa repartoId sulla colonna reparto_id.

Il reparto 2 deve già esistere.

## Leggere un prodotto con Prisma · prisma

[orm/prisma.ts](orm/prisma.ts) · 11–12

Richiedi la relazione con il reparto nella stessa operazione.

Un codice mancante genera un errore.

## Aggiornare un prodotto con Prisma · prisma

[orm/prisma.ts](orm/prisma.ts) · 13–17

Controlla count dopo la scrittura condizionata.

Anche aggiornando una sola riga puoi distinguere una versione obsoleta.

## Eseguire il rollback con Prisma · prisma

[orm/prisma.ts](orm/prisma.ts) · 18–22

L’eccezione nel blocco asincrono provoca il rollback.

La lettura successiva deve trovare tre pezzi.

## Eliminare un prodotto con Prisma · prisma

[orm/prisma.ts](orm/prisma.ts) · 23–26

Verifica il conteggio e poi l’assenza.

Rilascia il client anche dopo un errore.

## Configurare Drizzle · drizzle

[orm/drizzle.ts](orm/drizzle.ts) · 8–16

Descrivi colonne e nomi fisici in TypeScript.

La definizione tipizzata non crea lo schema sul disco.

## Inserire un prodotto con Drizzle · drizzle

[orm/drizzle.ts](orm/drizzle.ts) · 18–20

Fornisci i valori richiesti dal modello e una versione nuova.

La relazione con il reparto usa il codice 2.

## Leggere un prodotto con Drizzle · drizzle

[orm/drizzle.ts](orm/drizzle.ts) · 21–22

La funzione contiene una SELECT per codice.

Controlla il nome prima di eseguire la modifica.

## Aggiornare un prodotto con Drizzle · drizzle

[orm/drizzle.ts](orm/drizzle.ts) · 23–26

Combina codice e versione con and.

Il campo changes distingue il primo aggiornamento dal tentativo superato.

## Eseguire il rollback con Drizzle · drizzle

[orm/drizzle.ts](orm/drizzle.ts) · 27–31

Con il driver sincrono il callback rimane sincrono.

Interrompi il blocco e verifica il saldo.

## Eliminare un prodotto con Drizzle · drizzle

[orm/drizzle.ts](orm/drizzle.ts) · 32–36

Eliminare con Drizzle.

Elimina con la versione corrente e accertati che il risultato successivo sia undefined.

## Configurare Diesel · diesel

[orm/diesel/src/main.rs](orm/diesel/src/main.rs) · 16–21

Apri la connessione e attiva le chiavi esterne.

I due token costanti rendono ripetibile la singola prova su dati isolati.

## Inserire un prodotto con Diesel · diesel

[orm/diesel/src/main.rs](orm/diesel/src/main.rs) · 22–24

La tupla di assegnazioni genera la INSERT.

La colonna del reparto usa il valore predefinito.

## Leggere un prodotto con Diesel · diesel

[orm/diesel/src/main.rs](orm/diesel/src/main.rs) · 25–26

Seleziona solo il nome per il codice richiesto.

Il tipo String specifica il valore letto.

## Aggiornare un prodotto con Diesel · diesel

[orm/diesel/src/main.rs](orm/diesel/src/main.rs) · 27–30

Aggiungi alla chiave un filtro di versione.

Il comando restituisce il numero di righe interessate.

## Eseguire il rollback con Diesel · diesel

[orm/diesel/src/main.rs](orm/diesel/src/main.rs) · 32–37

Restituisci esplicitamente RollbackTransaction per annullare la modifica.

Il test richiede proprio questo esito.

## Eliminare un prodotto con Diesel · diesel

[orm/diesel/src/main.rs](orm/diesel/src/main.rs) · 38–41

Eliminare con Diesel.

Verifica che una sola riga sia stata rimossa e che la chiave non risulti più presente.

## Configurare SQLx · sqlx

[rust/src/sql.rs](rust/src/sql.rs) · 4–18

Scegli SQLite, PostgreSQL o MySQL con la configurazione del processo.

Per SQLite gestisci il percorso Windows separatamente.

## Inserire un prodotto con SQLx · sqlx

[rust/src/sql.rs](rust/src/sql.rs) · 35–39

Seleziona i segnaposto compatibili con il driver e lega tutti i valori.

La query è una costante.

## Leggere un prodotto con SQLx · sqlx

[rust/src/sql.rs](rust/src/sql.rs) · 21–29

Leggi le righe come tuple tipizzate e costruisci i record del dominio.

Rilascia la connessione dopo la lettura.

## Aggiornare un prodotto con SQLx · sqlx

[rust/src/esercizio.rs](rust/src/esercizio.rs) · 10–13

Il programma prova due aggiornamenti con lo stesso token.

Solo il primo deve modificare il saldo.

## Eseguire il rollback con SQLx · sqlx

[rust/src/esercizio.rs](rust/src/esercizio.rs) · 15–21

Passa sempre la stessa transazione all’esecutore.

Dopo il rollback chiudi e rileggi con una connessione diversa.

## Eliminare un prodotto con SQLx · sqlx

[rust/src/esercizio.rs](rust/src/esercizio.rs) · 22–24

L’esercizio elimina con la versione aggiornata.

Il controllo finale esclude la presenza del codice 20.

## Separare i reparti dai prodotti · sqlite

[schema/01-base.sql](schema/01-base.sql) · 2–7

Assegna un codice stabile al reparto.

Il vincolo univoco conserva il nome una sola volta e impedisce due reparti uguali.

## Collegare gli articoli al reparto · sqlite

[schema/01-base.sql](schema/01-base.sql) · 8–14

La riga conserva il codice del reparto.

Attiva le chiavi esterne su ogni connessione e verifica l’ordine di creazione delle tabelle.

## Caricare i dati della versione iniziale · sqlite

[schema/01-base.sql](schema/01-base.sql) · 15–18

Inserisci prima i reparti e poi i tre prodotti.

Il numero di versione appartiene allo schema e viene salvato nella transazione.

## Aggiungere la versione senza perdere dati · sqlite

[schema/02-versioni.sql](schema/02-versioni.sql) · 2–5

Aggiungi il token di revisione e valorizza tutte le righe già presenti.

Il programma genera un token nuovo anche per gli inserimenti successivi.

## Impedire movimenti senza prodotto · sqlite

[schema/02-versioni.sql](schema/02-versioni.sql) · 6–12

La relazione impedisce di cancellare un articolo con movimenti.

Il caso di cancellazione HTTP del laboratorio usa un prodotto appena creato senza movimenti.

## Aprire un file esistente in modo esplicito · sqlite

[python/manutenzione.py](python/manutenzione.py) · 11–15

Un percorso errato deve produrre un errore.

La modalità rw impedisce la creazione involontaria di un archivio vuoto.

## Applicare una migrazione una sola volta · sqlite

[python/manutenzione.py](python/manutenzione.py) · 18–28

Leggi user_version e rifiuta versioni sconosciute.

Una seconda chiamata sullo schema aggiornato non esegue nuovamente ALTER TABLE.

## Creare un nuovo archivio con WAL · sqlite

[python/manutenzione.py](python/manutenzione.py) · 31–37

Richiedi un nome libero e applica i due passaggi in ordine.

Il controllo finale comprende integrità, relazioni e indice testuale.

## Registrare uscita e saldo insieme · sqlite

[python/manutenzione.py](python/manutenzione.py) · 67–76

Sottrai solo quando la giacenza è sufficiente.

Scrivi il movimento nella stessa transazione e cambia la versione per invalidare eventuali letture precedenti.

## Creare un indice FTS5 su dati esistenti · sqlite

[schema/02-versioni.sql](schema/02-versioni.sql) · 13–15

Collega rowid al codice dell’articolo.

Il comando rebuild indicizza anche i prodotti inseriti prima della tabella virtuale.

## Sincronizzare inserimenti e cancellazioni · sqlite

[schema/02-versioni.sql](schema/02-versioni.sql) · 17–22

Mantieni l’indice testuale nella stessa transazione della riga.

Per la cancellazione FTS5 usa il nome precedente.

## Aggiornare FTS5 dopo una rinomina · sqlite

[schema/02-versioni.sql](schema/02-versioni.sql) · 23–28

Rimuovi i termini del vecchio nome e aggiungi quelli nuovi.

Il test rinomina Penna blu in Caffè nero e verifica entrambe le ricerche.

## Ordinare per rilevanza con BM25 · sqlite

[python/ricerche.py](python/ricerche.py) · 41–51

Ricava termini letterali dal testo e combina i prefissi con AND.

In FTS5 un valore BM25 più basso si ordina prima. Usa il codice per le parità.

## Combinare filtri SQL dinamici · sqlite

[python/ricerche.py](python/ricerche.py) · 54–66

Accetta l’ordinamento solo da una lista definita dal programma.

I valori passano tramite parametri e il cursore per codice è ammesso solo con ordinamento coerente.

## Misurare la ricerca con il percentile 95 · sqlite

[prove/misura.py](prove/misura.py) · 14–24

Scarta cinque misure di riscaldamento e conserva le successive cinquanta.

Confronta gli identificativi a ogni esecuzione prima di confrontare i tempi.

## Confrontare LIKE, indice e ricerca FTS5 · sqlite

[prove/misura.py](prove/misura.py) · 32–43

Usa 20.000 nomi sintetici costituiti da una parola.

Su più parole il prefisso del campo e quello di un termine non sono equivalenti.

## Controllare database, vincoli e indice · sqlite

[python/manutenzione.py](python/manutenzione.py) · 40–48

Esegui i tre controlli su una connessione dedicata.

L’ultimo comando verifica la coerenza di FTS5 con la tabella originale.

## Copiare un database SQLite aperto · sqlite

[python/manutenzione.py](python/manutenzione.py) · 55–64

Apri in sola lettura la sorgente e crea una destinazione nuova.

Mantieni la stessa istantanea durante la lettura di controllo e la copia.

## Ripristinare in un nuovo file · sqlite

[python/manutenzione.py](python/manutenzione.py) · 79–93

Indica sorgente e destinazione distinte.

La procedura non sostituisce un file già presente. Dopo il controllo apri la copia da un secondo processo.

## Esportare gli articoli dei sette motori · sqlite

[python/portabile.py](python/portabile.py) · 14–21

Scrivi una copia logica dei campi comuni.

Reparti, movimenti, policy e versioni tecniche non sono inclusi.

## Rifiutare codici ripetuti nel backup · sqlite

[python/portabile.py](python/portabile.py) · 24–38

Accetta solo la struttura e i tipi previsti.

Un codice doppio o una quantità negativa interrompe l’importazione prima di creare il file.

## Verificare il formato prima di importare · sqlite

[python/portabile.py](python/portabile.py) · 41–48

Controlla peso del file e versione del formato.

La versione dello scambio è indipendente dallo schema SQLite e dai token delle righe.

## Ricaricare e confrontare ogni riga · sqlite

[python/portabile.py](python/portabile.py) · 49–59

Crea una destinazione nuova, sostituisci solo il suo campione e genera versioni nuove.

Verifica le quattro colonne di ciascun articolo dopo la scrittura.

## Controllare il valore dopo il recupero · sqlite

[python/portabile.py](python/portabile.py) · 63–71

Prova lo scambio su una cartella temporanea.

Verifica tre articoli e il totale di 12,40 euro.

## Esportare e ripristinare con pg_dump · pg

[python/copie_server.py](python/copie_server.py) · 23–30

Produci un archivio custom della tabella articoli.

createdb crea una destinazione separata e pg_restore interrompe l’importazione al primo errore.

## Avviare i programmi senza shell · pg

[python/copie_server.py](python/copie_server.py) · 16–20

Passa il comando come elenco di argomenti e controlla il codice di uscita.

Il test locale usa una connessione effimera e non conserva credenziali nel dump.

## Confrontare i dati dopo pg_restore · pg

[python/copie_server.py](python/copie_server.py) · 73–83

Ordina le righe per identificativo e confronta anche la versione.

In presenza di scritture concorrenti serve una strategia coerente per il riferimento.

## Passare i parametri a mysqldump · mysql

[python/copie_server.py](python/copie_server.py) · 33–44

Il client di prova usa un file temporaneo per la password.

In un ambiente condiviso limita i permessi della cartella e usa la gestione credenziali del servizio.

## Ripristinare una tabella con mysqldump · mysql

[python/copie_server.py](python/copie_server.py) · 45–50

Crea il dump della tabella InnoDB senza istruzioni DROP.

Importa in un altro database vuoto e controlla l’uscita del client.

## Evitare il ripristino su un archivio usato · mysql

[python/copie_server.py](python/copie_server.py) · 64–72

Limita i nomi delle destinazioni e verifica l’assenza di tabelle.

La connessione alla sorgente viene ripristinata prima dell’esportazione.

## Separare ruolo di accesso e ruolo dati · supabase

[schema/postgrest.sql](schema/postgrest.sql) · 2–7

Il processo PostgREST dispone di un ruolo di accesso dedicato.

Il ruolo applicativo si attiva con la sessione sintetica del test.

## Distinguere codici uguali tra utenti · supabase

[schema/postgrest.sql](schema/postgrest.sql) · 9–17

Combina codice e proprietario nella chiave.

Il proprietario predefinito proviene dal soggetto del token verificato dalla Data API.

## Applicare RLS anche agli aggiornamenti · supabase

[schema/postgrest.sql](schema/postgrest.sql) · 19–25

La regola filtra le righe e limita il proprietario dopo la scrittura.

Il collaudo usa due identità sintetiche e controlla anche il rifiuto della chiamata anonima.

## Creare e rileggere da JavaScript · dbcodice

[orm/javascript.mjs](orm/javascript.mjs) · 5–13

Apri il file di prova e usa i segnaposto della INSERT.

Il controllo successivo legge il nome per ID.

## Gestire una versione superata da Node · dbcodice

[orm/javascript.mjs](orm/javascript.mjs) · 14–16

La prima modifica restituisce uno.

Ripetendo il comando con la stessa versione il conteggio scende a zero.

## Annullare il lotto dopo un duplicato · dbcodice

[orm/javascript.mjs](orm/javascript.mjs) · 18–28

Provoca un conflitto nella seconda istruzione.

Verifica che il primo aggiornamento sia annullato e che il prodotto conservi tre pezzi.

## Eliminare e chiudere il file SQLite · dbcodice

[orm/javascript.mjs](orm/javascript.mjs) · 29–33

Eliminare e chiudere il file SQLite.

Elimina la versione aggiornata, verifica la lettura senza risultato e chiudi il file nel blocco finally.

## Leggere un record tipizzato in TypeScript · dbcodice

[node/crud.ts](node/crud.ts) · 6–14

Adatta il risultato del driver a un oggetto semplice.

Il test confronta tutti i campi della riga appena creata.

## Verificare scritture TypeScript su sette motori · dbcodice

[node/crud.ts](node/crud.ts) · 15–20

Il client riusa gli adattatori JavaScript del backend Node.

La seconda modifica con il token scaduto deve restituire false.

## Associare parametri in Qt SQL · dbcodice

[cpp/archivio.cpp](cpp/archivio.cpp) · 9–15

Prepara il comando e associa i valori nello stesso ordine dei segnaposto.

Verifica errori e numero di righe interessate.

## Creare e modificare con Qt SQL · dbcodice

[cpp/archivio.cpp](cpp/archivio.cpp) · 25–34

Il client C++ genera due token diversi.

La seconda modifica basata sulla vecchia versione deve lasciare la riga invariata.

## Annullare una modifica con Qt SQL · dbcodice

[cpp/archivio.cpp](cpp/archivio.cpp) · 36–47

Cambia il saldo dentro la transazione, annulla e rileggi.

Il test usa SQLite, PostgreSQL, MySQL e SQL Server.

## Inviare la versione con Qt Network · dbcodice

[cpp/http.cpp](cpp/http.cpp) · 10–24

Invia la chiave temporanea e la versione sul client da terminale.

In una finestra usa invece il segnale finished senza un ciclo di attesa annidato.

## Provare il CRUD da C++ tramite HTTP · dbcodice

[cpp/http.cpp](cpp/http.cpp) · 67–79

Il client contatta FastAPI sui sette motori.

Prima di eliminare verifica che il token precedente sia rifiutato.

## Aggiornare dalla Data API con C++ · dbcodice

[cpp/http.cpp](cpp/http.cpp) · 52–65

Aggiungi ID e versione alla query.

Controlla che la cancellazione superata non restituisca righe e che quella corrente rimuova il record.

## Aggiornare un hash Redis con hiredis · dbcodice

[cpp/documenti.cpp](cpp/documenti.cpp) · 33–47

Crea una chiave assente, leggila e confronta il token nello script Lua.

Le due versioni costanti appartengono solo alla prova isolata.

## Creare e trovare un documento BSON · dbcodice

[cpp/documenti.cpp](cpp/documenti.cpp) · 72–84

Creare e trovare un documento BSON.

Inserisci il prodotto con identificativo numerico e controlla che il filtro sulla versione identifichi un documento.

## Aggiornare il documento e verificare il conteggio · dbcodice

[cpp/documenti.cpp](cpp/documenti.cpp) · 85–98

Leggi i contatori del driver MongoDB.

La cancellazione con la versione iniziale deve lasciare invariato il documento aggiornato.

## Preparare il client del contratto HTTP · dbcodice

[prove/contratto.mjs](prove/contratto.mjs) · 3–15

Contatta esclusivamente il server locale e limita il tempo di attesa.

Le risposte devono impedire il riuso da una cache.

## Provare input errati e duplicati · dbcodice

[prove/contratto.mjs](prove/contratto.mjs) · 37–46

Prima dell’inserimento prova la richiesta senza chiave e due corpi non validi.

Verifica che il duplicato non abbia cambiato la versione.

## Provare accenti, simboli e paginazione · dbcodice

[prove/contratto.mjs](prove/contratto.mjs) · 47–56

Controlla la sequenza precisa dei codici.

Prova anche modalità inesistenti, limiti e intervalli non validi.

## Simulare due modifiche dalla stessa versione · dbcodice

[prove/contratto.mjs](prove/contratto.mjs) · 57–64

Invia in parallelo due richieste con lo stesso ETag.

Richiedi un successo e un conflitto, quindi rileggi il record vincente.

## Evitare il riuso di una versione eliminata · dbcodice

[prove/contratto.mjs](prove/contratto.mjs) · 65–71

Cancella, ricrea lo stesso codice e prova a inviare il vecchio token.

Deve essere rifiutato anche se il numero del prodotto è identico.

## Verificare le modifiche fra quattro backend · dbcodice

[prove/avvio.mjs](prove/avvio.mjs) · 49–59

FastAPI crea la riga.

Node e ASP.NET Core competono per aggiornarla e Axum controlla la versione risultante prima di eliminare.

## Seguire un esempio completo da terminale · dbcodice

[prove/percorso.mjs](prove/percorso.mjs) · 24–37

Ripeti la sequenza con un file SQLite temporaneo e il server Node.

La stampa evidenzia quali richieste cambiano i dati.

## Passare da segnaposto generici a PostgreSQL · dbcodice

[node/deposito.js](node/deposito.js) · 35–43

Numerare i marcatori è sicuro qui perché le query sono costanti prive di punti interrogativi letterali.

Non applicare questa sostituzione a SQL libero.

## Controllare le righe modificate in MySQL · dbcodice

[node/deposito.js](node/deposito.js) · 44–50

Usa la funzione execute con valori separati e verifica affectedRows.

Ogni aggiornamento riuscito cambia anche la versione.

## Leggere il conteggio SQL Server da Node · dbcodice

[node/deposito.js](node/deposito.js) · 51–59

Ottieni il conteggio subito dopo l’istruzione nello stesso batch.

Il campione usa LocalDB e autenticazione integrata.

## Leggere testo Unicode tramite ODBC in Rust · dbcodice

[rust/src/odbc.rs](rust/src/odbc.rs) · 16–28

Recupera il nome nella codifica estesa del driver.

La versione contiene solo caratteri ASCII.

## Legare valori ODBC in Rust · dbcodice

[rust/src/odbc.rs](rust/src/odbc.rs) · 33–47

Legare valori ODBC in Rust.

Associa i parametri come tupla e libera il risultato prima di leggere il numero di righe interessate.

## Creare i parametri con DbCommand · dbcodice

[csharp/Deposito.cs](csharp/Deposito.cs) · 76–90

Il provider produce il proprio oggetto parametro.

Associa al comando soltanto i valori previsti per quella operazione.

## Chiudere le risorse condivise con ASP.NET · dbcodice

[csharp/Deposito.cs](csharp/Deposito.cs) · 187–192

Rilascia client HTTP, Redis e MongoDB allo spegnimento del processo.

Verifica prima che siano stati creati.
