---
argomento: node-mongodb
titolo: Node con MongoDB (driver ufficiale)
intro: Il driver mongodb per Node eseguito su un server vero: connessione, CRUD, upsert, pagine, documenti annidati, testo, aggregazioni, errori, tipi TypeScript e repository.
---

## Collegarsi a MongoDB {#node-mongo-connetti}
sintassi: new MongoClient(uri) · client.db(nome).collection(nome)
cosa: `MongoClient` gestisce da solo un insieme di connessioni. `db()` senza nome usa il database scritto nell’indirizzo; `command({ ping: 1 })` verifica che il server risponda.
cerca: mongodb MongoClient connect uri db collection ping MONGODB_URI collegarsi connettersi driver
concetto: dbcodice.connetti
livello: base
vedi: mongo.driver-connetti, dbcodice.node-pg-apri, dbcodice.py-mongo-connetti

Il client si crea una volta per programma e si riusa: non aprirne uno per ogni richiesta. L’indirizzo, con le credenziali, sta in una variabile d’ambiente.

```js
import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGODB_URI)
await client.connect()
const risposta = await client.db().command({ ping: 1 })
console.log('ping:', risposta.ok)
await client.close()
```

```uscita
ping: 1
```

## Inserire un documento {#node-mongo-inserisci}
sintassi: await collezione.insertOne(documento)
cosa: `insertOne` salva l’oggetto e restituisce `insertedId`, l’`_id` che MongoDB ha generato (un `ObjectId`). La collezione nasce al primo inserimento.
cerca: insertOne insertedId ObjectId acknowledged inserire documento crea collezione scrivere
concetto: dbcodice.inserisci
livello: base
vedi: mongo.driver-insert-one, dbcodice.node-pg-inserisci, dbcodice.py-mongo-inserisci

Il driver aggiunge `_id` all’oggetto che hai passato: se lo riusi per un secondo inserimento ottieni un errore di chiave duplicata.

```js
import { MongoClient, ObjectId } from 'mongodb'

const client = new MongoClient(process.env.MONGODB_URI)
const contatti = client.db().collection('contatti')
const esito = await contatti.insertOne({ nome: 'Chiara', cognome: 'Neri', citta: 'Padova' })
console.log(esito.acknowledged, esito.insertedId instanceof ObjectId)
await client.close()
```

```uscita
true true
```

## Inserire molti documenti insieme {#node-mongo-blocchi}
sintassi: await collezione.insertMany([doc1, doc2, …], { ordered: false })
cosa: `insertMany` manda tutti i documenti in un solo comando. Con `ordered: false` continua anche se uno fallisce; `insertedCount` dice quanti sono entrati.
cerca: insertMany bulk batch molti documenti ordered insertedCount importare caricare dati
concetto: dbcodice.inserisci-blocchi
livello: medio
vedi: dbcodice.node-pg-blocchi, dbcodice.py-mongo-blocchi

Per milioni di documenti dividi in blocchi da qualche migliaio: il driver li spezza già da solo, ma un array enorme occupa memoria.

```js
import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGODB_URI)
const contatti = client.db().collection('contatti')
const esito = await contatti.insertMany([
  { nome: 'Marta', citta: 'Roma' },
  { nome: 'Nicola', citta: 'Milano' },
  { nome: 'Olga', citta: 'Torino' },
], { ordered: false })
console.log(esito.insertedCount)
await client.close()
```

```uscita
3
```

## Leggere i documenti con un filtro {#node-mongo-leggi}
sintassi: await collezione.find(filtro).sort({…}).project({…}).limit(n).toArray()
cosa: `find` restituisce un cursore: lo componi con `sort`, `project` e `limit` e lo trasformi in array con `toArray`. Il filtro è un oggetto, mai testo incollato.
cerca: find filtro sort project limit toArray cursore leggere documenti query proiezione
concetto: dbcodice.interroga
livello: base
vedi: mongo.driver-find, dbcodice.node-pg-tutte, dbcodice.py-mongo-leggi

`project({ _id: 0, nome: 1 })` sceglie i campi: l’`_id` arriva sempre, se non lo escludi.

