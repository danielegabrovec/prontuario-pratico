---
argomento: sistema
titolo: Schermi, energia, tema e informazioni di sistema
intro: Leggere gli schermi collegati, evitare la sospensione, seguire tema e lingua e conoscere il computer su cui gira l’app.
---

## Elencare gli schermi collegati {#screen-elenco}
sintassi: screen.getAllDisplays()
cosa: Restituisce un oggetto `Display` per ogni schermo, con identificativo, dimensioni, posizione e fattore di scala.
cerca: screen getAllDisplays display monitor schermi multipli bounds size scaleFactor risoluzione secondo monitor
livello: base
vedi: electron.screen-principale

Il modulo `screen` si usa solo dopo `whenReady`. `bounds` è la posizione nello spazio comune a tutti gli schermi, quindi un secondo monitor può avere `x` diverso da zero.

```js
// main.js
const { app, screen } = require('electron')

app.whenReady().then(() => {
  for (const schermo of screen.getAllDisplays()) {
    const { x, y, width, height } = schermo.bounds
    console.log(schermo.id, `${width}x${height} in (${x}, ${y})`, 'scala', schermo.scaleFactor)
  }
})
```

## Conoscere l’area utile dello schermo {#screen-principale}
sintassi: screen.getPrimaryDisplay().workArea
cosa: `workArea` è lo schermo senza barra delle applicazioni e Dock: serve per dimensionare o posizionare una finestra senza coprirli.
cerca: getPrimaryDisplay workArea workAreaSize schermo principale area utile taskbar dock dimensioni massime finestra
livello: base
vedi: electron.screen-elenco, electron.finestra-posizione

`bounds` include le barre di sistema, `workArea` no. Per una finestra che riempie lo schermo senza coprire nulla usa `workArea`.

```js
// main.js
const { app, screen, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const { x, y, width, height } = screen.getPrimaryDisplay().workArea
  new BrowserWindow({ x, y, width, height })
  console.log('Area utile:', width, 'x', height)
})
```

## Aprire la finestra sullo schermo del mouse {#screen-cursore}
sintassi: screen.getDisplayNearestPoint(screen.getCursorScreenPoint())
cosa: Trova lo schermo in cui si trova il puntatore, per mostrare una finestra proprio lì: tipico di una ricerca rapida con scorciatoia globale.
cerca: getCursorScreenPoint getDisplayNearestPoint getDisplayMatching puntatore mouse schermo corrente centrare finestra monitor
livello: medio
vedi: electron.global-shortcut

La scorciatoia globale può scattare mentre l’utente lavora su un altro monitor: la finestra deve comparire dove sta guardando.

```js
// main.js
const { app, screen, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const punto = screen.getCursorScreenPoint()
  const { x, y, width, height } = screen.getDisplayNearestPoint(punto).workArea
  const finestra = new BrowserWindow({ width: 600, height: 80 })
  finestra.setPosition(x + Math.round((width - 600) / 2), y + Math.round(height / 4))
})
```

## Reagire ai cambi di schermo {#screen-eventi}
sintassi: screen.on('display-added' | 'display-removed' | 'display-metrics-changed', funzione)
cosa: Avvisa quando si collega o scollega un monitor o cambia la risoluzione: serve per riportare le finestre in una zona visibile.
cerca: display-added display-removed display-metrics-changed monitor collegato scollegato risoluzione cambio proiettore finestra fuori schermo
livello: medio
vedi: electron.screen-principale

Se un monitor sparisce, le finestre che erano lì possono restare fuori dallo schermo: riposizionale con `setBounds`.

```js
// main.js
const { app, screen } = require('electron')

app.whenReady().then(() => {
  screen.on('display-added', (evento, schermo) => console.log('Collegato', schermo.id))
  screen.on('display-removed', (evento, schermo) => console.log('Scollegato', schermo.id))
  screen.on('display-metrics-changed', (evento, schermo, cambiati) => {
    console.log('Cambiato', schermo.id, cambiati)
  })
})
```

