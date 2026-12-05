---
argomento: diagnostica
titolo: Errori, log, debug e test
intro: Intercettare gli errori, scrivere i log, aprire i DevTools, raccogliere i crash e provare l’app con Playwright.
---

## Intercettare gli errori non gestiti {#errori-non-gestiti}
sintassi: process.on('uncaughtException' | 'unhandledRejection', funzione)
cosa: Nel processo principale gli errori non catturati e le Promise rifiutate non gestite si registrano qui, prima che l’app si comporti in modo strano.
cerca: uncaughtException unhandledRejection errore non gestito crash main showErrorBox log eccezione promise rifiutata
concetto: debug.errori-non-gestiti
livello: base
vedi: electron.log-file

Con un ascoltatore di `uncaughtException` Electron non mostra più il suo dialogo: sei tu a decidere se avvisare l’utente e se uscire.

```js
// main.js
const { app, dialog } = require('electron')

process.on('uncaughtException', (errore) => {
  console.error('Errore non gestito:', errore)
  dialog.showErrorBox('Errore imprevisto', errore.message)
})

process.on('unhandledRejection', (motivo) => {
  console.error('Promise rifiutata:', motivo)
})

app.whenReady().then(() => {
  console.log('Pronto')
})
```

## Scrivere un file di log {#log-file}
sintassi: fs.appendFileSync(path.join(app.getPath('logs'), nome), riga)
cosa: `app.getPath('logs')` è la cartella dei log dell’app, diversa su ogni sistema: aggiungi una riga con data e livello a ogni evento utile.
cerca: log file app.getPath logs appendFile registro eventi diagnostica electron-log scrivere log livelli
concetto: debug.log-file
livello: base
vedi: electron.errori-non-gestiti

Per log con rotazione e livelli pronti usa il pacchetto `electron-log`; per un diario semplice questa funzione è sufficiente.

```js
// main.js
const { app } = require('electron')
const fs = require('node:fs')
const path = require('node:path')

function log(livello, messaggio) {
  const file = path.join(app.getPath('logs'), 'rubrica.log')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.appendFileSync(file, `${new Date().toISOString()} [${livello}] ${messaggio}\n`)
}

app.whenReady().then(() => log('info', 'App avviata'))
```

## Aprire i DevTools in una finestra a parte {#devtools-modalita}
sintassi: webContents.openDevTools({ mode: 'detach' })
cosa: Con `mode` scegli dove compaiono i DevTools: `right`, `bottom`, `left`, `undocked` o `detach` (finestra separata); `activate: false` non ruba il focus.
cerca: openDevTools mode detach undocked right bottom toggleDevTools isDevToolsOpened ispezione finestra separata
livello: base
vedi: electron.devtools

`toggleDevTools()` li apre e chiude; `isDevToolsOpened()` dice lo stato. In produzione puoi spegnerli del tutto.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 900, height: 600 })
  finestra.loadFile('index.html')
  if (!app.isPackaged) {
    finestra.webContents.openDevTools({ mode: 'detach', activate: false })
  }
  finestra.webContents.on('devtools-opened', () => console.log('DevTools aperti'))
})
```

## Raccogliere i crash dell’app {#crash-reporter}
sintassi: crashReporter.start({ uploadToServer: false })
cosa: Salva sul disco un file con lo stato del programma quando un processo va in crash; senza server (`uploadToServer: false`) restano solo in locale.
cerca: crashReporter start minidump crash dump uploadToServer submitURL crashDumps segnalazione arresto anomalo sentry
livello: medio
vedi: electron.render-process-gone

Va avviato il prima possibile, prima di `ready`. I file si trovano in `app.getPath('crashDumps')`; servizi come Sentry li caricano da soli.

```js
// main.js
const { app, crashReporter } = require('electron')

crashReporter.start({
  productName: 'Rubrica',
  uploadToServer: false,
})

