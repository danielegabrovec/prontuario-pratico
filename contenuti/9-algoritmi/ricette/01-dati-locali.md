---
argomento: dati-locali
titolo: Dati locali e piccoli database
intro: Salvare e interrogare dati sul computer di chi usa il programma: IndexedDB nel browser, SQLite in Node, archivi in memoria con JSON, impostazioni e cache.
---

## JavaScript: creare e gestire un database IndexedDB {#dati-indexeddb-rubrica}
tipo: ricetta
cosa: Una rubrica salvata nel browser: apri con versione, crea indici, aggiungi, cerca, elenca in ordine, modifica, elimina, esporta e importa in JSON.
cerca: indexeddb database browser salvare dati offline crud objectStore createIndex cursore onupgradeneeded
livello: medio
vedi: dom.idb-apri, dom.idb-upgrade, dom.idb-indice, dom.idb-indice-cerca, dom.idb-cursore, dom.idb-transazione-fine, dom.idb-promessa, dom.idb-versione

IndexedDB parla con eventi: avvolgi ogni richiesta in una Promise una volta sola e il resto del codice diventa una serie di `await`. Le funzioni `apriDatabase`, `aggiungi`, `cerca`… si copiano così come sono in un altro progetto.

### 1. Trasformare una richiesta in Promise
cosa: Ogni operazione restituisce una `IDBRequest`: `onsuccess` dà il risultato, `onerror` l’errore.

```js
function promessa(richiesta) {
  return new Promise((risolvi, rifiuta) => {
    richiesta.onsuccess = () => risolvi(richiesta.result)
    richiesta.onerror = () => rifiuta(richiesta.error)
  })
}
```

### 2. Aprire il database e creare archivio e indici
cosa: La struttura si cambia solo in `onupgradeneeded`: una funzione per versione, e si eseguono quelle fra `oldVersion` e `newVersion`.

```js
const migrazioni = [
  (db) => {
    const contatti = db.createObjectStore('contatti', { keyPath: 'id', autoIncrement: true })
    contatti.createIndex('perCognome', 'cognome')
    contatti.createIndex('perCitta', 'citta')
  },
]
const richiesta = indexedDB.open('rubrica', migrazioni.length)
richiesta.onupgradeneeded = (evento) => {
  for (let v = evento.oldVersion; v < evento.newVersion; v++) migrazioni[v](richiesta.result, richiesta.transaction)
}
```

### 3. Aggiungere, leggere, aggiornare, eliminare
cosa: Una transazione per operazione: `add` rifiuta una chiave già usata, `put` inserisce o sostituisce.

```js
const archivio = (db, modo = 'readonly') => db.transaction('contatti', modo).objectStore('contatti')
const aggiungi = (db, contatto) => promessa(archivio(db, 'readwrite').add(contatto))
const leggi = (db, id) => promessa(archivio(db).get(id))
const aggiorna = (db, contatto) => promessa(archivio(db, 'readwrite').put(contatto))
const elimina = (db, id) => promessa(archivio(db, 'readwrite').delete(id))
```

### 4. Cercare con un indice
cosa: `index(nome).getAll(valore)` restituisce tutti i record con quel valore, senza scorrere l’intero archivio.

```js
const cerca = (db, indice, valore) => promessa(archivio(db).index(indice).getAll(valore))
```

### 5. Elencare in ordine con un cursore
cosa: Il cursore di un indice visita i record ordinati per quel campo; `continue()` passa al successivo. Il frammento sta dentro una Promise: vedi `elenca` nel Completo.

```js
const richiesta = archivio(db).index('perCognome').openCursor()
richiesta.onsuccess = () => {
  const cursore = richiesta.result
  if (!cursore) return risolvi(risultati)
  risultati.push(cursore.value)
  cursore.continue()
}
```

### 6. Più operazioni in una sola transazione
cosa: Dentro la stessa transazione le scritture riescono tutte o nessuna; si aspetta `oncomplete`, non il singolo `onsuccess`. Il frammento è la funzione `transazione` del Completo.

```js
const tx = db.transaction('contatti', 'readwrite')
lavoro(tx.objectStore('contatti'))
tx.oncomplete = () => risolvi()
tx.onabort = () => rifiuta(tx.error)
```

### 7. Esportare e importare in JSON
cosa: `getAll()` dà l’intero archivio da serializzare; per importare svuoti e reinserisci con `put` nella stessa transazione.

```js
const esporta = async (db) => JSON.stringify(await promessa(archivio(db).getAll()))

const importa = (db, json) => transazione(db, (store) => {
  store.clear()
  for (const c of JSON.parse(json)) store.put(c)
})
```

### 8. Passare a una nuova versione
cosa: Aggiungi una funzione in fondo alle migrazioni e i dati restano; con `onversionchange` le altre schede chiudono la loro connessione e non bloccano l’aggiornamento.

```js
const migrazioni = [
  (db) => { /* versione 1: archivio e indici */ },
  (db, tx) => tx.objectStore('contatti').createIndex('perEmail', 'email', { unique: true }),
]
db.onversionchange = () => db.close()
```

### Completo

```js
function promessa(richiesta) {
  return new Promise((risolvi, rifiuta) => {
    richiesta.onsuccess = () => risolvi(richiesta.result)
    richiesta.onerror = () => rifiuta(richiesta.error)
  })
}

// Una funzione per versione: la posizione + 1 è il numero di versione
const migrazioni = [
  (db) => {
    const contatti = db.createObjectStore('contatti', { keyPath: 'id', autoIncrement: true })
    contatti.createIndex('perCognome', 'cognome')
    contatti.createIndex('perCitta', 'citta')
  },
  (db, tx) => tx.objectStore('contatti').createIndex('perEmail', 'email', { unique: true }),
]

function apriDatabase(nome, versione = migrazioni.length) {
  const richiesta = indexedDB.open(nome, versione)
  richiesta.onupgradeneeded = (evento) => {
    for (let v = evento.oldVersion; v < evento.newVersion; v++) migrazioni[v](richiesta.result, richiesta.transaction)
  }
  // Un’altra scheda tiene aperta la versione vecchia: qui si aspetta, in un’app vera avvisa l’utente
  richiesta.onblocked = () => {}
  return promessa(richiesta).then((db) => {
    db.onversionchange = () => db.close()
    return db
  })
}

const archivio = (db, modo = 'readonly') => db.transaction('contatti', modo).objectStore('contatti')
const aggiungi = (db, contatto) => promessa(archivio(db, 'readwrite').add(contatto))
const leggi = (db, id) => promessa(archivio(db).get(id))
const aggiorna = (db, contatto) => promessa(archivio(db, 'readwrite').put(contatto))
const elimina = (db, id) => promessa(archivio(db, 'readwrite').delete(id))
const conta = (db) => promessa(archivio(db).count())
const cerca = (db, indice, valore) => promessa(archivio(db).index(indice).getAll(valore))

function elenca(db, indice) {
  return new Promise((risolvi, rifiuta) => {
    const risultati = []
    const richiesta = archivio(db).index(indice).openCursor()
    richiesta.onsuccess = () => {
      const cursore = richiesta.result
      if (!cursore) return risolvi(risultati)
      risultati.push(cursore.value)
      cursore.continue()
    }
    richiesta.onerror = () => rifiuta(richiesta.error)
  })
}

function transazione(db, lavoro) {
  return new Promise((risolvi, rifiuta) => {
    const tx = db.transaction('contatti', 'readwrite')
    lavoro(tx.objectStore('contatti'))
    tx.oncomplete = () => risolvi()
    tx.onabort = () => rifiuta(tx.error)
  })
}

const esporta = async (db) => JSON.stringify(await promessa(archivio(db).getAll()))

function importa(db, json) {
  const contatti = JSON.parse(json)
  return transazione(db, (store) => {
    store.clear()
    for (const c of contatti) store.put(c)
  })
}

const nomi = (elenco) => elenco.map((c) => c.nome).join(', ')

// Riparti da zero: così l’esempio si può eseguire più volte
await promessa(indexedDB.deleteDatabase('rubrica'))

// Come una vecchia versione dell’app: database alla versione 1
let db = await apriDatabase('rubrica', 1)
await transazione(db, (store) => {
  store.add({ nome: 'Anna', cognome: 'Bianchi', citta: 'Roma', email: 'anna@example.com' })
  store.add({ nome: 'Marco', cognome: 'Conti', citta: 'Milano', email: 'marco@example.com' })
  store.add({ nome: 'Giulia', cognome: 'Amato', citta: 'Torino', email: 'giulia@example.com' })
})
const id = await aggiungi(db, { nome: 'Luca', cognome: 'Ferri', citta: 'Milano', email: 'luca@example.com' })
console.log('Nuovo id:', id)
console.log('Id 1:', (await leggi(db, 1)).nome)
console.log('A Milano:', nomi(await cerca(db, 'perCitta', 'Milano')))
console.log('Per cognome:', nomi(await elenca(db, 'perCognome')))

const marco = await leggi(db, 2)
await aggiorna(db, { ...marco, citta: 'Bologna' })
await elimina(db, 3)
console.log('Contatti:', await conta(db))

// L’app aggiornata apre l’ultima versione: indice unico sulle email, i dati restano
db.close()
db = await apriDatabase('rubrica')
try {
  await aggiungi(db, { nome: 'Anna', cognome: 'Rossi', citta: 'Roma', email: 'anna@example.com' })
} catch (errore) {
  console.log('Email doppia rifiutata:', errore.name)
}

const copia = await esporta(db)
await transazione(db, (store) => store.clear())
console.log('Dopo lo svuotamento:', await conta(db))
await importa(db, copia)
const tutti = await elenca(db, 'perCognome')
console.log('Dopo l’importazione:', tutti.map((c) => `${c.nome} (${c.citta})`).join(', '))
db.close()
```

