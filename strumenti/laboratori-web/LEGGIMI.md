# Magazzino web ed Electron

Estrai l’intero archivio in una cartella nuova. Apri PowerShell nella cartella che contiene `package.json`. Il file `ESEMPI.md` collega le schede alle righe dei sorgenti. L’archivio contiene codice e prove, senza dipendenze installate, database o binari.

## Partire da zero

Ambiente di prova Windows x64, Node 24.22.3 e npm 11.19.1. Usa una versione di Node 24 compatibile con il progetto. Sono inclusi il lockfile e i numeri di versione dei pacchetti. La prima installazione richiede rete o pacchetti in cache. Il lettore offline funziona indipendentemente da questi passaggi.

```powershell
node -v
npm ci --ignore-scripts
npm test
npm run tipi
npm run build
npm start
```

Il collaudo esegue venti confronti tra linguaggi e tre prove del servizio e del modello. La build prepara gli script delle viste in `dist` e quelli della finestra in `desktop`. L’ultimo comando rimane in ascolto su loopback. Lascia aperto il terminale e usa una seconda finestra per gli altri comandi.

- [JavaScript e DOM](http://127.0.0.1:5190/) usa un template HTML e un gestore sulla lista.
- [React](http://127.0.0.1:5190/react) riusa il modello di filtro. La pagina mantiene la selezione tramite il codice del prodotto.
- [Riepilogo JSON](http://127.0.0.1:5190/riepilogo) restituisce tre articoli, sei pezzi e 12,40 EUR nel campione iniziale.

## Primo esperimento

1. Scrivi PEN nel campo Nome prodotto e premi Invio. Rimangono due penne del valore complessivo di 2,40 euro.
2. Porta il focus sul pulsante Penna e premi Invio. Nel dettaglio trovi il prezzo unitario di 1,20 euro.
3. Scegli Esauriti mantenendo PEN. La lista è vuota e la selezione scompare.
4. Premi Azzera. Il cursore torna alla ricerca. Scegli Nome A–Z e controlla che la prima riga sia Gomma.
5. Con Valore decrescente trovi per primo Quaderno. Seleziona un articolo e premi Aggiorna per ricaricare dal servizio.

La ricerca e l’ordine agiscono sulla copia locale. La cifra in lista è il prezzo moltiplicato per i pezzi. Il calcolo usa interi BigInt prima della conversione in testo. Il modulo `dominio/inventario.mjs` è condiviso dalle viste e dal campione del lettore.

## JavaScript e TypeScript

```powershell
node esercizi/avvia.mjs filtra
node esercizi/avvia.mjs promesse
node esercizi/avvia.mjs
```

Il primo comando restituisce 2 in entrambe le versioni. Il secondo restituisce Penna. Senza argomento vengono stampate quaranta righe. In `esercizi/casi.js` e `esercizi/casi.ts` confronta le funzioni con lo stesso nome. Node esegue il sottoinsieme TypeScript con sintassi eliminabile. Il controllo statico si ripete con `npm run tipi`.

## Next.js

Con il servizio Node attivo apri il secondo terminale nella stessa cartella.

```powershell
$env:NEXT_TELEMETRY_DISABLED='1'
npm run sito
npm run next
```

Apri [Next.js](http://127.0.0.1:5191/). La prima lista viene caricata dal Server Component in `app/page.tsx`. Premi Aggiorna per richiamare la Server Action in `app/azioni.ts`. Scegli Penna e poi Apri scheda. La pagina dinamica `app/articoli/[id]/page.tsx` mostra il codice 2. Prova [/articoli/999](http://127.0.0.1:5191/articoli/999) per vedere Prodotto assente. Ferma il processo con Ctrl+C prima di una nuova build.

## Electron per Windows

Con il servizio in ascolto, dalla radice estratta esegui il programma di installazione del solo runtime Electron. È il passaggio esplicito richiesto dopo avere installato i pacchetti con gli script automatici disabilitati.

```powershell
npx install-electron
npm run build
npm run desktop
```

Cerca PEN e scegli Nome A–Z. Chiudi la finestra, riaprila con lo stesso comando e controlla che entrambi i criteri siano rimasti. Per ripartire usa Azzera. Le sole preferenze sono nel file `filtri.json` nella cartella userData dell’app. L’elenco viene riletto dal servizio.

Per ottenere un’applicazione Windows x64 esegui in una copia nuova del progetto il comando seguente. La preparazione può richiedere rete per il runtime Windows.

```powershell
npm run pacchetto
```

Apri `pacchetti/MagazzinoAtlante-win32-x64/MagazzinoAtlante.exe` con la cartella completa accanto. È una build locale di laboratorio senza firma o installer. La finestra carica la vista locale, mantiene la sandbox e usa il ponte di `desktop/ponte.cjs`. Il processo principale controlla il mittente dei messaggi. Non esporre queste applicazioni di prova su Internet.

## Confrontare i servizi

Il server Node crea `magazzino-web.sqlite` nella cartella di avvio solo quando manca. Riavviarlo non azzera il database. Le letture sono disponibili in locale. Le scritture richiedono le chiavi del laboratorio. `npm test` genera chiavi temporanee e un database isolato in memoria per provare le 40 richieste. Una prova separata crea un file temporaneo e verifica la persistenza dopo la riapertura.

| Servizio | Porta predefinita | Progetto da avviare separatamente |
|---|---:|---|
| Node.js | 5190 | `npm start` |
| ASP.NET Core | 5188 | `laboratori-net.zip`, progetto Servizio |
| FastAPI | 5189 | `laboratori-net.zip`, script Python/server.py |
| Axum | 8181 | `laboratori-rust.zip`, servizio con --esempio |

Per leggere da uno dei servizi precedenti, avvialo seguendo il relativo LEGGIMI. Ferma Node con Ctrl+C, imposta la porta di lettura nel terminale delle viste e riavvia Node. Esempio per FastAPI.

```powershell
$env:LETTURA_PORTA='5189'
npm start
```

Le viste JavaScript e React usano `/dati`. Il server legge il percorso fisso `/prodotti` da quella porta. Le rotte REST di Node, incluso `/riepilogo`, continuano a usare SQLite locale. Per Next ed Electron imposta la stessa variabile nel terminale del relativo processo prima di avviarlo. Per ripristinare il comportamento iniziale usa un nuovo terminale.

## Provare le scritture

Usa solo una cartella isolata con dati sintetici. Il laboratorio legge due chiavi distinte, di almeno 32 byte, dalle variabili di processo. In un terminale nuovo, con la porta 5190 libera e le risorse già compilate, imposta le chiavi e avvia il server in una finestra PowerShell figlia. Il server erediterà le chiavi e il terminale padre potrà eseguire il collaudo.

```powershell
$env:Chiavi__gestore = [guid]::NewGuid().ToString()
$env:Chiavi__lettore = [guid]::NewGuid().ToString()
Start-Process powershell.exe -WorkingDirectory $PWD -ArgumentList '-NoExit','-Command','node server/avvio.mjs'
```

Attendi la comparsa dell’indirizzo nella nuova finestra. Nel terminale padre esegui il contratto sul campione fresco.

```powershell
node prove/contratto.mjs http://127.0.0.1:5190 --campione
```

Il test modifica e ripristina i dati iniziali al termine. Controlla autenticazione, filtri, modifica, cancellazione e rollback. Due prelievi concorrenti da tre quaderni producono un successo e un conflitto. Resta un solo quaderno e il valore del magazzino scende a 4,90 euro prima del ripristino. Dopo un’interruzione riparti con una copia nuova. Chiudi entrambe le finestre alla fine per scartare le chiavi.

## Limiti

I dati sono sintetici. La vista accetta al massimo 5.000 righe e il lettore delle API esterne limita il corpo a un MiB. Il server SQLite sincrono è pensato per il piccolo campione. Le interfacce mostrano e filtrano i dati. Le scritture si studiano nel servizio e nelle prove HTTP. Per un ambiente pubblico occorrono una configurazione di autenticazione e trasporto adatta e una verifica separata della distribuzione.

## Approfondimenti

- [Componenti server e client](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Azioni server](https://nextjs.org/docs/app/api-reference/directives/use-server)
- [API SQLite di Node](https://nodejs.org/api/sqlite.html)
- [IPC in Electron](https://www.electronjs.org/docs/latest/tutorial/ipc)
- [Isolamento della finestra](https://www.electronjs.org/docs/latest/tutorial/security)
