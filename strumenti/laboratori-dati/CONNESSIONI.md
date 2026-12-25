# Connessioni

Prima installa i prerequisiti comuni e leggi le precauzioni in LEGGIMI.md.

## SQLite

File locale, nessun servizio. Il primo avvio crea un database nuovo se il file non esiste.

Lancia il client. Se il file non esiste il programma crea le tabelle e ripete le verifiche di concorrenza. Riusa la stessa variabile per ritrovare gli articoli.

```powershell
$env:ATLANTE_FILE = Join-Path $PWD 'dati-locali.sqlite'
```

Il nome del file è il database. Le chiavi esterne vanno attivate su ogni connessione. Il laboratorio usa WAL e un indice FTS5 indipendente.

Se compare database is locked termina la transazione che blocca la scrittura. Controlla anche i permessi sulla cartella che contiene i file WAL e SHM.

### Python · sqlite3

Python 3.13, ambiente virtuale e pacchetti del file requirements.txt. Il programma importa tutti i driver del laboratorio.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r python/requirements.txt
node percorso.mjs sqlite py
```

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

Apri python/connessioni.py e verifica che la ricerca di 2 restituisca Penna.

### JavaScript · node:sqlite

Node 24.22 x64 e npm. Il file è un modulo ES eseguito sul server. Tieni le credenziali fuori dal browser.

```powershell
npm ci --ignore-scripts
node percorso.mjs sqlite js
```

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

Apri client/leggi.js e verifica che la ricerca di 2 restituisca Penna.

### TypeScript · node:sqlite

Node 24.22 x64 e TypeScript 7.1.2 dal lockfile. Il server importa la stessa funzione leggi usata da terminale.

```powershell
npm ci --ignore-scripts
npm run tipi
node percorso.mjs sqlite ts
```

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

Apri client/leggi.ts e verifica che la ricerca di 2 restituisca Penna.

### C# · Microsoft.Data.Sqlite

SDK e runtime ASP.NET Core 10. Il progetto include i provider e packages.lock.json. I comandi sono relativi alla radice estratta.

```powershell
dotnet restore csharp --locked-mode
dotnet build csharp -c Release --no-restore
node percorso.mjs sqlite cs
```

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

Apri csharp/Program.cs e verifica che la ricerca di 2 restituisca Penna.

### Rust · SQLx SQLite

Toolchain Rust 1.100, Cargo e strumenti di compilazione Windows con SDK e ODBC. La prima build completa dei driver può richiedere diversi minuti.

```powershell
cargo build --manifest-path rust/Cargo.toml --locked
node percorso.mjs sqlite rust
```

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

Apri rust/src/main.rs e verifica che la ricerca di 2 restituisca Penna.

### C++ · Qt SQL QSQLITE

C++20 con Qt 6.12, moduli Sql e Network, MinGW x64, CMake e Ninja. Per Redis e MongoDB aggiungi hiredis 1.5 e mongo-c-driver 2.5 con libbson 2. Usa la stessa architettura per tutte le librerie.

```powershell
$qt='C:\Qt\6.12.0\mingw_64'
$env:Path="$qt\bin;C:\Qt\Tools\mingw1310_64\bin;C:\Qt\Tools\Ninja;$env:Path"
cmake -S cpp -B build -G Ninja "-DCMAKE_PREFIX_PATH=$qt" -DCMAKE_BUILD_TYPE=Release
cmake --build build
node percorso.mjs sqlite cpp
```

Ogni connessione Qt SQL resta nel proprio thread. Distruggi i cursori prima di removeDatabase. I puntatori ai driver nativi sono gestiti con unique_ptr e un distruttore specifico.

Apri cpp/sql.cpp e verifica che la ricerca di 2 restituisca Penna.

## PostgreSQL

PostgreSQL 18 locale. Crea un database vuoto e un ruolo dedicato proprietario dello schema di prova. Il client psql deve essere nel PATH.

In psql come amministratore del solo laboratorio crea il ruolo con CREATE ROLE lab_app LOGIN, imposta la password con \password lab_app e crea il database con CREATE DATABASE lab_inventario OWNER lab_app. È sufficiente un database nuovo per il campione.

```powershell
$env:ATLANTE_PORTA='5432'
$env:ATLANTE_DB='lab_inventario'
$env:ATLANTE_UTENTE='lab_app'
$env:ATLANTE_PASSWORD=[Net.NetworkCredential]::new('',(Read-Host 'Password del ruolo di prova' -AsSecureString)).Password
```

Le query usano placeholder nativi. Per un server remoto imposta TLS con verifica del certificato. Il campione SQL crea gli oggetti nello schema public vuoto.

Se appare 28P01 verifica ruolo e password. Con 42501 controlla i privilegi sul database e sullo schema. Non assegnare privilegi di amministratore all’applicazione.

### Python · psycopg

Python 3.13, ambiente virtuale e pacchetti del file requirements.txt. Il programma importa tutti i driver del laboratorio.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r python/requirements.txt
node percorso.mjs pg py
```

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

