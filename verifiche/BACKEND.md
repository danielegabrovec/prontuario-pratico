# Dodicesimo ciclo · Laboratorio backend

Registro locale del 25 dicembre 2026. [Manuale](../manuale.html) · [Pacchetto del ciclo 12](RILASCIO-12.md) · [Progetto ZIP](../moduli/laboratori-backend.zip) · [Indice autonomo](../strumenti/laboratori-backend/INDICE.html) · [Primo giro](../strumenti/laboratori-backend/LEGGIMI.md) · [Configurazioni](../strumenti/laboratori-backend/AVVIO.md) · [Esiti](backend.json)

## Percorso

Apri [Laboratorio backend](../manuale.html#confronta/server.modifica.django.laravel). Puoi affiancare due servizi su dieci operazioni, dalla configurazione alla risposta. Ogni confronto mostra gli stati HTTP rilevati nel test e il collegamento al caso di prova. Il percorso continua con regole, client web, inoltro delle richieste e test. Dalla scheda si torna al confronto o al riferimento API quando presente.

![Il confronto dei due aggiornamenti](schermate/backend-confronto.png)

[Filtri nei servizi](schermate/backend-ricerca.png) · [Richiesta dal client](schermate/backend-client.png) · [Gestionale in Edge](schermate/backend-web.png) · [Gestionale a 390 px](schermate/backend-telefono.png)

## Architettura e prove

Ho riutilizzato i file di creazione, migrazione e verifica di Dati avanzati, lo stesso contratto di trenta richieste HTTP e il client Scorte. Il pacchetto contiene una copia verificabile dei cinque file comuni nella cartella comune. Lo schema è quello di Dati avanzati. La tabella autonoma scorte_gui di Scorte desktop resta separata.

Il modulo HTML e il CSS descrivono il gestionale, JavaScript conserva filtro, bozza e token, Node fornisce i tre file del client e inoltra solo le rotte previste. Il laboratorio usa una chiave temporanea di servizio. Il ponte controlla host, origine, intestazione della vista, metodo e percorso. Per una chiamata inoltrata aggiunge la chiave lato server e non copia nel browser gli errori interni del framework. Il servizio rimane su loopback. Il sistema è destinato a dati sintetici locali, senza login utenti, ruoli, TLS, distribuzione pubblica o garanzia di isolamento fra programmi della stessa macchina.

| Configurazione Windows x64 | Accesso a SQLite | Prove |
|---|---|---|
| Django 6.1.4 | Modello Django ORM su schema esterno | HTTP, modello Scorte, PySide6, Edge |
| Django 5.2.20 LTS | Stesso sorgente, ambiente virtuale separato | HTTP, modello Scorte, PySide6, Edge |
| Flask 3.1.3 | SQLAlchemy 2.0.59 e sessione per operazione | HTTP, modello Scorte, PySide6, Edge |
| Spring Boot 4.2.1 | Spring MVC, JdbcTemplate, JDBC Xerial 3.55.0.0 | HTTP, modello Scorte, PySide6, Edge |
| Laravel 13.49.0 | Kernel HTTP ed Eloquent con PDO SQLite | HTTP, modello Scorte, PySide6, Edge |

Le cinque istanze hanno eseguito 43 richieste ciascuna. Alle 30 del laboratorio precedente si aggiungono 13 controlli per dati errati, mancata corrispondenza tra percorso e corpo, assenza di versione, limiti non validi, chiave errata e verifica dei dati rimasti. In un’ulteriore sequenza comune i cinque processi hanno provato a modificare la stessa versione. Una risposta 200, quattro risposte 412, cinque letture concordi e cancellazione finale con il token aggiornato. Al termine è stato controllato anche l’indice FTS5. Il server PHP integrato su Windows gestisce una richiesta alla volta. La gara fra i servizi usa processi diversi.

La prima prova Django aveva restituito 503 in una delle due scritture. Impostando IMMEDIATE per l’apertura delle transazioni su SQLite e ripetendo il caso, il servizio ha restituito il previsto 412 per la versione superata. Il confronto della versione e la modifica appartengono allo stesso comando SQL. Questa scelta riguarda lo schema di prova e non è una prescrizione per database diversi.

Per ogni variante il test Scorte ha ripetuto i 24 gesti sul modello e sulla vista PySide6 Widgets fuori schermo. La prova web ha aperto due schede sullo stesso archivio, conservato il valore 9 dopo il conflitto, riletto 8 e verificato il dato dopo un ricaricamento. Coperti anche decimali errati, ricerca letterale di % e _, limiti di pagina, cancellazione annullata e confermata, 320, 390, 768, 1024 e 1360 px. La prova ha respinto una richiesta priva dell’intestazione del client e una con origine estranea. Non sono state rilevate chiavi di servizio nelle intestazioni inviate dal browser.

Le 82 schede hanno superato la verifica dei sorgenti e il confronto con le righe dei file effettivamente scaricati. La prova in Edge su ZIP estratto ha controllato le operazioni, il focus, gli stati HTTP, cinque larghezze, quattro collegamenti API e i filtri dell’indice autonomo. I risultati mostrati dentro il lettore sono registrati. I backend reali vengono eseguiti soltanto avviando il progetto estratto.

## Riferimento API

Sono state aggiunte 298 dichiarazioni Flask da AST Python, 12.236 dichiarazioni Laravel dai token dei sorgenti Illuminate e 25.312 dichiarazioni Spring dalle classi pubbliche di primo livello e dai loro metodi. L’estrazione Spring usa ClassFile del JDK 25 e riporta il JAR di provenienza, includendo moduli Spring Framework e Spring Boot. Le firme Java sono descrittori semplificati, senza ricostruire i generici. Per Django sono stati conservati gli indici esistenti dei rami 6.1 e 5.2. I conteggi comprendono sovraccarichi, versioni e dipendenze, non misurano il numero di API uniche o la completezza della documentazione.

Fonti tecniche consultate per le varianti e le transazioni nei framework. [Django](https://www.djangoproject.com/download/) · [Django e transazioni](https://docs.djangoproject.com/en/6.1/topics/db/transactions/) · [Flask](https://flask.palletsprojects.com/en/stable/changes/) · [SQLAlchemy](https://docs.sqlalchemy.org/en/20/orm/session_transaction.html) · [Spring JDBC](https://docs.spring.io/spring-framework/reference/data-access/jdbc/core.html) · [Laravel](https://laravel.com/docs/13.x/database) · [If-Match](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-Match)

## Misure

Ricerca HTTP per prefisso “pen” con limite 20 e una sola corrispondenza. Prova locale su Windows, chiamate sequenziali dirette al processo già in esecuzione, tre richieste di riscaldamento e venti misure per combinazione. Il cronometro include la ricezione del JSON e il controllo dell’ID, esclude avvio, ponte e disegno. Risultati in millisecondi, mediana e p95. [Misure complete](tempi-backend.json)

| Variante | 3 prodotti | 1.000 prodotti |
|---|---:|---:|
| Django 6.1 | 5,00 / 7,79 | 7,52 / 12,97 |
| Django 5.2 | 5,75 / 9,97 | 6,90 / 7,52 |
| Flask | 1,73 / 2,41 | 8,67 / 10,10 |
| Spring Boot | 2,02 / 2,75 | 2,84 / 6,23 |
| Laravel | 56,93 / 78,09 | 69,13 / 81,16 |

Queste misure descrivono i comandi e i server di esercizio utilizzati. Non sono un confronto generale fra framework. I servizi eseguono il filtro numerico nel database e quello testuale nel codice. Per archivi estesi va misurato un indice testuale dedicato. Il tempo massimo della singola prova HTTP è dieci secondi.

Il lettore locale comprende 16.752 schede e 1.396 argomenti in 135 cataloghi. Sono 114 moduli API e 12 archivi di sorgenti. Fra il manuale appena generato, la cartella estratta e il sito di prova sono stati confrontati tutti i 126 file dei moduli e l’HTML. Nessuna differenza. Nessuna voce o argomento perso rispetto al riferimento 1.1, nessun ID duplicato e nessuna destinazione mancante su 930 collegamenti verso le API.

In Edge sono passati 104 controlli su 104, inclusi i controlli di tastiera e contrasto delle schermate campione. Il sito servito su loopback ha superato 19 verifiche su 19 tra computer e telefono. A rete disabilitata sono state riprovate anche le schede di Scorte, Dati avanzati, Atlante dati, le firme e il recupero del backup. La mediana di tre aperture è 330 ms per il primo disegno e 546 ms per l’indice, entro le soglie di 600 e 1.500 ms. Con CPU rallentata quattro volte i valori sono 1.537 e 2.759 ms, entro 3.000 ms.

Su sette aperture aggiuntive in una pagina riutilizzata a 1.360 × 840, il primo disegno ha mediana 286 ms e p95 328 ms, l’indice mediana 514 ms e p95 751 ms. Su sette campioni il p95 è il massimo. La suite Node è passata con 93 test su 93 e nessuna esclusione. Le 764 ricerche, comprese 20 nuove domande, collocano il risultato atteso al primo posto nell’88,4% dei casi, nei primi tre nel 99,2% e nei primi cinque nel 100%. Media 26,8 ms e massimo 259,8 ms. Gli obiettivi erano il 95% nei primi cinque e una media sotto 60 ms.

## Ripetibilità

Da una cartella nuova ho estratto i due ZIP del laboratorio e di Scorte. Ho ricreato entrambi gli ambienti Python dai file .txt, ricompilato il JAR con Maven e ripristinato il progetto Laravel da composer.lock. I cinque servizi estratti hanno superato nuovamente le 43 richieste ciascuno, le due prove Scorte e la gara comune. Usando l’ingresso avvia.mjs ho salvato una modifica a Quaderno via Django, chiuso il servizio e riaperto il file con Flask. La quantità è rimasta otto. Composer audit sul file bloccato non ha segnalato avvisi al momento della prova. Questo controllo riguarda soltanto le dipendenze Composer.

Le istruzioni per creare gli ambienti e avviare i singoli servizi sono in AVVIO.md. Per la suite dal repository prepara anche Playwright, Edge e PySide6. Metti PHP nel PATH o imposta SCORTE_PHP sul percorso completo. Per il riferimento Spring occorre produrre il classpath da strumenti/laboratori-backend/spring con `mvn dependency:build-classpath '-Dmdep.outputFile=target/classpath.txt'`. Dalla radice del libro in PowerShell si possono ripetere i controlli seguenti.

```powershell
$env:PP_BROWSER='msedge'
$env:SCORTE_PYTHON=(Get-Command python.exe).Source
$env:QT_QPA_FONTDIR='C:/Windows/Fonts'
python -B strumenti/backend/indici.py
node strumenti/backend/collaudo.mjs
node strumenti/backend/misura.mjs
node strumenti/controlla.mjs --severo
node strumenti/costruisci.mjs --severo
node strumenti/copertura.mjs
node strumenti/rapporto.mjs
node strumenti/sito.mjs --prova
python -B strumenti/pacchetto.py
node strumenti/prova-backend-browser.mjs
node strumenti/verifica.mjs --seme 702
node --test strumenti/test/*.test.mjs lettore/test/*.test.mjs
```

Per la verifica dell’archivio passa a prova-backend-browser.mjs la cartella di estrazione stampata da pacchetto.py. Il confronto dei sorgenti e la verifica dei collegamenti avvengono sul contenuto del pacchetto.

## Consegna

La 2.0 è ancora un’anteprima locale. Restano 36 cataloghi introduttivi fra cui Vue, Angular e Svelte. Per questi quattro nuovi servizi la persistenza effettivamente verificata è SQLite. Le prove del [decimo ciclo](DATI-AVANZATI.md) sugli altri motori riguardano FastAPI, Node, ASP.NET Core e Axum. Restano da verificare la copertura completa per versioni stabili e LTS, le licenze di redistribuzione, i percorsi nativi e la consegna generale prevista nella [roadmap](../ROADMAP.md). Il riferimento Git resta 951b313. Nessuna pubblicazione esterna durante questo ciclo.

## SHA-256

- Manuale `d2f6acd5f02e1b15a4e85b80e94fa65ac5ca444093d1e16e808488a79456e754`
- Progetto `75ce6d9d8d495b6bcec725063a5b85703dccc014108a67e5e95f9581c8551a6c`
- Anteprima offline `256d73c4f3ab43f708f4f438cf616c76afef2ba6b6d9d4f6b1517c8f1bda1f4a`
