---
argomento: barra-app
titolo: Barra delle applicazioni, Dock ed effetti sulle finestre
intro: Badge, avanzamento, icone sovrapposte e jump list; più trasparenza, materiali e finestre che lasciano passare i clic.
---

## Mostrare un numero sull’icona dell’app {#badge-conteggio}
sintassi: app.setBadgeCount(numero)
cosa: Scrive un contatore sull’icona (messaggi non letti, notifiche): `0` lo toglie. Funziona su macOS e su Linux con Unity.
cerca: setBadgeCount badge numero icona dock notifiche non lette contatore messaggi pallino
concetto: web.badge-app
livello: base
vedi: electron.overlay-icon, tauri.finestra-badge-ts

Su Windows `setBadgeCount` non ha effetto: la via è `setOverlayIcon` sulla finestra.

```js
// main.js
const { app } = require('electron')

app.whenReady().then(() => {
  const ok = app.setBadgeCount(3)
  console.log('Badge impostato:', ok, '- valore:', app.getBadgeCount())
  setTimeout(() => app.setBadgeCount(0), 5000)
})
```

## Mostrare l’avanzamento sull’icona {#progress-bar}
sintassi: finestra.setProgressBar(valore)
cosa: Disegna una barra di avanzamento sull’icona della finestra nella barra delle applicazioni (Windows), nel Dock (macOS) o in Unity (Linux).
cerca: setProgressBar progresso barra avanzamento taskbar icona download copia operazione lunga percentuale
concetto: gui.progresso
livello: base
vedi: electron.progress-modalita, tauri.finestra-progresso-ts

Il valore va da `0` a `1`. Un valore negativo, come `-1`, toglie la barra.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  let passo = 0
  const timer = setInterval(() => {
    passo += 0.1
    finestra.setProgressBar(Math.min(passo, 1))
    if (passo >= 1) {
      clearInterval(timer)
      finestra.setProgressBar(-1)
    }
  }, 500)
})
```

## Cambiare lo stato della barra di avanzamento {#progress-modalita}
sintassi: finestra.setProgressBar(valore, { mode })
cosa: Su Windows la barra ha altri stati: `indeterminate` (attesa senza fine), `paused` (gialla), `error` (rossa).
cerca: setProgressBar mode indeterminate paused error normal none barra rossa gialla attesa windows
livello: medio
vedi: electron.progress-bar

Su macOS e Linux il parametro `mode` viene ignorato: c’è solo la barra normale.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.setProgressBar(2, { mode: 'indeterminate' })
  setTimeout(() => finestra.setProgressBar(0.6, { mode: 'error' }), 3000)
  setTimeout(() => finestra.setProgressBar(-1, { mode: 'none' }), 6000)
})
```

## Mettere una piccola icona sopra quella dell’app {#overlay-icon}
sintassi: finestra.setOverlayIcon(immagine, descrizione)
cosa: Su Windows aggiunge un’icona piccola (pallino rosso, spunta) sull’angolo dell’icona nella barra delle applicazioni.
cerca: setOverlayIcon overlay icona taskbar windows stato pallino sovrapposta nativeImage badge non letti
livello: base
vedi: electron.badge-conteggio

La descrizione serve ai lettori di schermo. Con `null` l’icona sovrapposta sparisce.

```js
// main.js
const { app, BrowserWindow, nativeImage } = require('electron')
const path = require('node:path')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  const rosso = nativeImage.createFromPath(path.join(__dirname, 'pallino-rosso.png'))
  finestra.setOverlayIcon(rosso, '3 messaggi non letti')
  setTimeout(() => finestra.setOverlayIcon(null, ''), 5000)
})
```

## Far lampeggiare l’icona per avvisare l’utente {#flash-frame}
sintassi: finestra.flashFrame(true)
cosa: Fa lampeggiare l’icona nella barra delle applicazioni (Windows, Linux) o rimbalzare (macOS) per avvisare l’utente.
cerca: flashFrame lampeggiare icona attenzione taskbar avviso finestra in background notifica messaggio nuovo
livello: base
vedi: electron.notifica-mostra

Il lampeggio si ferma da solo quando la finestra prende il focus. Per fermarlo a mano chiama `flashFrame(false)`.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  setTimeout(() => {
    if (!finestra.isFocused()) finestra.flashFrame(true)
  }, 3000)
  finestra.on('focus', () => finestra.flashFrame(false))
})
```

## Aggiungere voci alla jump list di Windows {#jump-list}
sintassi: app.setJumpList(categorie)
cosa: Compone il menu che appare con il clic destro sull’icona dell’app nella barra delle applicazioni di Windows: attività rapide e file recenti.
cerca: setJumpList jump list windows taskbar tasks attività rapide menu clic destro recenti
livello: medio

Le voci `task` lanciano l’app con degli argomenti: leggili in `process.argv` o in `second-instance`. Il risultato è `'ok'` se la lista è stata accettata.

```js
// main.js
const { app } = require('electron')