```uscita
Nuovo id: 4
Id 1: Anna
A Milano: Marco, Luca
Per cognome: Giulia, Anna, Marco, Luca
Contatti: 3
Email doppia rifiutata: ConstraintError
Dopo lo svuotamento: 0
Dopo l’importazione: Anna (Roma), Marco (Bologna), Luca (Milano)
```

## JavaScript: creare e gestire un database in Node {#dati-node-sqlite-rubrica}
tipo: ricetta
cosa: Una rubrica in SQLite con `node:sqlite`, senza pacchetti: tabelle, migrazioni con `PRAGMA user_version`, query preparate, transazioni, CRUD, ricerca ed esportazione.
cerca: node:sqlite DatabaseSync sqlite crud migrazioni prepare transazione user_version esportare json
livello: medio
vedi: node.sqlite-apri, node.sqlite-run, node.sqlite-nominati, node.sqlite-transazione-funzione, node.sqlite-migrazioni

`DatabaseSync` è sincrono: niente `await`, e le query preparate si riusano quante volte vuoi. Con un nome di file il database resta su disco; `:memory:` sparisce alla chiusura.

### 1. Aprire il database
cosa: Il file viene creato se manca; le chiavi esterne in SQLite vanno accese a ogni apertura.

```js
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync('rubrica.db')
db.exec('PRAGMA foreign_keys = ON')
```

### 2. Scrivere le migrazioni
cosa: Un array di passi in ordine: la posizione più uno è la versione dello schema. Non si modifica un passo già usato, se ne aggiunge uno nuovo.

```js
const migrazioni = [
  `CREATE TABLE gruppi (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
   CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT,
     citta TEXT, gruppo_id INTEGER REFERENCES gruppi (id))`,
  'ALTER TABLE contatti ADD COLUMN email TEXT',
]
```

### 3. Applicare solo le migrazioni mancanti
cosa: `PRAGMA user_version` conserva nel file il numero dell’ultima migrazione fatta.

```js
const { user_version: attuale } = db.prepare('PRAGMA user_version').get()
for (let v = attuale; v < migrazioni.length; v++) {
  inTransazione(() => {
    db.exec(migrazioni[v])
    db.exec(`PRAGMA user_version = ${v + 1}`)
  })
}
```

### 4. Raggruppare le scritture in una transazione
cosa: `BEGIN` e `COMMIT` attorno al lavoro, `ROLLBACK` se qualcosa va storto: o tutto o niente.

```js
function inTransazione(lavoro) {
  db.exec('BEGIN')
  try {
    const risultato = lavoro()
    db.exec('COMMIT')
    return risultato
  } catch (errore) {
    db.exec('ROLLBACK')
    throw errore
  }
}
```

### 5. Preparare le query una volta sola
cosa: I parametri `:nome` tengono i valori fuori dal testo SQL: niente iniezioni e niente apici da sistemare.

```js
const inserisci = db.prepare('INSERT INTO contatti (nome, cognome, citta, email, gruppo_id) VALUES (:nome, :cognome, :citta, :email, :gruppo)')
const { lastInsertRowid } = inserisci.run({ nome: 'Anna', cognome: 'Bianchi', citta: 'Roma', email: 'anna@example.com', gruppo: 1 })
```

### 6. Cercare, aggiornare, eliminare
cosa: `get` restituisce una riga, `all` tutte; `run` dice quante righe ha toccato in `changes`.

```js
const cerca = db.prepare('SELECT nome, cognome FROM contatti WHERE nome LIKE :t OR cognome LIKE :t ORDER BY cognome')
console.log(cerca.all({ t: '%an%' }))
```

### 7. Esportare in JSON
cosa: Le righe sono oggetti semplici: `JSON.stringify` le scrive su file così come sono.

```js
writeFileSync('rubrica.json', JSON.stringify(db.prepare('SELECT * FROM contatti').all(), null, 2))
```

### Completo

```js
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, writeFileSync } from 'node:fs'

const migrazioni = [
  `CREATE TABLE gruppi (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
   CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT,
     citta TEXT, gruppo_id INTEGER REFERENCES gruppi (id))`,
  'ALTER TABLE contatti ADD COLUMN email TEXT',
  'CREATE INDEX contatti_cognome ON contatti (cognome)',
]

function apri(file) {
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON')
  return db
}

function inTransazione(db, lavoro) {
  db.exec('BEGIN')
  try {
    const risultato = lavoro()
    db.exec('COMMIT')
    return risultato
  } catch (errore) {
    db.exec('ROLLBACK')
    throw errore
  }
}

function migra(db) {
  const { user_version: attuale } = db.prepare('PRAGMA user_version').get()
  for (let v = attuale; v < migrazioni.length; v++) {
    inTransazione(db, () => {
      db.exec(migrazioni[v])
      db.exec(`PRAGMA user_version = ${v + 1}`)
    })
  }
  return { da: attuale, a: migrazioni.length }
}

const db = apri('rubrica.db')
console.log('Migrazioni:', migra(db))
console.log('Seconda volta:', migra(db))

const q = {
  gruppo: db.prepare('INSERT INTO gruppi (nome) VALUES (?)'),
  inserisci: db.prepare('INSERT INTO contatti (nome, cognome, citta, email, gruppo_id) VALUES (:nome, :cognome, :citta, :email, :gruppo)'),
  perId: db.prepare('SELECT id, nome, cognome, citta FROM contatti WHERE id = ?'),
  cerca: db.prepare('SELECT nome, cognome FROM contatti WHERE nome LIKE :t OR cognome LIKE :t ORDER BY cognome'),
  sposta: db.prepare('UPDATE contatti SET citta = ? WHERE id = ?'),
  elimina: db.prepare('DELETE FROM contatti WHERE id = ?'),
  perGruppo: db.prepare(`SELECT g.nome AS gruppo, COUNT(c.id) AS quanti FROM gruppi g
    LEFT JOIN contatti c ON c.gruppo_id = g.id GROUP BY g.id ORDER BY g.id`),
}

// Inserimento di più righe: una transazione sola è anche molto più veloce
inTransazione(db, () => {
  for (const nome of ['Famiglia', 'Amici', 'Lavoro']) q.gruppo.run(nome)
  const contatti = [
    { nome: 'Anna', cognome: 'Bianchi', citta: 'Roma', email: 'anna@example.com', gruppo: 1 },
    { nome: 'Marco', cognome: 'Conti', citta: 'Milano', email: 'marco@example.com', gruppo: 3 },
    { nome: 'Giulia', cognome: 'Amato', citta: 'Torino', email: 'giulia@example.com', gruppo: 2 },
    { nome: 'Luca', cognome: 'Ferri', citta: 'Milano', email: 'luca@example.com', gruppo: 3 },
  ]
  for (const c of contatti) q.inserisci.run(c)
})

const { lastInsertRowid } = q.inserisci.run({ nome: 'Sara', cognome: 'Bruni', citta: null, email: 'sara@example.com', gruppo: 2 })
console.log('Nuovo id:', lastInsertRowid)
console.log('Id 2:', { ...q.perId.get(2) })
console.log('Cerca «ar»:', q.cerca.all({ t: '%ar%' }).map((r) => `${r.nome} ${r.cognome}`))
console.log('Spostati:', q.sposta.run('Bologna', 2).changes)
console.log('Eliminati:', q.elimina.run(3).changes)

// Una transazione che fallisce non lascia tracce
try {
  inTransazione(db, () => {
    q.inserisci.run({ nome: 'Paolo', cognome: 'Galli', citta: 'Napoli', email: null, gruppo: 1 })
    q.inserisci.run({ nome: 'Elena', cognome: 'Costa', citta: 'Bologna', email: null, gruppo: 9 })
  })
} catch (errore) {
  console.log('Annullata:', errore.message)
}
console.log('Per gruppo:', q.perGruppo.all().map((r) => `${r.gruppo} ${r.quanti}`).join(', '))

writeFileSync('rubrica.json', JSON.stringify(db.prepare('SELECT * FROM contatti ORDER BY id').all(), null, 2))
db.close()
const esportati = JSON.parse(readFileSync('rubrica.json', 'utf8'))
console.log('Esportati:', esportati.length, 'contatti, il primo è', esportati[0].nome)
```

