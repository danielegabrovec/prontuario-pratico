---
argomento: browser
titolo: Archivi del browser
intro: Dove salvare i dati in una pagina web: localStorage, IndexedDB, Cache API e OPFS a confronto. I dettagli di IndexedDB e dello storage sono nel catalogo `dom`.
---

## Quale archivio del browser scegliere {#browser-quale}
cosa: Quattro archivi, quattro usi: `localStorage` per piccole impostazioni, IndexedDB per dati strutturati, Cache API per risposte di rete, OPFS per file anche grandi.
cerca: localstorage indexeddb cache api opfs confronto scegliere storage browser offline
livello: base
vedi: nosql.browser-localstorage, nosql.browser-indexeddb, nosql.browser-cache-put, nosql.browser-opfs

Gli ultimi tre sono asincroni e hanno una quota ampia, decisa dal browser; `localStorage` è sincrono e si ferma intorno a pochi megabyte.

```text
              localStorage  IndexedDB       Cache API       OPFS
contiene      testo         oggetti, file   Request/Response  file
accesso       sincrono      asincrono       asincrono       asincrono
ricerca       per chiave    per indici      per richiesta   per nome file
adatto a      impostazioni  dati dell’app   risorse offline file grandi
```

## localStorage: poche stringhe, subito {#browser-localstorage}
sintassi: localStorage.setItem(chiave, testo) · localStorage.getItem(chiave)
cosa: Salva coppie di testi che restano dopo la chiusura del browser. È sincrono: blocca la pagina mentre lavora, quindi va usato solo per piccole cose.
cerca: localstorage setitem getitem impostazioni tema stringhe sincrono json chiave valore
livello: base
vedi: dom.storage-scrivi, dom.storage-json

Salva solo stringhe: per un oggetto usa `JSON.stringify` quando scrivi e `JSON.parse` quando leggi.

```js
localStorage.setItem('tema', 'scuro')
console.log(localStorage.getItem('tema'))

localStorage.setItem('ultimo', JSON.stringify({ nome: 'Anna' }))
console.log(JSON.parse(localStorage.getItem('ultimo')).nome)
```

## IndexedDB: oggetti con indici {#browser-indexeddb}
sintassi: indexedDB.open(nome, versione)
cosa: È un vero database nel browser: archivi di oggetti, indici, transazioni, accesso asincrono. Regge molti dati e permette anche di salvare file e blob.
cerca: indexeddb database browser oggetti indici transazioni asincrono offline blob
livello: medio
vedi: dom.idb-apri, dom.idb-put, nosql.browser-dexie

L’API è a eventi e un po’ verbosa: per le promesse usa una libreria come Dexie.

```js
const richiesta = indexedDB.open('rubrica', 1)
richiesta.onupgradeneeded = () => {
  richiesta.result.createObjectStore('contatti', { keyPath: 'id' })
}
richiesta.onsuccess = () => {
  const tx = richiesta.result.transaction('contatti', 'readwrite')
  tx.objectStore('contatti').put({ id: 1, nome: 'Anna' })
}
```

## Cache API: salvare una risposta {#browser-cache-put}
sintassi: caches.open(nome) · cache.put(richiesta, risposta) · cache.match(richiesta)
cosa: La Cache API salva coppie richiesta e risposta, anche costruite a mano con `new Response`. `match` le ritrova per URL.
cerca: cache api caches open put match response request offline service worker
livello: medio
vedi: nosql.browser-cache-add

Funziona solo in un contesto sicuro: HTTPS oppure `localhost`. Per eliminare una cache intera usa `caches.delete(nome)`.

```js
const cache = await caches.open('rubrica-v1')
await cache.put('/api/contatti', new Response(JSON.stringify([{ nome: 'Anna' }])))

const risposta = await cache.match('/api/contatti')
console.log(await risposta.json())
```

## Cache API: scaricare e salvare con add {#browser-cache-add}
sintassi: cache.add(url) · cache.addAll([url, url])
cosa: `add` scarica l’URL con `fetch` e salva la risposta; `addAll` ne scarica più d’uno. Se una risposta non è riuscita, la promessa viene rifiutata.
cerca: cache add addall fetch precache service worker risorse offline scaricare
livello: medio
vedi: nosql.browser-cache-put

È il modo con cui un Service Worker prepara in anticipo i file per l’uso offline.

```js
const cache = await caches.open('rubrica-v1')
await cache.addAll(['/', '/stile.css', '/app.js'])

const copia = await cache.match('/stile.css')
console.log(copia.status)
```

## OPFS: un archivio di file privato {#browser-opfs}
sintassi: navigator.storage.getDirectory()
cosa: L’Origin Private File System dà alla pagina una cartella privata, invisibile all’utente, dove leggere e scrivere file. Adatto a file grandi o a database in WebAssembly.
cerca: opfs origin private file system getdirectory filehandle createwritable file privato
livello: avanzato
vedi: nosql.browser-quota

Nei Web Worker `createSyncAccessHandle()` offre accesso sincrono e molto veloce ai file.

```js
const radice = await navigator.storage.getDirectory()
const file = await radice.getFileHandle('rubrica.json', { create: true })

const scrittura = await file.createWritable()
await scrittura.write(JSON.stringify([{ nome: 'Anna' }]))
await scrittura.close()

console.log(await (await file.getFile()).text())
```

## Sapere quanto spazio resta {#browser-quota}
sintassi: navigator.storage.estimate() · navigator.storage.persist()
cosa: `estimate` dà lo spazio usato e la quota dell’origine, `persist` chiede al browser di non cancellare i dati quando lo spazio scarseggia.
cerca: storage estimate quota persist spazio usato cancellazione dati browser eviction
livello: medio
vedi: nosql.browser-quale

I valori di `estimate` sono approssimati. Senza `persist` il browser può cancellare i dati dell’origine se manca spazio.

```js
const { usage, quota } = await navigator.storage.estimate()
console.log(`usati ${usage} byte su ${quota}`)

const protetto = await navigator.storage.persist()
console.log(protetto)
```

## Dexie: IndexedDB con le promesse {#browser-dexie}
sintassi: new Dexie(nome) · db.version(1).stores({ tabella: 'schema' })
cosa: Dexie è una libreria che avvolge IndexedDB: schema in una stringa, promesse, `add`, `where` e `toArray` al posto di richieste ed eventi.
cerca: dexie indexeddb libreria wrapper promesse where toarray schema stores
livello: medio
vedi: dom.idb-promessa, nosql.browser-indexeddb

La stringa dello schema elenca la chiave e gli indici: `++id` è una chiave numerica generata dal database.

```js
import Dexie from 'dexie'

const db = new Dexie('rubrica')
db.version(1).stores({ contatti: '++id, cognome, citta' })

await db.contatti.add({ nome: 'Anna', cognome: 'Bianchi', citta: 'Roma' })
const romani = await db.contatti.where('citta').equals('Roma').toArray()
console.log(romani.length)
```