app.whenReady().then(() => {
  console.log('Crash salvati in', app.getPath('crashDumps'))
  console.log(crashReporter.getLastCrashReport())
})
```

## Reagire a una finestra che non risponde {#finestra-unresponsive}
sintassi: finestra.on('unresponsive' | 'responsive', funzione)
cosa: Parte quando la pagina smette di rispondere (ciclo infinito, calcolo lungo); `responsive` quando si riprende. Puoi chiedere se attendere o ricaricare.
cerca: unresponsive responsive finestra bloccata non risponde freeze hang loop infinito ricaricare reload
livello: medio
vedi: electron.render-process-gone

Dopo un blocco lungo il sistema stesso propone di chiudere l’app: intercettare l’evento permette di salvare prima il lavoro.

```js
// main.js
const { app, BrowserWindow, dialog } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.on('unresponsive', async () => {
    const { response } = await dialog.showMessageBox(finestra, { message: 'La pagina non risponde', buttons: ['Attendi', 'Ricarica'] })
    if (response === 1) {
      finestra.webContents.forcefullyCrashRenderer()
      finestra.webContents.reload()
    }
  })
  finestra.on('responsive', () => console.log('Di nuovo attiva'))
  finestra.loadFile('index.html')
})
```

## Debuggare il processo principale con VS Code {#debug-vscode}
sintassi: .vscode/launch.json con type "node"
cosa: Una configurazione di avvio fa partire Electron sotto il debugger di VS Code: breakpoint, variabili e passo-passo nel processo principale.
cerca: launch.json vscode debug breakpoint main process runtimeExecutable electron.cmd inspect debugger configurazione
livello: medio
prova: sintassi
vedi: electron.devtools-modalita

Per il renderer usa i DevTools di Chromium. Per il main si può anche avviare `electron --inspect=5858 .` e collegarsi con Chrome da `chrome://inspect`.

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Electron: processo principale",
      "type": "node",
      "request": "launch",
      "cwd": "${workspaceFolder}",
      "runtimeExecutable": "${workspaceFolder}/node_modules/.bin/electron",
      "windows": { "runtimeExecutable": "${workspaceFolder}/node_modules/.bin/electron.cmd" },
      "args": ["."]
    }
  ]
}
```

## Provare l’app con Playwright {#test-playwright}
sintassi: _electron.launch({ args: ['.'] })
cosa: Playwright avvia l’app vera e ti dà la finestra come una pagina: clicchi, scrivi e controlli i testi con gli stessi comandi dei test web.
cerca: playwright _electron launch firstWindow locator test end-to-end e2e automatizzare app click textContent
livello: medio
vedi: electron.test-playwright-main

`firstWindow()` aspetta la prima finestra. Chiudi sempre l’app alla fine, anche se il test fallisce, con `try`/`finally`.

```js
// prova-rubrica.js
const { _electron: electron } = require('playwright')

async function prova() {
  const app = await electron.launch({ args: ['.'] })
  try {
    const finestra = await app.firstWindow()
    console.log('Titolo:', await finestra.title())
    await finestra.getByRole('button', { name: 'Aggiungi' }).click()
    console.log('Contatti:', await finestra.locator('#elenco li').count())
  } finally {
    await app.close()
  }
}
prova()
```

## Eseguire codice nel main durante un test {#test-playwright-main}
sintassi: app.evaluate(({ app, BrowserWindow }) => …)
cosa: `evaluate` esegue una funzione nel processo principale con i moduli di Electron: leggi lo stato dell’app o chiama le sue API senza passare dalla pagina.
cerca: playwright electronApp evaluate main process BrowserWindow getAllWindows app.getVersion test stato screenshot
livello: medio
vedi: electron.test-playwright

La funzione viene serializzata: non può usare variabili esterne. Per passare dati usa il secondo argomento di `evaluate`.

```js
// prova-rubrica.js
const { _electron: electron } = require('playwright')

async function prova() {
  const app = await electron.launch({ args: ['.'] })
  const versione = await app.evaluate(({ app }) => app.getVersion())
  const finestre = await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().length)
  console.log(versione, finestre)
  const finestra = await app.firstWindow()
  await finestra.screenshot({ path: 'schermata.png' })
  await app.close()
}

prova()
```
