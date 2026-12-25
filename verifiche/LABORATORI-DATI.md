# Nono ciclo · Atlante dati

Registro del 25 dicembre 2026. [Manuale](../manuale.html) · [Pacchetto del ciclo 12](RILASCIO-12.md) · [Repository dei sorgenti](../moduli/laboratori-dati.zip) · [Indice autonomo](../strumenti/laboratori-dati/INDICE.html) · [Guida](../strumenti/laboratori-dati/LEGGIMI.md) · [Copertura](copertura.html)

## Risultato osservabile

Dalla home apri **Atlante dati**. In Connessioni scegli Python e SQLite. Espandi le sezioni della guida per installazione, configurazione, avvio e diagnosi. Cambia motore e linguaggio per studiare la stessa lettura. In Backend HTTP scegli PostgreSQL e FastAPI e poi il passaggio PySide6. In Algoritmi scegli la ricerca per prefisso e affianca MongoDB. Gli esempi lavorano su dati sintetici. L’esecuzione avviene nei progetti locali.

![Ricerca per prefisso su SQLite e MongoDB](schermate/atlante-algoritmi.png)

[Connessioni](schermate/atlante-dati.png) · [Rust e PostgreSQL a 390 px](schermate/atlante-dati-telefono.png) · [PySide6 e FastAPI](schermate/atlante-backend.png) · [Misure](schermate/atlante-indici.png) · [Ricerca autonoma](schermate/atlante-repository.png)

## Copertura verificata

- 103 blocchi nei quattro file SQL, 15 funzioni MongoDB, 14 funzioni Redis e 21 schede Supabase. I blocchi condividono l’archivio e le precondizioni indicati in guida. Non sono 153 programmi indipendenti.
- 42 collegamenti fra sei linguaggi e sette motori. Ciascun programma ha aperto il proprio driver o il client REST, cercato il codice 2 e restituito Penna. I percorsi Supabase usano la Data API e la sessione utente, senza collegamento PostgreSQL privilegiato.
- 27 schede per i backend, la gestione dei driver e la finestra PySide6. Su ogni motore il contratto effettua 11 richieste FastAPI, 3 Node, 3 ASP.NET Core e 3 Axum. Totale 140 richieste, con verifica dei dati e dei codici HTTP. La finestra PySide6 ha eseguito separatamente sette ricerche con Invio sui controlli Qt senza schermo. L’ambiente del processo grafico contiene porta e chiave HTTP temporanea e non eredita password del database o sessione Supabase.
- La creazione e la ricerca per prefisso sono esposte in FastAPI. Le altre tre API espongono la lettura per ID. La prova scrive un nome contenente apostrofo, percentuale e trattino basso, verifica il prefisso letterale, il duplicato e la rilettura sugli altri backend. La chiave temporanea è una dimostrazione per loopback. Il server Supabase del campione usa un utente per processo.
- I dati del controllo sono in [dati-eseguiti.json](dati-eseguiti.json). L’adattatore riusa il collaudo dei progetti e verifica le righe originali. La scheda PySide6 mostra le righe 38–52 anziché 37–52 per rispettare il limite di 15 righe. È stata verificata l’identità dei sorgenti eseguiti prima di aggiornare il riferimento all’estratto.
- Nove nuovi moduli di riferimento dai driver .NET, Node e Supabase JS aggiungono 21.579 righe. I numeri di versione riguardano le librerie. I riferimenti non certificano la disponibilità di ogni simbolo su ogni server.
- Totale locale 16.375 voci, 1.344 argomenti, 131 cataloghi e 19 aree. 99 moduli in 59 cataloghi e 947.960 righe API. I 797 collegamenti diretti hanno una destinazione. Nessuna voce o argomento del riferimento 951b313 perso, nessun ID duplicato.

## Prove sui motori

Windows x64, Python 3.13, Node 24, TypeScript 7.1.2, .NET 10, Rust 1.100.1, Qt 6.12, ODBC Driver 17, mongo-c-driver 2.5.8 e hiredis 1.5.0. Driver e dipendenze identificati nei lockfile e in requirements.txt. Il ripristino iniziale .NET ha segnalato librerie vulnerabili. Le versioni sono state aggiornate e la build finale ha riportato zero avvisi. Il controllo npm delle dipendenze di esecuzione non ha segnalato vulnerabilità note. Questi controlli non costituiscono un audit completo.

