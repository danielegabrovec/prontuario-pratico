---
argomento: viste
titolo: WebContentsView, BaseWindow e webview
intro: Mettere più pagine nella stessa finestra con le viste: barre laterali, schede, contenuti incorporati.
---

## Creare una finestra senza pagina con BaseWindow {#basewindow}
sintassi: new BaseWindow(opzioni)
cosa: `BaseWindow` è una finestra vuota, senza `webContents`: ci metti dentro tu le viste (`WebContentsView`).
cerca: BaseWindow finestra vuota contentView viste multiple layout senza webContents browser window differenza
livello: medio
vedi: electron.finestra-crea, electron.view-webcontentsview

`BrowserWindow` è una `BaseWindow` che ha già una pagina. Usa `BaseWindow` quando la finestra è solo un contenitore di più pagine.

```js
// main.js
const { app, BaseWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BaseWindow({ width: 1000, height: 700, title: 'Rubrica' })
  console.log(finestra.getContentBounds())
  console.log(finestra.contentView.children.length) // 0
})
```

## Mostrare una pagina in una vista {#view-webcontentsview}
sintassi: finestra.contentView.addChildView(new WebContentsView())
cosa: `WebContentsView` è un rettangolo con una pagina dentro, da aggiungere alla finestra con `addChildView`; sostituisce il vecchio `BrowserView`.
cerca: WebContentsView addChildView contentView BrowserView pagina incorporata vista loadFile loadURL
livello: base
vedi: electron.basewindow, electron.view-bounds

Una vista non ha posizione finché non chiami `setBounds`: senza, resta di dimensione zero e non si vede.

```js
// main.js
const { app, BaseWindow, WebContentsView } = require('electron')

app.whenReady().then(() => {
  const finestra = new BaseWindow({ width: 900, height: 600 })
  const vista = new WebContentsView()
  finestra.contentView.addChildView(vista)
  vista.setBounds({ x: 0, y: 0, width: 900, height: 600 })
  vista.webContents.loadFile('index.html')
})
```

## Adattare la vista alla finestra {#view-bounds}
sintassi: finestra.on('resize', () => vista.setBounds(…))
cosa: Le viste non si ridimensionano da sole: a ogni `resize` della finestra si ricalcolano i bordi con `getContentBounds`.
cerca: resize setBounds getContentBounds ridimensionare vista layout adattare finestra bounds rettangolo
livello: base
vedi: electron.view-affiancate

`getContentBounds()` dà l’area interna della finestra, senza la barra del titolo. Le coordinate delle viste partono dall’angolo di quell’area.

```js
// main.js
const { app, BaseWindow, WebContentsView } = require('electron')

app.whenReady().then(() => {
  const finestra = new BaseWindow({ width: 900, height: 600 })
  const vista = new WebContentsView()
  finestra.contentView.addChildView(vista)
  const adatta = () => {
    const { width, height } = finestra.getContentBounds()
    vista.setBounds({ x: 0, y: 0, width, height })
  }
  finestra.on('resize', adatta)
  adatta()
  vista.webContents.loadFile('index.html')
})
```

## Affiancare due viste {#view-affiancate}
sintassi: barra.setBounds({ … }); contenuto.setBounds({ … })
cosa: Una barra laterale di larghezza fissa e un’area che occupa il resto: due viste con bordi calcolati dalla stessa misura.
cerca: barra laterale sidebar layout due viste affiancate split pannello contenuto larghezza fissa
livello: base
vedi: electron.view-bounds

Ogni vista ha il suo `webContents`, quindi il suo preload e i suoi permessi. Per seguire il ridimensionamento ricalcola i bordi in `resize`.

```js
// main.js
const { app, BaseWindow, WebContentsView } = require('electron')

app.whenReady().then(() => {
  const finestra = new BaseWindow({ width: 900, height: 600 })
  const barra = new WebContentsView()
  const contenuto = new WebContentsView()
  finestra.contentView.addChildView(barra)
  finestra.contentView.addChildView(contenuto)
  const { width, height } = finestra.getContentBounds()
  barra.setBounds({ x: 0, y: 0, width: 220, height })
  contenuto.setBounds({ x: 220, y: 0, width: width - 220, height })
})
```

## Aggiungere, togliere e portare in primo piano {#view-aggiungi-rimuovi}
sintassi: contentView.addChildView(vista, indice) / removeChildView(vista)
cosa: Le viste sono impilate: l’ultima aggiunta sta sopra. Riaggiungere una vista già presente la porta in cima; `removeChildView` la stacca.
cerca: addChildView removeChildView ordine z-index sovrapporre primo piano scheda attiva cambiare vista children
livello: medio
vedi: electron.ricetta-schede

Staccare una vista non distrugge la pagina: puoi riattaccarla più tardi senza ricaricarla.

```js
// main.js
const { app, BaseWindow, WebContentsView } = require('electron')

app.whenReady().then(() => {
  const finestra = new BaseWindow({ width: 800, height: 600 })
  const a = new WebContentsView()
  const b = new WebContentsView()
  finestra.contentView.addChildView(a)
  finestra.contentView.addChildView(b)
  finestra.contentView.addChildView(a) // a torna sopra b
  finestra.contentView.removeChildView(b)
  console.log(finestra.contentView.children.length) // 1
})
```