Apri python/connessioni.py e verifica che la ricerca di 2 restituisca Penna.

### JavaScript · pg

Node 24.22 x64 e npm. Il file è un modulo ES eseguito sul server. Tieni le credenziali fuori dal browser.

```powershell
npm ci --ignore-scripts
node percorso.mjs pg js
```

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

Apri client/leggi.js e verifica che la ricerca di 2 restituisca Penna.

### TypeScript · pg

Node 24.22 x64 e TypeScript 7.1.2 dal lockfile. Il server importa la stessa funzione leggi usata da terminale.

```powershell
npm ci --ignore-scripts
npm run tipi
node percorso.mjs pg ts
```

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

Apri client/leggi.ts e verifica che la ricerca di 2 restituisca Penna.

### C# · Npgsql

SDK e runtime ASP.NET Core 10. Il progetto include i provider e packages.lock.json. I comandi sono relativi alla radice estratta.

```powershell
dotnet restore csharp --locked-mode
dotnet build csharp -c Release --no-restore
node percorso.mjs pg cs
```

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

Apri csharp/Program.cs e verifica che la ricerca di 2 restituisca Penna.

### Rust · SQLx Postgres

Toolchain Rust 1.100, Cargo e strumenti di compilazione Windows con SDK e ODBC. La prima build completa dei driver può richiedere diversi minuti.

```powershell
cargo build --manifest-path rust/Cargo.toml --locked
node percorso.mjs pg rust
```

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

Apri rust/src/main.rs e verifica che la ricerca di 2 restituisca Penna.

### C++ · Qt SQL QPSQL

C++20 con Qt 6.12, moduli Sql e Network, MinGW x64, CMake e Ninja. Per Redis e MongoDB aggiungi hiredis 1.5 e mongo-c-driver 2.5 con libbson 2. Usa la stessa architettura per tutte le librerie.

```powershell
$qt='C:\Qt\6.12.0\mingw_64'
$env:Path="$qt\bin;C:\Qt\Tools\mingw1310_64\bin;C:\Qt\Tools\Ninja;$env:Path"
cmake -S cpp -B build -G Ninja "-DCMAKE_PREFIX_PATH=$qt" -DCMAKE_BUILD_TYPE=Release
cmake --build build
node percorso.mjs pg cpp
```

Ogni connessione Qt SQL resta nel proprio thread. Distruggi i cursori prima di removeDatabase. I puntatori ai driver nativi sono gestiti con unique_ptr e un distruttore specifico.

Apri cpp/sql.cpp e verifica che la ricerca di 2 restituisca Penna.

## MySQL

MySQL 8.0 con InnoDB e utf8mb4, database lab_inventario e utente lab_app autorizzato soltanto su questo database.

Nella console MySQL prepara un database lab_inventario con utf8mb4 e un utente locale lab_app. Concedi i soli privilegi per tabelle, indici, viste, routine e dati del campione. Vedi gli esempi nel LEGGIMI.