```js prepara
const { MongoClient: Semina } = await import('mongodb')
const semina = await Semina.connect(process.env.MONGODB_URI)
await semina.db().collection('contatti').insertMany([
  { nome: 'Anna', cognome: 'Bianchi', citta: 'Roma' },
  { nome: 'Marco', cognome: 'Conti', citta: 'Milano' },
  { nome: 'Giulia', cognome: 'Amato', citta: 'Torino' },
  { nome: 'Luca', cognome: 'Ferri', citta: 'Milano' },
  { nome: 'Sara', cognome: 'Bruni', citta: null },
])
await semina.close()
```

```js
import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGODB_URI)
const contatti = client.db().collection('contatti')
const milanesi = await contatti.find({ citta: 'Milano' })
  .sort({ nome: 1 })
  .project({ _id: 0, nome: 1, cognome: 1 })
  .toArray()
console.log(milanesi.map((c) => `${c.nome} ${c.cognome}`))
await client.close()
```

```uscita
[ 'Luca Ferri', 'Marco Conti' ]
```

## Leggere un documento per _id {#node-mongo-per-id}
sintassi: await collezione.findOne({ _id: new ObjectId(testo) })
cosa: `findOne` restituisce il primo documento o `null`. L’`_id` è un `ObjectId`, non un testo: un id che arriva da un URL va convertito con `new ObjectId(testo)`.
cerca: findOne _id ObjectId null non trovato string conversione isValid id da url
concetto: dbcodice.parametri
livello: base
vedi: mongo.driver-find-one, dbcodice.node-pg-per-id, dbcodice.py-mongo-leggi

Un testo che non è un `ObjectId` valido (24 caratteri esadecimali) lancia un errore: controlla prima con `ObjectId.isValid(testo)`.

```js prepara
const { MongoClient: Semina } = await import('mongodb')
const semina = await Semina.connect(process.env.MONGODB_URI)
await semina.db().collection('contatti').insertMany([{ nome: 'Anna' }, { nome: 'Marco' }])
await semina.close()
```

```js
import { MongoClient, ObjectId } from 'mongodb'

const client = new MongoClient(process.env.MONGODB_URI)
const contatti = client.db().collection('contatti')
const anna = await contatti.findOne({ nome: 'Anna' })
const testo = anna._id.toHexString()
console.log((await contatti.findOne({ _id: new ObjectId(testo) })).nome)
console.log(await contatti.findOne({ _id: new ObjectId() }), ObjectId.isValid('abc'))
await client.close()
```

```uscita
Anna
null false
```

## Aggiornare un documento {#node-mongo-aggiorna}
sintassi: await collezione.updateOne(filtro, { $set: { campo: valore } })
cosa: `updateOne` modifica il primo documento trovato. `matchedCount` dice quanti ne ha trovati, `modifiedCount` quanti sono cambiati davvero: un valore identico non conta come modifica.
cerca: updateOne $set $inc matchedCount modifiedCount aggiornare modificare documento update
concetto: dbcodice.aggiorna
livello: base
vedi: mongo.driver-update-one, dbcodice.node-pg-aggiorna, dbcodice.py-mongo-aggiorna

Senza un operatore come `$set` il driver rifiuta il comando: ti evita di sostituire per sbaglio l’intero documento.

```js prepara
const { MongoClient: Semina } = await import('mongodb')
const semina = await Semina.connect(process.env.MONGODB_URI)
await semina.db().collection('contatti').insertMany([{ nome: 'Sara', citta: null }])
await semina.close()
```

```js
import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGODB_URI)
const contatti = client.db().collection('contatti')
const cambia = () => contatti.updateOne({ nome: 'Sara' }, { $set: { citta: 'Napoli' } })
const prima = await cambia()
const seconda = await cambia()
console.log(prima.matchedCount, prima.modifiedCount)
console.log(seconda.matchedCount, seconda.modifiedCount)
await client.close()
```

```uscita
1 1
1 0
```

