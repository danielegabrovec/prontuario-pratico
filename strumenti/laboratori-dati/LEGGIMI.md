# Atlante dati · guida di laboratorio

Il progetto è una raccolta di sorgenti eseguibili. Non contiene dati personali, password, server preinstallati o programmi compilati. Estrai tutti i file in una nuova cartella. Apri PowerShell dove si trovano `percorso.mjs` e `package.json`. I comandi presuppongono Windows x64. La lettura del Prontuario è offline. Per installare i driver al primo avvio può servire Internet.

- **INDICE.html** apre il repository offline. Filtra per sezione, database o linguaggio e cerca anche nel codice. Lascia i file estratti nelle rispettive cartelle.
- **ALGORITMI.md** rimanda alle righe dei file del repository. Nella cartella `algoritmi` trovi i quattro file SQL e le funzioni MongoDB e Redis. Le funzioni SQL per Supabase e i test del client sono in `cloud`.
- **CONNESSIONI.md** contiene le combinazioni dei driver e i comandi dei sei linguaggi. Il manuale HTML offre anche il confronto fra motori.
- **prove/** contiene i test del campione, la misura dell’indice e le richieste HTTP. I test creano oggetti e modificano i dati. Usa database nuovi, esclusivamente locali e sacrificabili.

## 1. Prima esecuzione, senza installare un server

Servono Node 24.22 x64 con npm e Python 3.13 x64. Il lanciatore comune usa Node per selezionare un progetto e Python per creare e verificare i dati iniziali. Le connessioni vere sono aperte dal linguaggio selezionato. Per un progetto già predisposto puoi avviare direttamente il programma del linguaggio senza il lanciatore.

```powershell
node -v
python --version
npm ci --ignore-scripts
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r python/requirements.txt
npm run tipi
npm test
$env:ATLANTE_FILE = Join-Path $PWD 'dati-locali.sqlite'
node percorso.mjs sqlite py
node percorso.mjs sqlite js
node percorso.mjs sqlite ts
```

Il primo comando di lettura crea il file se manca, prepara tabelle, indici, vista e dati. I successivi riaprono il file selezionato e stampano **Penna**. Senza ATLANTE_FILE il lanciatore sceglie una nuova cartella per ogni avvio SQLite. Se trovi una tabella assente, controlla il percorso del file e riparti con un nome nuovo. Non sovrascrivere un archivio esistente.

I tre prodotti sono Quaderno, codice 1, quattro pezzi da 250 centesimi, Penna, codice 2, due pezzi da 120 e Gomma, codice 3, zero pezzi da 80. Valore iniziale 1.240 centesimi. Un prelievo di tre quaderni lascia 490 centesimi. Lo script ripristina il campione dopo il confronto.

## 2. Collegare un altro linguaggio

Lascia ATLANTE_FILE impostato. Il primo argomento è il motore e il secondo il client o il backend. I client da terminale eseguono una lettura per ID. Le scritture si trovano nei sorgenti degli algoritmi e nel backend FastAPI.

| Client | Driver SQL | Driver non SQL e Supabase |
|---|---|---|
| Python | sqlite3, psycopg, mysql.connector, pyodbc | PyMongo, redis-py, httpx |
| JavaScript e TypeScript su Node | node:sqlite, pg, mysql2, msnodesqlv8 | mongodb, redis, fetch |
| C# | Microsoft.Data.Sqlite, Npgsql, MySqlConnector, Microsoft.Data.SqlClient | MongoDB.Driver, StackExchange.Redis, HttpClient |
| Rust | SQLx, odbc-api | mongodb, redis, reqwest |
| C++ | Qt SQL e driver QSQLITE, QPSQL, QMYSQL, QODBC | mongo-c-driver, hiredis, Qt Network |

Su Supabase i sei client passano dalla Data API con la sessione dell’utente. Il database sottostante resta protetto da RLS. Nessun programma richiede una chiave di servizio. JavaScript e TypeScript in questi esempi vengono eseguiti da Node. Per una pagina web con PostgreSQL, MySQL, SQL Server, Redis o MongoDB usa un backend, senza portare password o driver del database nel browser.

### C# e Rust

Installa il kit .NET con runtime ASP.NET Core 10. Per Rust servono Cargo, una toolchain con supporto all’edizione 2024, compilatore e linker nativi e ODBC. La build verificata usa Rust 1.100.1. Se hai impostato CARGO_TARGET_DIR personalizzato, usa direttamente il binario nella directory corrispondente invece del percorso predefinito.

```powershell
dotnet restore csharp --locked-mode
dotnet build csharp -c Release --no-restore
node percorso.mjs sqlite cs
cargo build --manifest-path rust/Cargo.toml --locked
node percorso.mjs sqlite rust
```

### C++ e Qt 6

Apri il terminale del kit Qt con Sql e Network. Adatta i percorsi. Sono necessari CMake e Ninja.

```powershell
$qt='C:\Qt\6.12.0\mingw_64'
$env:Path="$qt\bin;C:\Qt\Tools\mingw1310_64\bin;C:\Qt\Tools\Ninja;$env:Path"
cmake -S cpp -B build -G Ninja "-DCMAKE_PREFIX_PATH=$qt" -DCMAKE_BUILD_TYPE=Release
cmake --build build
node percorso.mjs sqlite cpp
```

Per PostgreSQL aggiungi la directory di libpq al PATH. Per MySQL servono il plugin QMYSQL corrispondente al kit Qt e la sua libreria client. Se il plugin non è distribuito con il kit, segui la [procedura Qt](https://doc.qt.io/qt-6/sql-driver.html). Per SQL Server è necessario il driver ODBC 17 x64. Il tutorial usa autenticazione integrata Windows.

Per MongoDB e Redis installa nel tuo ambiente di sviluppo le librerie e gli header di mongo-c-driver 2.5, libbson 2 e hiredis 1.5, compresi i file richiesti dalle DLL. Il collaudo ha usato pacchetti MSYS2 UCRT64 estratti localmente. Nel terminale MSYS2 UCRT64 i pacchetti hanno nomi `mingw-w64-ucrt-x86_64-mongo-c-driver` e `mingw-w64-ucrt-x86_64-hiredis`. Torna in PowerShell e punta alla relativa directory di installazione.

```powershell
$base='C:\msys64\ucrt64'
$env:Path="$base\bin;$env:Path"
cmake -S cpp -B build -G Ninja "-DCMAKE_PREFIX_PATH=$qt;$base" -DCON_NOSQL=ON -DCMAKE_BUILD_TYPE=Release
cmake --build build --target documenti
```

## 3. Preparare i motori

Per ogni motore apri una sessione dedicata. Usa le variabili indicate in CONNESSIONI.md e un archivio senza tabelle. Le variabili ATLANTE_* durano solo nel terminale e nei suoi processi figli. La password viene richiesta in modo interattivo. Non inserire stringhe di connessione personali nei sorgenti. I client del laboratorio sono limitati a loopback.

### PostgreSQL

Da psql collegato al cluster locale di prova come amministratore crea un ruolo dedicato. Il comando con la barra inversa appartiene a psql. CREATE DATABASE richiede l’esecuzione fuori da una transazione.

```sql
CREATE ROLE lab_app LOGIN;
\password lab_app
CREATE DATABASE lab_inventario OWNER lab_app;
```

Il test usa PostgreSQL 18. Controlla che il ruolo possa creare tabelle, funzioni e viste nello schema public del database appena creato. Non eseguire le prove in un database condiviso. Torna in PowerShell.

### MySQL

Da una console MySQL 8 sul server locale di laboratorio crea il database. Crea un account con password casuale tramite l’amministrazione locale e concedi solo i privilegi sul campione. Il comando IDENTIFIED BY RANDOM PASSWORD mostra la password generata una volta. Conservala nel gestore locale e non copiarla nel manuale.

```sql
CREATE DATABASE lab_inventario CHARACTER SET utf8mb4;
CREATE USER 'lab_app'@'127.0.0.1' IDENTIFIED BY RANDOM PASSWORD;
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, INDEX, REFERENCES, CREATE VIEW,
      SHOW VIEW, CREATE ROUTINE, EXECUTE
ON lab_inventario.* TO 'lab_app'@'127.0.0.1';
```

### Primo caricamento di PostgreSQL, MySQL, SQL Server, MongoDB e Redis

Scegli il motore in CONNESSIONI.md. Per SQL Server crea solo l’istanza LocalDB dedicata. Per Redis e MongoDB sono disponibili anche comandi Docker con porte pubblicate su loopback. Non usare dati di produzione. Non creare di nuovo le strutture quando cambi lingua.

Esempio completo per PostgreSQL dopo la creazione del database. Con gli altri motori sostituisci le variabili e l’argomento pg con mysql, sqlserver, mongo o redis.

```powershell
$env:ATLANTE_PORTA='5432'
$env:ATLANTE_DB='lab_inventario'
$env:ATLANTE_UTENTE='lab_app'
$env:ATLANTE_PASSWORD=[Net.NetworkCredential]::new('',(Read-Host 'Password del laboratorio' -AsSecureString)).Password
$env:ATLANTE_PREPARA='campione'
node percorso.mjs pg py
Remove-Item Env:ATLANTE_PREPARA
node percorso.mjs pg ts
node percorso.mjs pg cs
```

Per avviare il client da solo, imposta anche `$env:ATLANTE_MOTORE='pg'` e lancia il comando del file sorgente. Il backend non dipende dal processo del lanciatore una volta ricevute le variabili. Con SQL Server il campione usa tempdb, che si azzera al riavvio del motore. Con Redis usa una nuova istanza con Search. Nessuna prova deve svuotare un database già esistente.

### Supabase

Il progetto in supabase/config.toml usa API 58421 e PostgreSQL 58422. Servono Docker, Supabase CLI, PostgREST, Auth, Realtime, Storage ed Edge Runtime. Le chiamate di prova usano due account sintetici, conferme email disabilitate e un bucket privato. Non collegare un progetto remoto. Esegui lo stack esclusivamente in una macchina di laboratorio isolata dalla rete esterna.

La prova ha rilevato che Docker Desktop può pubblicare le porte su tutte le interfacce anche se la rete bridge ha un indirizzo predefinito di loopback. Prima di avviare la CLI isola la macchina. Nella VM di prova usa `supabase start` dalla radice estratta. Verifica gli indirizzi reali con `docker port supabase_db_atlante-prontuario-25d` e `docker port supabase_kong_atlante-prontuario-25d`. Prima di procedere servono associazioni esplicite `127.0.0.1:58422:5432` e `127.0.0.1:58421:8000`. Se compare 0.0.0.0 o [::], ferma lo stack. Correggi le pubblicazioni dei servizi Docker nella tua configurazione locale. Il controllo della guida interrompe la preparazione se le porte non sono locali.

A stack dedicato attivo e schema vuoto, avvia una sola volta la preparazione. Il file cloud/prepara.ps1 racchiude il primo script in un blocco DO per la versione CLI 2.101.0 provata. Non incollare l’output completo di supabase status nei log.

```powershell
.\cloud\prepara.ps1
$stato=supabase status -o json 2>$null | ConvertFrom-Json
if ($stato.API_URL -ne 'http://127.0.0.1:58421') {throw 'Progetto inatteso'}
$env:ATLANTE_PUBBLICA=$stato.PUBLISHABLE_KEY
Remove-Variable stato
node cloud/avvia.mjs
node percorso.mjs supabase py
```

La funzione si trova in supabase/functions/riepilogo/index.ts. Verifica che il runtime locale la serva. La RPC calcola i totali con i permessi del chiamante. Il programma cloud/avvia.mjs controlla sessioni, isolamento tra utenti, prelievi concorrenti, notifiche, file e invocazione della funzione. Il lanciatore crea una nuova sessione su ogni avvio Supabase. Non aspettarti di trovare fra utenti diversi i prodotti creati nelle sessioni precedenti.

Non usare questa configurazione a sessione singola come backend multiutente. In un servizio condiviso ricava l’identità dalla richiesta autenticata e usa un client contestuale con la sessione del chiamante. Proteggi file e righe con regole coerenti. I privilegi sulle tabelle e le policy sulle righe svolgono compiti diversi.

## 4. Dal database ai backend

Scegli un solo motore, prepara il campione e conserva le variabili. I comandi qui usano SQLite per ripartire da zero senza server esterni. Sostituisci sqlite con pg, mysql, sqlserver, mongo, redis o supabase dopo avere configurato il motore.

| Applicazione | Porta | Avvio dal progetto estratto | Responsabilità |
|---|---:|---|---|
| FastAPI | 58530 | `node percorso.mjs sqlite fastapi` | GET per ID, GET per prefisso e POST con chiave di prova |
| Node + TypeScript | 58531 | `node percorso.mjs sqlite node` | GET per ID |
| ASP.NET Core | 58532 | `node percorso.mjs sqlite aspnet` | GET per ID |
| Axum | 58533 | `node percorso.mjs sqlite axum` | GET per ID |

Le tre API di sola lettura sono locali, senza autenticazione. Non esporle sulla rete. Esegui FastAPI da una finestra PowerShell figlia per condividere file e chiave temporanea. Usa un nuovo file di prova se hai già eseguito il POST in una sessione precedente.

```powershell
$env:ATLANTE_FILE = Join-Path $PWD 'dati-api.sqlite'
$env:ATLANTE_API_KEY = [guid]::NewGuid().ToString()
Start-Process powershell.exe -WorkingDirectory $PWD -ArgumentList '-NoExit','-Command','node percorso.mjs sqlite fastapi'
```

Quando il servizio è pronto, dal terminale padre leggi la riga 2 e inserisci la riga 4. La chiave viene letta dall’ambiente del processo, senza inserirla nel codice sorgente.

```powershell
$base = 'http://127.0.0.1:58530'
$h = @{'X-Laboratorio'=$env:ATLANTE_API_KEY}
Invoke-RestMethod "$base/prodotti/2" -Headers $h
$body = @{id=4; nome="50%_d'oro"; pezzi=3; centesimi=125} | ConvertTo-Json
Invoke-RestMethod "$base/prodotti" -Method Post -ContentType application/json -Headers $h -Body $body
Invoke-RestMethod "$base/ricerca?q=50%25_" -Headers $h
```

La prima richiesta restituisce Penna. La seconda crea il prodotto e la terza trova il nome contenente la percentuale. Nell’URL il simbolo % diventa %25. In SQL il driver mantiene separati i parametri e la clausola ESCAPE tratta percentuale e trattino basso come testo. In MongoDB la regex è ancorata e i caratteri del prefisso sono resi letterali. In Redis il programma usa un intervallo lessicografico. Supabase espone la RPC prefisso_atlante.

Ripeti il POST con lo stesso codice per osservare 409. Invia una quantità negativa per verificare 422. Senza X-Laboratorio FastAPI risponde 401. Una lettura di un codice inesistente produce 404. Se il driver non riesce a completare il lavoro, le API usano 503. Non ritentare alla cieca una scrittura dopo un timeout. Verifica prima se il codice è già stato registrato.

Per la verifica fra backend, ferma il server della finestra figlia con Ctrl+C. Dal terminale padre avvia un altro backend sullo stesso archivio. Per esempio `node percorso.mjs sqlite node`. In un secondo terminale usa `Invoke-RestMethod http://127.0.0.1:58531/prodotti/4`. La riga deve essere la stessa. Ripeti cambiando porta per ASP.NET e Axum. In Supabase, per confrontare la stessa riga fra backend occorre la stessa sessione utente, come nel collaudo, mentre il lanciatore dimostrativo genera un nuovo utente per esecuzione.

### Dal frontend al servizio

La finestra PySide6 non apre il database. Il file `python/ricerca.ui` è modificabile in Qt Designer. `python/finestra.py` usa QNetworkAccessManager. Mantieni FastAPI attivo e usa la stessa chiave HTTP. Per provare il controllo in una sessione pulita, passa soltanto ATLANTE_HTTP e ATLANTE_API_KEY. Il collaudo esclude le variabili di accesso ai database dal processo grafico.

```powershell
.\.venv\Scripts\python.exe -m pip install PySide6==6.12.1
.\.venv\Scripts\python.exe python/finestra.py
```

Digita PEN e premi Invio. La finestra disabilita Cerca fino alla risposta e mostra Penna. Ferma il server e riprova per leggere lo stato di errore. Nessuna credenziale permanente deve essere inclusa in un’applicazione distribuita.

## 5. Studiare le query nel repository

Per creare il campione completo usa il lanciatore. Per procedere a mano, parti da un database separato e vuoto. Apri `algoritmi/sqlite.sql` nella console SQLite, `pg.sql` in psql o pgAdmin, `mysql.sql` in MySQL Workbench e `sqlserver.sql` in SSMS su tempdb dell’istanza di laboratorio. Il file è un repertorio di blocchi. Ogni commento `-- @nome` identifica una singola operazione.

1. Abilita foreign_keys e WAL per SQLite prima di aprire transazioni. Esegui crea, carica, indice e vista. Per SQL Server invia CREATE VIEW e CREATE PROCEDURE come batch separati. La funzione PostgreSQL racchiusa tra doppi simboli dollaro va selezionata per intero.
2. Confronta cerca, prefisso, intervallo, pagina, totale e gruppi. Usa il filtro per chiave per una riga, il prefisso per la ricerca iniziale, il testo indicizzato per le parole e la paginazione per codice per riprendere da un risultato stabile.
3. Per ricerche FTS5 crea e popola prima la tabella virtuale. È una copia didattica separata, non mantenuta automaticamente dalle INSERT successive. Per MySQL crea l’indice FULLTEXT prima della chiamata MATCH. In SQL Server il campione usa LIKE Unicode. Non richiede il servizio opzionale di ricerca full-text.
4. Esegui movimenti e registra prima di join, mancanti e progressivo. Il registro è un esercizio indipendente. In produzione, se conservi sia movimenti sia giacenza, mantienili coerenti nella stessa transazione.
5. Le prove del prelievo aprono due connessioni e sincronizzano le richieste su una barriera. Il saldo deve scendere da quattro a uno. La seconda richiesta non deve consumare altri pezzi. Il collaudo provoca anche un duplicato in un lotto e verifica dopo la riapertura che il primo inserimento sia stato annullato.
6. In MongoDB la modifica condizionata riguarda un singolo documento. In Redis lo script Lua esegue il controllo e il decremento sul server. L’indivisibilità rispetto agli altri client non equivale al rollback SQL. Non assumere transazioni distribuite o fra documenti da queste prove.
7. Le ricerche di prefisso sono limitate a cinquanta risultati. Redis seleziona per nome prima di riordinare i codici. Le collazioni SQL, la normalizzazione Unicode e la ricerca testuale possono produrre risposte diverse per altre lingue. Gli esempi non dimostrano equivalenza universale.

### Misurare prima di ottimizzare

Su un archivio SQL di prova in cui non esiste la tabella atlante_misure, imposta ATLANTE_MOTORE e le altre variabili della connessione.

```powershell
$env:ATLANTE_MOTORE='sqlite'
$env:ATLANTE_FILE = Join-Path $PWD 'misure.sqlite'
.\.venv\Scripts\python.exe prove/indice.py
```

Il programma crea 20.000 codici, esegue cinque letture di riscaldamento e cinquanta letture misurate, aggiunge un indice univoco e ripete le stesse richieste. Ogni risultato viene controllato. I valori sono in millisecondi, compreso il tempo del driver. Ripeti su un nuovo archivio se vuoi un’altra serie. Valuta anche costo di inserimento, spazio e manutenzione prima di aggiungere indici.

## 6. Passare dal laboratorio a un’applicazione

I sei client da terminale aprono e chiudono la connessione per rendere osservabile ogni fase. In un servizio persistente crea le risorse condivise all’avvio. Preleva una connessione dal pool per il tempo necessario, termina la transazione anche in caso di errore, poi restituiscila. Non mantenere una transazione aperta durante una chiamata di rete o mentre l’utente decide cosa fare. Chiudi il pool allo spegnimento del processo.

- Con SQLite limita la durata delle scritture e usa una copia di sicurezza coerente con WAL. Le chiavi esterne vanno attivate su ogni connessione.
- In PostgreSQL e MySQL separa ruolo di creazione dello schema e ruolo dell’applicazione. In SQL Server usa un database applicativo persistente anziché tempdb. Per sistemi remoti configura TLS con verifica del certificato e timeout adatti all’ambiente.
- In MongoDB riusa il client del processo. Per operazioni fra documenti valuta una transazione su un deployment compatibile. Quando rinomini prodotti mantieni allineate le chiavi normalizzate.
- In Redis definisci invalidazione, scadenze e politica di persistenza. Le chiavi del laboratorio sono fisse e non contengono una separazione per tenant. Prima di usare un cluster verifica la posizione delle chiavi usate dallo stesso script.
- In Supabase conserva la chiave pubblicabile nel client e verifica la sessione sul server. Convalida separatamente i permessi di righe, funzioni e file. L’assenza di eventi durante una finestra di test non prova la consegna futura.

## 7. Chiusura e ripristino

Chiudi le API con Ctrl+C e termina i terminali per scartare le variabili di sessione. Per SQLite conserva il file creato se vuoi rivedere i dati. Per LocalDB usa `sqllocaldb stop lab_inventario` soltanto per la tua nuova istanza. Con i container temporanei creati dai comandi della guida, `docker stop lab-inventario-redis` e `docker stop lab-inventario-mongo` li arrestano. L’opzione --rm rimuove il container e le relative modifiche temporanee. Per Supabase esegui `supabase stop` dalla radice di questo solo progetto locale. Arrestare lo stack non equivale a eliminare tutti i volumi. Prima di qualsiasi cancellazione controlla sempre istanza, dati e copia di sicurezza.

## Riferimenti tecnici

- [PostgreSQL e indici](https://www.postgresql.org/docs/current/indexes.html)
- [SQLite e FTS5](https://www.sqlite.org/fts5.html)
- [MySQL e indici testuali](https://dev.mysql.com/doc/refman/8.0/en/fulltext-search.html)
- [SQL Server e ODBC](https://learn.microsoft.com/sql/connect/odbc/)
- [Driver MongoDB](https://www.mongodb.com/docs/drivers/)
- [Client Redis](https://redis.io/docs/latest/develop/clients/)
- [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [Storage](https://supabase.com/docs/guides/storage/security/access-control) e [Realtime](https://supabase.com/docs/guides/realtime/postgres-changes)