```powershell
$env:ATLANTE_PORTA='3306'
$env:ATLANTE_DB='lab_inventario'
$env:ATLANTE_UTENTE='lab_app'
$env:ATLANTE_PASSWORD=[Net.NetworkCredential]::new('',(Read-Host 'Password MySQL di prova' -AsSecureString)).Password
```

Il campione usa InnoDB. Alcune istruzioni DDL producono un commit implicito. Esegui lo schema fuori dal lotto di dati e leggi rowcount prima di nextset.

L’errore 1045 richiede di verificare anche la parte host dell’account. Per QMYSQL controlla plugin sqldrivers e libmysql.dll. Il codice 1062 segnala un duplicato.

### Python · mysql.connector

Python 3.13, ambiente virtuale e pacchetti del file requirements.txt. Il programma importa tutti i driver del laboratorio.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r python/requirements.txt
node percorso.mjs mysql py
```

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

Apri python/connessioni.py e verifica che la ricerca di 2 restituisca Penna.

### JavaScript · mysql2/promise

Node 24.22 x64 e npm. Il file è un modulo ES eseguito sul server. Tieni le credenziali fuori dal browser.

```powershell
npm ci --ignore-scripts
node percorso.mjs mysql js
```

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

Apri client/leggi.js e verifica che la ricerca di 2 restituisca Penna.

### TypeScript · mysql2/promise

Node 24.22 x64 e TypeScript 7.1.2 dal lockfile. Il server importa la stessa funzione leggi usata da terminale.

```powershell
npm ci --ignore-scripts
npm run tipi
node percorso.mjs mysql ts
```

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

Apri client/leggi.ts e verifica che la ricerca di 2 restituisca Penna.

### C# · MySqlConnector

SDK e runtime ASP.NET Core 10. Il progetto include i provider e packages.lock.json. I comandi sono relativi alla radice estratta.

```powershell
dotnet restore csharp --locked-mode
dotnet build csharp -c Release --no-restore
node percorso.mjs mysql cs
```

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

Apri csharp/Program.cs e verifica che la ricerca di 2 restituisca Penna.

### Rust · SQLx MySQL

Toolchain Rust 1.100, Cargo e strumenti di compilazione Windows con SDK e ODBC. La prima build completa dei driver può richiedere diversi minuti.

```powershell
cargo build --manifest-path rust/Cargo.toml --locked
node percorso.mjs mysql rust
```

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

Apri rust/src/main.rs e verifica che la ricerca di 2 restituisca Penna.

### C++ · Qt SQL QMYSQL

C++20 con Qt 6.12, moduli Sql e Network, MinGW x64, CMake e Ninja. Per Redis e MongoDB aggiungi hiredis 1.5 e mongo-c-driver 2.5 con libbson 2. Usa la stessa architettura per tutte le librerie.

```powershell
$qt='C:\Qt\6.12.0\mingw_64'
$env:Path="$qt\bin;C:\Qt\Tools\mingw1310_64\bin;C:\Qt\Tools\Ninja;$env:Path"
cmake -S cpp -B build -G Ninja "-DCMAKE_PREFIX_PATH=$qt" -DCMAKE_BUILD_TYPE=Release
cmake --build build
node percorso.mjs mysql cpp
```

Ogni connessione Qt SQL resta nel proprio thread. Distruggi i cursori prima di removeDatabase. I puntatori ai driver nativi sono gestiti con unique_ptr e un distruttore specifico.

Apri cpp/sql.cpp e verifica che la ricerca di 2 restituisca Penna.

## SQL Server

Windows, SQL Server 2025 LocalDB 17 e ODBC Driver 17 x64. Crea una nuova istanza esclusiva per il laboratorio. Il campione usa tempdb.

Usa una nuova istanza, una volta sola. Per le letture successive conserva ATLANTE_ISTANZA senza ripetere create e start. Se riavvii il motore rigenera tempdb.

```powershell
$env:ATLANTE_ISTANZA='lab_inventario'
sqllocaldb create lab_inventario 17.0
sqllocaldb start lab_inventario
```

Le tabelle di tempdb scompaiono al riavvio del motore. Mantieni l’istanza attiva durante le prove. TrustServerCertificate è limitato a questo esempio LocalDB.

Se la connessione non parte esegui sqllocaldb info lab_inventario. Verifica utente Windows e driver. I codici 2601 e 2627 segnalano duplicati.

### Python · pyodbc

Python 3.13, ambiente virtuale e pacchetti del file requirements.txt. Il programma importa tutti i driver del laboratorio.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r python/requirements.txt
node percorso.mjs sqlserver py
```

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

