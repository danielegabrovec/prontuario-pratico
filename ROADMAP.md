# Prontuario Pratico 2.0 · piano approvato

Il riferimento 1.1 è il commit 951b313. La pagina pubblicata e il file locale iniziale hanno SHA-256 80EFA29A95FC6A076CEEC3A0A7314DBB1625CF4F8F76635F903122D424151981. La release v1.1 comprende HTML e ZIP. Drive conserva 14 elementi alla radice.

## Pubblicazione intermedia autorizzata · 25 dicembre 2026

Il titolare ha chiesto di pubblicare il dodicesimo ciclo su main e in produzione prima di iniziare il successivo. Il [rilascio v2.0.0-preview.12](verifiche/RILASCIO-12.md) conserva i limiti documentati della fase 6. Il punto 8 rimane il criterio di consegna della 2.0 completa. La versione successiva parte in locale dopo il controllo del dominio pubblico.

## Decisioni
Vista dichiarativa HTML e CSS, moduli JavaScript per navigazione, ricerca, spazio di lavoro e adattatori di memoria. Generazione locale Node. Nessun servizio per la consultazione. Un identificatore per scheda anche quando cambia il percorso, come nel banco di lavoro a gruppi di riferimento. I dati personali restano nel browser o nel backup scelto dal lettore.

## Ordine e verifiche
1. Misurare il riferimento, censire cataloghi, fonti, licenze e versioni.
2. Verificare collezioni Python e API di PySide6 da ricerca fino alla riapertura.
3. Controllare Atlante evoluto, pannelli, tre indici, focus e schermi piccoli.
4. Provare filtri combinati, confronti, progetti, note e importazione.
5. Rivedere i 76 cataloghi esistenti, preservare ID e collegamenti.
6. Integrare 22 nuovi cataloghi e nove settori specialistici. Confrontare i simboli pubblici della stabile e delle LTS supportate con il riferimento, registrare gli scarti.
7. Collaudare esempi, accessibilità, sicurezza e tempi in browser sullo ZIP estratto e sul sito.
8. Solo a collaudo superato, aggiornare documenti, Cerebro, GitHub main e release, Vercel e Drive. Provare gli artefatti riscaricati e conservare v1.1 per il ripristino.

## Avanzamento della fase 6 · desktop

WPF e Avalonia condividono 40 operazioni verificabili per framework. La vista affiancata e il pacchetto dei due progetti usano i medesimi sorgenti delle prove. I riferimenti API restano parziali. Vedi [registro dei laboratori](verifiche/LABORATORI-DESKTOP.md).

## Avanzamento della fase 6 · MAUI e Blazor

Le 40 coppie sono consultabili nel lettore con viste e logica separate. I progetti Windows e Android di MAUI sono stati compilati. Il programma di verifica di MAUI esegue le interazioni sui controlli in memoria. Il laboratorio Blazor usa un server temporaneo di loopback e controlla le uscite nel browser. Vedi [registro .NET 11](verifiche/LABORATORI-MAUI-BLAZOR.md).

Restano la prova su un dispositivo Android e la verifica visiva nativa. I conteggi aggiornati sono disponibili nel [rapporto](verifiche/copertura.html).

## Avanzamento della fase 6 · Python, API e dati

Il [quarto ciclo](verifiche/LABORATORI-PYTHON.md) ha aggiunto 40 esercizi in quattro varianti Python, un catalogo QML, un catalogo Razor Pages e un catalogo SQL Server, con verifiche di FastAPI e degli esempi JOIN. Le famiglie in evidenza e i loro filtri condividono il registro `registro/priorita.mjs`.

### Priorità indicate dal titolare

- Python con Tkinter, QML, PySide6, FastAPI e SQLite. Conservare il confronto con PyQt6.
- Rust, servizi API con Axum e Tokio, GPUI e Slint.
- C++ con Qt 6 e Qt Quick.
- C#, ASP.NET Core, Avalonia, MAUI, Blazor e Razor Pages.
- JavaScript, TypeScript, HTML, CSS, React, Node.js, Next.js ed Electron.
- PostgreSQL, Supabase, SQLite, MySQL, SQL Server, Redis e MongoDB.

## Avanzamento della fase 6 · Magazzino Rust

Il [quinto ciclo](verifiche/LABORATORI-RUST.md) introduce un workspace Cargo con nucleo condiviso, servizio Axum e Tokio, SQLite e PostgreSQL, e due interfacce GPUI e Slint. GPUI passa da 1 a 21 voci. Il lettore mostra 40 esercizi, 20 confronti fra le viste e 36 schede dedicate al servizio e ai dati.

## Avanzamento della fase 6 · Magazzino Qt

Il [sesto ciclo](verifiche/LABORATORI-QT.md) aggiunge 121 schede, due indici QDoc e il confronto tra C++ Widgets, C++ QML, PySide6 e PyQt6. Il [pacchetto sorgenti](moduli/laboratori-qt.zip) include i 40 esercizi C++20 e i 40 casi di interazione condivisi. Il servizio Rust alimenta le due viste C++. I test di persistenza usano archivi separati.