## Impedire la sospensione del computer {#power-blocker}
sintassi: powerSaveBlocker.start('prevent-display-sleep')
cosa: Tiene sveglio lo schermo o l’app durante un’attività lunga (video, presentazione, sincronizzazione); `stop` toglie il blocco.
cerca: powerSaveBlocker start stop isStarted prevent-display-sleep prevent-app-suspension sospensione schermo spento sveglio
livello: base
vedi: electron.power-monitor

`prevent-app-suspension` lascia spento lo schermo ma impedisce di fermare l’app; `prevent-display-sleep` tiene acceso anche lo schermo. Ferma sempre il blocco quando finisci: consuma batteria.

```js
// main.js
const { app, powerSaveBlocker } = require('electron')

app.whenReady().then(() => {
  const id = powerSaveBlocker.start('prevent-display-sleep')
  console.log('Attivo:', powerSaveBlocker.isStarted(id))
  setTimeout(() => {
    powerSaveBlocker.stop(id)
    console.log('Attivo:', powerSaveBlocker.isStarted(id))
  }, 60_000)
})
```

## Sapere da quanto l’utente è inattivo {#power-idle}
sintassi: powerMonitor.getSystemIdleTime() / getSystemIdleState(soglia)
cosa: Dice da quanti secondi non si tocca mouse o tastiera; `getSystemIdleState` risponde `active`, `idle` o `locked`.
cerca: getSystemIdleTime getSystemIdleState inattività idle utente assente presenza stato lontano bloccato timeout
livello: medio
vedi: electron.power-monitor

Serve per mettere in pausa le sincronizzazioni o segnare l’utente come assente. La soglia di `getSystemIdleState` è in secondi.

```js
// main.js
const { app, powerMonitor } = require('electron')

app.whenReady().then(() => {
  setInterval(() => {
    const stato = powerMonitor.getSystemIdleState(300)
    console.log(stato, powerMonitor.getSystemIdleTime(), 's')
  }, 30_000)
})
```

## Forzare il tema chiaro o scuro {#theme-source}
sintassi: nativeTheme.themeSource = 'light' | 'dark' | 'system'
cosa: Cambia il tema dell’app (menu, dialoghi e `prefers-color-scheme` della pagina) senza toccare quello del sistema.
cerca: nativeTheme themeSource dark light system tema scuro chiaro prefers-color-scheme impostazione utente interruttore
concetto: web.tema-scuro
livello: base
vedi: electron.native-theme, electron.ricetta-tema

Dopo averlo impostato, `shouldUseDarkColors` riflette la scelta. Salvala nelle impostazioni per ripristinarla all’avvio.

```js
// main.js
const { app, nativeTheme } = require('electron')

app.whenReady().then(() => {
  nativeTheme.themeSource = 'dark'
  console.log(nativeTheme.shouldUseDarkColors) // true
  nativeTheme.themeSource = 'system'
})
```

## Leggere le informazioni di sistema {#info-sistema}
sintassi: process.getSystemVersion() / process.getSystemMemoryInfo() / process.platform
cosa: Sistema operativo, versione, architettura e memoria libera del computer: utile per diagnosi e per i messaggi di assistenza.
cerca: getSystemVersion getSystemMemoryInfo platform arch os versione sistema ram memoria diagnostica supporto cpu
livello: base
vedi: electron.versioni

La memoria è in kibibyte. Con `node:os` ottieni anche CPU e nome del computer.

```js
// main.js
const { app } = require('electron')
const os = require('node:os')

app.whenReady().then(() => {
  const memoria = process.getSystemMemoryInfo()
  console.log(process.platform, process.arch, process.getSystemVersion())
  console.log(`RAM libera: ${Math.round(memoria.free / 1024)} MB su ${Math.round(memoria.total / 1024)} MB`)
  console.log(os.cpus().length, 'CPU')
})
```

