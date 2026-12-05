---
argomento: ipc
titolo: Comunicazione tra processi (IPC)
intro: contextBridge, ipcMain e ipcRenderer: far parlare la pagina con il processo principale in sicurezza.
---

## Esporre funzioni alla pagina con contextBridge {#context-bridge}
sintassi: contextBridge.exposeInMainWorld(nome, api)
cosa: Mette a disposizione della pagina un oggetto (per esempio `window.api`) con solo le funzioni che decidi tu.
cerca: contextBridge exposeInMainWorld window.api undefined preload ponte isolamento contextIsolation esporre
livello: base
ex: pl:framework-web/fw-electron-htmx#2
vedi: electron.ipc-invoke, electron.ipc-non-esporre

Funziona perché `contextIsolation` è attivo: il preload e la pagina vivono in mondi separati e il ponte copia i valori. Le funzioni passano, i prototipi e gli oggetti speciali no.

```js
// preload.js
const { contextBridge } = require('electron')

contextBridge.exposeInMainWorld('api', {
  versione: process.versions.electron,
  saluta: (nome) => `Ciao ${nome}`,
})
```

## Rispondere a una richiesta della pagina {#ipc-handle}
sintassi: ipcMain.handle(canale, (evento, ...argomenti) => risultato)
cosa: Registra nel processo principale la funzione che risponde a `ipcRenderer.invoke` sullo stesso canale.
cerca: ipcMain.handle ricevere richiesta canale risposta invoke gestore async No handler registered for
concetto: web.comunicazione-nativa
livello: base
ex: pl:framework-web/fw-electron-htmx#3
vedi: electron.ipc-invoke, electron.ipc-errori, tauri.comando-minimo

Il valore restituito, anche da una funzione `async`, arriva alla pagina come Promise. Un canale può avere un solo `handle`.

```js
// main.js
const { app, ipcMain } = require('electron')

app.whenReady().then(() => {
  ipcMain.handle('contatti:conta', async () => {
    const contatti = ['Anna Bianchi', 'Marco Conti', 'Giulia Amato']
    return contatti.length
  })
})
```

## Fare una richiesta al processo principale {#ipc-invoke}
sintassi: ipcRenderer.invoke(canale, ...argomenti)
cosa: Manda una richiesta al processo principale e restituisce una Promise con la risposta.
cerca: ipcRenderer.invoke richiesta risposta promise await chiamare main preload canale
concetto: web.comunicazione-nativa
livello: base
vedi: electron.ipc-handle, electron.context-bridge, tauri.invoke-ts

Si usa nel preload, dentro una funzione esposta con `contextBridge`: la pagina non vede mai `ipcRenderer`.

```js
// preload.js
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  contaContatti: () => ipcRenderer.invoke('contatti:conta'),
})

// nella pagina: const totale = await window.api.contaContatti()
```

## Passare argomenti e ricevere un oggetto {#ipc-argomenti}
sintassi: ipcRenderer.invoke(canale, dato1, dato2)
cosa: Gli argomenti dopo il nome del canale arrivano a `handle` dopo l’evento; la risposta può essere un oggetto.
cerca: argomenti parametri oggetto serializzazione structured clone dati invoke handle risposta
livello: base
vedi: electron.ipc-valida

I dati viaggiano con l’algoritmo di clonazione strutturata: funzioni, classi e oggetti DOM non passano.

```js
// main.js
const { app, ipcMain } = require('electron')

app.whenReady().then(() => {
  ipcMain.handle('contatti:cerca', (evento, testo, massimo) => {
    const nomi = ['Anna Bianchi', 'Marco Conti', 'Giulia Amato', 'Luca Ferri']
    const trovati = nomi.filter((nome) => nome.toLowerCase().includes(testo.toLowerCase()))
    return { testo, trovati: trovati.slice(0, massimo) }
  })
})
```

## Inviare un messaggio senza aspettare risposta {#ipc-send}
sintassi: ipcRenderer.send(canale, dato)
cosa: Spedisce un messaggio al processo principale che lo riceve con `ipcMain.on`; non c’è risposta.
cerca: ipcRenderer.send ipcMain.on messaggio notifica evento fire and forget senza risposta
livello: base
vedi: electron.ipc-handle

Per i casi in cui ti serve un risultato preferisci `invoke`: `send` non dà modo di sapere se è andato a buon fine.

```js
// main.js
const { app, ipcMain } = require('electron')

app.whenReady().then(() => {
  ipcMain.on('titolo:imposta', (evento, titolo) => {
    console.log('Nuovo titolo:', titolo)
  })
})

// nel preload: ipcRenderer.send('titolo:imposta', 'Rubrica')
```

## Inviare un messaggio dal main alla pagina {#invia-al-renderer}
sintassi: finestra.webContents.send(canale, dato)
cosa: Il processo principale spedisce un messaggio a una finestra; il preload lo riceve con `ipcRenderer.on`.
cerca: webContents.send main renderer push evento canale messaggio finestra dati aggiornamento
concetto: web.evento-nativo
livello: base
vedi: electron.ipc-ricevi, electron.did-finish-load