## Eliminare documenti {#node-mongo-elimina}
sintassi: await collezione.deleteOne(filtro) · deleteMany(filtro)
cosa: `deleteOne` toglie il primo documento che corrisponde, `deleteMany` tutti. `deletedCount` dice quanti. Con il filtro vuoto `{}`, `deleteMany` svuota la collezione.
cerca: deleteOne deleteMany deletedCount eliminare cancellare documenti rimuovere filtro
concetto: dbcodice.elimina
livello: base
vedi: mongo.driver-delete, dbcodice.node-pg-elimina, dbcodice.py-mongo-elimina

```js prepara
const { MongoClient: Semina } = await import('mongodb')
const semina = await Semina.connect(process.env.MONGODB_URI)
await semina.db().collection('contatti').insertMany([
  { nome: 'Anna', citta: 'Roma' }, { nome: 'Marco', citta: 'Milano' },
  { nome: 'Luca', citta: 'Milano' }, { nome: 'Sara', citta: null },
])
await semina.close()
```

```js
import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGODB_URI)
const contatti = client.db().collection('contatti')
const uno = await contatti.deleteOne({ nome: 'Sara' })
const molti = await contatti.deleteMany({ citta: 'Milano' })
console.log(uno.deletedCount, molti.deletedCount, await contatti.countDocuments())
await client.close()
```

```uscita
1 2 1
```

## Inserire oppure aggiornare con upsert {#node-mongo-upsert}
sintassi: await collezione.updateOne(filtro, { $set, $inc }, { upsert: true })
cosa: Con `upsert: true`, se nessun documento corrisponde al filtro ne viene creato uno che unisce il filtro e le modifiche. `upsertedCount` vale 1 solo alla creazione.
cerca: upsert updateOne upsertedId upsertedCount $inc $setOnInsert inserisci o aggiorna
concetto: dbcodice.upsert
livello: medio
vedi: mongo.upsert, dbcodice.node-pg-upsert, dbcodice.py-mongo-upsert

`$setOnInsert` imposta un campo solo quando il documento viene creato, per esempio la data di iscrizione.

```js
import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGODB_URI)
const iscritti = client.db().collection('iscritti')
const filtro = { email: 'anna@example.com' }
const visita = () => iscritti.updateOne(filtro, { $set: { nome: 'Anna' }, $inc: { visite: 1 } }, { upsert: true })
const primo = await visita()
const secondo = await visita()
console.log(primo.upsertedCount, secondo.upsertedCount, (await iscritti.findOne(filtro)).visite)
await client.close()
```

```uscita
1 0 2
```

## Leggere i risultati a pagine {#node-mongo-pagina}
sintassi: collezione.find().sort({ _id: 1 }).skip((pagina - 1) * n).limit(n)
cosa: `skip` salta i documenti già visti, `limit` prende i successivi, `countDocuments` dà il totale per calcolare le pagine. Ordina sempre, altrimenti le pagine possono ripetersi.
cerca: paginazione pagination skip limit countDocuments pagina successiva sort ordine
concetto: dbcodice.pagina
livello: base
vedi: mongo.ricetta-paginare, dbcodice.node-sqlite-pagina, dbcodice.py-mongo-pagina

Con tanti documenti `skip` rallenta: ripartire dall’ultimo `_id` letto (`{ _id: { $gt: ultimo } }`) costa sempre uguale.

```js prepara
const { MongoClient: Semina } = await import('mongodb')
const semina = await Semina.connect(process.env.MONGODB_URI)
await semina.db().collection('contatti').insertMany(
  ['Anna', 'Marco', 'Giulia', 'Luca', 'Sara'].map((nome) => ({ nome })),
)
await semina.close()
```

```js
import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGODB_URI)
const contatti = client.db().collection('contatti')
const pagina = async (numero, grandezza = 2) => {
  const documenti = await contatti.find().sort({ _id: 1 }).skip((numero - 1) * grandezza).limit(grandezza).toArray()
  return documenti.map((c) => c.nome)
}
console.log(await pagina(1), await pagina(3), await contatti.countDocuments())
await client.close()
```

```uscita
[ 'Anna', 'Marco' ] [ 'Sara' ] 5
```

