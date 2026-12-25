# Ottavo ciclo · Magazzino web ed Electron

Registro del 25 dicembre 2026. [Manuale](../manuale.html) · [Pacchetto del ciclo 12](RILASCIO-12.md) · [Sorgenti](../moduli/laboratori-web.zip) · [Guida ai progetti](../strumenti/laboratori-web/LEGGIMI.md) · [Copertura](copertura.html)

## Flusso di prova

Apri **Magazzino web**. Il pannello locale usa i tre prodotti del laboratorio. Scrivi PEN, scegli Esauriti, poi Azzera. Il riepilogo passa da 12,40 a 2,40 euro, quindi a zero e di nuovo a 12,40. Ordina per nome, seleziona Gomma e verifica la giacenza nulla. Il pannello usa il modulo del dominio incorporato nel manuale. Per eseguire React, Next.js, Node ed Electron occorre il progetto estratto.

![Pannello di prova nell’Atlante](schermate/atlante-web.png)

[Lettore su telefono](schermate/atlante-web-telefono.png) · [JavaScript](schermate/web-js.png) · [React](schermate/web-react.png) · [Next.js](schermate/web-next.png) · [Next.js a 390 px](schermate/web-telefono.png) · [Finestra Electron](schermate/web-electron.png)

## Contenuti

- Le 133 schede aggiunte comprendono 20 esercizi JavaScript, 20 TypeScript, 10 HTML, 11 CSS, 10 DOM, 12 React, 10 Next.js, 29 Node e 11 Electron. Sono organizzate in 13 nuovi argomenti. L’adattatore attribuisce 40 esiti per esecuzione, 43 verifiche di compilazione e 50 di sintassi. I programmi completi sono provati separatamente. I frammenti sono confrontati con le righe nei sorgenti.
- La vista e il modello sono separati. HTML con template e CSS condiviso per DOM ed Electron, componenti TSX per React e Next.js, modulo portabile JavaScript per filtri e importi, adattatori distinti per SQLite, HTTP e IPC.
- Il laboratorio include dieci operazioni REST collegate alle corrispondenti schede .NET, FastAPI e Axum. La rotta di lettura esterna consente di cambiare il servizio senza trasferire le credenziali al browser. Le viste consultano le scorte. Le scritture si esercitano tramite le prove HTTP.
- Nove moduli aggiungono 33.499 righe di riferimento. Provengono dalle dichiarazioni TypeScript 7.1.2 per ES, tipi, DOM e HTML, da CSSType 3.2.4, da esportazioni selezionate di Next.js 16.5.3, dai tipi di Node 24.19.5 e React 19.3.4 e dalle dichiarazioni di Electron 45.8.2. Il numero associato alle dichiarazioni è quello del pacchetto sorgente. Le versioni HTML, CSS e JavaScript non si deducono da quel numero.
- Il confronto fra la cache degli indici web precedenti e l’estrattore rifattorizzato ha dato risultati identici. Aggiunto anche il riconoscimento dei metodi statici dichiarati come proprietà, fra cui AbortSignal.timeout. I filtri API includono elementi, selettori, regole e simboli.
- Totale locale 16.153 voci, 1.315 argomenti in 131 cataloghi e 19 aree, 90 moduli in 58 cataloghi e 926.381 righe API. I 758 collegamenti diretti hanno una destinazione. Nessuna voce o argomento del riferimento 951b313 perso, nessun ID duplicato.

## Collaudo dei programmi

Windows x64, Node 24.22.3, npm 11.19.1, TypeScript 7.1.2, React e React DOM 19.3.1, Next.js 16.5.3 con webpack, Electron 45.8.2 e Packager 20.3.1. Il pacchetto ha 35 file confrontati con la copia estratta. L’installazione con npm ci e la compilazione sono state ripetute da una cartella nuova. Il controllo npm audit delle dipendenze di esecuzione non ha segnalato vulnerabilità note al momento del controllo. Non equivale a una revisione di sicurezza completa.