| Motore | Operazioni specifiche |
|---|---|
| SQLite | File isolato, WAL, foreign_keys, STRICT, FTS5, piano della query e riapertura |
| PostgreSQL 18 | JSONB, GIN, ricerca testuale, funzione, EXPLAIN ANALYZE |
| MySQL 8.0 | InnoDB, JSON, FULLTEXT, stored procedure e consumo dei risultati |
| SQL Server LocalDB 17 | T-SQL, viste, procedura, indice filtrato, OUTPUT con rollback, paginazione |
| MongoDB 8.2.6 | Validatore, indici, proiezioni, query su documenti, pipeline e modifica atomica |
| Redis 8.4.10 | Hash, sorted set, Search, TTL, stream e prelievo con Lua |
| Supabase locale | Auth, PostgREST, RLS, RPC, Storage privato, Realtime ed Edge Function |

Il prelievo condizionato è stato provato su tutti i motori. Due operazioni da tre pezzi contro una disponibilità di quattro lasciano un solo quaderno e il totale di 490 centesimi. I motori SQL hanno superato anche il rollback di un lotto con errore di unicità. La prova MongoDB riguarda un singolo documento. Lo script Redis non sostituisce un rollback SQL. Non sono state collaudate transazioni distribuite.

In MySQL il passaggio al risultato successivo azzerava la disponibilità del conteggio. Il test adesso legge rowcount prima di nextset. Per MongoDB la numerazione usa un campo composto d’ordinamento perché documentNumber richiede una sola espressione. In Supabase la prima sottoscrizione Realtime era anticipata rispetto al flusso. Il test imposta la sessione sul client Realtime, aspetta l’avvio e verifica la consegna nel periodo osservato. Sono stati osservati un evento per il titolare e nessun evento per il secondo utente. Il rifiuto della lettura e del cambio di proprietario è verificato separatamente tramite Data API.

## Isolamento

Durante l’inizializzazione dello stack locale, Docker Desktop ha pubblicato per breve tempo le porte 58421 e 58422 su tutte le interfacce, malgrado il vincolo sulla rete bridge. I container sono stati fermati prima di caricare le tabelle e gli account del laboratorio. I due servizi sono stati ricreati con pubblicazioni esplicite su 127.0.0.1. Sono stati verificati indirizzi, stato ed elenco vuoto delle tabelle pubbliche prima degli esercizi. L’eventuale raggiungibilità dall’esterno durante l’avvio iniziale non è stata misurata.

Non è stato usato un progetto Supabase cloud. Le prove sono state eseguite su uno stack temporaneo della CLI 2.101.0 e PostgreSQL 17. Il controllo locale degli advisor al livello warn non ha segnalato problemi. Al termine sono stati rimossi solo i container del laboratorio, i suoi tre volumi temporanei e la sua rete. Il controllo successivo ha rilevato zero container, volumi, reti, istanze LocalDB di prova e porte Supabase in ascolto. Per ripetere il ciclo Supabase su Docker Desktop è necessario predisporre l’isolamento descritto nella guida. Non è stato collaudato un avvio automatico universale dello stack.

## Misure

Ricerca per codice su 20.000 righe generate per motore. Mediana e p95 in millisecondi, cinque richieste di riscaldamento e cinquanta misurate prima e dopo. Il tempo è misurato dal driver Python fino alla ricezione, con connessione già aperta. La query deve restituire la stessa chiave in tutte le iterazioni. Leggere il confronto all’interno della singola riga. I driver e i costi di trasporto sono diversi.

| Motore | Mediana prima | Mediana dopo | p95 prima | p95 dopo |
|---|---:|---:|---:|---:|
| SQLite | 0,4198 | 0,0044 | 0,7247 | 0,0046 |
| PostgreSQL | 1,4977 | 0,0432 | 1,8015 | 0,0459 |
| MySQL | 3,4752 | 0,2036 | 4,2447 | 0,3009 |
| SQL Server | 1,0232 | 0,1079 | 1,4453 | 0,1165 |

Non inclusi il costo di creazione dell’indice, gli aggiornamenti concorrenti e lo spazio occupato. Le misure sono locali.

## Lettore e repository