## Cercare dentro documenti e array annidati {#node-mongo-annidati}
sintassi: find({ 'profilo.newsletter': true, 'profilo.lingue': 'en' })
cosa: I documenti possono contenere oggetti e array. La notazione con il punto entra negli oggetti; un valore cercato in un campo array è vero se almeno un elemento coincide.
cerca: annidati nested embedded notazione punto array dot notation sottodocumento json oggetto
concetto: dbcodice.json
livello: medio
vedi: mongo.find-punto, dbcodice.node-pg-json, dbcodice.py-pg-json

La virgoletta intorno alla chiave è obbligatoria: `'profilo.newsletter'` non è un nome di proprietà valido senza apici.

```js
import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGODB_URI)
const contatti = client.db().collection('contatti')
await contatti.insertMany([
  { nome: 'Anna', profilo: { lingue: ['it', 'en'], newsletter: true } },
  { nome: 'Marco', profilo: { lingue: ['it'], newsletter: false } },
])
const trovati = await contatti.find({ 'profilo.newsletter': true, 'profilo.lingue': 'en' }).toArray()
console.log(trovati.map((c) => c.nome), trovati[0].profilo.lingue)
await client.close()
```

```uscita
[ 'Anna' ] [ 'it', 'en' ]
```

## Cercare nel testo con un indice text {#node-mongo-ricerca-testo}
sintassi: createIndex({ campo: 'text' }, { default_language: 'italian' }) · find({ $text: { $search: '…' } })
cosa: Un indice `text` scompone il campo in radici di parole secondo la lingua: `treni` trova anche `treno`. `$search` cerca le righe che contengono almeno una delle parole.
cerca: $text $search indice text full text search ricerca testuale stemming italian textScore
concetto: dbcodice.ricerca-testo
livello: avanzato
vedi: dbcodice.node-pg-ricerca-testo, dbcodice.node-sqlite-fts

Ogni collezione ha al massimo un indice `text`. Per ordinare per pertinenza proietta `{ punteggio: { $meta: 'textScore' } }`.

```js
import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGODB_URI)
const appunti = client.db().collection('appunti')
await appunti.createIndex({ testo: 'text' }, { default_language: 'italian' })
await appunti.insertMany([
  { titolo: 'Spesa', testo: 'comprare pane e latte' },
  { titolo: 'Viaggio', testo: 'prenotare il treno per Roma' },
  { titolo: 'Riunione', testo: 'preparare le slide del progetto' },
])
const trovati = await appunti.find({ $text: { $search: 'treni pane' } }).sort({ titolo: 1 }).toArray()
console.log(trovati.map((a) => a.titolo))
await client.close()
```

```uscita
[ 'Spesa', 'Viaggio' ]
```

## Raggruppare e contare con aggregate {#node-mongo-aggregazione}
sintassi: await collezione.aggregate([{ $match }, { $group }, { $sort }]).toArray()
cosa: `aggregate` esegue una pipeline di fasi nel server: `$match` filtra, `$group` raggruppa e calcola, `$sort` ordina. Arrivano solo i risultati, non tutti i documenti.
cerca: aggregate pipeline $group $match $sort $sum conteggio raggruppare totale statistiche
concetto: dbcodice.aggregazione
livello: medio
vedi: mongo.driver-aggregate, dbcodice.node-pg-conta, dbcodice.py-mongo-aggregazione

Il raggruppamento usa `_id` come chiave del gruppo: per raggruppare su un campo scrivi `_id: '$citta'`, con il dollaro.

```js prepara
const { MongoClient: Semina } = await import('mongodb')
const semina = await Semina.connect(process.env.MONGODB_URI)
await semina.db().collection('contatti').insertMany([
  { nome: 'Anna', citta: 'Roma' }, { nome: 'Marco', citta: 'Milano' }, { nome: 'Giulia', citta: 'Torino' },
  { nome: 'Luca', citta: 'Milano' }, { nome: 'Sara', citta: null },
])
await semina.close()
```