Apri python/connessioni.py e verifica che la ricerca di 2 restituisca Penna.

### JavaScript · msnodesqlv8

Node 24.22 x64 e npm. Il file è un modulo ES eseguito sul server. Tieni le credenziali fuori dal browser.

```powershell
npm ci --ignore-scripts
node percorso.mjs sqlserver js
```

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

Apri client/leggi.js e verifica che la ricerca di 2 restituisca Penna.

### TypeScript · msnodesqlv8

Node 24.22 x64 e TypeScript 7.1.2 dal lockfile. Il server importa la stessa funzione leggi usata da terminale.

```powershell
npm ci --ignore-scripts
npm run tipi
node percorso.mjs sqlserver ts
```

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

Apri client/leggi.ts e verifica che la ricerca di 2 restituisca Penna.

### C# · Microsoft.Data.SqlClient

SDK e runtime ASP.NET Core 10. Il progetto include i provider e packages.lock.json. I comandi sono relativi alla radice estratta.

```powershell
dotnet restore csharp --locked-mode
dotnet build csharp -c Release --no-restore
node percorso.mjs sqlserver cs
```

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

Apri csharp/Program.cs e verifica che la ricerca di 2 restituisca Penna.

### Rust · odbc-api

Toolchain Rust 1.100, Cargo e strumenti di compilazione Windows con SDK e ODBC. La prima build completa dei driver può richiedere diversi minuti.

```powershell
cargo build --manifest-path rust/Cargo.toml --locked
node percorso.mjs sqlserver rust
```

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

Apri rust/src/main.rs e verifica che la ricerca di 2 restituisca Penna.

### C++ · Qt SQL QODBC

C++20 con Qt 6.12, moduli Sql e Network, MinGW x64, CMake e Ninja. Per Redis e MongoDB aggiungi hiredis 1.5 e mongo-c-driver 2.5 con libbson 2. Usa la stessa architettura per tutte le librerie.

```powershell
$qt='C:\Qt\6.12.0\mingw_64'
$env:Path="$qt\bin;C:\Qt\Tools\mingw1310_64\bin;C:\Qt\Tools\Ninja;$env:Path"
cmake -S cpp -B build -G Ninja "-DCMAKE_PREFIX_PATH=$qt" -DCMAKE_BUILD_TYPE=Release
cmake --build build
node percorso.mjs sqlserver cpp
```

Ogni connessione Qt SQL resta nel proprio thread. Distruggi i cursori prima di removeDatabase. I puntatori ai driver nativi sono gestiti con unique_ptr e un distruttore specifico.

Apri cpp/sql.cpp e verifica che la ricerca di 2 restituisca Penna.

## MongoDB

Server MongoDB 8 locale di prova, con database nuovo. Il collaudo usa un processo mongod isolato. Se usi Docker puoi avviare il campione seguente.

Attendi che il server risponda a docker exec lab-inventario-mongo mongosh --quiet --eval 'db.runCommand({ping:1})'. Lo script crea la raccolta con validatore e indici.

```powershell
docker run --rm -d --name lab-inventario-mongo -p 127.0.0.1:58427:27017 mongo:8.0
$env:ATLANTE_PORTA='58427'
$env:ATLANTE_DB='lab_inventario'
```

Il documento usa _id numerico. La chiave normalizzata va aggiornata insieme al nome. L’operazione condizionata modifica un singolo documento e non richiede un replica set.

