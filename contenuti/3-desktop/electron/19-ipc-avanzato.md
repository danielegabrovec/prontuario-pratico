---
argomento: ipc-avanzato
titolo: IPC avanzato, porte e processi utility
intro: Canali diretti tra processi, risposte con reply, operazioni lunghe con avanzamento e annullamento, dati binari e cura degli ascoltatori nel preload.
---

## Collegare pagina e processo utility con una porta {#porta-utility}
sintassi: figlio.postMessage(messaggio, [porta])
cosa: Il processo principale crea un `MessageChannelMain` e consegna le due porte, una al processo utility e una alla pagina: parlano senza passare dal main.
cerca: MessageChannelMain utilityProcess porta postMessage ports canale diretto pagina worker lavoro pesante comunicazione
livello: avanzato
vedi: electron.message-port, electron.utility-figlio

Dopo l’invio una porta non è più utilizzabile da chi l’ha spedita. Nel processo utility la porta sta in `evento.ports`.

```js
// main.js
const { app, BrowserWindow, MessageChannelMain, utilityProcess } = require('electron')
const path = require('node:path')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  const figlio = utilityProcess.fork(path.join(__dirname, 'lavoro.js'))
  const { port1, port2 } = new MessageChannelMain()
  figlio.postMessage({ tipo: 'porta' }, [port1])
  finestra.webContents.once('did-finish-load', () => {
    finestra.webContents.postMessage('porta-lavoro', null, [port2])
  })
  finestra.loadFile('index.html')
})
```

## Far parlare due finestre con una porta {#porta-tra-finestre}
sintassi: webContents.postMessage(canale, dati, [porta])
cosa: Si crea un canale e si manda una porta a ciascuna finestra: da quel momento si scambiano messaggi direttamente, anche in grandi quantità.
cerca: MessageChannelMain due finestre comunicazione diretta porta webContents.postMessage ipcRenderer ports sincronizzare
livello: avanzato
vedi: electron.message-port

Nel preload si riceve la porta con `ipcRenderer.on('porta', (evento) => evento.ports[0])` e la si passa alla pagina con `window.postMessage`.

```js
// main.js
const { app, BrowserWindow, MessageChannelMain } = require('electron')

app.whenReady().then(() => {
  const a = new BrowserWindow({ width: 500, height: 400 })
  const b = new BrowserWindow({ width: 500, height: 400 })
  const { port1, port2 } = new MessageChannelMain()
  a.webContents.once('did-finish-load', () => a.webContents.postMessage('porta', 'a', [port1]))
  b.webContents.once('did-finish-load', () => b.webContents.postMessage('porta', 'b', [port2]))
  a.loadFile('index.html')
  b.loadFile('index.html')
})
```

## Leggere l’output di un processo utility {#utility-stdio}
sintassi: utilityProcess.fork(file, argomenti, { stdio: 'pipe' })
cosa: Con `stdio: 'pipe'` lo standard output e l’errore del processo utility arrivano al main come flussi leggibili con `.on('data')`.
cerca: utilityProcess stdio pipe stdout stderr output processo figlio log console fork serviceName
livello: avanzato
vedi: electron.utility-fork

Senza `stdio: 'pipe'` l’output di `console.log` del processo utility va nel terminale in cui parte l’app (se c’è). `serviceName` dà un nome riconoscibile nei task manager.

```js
// main.js
const { app, utilityProcess } = require('electron')
const path = require('node:path')

app.whenReady().then(() => {
  const figlio = utilityProcess.fork(path.join(__dirname, 'lavoro.js'), [], {
    stdio: 'pipe',
    serviceName: 'Calcolo rubrica',
  })
  figlio.stdout?.on('data', (dati) => console.log('[utility]', dati.toString().trim()))
  figlio.stderr?.on('data', (dati) => console.error('[utility errore]', dati.toString().trim()))
})
```

## Sapere quando il processo utility termina {#utility-exit}
sintassi: figlio.on('exit', (codice) => …) / figlio.kill()
cosa: L’evento `exit` dà il codice di uscita; `kill()` ferma il processo. Con un riavvio automatico il lavoro riparte anche dopo un errore.
cerca: utilityProcess exit kill terminare processo figlio crash riavvio codice uscita worker
livello: avanzato
vedi: electron.utility-stdio

Un codice diverso da `0` indica un errore. Limita i tentativi, altrimenti un bug nel figlio manda in loop il riavvio.

```js
// main.js
const { app, utilityProcess } = require('electron')
const path = require('node:path')

function avvia(tentativi) {
  const figlio = utilityProcess.fork(path.join(__dirname, 'lavoro.js'))
  figlio.on('exit', (codice) => {
    console.log('Terminato con codice', codice)
    if (codice !== 0 && tentativi > 0) avvia(tentativi - 1)
  })
  return figlio
}

app.whenReady().then(() => avvia(3))
```

## Rispondere al mittente con reply {#ipc-reply}
sintassi: ipcMain.on(canale, (evento, dati) => evento.reply(canale2, risposta))
cosa: Con `ipcMain.on` puoi rispondere con `evento.reply`, che manda un messaggio sul canale scelto alla stessa pagina che ha scritto.
cerca: ipcMain.on event.reply risposta mittente send ipcRenderer.on risposta asincrona sender canale ritorno
livello: base
vedi: electron.ipc-send, electron.ipc-handle

Per nuove funzioni preferisci `invoke` e `handle`: restituiscono una Promise e gestiscono gli errori. `reply` serve per canali a due vie già esistenti.

