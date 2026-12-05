---
argomento: prove
titolo: Prove dell’adattatore per Electron
---

## Aprire una finestra {#t-finestra-ok}
cosa: Deve passare il controllo dei tipi con i tipi veri di electron.
cerca: prova collaudo electron finestra

```js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.loadFile('index.html')
})
```

## Metodo scritto male {#t-errore-ko}
cosa: Deve fallire il controllo dei tipi.
cerca: prova collaudo electron errore

```js
const { app } = require('electron')

app.whenReedy()
```
