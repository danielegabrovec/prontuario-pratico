---
argomento: documenti
titolo: Documenti
intro: CouchDB via HTTP, PouchDB nel browser con sincronizzazione, Firestore con l’SDK modulare. MongoDB e IndexedDB hanno il loro catalogo.
---

## Creare un database CouchDB {#couch-crea-db}
sintassi: curl -u utente:password -X PUT http://localhost:5984/nome
cosa: CouchDB si usa interamente via HTTP: una richiesta `PUT` sul nome crea il database. Risponde con `{"ok":true}`.
cerca: couchdb creare database put http curl 5984 rest
concetto: sql.crea-database
livello: base
vedi: nosql.couch-put-doc
prova: fermo

Il nome deve iniziare con una lettera minuscola. `segreta` è la password scelta per l’utente `admin` durante l’installazione.

```bash
curl -u admin:segreta -X PUT http://localhost:5984/rubrica
```

```uscita
{"ok":true}
```

## Salvare un documento con un id scelto {#couch-put-doc}
sintassi: PUT /database/id con il documento JSON nel corpo
cosa: `PUT` su `/database/id` crea il documento. La risposta contiene `ok`, `id` e `rev`, la revisione che servirà per modificarlo.
cerca: couchdb put documento id json crea salvare curl rev revisione
concetto: mappa.scrivi
livello: base
vedi: nosql.couch-get-doc, nosql.couch-rev
prova: fermo

Con `POST` sul database, invece, CouchDB sceglie lui l’id.

```bash
curl -u admin:segreta -X PUT http://localhost:5984/rubrica/anna \
  -H 'Content-Type: application/json' \
  -d '{"nome":"Anna","cognome":"Bianchi","citta":"Roma"}'
```

## Leggere un documento CouchDB {#couch-get-doc}
sintassi: GET /database/id
cosa: Restituisce il documento con i campi che hai salvato più `_id` e `_rev`.
cerca: couchdb get leggere documento id curl http json
concetto: mappa.leggi
livello: base
vedi: nosql.couch-put-doc
prova: fermo

```bash
curl -u admin:segreta http://localhost:5984/rubrica/anna
```

## Modificare un documento con la revisione {#couch-rev}
sintassi: PUT /database/id con _rev nel corpo
cosa: Per modificare un documento rimandi tutto il documento con la `_rev` corrente. Se la revisione è vecchia CouchDB risponde 409 (conflitto).
cerca: couchdb rev revisione conflitto 409 aggiornare mvcc modificare documento
concetto: sql.aggiorna
livello: medio
vedi: nosql.couch-put-doc, nosql.couch-elimina
prova: fermo

Il documento viene sostituito per intero, non unito: i campi che non mandi spariscono. Prima leggi il documento, cambia i campi, poi rimandalo.

```bash
curl -u admin:segreta -X PUT http://localhost:5984/rubrica/anna \
  -H 'Content-Type: application/json' \
  -d '{"_rev":"1-0a1b2c3d4e5f60718293a4b5c6d7e8f9","nome":"Anna","cognome":"Bianchi","citta":"Torino"}'
```

## Eliminare un documento CouchDB {#couch-elimina}
sintassi: DELETE /database/id?rev=revisione
cosa: Elimina il documento indicando la sua revisione corrente nel parametro `rev`.
cerca: couchdb delete eliminare cancellare documento rev tombstone curl
concetto: mappa.rimuovi
livello: base
vedi: nosql.couch-rev
prova: fermo

CouchDB non cancella davvero: lascia una lapide, necessaria perché la replicazione propaghi l’eliminazione.

```bash
curl -u admin:segreta -X DELETE \
  'http://localhost:5984/rubrica/anna?rev=2-0a1b2c3d4e5f60718293a4b5c6d7e8f9'
```

## Cercare con una query Mango {#couch-find}
sintassi: POST /database/_find con selector, fields, limit
cosa: `_find` cerca i documenti con un selettore JSON: valori esatti oppure operatori come `$in`, `$gt`, `$or`. `fields` sceglie i campi da restituire.
cerca: couchdb mango find selector query cercare operatori in gt limit
concetto: sql.filtra
livello: medio
vedi: nosql.couch-vista
prova: sintassi

Per le query frequenti crea un indice con `POST /database/_index`, altrimenti CouchDB legge tutti i documenti.

```json
{
  "selector": {
    "citta": { "$in": ["Roma", "Milano"] },
    "preferito": true
  },
  "fields": ["nome", "cognome"],
  "limit": 10
}
```

## Definire una vista MapReduce {#couch-vista}
sintassi: PUT /database/_design/nome con views.nome.map e reduce
cosa: Una vista è una funzione JavaScript `map` che chiama `emit(chiave, valore)` per ogni documento; `reduce` può riassumere i valori, per esempio con `_count`.
cerca: couchdb vista view mapreduce design document emit reduce count indice
livello: avanzato
vedi: nosql.couch-vista-leggi
prova: sintassi