Aspetta `did-finish-load` prima di inviare: se la pagina non ha ancora registrato il suo ascoltatore, il messaggio va perso.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.loadFile('index.html')
  finestra.webContents.on('did-finish-load', () => {
    finestra.webContents.send('contatti:nuovo', { nome: 'Sara Bruni' })
  })
})
```

## Ricevere nella pagina i messaggi del main {#ipc-ricevi}
sintassi: ipcRenderer.on(canale, (evento, dato) => …)
cosa: Il preload ascolta un canale e passa i dati a una funzione che la pagina ha registrato.
cerca: ipcRenderer.on ricevere messaggio main callback sottoscrizione evento listener preload
concetto: web.evento-nativo
livello: medio
vedi: electron.invia-al-renderer, electron.ipc-rimuovi

Non esporre mai l’oggetto `evento`: passa alla pagina solo i dati.

```js
// preload.js
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  quandoNuovoContatto: (funzione) => {
    ipcRenderer.on('contatti:nuovo', (evento, contatto) => funzione(contatto))
  },
})

// nella pagina: window.api.quandoNuovoContatto((c) => console.log(c.nome))
```

## Gestire gli errori di una richiesta {#ipc-errori}
sintassi: try { await window.api.funzione() } catch (errore) { … }
cosa: Se `handle` lancia un errore, la Promise di `invoke` viene rifiutata: nella pagina si gestisce con `try/catch`.
cerca: errore eccezione reject throw invoke handle catch Error invoking remote method
livello: medio
vedi: electron.ipc-handle

Nella pagina il messaggio arriva preceduto da un testo di Electron e l’oggetto errore non è lo stesso del processo principale.

```js
// main.js
const { app, ipcMain } = require('electron')

app.whenReady().then(() => {
  ipcMain.handle('contatti:elimina', (evento, id) => {
    if (id !== 1) throw new Error(`Contatto ${id} non trovato`)
    return true
  })
})

// nella pagina: try { await window.api.elimina(7) } catch (e) { console.error(e.message) }
```

## Validare gli argomenti ricevuti {#ipc-valida}
sintassi: if (typeof dato !== 'string') throw new TypeError(…)
cosa: Il processo principale non si fida di ciò che arriva dalla pagina: controlla tipo e valori prima di usarli.
cerca: validazione argomenti sicurezza input typeof sanitize controllo dati ipc fiducia
livello: medio
vedi: electron.valida-mittente, electron.ipc-argomenti

Se la pagina venisse compromessa, potrebbe mandare qualsiasi dato su qualsiasi canale: trattalo come input di un utente anonimo.

```js
// main.js
const { app, ipcMain } = require('electron')

app.whenReady().then(() => {
  ipcMain.handle('contatti:rinomina', (evento, id, nome) => {
    if (!Number.isInteger(id)) throw new TypeError('id non valido')
    if (typeof nome !== 'string' || nome.length === 0 || nome.length > 80) {
      throw new TypeError('nome non valido')
    }
    return { id, nome: nome.trim() }
  })
})
```

## Esporre funzioni specifiche, non ipcRenderer {#ipc-non-esporre}
sintassi: exposeInMainWorld('api', { azione: () => invoke(…) })
cosa: Una funzione per ogni azione, con il canale scritto dentro: la pagina non può scegliere canali a piacere.
cerca: sicurezza esporre ipcRenderer intero send invoke generico canali whitelist preload cattiva pratica
livello: medio
vedi: electron.context-bridge, electron.contesto-isolato

Esporre `ipcRenderer.send` o `invoke` liberi equivale a dare alla pagina la chiave di tutti i canali, anche di quelli futuri.

```js
// preload.js
const { contextBridge, ipcRenderer } = require('electron')

// Sbagliato: la pagina sceglie il canale che vuole
// contextBridge.exposeInMainWorld('ipc', { invoke: ipcRenderer.invoke })

contextBridge.exposeInMainWorld('api', {
  leggiImpostazioni: () => ipcRenderer.invoke('impostazioni:leggi'),
  salvaImpostazioni: (dati) => ipcRenderer.invoke('impostazioni:salva', dati),
})
```

## Togliere un gestore o un ascoltatore {#ipc-rimuovi}
sintassi: ipcMain.removeHandler(canale)
cosa: `removeHandler` elimina la risposta di un canale; `removeListener` e `removeAllListeners` tolgono gli ascoltatori.
cerca: removeHandler removeListener removeAllListeners off pulizia memory leak ascoltatore rimuovere
livello: avanzato
vedi: electron.ipc-ricevi

Nel renderer ricordati di togliere gli ascoltatori quando una parte dell’interfaccia sparisce, altrimenti si accumulano.

```js
// main.js
const { app, ipcMain } = require('electron')

