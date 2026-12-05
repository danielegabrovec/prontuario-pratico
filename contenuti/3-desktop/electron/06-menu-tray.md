---
argomento: menu-tray
titolo: Menu e icona nella barra delle notifiche
intro: Menu dell’app, menu contestuali e Tray con tooltip e menu.
---

## Creare il menu dell’app {#menu-crea}
sintassi: Menu.setApplicationMenu(Menu.buildFromTemplate(modello))
cosa: Costruisce un menu da un elenco di oggetti e lo imposta come menu dell’applicazione.
cerca: Menu buildFromTemplate setApplicationMenu barra menu template file modifica voci
concetto: web.menu
livello: base
vedi: electron.menu-ruoli, electron.menu-accelerator, tauri.menu-crea

Su Windows e Linux il menu compare in cima alle finestre, su macOS nella barra di sistema.

```js
// main.js
const { app, Menu } = require('electron')

app.whenReady().then(() => {
  const modello = [
    {
      label: 'File',
      submenu: [{ label: 'Nuovo contatto', click: () => console.log('Nuovo') }],
    },
  ]
  Menu.setApplicationMenu(Menu.buildFromTemplate(modello))
})
```

## Usare i ruoli predefiniti {#menu-ruoli}
sintassi: { role: 'copy' }
cosa: Un ruolo dà a una voce l’etichetta, la scorciatoia e il comportamento standard del sistema: non devi scrivere `click`.
cerca: role copy paste cut quit reload toggleDevTools undo redo selectAll ruolo standard
livello: base
vedi: electron.menu-crea

Con i ruoli copia, incolla e annulla funzionano sui campi di testo senza una riga di codice.

```js
// main.js
const { app, Menu } = require('electron')

app.whenReady().then(() => {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'Modifica', submenu: [{ role: 'undo' }, { role: 'redo' }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }] },
    { label: 'Vista', submenu: [{ role: 'reload' }, { role: 'toggleDevTools' }, { role: 'togglefullscreen' }] },
  ]))
})
```

## Aggiungere una scorciatoia a una voce {#menu-accelerator}
sintassi: { label, accelerator: 'CmdOrCtrl+N', click }
cosa: L’`accelerator` collega una combinazione di tasti alla voce di menu; `CmdOrCtrl` vale Cmd su macOS e Ctrl altrove.
cerca: accelerator scorciatoia tasti CmdOrCtrl shortcut combinazione Shift Alt voce menu
livello: base
vedi: electron.menu-crea, electron.accelerator

Funziona solo mentre l’app ha il focus; per scorciatoie sempre attive serve `globalShortcut`.

```js
// main.js
const { app, Menu } = require('electron')

app.whenReady().then(() => {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    {
      label: 'File',
      submenu: [
        { label: 'Nuovo contatto', accelerator: 'CmdOrCtrl+N', click: () => console.log('Nuovo') },
        { label: 'Salva', accelerator: 'CmdOrCtrl+S', click: () => console.log('Salva') },
      ],
    },
  ]))
})
```

## Creare sottomenu, separatori e voci spuntabili {#menu-sottomenu}
sintassi: { type: 'checkbox' | 'radio' | 'separator', submenu }
cosa: `submenu` apre un menu annidato, `separator` traccia una linea, `checkbox` e `radio` mostrano una spunta.
cerca: submenu separator checkbox radio checked spunta annidato opzione toggle voce menu
livello: base

`checked` dà lo stato iniziale; dentro `click` il primo argomento è la voce, da cui leggi `checked` aggiornato.

```js
// main.js
const { Menu } = require('electron')

const menu = Menu.buildFromTemplate([
  {
    label: 'Vista',
    submenu: [
      { label: 'Barra laterale', type: 'checkbox', checked: true, click: (voce) => console.log(voce.checked) },
      { type: 'separator' },
      { label: 'Tema chiaro', type: 'radio', checked: true },
      { label: 'Tema scuro', type: 'radio' },
    ],
  },
])
console.log(menu.items.length)
```

## Aggiungere il menu di app su macOS {#menu-macos}
sintassi: process.platform === 'darwin'
cosa: Su macOS il primo menu porta il nome dell’app (Informazioni, Preferenze, Esci): il ruolo `appMenu` lo crea già pronto.
cerca: macOS darwin appMenu fileMenu editMenu viewMenu windowMenu menu standard piattaforma
livello: medio
vedi: electron.menu-ruoli

Il ruolo `appMenu` è un modello completo: aggiungi `editMenu`, `viewMenu` e `windowMenu` per avere i menu standard.