Con ServerSelectionTimeout controlla la porta e l’avvio di mongod. Una chiave numerica e la corrispondente stringa non sono intercambiabili. Il duplicato ha codice 11000.

### Python · pymongo

Python 3.13, ambiente virtuale e pacchetti del file requirements.txt. Il programma importa tutti i driver del laboratorio.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r python/requirements.txt
node percorso.mjs mongo py
```

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

Apri python/connessioni.py e verifica che la ricerca di 2 restituisca Penna.

### JavaScript · mongodb

Node 24.22 x64 e npm. Il file è un modulo ES eseguito sul server. Tieni le credenziali fuori dal browser.

```powershell
npm ci --ignore-scripts
node percorso.mjs mongo js
```

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

Apri client/leggi.js e verifica che la ricerca di 2 restituisca Penna.

### TypeScript · mongodb

Node 24.22 x64 e TypeScript 7.1.2 dal lockfile. Il server importa la stessa funzione leggi usata da terminale.

```powershell
npm ci --ignore-scripts
npm run tipi
node percorso.mjs mongo ts
```

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

Apri client/leggi.ts e verifica che la ricerca di 2 restituisca Penna.

### C# · MongoDB.Driver

SDK e runtime ASP.NET Core 10. Il progetto include i provider e packages.lock.json. I comandi sono relativi alla radice estratta.

```powershell
dotnet restore csharp --locked-mode
dotnet build csharp -c Release --no-restore
node percorso.mjs mongo cs
```

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

Apri csharp/Program.cs e verifica che la ricerca di 2 restituisca Penna.

### Rust · mongodb

Toolchain Rust 1.100, Cargo e strumenti di compilazione Windows con SDK e ODBC. La prima build completa dei driver può richiedere diversi minuti.

```powershell
cargo build --manifest-path rust/Cargo.toml --locked
node percorso.mjs mongo rust
```

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

Apri rust/src/main.rs e verifica che la ricerca di 2 restituisca Penna.

### C++ · libmongoc

C++20 con Qt 6.12, moduli Sql e Network, MinGW x64, CMake e Ninja. Per Redis e MongoDB aggiungi hiredis 1.5 e mongo-c-driver 2.5 con libbson 2. Usa la stessa architettura per tutte le librerie.

```powershell
$qt='C:\Qt\6.12.0\mingw_64'
$env:Path="$qt\bin;C:\Qt\Tools\mingw1310_64\bin;C:\Qt\Tools\Ninja;$env:Path"
cmake -S cpp -B build -G Ninja "-DCMAKE_PREFIX_PATH=$qt" -DCMAKE_BUILD_TYPE=Release
cmake --build build
$base = 'C:\msys64\ucrt64'
$env:Path="$base\bin;$env:Path"
cmake -S cpp -B build -G Ninja "-DCMAKE_PREFIX_PATH=$qt;$base" -DCON_NOSQL=ON -DCMAKE_BUILD_TYPE=Release
cmake --build build --target documenti
node percorso.mjs mongo cpp
```

Ogni connessione Qt SQL resta nel proprio thread. Distruggi i cursori prima di removeDatabase. I puntatori ai driver nativi sono gestiti con unique_ptr e un distruttore specifico.

Apri cpp/nosql.cpp e verifica che la ricerca di 2 restituisca Penna.

## Redis

Redis 8 con Search, in una istanza locale nuova senza dati, dedicata al laboratorio. Non riutilizzare cache o server condivisi.

Attendi che il container risponda con PONG a docker exec lab-inventario-redis redis-cli ping. Lo script crea gli hash, le chiavi ausiliarie e l’indice con prefisso atlante.

```powershell
docker run --rm -d --name lab-inventario-redis -p 127.0.0.1:58428:6379 redis:8.4-alpine
$env:ATLANTE_PORTA='58428'
```

Il laboratorio usa hash, sorted set, indici Search e stream. Le operazioni multiple vanno mantenute coerenti. MULTI non esegue il rollback degli errori di esecuzione.

Se FT.CREATE non è riconosciuto controlla i moduli della distribuzione Redis. Se HGET restituisce nil verifica database, prefisso e campione.

### Python · redis

Python 3.13, ambiente virtuale e pacchetti del file requirements.txt. Il programma importa tutti i driver del laboratorio.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r python/requirements.txt
node percorso.mjs redis py
```

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