1. I 23 test del progetto comprendono i venti confronti delle uscite e dell’immutabilità del campione, un test del contratto, la riapertura di SQLite e i controlli del dominio. Le 40 richieste del contratto usano lo stesso script del laboratorio .NET con chiavi temporanee. In aggiunta sono verificate le risposte per JSON non valido, richiesta troppo grande, percorso non disponibile e filtro numerico errato.
2. In Edge sono stati provati JavaScript, React e Next.js con input, Invio, focus, assenza di risultati, selezione, ordinamento, ripristino e aggiornamento a 320, 390, 768, 1024 e 1360 px. Per JavaScript e React è stato simulato un errore 503 seguito da una nuova lettura riuscita. In Next.js testati anche il POST della Server Action, la scheda dinamica della penna e un codice inesistente.
3. Il server delle viste è stato collegato, separatamente, ad ASP.NET Core su .NET 10 e 11, FastAPI e Axum. Verificate ricerca, dettaglio e aggiornamento sulle due viste JavaScript e React. Non è stato ripetuto l’intero incrocio dei backend con Next.js ed Electron.
4. L’eseguibile Windows x64 è stato ricostruito con ASAR ed eseguito senza mostrare finestre. Il collaudo ha verificato l’assenza di require e process nella pagina e la presenza di tre operazioni nel ponte. Dopo la chiusura e la riapertura nello stesso profilo di prova i criteri PEN e Nome A–Z e il totale di 2,40 euro erano presenti. La schermata della finestra nascosta mostra lo stato iniziale. I risultati dinamici sono letti dai controlli. La build locale non è firmata e non è inclusa nello ZIP.
5. Le prove offline hanno confrontato tutte le 133 schede, i venti confronti, i dieci rimandi fra servizi, filtri, tastiera, focus, larghezze e riferimenti API campione. Il download dei sorgenti coincide con il file distribuito. Ripetuti anche i collaudi dei laboratori .NET, Python, Rust e Qt e dello spazio personale.

## Controlli integrati e tempi

La prima esecuzione ha rilevato una regressione per «react rendering condizionale». La prima scheda di base era scesa al quarto posto. Dopo avere esplicitato il concetto nei titoli delle due voci sul ternario e sull’operatore &&, le due schede occupano le prime due posizioni. Le soglie e gli identificatori di questa prova sono rimasti invariati.

- Controllo severo dei contenuti senza errori, avvisi o verifiche mancanti. Dopo la correzione sono passati 93 test Node, 104 controlli in Edge e 19 sul sito HTTP locale. Le impronte del manuale estratto, del file principale e della copia statica coincidono.
- 676 domande, primo posto 88,5%, primi tre 99,1%, primi cinque 100%. Media 21,1 ms, massimo 191,9 ms. Il ciclo precedente misurava 19,9 ms su 657 domande. Soglie almeno 95% fra i primi cinque e media sotto 60 ms.
- Campione di 19 nuove ricerche ripetute cinque volte con indice pronto prima della correzione dei titoli. Mediana 15,4 ms e p95 26,5 ms. Nel pannello di prova a 1360 px, 30 alternanze fra PEN e ricerca vuota fino al fotogramma successivo al ridisegno, mediana circa 32,3 ms e p95 32,7 ms.
- Mediane su tre aperture finali in Edge per primo disegno e indice, 214 e 411 ms contro 255 e 441 ms nel ciclo precedente. Soglie 600 e 1.500 ms. Con rallentamento CPU quattro volte 1.152 e 2.266 ms. Le misure sono locali.

## Riproduzione

Dalla radice del Prontuario, dopo la preparazione degli strumenti del progetto e dei servizi del ciclo precedente. Per l’installazione delle sole applicazioni seguire il LEGGIMI nel pacchetto.

```powershell
$env:PP_BROWSER='msedge'
$env:NEXT_TELEMETRY_DISABLED='1'
Push-Location strumenti/laboratori-web
npm ci --ignore-scripts
npx install-electron
npm test
npm run tipi
npm run build
npm run sito
npm run pacchetto
Pop-Location
python -B strumenti/web/indici.py
node strumenti/web/collaudo.mjs
node strumenti/prova-net.mjs strumenti/laboratori-net viste-web
node --input-type=module -e "import {prova} from './strumenti/prova.mjs';const r=await prova({cataloghi:['html','css','dom','js','ts','node','next','react','electron'],forza:true,seleziona:id=>id.includes('.scorta-')});process.exitCode=r.falliti.length?1:0"
node strumenti/controlla.mjs --severo
node strumenti/costruisci.mjs --severo
node strumenti/copertura.mjs
node strumenti/rapporto.mjs
node strumenti/sito.mjs --prova
python -B strumenti/pacchetto.py
node strumenti/prova-web-browser.mjs
node strumenti/verifica.mjs --seme 702
node --test strumenti/test/*.test.mjs lettore/test/*.test.mjs
```

Passa come ultimo argomento a prova-web-browser.mjs la cartella contenente il manuale estratto. Per verificare la copia compilata dei progetti, passa invece la cartella del laboratorio a strumenti/web/collaudo.mjs.

## Stato della consegna

Anteprima locale. Restano 44 cataloghi introduttivi, verifica delle versioni stabili e LTS, completamento degli indici e verifiche di redistribuzione. Il pacchetto del lettore funziona senza rete. Ripristinare pacchetti e runtime dei progetti può richiedere Internet. Nessuna pubblicazione esterna durante questo ciclo.

## Impronte SHA-256

- Manuale `c37070b25cd8803e4ca4b7a01a932ff2e826016de78705006662302a35b7c22c`
- Sorgenti web `e8333ca2eef1e11c579c3c84e533e413a876d7c81135b45d151f657f9985b2ff`
- Anteprima offline `36164b434fe28d32e9f2537a6dfc700103f774f2d2cb2352c10594a87d7d85a3`