```uscita
Migrazioni: { da: 0, a: 3 }
Seconda volta: { da: 3, a: 3 }
Nuovo id: 5
Id 2: { id: 2, nome: 'Marco', cognome: 'Conti', citta: 'Milano' }
Cerca «ar»: [ 'Sara Bruni', 'Marco Conti' ]
Spostati: 1
Eliminati: 1
Annullata: FOREIGN KEY constraint failed
Per gruppo: Famiglia 1, Amici 1, Lavoro 2
Esportati: 4 contatti, il primo è Anna
```

## JavaScript: database in memoria con indici e JSON {#dati-archivio-memoria}
tipo: ricetta
cosa: Una classe `Archivio` con id automatici, inserisci, trova, aggiorna, elimina, indici per le ricerche veloci, query con filtro e ordine, salvataggio e caricamento da file JSON.
cerca: classe store Map indice crud query filtro ordinamento persistenza autoincrement
livello: medio
vedi: js.indice-per-id, node.file-json-scrivi, node.file-json-leggi

Va bene fino a qualche migliaio di record: tutto sta in memoria e il file JSON si riscrive a ogni salvataggio. Oltre, passa a SQLite (ricetta precedente).

### 1. Tenere i record in una Map per id
cosa: Una `Map` dà accesso diretto per id e ricorda l’ordine di inserimento; il contatore privato genera gli id.

```js
class Archivio {
  #righe = new Map()
  #indici = new Map()
  #prossimoId = 1
}
```

### 2. Costruire gli indici
cosa: Per ogni campo indicizzato, una `Map` da valore a insieme di id: trovare «tutti quelli di Milano» non scorre più l’intero archivio.

```js
#indicizza(record) {
  for (const [campo, indice] of this.#indici) {
    if (!indice.has(record[campo])) indice.set(record[campo], new Set())
    indice.get(record[campo]).add(record.id)
  }
}
```

### 3. Inserire, aggiornare, eliminare
cosa: Ogni modifica toglie il record dagli indici con i valori vecchi e lo rimette con quelli nuovi.

```js
aggiorna(id, modifiche) {
  const vecchio = this.#righe.get(id)
  if (!vecchio) return null
  this.#togliDagliIndici(vecchio)
  const nuovo = { ...vecchio, ...modifiche, id }
  this.#righe.set(id, nuovo)
  this.#indicizza(nuovo)
  return nuovo
}
```

### 4. Cercare con l’indice o con un filtro
cosa: `trovaPer` usa l’indice se c’è; `cerca` accetta un filtro, un campo per l’ordine e un limite.

```js
cerca({ filtro = () => true, ordina, limite = Infinity } = {}) {
  const risultati = [...this.#righe.values()].filter(filtro)
  if (ordina) risultati.sort((a, b) => String(a[ordina]).localeCompare(String(b[ordina]), 'it'))
  return risultati.slice(0, limite)
}
```

### 5. Salvare e ricaricare da JSON
cosa: Si salvano le righe e il prossimo id; gli indici non si salvano, si ricostruiscono al caricamento.

```js
salva(file) {
  writeFileSync(file, JSON.stringify({ prossimoId: this.#prossimoId, righe: [...this.#righe.values()] }))
}
```

### Completo

```js
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

class Archivio {
  #righe = new Map()
  #indici = new Map()
  #prossimoId = 1

  constructor(campiIndicizzati = []) {
    for (const campo of campiIndicizzati) this.#indici.set(campo, new Map())
  }

  #indicizza(record) {
    for (const [campo, indice] of this.#indici) {
      if (!indice.has(record[campo])) indice.set(record[campo], new Set())
      indice.get(record[campo]).add(record.id)
    }
  }

  #togliDagliIndici(record) {
    for (const [campo, indice] of this.#indici) {
      const ids = indice.get(record[campo])
      ids?.delete(record.id)
      if (ids?.size === 0) indice.delete(record[campo])
    }
  }

  get dimensione() { return this.#righe.size }

  inserisci(dati) {
    const record = { ...dati, id: this.#prossimoId++ }
    this.#righe.set(record.id, record)
    this.#indicizza(record)
    return record
  }

  trova(id) { return this.#righe.get(id) ?? null }

  aggiorna(id, modifiche) {
    const vecchio = this.#righe.get(id)
    if (!vecchio) return null
    this.#togliDagliIndici(vecchio)
    const nuovo = { ...vecchio, ...modifiche, id }
    this.#righe.set(id, nuovo)
    this.#indicizza(nuovo)
    return nuovo
  }

  elimina(id) {
    const record = this.#righe.get(id)
    if (!record) return false
    this.#togliDagliIndici(record)
    return this.#righe.delete(id)
  }

  trovaPer(campo, valore) {
    const indice = this.#indici.get(campo)
    if (indice) return [...(indice.get(valore) ?? [])].map((id) => this.#righe.get(id))
    return [...this.#righe.values()].filter((r) => r[campo] === valore)
  }

  cerca({ filtro = () => true, ordina, limite = Infinity } = {}) {
    const risultati = [...this.#righe.values()].filter(filtro)
    if (ordina) risultati.sort((a, b) => String(a[ordina]).localeCompare(String(b[ordina]), 'it'))
    return risultati.slice(0, limite)
  }

  salva(file) {
    const dati = { prossimoId: this.#prossimoId, righe: [...this.#righe.values()] }
    writeFileSync(file, JSON.stringify(dati, null, 2))
  }

  static carica(file, campiIndicizzati) {
    const archivio = new Archivio(campiIndicizzati)
    if (!existsSync(file)) return archivio
    const dati = JSON.parse(readFileSync(file, 'utf8'))
    for (const record of dati.righe) {
      archivio.#righe.set(record.id, record)
      archivio.#indicizza(record)
    }
    archivio.#prossimoId = dati.prossimoId
    return archivio
  }
}

const nomi = (elenco) => elenco.map((c) => c.nome).join(', ')

const rubrica = Archivio.carica('rubrica.json', ['citta', 'gruppo'])
for (const c of [
  { nome: 'Anna', cognome: 'Bianchi', citta: 'Roma', gruppo: 'Famiglia', nato: 1990 },
  { nome: 'Marco', cognome: 'Conti', citta: 'Milano', gruppo: 'Lavoro', nato: 1985 },
  { nome: 'Giulia', cognome: 'Amato', citta: 'Torino', gruppo: 'Amici', nato: 1998 },
  { nome: 'Luca', cognome: 'Ferri', citta: 'Milano', gruppo: 'Lavoro', nato: 1979 },
  { nome: 'Davide', cognome: 'Marini', citta: 'Roma', gruppo: null, nato: 1993 },
]) rubrica.inserisci(c)

console.log('Id 3:', rubrica.trova(3).nome)
console.log('A Milano:', nomi(rubrica.trovaPer('citta', 'Milano')))
console.log('Nati dopo il 1988, per cognome:', nomi(rubrica.cerca({ filtro: (c) => c.nato > 1988, ordina: 'cognome' })))

rubrica.aggiorna(2, { citta: 'Bologna' })
rubrica.elimina(5)
console.log('A Milano dopo lo spostamento:', nomi(rubrica.trovaPer('citta', 'Milano')))
rubrica.salva('rubrica.json')

const riaperta = Archivio.carica('rubrica.json', ['citta', 'gruppo'])
const nuovo = riaperta.inserisci({ nome: 'Sara', cognome: 'Bruni', citta: null, gruppo: 'Amici', nato: null })
console.log('Riaperta:', riaperta.dimensione, 'contatti, nuovo id', nuovo.id)
console.log('Gruppo Amici:', nomi(riaperta.trovaPer('gruppo', 'Amici')))
```

