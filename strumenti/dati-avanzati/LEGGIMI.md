# Dati avanzati · Magazzino

Apri **INDICE.html** per cercare esempi nel codice senza rete. Usa **ALGORITMI.md** per l’elenco dei file e **AVVIO.md** per preparare i progetti. I percorsi sono relativi alla radice estratta, dove trovi package.json. I comandi sono per PowerShell su Windows x64. La cartella non contiene credenziali, installazioni, dati personali o eseguibili.

## Il percorso più breve

Usa una cartella nuova. Installa Node 24.22 x64 e Python 3.13 x64. Apri qui PowerShell. La prima installazione richiede la rete o una cache completa. Il primo percorso usa un file temporaneo SQLite, prepara lo schema, avvia Node su una porta libera e chiude tutto al termine.

```powershell
npm ci --ignore-scripts
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r python/requirements.txt
node prove/percorso.mjs
```

Devono comparire cinque risultati.

```text
Creato Penna blu · 4 pezzi
Modificato 3 pezzi
Versione precedente rifiutata 412
Ricerca simile Penna
Cancellazione verificata
```

Leggi `prove/percorso.mjs` per vedere i gesti del chiamante. Il token si trova nella risposta al POST e al GET. Dopo la prima modifica valida il token cambia, quindi il secondo salvataggio con il valore precedente riceve 412. Il campione comprende una penna da due pezzi a 120 centesimi. Penna blu è un prodotto diverso inserito dalla prova.

## Provare una richiesta a mano

Apri un nuovo file di prova e imposta una chiave generata per la sessione. Il comando crea un processo PowerShell figlio con le variabili correnti. Aspetta che compaia l’indirizzo del server. Per fermarlo premi Ctrl+C nel terminale figlio. Non usare dati o chiavi di lavoro.

```powershell
$env:ATLANTE_MOTORE='sqlite'
$env:ATLANTE_FILE=Join-Path $PWD 'prova-v2.sqlite'
$env:ATLANTE_HTTP='58611'
$env:ATLANTE_API_KEY=[guid]::NewGuid().ToString()
.\.venv\Scripts\python.exe python/manutenzione.py crea $env:ATLANTE_FILE
Start-Process powershell.exe -WorkingDirectory $PWD -ArgumentList '-NoExit','-Command','node node/api.ts'
```

Nel terminale padre crea un prodotto e conserva l’intestazione ETag. Il valore contiene le virgolette richieste da If-Match. Non inviare il campo versione nel JSON di scrittura.

```powershell
$url="http://127.0.0.1:$env:ATLANTE_HTTP/articoli"
$h=@{'X-Laboratorio'=$env:ATLANTE_API_KEY}
$p=@{id=9;nome='Agenda';pezzi=1;centesimi=125}
$r=Invoke-WebRequest -UseBasicParsing $url -Method Post -Headers $h -ContentType application/json -Body ($p|ConvertTo-Json)
$r.StatusCode
$r.Content
$h['If-Match']=[string]($r.Headers.ETag -join '')
```

Il POST restituisce 201. Rileggi il prodotto e modifica solo il saldo nella copia locale. Il PUT richiede il documento completo.

```powershell
Invoke-RestMethod "$url/9" -Headers $h
$p.pezzi=3
$r2=Invoke-WebRequest -UseBasicParsing "$url/9" -Method Put -Headers $h -ContentType application/json -Body ($p|ConvertTo-Json)
$r2.StatusCode
$r2.Content
```

Se ripeti la PUT prima di aggiornare l’intestazione, il server restituisce 412 e PowerShell segnala l’errore. Rileggi la riga, confrontala con la proposta e decidi quali dati mantenere. Il comando seguente usa la versione ricevuta dalla modifica riuscita per cancellare la riga di laboratorio.

```powershell
$h['If-Match']=[string]($r2.Headers.ETag -join '')
(Invoke-WebRequest -UseBasicParsing "$url/9" -Method Delete -Headers $h).StatusCode
```

