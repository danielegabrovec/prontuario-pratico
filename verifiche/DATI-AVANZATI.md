# Decimo ciclo · Dati avanzati

Registro locale del 25 dicembre 2026. [Manuale](../manuale.html) · [Pacchetto del ciclo 12](RILASCIO-12.md) · [Progetto autonomo](../moduli/dati-avanzati.zip) · [Indice](../strumenti/dati-avanzati/INDICE.html) · [Guida](../strumenti/dati-avanzati/LEGGIMI.md) · [Configurazioni](../strumenti/dati-avanzati/AVVIO.md) · [Prove registrate](avanzati.json)

## Percorsi

Dalla home apri **Dati avanzati**. In Backend scegli l’operazione e i due servizi. In ORM e SQLx confronta i sei percorsi sullo stesso schema SQLite. La sezione Concorrenza mostra cosa accade se due postazioni partono dalla stessa revisione. Salva otto pezzi dalla prima postazione e poi nove dalla seconda. Il secondo tentativo deve ricevere 412. Dopo Rileggi, la postazione B può inviare la proposta aggiornata. Riparti riporta il campione a quattro pezzi.

![Aggiornamento condizionato nei due servizi](schermate/av-api.png)

[Confronto ORM](schermate/av-orm.png) · [Ricerca interattiva](schermate/av-ricerca.png) · [Conflitto fra due salvataggi](schermate/av-gara.png) · [Vista a 390 px](schermate/av-telefono.png) · [Indice autonomo](schermate/av-repository.png)

Il conflitto nel lettore è una simulazione in memoria. La ricerca usa effettivamente il filtro TypeScript del backend Node, con sette nomi locali. La ricerca FTS5 e la misura su 20.000 righe usano SQLite nel progetto. La scheda mostra il codice e i dati ottenuti dal collaudo.

## Contenuti

- Le 162 schede comprendono 64 frammenti di quattro backend, 36 dei sei strumenti di accesso, 22 su client e driver, 12 su schema e migrazione, 7 su ricerca e misure, 14 sul ripristino e 7 sul contratto HTTP. Gli estratti sono confrontati con le righe originali e verificati nell’esecuzione dei relativi programmi. Non sono programmi autonomi da incollare separatamente.
- Quattro cataloghi aggiunti, Prisma, Drizzle, Diesel e SQLx. SQLAlchemy passa da una a sette schede ed EF Core da 21 a 27. I sei moduli API aggiungono 6.017 righe da dichiarazioni Drizzle, modello Prisma generato e rustdoc delle dipendenze compilate. Il modulo SQLAlchemy preesistente più ampio è stato conservato. Il generatore controlla la duplicazione degli identificatori. Verificata l’identità byte per byte dei 99 moduli del ciclo precedente.
- Totale locale 16.537 voci, 1.367 argomenti, 135 cataloghi e 19 aree. 105 moduli API in 63 cataloghi con 953.977 righe di riferimento. Tutti gli 830 collegamenti diretti hanno una destinazione. Nessuna voce o argomento del riferimento 951b313 perso, nessun ID duplicato.

## Contratto e motori verificati

Windows x64, Python 3.13, FastAPI, Node 24, TypeScript, ASP.NET Core su .NET 10, Rust 1.100.1 con Axum e C++20 con Qt 6.12. I file bloccati dei pacchetti sono inclusi nello ZIP. Gli ambienti sono stati ricostruiti separatamente in tmp/av-zip. Dopo la compilazione sono state risincronizzate le ultime modifiche agli script e alle prove e ripetuta l’integrazione su quella copia. L’impronta delle sorgenti estratte dall’archivio definitivo corrisponde a quella verificata. I 64 file includono le guide e l’indice HTML. Non sono distribuiti driver binari, database o credenziali.

| Motore | FastAPI | Node | ASP.NET Core | Axum | Incrociate | Qt via HTTP |
|---|---:|---:|---:|---:|---:|---:|
| SQLite | 30 | 30 | 30 | 30 | 6 | 6 |
| PostgreSQL 18 | 30 | 30 | 30 | 30 | 6 | 6 |
| MySQL 8.0 | 30 | 30 | 30 | 30 | 6 | 6 |
| SQL Server LocalDB 17 | 30 | 30 | 30 | 30 | 6 | 6 |
| MongoDB 8.2 | 30 | 30 | 30 | 30 | 6 | 6 |
| Redis 8.4 | 30 | 30 | 30 | 30 | 6 | 6 |
| Supabase PostgreSQL e PostgREST | 30 | 30 | 30 | 30 | 6 | 6 |