```uscita
Id 3: Giulia
A Milano: Marco, Luca
Nati dopo il 1988, per cognome: Giulia, Anna, Davide
A Milano dopo lo spostamento: Luca
Riaperta: 5 contatti, nuovo id 6
Gruppo Amici: Giulia, Sara
```

## JavaScript: salvare impostazioni con versione {#dati-impostazioni-versione}
tipo: ricetta
cosa: Preferenze dell’utente in `localStorage` che sopravvivono agli aggiornamenti dell’app: valori predefiniti, migrazioni dalla vecchia forma, dati rovinati, archivio pieno.
cerca: localStorage preferenze settings migrazione schema predefiniti json quota storage
livello: base
vedi: dom.storage-json, dom.storage-errore, dom.storage-evento

Il numero di versione salvato insieme ai dati dice quali migrazioni servono: senza, un campo rinominato in una nuova versione dell’app fa perdere le scelte dell’utente.

### 1. Definire i valori predefiniti
cosa: Valgono al primo avvio e riempiono i campi aggiunti dopo; la versione è il numero di migrazioni più uno.

```js
const PREDEFINITE = { tema: 'chiaro', lingua: 'it', perPagina: 20, notifiche: { email: true, suono: false } }
const VERSIONE = migrazioni.length + 1
```

### 2. Scrivere una migrazione per ogni cambio
cosa: Ogni funzione riceve i dati nella forma vecchia e li restituisce in quella successiva.

```js
const migrazioni = [
  ({ scuro, ...resto }) => ({ ...resto, tema: scuro ? 'scuro' : 'chiaro' }),
  ({ avvisi, ...resto }) => ({ ...resto, notifiche: { email: avvisi ?? true, suono: false } }),
]
```

### 3. Leggere in modo difensivo
cosa: Un JSON rovinato o un valore strano non deve bloccare l’app: si torna ai predefiniti.

```js
let salvate = null
try {
  salvate = JSON.parse(localStorage.getItem(CHIAVE))
} catch {
  console.log('Dati illeggibili: uso i predefiniti')
}
```

### 4. Migrare e completare
cosa: Si applicano le migrazioni mancanti, poi i predefiniti riempiono i buchi anche negli oggetti annidati.

```js
let { versione = 1, ...dati } = salvate
for (; versione < VERSIONE; versione++) dati = migrazioni[versione - 1](dati)
return { ...PREDEFINITE, ...dati, notifiche: { ...PREDEFINITE.notifiche, ...dati.notifiche } }
```

### 5. Salvare con la versione attuale
cosa: `setItem` può lanciare `QuotaExceededError` o un errore di sicurezza: si intercetta e l’app continua.

```js
try {
  localStorage.setItem(CHIAVE, JSON.stringify({ versione: VERSIONE, ...impostazioni }))
} catch (errore) {
  console.log('Impossibile salvare:', errore.name)
}
```

### 6. Seguire i cambi delle altre schede
cosa: L’evento `storage` arriva nelle altre schede aperte sullo stesso sito, non in quella che ha scritto.

```js
window.addEventListener('storage', (evento) => {
  if (evento.key === CHIAVE) applica(leggiImpostazioni())
})
```

### Completo

```js
const CHIAVE = 'impostazioni'
const PREDEFINITE = { tema: 'chiaro', lingua: 'it', perPagina: 20, notifiche: { email: true, suono: false } }

// migrazioni[0] porta dalla versione 1 alla 2, migrazioni[1] dalla 2 alla 3…
const migrazioni = [
  // 2: il booleano «scuro» diventa «tema»
  ({ scuro, ...resto }) => ({ ...resto, tema: scuro ? 'scuro' : 'chiaro' }),
  // 3: «avvisi» diventa un gruppo di notifiche
  ({ avvisi, ...resto }) => ({ ...resto, notifiche: { email: avvisi ?? true, suono: false } }),
]
const VERSIONE = migrazioni.length + 1

function leggiImpostazioni() {
  let salvate = null
  try {
    salvate = JSON.parse(localStorage.getItem(CHIAVE))
  } catch {
    console.log('Dati illeggibili: uso i predefiniti')
  }
  if (!salvate || typeof salvate !== 'object') return structuredClone(PREDEFINITE)
  let { versione = 1, ...dati } = salvate
  for (; versione < VERSIONE; versione++) dati = migrazioni[versione - 1](dati)
  return { ...PREDEFINITE, ...dati, notifiche: { ...PREDEFINITE.notifiche, ...dati.notifiche } }
}

function salvaImpostazioni(impostazioni) {
  try {
    localStorage.setItem(CHIAVE, JSON.stringify({ versione: VERSIONE, ...impostazioni }))
    return true
  } catch (errore) {
    console.log('Impossibile salvare:', errore.name)
    return false
  }
}

function cambiaImpostazioni(modifiche) {
  const nuove = { ...leggiImpostazioni(), ...modifiche }
  salvaImpostazioni(nuove)
  return nuove
}

function applica(impostazioni) {
  document.documentElement.dataset.tema = impostazioni.tema
  document.documentElement.lang = impostazioni.lingua
}

window.addEventListener('storage', (evento) => {
  if (evento.key === CHIAVE) applica(leggiImpostazioni())
})

// Primo avvio: niente di salvato
console.log('Primo avvio:', leggiImpostazioni())

// Dati lasciati dalla versione 1 dell’app
localStorage.setItem(CHIAVE, JSON.stringify({ scuro: true, lingua: 'en', avvisi: false }))
const migrate = leggiImpostazioni()
console.log('Dalla versione 1:', migrate)
applica(migrate)
console.log('Pagina:', document.documentElement.dataset.tema, document.documentElement.lang)

// Una modifica viene salvata nella forma nuova
cambiaImpostazioni({ perPagina: 50 })
console.log('Salvato:', localStorage.getItem(CHIAVE))

// Dati rovinati
localStorage.setItem(CHIAVE, '{rotto')
console.log('Tema:', leggiImpostazioni().tema)
```

```uscita
Primo avvio: {"tema":"chiaro","lingua":"it","perPagina":20,"notifiche":{"email":true,"suono":false}}
Dalla versione 1: {"tema":"scuro","lingua":"en","perPagina":20,"notifiche":{"email":false,"suono":false}}
Pagina: scuro en
Salvato: {"versione":3,"tema":"scuro","lingua":"en","perPagina":50,"notifiche":{"email":false,"suono":false}}
Dati illeggibili: uso i predefiniti
Tema: chiaro
```

## React: sincronizzare lo stato con localStorage {#dati-react-localstorage}
tipo: ricetta
cosa: Un hook `useLocalStorage` che si usa come `useState` ma ricorda il valore fra un caricamento e l’altro e segue le altre schede.
cerca: hook personalizzato useState persistente preferiti salvare browser storage evento ssr
livello: base
vedi: react.hook-localstorage, react.stato-iniziale-pigro, react.effetto-evento-finestra

Durante il disegno sul server (Next.js, test) `localStorage` non esiste: l’hook restituisce il valore iniziale e legge quello salvato solo nel browser.

### 1. Leggere il valore salvato una volta sola
cosa: L’inizializzatore pigro di `useState` legge `localStorage` solo al primo disegno, non a ogni aggiornamento.

```jsx
const [valore, setValore] = useState(() => leggi(chiave, iniziale))
```

### 2. Proteggere la lettura
cosa: Fuori dal browser, o con un JSON rovinato, si usa il valore iniziale.

```jsx
function leggi(chiave, iniziale) {
  if (typeof window === 'undefined') return iniziale
  try {
    const salvato = localStorage.getItem(chiave)
    return salvato === null ? iniziale : JSON.parse(salvato)
  } catch {
    return iniziale
  }
}
```

### 3. Salvare a ogni cambio
cosa: Un effetto con `[chiave, valore]` fra le dipendenze scrive dopo ogni aggiornamento dello stato.

```jsx
useEffect(() => {
  localStorage.setItem(chiave, JSON.stringify(valore))
}, [chiave, valore])
```

### 4. Ascoltare le altre schede
cosa: L’evento `storage` porta il nuovo testo in `newValue`; l’effetto toglie l’ascoltatore quando il componente sparisce.

```jsx
useEffect(() => {
  function suCambio(evento) {
    if (evento.key === chiave) setValore(evento.newValue === null ? iniziale.current : JSON.parse(evento.newValue))
  }
  window.addEventListener('storage', suCambio)
  return () => window.removeEventListener('storage', suCambio)
}, [chiave])
```

### 5. Usarlo come useState
cosa: Restituisce la stessa coppia `[valore, set]`, quindi accetta anche la forma con funzione.