app.whenReady().then(() => {
  const gestore = () => 'ok'
  ipcMain.handle('prova', gestore)
  ipcMain.removeHandler('prova')

  const ascolta = () => console.log('messaggio')
  ipcMain.on('log', ascolta)
  ipcMain.removeListener('log', ascolta)
})
```

## Ascoltare un messaggio una volta sola {#ipc-once}
sintassi: ipcMain.once(canale, funzione)
cosa: L’ascoltatore viene eseguito al primo messaggio e poi si rimuove da solo.
cerca: once una volta sola primo messaggio ipcMain.once ipcRenderer.once handshake inizializzazione
livello: medio

Va bene per un «ho finito di caricare» che arriva una volta sola; per le richieste ripetute usa `handle`.

```js
// main.js
const { app, ipcMain } = require('electron')

app.whenReady().then(() => {
  ipcMain.once('app:pronta', (evento) => {
    console.log('La pagina è pronta')
    evento.sender.send('app:benvenuto', 'Ciao')
  })
})
```

## Inviare un messaggio a tutte le finestre {#ipc-broadcast}
sintassi: BrowserWindow.getAllWindows().forEach(…)
cosa: Scorre le finestre aperte e manda a ciascuna lo stesso messaggio, per esempio per cambiare il tema.
cerca: broadcast tutte le finestre getAllWindows webContents.send tema aggiornare tutte invio multiplo
livello: medio
vedi: electron.finestra-elenca

Salta le finestre distrutte con `isDestroyed()` se le tieni in una tua lista.

```js
// main.js
const { app, BrowserWindow, ipcMain } = require('electron')

app.whenReady().then(() => {
  ipcMain.on('tema:cambia', (evento, tema) => {
    for (const finestra of BrowserWindow.getAllWindows()) {
      finestra.webContents.send('tema:aggiornato', tema)
    }
  })
})
```

## Risalire alla finestra che ha mandato il messaggio {#ipc-mittente-finestra}
sintassi: BrowserWindow.fromWebContents(evento.sender)
cosa: In un gestore IPC trova la finestra da cui è partita la richiesta, per agire su quella e non su un’altra.
cerca: fromWebContents sender evento finestra mittente chi ha chiamato setTitle close minimizza
livello: medio
vedi: electron.finestra-elenca

Può restituire `null` se la finestra è stata chiusa nel frattempo.

```js
// main.js
const { app, BrowserWindow, ipcMain } = require('electron')

app.whenReady().then(() => {
  ipcMain.on('finestra:titolo', (evento, titolo) => {
    const finestra = BrowserWindow.fromWebContents(evento.sender)
    if (finestra) finestra.setTitle(String(titolo))
  })
})
```

## Mettere tutti i nomi dei canali in un posto solo {#ipc-canali}
sintassi: const CANALI = { … }
cosa: Un file di costanti con i nomi dei canali evita errori di battitura e dice a colpo d’occhio quali canali esistono.
cerca: canali nomi costanti convenzione namespace prefisso organizzare ipc refactoring
livello: medio
vedi: electron.ipc-non-esporre

Un preload in sandbox non può fare `require` di un file locale: per condividere il file con il preload serve un bundler, altrimenti ricopia i nomi. Il prefisso del dominio (`contatti:conta`) chiarisce a chi appartiene il canale.

```js
// canali.js (importato da main.js; dal preload solo con un bundler)
const CANALI = {
  contattiConta: 'contatti:conta',
  contattiCerca: 'contatti:cerca',
  impostazioniLeggi: 'impostazioni:leggi',
}

module.exports = { CANALI }
```

## Descrivere window.api in TypeScript {#ipc-tipi-ts}
sintassi: declare global { interface Window { api: … } }
cosa: Dice a TypeScript quali funzioni esistono su `window.api`, così la pagina ha autocompletamento e controllo dei tipi.
cerca: typescript window.api declare global interface Window tipi preload d.ts autocompletamento
livello: medio
vedi: electron.context-bridge

Tieni questa dichiarazione allineata con quello che esponi nel preload.

```ts
// globale.d.ts
export interface ApiRubrica {
  contaContatti: () => Promise<number>
  cerca: (testo: string) => Promise<string[]>
}

declare global {
  interface Window {
    api: ApiRubrica
  }
}
```

## Scambiare dati con un canale diretto MessagePort {#message-port}
sintassi: new MessageChannelMain()
cosa: Crea due porte collegate: una resta al processo principale, l’altra va a una pagina per comunicare senza passare dai canali IPC.
cerca: MessageChannelMain MessagePort postMessage porta canale diretto streaming dati trasferimento
livello: avanzato
vedi: electron.ipc-send

Utile per flussi continui di dati o per collegare due finestre. Ricorda `port.start()` per iniziare a ricevere.

```js
// main.js
const { app, BrowserWindow, MessageChannelMain } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  const { port1, port2 } = new MessageChannelMain()
  port2.on('message', (evento) => console.log('Dalla pagina:', evento.data))
  port2.start()
  finestra.webContents.once('did-finish-load', () => {
    finestra.webContents.postMessage('porta', null, [port1])
  })
  finestra.loadFile('index.html')
})
```
