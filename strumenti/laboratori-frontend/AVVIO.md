# Preparazione delle viste

Apri PowerShell in una cartella scrivibile e breve. I due ZIP devono produrre una struttura come questa.

```text
C:\Lab\
  laboratori-backend\
    avvia.mjs
    strumenti.mjs
    python\
    web\
  laboratori-frontend\
    avvia.mjs
    prepara.mjs
    comune\
    angular\
    vue\
    svelte\
    lts\
```

Il lettore e l’indice delle schede sono offline. Per il primo ripristino delle dipendenze occorrono Internet o cache complete. Riferimento collaudato Windows x64, Node 24.22 e Python 3.13 con SQLite e FTS5. Usa dati sintetici e lascia i servizi su 127.0.0.1. La chiave di servizio non sostituisce un sistema di autenticazione con utenti e ruoli.

## Primo avvio con Django e Vue

Parti dalla cartella che contiene le due cartelle sorelle. Controlla che python e node corrispondano alle installazioni previste. Se hai già configurato il laboratorio Backend puoi saltare la creazione del relativo ambiente.

```powershell
Set-Location laboratori-backend
python -m venv .venv-stabile
.\.venv-stabile\Scripts\python.exe -m pip install -r python/stabile.txt
node prove.mjs django
Set-Location ../laboratori-frontend
npm ci --ignore-scripts
node prepara.mjs vue
npm test
node avvia.mjs vue django
```

Attendi 43 richieste riuscite dal primo test e sette prove TypeScript dal secondo. L’ultimo comando mostra il percorso dell’archivio e un indirizzo HTTP. Aprilo nel browser e segui LEGGIMI.md. Per terminare premi Ctrl+C. Non aprire direttamente dist/vue/index.html perché il client usa il server locale.

## Tutte le viste

Dalla cartella laboratori-frontend, dopo npm ci, prepara anche il compilatore LTS e costruisci le quattro varianti.

```powershell
npm --prefix lts ci --ignore-scripts
npm run build
node avvia.mjs vue django
```

Per proseguire ferma la prima applicazione con Ctrl+C. Usa `node avvia.mjs angular django`, `node avvia.mjs lts django` o `node avvia.mjs svelte django`. Il primo argomento seleziona la vista, il secondo il backend. Le combinazioni ammesse sono le seguenti.

| Posizione | Valori |
|---|---|
| Vista | vue, angular, lts, svelte |
| Backend | django, lts, flask, spring, laravel |

Ad esempio `node avvia.mjs lts lts` abbina Angular 21 a Django 5.2. Prima di scegliere i backend aggiuntivi segui i relativi paragrafi di laboratori-backend/AVVIO.md. Java, Maven, PHP e Composer servono solo per le loro varianti. Angular 22 usa TypeScript 6.0 e Angular 21 usa TypeScript 5.9. Le installazioni separate evitano di sostituire i compilatori fra una prova e l’altra. Il file prepara.mjs effettua la compilazione dei template prima del caricamento della pagina.

## Riaprire un archivio

Senza configurazione ogni avvio crea un nuovo file nella cartella temporanea. Per confrontare le viste sullo stesso archivio crea una cartella nuova all’inizio della sessione.

```powershell
$env:SCORTEDB_DIR=(New-Item -ItemType Directory -Path (Join-Path $env:TEMP ([guid]::NewGuid().ToString()))).FullName
node avvia.mjs vue django
```

Modifica il Quaderno e ferma l’applicazione. Nella stessa console esegui `node avvia.mjs svelte flask`. Lo stesso file viene aperto tramite un altro servizio. Per ripartire con un nuovo campione usa una nuova console.

## Diagnosi

- Un percorso mancante per ponte.mjs richiede la compilazione della vista. Controlla la posizione delle due cartelle e l’uscita di prepara.mjs.
- Se ngc risulta assente nella variante lts, ripeti il ripristino nella sottocartella lts.
- Se il servizio non parte, esegui prima la prova del backend nella sua cartella. Per Django e Flask verifica i nomi degli ambienti virtuali.
- I messaggi 409 e 412 indicano rispettivamente un codice già presente e una riga cambiata dopo la lettura. Non ripetere alla cieca una scrittura dopo un errore di comunicazione.

Le prove automatiche del browser nel repository completo usano Playwright. I 20 abbinamenti sono verificati per apertura e ricerca. La sequenza completa di creazione, modifica, cancellazione e conflitto è eseguita su quattro abbinamenti rappresentativi.