## Leggere la lingua del sistema {#lingua-sistema}
sintassi: app.getLocale() / app.getPreferredSystemLanguages()
cosa: `getLocale` dà la lingua dell’interfaccia (`it`, `en-US`); `getPreferredSystemLanguages` l’elenco in ordine di preferenza dell’utente.
cerca: getLocale getPreferredSystemLanguages getSystemLocale lingua sistema locale i18n traduzione it en lingua preferita
livello: base

Il valore di `getLocale` dipende da Chromium e va letto dopo `ready`. Usa questa lingua per scegliere le traduzioni predefinite.

```js
// main.js
const { app } = require('electron')

app.whenReady().then(() => {
  const lingua = app.getLocale().split('-')[0]
  const supportate = ['it', 'en', 'de']
  console.log('Lingua scelta:', supportate.includes(lingua) ? lingua : 'en')
  console.log(app.getPreferredSystemLanguages())
})
```

## Cambiare una cartella predefinita dell’app {#set-path}
sintassi: app.setPath('userData', percorso)
cosa: Sposta una delle cartelle di `app.getPath` (dati, cache, log…), per esempio per un’installazione portatile; va fatto prima di `ready`.
cerca: setPath userData sessionData logs portatile portable cartella dati spostare chiavetta percorso personalizzato
livello: avanzato
vedi: electron.get-path-userdata

Cambia `userData` prima di usare cookie, cache o `localStorage`: dopo `ready` i dati sono già nella vecchia cartella.

```js
// main.js
const { app } = require('electron')
const path = require('node:path')

if (process.env.RUBRICA_PORTATILE) {
  app.setPath('userData', path.join(path.dirname(process.execPath), 'dati'))
}

app.whenReady().then(() => {
  console.log('Dati in', app.getPath('userData'))
  console.log('Log in', app.getPath('logs'))
})
```

## Chiedere l’accesso a camera e microfono {#media-access}
sintassi: systemPreferences.askForMediaAccess('camera' | 'microphone')
cosa: Su macOS il sistema deve concedere l’accesso a camera e microfono; `getMediaAccessStatus` dice lo stato, `askForMediaAccess` fa comparire la richiesta.
cerca: askForMediaAccess getMediaAccessStatus camera microfono permesso macos privacy not-determined denied schermo
livello: avanzato
vedi: electron.permessi

Su Windows e Linux `askForMediaAccess` non è disponibile: la richiesta la fa la pagina con `getUserMedia`. Il permesso su macOS si può chiedere una volta sola: poi l’utente lo cambia nelle impostazioni.

```js
// main.js
const { app, systemPreferences } = require('electron')

app.whenReady().then(async () => {
  if (process.platform !== 'darwin') return
  const stato = systemPreferences.getMediaAccessStatus('camera')
  console.log('Camera:', stato)
  if (stato === 'not-determined') {
    console.log('Concessa:', await systemPreferences.askForMediaAccess('camera'))
  }
})
```

## Disattivare l’accelerazione hardware {#disabilita-gpu}
sintassi: app.disableHardwareAcceleration()
cosa: Spegne l’uso della scheda grafica per tutta l’app: rimedio tipico a finestre nere, sfarfallii o crash legati ai driver video.
cerca: disableHardwareAcceleration gpu scheda grafica finestra nera schermo nero sfarfallio crash driver disable-gpu
livello: avanzato
vedi: electron.riga-comando, electron.render-process-gone

Va chiamato prima di `ready` e rende più lenti video, animazioni e canvas: usalo solo se il problema sparisce davvero. Lo stesso effetto si ottiene con l’opzione di avvio `--disable-gpu`.

```js
// main.js
const { app } = require('electron')

if (process.env.RUBRICA_SENZA_GPU) {
  app.disableHardwareAcceleration()
}

app.whenReady().then(() => {
  console.log(app.getGPUFeatureStatus().gpu_compositing)
})
```
