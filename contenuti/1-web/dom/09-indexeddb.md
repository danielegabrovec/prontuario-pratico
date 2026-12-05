---
argomento: indexeddb
titolo: IndexedDB
intro: Il database del browser: archivi di oggetti, indici, transazioni e cursori.
---

## Aprire un database {#idb-apri}
sintassi: indexedDB.open(nome, versione)
cosa: Apre il database, o lo crea alla prima volta; il risultato arriva in `onsuccess` con la connessione in `richiesta.result`.
cerca: indexedDB open aprire database connessione versione browser offline storage
livello: medio
vedi: dom.idb-upgrade, dom.idb-promessa

L’API è a eventi, non a promesse: ogni operazione restituisce una richiesta con `onsuccess` e `onerror`.

```js
const richiesta = indexedDB.open('rubrica-apri', 1)
richiesta.onsuccess = () => {
  const db = richiesta.result
  console.log(db.name, db.version)
  db.close()
}
richiesta.onerror = () => console.log(richiesta.error)
```

```uscita
rubrica-apri 1
```

## Creare l’archivio di oggetti {#idb-upgrade}
sintassi: richiesta.onupgradeneeded = () => db.createObjectStore(nome, { keyPath })
cosa: `onupgradeneeded` scatta alla creazione o al cambio di versione: è l’unico momento in cui puoi creare archivi e indici.
cerca: onupgradeneeded createObjectStore object store keyPath autoIncrement tabella schema
livello: medio
vedi: dom.idb-indice, dom.idb-versione

`keyPath` dice quale campo dell’oggetto fa da chiave; con `autoIncrement` la chiave la genera il browser.

```js
const richiesta = indexedDB.open('rubrica-archivio', 1)
richiesta.onupgradeneeded = () => {
  const db = richiesta.result
  db.createObjectStore('contatti', { keyPath: 'id', autoIncrement: true })
}
richiesta.onsuccess = () => {
  const db = richiesta.result
  console.log([...db.objectStoreNames].join(','))
  db.close()
}
```

```uscita
contatti
```

## Creare un indice {#idb-indice}
sintassi: archivio.createIndex(nome, campo, { unique })
cosa: Un indice permette di cercare per un campo diverso dalla chiave; con `unique: true` impedisce i doppioni.
cerca: createIndex indice index unique ricerca campo secondario chiave
livello: avanzato
vedi: dom.idb-indice-cerca

```js
const richiesta = indexedDB.open('rubrica-indice', 1)
richiesta.onupgradeneeded = () => {
  const archivio = richiesta.result.createObjectStore('contatti', { keyPath: 'id' })
  archivio.createIndex('per_citta', 'citta')
  archivio.createIndex('per_email', 'email', { unique: true })
}
richiesta.onsuccess = () => {
  const archivio = richiesta.result.transaction('contatti').objectStore('contatti')
  console.log([...archivio.indexNames].join(','))
}
```

```uscita
per_citta,per_email
```

## Aggiungere un record {#idb-add}
sintassi: archivio.add(oggetto)
cosa: Inserisce un nuovo oggetto e restituisce la sua chiave; se la chiave esiste già fallisce con `ConstraintError`.
cerca: add aggiungere inserire record oggetto insert create autoIncrement chiave
livello: medio
vedi: dom.idb-put

Per scrivere serve una transazione `readwrite`.

```js
const chiedi = (richiesta) => new Promise((ok, no) => {
  richiesta.onsuccess = () => ok(richiesta.result)
  richiesta.onerror = () => no(richiesta.error)
})
const apertura = indexedDB.open('rubrica-add', 1)
apertura.onupgradeneeded = () => apertura.result.createObjectStore('contatti', { keyPath: 'id', autoIncrement: true })
const db = await chiedi(apertura)
const archivio = db.transaction('contatti', 'readwrite').objectStore('contatti')
const id = await chiedi(archivio.add({ nome: 'Anna', citta: 'Roma' }))
console.log(id)
```

```uscita
1
```

## Aggiungere o aggiornare un record {#idb-put}
sintassi: archivio.put(oggetto)
cosa: Inserisce l’oggetto, oppure sostituisce quello che ha la stessa chiave: è il modo normale di salvare e modificare.
cerca: put aggiornare modificare upsert sostituire salvare record update
livello: medio
vedi: dom.idb-add

```js
const chiedi = (richiesta) => new Promise((ok, no) => {
  richiesta.onsuccess = () => ok(richiesta.result)
  richiesta.onerror = () => no(richiesta.error)
})
const apertura = indexedDB.open('rubrica-put', 1)
apertura.onupgradeneeded = () => apertura.result.createObjectStore('contatti', { keyPath: 'email' })
const db = await chiedi(apertura)
const archivio = db.transaction('contatti', 'readwrite').objectStore('contatti')
await chiedi(archivio.put({ email: 'anna@example.com', nome: 'Anna' }))
await chiedi(archivio.put({ email: 'anna@example.com', nome: 'Anna Bianchi' }))
console.log(await chiedi(archivio.count()))
console.log((await chiedi(archivio.get('anna@example.com'))).nome)
```