```jsx
const [preferiti, setPreferiti] = useLocalStorage('preferiti', [1])
setPreferiti((prima) => [...prima, 3])
```

### Completo

```jsx
import { useEffect, useRef, useState } from 'react'

function leggi(chiave, iniziale) {
  if (typeof window === 'undefined') return iniziale
  try {
    const salvato = localStorage.getItem(chiave)
    return salvato === null ? iniziale : JSON.parse(salvato)
  } catch {
    return iniziale
  }
}

export function useLocalStorage(chiave, valoreIniziale) {
  const iniziale = useRef(valoreIniziale)
  const [valore, setValore] = useState(() => leggi(chiave, valoreIniziale))

  useEffect(() => {
    try {
      localStorage.setItem(chiave, JSON.stringify(valore))
    } catch {
      // archivio pieno o bloccato: il valore resta comunque nello stato
    }
  }, [chiave, valore])

  useEffect(() => {
    function suCambio(evento) {
      if (evento.key !== chiave) return
      setValore(evento.newValue === null ? iniziale.current : JSON.parse(evento.newValue))
    }
    window.addEventListener('storage', suCambio)
    return () => window.removeEventListener('storage', suCambio)
  }, [chiave])

  return [valore, setValore]
}

const contatti = [
  { id: 1, nome: 'Anna Bianchi' },
  { id: 2, nome: 'Marco Conti' },
  { id: 3, nome: 'Giulia Amato' },
]

export default function Preferiti() {
  const [preferiti, setPreferiti] = useLocalStorage('preferiti', [1, 3])
  const [soloPreferiti, setSoloPreferiti] = useLocalStorage('solo-preferiti', false)
  const visibili = soloPreferiti ? contatti.filter((c) => preferiti.includes(c.id)) : contatti

  function alterna(id) {
    setPreferiti((prima) => (prima.includes(id) ? prima.filter((x) => x !== id) : [...prima, id]))
  }

  return (
    <section>
      <label>
        <input type="checkbox" checked={soloPreferiti} onChange={(e) => setSoloPreferiti(e.target.checked)} />
        Solo preferiti
      </label>
      <ul>
        {visibili.map((c) => (
          <li key={c.id}>
            <button type="button" aria-pressed={preferiti.includes(c.id)} onClick={() => alterna(c.id)}>
              {preferiti.includes(c.id) ? '★' : '☆'}
            </button>
            {c.nome}
          </li>
        ))}
      </ul>
      <p>{preferiti.length} preferiti</p>
    </section>
  )
}
```

```uscita
<section><label><input type="checkbox"/>Solo preferiti</label><ul><li><button type="button" aria-pressed="true">★</button>Anna Bianchi</li><li><button type="button" aria-pressed="false">☆</button>Marco Conti</li><li><button type="button" aria-pressed="true">★</button>Giulia Amato</li></ul><p>2 preferiti</p></section>
```

## JavaScript: tenere una cache con scadenza {#dati-cache-scadenza}
tipo: ricetta
cosa: Una cache che dimentica i valori dopo un tempo, tiene al massimo N voci (esce la meno usata) e unisce le richieste uguali che arrivano insieme.
cerca: ttl lru memoize scadenza expire Map promessa richieste doppie orologio
livello: medio
vedi: js.promise-all, js.indice-per-id, ricette.prestazioni-cache-lru-js

L’orologio passato da fuori (`adesso`) rende la cache provabile: nel programma vero resta `Date.now`, nella prova lo fai avanzare a mano.

### 1. Salvare valore e scadenza
cosa: Ogni voce ricorda quando scade; la `Map` tiene l’ordine di inserimento, che serve per sapere quale è la meno usata.

```js
scrivi(chiave, valore, durata = this.durata) {
  this.#voci.delete(chiave)
  this.#voci.set(chiave, { valore, scade: this.adesso() + durata })
}
```

### 2. Leggere solo se non è scaduta
cosa: Una voce scaduta viene tolta; una valida viene rimessa in fondo, perché è appena stata usata.

```js
const voce = this.#voci.get(chiave)
if (!voce) return undefined
if (voce.scade <= this.adesso()) {
  this.#voci.delete(chiave)
  return undefined
}
```

### 3. Limitare le voci
cosa: Oltre il massimo esce la prima chiave della `Map`, cioè quella usata meno di recente.

```js
if (this.#voci.size > this.massimo) this.#voci.delete(this.#voci.keys().next().value)
```

### 4. Calcolare una volta sola
cosa: `ricorda` mette in cache la Promise, non il risultato: due richieste uguali e contemporanee aspettano lo stesso lavoro.

```js
const promessa = calcola().catch((errore) => {
  this.#voci.delete(chiave)
  throw errore
})
this.scrivi(chiave, promessa)
```

### Completo

```js
class CacheConScadenza {
  #voci = new Map()

  constructor({ durata = 60_000, massimo = 100, adesso = Date.now } = {}) {
    this.durata = durata
    this.massimo = massimo
    this.adesso = adesso
  }

  get dimensione() { return this.#voci.size }

  leggi(chiave) {
    const voce = this.#voci.get(chiave)
    if (!voce) return undefined
    if (voce.scade <= this.adesso()) {
      this.#voci.delete(chiave)
      return undefined
    }
    this.#voci.delete(chiave)
    this.#voci.set(chiave, voce)
    return voce.valore
  }

  scrivi(chiave, valore, durata = this.durata) {
    this.#voci.delete(chiave)
    this.#voci.set(chiave, { valore, scade: this.adesso() + durata })
    if (this.#voci.size > this.massimo) this.#voci.delete(this.#voci.keys().next().value)
  }

  async ricorda(chiave, calcola) {
    const trovato = this.leggi(chiave)
    if (trovato !== undefined) return trovato
    const promessa = calcola().catch((errore) => {
      this.#voci.delete(chiave) // un errore non resta in cache
      throw errore
    })
    this.scrivi(chiave, promessa)
    return promessa
  }
}

// Orologio finto per la prova: avanza solo quando lo dico io
let ora = 0
const cache = new CacheConScadenza({ durata: 1000, massimo: 2, adesso: () => ora })

let chiamate = 0
async function caricaContatto(id) {
  chiamate++
  await new Promise((fatto) => setTimeout(fatto, 10))
  return { id, nome: ['Anna', 'Marco', 'Giulia'][id - 1] }
}
const contatto = (id) => cache.ricorda(`contatto:${id}`, () => caricaContatto(id))

const [a, b] = await Promise.all([contatto(1), contatto(1)])
console.log('Insieme:', a.nome, b.nome, '- chiamate:', chiamate)

ora = 500
await contatto(1)
console.log('Dopo 0,5 s - chiamate:', chiamate)

ora = 1500
await contatto(1)
console.log('Dopo 1,5 s - chiamate:', chiamate)

await contatto(2)
await contatto(3)
console.log('Voci:', cache.dimensione, '- contatto 1 ancora in cache:', cache.leggi('contatto:1') !== undefined)

try {
  await cache.ricorda('rotto', async () => { throw new Error('rete non disponibile') })
} catch (errore) {
  console.log('Errore:', errore.message, '- in cache:', cache.leggi('rotto') !== undefined)
}
```

```uscita
Insieme: Anna Anna - chiamate: 1
Dopo 0,5 s - chiamate: 1
Dopo 1,5 s - chiamate: 2
Voci: 2 - contatto 1 ancora in cache: false
Errore: rete non disponibile - in cache: false
```

## Python: database in memoria con dataclass e JSON {#dati-python-dataclass-json}
tipo: ricetta
cosa: Una rubrica fatta di `@dataclass` con id automatici, ricerca per campi, modifiche controllate e salvataggio sicuro su un file JSON.
cerca: dataclass asdict replace json crud rubrica pathlib os.replace salvare caricare
livello: base
vedi: py.dataclass-base, py.dataclass-asdict, py.json-file-scrivi, py.json-file-leggi

`dataclasses.replace` crea una copia con i campi cambiati e rifiuta i nomi che non esistono: un errore di battitura non aggiunge campi a caso.

### 1. Descrivere il record
cosa: Una `@dataclass` dà costruttore, confronto e stampa leggibile; i campi facoltativi hanno un valore predefinito.

```python
@dataclass
class Contatto:
    nome: str
    cognome: str
    citta: str | None = None
    email: str | None = None
    preferito: bool = False
    id: int = 0
```

### 2. Dare gli id in automatico
cosa: La rubrica tiene un dizionario id → contatto e il prossimo numero da usare.

```python
def aggiungi(self, contatto):
    nuovo = replace(contatto, id=self.prossimo_id)
    self.contatti[nuovo.id] = nuovo
    self.prossimo_id += 1
    return nuovo
```

