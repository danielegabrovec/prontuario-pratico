# Configurazioni e controlli

Estrai l’archivio in una cartella breve, per esempio `C:\Lab\laboratori-backend`. Usa PowerShell nella cartella che contiene avvia.mjs. Gli esempi sono stati collaudati su Windows x64. Occorrono Node 24 e Python 3.13 con SQLite e FTS5 per la preparazione comune. Il lettore HTML e l’indice consultabile non richiedono questi strumenti. Per il primo ripristino delle dipendenze servono Internet o cache locali complete.

```powershell
node --version
python --version
python -c "import sqlite3; print(sqlite3.sqlite_version)"
```

Scegli una sezione. Ogni comando di prova termina automaticamente. Ogni avvio interattivo mostra l’indirizzo locale e rimane attivo fino a Ctrl+C. Non mettere segreti o dati di lavoro nella cartella.

## Django 6.1.4 e Flask 3.1.3

```powershell
python -m venv .venv-stabile
.\.venv-stabile\Scripts\python.exe -m pip install -r python/stabile.txt
node prove.mjs django flask
node avvia.mjs django
```

Per passare a Flask ferma il processo e usa `node avvia.mjs flask`. Per ciascun servizio il test verifica 43 richieste. Django usa un modello unmanaged su una tabella già esistente. Flask usa SQLAlchemy 2.0.59, una sessione breve per operazione e una connessione con vincoli attivi. Il server WSGI di Python è riservato al laboratorio.

## Django 5.2.20 LTS

```powershell
python -m venv .venv-lts
.\.venv-lts\Scripts\python.exe -m pip install -r python/lts.txt
node prove.mjs lts
node avvia.mjs lts
```

La variante LTS esegue lo stesso sorgente con un interprete distinto. Non installare le due versioni di Django nello stesso ambiente.

## Spring Boot 4.2.1

Usa un JDK compatibile con il livello Java 21 del progetto e Maven. La prova locale usa JDK 25 e Maven 3.9.16. Nel pom sono dichiarati Spring MVC, Spring JDBC e il driver Xerial SQLite 3.55.0.0. La tabella viene preparata prima dell’avvio del processo Java.

```powershell
java -version
mvn -version
mvn -f spring/pom.xml package
node prove.mjs spring
node avvia.mjs spring
```

L’archivio eseguibile si trova in `spring/target/inventario-1.0.0.jar`. La compilazione Maven non esegue i test HTTP. Per questi serve il comando Node successivo. Ogni metodo transazionale viene chiamato dal controller su un bean separato. Una condizione fallita interrompe la transazione.

## Laravel 13.49.0

Usa PHP CLI con Composer. La prova locale usa PHP 8.5.14 e Composer 2.11.4. Verifica che l’interprete CLI carichi mbstring, intl, PDO e pdo_sqlite. Per Composer sono utili anche openssl, curl, fileinfo e zip. Se manca un modulo, controlla il php.ini indicato da php --ini e la directory delle estensioni. Composer ripristina le versioni da composer.lock.

```powershell
php --version
php --ini
php -m
composer --working-dir=laravel install --no-scripts --no-plugins
node prove.mjs laravel
node avvia.mjs laravel
```

Se hai composer.phar puoi usare `php C:\Tools\composer.phar --working-dir=laravel install --no-scripts --no-plugins`. Il server PHP integrato usa la sola directory public e l’ingresso public/index.php. Questo progetto minimale avvia il kernel Laravel senza Artisan. Per isolare le prove, storage e bootstrap/cache sono creati nel laboratorio. Il server integrato su Windows gestisce una richiesta alla volta. La prova di concorrenza fra framework usa processi distinti.

## Mantenere lo stesso archivio fra riavvii

Usa una cartella nuova e dedicata. Il file si chiama scorte-laboratorio.sqlite. Il comando iniziale genera tabelle, campione, indice e identificatori. Il successivo avvio con la stessa variabile riapre il file anziché ricrearlo.

```powershell
$env:SCORTEDB_DIR=(New-Item -ItemType Directory -Path (Join-Path $env:TEMP ([guid]::NewGuid().ToString()))).FullName
node avvia.mjs django
```

Modifica un dato, termina con Ctrl+C e nella stessa console esegui `node avvia.mjs flask`. La modifica deve essere visibile. Per tornare alla modalità temporanea usa una nuova console. Non riusare i file SQLite del laboratorio Scorte in modalità standalone, che hanno tabelle diverse.

## Collegare una GUI desktop

Estrai anche laboratori-gui.zip nella cartella sorella `laboratori-gui`. Prepara la vista scelta secondo la relativa guida. Per Tkinter basta Python con Tcl/Tk. Per PySide6 puoi indicare il percorso dell’interprete tramite SCORTE_PYTHON.

```powershell
node avvia.mjs django tkinter
```

Il programma apre il client Python con --http. Puoi usare nello stesso tempo anche la pagina web. I processi condividono il backend e la chiave temporanea senza inserirla nel sorgente. Chiudendo la finestra termina anche il servizio. Per la prova automatica completa, con tutti i backend pronti e PySide6 disponibile, esegui `node prove.mjs --gui`. Per la sola prova dei backend usa `node prove.mjs`.

## Diagnosi rapida

| Risultato | Verifica |
|---|---|
| Servizio non avviato | Controlla l’interprete, il JAR, vendor e la disponibilità delle porte locali. |
| 401 | Verifica di usare il client avviato insieme al servizio. |
| 404 | La risorsa non esiste più. Aggiorna l’elenco. |
| 409 | Il codice è già assegnato. Inserisci un ID diverso. |
| 412 | Il prodotto è cambiato. Conserva a parte la bozza e rileggi prima di decidere. |
| 422 | Controlla ID positivo, nome, quantità e prezzo intero in centesimi. |
| 428 | Manca If-Match. Recupera la riga con GET e invia il suo ETag. |
| 502 o 503 | Controlla processo e accesso al file. Dopo un errore rileggi prima di ripetere una scrittura. |

La trasmissione è limitata a 127.0.0.1. I filtri sono progettati per un piccolo inventario. La normalizzazione Unicode dei tre linguaggi può divergere in casi particolari. La ricerca per somiglianza prova una distanza massima di uno. La paginazione per ID non costituisce un’istantanea transazionale tra pagine.