Le funzioni sono scritte come testo dentro il JSON del design document.

```json
{
  "views": {
    "per_citta": {
      "map": "function (doc) { if (doc.citta) { emit(doc.citta, 1) } }",
      "reduce": "_count"
    }
  }
}
```

## Interrogare una vista {#couch-vista-leggi}
sintassi: GET /database/_design/documento/_view/vista?group=true
cosa: Legge la vista ordinata per chiave. Con `group=true` il `reduce` è calcolato per ogni chiave: qui il numero di contatti per città.
cerca: couchdb view query group key startkey reduce conteggio per città _view
livello: avanzato
vedi: nosql.couch-vista
prova: fermo

Con `key=` o `startkey=` e `endkey=` filtri per chiave; con `reduce=false` ottieni le righe senza riassunto.

```bash
curl -u admin:segreta \
  'http://localhost:5984/rubrica/_design/contatti/_view/per_citta?group=true'
```

## Usare PouchDB nel browser {#pouch-base}
sintassi: new PouchDB(nome) · db.put(documento) · db.get(id)
cosa: PouchDB è un database a documenti in JavaScript con l’interfaccia di CouchDB. Nel browser salva i dati in IndexedDB e funziona anche offline.
cerca: pouchdb browser offline put get documento locale couchdb javascript
livello: medio
vedi: nosql.pouch-sync, dom.idb-apri

Per cambiare un documento passa a `put` anche la `_rev` letta con `get`, come in CouchDB.

```js
import PouchDB from 'pouchdb'

const db = new PouchDB('rubrica')

await db.put({ _id: 'anna', nome: 'Anna', citta: 'Roma' })
const anna = await db.get('anna')
console.log(anna.nome, anna._rev)
```

## Sincronizzare PouchDB con CouchDB {#pouch-sync}
sintassi: db.sync(remoto, { live: true, retry: true })
cosa: Allinea in entrambe le direzioni il database locale e quello CouchDB. Con `live` resta attiva; con `retry` riprova quando la connessione cade.
cerca: pouchdb sync replicate sincronizzazione offline first couchdb live retry cors
livello: avanzato
vedi: nosql.pouch-base

Per usarlo dal browser abilita CORS su CouchDB. Per una sola direzione usa `db.replicate.to(remoto)` oppure `db.replicate.from(remoto)`.

```js
import PouchDB from 'pouchdb'

const locale = new PouchDB('rubrica')
const remoto = new PouchDB('http://localhost:5984/rubrica')

locale.sync(remoto, { live: true, retry: true })
  .on('change', (info) => console.log(info.direction))
  .on('error', (errore) => console.log(errore))
```

## Collegare Firestore con l’SDK modulare {#firestore-init}
sintassi: getFirestore(app)
cosa: L’SDK modulare (v9 e successive) importa solo le funzioni che usi: inizializzi l’app con la configurazione del progetto e da lì ottieni il database.
cerca: firestore firebase initializeapp getfirestore sdk modulare configurazione progetto
concetto: dbcodice.connetti
livello: base
vedi: nosql.firestore-add-doc

La configurazione completa (`apiKey`, `projectId`…) si copia dalla console di Firebase.

```js
import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

const app = initializeApp({ projectId: 'rubrica-demo' })
const db = getFirestore(app)
```

## Aggiungere un documento con id automatico {#firestore-add-doc}
sintassi: addDoc(collection(db, nome), dati)
cosa: Crea un documento nella collezione con un identificativo generato; restituisce il riferimento, da cui leggi `id`.
cerca: firestore adddoc collection aggiungere documento id automatico inserire
concetto: sql.inserisci
livello: base
vedi: nosql.firestore-set-doc

La collezione nasce al primo documento: non va creata prima.

```js
import { collection, addDoc } from 'firebase/firestore'

const riferimento = await addDoc(collection(db, 'contatti'), {
  nome: 'Anna',
  cognome: 'Bianchi',
  citta: 'Roma',
})
console.log(riferimento.id)
```

## Scrivere un documento con id scelto {#firestore-set-doc}
sintassi: setDoc(doc(db, collezione, id), dati, { merge: true })
cosa: Crea il documento con l’id che scegli, o lo sostituisce se esiste. Con `{ merge: true }` unisce i campi invece di sostituire tutto.
cerca: firestore setdoc doc scrivere id merge sostituire upsert documento
concetto: mappa.scrivi
livello: base
vedi: nosql.firestore-update