app.whenReady().then(() => {
  const risultato = app.setJumpList([
    {
      type: 'tasks',
      items: [
        { type: 'task', title: 'Nuovo contatto', program: process.execPath, args: '--nuovo', description: 'Aggiunge un contatto' },
      ],
    },
  ])
  console.log(risultato)
})
```

## Aggiungere pulsanti sulla miniatura della finestra {#thumbar}
sintassi: finestra.setThumbarButtons([{ tooltip, icon, click }])
cosa: Su Windows mette fino a sette pulsanti sotto l’anteprima della finestra nella barra delle applicazioni, come i controlli di un lettore musicale.
cerca: setThumbarButtons miniatura anteprima pulsanti taskbar windows controlli lettore play pausa thumbnail toolbar
livello: medio
vedi: electron.jump-list

Le icone sono `NativeImage` di 16 pixel circa. Richiama `setThumbarButtons` per cambiare un pulsante, per esempio da Play a Pausa.

```js
// main.js
const { app, BrowserWindow, nativeImage } = require('electron')
const path = require('node:path')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.setThumbarButtons([
    { tooltip: 'Precedente', icon: nativeImage.createFromPath(path.join(__dirname, 'prec.png')), click: () => console.log('prec') },
    { tooltip: 'Successivo', icon: nativeImage.createFromPath(path.join(__dirname, 'succ.png')), click: () => console.log('succ') },
  ])
})
```

## Aggiungere un menu all’icona nel Dock {#dock-menu}
sintassi: app.dock.setMenu(menu)
cosa: Su macOS aggiunge voci al menu che compare tenendo premuto o con il clic destro sull’icona nel Dock; `bounce` la fa rimbalzare.
cerca: dock setMenu bounce macos menu icona voce rapida setIcon app.dock darwin
livello: base
vedi: electron.menu-crea

`app.dock` esiste solo su macOS: controlla `process.platform === 'darwin'` prima di usarlo.

```js
// main.js
const { app, Menu } = require('electron')

app.whenReady().then(() => {
  if (process.platform !== 'darwin') return
  const menu = Menu.buildFromTemplate([
    { label: 'Nuovo contatto', click: () => console.log('nuovo') },
  ])
  app.dock?.setMenu(menu)
  app.dock?.bounce('informational')
})
```

## Dare alla finestra uno sfondo traslucido {#finestra-vibrancy}
sintassi: { vibrancy: 'under-window', backgroundMaterial: 'mica' }
cosa: `vibrancy` (macOS) e `backgroundMaterial` (Windows 11) rendono lo sfondo della finestra traslucido, come le app del sistema.
cerca: vibrancy backgroundMaterial mica acrylic traslucido sfocatura effetto vetro macos windows trasparenza
livello: medio
vedi: electron.finestra-trasparente

Lo sfondo della pagina deve essere trasparente (`background: transparent` in CSS), altrimenti l’effetto non si vede.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({
    width: 800,
    height: 600,
    backgroundColor: '#00000000',
    vibrancy: 'under-window',
    backgroundMaterial: 'mica',
  })
  finestra.loadFile('index.html')
})
```

## Creare una finestra trasparente {#finestra-trasparente}
sintassi: new BrowserWindow({ transparent: true, frame: false })
cosa: Una finestra senza sfondo né cornice: si vede solo ciò che la pagina disegna, per widget, overlay e forme non rettangolari.
cerca: transparent trasparente senza sfondo widget overlay forma frame false sagoma non rettangolare
livello: medio
vedi: electron.finestra-frameless, electron.click-through

Serve `frame: false`: una finestra trasparente con cornice non funziona. Le finestre trasparenti non si ridimensionano e su Linux possono richiedere un compositore.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({
    width: 300,
    height: 300,
    transparent: true,
    frame: false,
    hasShadow: false,
  })
  finestra.loadFile('widget.html')
})
```

## Lasciare passare i clic attraverso la finestra {#click-through}
sintassi: finestra.setIgnoreMouseEvents(true, { forward: true })
cosa: La finestra ignora il mouse: i clic arrivano alle app sotto. Con `forward` la pagina continua a ricevere i movimenti.
cerca: setIgnoreMouseEvents click through passthrough overlay trasparente clic attraverso mouse ignora forward widget
livello: medio
vedi: electron.finestra-trasparente

Tipico dei widget: la finestra ignora il mouse e lo riprende solo quando il puntatore passa sopra un elemento (con `mouseenter` e un messaggio IPC).

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 400, height: 300, transparent: true, frame: false })
  finestra.setIgnoreMouseEvents(true, { forward: true })
  finestra.setAlwaysOnTop(true, 'screen-saver')
  finestra.loadFile('overlay.html')
})
```
