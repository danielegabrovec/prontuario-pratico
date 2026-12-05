---
argomento: dal-codice
titolo: MongoDB dal codice
intro: Il driver ufficiale per Node (versione 6), una nota su Mongoose e due esempi con PyMongo.
---

## Installare il driver per Node {#driver-installa}
sintassi: npm install mongodb
cosa: Aggiunge al progetto il driver ufficiale. Gli esempi usano i moduli ES (`import`): nel `package.json` serve `"type": "module"`.
cerca: installare driver npm mongodb pacchetto node dipendenza import esm
livello: base
prova: fermo
vedi: mongo.driver-connetti

Il pacchetto si chiama `mongodb`, non `mongo`: attenzione a non confondere i due nomi.

```bash
npm install mongodb
```

## Connettersi con MongoClient {#driver-connetti}
sintassi: new MongoClient(uri); client.db(nome).collection(nome)
cosa: `MongoClient` gestisce la connessione al server. Da lui prendi il database con `db()` e la collezione con `collection()`.
cerca: connessione MongoClient connect uri db collection node javascript client
concetto: dbcodice.connetti
livello: base
prova: compila
vedi: mongo.driver-chiudi, mongo.driver-pool

Il client si crea una sola volta per programma e si riusa: contiene già un insieme di connessioni. Dalla versione 4.7 `connect()` è facoltativo, ma esplicito è più chiaro.

```js
import { MongoClient } from 'mongodb'

const client = new MongoClient('mongodb://localhost:27017')
await client.connect()

const contatti = client.db('rubrica').collection('contatti')
console.log(await contatti.countDocuments())

await client.close()
```

## Impostare le opzioni e il pool di connessioni {#driver-pool}
sintassi: new MongoClient(uri, { maxPoolSize: n, … })
cosa: Il secondo argomento imposta le opzioni: `maxPoolSize` è il numero massimo di connessioni aperte, `serverSelectionTimeoutMS` quanto aspettare un server disponibile prima di dare errore.
cerca: pool connessioni maxPoolSize timeout opzioni client serverSelectionTimeoutMS configurazione
concetto: dbcodice.pool
livello: medio
prova: compila

L’indirizzo del server non va scritto nel codice: leggilo da una variabile d’ambiente.

```js
import { MongoClient } from 'mongodb'

const uri = process.env.MONGODB_URI ?? 'mongodb://localhost:27017'
const client = new MongoClient(uri, {
  maxPoolSize: 20,
  serverSelectionTimeoutMS: 5000
})
```

## Inserire un documento dal codice {#driver-insert-one}
sintassi: await collezione.insertOne(documento)
cosa: Inserisce un documento e restituisce un oggetto con `insertedId`. `insertMany` fa lo stesso con una lista e restituisce `insertedCount`.
cerca: insertOne insertMany inserire documento node driver insertedId await salvare
concetto: dbcodice.inserisci
livello: base
prova: compila
vedi: mongo.insert-one

```js prepara
import { MongoClient } from 'mongodb'
const client = new MongoClient('mongodb://localhost:27017')
const contatti = client.db('rubrica').collection('contatti')
```

```js
const risultato = await contatti.insertOne({
  nome: 'Anna',
  cognome: 'Bianchi',
  nato: new Date('1990-05-12')
})
console.log(risultato.insertedId)
```

## Leggere più documenti {#driver-find}
sintassi: await collezione.find(filtro, opzioni).toArray()
cosa: `find` restituisce un cursore: `toArray()` lo trasforma in un array. `sort`, `limit` e `projection` si aggiungono come sul cursore di mongosh.
cerca: find toArray cursore leggere documenti lista risultati node projection sort limit
concetto: dbcodice.interroga
livello: base
prova: compila
vedi: mongo.driver-cursore, mongo.find-filtro

In `projection` va il documento della proiezione di mongosh, per esempio `{ nome: 1, _id: 0 }`.

```js prepara
import { MongoClient } from 'mongodb'
const client = new MongoClient('mongodb://localhost:27017')
const contatti = client.db('rubrica').collection('contatti')
```

```js
const milanesi = await contatti
  .find({ citta: 'Milano' }, { projection: { nome: 1, cognome: 1, _id: 0 } })
  .sort({ cognome: 1 })
  .toArray()
console.log(milanesi)
```

## Leggere un solo documento {#driver-find-one}
sintassi: await collezione.findOne(filtro)
cosa: Restituisce il primo documento che corrisponde, oppure `null` se non c’è. Controlla sempre il `null` prima di leggere i campi.
cerca: findOne un documento null non trovato id ObjectId cercare per id node
livello: base
prova: compila
vedi: mongo.find-one, mongo.objectid