```js
import { doc, setDoc } from 'firebase/firestore'

await setDoc(doc(db, 'contatti', 'anna'), { nome: 'Anna', citta: 'Roma' })
await setDoc(doc(db, 'contatti', 'anna'), { preferito: true }, { merge: true })
```

## Leggere un documento di Firestore {#firestore-get-doc}
sintassi: getDoc(doc(db, collezione, id))
cosa: Restituisce un’istantanea del documento: `exists()` dice se c’è e `data()` restituisce i campi.
cerca: firestore getdoc leggere documento snapshot exists data id
concetto: mappa.leggi
livello: base
vedi: nosql.firestore-query

```js
import { doc, getDoc } from 'firebase/firestore'

const snap = await getDoc(doc(db, 'contatti', 'anna'))
if (snap.exists()) {
  console.log(snap.data())
}
```

## Cercare documenti con una query {#firestore-query}
sintassi: query(collection(db, nome), where(campo, operatore, valore), orderBy(campo), limit(n))
cosa: Compone una query con `where`, `orderBy` e `limit` e la esegue con `getDocs`. Gli operatori includono `==`, `>=`, `in` e `array-contains`.
cerca: firestore query where orderby limit getdocs cercare filtro operatori
concetto: sql.filtra
livello: medio
vedi: nosql.firestore-ascolto

Filtrare su un campo e ordinare su un altro richiede un indice composto: l’errore restituito contiene il collegamento per crearlo.

```js
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore'

const q = query(
  collection(db, 'contatti'),
  where('citta', '==', 'Milano'),
  orderBy('cognome'),
  limit(10),
)
const risultato = await getDocs(q)
risultato.forEach((d) => console.log(d.id, d.data().nome))
```

## Ascoltare i cambiamenti in tempo reale {#firestore-ascolto}
sintassi: onSnapshot(query o riferimento, callback)
cosa: Invece di leggere una volta, `onSnapshot` richiama la funzione a ogni modifica dei risultati. Restituisce una funzione che chiude l’ascolto.
cerca: firestore onsnapshot realtime tempo reale ascolto listener docchanges aggiornamenti
livello: medio
vedi: nosql.firestore-query

La prima chiamata contiene tutti i documenti già presenti, segnati come `added`.

```js
import { collection, query, where, onSnapshot } from 'firebase/firestore'

const q = query(collection(db, 'contatti'), where('preferito', '==', true))

const smetti = onSnapshot(q, (snap) => {
  snap.docChanges().forEach((c) => console.log(c.type, c.doc.id))
})

// smetti() chiude l'ascolto
```

## Modificare alcuni campi di un documento {#firestore-update}
sintassi: updateDoc(doc(db, collezione, id), campi)
cosa: Cambia solo i campi indicati e lascia gli altri. Con `increment(n)` somma un numero sul server; se il documento non esiste dà errore.
cerca: firestore updatedoc aggiornare campi increment modificare parziale
concetto: sql.aggiorna
livello: medio
vedi: nosql.firestore-set-doc

Per un campo dentro un oggetto annidato usa il percorso con il punto: `'indirizzo.cap'`.

```js
import { doc, updateDoc, increment } from 'firebase/firestore'

await updateDoc(doc(db, 'contatti', 'anna'), {
  citta: 'Torino',
  chiamate: increment(1),
})
```

## Eliminare un documento di Firestore {#firestore-delete}
sintassi: deleteDoc(doc(db, collezione, id))
cosa: Elimina il documento. Le sottocollezioni del documento non vengono eliminate e restano raggiungibili.
cerca: firestore deletedoc eliminare cancellare documento sottocollezioni
concetto: mappa.rimuovi
livello: base
vedi: nosql.firestore-get-doc

```js
import { doc, deleteDoc } from 'firebase/firestore'

await deleteDoc(doc(db, 'contatti', 'anna'))
```

## Un database a documenti incorporato: LiteDB {#litedb}
sintassi: new LiteDatabase(file) · db.GetCollection<T>(nome)
cosa: LiteDB salva documenti in un solo file, senza server, per applicazioni .NET: `Insert`, `Find` e indici funzionano su classi C# normali.
cerca: litedb dotnet csharp embedded file documenti nosql locale nedb
livello: avanzato
vedi: nosql.tipo-documenti

In JavaScript l’equivalente è NeDB: il progetto originale è fermo, esiste il fork `@seald-io/nedb`.

```csharp
using LiteDB;

using var db = new LiteDatabase("rubrica.db");
var contatti = db.GetCollection<Contatto>("contatti");

contatti.Insert(new Contatto { Nome = "Anna", Citta = "Roma" });
contatti.EnsureIndex(c => c.Citta);
var romani = contatti.Find(c => c.Citta == "Roma");

public class Contatto
{
    public int Id { get; set; }
    public string Nome { get; set; } = "";
    public string Citta { get; set; } = "";
}
```
