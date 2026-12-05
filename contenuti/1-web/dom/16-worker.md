---
argomento: worker
titolo: Worker e comunicazione tra contesti
intro: Eseguire codice in un thread separato e scambiare messaggi tra worker, schede e finestre.
---

## Eseguire codice in un Web Worker {#worker-crea}
sintassi: new Worker(indirizzoDelFile)
cosa: Un worker esegue uno script in un thread separato: i calcoli pesanti non bloccano la pagina; non vede il `document`.
cerca: Web Worker thread parallelo background calcolo pesante new Worker postMessage onmessage
concetto: asincrono.thread
livello: medio
vedi: dom.worker-messaggio, dom.worker-termina

Normalmente il codice sta in un file (`new Worker('calcolo.js')`); nell’esempio nasce da un Blob.

```js
const codice = 'self.onmessage = (evento) => self.postMessage(evento.data * 2)'
const worker = new Worker(URL.createObjectURL(new Blob([codice], { type: 'text/javascript' })))
worker.onmessage = (evento) => {
  console.log(evento.data)
  worker.terminate()
}
worker.postMessage(21)
```

```uscita
42
```

## Scambiare messaggi con un worker {#worker-messaggio}
sintassi: worker.postMessage(dati) / worker.onmessage = (evento) => evento.data
cosa: Pagina e worker comunicano solo con messaggi: i dati vengono copiati (oggetti, array, date), non condivisi.
cerca: postMessage onmessage messaggio dati worker comunicazione structured clone evento data
livello: medio
vedi: dom.worker-crea, dom.worker-trasferisci

Funzioni, elementi del DOM e classi con metodi non si possono inviare.

```js
const codice = 'onmessage = (e) => postMessage({ nome: e.data.nome.toUpperCase(), lettere: e.data.nome.length })'
const worker = new Worker(URL.createObjectURL(new Blob([codice], { type: 'text/javascript' })))
worker.onmessage = (evento) => {
  console.log(evento.data.nome, evento.data.lettere)
  worker.terminate()
}
worker.postMessage({ nome: 'Anna' })
```

```uscita
ANNA 4
```

## Fermare un worker {#worker-termina}
sintassi: worker.terminate()
cosa: Dalla pagina `terminate()` ferma subito il worker, senza dargli il tempo di finire; dal worker stesso si usa `self.close()`.
cerca: terminate close fermare worker interrompere kill stop thread
livello: medio
vedi: dom.worker-crea

Un worker non fermato resta vivo, anche se non lo usi più.

```js
const codice = 'onmessage = (e) => postMessage(e.data)'
const worker = new Worker(URL.createObjectURL(new Blob([codice], { type: 'text/javascript' })))
let risposte = 0
worker.onmessage = () => { risposte += 1 }
worker.terminate()
worker.postMessage(1)
await new Promise((risolvi) => setTimeout(risolvi, 50))
console.log(`risposte: ${risposte}`)
```

```uscita
risposte: 0
```

## Gestire gli errori di un worker {#worker-errore}
sintassi: worker.onerror = (evento) => evento.message
cosa: Un errore non gestito nel worker arriva alla pagina come evento `error`; `preventDefault` evita che finisca anche in console.
cerca: worker onerror errore eccezione message messageerror debug gestione errori
livello: avanzato
vedi: dom.worker-crea

Se sai dove può fallire, cattura l’errore dentro il worker e invia un messaggio con l’esito.

```js
const codice = 'throw new Error("calcolo fallito")'
const worker = new Worker(URL.createObjectURL(new Blob([codice], { type: 'text/javascript' })))
worker.onerror = (evento) => {
  evento.preventDefault()
  console.log(evento.message.includes('calcolo fallito'))
  worker.terminate()
}
```

```uscita
true
```

## Passare dati grandi senza copiarli {#worker-trasferisci}
sintassi: worker.postMessage(dati, [oggettiDaTrasferire])
cosa: Con l’elenco dei trasferibili (`ArrayBuffer`, `MessagePort`) i dati passano al worker senza copia e nella pagina non sono più utilizzabili.
cerca: transferable trasferimento ArrayBuffer postMessage zero copy detached buffer worker
livello: avanzato
vedi: dom.worker-messaggio

Dopo il trasferimento `buffer.byteLength` vale 0: il buffer è «staccato».

```js
const codice = 'onmessage = (e) => postMessage(e.data.byteLength)'
const worker = new Worker(URL.createObjectURL(new Blob([codice], { type: 'text/javascript' })))
const buffer = new ArrayBuffer(8)
worker.onmessage = (evento) => {
  console.log(`il worker ha ricevuto ${evento.data} byte`)
  worker.terminate()
}
console.log(buffer.byteLength)
worker.postMessage(buffer, [buffer])
console.log(buffer.byteLength)
```

```uscita
8
0
il worker ha ricevuto 8 byte
```

## Parlare con le altre schede {#canale-broadcast}
sintassi: new BroadcastChannel(nome)
cosa: Tutte le schede, finestre e worker dello stesso sito che aprono un canale con lo stesso nome ricevono i messaggi degli altri.
cerca: BroadcastChannel schede tab messaggio sincronizzare broadcast postMessage onmessage
livello: avanzato
vedi: dom.storage-evento, dom.message-channel

Chi invia non riceve il proprio messaggio: nell’esempio due oggetti sullo stesso canale simulano due schede.

```js
const mittente = new BroadcastChannel('rubrica')
const ricevente = new BroadcastChannel('rubrica')
ricevente.onmessage = (evento) => {
  console.log(`Ricevuto: ${evento.data.nome}`)
  mittente.close()
  ricevente.close()
}
mittente.postMessage({ nome: 'Anna' })
```

```uscita
Ricevuto: Anna
```

## Copiare un valore in profondità {#structured-clone}
sintassi: structuredClone(valore)
cosa: Crea una copia indipendente di oggetti, array, `Date`, `Map` e `Set`; funzioni e nodi del DOM non si possono copiare.
cerca: structuredClone copia profonda deep clone oggetto duplicare DataCloneError JSON
livello: medio
vedi: dom.worker-messaggio

Con `JSON.parse(JSON.stringify(x))` le date diventano testi e `Map` e `Set` spariscono.

```js
const originale = { nome: 'Anna', data: new Date(0), tag: new Set(['web']) }
const copia = structuredClone(originale)
copia.tag.add('js')
console.log(originale.tag.size, copia.tag.size, copia.data instanceof Date)
try {
  structuredClone({ saluta() {} })
} catch (errore) {
  console.log(errore.name)
}
```

```uscita
1 2 true
DataCloneError
```

## Creare un canale a due porte {#message-channel}
sintassi: new MessageChannel() // port1, port2
cosa: Un canale privato con due porte: ciò che invii su una arriva all’altra; una porta si può passare a un worker o a un `iframe`.
cerca: MessageChannel port1 port2 canale messaggi iframe worker comunicazione privata
concetto: asincrono.canale
livello: avanzato
vedi: dom.canale-broadcast

```js
const canale = new MessageChannel()
canale.port1.onmessage = (evento) => {
  console.log(evento.data)
  canale.port1.close()
}
canale.port2.postMessage('ciao dalla porta 2')
```

```uscita
ciao dalla porta 2
```