Apri python/connessioni.py e verifica che la ricerca di 2 restituisca Penna.

### JavaScript · redis

Node 24.22 x64 e npm. Il file è un modulo ES eseguito sul server. Tieni le credenziali fuori dal browser.

```powershell
npm ci --ignore-scripts
node percorso.mjs redis js
```

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

Apri client/leggi.js e verifica che la ricerca di 2 restituisca Penna.

### TypeScript · redis

Node 24.22 x64 e TypeScript 7.1.2 dal lockfile. Il server importa la stessa funzione leggi usata da terminale.

```powershell
npm ci --ignore-scripts
npm run tipi
node percorso.mjs redis ts
```

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

Apri client/leggi.ts e verifica che la ricerca di 2 restituisca Penna.

### C# · StackExchange.Redis

SDK e runtime ASP.NET Core 10. Il progetto include i provider e packages.lock.json. I comandi sono relativi alla radice estratta.

```powershell
dotnet restore csharp --locked-mode
dotnet build csharp -c Release --no-restore
node percorso.mjs redis cs
```

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

Apri csharp/Program.cs e verifica che la ricerca di 2 restituisca Penna.

### Rust · redis

Toolchain Rust 1.100, Cargo e strumenti di compilazione Windows con SDK e ODBC. La prima build completa dei driver può richiedere diversi minuti.

```powershell
cargo build --manifest-path rust/Cargo.toml --locked
node percorso.mjs redis rust
```

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

Apri rust/src/main.rs e verifica che la ricerca di 2 restituisca Penna.

### C++ · hiredis

C++20 con Qt 6.12, moduli Sql e Network, MinGW x64, CMake e Ninja. Per Redis e MongoDB aggiungi hiredis 1.5 e mongo-c-driver 2.5 con libbson 2. Usa la stessa architettura per tutte le librerie.

```powershell
$qt='C:\Qt\6.12.0\mingw_64'
$env:Path="$qt\bin;C:\Qt\Tools\mingw1310_64\bin;C:\Qt\Tools\Ninja;$env:Path"
cmake -S cpp -B build -G Ninja "-DCMAKE_PREFIX_PATH=$qt" -DCMAKE_BUILD_TYPE=Release
cmake --build build
$base = 'C:\msys64\ucrt64'
$env:Path="$base\bin;$env:Path"
cmake -S cpp -B build -G Ninja "-DCMAKE_PREFIX_PATH=$qt;$base" -DCON_NOSQL=ON -DCMAKE_BUILD_TYPE=Release
cmake --build build --target documenti
node percorso.mjs redis cpp
```

Ogni connessione Qt SQL resta nel proprio thread. Distruggi i cursori prima di removeDatabase. I puntatori ai driver nativi sono gestiti con unique_ptr e un distruttore specifico.

Apri cpp/nosql.cpp e verifica che la ricerca di 2 restituisca Penna.

## Supabase

Solo stack locale isolato con API 58421, Auth, Storage, Realtime e funzioni. Leggi la sezione Supabase prima di eseguire il comando. Il progetto di prova usa utenti sintetici.

Servono un ambiente di prova già isolato, lo schema cloud/crea.sql, la funzione di prefisso e la funzione Edge. Leggi la guida prima di avviare lo stack. Il lanciatore crea una nuova sessione a ogni avvio.

```powershell
$stato=supabase status -o json 2>$null | ConvertFrom-Json
if ($stato.API_URL -ne 'http://127.0.0.1:58421') {throw 'Progetto inatteso'}
$env:ATLANTE_PUBBLICA=$stato.PUBLISHABLE_KEY
Remove-Variable stato
```