Deve apparire 204. Una GET successiva dello stesso codice restituisce 404. La cancellazione controlla la versione per evitare di rimuovere un articolo che un altro utente ha già aggiornato. In questo esempio la chiave HTTP limita l’accesso al servizio locale. Non rappresenta l’identità di un utente in un’applicazione pubblica.

## Interpretare i risultati HTTP

| Esito | Significato nel caso provato | Cosa fare |
|---|---|---|
| 200 | Lettura o modifica riuscita | Leggi il contenuto e, per la riga singola, conserva ETag |
| 201 | Creazione riuscita | Conserva il nuovo token |
| 204 | Cancellazione riuscita | Non interpretare il corpo come JSON |
| 400 | Versione malformata o ID discordante | Controlla intestazione e percorso |
| 401 | Chiave mancante o errata | Controlla la sessione del processo |
| 404 | Articolo assente in lettura | Verifica il codice |
| 409 | Codice già usato nella creazione | Rileggi prima di decidere |
| 412 | Nessuna riga corrisponde a ID e versione | Rileggi e risolvi il conflitto |
| 422 | Campi o filtri non validi | Controlla quantità, prezzi e proprietà ammesse |
| 428 | Manca If-Match | Leggi la revisione prima di scrivere |
| 503 | Errore di accesso del servizio | Controlla processo, porta e driver senza esporre segreti |

Il laboratorio accetta una sola etichetta forte di 32 cifre esadecimali minuscole. Non implementa tutte le varianti del protocollo condizionale HTTP. Il test copre anche la ricreazione dello stesso ID dopo una cancellazione. Una vecchia versione deve continuare a essere rifiutata.

## Ricerca dal browser e da PowerShell

Il browser del Prontuario lavora su una copia locale in memoria con le stesse funzioni di filtro usate dal server TypeScript. Nel terminale padre, con il server attivo, puoi eseguire le richieste effettive.

```powershell
Invoke-RestMethod "$($url)?q=pen&modo=prefisso" -Headers $h
Invoke-RestMethod "$($url)?q=enn&modo=contiene" -Headers $h
Invoke-RestMethod "$($url)?q=pena&modo=simile" -Headers $h
Invoke-RestMethod "$($url)?q=penna&modo=parole" -Headers $h
Invoke-RestMethod "$($url)?minimo=1&massimo=4&dopo=1&limite=1" -Headers $h
```

- **Prefisso** confronta l’inizio del nome normalizzato. **Contiene** accetta la sottostringa anche al centro.
- **Simile** calcola la distanza di Levenshtein sul nome intero. Inserire una seconda n in pena costa uno. Cercare pena non deve selezionare Penna blu con la stessa soglia.
- **Parole** richiede tutti i termini, senza vincolare l’ordine. Le quattro implementazioni sono verificate sul campione comune. Case folding, spazi Unicode, punteggiatura e limiti di input possono differire tra runtime.
- **Paginazione** usa come cursore l’ultimo ID della pagina precedente. Per ordinare per prezzo occorrono prezzo e codice. La query dinamica di `python/ricerche.py` rifiuta l’uso del solo ID con un ordine incompatibile.

Per rendere confrontabili i quattro linguaggi, i backend caricano le righe del piccolo campione prima di filtrare, compresa la lettura per ID. Il limite HTTP riduce la risposta, non il lavoro del database. Con archivi estesi applica la selezione nel motore prima del trasferimento e verifica le regole di collazione e indice. Le sessioni di laboratorio non sono un modello di pooling per il servizio pubblico.

## Indicizzazione e prestazioni

```powershell
.\.venv\Scripts\python.exe prove/manutenzione.py
.\.venv\Scripts\python.exe prove/misura.py
```