```js
// main.js
const { app, Menu } = require('electron')

app.whenReady().then(() => {
  /** @type {Electron.MenuItemConstructorOptions[]} */
  const modello = [
    { role: 'fileMenu' },
    { role: 'editMenu' },
    { role: 'viewMenu' },
    { role: 'windowMenu' },
  ]
  if (process.platform === 'darwin') modello.unshift({ role: 'appMenu' })
  Menu.setApplicationMenu(Menu.buildFromTemplate(modello))
})
```

## Abilitare, nascondere e cambiare le voci {#menu-abilita}
sintassi: menu.getMenuItemById(id)
cosa: Dai un `id` alla voce, poi la ritrovi con `getMenuItemById` per cambiarne `enabled`, `visible` o `checked`.
cerca: getMenuItemById enabled disabled visible grigio disabilitare voce menu aggiornare id
livello: medio
vedi: electron.menu-crea

Le proprietà `enabled`, `visible`, `checked` e `label` si possono riassegnare dopo la creazione, senza ricostruire il menu. Per cambiare la struttura (aggiungere voci) si crea un menu nuovo.

```js
// main.js
const { app, Menu } = require('electron')

app.whenReady().then(() => {
  const menu = Menu.buildFromTemplate([
    { label: 'File', submenu: [{ id: 'salva', label: 'Salva', enabled: false }] },
  ])
  Menu.setApplicationMenu(menu)
  const salva = menu.getMenuItemById('salva')
  if (salva) salva.enabled = true
})
```

## Togliere il menu da una finestra {#menu-rimuovi}
sintassi: finestra.removeMenu()
cosa: Elimina il menu di una finestra su Windows e Linux; con `Menu.setApplicationMenu(null)` lo togli a tutta l’app.
cerca: removeMenu setApplicationMenu null autoHideMenuBar nascondere barra menu senza menu
livello: base

Con `autoHideMenuBar: true` il menu resta ma compare solo premendo Alt. Su macOS il menu è sempre quello dell’app.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.removeMenu()
  finestra.loadFile('index.html')
})
```

## Aprire un menu contestuale con il tasto destro {#menu-contestuale}
sintassi: menu.popup({ window })
cosa: Mostra un menu sotto il cursore; la pagina lo chiede con un messaggio IPC quando l’utente preme il tasto destro.
cerca: contextmenu popup tasto destro menu contestuale click destro Menu.popup ipc
concetto: gui.menu-contestuale
livello: medio
vedi: electron.menu-modifica-testo, electron.ipc-send

La pagina ascolta l’evento `contextmenu` e manda il messaggio tramite il preload.

```js
// main.js
const { app, BrowserWindow, Menu, ipcMain } = require('electron')

app.whenReady().then(() => {
  ipcMain.on('menu:contestuale', (evento) => {
    const menu = Menu.buildFromTemplate([
      { label: 'Modifica contatto', click: () => console.log('Modifica') },
      { label: 'Elimina', click: () => console.log('Elimina') },
    ])
    menu.popup({ window: BrowserWindow.fromWebContents(evento.sender) })
  })
})
```

## Mettere copia e incolla nel menu del tasto destro {#menu-modifica-testo}
sintassi: finestra.webContents.on('context-menu', funzione)
cosa: Electron non mostra un menu contestuale da solo: lo costruisci all’evento `context-menu`, anche con i ruoli di copia e incolla.
cerca: context-menu copia incolla taglia isEditable params tasto destro campo testo selectionText
livello: medio
vedi: electron.menu-contestuale

I parametri dicono se il clic è su un campo modificabile (`isEditable`) e se c’è testo selezionato.

```js
// main.js
const { app, BrowserWindow, Menu } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.webContents.on('context-menu', (evento, parametri) => {
    const menu = parametri.isEditable
      ? Menu.buildFromTemplate([{ role: 'cut' }, { role: 'copy' }, { role: 'paste' }])
      : Menu.buildFromTemplate([{ role: 'copy' }])
    menu.popup()
  })
  finestra.loadFile('index.html')
})
```

## Mettere un’icona nella barra delle notifiche {#tray-crea}
sintassi: new Tray(immagine)
cosa: Crea un’icona nell’area di notifica (Windows, Linux) o nella barra dei menu (macOS), con un suggerimento al passaggio del mouse.
cerca: Tray icona system tray area notifiche barra menu setToolTip nativeImage icona sistema
concetto: web.icona-tray
livello: medio
vedi: electron.tray-menu, tauri.tray-crea

Tieni la `Tray` in una variabile a livello di modulo: se la perdi, il garbage collector la fa sparire.

```js
// main.js
const { app, Tray, nativeImage } = require('electron')
const path = require('node:path')

let tray = null