```uscita
1
Anna Bianchi
```

## Leggere un record per chiave {#idb-get}
sintassi: archivio.get(chiave)
cosa: Restituisce l’oggetto con quella chiave, oppure `undefined` se non esiste.
cerca: get leggere record chiave trovare oggetto cercare per id
livello: medio
vedi: dom.idb-get-all

```js
const chiedi = (richiesta) => new Promise((ok, no) => {
  richiesta.onsuccess = () => ok(richiesta.result)
  richiesta.onerror = () => no(richiesta.error)
})
const apertura = indexedDB.open('rubrica-get', 1)
apertura.onupgradeneeded = () => {
  const archivio = apertura.result.createObjectStore('contatti', { keyPath: 'id' })
  archivio.put({ id: 1, nome: 'Anna' })
  archivio.put({ id: 2, nome: 'Marco' })
}
const db = await chiedi(apertura)
const archivio = db.transaction('contatti').objectStore('contatti')
console.log((await chiedi(archivio.get(2))).nome)
console.log(await chiedi(archivio.get(9)))
```

```uscita
Marco
undefined
```

## Eliminare uno o tutti i record {#idb-delete}
sintassi: archivio.delete(chiave) / archivio.clear()
cosa: `delete` toglie il record con quella chiave; `clear` svuota l’archivio ma lascia indici e struttura.
cerca: delete clear eliminare cancellare svuotare record rimuovere archivio
livello: medio
vedi: dom.idb-cancella-db

```js
const chiedi = (richiesta) => new Promise((ok, no) => {
  richiesta.onsuccess = () => ok(richiesta.result)
  richiesta.onerror = () => no(richiesta.error)
})
const apertura = indexedDB.open('rubrica-delete', 1)
apertura.onupgradeneeded = () => apertura.result.createObjectStore('contatti', { keyPath: 'id' })
const db = await chiedi(apertura)
const archivio = db.transaction('contatti', 'readwrite').objectStore('contatti')
await chiedi(archivio.put({ id: 1, nome: 'Anna' }))
await chiedi(archivio.put({ id: 2, nome: 'Marco' }))
await chiedi(archivio.delete(1))
console.log(await chiedi(archivio.count()))
await chiedi(archivio.clear())
console.log(await chiedi(archivio.count()))
```

```uscita
1
0
```

## Leggere tutti i record {#idb-get-all}
sintassi: archivio.getAll(intervallo, massimo)
cosa: Restituisce un array con tutti gli oggetti, in ordine di chiave; `getAllKeys` dà solo le chiavi e il secondo argomento limita il numero.
cerca: getAll getAllKeys leggere tutti elenco lista record array limite
livello: medio
vedi: dom.idb-get, dom.idb-cursore

```js
const chiedi = (richiesta) => new Promise((ok, no) => {
  richiesta.onsuccess = () => ok(richiesta.result)
  richiesta.onerror = () => no(richiesta.error)
})
const apertura = indexedDB.open('rubrica-getall', 1)
apertura.onupgradeneeded = () => {
  const archivio = apertura.result.createObjectStore('contatti', { keyPath: 'id', autoIncrement: true })
  for (const nome of ['Anna', 'Marco', 'Giulia']) archivio.add({ nome })
}
const db = await chiedi(apertura)
const archivio = db.transaction('contatti').objectStore('contatti')
console.log((await chiedi(archivio.getAll())).map((contatto) => contatto.nome).join(', '))
console.log((await chiedi(archivio.getAll(null, 2))).length)
console.log((await chiedi(archivio.getAllKeys())).join(','))
```

```uscita
Anna, Marco, Giulia
2
1,2,3
```

## Contare i record {#idb-conta}
sintassi: archivio.count(intervallo) / indice.count(valore)
cosa: Conta i record dell’archivio, oppure quelli che hanno un certo valore in un indice, senza leggerli.
cerca: count contare numero record indice quanti totale
livello: avanzato
vedi: dom.idb-indice

```js
const chiedi = (richiesta) => new Promise((ok, no) => {
  richiesta.onsuccess = () => ok(richiesta.result)
  richiesta.onerror = () => no(richiesta.error)
})
const apertura = indexedDB.open('rubrica-conta', 1)
apertura.onupgradeneeded = () => {
  const archivio = apertura.result.createObjectStore('contatti', { keyPath: 'id' })
  archivio.createIndex('per_citta', 'citta')
  for (const [id, citta] of [[1, 'Roma'], [2, 'Milano'], [3, 'Roma']]) archivio.put({ id, citta })
}
const db = await chiedi(apertura)
const archivio = db.transaction('contatti').objectStore('contatti')
console.log(await chiedi(archivio.count()), await chiedi(archivio.index('per_citta').count('Roma')))
```