La prima prova verifica la migrazione, il filtro per reparto e gli aggiornamenti di FTS5. La seconda confronta tre ricerche in un file temporaneo di 20.000 righe. Ogni nome sintetico è una singola parola e ogni metodo deve trovare esattamente i codici da 19000 a 19009. Ci sono cinque letture di riscaldamento e cinquanta misurate. L’unità è il millisecondo. Il p95 è il valore entro cui termina il 95% delle letture. I risultati della macchina di prova sono in RISULTATI.json.

FTS5 usa un indice di parole, con trigger per inserimenti, cambi di nome e cancellazioni. Il prefisso con LIKE e un indice compatibile è adatto alla ricerca iniziale nel campo. La somiglianza ortografica e la rilevanza BM25 rispondono a domande diverse. In FTS5 i punteggi BM25 più bassi vengono prima. Il codice risolve le parità.

## Schema, migrazione e recupero

La versione 1 separa i reparti dagli articoli per evitare ripetizioni del nome del reparto. La versione 2 assegna una revisione a ogni riga esistente e aggiunge movimenti, indice composto e indice FTS5. Il comando crea esegue entrambe le versioni. Il comando migra accetta esclusivamente la versione 1 del laboratorio o la versione 2 già aggiornata.

L’uscita di magazzino di `python/manutenzione.py` scrive variazione e saldo nella stessa transazione. Una riga di movimento impedisce la cancellazione del prodotto collegato. Le operazioni CRUD delle API gestiscono il catalogo sintetico, non registrano una contabilità completa dei movimenti. Per un gestionale reale separa la rettifica di giacenza dalla modifica dei dati descrittivi.

Ferma il processo di prova quando vuoi una verifica manuale semplice. Esegui i seguenti comandi nella radice con il file creato in precedenza. Usa nomi nuovi per ogni destinazione.

```powershell
.\.venv\Scripts\python.exe python/manutenzione.py verifica prova-v2.sqlite
.\.venv\Scripts\python.exe python/manutenzione.py copia prova-v2.sqlite copia.sqlite
.\.venv\Scripts\python.exe python/manutenzione.py ripristina copia.sqlite recupero.sqlite
.\.venv\Scripts\python.exe python/manutenzione.py verifica recupero.sqlite
```

La copia usa l’API di backup SQLite. Il programma verifica versione, integrità, chiavi esterne, indice testuale e contenuto delle tre tabelle applicative. Le destinazioni esistenti vengono rifiutate. Conserva l’originale fino a quando hai aperto e controllato la copia. Una copia interrotta o non verificata non è pronta all’uso. Non trasferire il solo file principale aperto ignorando WAL.

Per trasferire i soli articoli da uno dei sette motori, imposta prima le variabili della sorgente come descritto in AVVIO.md. Crea una copia logica e rileggila in un archivio SQLite nuovo.

```powershell
.\.venv\Scripts\python.exe python/portabile.py esporta articoli.json
.\.venv\Scripts\python.exe python/portabile.py importa articoli.json ripresa.sqlite
```

Il formato 1 comprende ID, nome, pezzi e centesimi. Il limite didattico è di 5.000 righe e 8 MB in ingresso. Il ripristino assegna il reparto predefinito e genera nuove versioni. Non trasferisce relazioni, movimenti, trigger, permessi, scadenze Redis, eventi o sessioni. Per una Data API che impone un limite di righe verifica la completezza della lettura prima di esportare. Gli esempi lavorano su tre prodotti, senza scritture in corso.

PostgreSQL e MySQL hanno anche una procedura nativa per la singola tabella articoli. È descritta in AVVIO.md. Nessuno dei test ripristina sopra un database già in uso.

## Per studiare il codice

Usa **INDICE.html** per cercare per linguaggio e sezione. I blocchi sono estratti dai progetti e vanno letti nel file indicato. I test HTTP sono in `prove/contratto.mjs` e `prove/avvio.mjs`. Il controllo dei nove programmi di accesso è in `prove/orm.mjs`. Le prove sono eseguite su archivi nuovi senza dati personali. Lo ZIP non contiene ambienti virtuali, client generati, runtime o chiavi.