app.whenReady().then(() => {
  const icona = nativeImage.createFromPath(path.join(__dirname, 'icona.png'))
  tray = new Tray(icona)
  tray.setToolTip('Rubrica')
})
```

## Dare un menu all’icona della Tray {#tray-menu}
sintassi: tray.setContextMenu(menu)
cosa: Collega un menu all’icona: compare con il clic destro su Windows, con il clic su macOS e su Linux.
cerca: Tray setContextMenu menu icona tray voci esci apri mostra clic destro notifiche
livello: medio
vedi: electron.tray-crea, electron.tray-nascondi

Metti sempre una voce «Esci»: l’app senza finestre non ha altro modo evidente per chiudersi.

```js
// main.js
const { app, Tray, Menu, nativeImage } = require('electron')
const path = require('node:path')

let tray = null

app.whenReady().then(() => {
  tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'icona.png')))
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Apri rubrica', click: () => console.log('Apri') },
    { type: 'separator' },
    { label: 'Esci', role: 'quit' },
  ]))
})
```

## Mostrare o nascondere la finestra dall’icona {#tray-click}
sintassi: tray.on('click', funzione)
cosa: Il clic sull’icona alterna la visibilità della finestra, come fanno i programmi che vivono nella barra.
cerca: tray click toggle mostra nascondi finestra isVisible show hide icona evento
livello: medio
vedi: electron.tray-nascondi

Se hai impostato un menu con `setContextMenu`, su alcune piattaforme il clic apre il menu e l’evento non arriva.

```js
// main.js
const { app, BrowserWindow, Tray, nativeImage } = require('electron')
const path = require('node:path')

let tray = null

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 400, height: 500 })
  tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'icona.png')))
  tray.on('click', () => {
    if (finestra.isVisible()) finestra.hide()
    else finestra.show()
  })
})
```

## Restare in background alla chiusura {#tray-nascondi}
sintassi: finestra.on('close', evento => evento.preventDefault())
cosa: Alla chiusura la finestra si nasconde invece di sparire e l’app resta viva con l’icona nella Tray, finché scegli «Esci».
cerca: nascondere chiudere background tray minimizza nella tray hide preventDefault isQuitting residente
concetto: web.chiusura-finestra
livello: avanzato
vedi: electron.tray-menu, electron.finestra-chiudi

Serve una variabile che dica se si sta uscendo davvero, altrimenti `app.quit()` resta bloccato dal `preventDefault`.

```js
// main.js
const { app, BrowserWindow } = require('electron')

let inUscita = false
app.on('before-quit', () => { inUscita = true })

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.on('close', (evento) => {
    if (!inUscita) {
      evento.preventDefault()
      finestra.hide()
    }
  })
})
```

## Ridimensionare l’icona per la Tray {#tray-icona}
sintassi: nativeImage.createFromPath(percorso).resize({ width, height })
cosa: Carica un’immagine come `nativeImage` e la porta a 16 pixel, dimensione tipica delle icone nelle barre di sistema.
cerca: nativeImage resize 16x16 icona tray template macOS dimensione retina png ridimensionare
livello: avanzato
vedi: electron.tray-crea

Su macOS un file chiamato `iconaTemplate.png` viene trattato come immagine «template» e si adatta al tema chiaro e scuro.

```js
// main.js
const { app, Tray, nativeImage } = require('electron')
const path = require('node:path')

let tray = null

app.whenReady().then(() => {
  const originale = nativeImage.createFromPath(path.join(__dirname, 'icona.png'))
  tray = new Tray(originale.resize({ width: 16, height: 16 }))
  console.log(originale.getSize())
})
```

## Mostrare la finestra Informazioni sull’app {#about-panel}
sintassi: app.setAboutPanelOptions(opzioni) · app.showAboutPanel()
cosa: `setAboutPanelOptions` imposta nome, versione, copyright e sito; la voce di menu con il ruolo `about` (o `showAboutPanel()`) apre la finestra «Informazioni su».
cerca: about informazioni su versione copyright credits showAboutPanel setAboutPanelOptions finestra info app
concetto: web.finestra-informazioni
livello: medio
vedi: electron.menu-ruoli, electron.versioni, tauri.menu-informazioni

Su macOS il pannello viene dal sistema e usa anche l’`Info.plist`; su Linux compare solo ciò che imposti tu, senza valori predefiniti.

```js
// main.js
const { app, Menu } = require('electron')

app.whenReady().then(() => {
  app.setAboutPanelOptions({
    applicationName: 'Rubrica',
    applicationVersion: app.getVersion(),
    copyright: '© 2026 Studio Esempio',
    authors: ['Studio Esempio'],
    website: 'https://example.com',
  })
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'Aiuto', submenu: [{ role: 'about', label: 'Informazioni su Rubrica' }] },
  ]))
})
```