Controllo severo senza errori o avvisi, 93 test Node superati, 104 verifiche Edge e 19 sul sito HTTP locale. Le regressioni dei laboratori precedenti e dello spazio personale sono passate. Sono stati verificati 222 frammenti contro lo ZIP, i blocchi aggiuntivi, 42 percorsi client, 28 configurazioni HTTP, quattro confronti degli indici, i link API campione e cinque larghezze tra 320 e 1.360 px. Nell’indice autonomo sono state provate ricerca, combinazioni di filtri, riapertura via collegamento, assenza di rete e copia negli appunti normalizzando i fine riga Windows.

Il termine database da solo favoriva eccessivamente gli adattatori, relegando la ricetta JavaScript al sesto posto. Dopo il restringimento della regola ai casi con backend, entrambe le ricette precedenti sono di nuovo nei primi due risultati. Le 701 domande hanno raggiunto l’88,4% al primo posto, il 99,1% nei primi tre e il 100% nei primi cinque. Media 21,3 ms e massimo 222,1 ms, rispetto a 21,1 ms su 676 domande precedenti. Obiettivi almeno 95% nei primi cinque e media sotto 60 ms.

Per i 25 nuovi casi ripetuti cinque volte con indice pronto, mediana 16,1 ms e p95 23,6 ms. In Edge desktop, trenta cambi di linguaggio fino al fotogramma successivo al disegno del nuovo pannello, mediana circa 31,7 ms e p95 32,5 ms. Mediane di tre aperture per primo disegno e indice 267 e 452 ms, rispetto a 214 e 411 ms nel ciclo precedente. Soglie 600 e 1.500 ms. Con rallentamento CPU quattro volte 1.467 e 2.669 ms.

## Riproduzione

Segui LEGGIMI.md per l’uso del repository. Il collaudo degli autori richiede anche gli adattatori locali del Prontuario, gli SDK, i driver, l’ambiente virtuale e il progetto Supabase temporaneo preparato con la guida. Il percorso predefinito delle build C++ e Rust è rispettivamente tmp/dati-cpp e tmp/dati-cargo. Compila in Release il programma C# ed esegui il controllo dei tipi prima del collaudo. Non stampare lo stato completo di Supabase.

```powershell
$env:PP_BROWSER='msedge'
Push-Location strumenti/laboratori-dati
npm test
npm run tipi
dotnet build csharp -c Release
$stato=supabase status -o json 2>$null | ConvertFrom-Json
$env:ATLANTE_PUBBLICA=$stato.PUBLISHABLE_KEY
Remove-Variable stato
Pop-Location
cargo build --manifest-path strumenti/laboratori-dati/rust/Cargo.toml --locked --target-dir tmp/dati-cargo
python -B strumenti/dati/indici.py
node strumenti/dati/prova.mjs strumenti/laboratori-dati tutti tutti
node --input-type=module -e "import {prova} from './strumenti/prova.mjs';const r=await prova({cataloghi:['dbcodice','pg','mysql','sqlite','sqlserver','mongo','redis','supabase'],forza:true,seleziona:id=>id.includes('.arch-')});process.exitCode=r.falliti.length?1:0"
node strumenti/controlla.mjs --severo
node strumenti/costruisci.mjs --severo
node strumenti/copertura.mjs
node strumenti/rapporto.mjs
node strumenti/sito.mjs --prova
python -B strumenti/pacchetto.py
node strumenti/prova-dati-browser.mjs
node strumenti/verifica.mjs --seme 702
node --test strumenti/test/*.test.mjs lettore/test/*.test.mjs
```

Il collaudo nativo finale ha usato una copia ricostruita in tmp/dati-zip. L’impronta delle sorgenti di quella copia è stata confrontata con l’estrazione finale. Lo ZIP dedicato contiene 51 file, comprese le guide e l’indice HTML. I test possono essere ripetuti sul manuale estratto passando come ultimo argomento a prova-dati-browser.mjs la cartella contenente manuale.html.

## Stato della consegna

Anteprima locale. Restano 44 cataloghi introduttivi, completamento delle API stabili e LTS, diritti di redistribuzione e verifiche generali. Nessun aggiornamento esterno, commit o pubblicazione durante questo ciclo.

## SHA-256

- Manuale `951f22707d391ec904a4baecfeebc492ec70dda1ca68e9b41f495e21c2c28a94`
- Repository `75b1dcc09eab447b13714b192365816a4a1bce3803b48cced18d3fcb83367f7c`
- Anteprima offline `f89bc315330ea02a753d4ffaf6a68370ea947299a85ca081461c8e2759b430c4`