### 3. Cercare per campi
cosa: I criteri arrivano come argomenti con nome e si confrontano con `getattr`.

```python
def cerca(self, ordina="cognome", **criteri):
    trovati = [c for c in self.contatti.values()
               if all(getattr(c, k) == v for k, v in criteri.items())]
    return sorted(trovati, key=lambda c: getattr(c, ordina) or "")
```

### 4. Salvare senza rischi
cosa: Si scrive un file temporaneo e lo si sostituisce con `os.replace`: se il programma si ferma a metà, il file vecchio resta intatto.

```python
temporaneo = self.percorso.with_suffix(".tmp")
temporaneo.write_text(json.dumps(dati, ensure_ascii=False, indent=2), encoding="utf-8")
os.replace(temporaneo, self.percorso)
```

### 5. Ricaricare
cosa: Ogni dizionario del JSON torna un `Contatto` con `Contatto(**dati)`.

```python
self.contatti = {c["id"]: Contatto(**c) for c in dati["contatti"]}
```

### Completo

```python
import json
import os
from dataclasses import asdict, dataclass, replace
from pathlib import Path


@dataclass
class Contatto:
    nome: str
    cognome: str
    citta: str | None = None
    email: str | None = None
    preferito: bool = False
    id: int = 0


class Rubrica:
    def __init__(self, percorso):
        self.percorso = Path(percorso)
        self.contatti: dict[int, Contatto] = {}
        self.prossimo_id = 1
        if self.percorso.exists():
            self.carica()

    def aggiungi(self, contatto: Contatto) -> Contatto:
        nuovo = replace(contatto, id=self.prossimo_id)
        self.contatti[nuovo.id] = nuovo
        self.prossimo_id += 1
        return nuovo

    def trova(self, id: int) -> Contatto | None:
        return self.contatti.get(id)

    def cerca(self, ordina="cognome", **criteri) -> list[Contatto]:
        trovati = [
            c for c in self.contatti.values()
            if all(getattr(c, campo) == valore for campo, valore in criteri.items())
        ]
        return sorted(trovati, key=lambda c: getattr(c, ordina) or "")

    def aggiorna(self, id: int, **modifiche) -> Contatto:
        aggiornato = replace(self.contatti[id], **modifiche)
        self.contatti[id] = aggiornato
        return aggiornato

    def elimina(self, id: int) -> bool:
        return self.contatti.pop(id, None) is not None

    def salva(self) -> None:
        dati = {
            "prossimo_id": self.prossimo_id,
            "contatti": [asdict(c) for c in self.contatti.values()],
        }
        temporaneo = self.percorso.with_suffix(".tmp")
        temporaneo.write_text(json.dumps(dati, ensure_ascii=False, indent=2), encoding="utf-8")
        os.replace(temporaneo, self.percorso)

    def carica(self) -> None:
        dati = json.loads(self.percorso.read_text(encoding="utf-8"))
        self.prossimo_id = dati["prossimo_id"]
        self.contatti = {c["id"]: Contatto(**c) for c in dati["contatti"]}


rubrica = Rubrica("rubrica.json")
for contatto in [
    Contatto("Anna", "Bianchi", "Roma", "anna@example.com", preferito=True),
    Contatto("Marco", "Conti", "Milano", "marco@example.com"),
    Contatto("Giulia", "Amato", "Torino", "giulia@example.com", preferito=True),
    Contatto("Luca", "Ferri", "Milano", "luca@example.com"),
]:
    rubrica.aggiungi(contatto)

print(rubrica.trova(2))
print("A Milano:", [c.nome for c in rubrica.cerca(citta="Milano")])
print("Preferiti:", [c.nome for c in rubrica.cerca(preferito=True, ordina="nome")])

rubrica.aggiorna(2, citta="Bologna")
rubrica.elimina(3)
try:
    rubrica.aggiorna(1, telefono="333 000 0101")
except TypeError:
    print("Campo sconosciuto: telefono")
rubrica.salva()

riaperta = Rubrica("rubrica.json")
nuovo = riaperta.aggiungi(Contatto("Sara", "Bruni", email="sara@example.com"))
print("Riaperta:", len(riaperta.contatti), "contatti, nuovo id", nuovo.id)
print("Marco ora vive a", riaperta.trova(2).citta)
```

```uscita
Contatto(nome='Marco', cognome='Conti', citta='Milano', email='marco@example.com', preferito=False, id=2)
A Milano: ['Marco', 'Luca']
Preferiti: ['Anna', 'Giulia']
Campo sconosciuto: telefono
Riaperta: 4 contatti, nuovo id 5
Marco ora vive a Bologna
```

## Python: salvare oggetti su disco con shelve {#dati-python-shelve}
tipo: ricetta
cosa: Un dizionario che resta su disco: chiavi di testo e valori Python qualsiasi, senza scrivere SQL né convertire in JSON.
cerca: shelve dbm pickle dizionario persistente chiave valore writeback key value
livello: base
vedi: py.dataclass-base

`shelve` usa `pickle`: apri solo file creati da te, perché un file preparato da altri può eseguire codice quando lo leggi.

### 1. Aprire e scrivere
cosa: `shelve.open` crea i file se mancano; si usa come un dizionario e `with` lo chiude salvando tutto.

```python
with shelve.open("rubrica") as db:
    db["anna"] = Contatto("Anna Bianchi", "Roma", [12, 7])
```

### 2. Modificare un oggetto letto
cosa: Senza `writeback` quello che leggi è una copia: dopo averla cambiata va riassegnata alla chiave.

```python
marco = db["marco"]
marco.chiamate.append(18)
db["marco"] = marco
```

### 3. Leggere, cercare, eliminare
cosa: Funzionano `in`, `get` con riserva, `del`, `len` e `keys` come in un dizionario.

```python
print("giulia" in db, db.get("giulia", "nessuno"))
del db["anna"]
```

### 4. Lasciar salvare in automatico
cosa: Con `writeback=True` gli oggetti letti restano in memoria e vengono riscritti alla chiusura: comodo, ma usa più memoria.

```python
with shelve.open("rubrica", writeback=True) as db:
    db["marco"].chiamate.append(1)
```

### Completo

```python
import shelve
from dataclasses import dataclass


@dataclass
class Contatto:
    nome: str
    citta: str
    chiamate: list[int]


with shelve.open("rubrica") as db:
    db["anna"] = Contatto("Anna Bianchi", "Roma", [12, 7])
    db["marco"] = Contatto("Marco Conti", "Milano", [4])

with shelve.open("rubrica") as db:
    marco = db["marco"]
    marco.chiamate.append(18)
    db["marco"] = marco
    print(sorted(db.keys()))
    print(db["marco"])
    print("giulia" in db, db.get("giulia", "nessuno"))
    del db["anna"]
    print("Rimasti:", len(db))

with shelve.open("rubrica", writeback=True) as db:
    db["marco"].chiamate.append(1)

with shelve.open("rubrica", flag="r") as db:
    totale = sum(db["marco"].chiamate)
    print("Minuti di Marco:", db["marco"].chiamate, "totale", totale)
```

```uscita
['anna', 'marco']
Contatto(nome='Marco Conti', citta='Milano', chiamate=[4, 18])
False nessuno
Rimasti: 1
Minuti di Marco: [4, 18, 1] totale 23
```

## Node: salvare un file JSON senza rovinarlo {#dati-json-atomico}
tipo: ricetta
cosa: Scritture che non lasciano mai un file a metà: file temporaneo, `sync`, `rename`; una coda per le scritture contemporanee e una lettura che sopravvive a un file rovinato.
cerca: atomico rename fsync temporaneo corrotto coda scritture concorrenti fs/promises
livello: avanzato
vedi: node.file-json-scrivi, node.file-json-leggi, node.file-rename, node.file-errore-codice

`writeFile` sullo stesso file apre, tronca e riscrive: se il programma si ferma in quel momento resta un JSON a metà. `rename` invece sostituisce il file in un colpo solo.

### 1. Scrivere su un file temporaneo
cosa: Il nome temporaneo sta nella stessa cartella, così `rename` non deve copiare fra dischi diversi.

```js
const temporaneo = `${file}.${process.pid}.tmp`
const handle = await open(temporaneo, 'w')
await handle.writeFile(JSON.stringify(dati, null, 2))
```

### 2. Forzare la scrittura sul disco
cosa: `sync()` aspetta che i byte siano davvero sul disco e non solo nella memoria del sistema.

```js
await handle.sync()
await handle.close()
```