```js
import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGODB_URI)
const contatti = client.db().collection('contatti')
const righe = await contatti.aggregate([
  { $match: { citta: { $ne: null } } },
  { $group: { _id: '$citta', n: { $sum: 1 } } },
  { $sort: { n: -1, _id: 1 } },
]).toArray()
console.log(righe.map((r) => `${r._id}: ${r.n}`))
await client.close()
```

```uscita
[ 'Milano: 2', 'Roma: 1', 'Torino: 1' ]
```

## Salvare e cercare per date {#node-mongo-date}
sintassi: { giorno: new Date('2027-06-10') } · find({ giorno: { $gte: da, $lt: a } })
cosa: Un oggetto `Date` di JavaScript è salvato come data vera (BSON), non come testo. Gli intervalli si cercano con `$gte` e `$lt`, e in lettura si ritorna a un `Date`.
cerca: date data Date BSON ISODate intervallo $gte $lt range giorno mese timestamp
concetto: dbcodice.date
livello: medio
vedi: mongo.find-date, dbcodice.node-sqlite-date, dbcodice.py-mongo-date

`new Date('2027-06-10')` è la mezzanotte UTC: non salvare date come testo `10/06/2027`, non si ordinano né si confrontano.

```js
import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGODB_URI)
const chiamate = client.db().collection('chiamate')
const giorni = ['2027-05-03', '2027-06-10', '2027-06-11', '2027-07-01']
await chiamate.insertMany(giorni.map((giorno, i) => ({ giorno: new Date(giorno), minuti: 5 + i })))
const giugno = await chiamate
  .find({ giorno: { $gte: new Date('2027-06-01'), $lt: new Date('2027-07-01') } })
  .sort({ giorno: 1 }).toArray()
console.log(giugno.length, giugno[0].giorno.toISOString())
await client.close()
```

```uscita
2 2027-06-10T00:00:00.000Z
```

## Riconoscere il valore duplicato {#node-mongo-vincolo}
sintassi: createIndex({ campo: 1 }, { unique: true }) · errore.code === 11000
cosa: Un indice `unique` fa rifiutare i valori ripetuti con un errore di codice `11000`; `keyPattern` dice su quale campo. È il vincolo `UNIQUE` di MongoDB.
cerca: unique index duplicate key 11000 E11000 keyPattern MongoServerError vincolo duplicato
concetto: dbcodice.vincolo
livello: medio
vedi: mongo.insert-duplicato, dbcodice.node-pg-vincolo, dbcodice.py-mongo-vincolo

Senza indice unico MongoDB accetta qualsiasi duplicato: l’unico vincolo automatico è sull’`_id`.

```js
import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGODB_URI)
const contatti = client.db().collection('contatti')
await contatti.createIndex({ email: 1 }, { unique: true })
await contatti.insertOne({ nome: 'Anna', email: 'anna@example.com' })
try {
  await contatti.insertOne({ nome: 'Anna 2', email: 'anna@example.com' })
} catch (errore) {
  console.log(errore.code, Object.keys(errore.keyPattern))
}
await client.close()
```

```uscita
11000 [ 'email' ]
```

## Gestire un server non raggiungibile {#node-mongo-errore}
sintassi: new MongoClient(uri, { serverSelectionTimeoutMS: 2000 }) · MongoServerSelectionError
cosa: Se nessun server risponde, il driver riprova per `serverSelectionTimeoutMS` (30 secondi di default) e poi lancia `MongoServerSelectionError`. Abbassa il tempo per accorgertene subito.
cerca: MongoServerSelectionError timeout server non raggiungibile ECONNREFUSED errore connessione selection
concetto: dbcodice.errore
livello: medio
vedi: mongo.driver-pool, dbcodice.node-pg-errore, dbcodice.py-mongo-errore

I problemi sono in genere: servizio spento, porta sbagliata, firewall. L’errore non dice quale: l’indirizzo e la porta vanno controllati a mano.

```js
import { MongoClient } from 'mongodb'

const client = new MongoClient('mongodb://127.0.0.1:1', { serverSelectionTimeoutMS: 300 })
try {
  await client.db().command({ ping: 1 })
} catch (errore) {
  console.log(errore.name)
} finally {
  await client.close()
}
```