Il lanciatore ottiene un token per un nuovo utente sintetico. Le richieste REST usano la chiave pubblicabile e il token utente. Non inviare chiavi segrete o di servizio al browser.

Con 401 verifica la sessione. Con 403 controlla grant e policy. Una lista vuota può indicare che RLS non rende visibile la riga. Non aggirare il problema passando al ruolo di servizio.

### Python · httpx

Python 3.13, ambiente virtuale e pacchetti del file requirements.txt. Il programma importa tutti i driver del laboratorio.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r python/requirements.txt
node percorso.mjs supabase py
```

Il context manager esegue commit o rollback per i motori SQL e chiude sempre la risorsa. Con FastAPI la funzione sincrona viene eseguita nel pool di thread.

Apri python/connessioni.py e verifica che la ricerca di 2 restituisca Penna.

### JavaScript · fetch

Node 24.22 x64 e npm. Il file è un modulo ES eseguito sul server. Tieni le credenziali fuori dal browser.

```powershell
npm ci --ignore-scripts
node percorso.mjs supabase js
```

Attendi la risposta prima di chiudere. In un processo che serve molte richieste crea un pool all’avvio, prendi in prestito una connessione e restituiscila in finally.

Apri client/leggi.js e verifica che la ricerca di 2 restituisca Penna.

### TypeScript · fetch

Node 24.22 x64 e TypeScript 7.1.2 dal lockfile. Il server importa la stessa funzione leggi usata da terminale.

```powershell
npm ci --ignore-scripts
npm run tipi
node percorso.mjs supabase ts
```

Il controllo statico non verifica il formato effettivo del JSON. Controlla la risposta anche a runtime. Rilascia connessioni e cursori nel blocco finally.

Apri client/leggi.ts e verifica che la ricerca di 2 restituisca Penna.

### C# · HttpClient

SDK e runtime ASP.NET Core 10. Il progetto include i provider e packages.lock.json. I comandi sono relativi alla radice estratta.

```powershell
dotnet restore csharp --locked-mode
dotnet build csharp -c Release --no-restore
node percorso.mjs supabase cs
```

Per SQL il blocco await using rilascia il comando e la connessione. Qui il pool è disabilitato per provare le riaperture. In un server condividi client Mongo, multiplexer Redis e HttpClient, abilita il pooling SQL e limita i tempi.

Apri csharp/Program.cs e verifica che la ricerca di 2 restituisca Penna.

### Rust · reqwest

Toolchain Rust 1.100, Cargo e strumenti di compilazione Windows con SDK e ODBC. La prima build completa dei driver può richiedere diversi minuti.

```powershell
cargo build --manifest-path rust/Cargo.toml --locked
node percorso.mjs supabase rust
```

SQLx restituisce Option quando manca la riga. I driver sincroni Redis e ODBC sono isolati con spawn_blocking. In un servizio ad alto traffico inizializza un pool all’avvio e limita i task bloccanti.

Apri rust/src/main.rs e verifica che la ricerca di 2 restituisca Penna.

### C++ · Qt Network

C++20 con Qt 6.12, moduli Sql e Network, MinGW x64, CMake e Ninja. Per Redis e MongoDB aggiungi hiredis 1.5 e mongo-c-driver 2.5 con libbson 2. Usa la stessa architettura per tutte le librerie.

```powershell
$qt='C:\Qt\6.12.0\mingw_64'
$env:Path="$qt\bin;C:\Qt\Tools\mingw1310_64\bin;C:\Qt\Tools\Ninja;$env:Path"
cmake -S cpp -B build -G Ninja "-DCMAKE_PREFIX_PATH=$qt" -DCMAKE_BUILD_TYPE=Release
cmake --build build
node percorso.mjs supabase cpp
```

Ogni connessione Qt SQL resta nel proprio thread. Distruggi i cursori prima di removeDatabase. I puntatori ai driver nativi sono gestiti con unique_ptr e un distruttore specifico.

Apri cpp/sql.cpp e verifica che la ricerca di 2 restituisca Penna.