## Avanzamento della fase 6 · Magazzino .NET

Il [settimo ciclo](verifiche/LABORATORI-NET.md) aggiunge 121 schede, nove moduli di firme e dieci confronti ASP.NET Core, FastAPI e Axum. EF Core passa da una a 21 voci. I [sorgenti .NET e Python](moduli/laboratori-net.zip) includono esercizi, servizio, client e collaudo HTTP. Il pacchetto è stato ricompilato dopo l’estrazione. La pubblicazione del servizio è stata provata in una cartella locale.

## Avanzamento della fase 6 · Magazzino web ed Electron

L’[ottavo ciclo](verifiche/LABORATORI-WEB.md) aggiunge 133 schede, nove moduli di riferimento, 20 confronti JavaScript e TypeScript e un pannello di prova incorporato nel lettore. Il [progetto web](moduli/laboratori-web.zip) contiene JavaScript, React, Next.js, Node con SQLite e la finestra Electron. Le viste JavaScript e React leggono anche dai servizi .NET, FastAPI e Axum. Il collaudo ha ricostruito la distribuzione Windows dopo l’estrazione.

## Avanzamento della fase 6 · Atlante dati

Il [nono ciclo](verifiche/LABORATORI-DATI.md) aggiunge 222 schede e il [repository consultabile anche da solo](strumenti/laboratori-dati/INDICE.html). I sei linguaggi leggono da sette motori, attraverso i driver o la Data API di Supabase. Quattro backend implementano la lettura, FastAPI anche la scrittura e la ricerca per prefisso. Il client PySide6 è provato con i sette motori tramite FastAPI. Il lettore confronta gli algoritmi ed espone i tempi misurati prima e dopo l’indice su 20.000 righe.

## Avanzamento della fase 6 · Dati avanzati

Il [decimo ciclo](verifiche/DATI-AVANZATI.md) aggiunge 162 schede e i cataloghi Prisma, Drizzle, Diesel e SQLx. Le quattro API sono state provate con lo stesso contratto su sette motori, compresa la verifica concorrente fra processi diversi. Il [progetto](moduli/dati-avanzati.zip) include le prove di accesso nei sei linguaggi, la migrazione SQLite, la ricerca con FTS5, i controlli di integrità, il backup e il ripristino. Conservare il precedente Atlante dati per le connessioni iniziali e lo stack Auth, Realtime e Storage. Il ciclo avanzato usa per Supabase una Data API isolata con identità sintetiche.

## Avanzamento della fase 6 · Scorte desktop

L’[undicesimo ciclo](verifiche/INTERFACCE-DESKTOP.md) collega il modulo di modifica di 15 viste a un modello condiviso. Comprende 133 schede, 24 stati consultabili, prove con quattro backend su SQLite e sei nuovi moduli API. La traccia del lettore è registrata. I progetti estratti salvano davvero. Continuare con le prove grafiche native e le tecnologie ancora introduttive.

## Avanzamento della fase 6 · Laboratorio backend

Il [dodicesimo ciclo](verifiche/BACKEND.md) aggiunge 82 schede, dieci operazioni a confronto e un gestionale web collegato a Django, Flask, Spring Boot e Laravel. La variante LTS di Django condivide lo stesso sorgente. Tutti i servizi sono stati provati su SQLite con il client web e con Scorte, comprese scritture concorrenti da processi diversi. Il riferimento locale è stato esteso a Flask, Spring e Laravel.

Restano 36 cataloghi introduttivi. Fra i prossimi interventi figurano Vue, Angular e Svelte sul contratto HTTP già verificato, con filtri, gestione della bozza, errori e persistenza. Restano da completare il censimento di stabili e LTS, le verifiche di redistribuzione e le prove native prima della consegna finale al punto 8.

## Fase 6 · Frontend, ciclo 13 locale

La produzione resta al ciclo 12. Il [laboratorio Frontend](verifiche/FRONTEND.md) aggiunge 53 schede su Vue, Angular, Svelte e TypeScript, con quattro build, cinque servizi e venti combinazioni per lettura e ricerca. Restano 33 cataloghi introduttivi e la verifica generale delle versioni e delle piattaforme. Fra i prossimi interventi rientrano Flutter, Compose e SwiftUI. Separare le prove dei modelli dalle prove su dispositivi nativi e segnalare le piattaforme non disponibili.

## Misure iniziali
Edge headless Windows, rete disabilitata, 1360 × 840, cinque avvii. Primo disegno mediano 178 ms, p95 215,3 ms. Indice mediano 601 ms, p95 679,5 ms. Il p95 su cinque campioni coincide con il massimo. Soglie mediane 600 e 1.500 ms. Per la ricerca almeno il 95% delle domande nei primi cinque risultati e media inferiore a 60 ms.
