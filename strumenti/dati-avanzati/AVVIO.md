# Configurazioni di laboratorio

Leggi prima LEGGIMI.md. Apri PowerShell nella cartella estratta. Parti da un database separato e vuoto per ogni nuovo collaudo. Non utilizzare istanze di lavoro. Lo schema è diverso da quello del laboratorio Atlante dati precedente. Qui la tabella si chiama articoli e le versioni sono obbligatorie nelle modifiche.

## Strumenti comuni

Riferimento Windows x64, Node 24.22, npm 11, Python 3.13, .NET SDK 11 con runtime ASP.NET Core e .NET 10, Rust 1.100.1, Qt 6.12 e MinGW 13.1. La cartella degli strumenti di sistema deve essere nel PATH. Il primo ripristino richiede Internet o una cache locale completa. I file bloccati sono package-lock.json, python/requirements.txt, csharp/packages.lock.json e i due Cargo.lock.

```powershell
npm ci --ignore-scripts
npm rebuild better-sqlite3
npm run genera
npm run tipi
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r python/requirements.txt
node prove/percorso.mjs
```

Il comando npm rebuild abilita il componente SQLite nativo usato dai due progetti TypeScript. Prisma genera il client dalle dichiarazioni in orm/prisma/schema.prisma. Non modificare i file generati. Per i soli test HTTP con Node e FastAPI bastano npm ci e l’ambiente Python. La guida di base descrive l’uscita del primo esercizio.

## Compilare i progetti scelti

### ASP.NET Core ed EF Core

```powershell
dotnet restore csharp --locked-mode
dotnet build csharp -c Release --no-restore
node prove/esegui.mjs cs
node prove/orm.mjs "EF Core"
```

Il medesimo eseguibile espone il server oppure, con --ef, esegue il test del contesto EF Core. Il programma da terminale prova la concorrenza con due contesti separati. La versione è configurata come token di concorrenza. Dopo una eccezione occorre ricaricare la riga e valutare le differenze.

### Rust, SQLx e Diesel

Usa Cargo con supporto all’edizione 2024, compilatore nativo, linker e Windows SDK. SQLx usa SQLite, PostgreSQL e MySQL. Il percorso SQL Server usa ODBC, i percorsi non relazionali hanno i propri driver. Diesel usa un progetto autonomo con SQLite incorporato.

```powershell
cargo build --manifest-path rust/Cargo.toml --locked
cargo build --manifest-path orm/diesel/Cargo.toml --locked
node prove/esegui.mjs rust
node prove/orm.mjs SQLx
node prove/orm.mjs Diesel
```

Il lanciatore cerca i binari debug nelle due cartelle target oppure nella cartella indicata da CARGO_TARGET_DIR. Il blocco SQLx usa una transazione esplicita, mentre Diesel annulla il blocco restituendo RollbackTransaction. I token costanti di Diesel sono riservati alla prova isolata, non a scritture reali.

### C++20 con Qt SQL e Qt Network