```uscita
MongoServerSelectionError
```

## Dare un tipo ai documenti con TypeScript {#node-mongo-tipi}
sintassi: db.collection<Contatto>('contatti') · WithId<Contatto>
cosa: Con un parametro di tipo, `collection<Contatto>` controlla ciò che inserisci e ciò che leggi. I documenti letti sono `WithId<Contatto>`: hanno anche l’`_id`, che nel tuo tipo non serve.
cerca: typescript collection generics WithId interface tipo documento mapping oggetti modello
concetto: dbcodice.mappa-oggetti
livello: medio
vedi: dbcodice.node-mongo-repository, dbcodice.py-mongo-oggetti

Il tipo non è controllato dal database: MongoDB accetta qualunque documento. Chi vuole regole vere usa la validazione dello schema (`$jsonSchema`).

```ts
import { MongoClient, type WithId } from 'mongodb'

interface Contatto { nome: string; citta: string | null; preferito: boolean }

const client = new MongoClient(process.env.MONGODB_URI!)
const contatti = client.db().collection<Contatto>('contatti')
await contatti.insertOne({ nome: 'Anna', citta: 'Roma', preferito: true })
const anna: WithId<Contatto> | null = await contatti.findOne({ nome: 'Anna' })
console.log(anna?.nome, anna?._id.toHexString().length)
await client.close()
```

```uscita
Anna 24
```

## Incapsulare l’accesso ai dati in un repository {#node-mongo-repository}
sintassi: class RepositorioContatti { constructor(private contatti: Collection<Contatto>) {} }
cosa: Una classe sola conosce il driver e restituisce oggetti del tuo dominio. Riceve la collezione dal costruttore: nei test puoi passarne una di un database di prova.
cerca: repository dao pattern classe collection accesso dati incapsulare mongodb servizio
concetto: dbcodice.repository
livello: medio
vedi: dbcodice.node-pg-repository, dbcodice.node-mongo-tipi

```ts
import { MongoClient, ObjectId, type Collection } from 'mongodb'

interface Contatto { nome: string; citta: string | null }

class RepositorioContatti {
  constructor(private contatti: Collection<Contatto>) {}
  async aggiungi(dati: Contatto) { return (await this.contatti.insertOne(dati)).insertedId }
  trova(id: ObjectId) { return this.contatti.findOne({ _id: id }) }
  async elimina(id: ObjectId) { return (await this.contatti.deleteOne({ _id: id })).deletedCount === 1 }
}
const client = new MongoClient(process.env.MONGODB_URI!)
const repo = new RepositorioContatti(client.db().collection<Contatto>('contatti'))
const id = await repo.aggiungi({ nome: 'Anna', citta: 'Roma' })
console.log((await repo.trova(id))?.nome, await repo.elimina(id), await repo.trova(id))
await client.close()
```

```uscita
Anna true null
```

## Fare una transazione con più documenti {#node-mongo-transazione}
sintassi: await sessione.withTransaction(async () => { … }, opzioni)
cosa: `withTransaction` esegue la funzione e conferma, ripetendola se il server lo chiede; se la funzione lancia un errore annulla tutto. Ogni operazione deve ricevere `{ session }`.
cerca: transaction withTransaction startSession session replica set commit abort atomica tutto o niente
concetto: dbcodice.transazione
livello: avanzato
vedi: mongo.driver-transazione, dbcodice.node-pg-transazione-funzione
prova: compila

Le transazioni funzionano solo su un replica set (o un cluster): un `mongod` singolo risponde «Transaction numbers are only allowed on a replica set member».

```ts
import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGODB_URI!)
const sessione = client.startSession()
try {
  await sessione.withTransaction(async () => {
    const contatti = client.db().collection('contatti')
    await contatti.updateOne({ nome: 'Anna' }, { $set: { preferito: true } }, { session: sessione })
    await contatti.updateOne({ nome: 'Marco' }, { $set: { preferito: true } }, { session: sessione })
  })
} finally {
  await sessione.endSession()
  await client.close()
}
```