### 3. Sostituire il file vecchio
cosa: `rename` rimpiazza il file di destinazione: chi legge trova il contenuto vecchio o quello nuovo, mai un misto.

```js
await rename(temporaneo, file)
```

### 4. Mettere in fila le scritture
cosa: Due salvataggi contemporanei userebbero lo stesso temporaneo: una catena di Promise li esegue uno dopo l’altro.

```js
let coda = Promise.resolve()
const salva = (dati) => {
  const lavoro = coda.then(() => scriviJsonSicuro(file, dati))
  coda = lavoro.catch(() => {})
  return lavoro
}
```

### 5. Leggere con un piano di riserva
cosa: File assente → valore di riserva; JSON rovinato → il file viene messo da parte con un altro nome e si riparte.

```js
if (errore.code === 'ENOENT') return riserva
if (errore instanceof SyntaxError) {
  await rename(file, `${file}.rotto`)
  return riserva
}
```

### Completo

```js
import { existsSync } from 'node:fs'
import { open, readFile, rename, writeFile } from 'node:fs/promises'

async function scriviJsonSicuro(file, dati) {
  const temporaneo = `${file}.${process.pid}.tmp`
  const handle = await open(temporaneo, 'w')
  try {
    await handle.writeFile(JSON.stringify(dati, null, 2))
    await handle.sync()
  } finally {
    await handle.close()
  }
  await rename(temporaneo, file)
}

function creaSalvataggio(file) {
  let coda = Promise.resolve()
  return (dati) => {
    const lavoro = coda.then(() => scriviJsonSicuro(file, dati))
    coda = lavoro.catch(() => {}) // un errore non blocca le scritture successive
    return lavoro
  }
}

async function leggiJson(file, riserva) {
  try {
    return JSON.parse(await readFile(file, 'utf8'))
  } catch (errore) {
    if (errore.code === 'ENOENT') return riserva
    if (errore instanceof SyntaxError) {
      await rename(file, `${file}.rotto`) // la copia serve per capire che cosa è successo
      return riserva
    }
    throw errore
  }
}

const vuota = { versione: 0, contatti: [] }
console.log('All’avvio:', await leggiJson('rubrica.json', vuota))

const salva = creaSalvataggio('rubrica.json')
const contatti = ['Anna', 'Marco', 'Giulia']
await Promise.all(contatti.map((_, i) =>
  salva({ versione: i + 1, contatti: contatti.slice(0, i + 1) }),
))
console.log('Dopo tre salvataggi insieme:', await leggiJson('rubrica.json', vuota))

// Un file rovinato da un altro programma
await writeFile('rubrica.json', '{"versione": 4, "contatti": [')
console.log('File rovinato:', await leggiJson('rubrica.json', vuota))
console.log('Copia messa da parte:', existsSync('rubrica.json.rotto'))
```

```uscita
All’avvio: { versione: 0, contatti: [] }
Dopo tre salvataggi insieme: { versione: 3, contatti: [ 'Anna', 'Marco', 'Giulia' ] }
File rovinato: { versione: 0, contatti: [] }
Copia messa da parte: true
```

## C#: salvare e caricare dati in un file JSON {#dati-csharp-json}
tipo: ricetta
cosa: Una rubrica di `record` salvata con `System.Text.Json`: caricamento con riserva, aggiunta con id automatico, modifica con `with`, salvataggio sicuro.
cerca: System.Text.Json JsonSerializer record serializzare deserializzare WriteIndented camelCase File.Move
livello: base
vedi: cs.file-json, cs.record-valore, cs.file-sposta

Nelle app a file singolo di .NET 10 la serializzazione per riflessione è spenta: la riga `#:property PublishAot=false` la riaccende (in un progetto normale non serve).

### 1. Descrivere i dati
cosa: Un `record` posizionale per il contatto, una classe con proprietà per l’intero file.

```csharp
record Contatto(int Id, string Nome, string Cognome, string? Citta, bool Preferito = false);

class Rubrica
{
    public List<Contatto> Contatti { get; set; } = [];
    public int ProssimoId { get; set; } = 1;
}
```

### 2. Scegliere le opzioni
cosa: `JsonSerializerDefaults.Web` scrive i nomi in camelCase; `WriteIndented` rende il file leggibile.

```csharp
var opzioni = new JsonSerializerOptions(JsonSerializerDefaults.Web) { WriteIndented = true };
```

### 3. Caricare con riserva
cosa: Se il file non c’è si parte da una rubrica vuota.

```csharp
static Rubrica Carica(string file, JsonSerializerOptions opzioni) =>
    File.Exists(file)
        ? JsonSerializer.Deserialize<Rubrica>(File.ReadAllText(file), opzioni) ?? new Rubrica()
        : new Rubrica();
```

### 4. Modificare un record
cosa: I record non si cambiano: `with` crea una copia con i campi nuovi, che prende il posto della vecchia nella lista.

```csharp
var i = rubrica.Contatti.FindIndex(c => c.Id == 2);
rubrica.Contatti[i] = rubrica.Contatti[i] with { Citta = "Bologna" };
```

### 5. Salvare in modo sicuro
cosa: Scrivi un temporaneo e sostituisci l’originale con `File.Move(…, overwrite: true)`.

```csharp
File.WriteAllText(file + ".tmp", JsonSerializer.Serialize(rubrica, opzioni));
File.Move(file + ".tmp", file, overwrite: true);
```

### Completo

```csharp
#:property PublishAot=false

using System.Text.Json;

const string file = "rubrica.json";
var opzioni = new JsonSerializerOptions(JsonSerializerDefaults.Web) { WriteIndented = true };

var rubrica = Carica(file, opzioni);
Console.WriteLine($"All'avvio: {rubrica.Contatti.Count} contatti");

rubrica.Aggiungi("Anna", "Bianchi", "Roma", preferito: true);
rubrica.Aggiungi("Marco", "Conti", "Milano");
rubrica.Aggiungi("Giulia", "Amato", "Torino");

var i = rubrica.Contatti.FindIndex(c => c.Id == 2);
rubrica.Contatti[i] = rubrica.Contatti[i] with { Citta = "Bologna" };
rubrica.Contatti.RemoveAll(c => c.Id == 3);
Salva(file, rubrica, opzioni);

var riaperta = Carica(file, opzioni);
var sara = riaperta.Aggiungi("Sara", "Bruni", null);
Console.WriteLine($"Riaperta: {riaperta.Contatti.Count} contatti, nuovo id {sara.Id}");
foreach (var c in riaperta.Contatti)
    Console.WriteLine($"  {c.Id} {c.Nome} {c.Cognome} ({c.Citta ?? "città sconosciuta"}){(c.Preferito ? " *" : "")}");

var primaRiga = File.ReadLines(file).Skip(1).First().Trim();
Console.WriteLine($"Nel file: {primaRiga}");

static Rubrica Carica(string file, JsonSerializerOptions opzioni) =>
    File.Exists(file)
        ? JsonSerializer.Deserialize<Rubrica>(File.ReadAllText(file), opzioni) ?? new Rubrica()
        : new Rubrica();

static void Salva(string file, Rubrica rubrica, JsonSerializerOptions opzioni)
{
    var temporaneo = file + ".tmp";
    File.WriteAllText(temporaneo, JsonSerializer.Serialize(rubrica, opzioni));
    File.Move(temporaneo, file, overwrite: true);
}

record Contatto(int Id, string Nome, string Cognome, string? Citta, bool Preferito = false);

class Rubrica
{
    public List<Contatto> Contatti { get; set; } = [];
    public int ProssimoId { get; set; } = 1;

    public Contatto Aggiungi(string nome, string cognome, string? citta, bool preferito = false)
    {
        var nuovo = new Contatto(ProssimoId++, nome, cognome, citta, preferito);
        Contatti.Add(nuovo);
        return nuovo;
    }
}
```

```uscita
All'avvio: 0 contatti
Riaperta: 3 contatti, nuovo id 4
  1 Anna Bianchi (Roma) *
  2 Marco Conti (Bologna)
  4 Sara Bruni (città sconosciuta)
Nel file: "contatti": [
```

## JavaScript: esportare e importare un backup {#dati-esporta-importa}
tipo: ricetta
cosa: Due pulsanti per salvare i dati del browser in un file JSON e ricaricarli da un file scelto, con controllo del formato prima di sovrascrivere.
cerca: backup scaricare file Blob download input file FileReader importare esportare json
livello: base
vedi: dom.scarica-testo, dom.file-input, dom.file-text, dom.file-controlla

Il backup porta con sé un campo `formato` e una versione: all’importazione rifiuti subito i file che non sono tuoi, invece di scoprirlo quando l’app si rompe.