## Nascondere una vista e cambiarne l’aspetto {#view-visibile}
sintassi: vista.setVisible(false) / setBackgroundColor(colore) / setBorderRadius(px)
cosa: `setVisible` nasconde la vista senza toglierla; `setBackgroundColor` e `setBorderRadius` ne cambiano sfondo e angoli.
cerca: setVisible getVisible setBackgroundColor setBorderRadius angoli arrotondati nascondere vista sfondo trasparente
livello: medio

Una vista nascosta continua a eseguire la sua pagina. Per fermarla davvero toglila dalla finestra e chiudi il `webContents`.

```js
// main.js
const { app, BaseWindow, WebContentsView } = require('electron')

app.whenReady().then(() => {
  const finestra = new BaseWindow({ width: 800, height: 600 })
  const vista = new WebContentsView()
  finestra.contentView.addChildView(vista)
  vista.setBounds({ x: 20, y: 20, width: 400, height: 300 })
  vista.setBackgroundColor('#1e1e2e')
  vista.setBorderRadius(12)
  vista.setVisible(false)
  console.log(vista.getVisible()) // false
})
```

## Chiudere una vista liberando la pagina {#view-chiudi}
sintassi: vista.webContents.close()
cosa: Togliere una vista dalla finestra non ferma la sua pagina: per liberare memoria chiudi anche il `webContents`.
cerca: webContents close chiudere vista memoria leak distruggere scheda removeChildView isDestroyed
livello: medio
vedi: electron.view-aggiungi-rimuovi

Se la pagina non blocca la chiusura, il `webContents` viene distrutto e arriva l’evento `destroyed`: da quel momento `isDestroyed()` vale `true` e non va più usato.

```js
// main.js
const { app, BaseWindow, WebContentsView } = require('electron')

app.whenReady().then(() => {
  const finestra = new BaseWindow({ width: 800, height: 600 })
  const vista = new WebContentsView()
  finestra.contentView.addChildView(vista)
  finestra.contentView.removeChildView(vista)
  vista.webContents.once('destroyed', () => console.log('Pagina distrutta'))
  vista.webContents.close()
})
```

## Creare schede con le viste {#ricetta-schede}
tipo: ricetta
cosa: Una finestra con una barra di pulsanti e più pagine come schede: ogni scheda è una `WebContentsView`, ne è visibile una sola.
cerca: schede tab browser multiple pagine WebContentsView cambiare scheda nuova scheda chiudi scheda
livello: avanzato
vedi: electron.view-aggiungi-rimuovi, electron.view-bounds

### 1. Una scheda è una vista
cosa: Si crea la vista, si carica la pagina e si aggiunge alla finestra; il suo `webContents` resta in vita finché non lo chiudi.

```js
const vista = new WebContentsView()
vista.webContents.loadURL(url)
finestra.contentView.addChildView(vista)
```

### 2. Mostrare una scheda sola
cosa: Si nascondono tutte le viste e si mostra quella scelta; così le altre mantengono il loro stato.

```js
schede.forEach((s) => s.setVisible(s === attiva))
```

### 3. Chiudere una scheda
cosa: Si stacca la vista dalla finestra e si chiude il suo `webContents` per liberare memoria.

```js
finestra.contentView.removeChildView(scheda)
scheda.webContents.close()
```

### Completo

```js
// main.js
const { app, BaseWindow, WebContentsView } = require('electron')

const ALTEZZA_BARRA = 40
const schede = []
let finestra = null

function area() {
  const { width, height } = finestra.getContentBounds()
  return { x: 0, y: ALTEZZA_BARRA, width, height: height - ALTEZZA_BARRA }
}

function mostra(attiva) {
  for (const scheda of schede) scheda.setVisible(scheda === attiva)
}

function nuovaScheda(url) {
  const scheda = new WebContentsView()
  finestra.contentView.addChildView(scheda)
  scheda.setBounds(area())
  scheda.webContents.loadURL(url)
  schede.push(scheda)
  mostra(scheda)
  return scheda
}

function chiudiScheda(scheda) {
  schede.splice(schede.indexOf(scheda), 1)
  finestra.contentView.removeChildView(scheda)
  scheda.webContents.close()
  if (schede.length > 0) mostra(schede[schede.length - 1])
}

app.whenReady().then(() => {
  finestra = new BaseWindow({ width: 1000, height: 700 })
  finestra.on('resize', () => schede.forEach((s) => s.setBounds(area())))
  const prima = nuovaScheda('https://example.com')
  nuovaScheda('https://example.org')
  mostra(prima)
  setTimeout(() => chiudiScheda(prima), 5000)
})
```

## Incorporare una pagina con il tag webview {#webview-tag}
sintassi: <webview src="…"></webview>
cosa: Il tag `<webview>` mostra una pagina esterna dentro la tua pagina; va abilitato con `webviewTag: true` ed è sconsigliato rispetto a `WebContentsView`.
cerca: webview tag webviewTag incorporare iframe pagina esterna guest partition sconsigliato
livello: avanzato
vedi: electron.view-webcontentsview, electron.will-attach-webview

La documentazione consiglia le viste o gli iframe: `<webview>` ha un’architettura instabile. Se lo usi, imposta `partition` e limita i permessi.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({
    width: 900,
    height: 600,
    webPreferences: { webviewTag: true },
  })
  finestra.loadFile('index.html') // index.html contiene <webview src="https://example.com" partition="ospite">
})
```