```uscita
3 2
```

## Cercare con un indice {#idb-indice-cerca}
sintassi: archivio.index(nome).getAll(valore)
cosa: Cerca per il campo indicizzato: `getAll(valore)` dà tutti i record con quel valore, `get(valore)` solo il primo.
cerca: index getAll get cercare ricerca indice campo filtro per città where
livello: avanzato
vedi: dom.idb-indice, dom.idb-range

```js
const chiedi = (richiesta) => new Promise((ok, no) => {
  richiesta.onsuccess = () => ok(richiesta.result)
  richiesta.onerror = () => no(richiesta.error)
})
const apertura = indexedDB.open('rubrica-cerca', 1)
apertura.onupgradeneeded = () => {
  const archivio = apertura.result.createObjectStore('contatti', { keyPath: 'id' })
  archivio.createIndex('per_citta', 'citta')
  for (const [id, nome, citta] of [[1, 'Anna', 'Roma'], [2, 'Marco', 'Milano'], [3, 'Davide', 'Roma']]) archivio.put({ id, nome, citta })
}
const db = await chiedi(apertura)
const indice = db.transaction('contatti').objectStore('contatti').index('per_citta')
console.log((await chiedi(indice.getAll('Roma'))).map((contatto) => contatto.nome).join(', '))
```

```uscita
Anna, Davide
```

## Cercare in un intervallo di chiavi {#idb-range}
sintassi: IDBKeyRange.bound(minimo, massimo)
cosa: Un intervallo limita la ricerca: `bound` tra due estremi, `lowerBound` da un valore in su, `upperBound` fino a un valore.
cerca: IDBKeyRange bound lowerBound upperBound intervallo range fra tra chiavi
livello: avanzato
vedi: dom.idb-get-all

Nei metodi `bound` gli estremi sono inclusi, a meno di passare `true` come terzo e quarto argomento.

```js
const chiedi = (richiesta) => new Promise((ok, no) => {
  richiesta.onsuccess = () => ok(richiesta.result)
  richiesta.onerror = () => no(richiesta.error)
})
const apertura = indexedDB.open('rubrica-range', 1)
apertura.onupgradeneeded = () => {
  const archivio = apertura.result.createObjectStore('contatti', { keyPath: 'id' })
  const nomi = ['Anna', 'Marco', 'Giulia', 'Luca', 'Sara']
  nomi.forEach((nome, i) => archivio.put({ id: i + 1, nome }))
}
const db = await chiedi(apertura)
const archivio = db.transaction('contatti').objectStore('contatti')
console.log((await chiedi(archivio.getAll(IDBKeyRange.bound(2, 4)))).map((contatto) => contatto.nome).join(', '))
console.log((await chiedi(archivio.getAll(IDBKeyRange.lowerBound(4)))).length)
```

```uscita
Marco, Giulia, Luca
2
```

## Scorrere i record con un cursore {#idb-cursore}
sintassi: archivio.openCursor() / cursore.continue()
cosa: Il cursore legge un record alla volta: a ogni `onsuccess` hai quello corrente, `continue()` passa al successivo, `null` segna la fine.
cerca: openCursor cursor continue scorrere iterare record uno alla volta grandi archivi
livello: avanzato
vedi: dom.idb-get-all

Con tanti record il cursore evita di caricarli tutti in memoria, a differenza di `getAll`.

```js
const apertura = indexedDB.open('rubrica-cursore', 1)
apertura.onupgradeneeded = () => {
  const archivio = apertura.result.createObjectStore('contatti', { keyPath: 'id' })
  archivio.put({ id: 1, nome: 'Anna' })
  archivio.put({ id: 2, nome: 'Marco' })
}
apertura.onsuccess = () => {
  const scorri = apertura.result.transaction('contatti').objectStore('contatti').openCursor()
  scorri.onsuccess = () => {
    const cursore = scorri.result
    if (!cursore) return console.log('fine')
    console.log(cursore.key, cursore.value.nome)
    cursore.continue()
  }
}
```

```uscita
1 Anna
2 Marco
fine
```

## Aspettare che la transazione sia completa {#idb-transazione-fine}
sintassi: transazione.oncomplete = () => { … }
cosa: Le operazioni di una transazione sono salvate davvero solo quando scatta `complete`; prima possono ancora essere annullate.
cerca: transaction oncomplete transazione completa salvate commit attendere fine
livello: medio
vedi: dom.idb-transazione-annulla