Totale di 924 richieste del contratto in una esecuzione completa. Le 840 richieste dei singoli servizi coprono autorizzazione locale, campi e quantità errati, duplicati, ricerca, pagine, aggiornamento condizionato, cancellazione e ricreazione di una riga. Le 42 incrociate usano lo stesso archivio da quattro processi. FastAPI crea, Node e ASP.NET Core aggiornano in competizione, Axum legge ed elimina e FastAPI conferma l’assenza. Le altre 42 sono richieste Qt Network a FastAPI.

Il contatore non include il traffico interno fra i server e i database, la copia logica o i test separati. TypeScript riusa gli adattatori JavaScript di Node. Il client C++ verifica in modo diretto anche Qt SQL sui quattro motori relazionali, i driver nativi di MongoDB e Redis e la Data API di Supabase. Il test C++ da terminale usa un ciclo di attesa locale, non una finestra interattiva.

Il collaudo Supabase usa un’istanza locale dedicata con PostgreSQL 17 e PostgREST 14, ruoli e identità sintetiche. Verificate lettura isolata, modifica senza effetto per la seconda identità e richiesta anonima respinta. Non è stato usato un progetto cloud. Auth, Realtime, Storage ed Edge Functions sono trattati nel [ciclo precedente](LABORATORI-DATI.md). Le porte sono state vincolate individualmente a loopback. Controllo finale dei container, delle reti Docker e delle istanze LocalDB temporanee senza residui.

## Persistenza e recupero

Nove programmi sono stati provati su file SQLite nuovi e distinti, SQLAlchemy, JavaScript, TypeScript, Drizzle, Prisma, EF Core, SQLx, Diesel e C++. Al termine di ciascun programma sono stati ricontrollati numero di righe, totale, relazioni, integrità e indice FTS. I sei percorsi confrontabili nella pagina ORM e SQLx comprendono anche un rollback verificato. Il percorso SQLAlchemy usa un salvataggio annidato.

La migrazione 1 → 2 preserva i valori iniziali e una seconda invocazione non riesegue ALTER TABLE. Le prove verificano anche l’aggiornamento dell’indice dopo inserimento, rinomina e cancellazione e la conservazione della giacenza dopo un prelievo rifiutato. Un backup SQLite è stato realizzato con una connessione ancora aperta, poi la sorgente è stata modificata. Un ripristino in una terza destinazione ha riprodotto i dati della copia originale. La procedura rifiuta la sovrascrittura.

La copia JSON trasferisce soltanto ID, nome, quantità e prezzo degli articoli. È stata ricaricata dai sette motori in un file SQLite nuovo con tre prodotti e 1.240 centesimi. Vengono assegnati nuovi token e il reparto predefinito. Il ripristino rifiuta file di formato sconosciuto, codici ripetuti e quantità negative. Per PostgreSQL e MySQL sono stati inoltre provati dump e ripristino della tabella articoli in database distinti, con confronto della versione e delle altre colonne. Non sono stati verificati il recupero completo dell’istanza, dei ruoli o delle repliche e il ripristino temporale.

## Misure SQLite

Su 20.000 descrizioni a parola singola, dopo cinque richieste di riscaldamento sono state misurate cinquanta letture per metodo, confrontando i dieci identificativi a ogni esecuzione. Durate in millisecondi, una connessione aperta sul computer di sviluppo.

| Ricerca | Mediana | p95 |
|---|---:|---:|
| LIKE senza indice sul nome | 0,4843 | 0,5687 |
| LIKE con indice NOCASE | 0,0072 | 0,0074 |
| FTS5 con BM25 | 0,0342 | 0,0349 |

Le ricerche delle API caricano le righe del campione in memoria prima di filtrare. Non applicare questi tempi ai backend o a descrizioni con più parole. In un servizio esteso occorre trasferire i predicati e la paginazione al motore e verificare la copertura degli indici. Le versioni costanti di alcuni test nativi servono solo alla prova locale. Il server rigenera il token a ogni inserimento e modifica.

## Verifica del lettore

Build severa e controllo dei contenuti senza errori o avvisi. Sono passati 104 controlli Edge e 19 sul sito locale. Le prove specifiche confrontano 162 schede con i file dello ZIP e verificano l’unicità degli indirizzi, il cambio di linguaggi, la ricerca per somiglianza, l’accento, il filtro sulla quantità, il conflitto, la rilettura, il ripristino del campione, sei link API e i layout a 320, 390, 768, 1024 e 1360 px. L’indice autonomo è stato provato anche con filtro combinato, ricerca del codice, copia negli appunti, link diretto e rete disabilitata. Le prove dei laboratori precedenti e dello spazio personale sono passate. Il file principale, la copia del sito e il manuale nell’archivio finale hanno lo stesso SHA-256.