### 1. Preparare il file
cosa: Un `File` nasce da un testo, con nome e tipo; dentro, i dati e le informazioni per riconoscerli.

```js
const dati = { formato: 'rubrica', versione: 1, contatti: leggiRubrica() }
const file = new File([JSON.stringify(dati, null, 2)], 'rubrica.json', { type: 'application/json' })
```

### 2. Farlo scaricare
cosa: Un link temporaneo con `download` e un indirizzo `blob:` avvia il salvataggio; poi l’indirizzo si libera.

```js
const indirizzo = URL.createObjectURL(file)
const link = Object.assign(document.createElement('a'), { href: indirizzo, download: file.name })
link.click()
URL.revokeObjectURL(indirizzo)
```

### 3. Leggere il file scelto
cosa: `file.text()` restituisce il contenuto come Promise; prima si controlla la dimensione, poi si traduce l’errore di `JSON.parse` in un messaggio chiaro.

```js
if (file.size > 5_000_000) throw new Error('File troppo grande')
try {
  dati = JSON.parse(await file.text())
} catch {
  throw new Error('Il file non è un JSON valido')
}
```

### 4. Controllare prima di sovrascrivere
cosa: Si accetta solo il formato atteso e si scartano i contatti senza nome.

```js
if (dati.formato !== 'rubrica' || !Array.isArray(dati.contatti)) throw new Error('Non è un backup della rubrica')
return dati.contatti.filter((c) => typeof c.nome === 'string' && c.nome.trim())
```

### 5. Collegare il campo file
cosa: Dopo la lettura si svuota `value`, così si può scegliere di nuovo lo stesso file.

```js
input.addEventListener('change', async () => {
  if (input.files[0]) stato.textContent = await importa(input.files[0])
  input.value = ''
})
```

### Completo

```html prepara
<button id="esporta" type="button">Esporta</button>
<label>Importa <input id="importa" type="file" accept="application/json,.json"></label>
<p id="stato" role="status"></p>
```

```js
const CHIAVE = 'rubrica'
const stato = document.querySelector('#stato')
const input = document.querySelector('#importa')
const leggiRubrica = () => JSON.parse(localStorage.getItem(CHIAVE) ?? '[]')

function creaBackup() {
  const dati = { formato: 'rubrica', versione: 1, contatti: leggiRubrica() }
  return new File([JSON.stringify(dati, null, 2)], 'rubrica.json', { type: 'application/json' })
}

function scarica(file) {
  const indirizzo = URL.createObjectURL(file)
  const link = Object.assign(document.createElement('a'), { href: indirizzo, download: file.name })
  link.click()
  URL.revokeObjectURL(indirizzo)
}

async function leggiBackup(file) {
  if (file.size > 5_000_000) throw new Error('File troppo grande')
  let dati
  try {
    dati = JSON.parse(await file.text())
  } catch {
    throw new Error('Il file non è un JSON valido')
  }
  if (dati.formato !== 'rubrica' || !Array.isArray(dati.contatti)) throw new Error('Non è un backup della rubrica')
  return dati.contatti.filter((c) => typeof c.nome === 'string' && c.nome.trim())
}

async function importa(file) {
  try {
    const contatti = await leggiBackup(file)
    localStorage.setItem(CHIAVE, JSON.stringify(contatti))
    return `Importati ${contatti.length} contatti`
  } catch (errore) {
    return `Importazione non riuscita: ${errore.message}`
  }
}

document.querySelector('#esporta').addEventListener('click', () => scarica(creaBackup()))
input.addEventListener('change', async () => {
  if (input.files[0]) stato.textContent = await importa(input.files[0])
  input.value = ''
})

// Prova: salvo, esporto, svuoto e reimporto il file appena creato
localStorage.setItem(CHIAVE, JSON.stringify([
  { nome: 'Anna', citta: 'Roma' },
  { nome: 'Marco', citta: 'Milano' },
  { nome: ' ', citta: 'Torino' },
]))
const backup = creaBackup()
console.log('Backup:', backup.name, backup.type)
document.querySelector('#esporta').click()

localStorage.clear()
console.log(await importa(backup))
console.log('Nel browser:', leggiRubrica().map((c) => c.nome).join(', '))

const estraneo = new File(['{"titolo": "Lista della spesa"}'], 'spesa.json', { type: 'application/json' })
console.log(await importa(estraneo))
console.log(await importa(new File(['non è JSON'], 'testo.json')))
```

```uscita
Backup: rubrica.json application/json
Importati 2 contatti
Nel browser: Anna, Marco
Importazione non riuscita: Non è un backup della rubrica
Importazione non riuscita: Il file non è un JSON valido
```

## JavaScript: mettere in coda le modifiche offline {#dati-coda-offline}
tipo: ricetta
cosa: Le modifiche fatte senza rete restano in una coda salvata nel browser e partono da sole, nell’ordine giusto, quando la connessione torna.
cerca: offline online sincronizzazione coda retry localStorage navigator.onLine evento idempotenza
livello: avanzato
vedi: dom.storage-json, js.retry-attesa

Ogni operazione ha un id casuale: se il server la riceve due volte (risposta persa, nuovo tentativo) può riconoscerla e ignorare la copia.

### 1. Salvare la coda nel browser
cosa: La coda vive in `localStorage`, così sopravvive alla chiusura della scheda.

```js
const leggi = () => JSON.parse(localStorage.getItem(chiave) ?? '[]')
const scrivi = (operazioni) => localStorage.setItem(chiave, JSON.stringify(operazioni))
```

### 2. Aggiungere un’operazione
cosa: Prima si salva, poi si prova a inviare: se la pagina si chiude a metà, l’operazione non è persa.

```js
function aggiungi(operazione) {
  scrivi([...leggi(), { id: crypto.randomUUID(), ...operazione }])
  return svuota()
}
```

### 3. Inviare in ordine, una alla volta
cosa: La prima operazione esce dalla coda solo quando il server l’ha accettata; al primo errore ci si ferma.

```js
while (operazioni.length) {
  await invia(operazioni[0])
  operazioni = leggi().slice(1)
  scrivi(operazioni)
}
```

### 4. Evitare due invii insieme
cosa: Un indicatore `inCorso` impedisce che due chiamate a `svuota` mandino le stesse operazioni.

```js
if (inCorso || !navigator.onLine) return
inCorso = true
```

### 5. Ripartire quando torna la rete
cosa: Il browser lancia l’evento `online` sulla finestra quando la connessione torna.

```js
window.addEventListener('online', svuota)
```

### Completo

```js
function creaCoda({ chiave = 'coda-modifiche', invia }) {
  const leggi = () => JSON.parse(localStorage.getItem(chiave) ?? '[]')
  const scrivi = (operazioni) => localStorage.setItem(chiave, JSON.stringify(operazioni))
  let inCorso = false

  async function svuota() {
    if (inCorso || !navigator.onLine) return
    inCorso = true
    try {
      let operazioni = leggi()
      while (operazioni.length) {
        await invia(operazioni[0])
        operazioni = leggi().slice(1)
        scrivi(operazioni)
      }
    } catch (errore) {
      console.log('Riprovo più tardi:', errore.message)
    } finally {
      inCorso = false
    }
  }

  function aggiungi(operazione) {
    scrivi([...leggi(), { id: crypto.randomUUID(), ...operazione }])
    return svuota()
  }

  window.addEventListener('online', svuota)
  return { aggiungi, svuota, inAttesa: () => leggi().length }
}

// Server finto: risponde dopo 5 ms, oppure fallisce se la rete è giù
let reteGiu = true
const ricevute = new Map()
async function invia(operazione) {
  await new Promise((fatto) => setTimeout(fatto, 5))
  if (reteGiu) throw new Error('rete non disponibile')
  ricevute.set(operazione.id, `${operazione.tipo} ${operazione.dati.nome}`)
}

const coda = creaCoda({ invia })
await coda.aggiungi({ tipo: 'crea', dati: { nome: 'Anna' } })
await coda.aggiungi({ tipo: 'modifica', dati: { nome: 'Marco', citta: 'Bologna' } })
console.log('In attesa:', coda.inAttesa())

reteGiu = false
window.dispatchEvent(new Event('online'))
await new Promise((fatto) => setTimeout(fatto, 50))
console.log('Ricevute:', [...ricevute.values()].join(', '))
console.log('In attesa:', coda.inAttesa())
```

```uscita
Riprovo più tardi: rete non disponibile
Riprovo più tardi: rete non disponibile
In attesa: 2
Ricevute: crea Anna, modifica Marco
In attesa: 0
```