```js
// main.js
const { app, ipcMain } = require('electron')

app.whenReady().then(() => {
  ipcMain.on('contatti:conta', (evento) => {
    evento.reply('contatti:conteggio', 8)
  })
})
```

## Annullare un’operazione lunga {#ipc-annulla}
sintassi: new AbortController() + canale 'operazione:annulla'
cosa: Il main tiene un `AbortController` per ogni operazione avviata; un secondo canale lo attiva, e l’operazione si interrompe.
cerca: AbortController abort annullare operazione lunga cancel ipc segnale interrompere signal fetch invoke
livello: avanzato
vedi: electron.ipc-progresso

Passa `signal` a `fetch`, `fs.readFile`, `setTimeout` di `node:timers/promises`: tutte le API moderne lo capiscono.

```js
// main.js
const { app, ipcMain } = require('electron')
const { setTimeout: attendi } = require('node:timers/promises')

const attive = new Map()
app.whenReady().then(() => {
  ipcMain.handle('operazione:avvia', async (evento, id) => {
    const controllo = new AbortController()
    attive.set(id, controllo)
    const esito = await attendi(10_000, 'finita', { signal: controllo.signal }).catch(() => 'annullata')
    attive.delete(id)
    return esito
  })
  ipcMain.on('operazione:annulla', (evento, id) => attive.get(id)?.abort())
})
```

## Mandare l’avanzamento di un’operazione {#ipc-progresso}
sintassi: evento.sender.send(canale, percentuale)
cosa: Dentro un gestore `handle` usa `evento.sender` per mandare messaggi di avanzamento alla pagina mentre la Promise finale resta in attesa.
cerca: avanzamento progresso percentuale ipc evento.sender send barra handle operazione lunga progress
livello: base
vedi: electron.ipc-annulla, electron.invia-al-renderer

`evento.sender` è il `webContents` della pagina che ha fatto la richiesta: non serve cercare la finestra. L’ultima risposta arriva con il valore restituito.

```js
// main.js
const { app, ipcMain } = require('electron')
const { setTimeout: attendi } = require('node:timers/promises')

app.whenReady().then(() => {
  ipcMain.handle('contatti:importa', async (evento) => {
    for (let fatto = 0; fatto <= 100; fatto += 20) {
      evento.sender.send('contatti:avanzamento', fatto)
      await attendi(300)
    }
    return 'importati 100 contatti'
  })
})
```

## Passare dati binari tra main e pagina {#ipc-binari}
sintassi: ipcMain.handle(canale, () => buffer)
cosa: I `Buffer` e gli `ArrayBuffer` attraversano l’IPC senza conversioni; nella pagina arrivano come `Uint8Array`.
cerca: Buffer ArrayBuffer Uint8Array binari immagine file ipc invoke blob trasferire pdf
livello: base
vedi: electron.ipc-handle

Per file molto grandi un `MessagePort` o un protocollo personalizzato è più efficiente: l’IPC copia tutti i dati.

```js
// main.js
const { app, ipcMain } = require('electron')
const fs = require('node:fs/promises')
const path = require('node:path')

app.whenReady().then(() => {
  ipcMain.handle('foto:leggi', async () => {
    return fs.readFile(path.join(app.getPath('pictures'), 'anna.png'))
  })
  // nella pagina: const dati = await window.api.leggiFoto()   // Uint8Array
  //               img.src = URL.createObjectURL(new Blob([dati]))
})
```

## Capire quali dati si possono inviare {#ipc-clone}
sintassi: Error: An object could not be cloned
cosa: L’IPC usa l’algoritmo structured clone: passano numeri, testi, array, `Map`, `Date`, `Uint8Array`; non funzioni (nemmeno come proprietà), nodi DOM o `Promise`.
cerca: could not be cloned structured clone ipc serializzazione funzioni errore classe Promise
livello: base
vedi: electron.ipc-argomenti

Se l’errore compare, trasforma l’oggetto in dati semplici prima di spedirlo: `{ id, nome }` e non l’istanza della classe. Di un’istanza passano solo le proprietà proprie, non i metodi.

```js
// main.js
const { app, ipcMain } = require('electron')

class Contatto {
  constructor(nome) { this.nome = nome }
  saluta() { return `Ciao ${this.nome}` }
}

app.whenReady().then(() => {
  ipcMain.handle('contatti:primo', () => {
    const contatto = new Contatto('Anna Bianchi')
    return { nome: contatto.nome } // senza metodi
  })
})
```

## Togliere un ascoltatore dal preload {#preload-annulla-iscrizione}
sintassi: return () => ipcRenderer.removeListener(canale, ascoltatore)
cosa: La funzione esposta alla pagina restituisce un’altra funzione che annulla l’iscrizione: così i componenti non lasciano ascoltatori orfani.
cerca: ipcRenderer.on removeListener unsubscribe preload cleanup ascoltatore memory leak contextBridge callback react useEffect
livello: medio
vedi: electron.ipc-ricevi, electron.ipc-rimuovi

Non esporre l’oggetto `evento`: passa alla pagina solo i dati. Con React la funzione restituita si usa come pulizia di `useEffect`.

```js
// preload.js
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  suAvanzamento: (callback) => {
    const ascoltatore = (evento, percentuale) => callback(percentuale)
    ipcRenderer.on('contatti:avanzamento', ascoltatore)
    return () => ipcRenderer.removeListener('contatti:avanzamento', ascoltatore)
  },
})
```