Per cercare per `_id` quando è un ObjectId scritto come testo, importa `ObjectId` da `mongodb` e usa `new ObjectId(testo)`.

```js prepara
import { MongoClient } from 'mongodb'
const client = new MongoClient('mongodb://localhost:27017')
const contatti = client.db('rubrica').collection('contatti')
```

```js
const anna = await contatti.findOne({ nome: 'Anna' })
if (anna === null) {
  console.log('Contatto non trovato')
} else {
  console.log(anna.cognome)
}
```

## Usare valori dell’utente nel filtro {#driver-parametri}
sintassi: collezione.findOne({ campo: String(valore) })
cosa: Un valore che arriva dall’esterno può essere un oggetto con operatori, per esempio `{ $ne: null }`, e cambiare il senso della ricerca. Convertilo nel tipo che ti aspetti.
cerca: parametri filtro sicurezza injection nosql input utente validazione operatori valore variabile
concetto: dbcodice.parametri
livello: medio
prova: compila

Non passare mai `req.body` o `req.query` interi come filtro: scegli tu i campi e il loro tipo.

```js prepara
import { MongoClient } from 'mongodb'
const client = new MongoClient('mongodb://localhost:27017')
const contatti = client.db('rubrica').collection('contatti')
```

```js
async function cercaPerEmail(email) {
  // String() trasforma anche un oggetto in testo: gli operatori non funzionano
  return contatti.findOne({ email: String(email) })
}

console.log(await cercaPerEmail('anna@example.com'))
```

## Aggiornare dal codice {#driver-update-one}
sintassi: await collezione.updateOne(filtro, { $set: … })
cosa: Restituisce un oggetto con `matchedCount` e `modifiedCount`. Con `upsertedId` sai se è stato creato un documento nuovo.
cerca: updateOne updateMany aggiornare node driver matchedCount modifiedCount upsert set
concetto: dbcodice.aggiorna
livello: base
prova: compila
vedi: mongo.update-one, mongo.upsert

Per ricevere il documento aggiornato usa `findOneAndUpdate(filtro, aggiornamento, { returnDocument: 'after' })`: dalla versione 6 restituisce direttamente il documento.

```js prepara
import { MongoClient } from 'mongodb'
const client = new MongoClient('mongodb://localhost:27017')
const contatti = client.db('rubrica').collection('contatti')
```

```js
const risultato = await contatti.updateOne(
  { nome: 'Anna' },
  { $set: { telefono: '333 000 0199' } }
)
console.log(risultato.matchedCount, risultato.modifiedCount)
```

## Eliminare dal codice {#driver-delete}
sintassi: await collezione.deleteOne(filtro)
cosa: `deleteOne` e `deleteMany` restituiscono un oggetto con `deletedCount`, il numero di documenti eliminati.
cerca: deleteOne deleteMany eliminare cancellare node driver deletedCount rimuovere
concetto: dbcodice.elimina
livello: base
prova: compila
vedi: mongo.delete-one

```js prepara
import { MongoClient } from 'mongodb'
const client = new MongoClient('mongodb://localhost:27017')
const contatti = client.db('rubrica').collection('contatti')
```

```js
const uno = await contatti.deleteOne({ nome: 'Davide' })
const molti = await contatti.deleteMany({ preferito: false })
console.log(uno.deletedCount, molti.deletedCount)
```

## Eseguire un’aggregazione dal codice {#driver-aggregate}
sintassi: await collezione.aggregate([fasi]).toArray()
cosa: `aggregate` prende la stessa pipeline di mongosh e restituisce un cursore: aggiungi `toArray()` per ottenere i risultati.
cerca: aggregate pipeline node driver group match toArray aggregazione risultati
livello: medio
prova: compila
vedi: mongo.aggregate-base

```js prepara
import { MongoClient } from 'mongodb'
const client = new MongoClient('mongodb://localhost:27017')
const contatti = client.db('rubrica').collection('contatti')
```

```js
const perCitta = await contatti.aggregate([
  { $group: { _id: '$citta', quanti: { $sum: 1 } } },
  { $sort: { quanti: -1 } }
]).toArray()
console.log(perCitta)
```

## Scorrere un cursore senza caricare tutto {#driver-cursore}
sintassi: for await (const documento of cursore)
cosa: Il cursore si può scorrere con `for await`: i documenti arrivano a gruppi dal server e in memoria ne resta solo qualcuno per volta.
cerca: cursore for await iterare grandi quantità stream memoria scorrere uno alla volta
livello: medio
prova: compila
vedi: mongo.cursore-foreach, mongo.driver-find

Con collezioni grandi è la scelta giusta al posto di `toArray()`.