Adatta i percorsi al kit Qt installato. Per PostgreSQL servono QPSQL e libpq, per MySQL QMYSQL e libmysql, per SQL Server QODBC e ODBC Driver 17 x64. Usa driver e librerie della stessa architettura. Il pacchetto non distribuisce DLL. Se manca un plugin consulta la [guida ai driver Qt](https://doc.qt.io/qt-6/sql-driver.html).

```powershell
$qt='C:\Qt\6.12.0\mingw_64'
$env:Path="$qt\bin;C:\Qt\Tools\mingw1310_64\bin;C:\Qt\Tools\Ninja;$env:Path"
cmake -S cpp -B build -G Ninja "-DCMAKE_PREFIX_PATH=$qt" -DCMAKE_BUILD_TYPE=Release
cmake --build build
node prove/orm.mjs "C++"
```

Per i client diretti MongoDB e Redis configura anche mongo-c-driver 2.5, libbson 2 e hiredis 1.5. Nel kit MSYS2 UCRT64 i pacchetti sono mingw-w64-ucrt-x86_64-mongo-c-driver e mingw-w64-ucrt-x86_64-hiredis. Servono header, librerie di importazione e DLL delle dipendenze. Con i pacchetti installati nella posizione predefinita esegui:

```powershell
$base='C:\msys64\ucrt64'
$env:Path="$base\bin;$env:Path"
cmake -S cpp -B build -G Ninja "-DCMAKE_PREFIX_PATH=$qt;$base" -DCON_NOSQL=ON
cmake --build build --target documenti
```

Dopo la preparazione del motore usa `.\build\scrivi.exe` per SQL o Data API e `.\build\documenti.exe` per MongoDB e Redis. Le prove usano il codice 20 e lo rimuovono a fine esecuzione. Il programma Qt con --http richiede FastAPI attivo, ATLANTE_HTTP impostato sulla porta del servizio e ATLANTE_API_KEY identica sul client e sul server. L’attesa con QEventLoop è destinata al programma di prova da terminale.

### Python, JavaScript, TypeScript, Prisma e Drizzle

```powershell
node prove/esegui.mjs py
node prove/esegui.mjs node
node prove/orm.mjs SQLAlchemy
node prove/orm.mjs JavaScript
node prove/orm.mjs TypeScript
node prove/orm.mjs Prisma
node prove/orm.mjs Drizzle
```

Il test ORM crea e chiude ogni volta un file SQLite distinto, verifica i dati dopo l’operazione e rimuove la copia temporanea. Usa Python senza -O e senza PYTHONOPTIMIZE per eseguire le verifiche. TypeScript usa il livello di accesso JavaScript anche sulle altre sorgenti. Drizzle e Prisma usano l’adattatore SQLite nel percorso di confronto.

## Avviare i quattro servizi

Con tutti i binari compilati e SQLite, `npm test` avvia e chiude i quattro processi su porte locali libere. Puoi provare un solo servizio con `node prove/esegui.mjs py`, sostituendo py con node, cs o rust. Per i nove programmi SQLite usa `node prove/orm.mjs`. Per includere il client HTTP C++ nel collaudo incrociato imposta `$env:ATLANTE_QT='1'` dopo aver compilato il progetto Qt.

Per tenere acceso un servizio, imposta le variabili del database nel suo terminale. Usa una chiave nuova per le prove e cambia ATLANTE_HTTP se la porta è occupata. La procedura con finestra figlia in LEGGIMI.md permette di mantenere la chiave anche nel terminale chiamante.

| Backend | Porta predefinita | Comando |
|---|---:|---|
| FastAPI | 58610 | `.\.venv\Scripts\python.exe python/api.py` |
| Node.js e TypeScript | 58611 | `node node/api.ts` |
| ASP.NET Core | 58612 | `dotnet csharp/bin/Release/net10.0/Deposito.dll` |
| Axum | 58613 | `.\rust\target\debug\atlante-avanzato.exe` |

I quattro server accettano operazioni su /articoli e /articoli/{id}. Le chiavi sono temporanee. Il progetto non espone un endpoint di amministrazione degli archivi. Non collegare un client browser direttamente alle credenziali di un database. Per una distribuzione pubblica occorrono autenticazione per utente, autorizzazioni per risorsa, TLS e limiti di richiesta omogenei.

## Preparare il database

I programmi non scelgono la destinazione dalla richiesta HTTP. La configurazione è locale al processo. Non riutilizzare i nomi del laboratorio su un sistema condiviso. Dopo l’avvio del motore, verifica esplicitamente connessione e destinazione prima di creare il campione.

### SQLite

```powershell
$env:ATLANTE_MOTORE='sqlite'
$env:ATLANTE_FILE=Join-Path $PWD 'avanzato.sqlite'
.\.venv\Scripts\python.exe python/manutenzione.py crea $env:ATLANTE_FILE
```

Per le altre sorgenti scegli una sola configurazione di seguito. Dopo avere predisposto il database esegui il passaggio **Caricamento e verifica** una sola volta.

### PostgreSQL

Da psql collegato al solo server di laboratorio imposta un ruolo dedicato. Il comando con la barra inversa va eseguito da psql.

```sql
CREATE ROLE lab_app LOGIN;
\password lab_app
CREATE DATABASE lab_avanzato OWNER lab_app;
```

```powershell
$env:ATLANTE_MOTORE='pg'
$env:ATLANTE_PORTA='5432'
$env:ATLANTE_DB='lab_avanzato'
$env:ATLANTE_UTENTE='lab_app'
$env:ATLANTE_PASSWORD=[Net.NetworkCredential]::new('',(Read-Host 'Password di laboratorio' -AsSecureString)).Password
```

Per il ripristino nativo occorre un account di prova separato con autorizzazione a creare il database di destinazione. Non assegnare questa autorizzazione al ruolo dell’applicazione.

### MySQL

Nella console MySQL dell’istanza locale usa un account dedicato. La password casuale generata dal server è mostrata alla creazione, conservala fuori dal repository.

```sql
CREATE DATABASE lab_avanzato CHARACTER SET utf8mb4;
CREATE DATABASE lab_ripristino CHARACTER SET utf8mb4;
CREATE USER 'lab_app'@'127.0.0.1' IDENTIFIED BY RANDOM PASSWORD;
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE ON lab_avanzato.* TO 'lab_app'@'127.0.0.1';
GRANT SELECT, INSERT, CREATE, ALTER, LOCK TABLES ON lab_ripristino.* TO 'lab_app'@'127.0.0.1';
```

```powershell
$env:ATLANTE_MOTORE='mysql'
$env:ATLANTE_PORTA='3306'
$env:ATLANTE_DB='lab_avanzato'
$env:ATLANTE_UTENTE='lab_app'
$env:ATLANTE_PASSWORD=[Net.NetworkCredential]::new('',(Read-Host 'Password di laboratorio' -AsSecureString)).Password
```

### SQL Server

Usa una nuova istanza LocalDB 17 con il driver ODBC 17. Il campione vive in tempdb, che si azzera al riavvio del motore. Mantieni l’istanza in esecuzione fino alla fine.

```powershell
sqllocaldb create lab_avanzato 17.0
sqllocaldb start lab_avanzato
$env:ATLANTE_MOTORE='sqlserver'
$env:ATLANTE_ISTANZA='lab_avanzato'
```

### MongoDB e Redis

Usa un mongod di prova sulla porta assegnata o i container effimeri seguenti. Attendi che il servizio sia pronto e verifica con docker port che risponda solo su loopback. Non riutilizzare una cache di lavoro.

```powershell
docker run --rm -d --name lab-av-mongo -p 127.0.0.1:58437:27017 mongo:8.0
$env:ATLANTE_MOTORE='mongo'
$env:ATLANTE_DB='lab_avanzato'
$env:ATLANTE_PORTA='58437'
```

```powershell
docker run --rm -d --name lab-av-redis -p 127.0.0.1:58438:6379 redis:8.4-alpine
$env:ATLANTE_MOTORE='redis'
$env:ATLANTE_PORTA='58438'
```

In Redis il laboratorio utilizza un hash con chiave inventario:v2. Il confronto di versione e la modifica avvengono in uno script atomico sul singolo server. In MongoDB il filtro usa _id e versione nella stessa operazione. Queste prove non equivalgono a una transazione distribuita.

### Data API di Supabase

Per ripetere il collaudo con Docker Desktop locale e le dipendenze già installate usa i seguenti comandi nella radice estratta. Sono sufficienti Python e Node per la prima prova. Dopo la compilazione degli altri due backend puoi eseguire il secondo comando.

```powershell
node prove/data-api.mjs py,node
node prove/data-api.mjs
```

Ogni comando crea istanze temporanee nuove. Precarica le due immagini indicate di seguito se il primo download impiega più di un minuto. Non servono chiavi cloud. Il programma `prove/temporanei.mjs` prepara schema e ruoli in uno stack dedicato e lo arresta al termine.

Il percorso avanzato è riservato a un’istanza locale di PostgreSQL Supabase con PostgREST esposto direttamente alla radice su 127.0.0.1. Il file `schema/postgrest.sql` crea ruoli, schema magazzino e policy per l’utente del laboratorio. Applicalo solo a un database vuoto isolato. Imposta una password temporanea sul ruolo di connessione accesso_atlante e configura il servizio PostgREST con quel ruolo e con il solo schema magazzino. Non configurare un ruolo anonimo. Il progetto di prova usa le immagini supabase/postgres:17.6.1.172 e public.ecr.aws/supabase/postgrest:v14.10.

Configura il motore con ATLANTE_MOTORE uguale a supabase, ATLANTE_PORTA uguale alla porta locale del servizio REST e ATLANTE_SESSIONE uguale a un token temporaneo dell’ambiente di prova, con ruolo utente_atlante e soggetto UUID. Il processo deve ricevere soltanto la sessione dell’utente. Il collaudo degli autori configura i due container con porte casuali di loopback e genera due sessioni sintetiche, senza usare un progetto esterno. Il programma di prova è incluso nello ZIP. Per Auth, Storage, Realtime ed Edge Functions usa il laboratorio Atlante dati precedente. L’endpoint diretto di questo progetto non è intercambiabile con l’indirizzo cloud di Supabase.

### Caricamento e verifica

Per i server esterni al file SQLite, dopo aver scelto un motore e un archivio vuoto, esegui:

```powershell
$env:ATLANTE_CAMPIONE='nuovo'
.\.venv\Scripts\python.exe python/campione.py
Remove-Item Env:ATLANTE_CAMPIONE
node prove/archivio.mjs --campione
```

Il test multi-backend richiede tutti i binari già compilati. Ogni servizio riceve trenta richieste. Seguono sei operazioni incrociate. Il test aggiunge e rimuove i prodotti 4 e 7. Il comando `node node/crud.ts` usa il codice 20 e verifica anche la scrittura TypeScript diretta. Non eseguire due collaudi sullo stesso archivio.

Per l’esportazione dei campi comuni esegui `.\.venv\Scripts\python.exe python/portabile.py prova` solo sul campione. Il risultato atteso è Ripristino 1240 OK. Per il recupero su file distinti vedi LEGGIMI.md.

## Backup nativo PostgreSQL e MySQL

Imposta le variabili della sorgente e aggiungi al PATH le utilità del rispettivo motore. Usa una destinazione nuova con prefisso lab_. Il test controlla la singola tabella articoli e permette di verificare anche la conservazione dei token. Ferma le scritture durante il confronto.

```powershell
.\.venv\Scripts\python.exe python/copie_server.py copie lab_ripristino
```

In PostgreSQL occorrono pg_dump, createdb e pg_restore. La destinazione viene creata al momento e un nome già esistente provoca l’arresto. In MySQL occorrono mysqldump e mysql, con destinazione già presente e vuota. La cartella copie deve essere nuova. Le procedure non sostituiscono un piano di backup dell’intera istanza. Controlla la capacità di ripristinare separatamente utenti, permessi, procedure e altre dipendenze.

## Chiusura e diagnosi

Arresta solo i servizi di prova che hai creato, con Ctrl+C. Puoi fermare le istanze temporanee con `sqllocaldb stop lab_avanzato`, `docker stop lab-av-mongo` e `docker stop lab-av-redis`. L’opzione --rm rimuove i container e le relative modifiche temporanee. Chiudi i terminali per scartare le variabili. Se intendi conservare il campione verifica il ripristino prima di arrestare servizi effimeri.

Se una richiesta fallisce, verifica in ordine porta, tipo di database, nome dello schema, presenza della tabella, driver, token e autorizzazioni. Non ripetere una scrittura dopo un timeout senza rileggere il codice. Per un server persistente configura pool, limiti, cancellazione e credenziali a privilegi minimi. Le connessioni brevi del laboratorio servono a rendere leggibile ogni passaggio.

## Riferimenti

- [SQLAlchemy](https://docs.sqlalchemy.org/en/21/orm/quickstart.html), [EF Core](https://learn.microsoft.com/ef/core/saving/concurrency), [Prisma](https://www.prisma.io/docs/orm/overview/databases/sqlite), [Drizzle](https://orm.drizzle.team/docs/get-started-sqlite), [Diesel](https://diesel.rs/guides/getting-started), [SQLx](https://docs.rs/sqlx/0.9.1/sqlx/)
- [Backup SQLite](https://sqlite.org/backup.html), [FTS5](https://sqlite.org/fts5.html), [pg_dump](https://www.postgresql.org/docs/current/app-pgdump.html), [PostgREST](https://docs.postgrest.org/en/stable/references/api/tables_views.html)