Tutti i 93 test Node sono passati. Su 724 domande il risultato atteso compare al primo posto nell’88,4% dei casi, fra i primi tre nel 99,2% e fra i primi cinque nel 100%. Media 23,8 ms e massimo 295,8 ms, contro 21,3 ms di media nel ciclo precedente con 701 domande. Obiettivi almeno 95% fra i primi cinque e media sotto 60 ms.

La misura di 23 nuove domande ripetute cinque volte con indice pronto ha evidenziato due ricerche lente. Per «Drizzle inserire prodotto» e «Prisma leggere prodotto» il motore ricorreva a una seconda scansione per affinità. Dopo aver esplicitato il prodotto nei titoli, le schede vengono trovate direttamente. Mediana e p95 prima della correzione 16,4 e 128,9 ms, dopo 18,2 e 33,6 ms. La durata dipende dal carico locale. In Edge desktop su trenta cambi fra pena e gomma nel filtro interattivo, mediana circa 32,1 ms e p95 46,9 ms fino al fotogramma successivo al ridisegno.

Mediane su tre aperture in Edge per primo disegno e indice di ricerca 286 e 512 ms contro 267 e 452 ms nel ciclo precedente. Soglie 600 e 1.500 ms. A CPU rallentata quattro volte i valori sono 1.466 e 2.433 ms. Nessuna misura in produzione.

L’installazione iniziale di Prisma conteneva dipendenze indirette segnalate da npm. Dopo l’aggiornamento delle dipendenze e la rigenerazione del client, npm audit sul lockfile estratto ha riportato zero vulnerabilità note. Il collaudo non costituisce un audit generale della sicurezza.

## Riproduzione

Segui AVVIO.md per compilare i progetti. Per i test degli autori configura i driver, la directory target di Cargo, i plugin Qt e le dipendenze locali del Prontuario. I programmi pg_dump, createdb, pg_restore, mysql e mysqldump devono essere nel PATH. Il comando di integrazione gestisce solo database isolati nuovi, incluse due destinazioni dedicate al ripristino. Le immagini Docker devono essere disponibili.

```powershell
$env:PP_BROWSER='msedge'
$env:CARGO_TARGET_DIR="$PWD/tmp/dati-cargo"
cargo doc -p diesel --no-deps --locked --offline --manifest-path strumenti/dati-avanzati/orm/diesel/Cargo.toml
cargo doc -p sqlx -p sqlx-core -p sqlx-sqlite --no-deps --locked --offline --manifest-path strumenti/dati-avanzati/rust/Cargo.toml
python -B strumenti/avanzati/indici.py
node strumenti/avanzati/integrazione.mjs
node --input-type=module -e "import {prova} from './strumenti/prova.mjs';import registro from './registro/avanzati.json' with {type:'json'};const r=await prova({cataloghi:[...new Set(Object.keys(registro).map(k=>k.split('.')[0]))],forza:true,seleziona:id=>Object.hasOwn(registro,id)});process.exitCode=r.falliti.length?1:0"
node strumenti/controlla.mjs --severo
node strumenti/costruisci.mjs --severo
node strumenti/copertura.mjs
node strumenti/rapporto.mjs
node strumenti/sito.mjs --prova
python -B strumenti/pacchetto.py
node strumenti/prova-avanzati-browser.mjs
node strumenti/verifica.mjs --seme 702
node --test strumenti/test/*.test.mjs lettore/test/*.test.mjs
```

Passa la cartella contenente il manuale estratto al controllo browser per ripetere la verifica sul pacchetto. Lo script delle prove confronta i frammenti con i sorgenti scaricati. La prima verifica rilevava 160 schede raggiungibili su 162. Due collisioni del menu Backup sono state corrette aggiungendo il motore alla chiave di navigazione e un controllo di unicità. Gli ID delle schede sono rimasti invariati.

## Consegna

Anteprima locale. Restano 43 cataloghi introduttivi, il censimento di stabili e LTS, le verifiche di redistribuzione e le prove generali previste dalla roadmap. Nessun aggiornamento esterno, commit o pubblicazione durante questo ciclo.

## SHA-256

- Manuale `e71476e90e2f9c79e3cd18584d258b0e222bebdbecbf6bc9705b8a9637f35f2a`
- Progetto `435ac366c93d6ee44d6d035ef8df6131797b40308186230df6926c8dc08ced60`
- Anteprima offline `cb653374319f64e79bcb861a3a8989b4c9f4691bf52964d1fda88da927c04146`