```js prepara
import { MongoClient } from 'mongodb'
const client = new MongoClient('mongodb://localhost:27017')
const contatti = client.db('rubrica').collection('contatti')
```

```js
for await (const contatto of contatti.find({ preferito: true })) {
  console.log(contatto.nome)
}
```

## Chiudere la connessione {#driver-chiudi}
sintassi: await client.close()
cosa: Chiude tutte le connessioni del client. Mettilo in un `finally`, così avviene anche se c’è un errore; senza, il programma non termina.
cerca: chiudere close disconnettere finally fine programma connessione aperta processo non termina
concetto: dbcodice.chiudi
livello: base
prova: compila
vedi: mongo.driver-connetti

In un server web il client resta aperto per tutta la vita del programma: si chiude solo all’arresto.

```js
import { MongoClient } from 'mongodb'

const client = new MongoClient('mongodb://localhost:27017')
try {
  const contatti = client.db('rubrica').collection('contatti')
  console.log(await contatti.countDocuments())
} finally {
  await client.close()
}
```

## Eseguire una transazione dal driver {#driver-transazione}
sintassi: await sessione.withTransaction(async () => { … })
cosa: `withTransaction` avvia la transazione, esegue la funzione, fa il commit e ripete tutto in caso di errori transitori. Passa `{ session: sessione }` a ogni operazione.
cerca: transazione sessione withTransaction session commit driver node replica set atomica
concetto: dbcodice.transazione
livello: avanzato
prova: compila
vedi: mongo.transazione-esegui, mongo.replica-set-locale

La funzione può essere eseguita più volte: non metterci effetti fuori dal database, come l’invio di email.

```js prepara
import { MongoClient } from 'mongodb'
const client = new MongoClient('mongodb://localhost:27017/?replicaSet=rs0')
const db = client.db('rubrica')
```

```js
const sessione = client.startSession()
try {
  await sessione.withTransaction(async () => {
    const contatto = await db.collection('contatti').findOne({ nome: 'Davide' }, { session: sessione })
    await db.collection('archivio').insertOne(contatto, { session: sessione })
    await db.collection('contatti').deleteOne({ _id: contatto._id }, { session: sessione })
  })
} finally {
  await sessione.endSession()
}
```

## Definire un modello con Mongoose {#mongoose-modello}
sintassi: mongoose.model(nome, schema, nomeCollezione)
cosa: Mongoose è una libreria sopra il driver: descrivi i campi con uno schema e ottieni un modello con metodi come `create` e `find`. Aggiunge controlli e valori predefiniti nel codice.
cerca: mongoose odm schema modello model create find libreria orm node
concetto: dbcodice.modello
livello: medio

Mongoose mette al plurale inglese il nome del modello: `Contatto` diventerebbe la collezione `contattos`. Passa il nome della collezione come terzo argomento.

```js
import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  nome: { type: String, required: true },
  preferito: { type: Boolean, default: false }
})
const Contatto = mongoose.model('Contatto', schema, 'contatti')

await mongoose.connect('mongodb://localhost:27017/rubrica')
await Contatto.create({ nome: 'Anna' })
console.log(await Contatto.find({ preferito: false }))
```

## Inserire un documento con PyMongo {#pymongo-inserisci}
sintassi: MongoClient(uri)[database][collezione].insert_one(documento)
cosa: PyMongo è il driver ufficiale per Python. I documenti sono dizionari; `insert_one` restituisce un oggetto con `inserted_id`.
cerca: pymongo python insert_one MongoClient connessione dizionario inserted_id driver
concetto: dbcodice.inserisci
livello: base
vedi: mongo.driver-insert-one

```python
from pymongo import MongoClient

client = MongoClient('mongodb://localhost:27017')
contatti = client['rubrica']['contatti']

risultato = contatti.insert_one({'nome': 'Anna', 'cognome': 'Bianchi'})
print(risultato.inserted_id)
client.close()
```

## Cercare documenti con PyMongo {#pymongo-find}
sintassi: collezione.find(filtro).sort(campo, direzione)
cosa: `find` restituisce un cursore che si scorre con un normale `for`. `sort` prende il nome del campo e la direzione: 1 crescente, -1 decrescente.
cerca: pymongo python find cursore filtro sort ciclo for cercare documenti dizionari
concetto: dbcodice.interroga
livello: base
vedi: mongo.driver-find

`find_one` restituisce un dizionario o `None`. Gli operatori come `$set` si scrivono tra apici, come chiavi di dizionario.

```python prepara
from pymongo import MongoClient
contatti = MongoClient('mongodb://localhost:27017')['rubrica']['contatti']
```

```python
for contatto in contatti.find({'citta': 'Milano'}).sort('cognome', 1):
    print(contatto['nome'], contatto['cognome'])
```