Il successo di una singola richiesta non è sufficiente: aspetta `complete` prima di dire all’utente «salvato».

```js
const apertura = indexedDB.open('rubrica-completa', 1)
apertura.onupgradeneeded = () => apertura.result.createObjectStore('contatti', { keyPath: 'id' })
apertura.onsuccess = () => {
  const db = apertura.result
  const transazione = db.transaction('contatti', 'readwrite')
  transazione.objectStore('contatti').add({ id: 1, nome: 'Anna' })
  transazione.objectStore('contatti').add({ id: 2, nome: 'Marco' })
  transazione.oncomplete = () => {
    console.log('Salvati entrambi')
    db.close()
  }
}
```

```uscita
Salvati entrambi
```

## Annullare una transazione {#idb-transazione-annulla}
sintassi: transazione.abort()
cosa: Una transazione è tutto o niente: con `abort()` nessuna delle sue modifiche viene salvata, anche se erano già riuscite.
cerca: abort annullare rollback transazione atomica tutto o niente errore
livello: avanzato
vedi: dom.idb-transazione-fine

Se una richiesta fallisce e non gestisci l’errore, il browser annulla da solo l’intera transazione.

```js
const chiedi = (richiesta) => new Promise((ok, no) => {
  richiesta.onsuccess = () => ok(richiesta.result)
  richiesta.onerror = () => no(richiesta.error)
})
const apertura = indexedDB.open('rubrica-annulla', 1)
apertura.onupgradeneeded = () => apertura.result.createObjectStore('contatti', { keyPath: 'id' })
const db = await chiedi(apertura)
const scrittura = db.transaction('contatti', 'readwrite')
scrittura.objectStore('contatti').add({ id: 1, nome: 'Anna' })
scrittura.abort()
const lettura = db.transaction('contatti').objectStore('contatti')
console.log(await chiedi(lettura.count()))
```

```uscita
0
```

## Usare IndexedDB con le promesse {#idb-promessa}
sintassi: new Promise((ok, no) => { richiesta.onsuccess = … })
cosa: Avvolgi la richiesta in una promessa per usare `await`: una piccola funzione evita la catena di callback.
cerca: promise promessa await wrapper async idb callback semplificare
livello: medio
vedi: dom.idb-apri

Per un uso quotidiano esistono librerie sottili come `idb`, che fanno la stessa cosa.

```js
function apriDb(nome, versione, aggiorna) {
  return new Promise((ok, no) => {
    const richiesta = indexedDB.open(nome, versione)
    richiesta.onupgradeneeded = () => aggiorna(richiesta.result)
    richiesta.onsuccess = () => ok(richiesta.result)
    richiesta.onerror = () => no(richiesta.error)
  })
}
const db = await apriDb('rubrica-promessa', 1, (nuovo) => {
  nuovo.createObjectStore('contatti', { keyPath: 'id' })
})
console.log(db.name, [...db.objectStoreNames].join(','))
db.close()
```

```uscita
rubrica-promessa contatti
```

## Cambiare la struttura con una nuova versione {#idb-versione}
sintassi: indexedDB.open(nome, nuovaVersione)
cosa: Aprire con un numero di versione più alto fa scattare `onupgradeneeded`, dove `oldVersion` dice da dove si parte.
cerca: versione upgrade oldVersion newVersion migrazione schema aggiornare struttura
livello: avanzato
vedi: dom.idb-upgrade

Chiudi le connessioni aperte in altre schede (`db.onversionchange`), altrimenti l’aggiornamento resta bloccato.

```js
function apri(versione) {
  return new Promise((ok) => {
    const richiesta = indexedDB.open('rubrica-versione', versione)
    richiesta.onupgradeneeded = (evento) => console.log(`da ${evento.oldVersion} a ${evento.newVersion}`)
    richiesta.onsuccess = () => ok(richiesta.result)
  })
}
const primo = await apri(1)
primo.close()
const secondo = await apri(2)
secondo.close()
```

```uscita
da 0 a 1
da 1 a 2
```

## Eliminare un intero database {#idb-cancella-db}
sintassi: indexedDB.deleteDatabase(nome)
cosa: Cancella il database con tutti i suoi archivi; se una connessione è ancora aperta l’operazione resta in attesa.
cerca: deleteDatabase cancellare eliminare database reset azzerare indexedDB
livello: medio
vedi: dom.idb-delete

```js
const apertura = indexedDB.open('rubrica-elimina', 1)
apertura.onsuccess = () => {
  apertura.result.close()
  const cancella = indexedDB.deleteDatabase('rubrica-elimina')
  cancella.onsuccess = () => console.log('eliminato')
  cancella.onblocked = () => console.log('bloccato')
}
```

```uscita
eliminato
```
