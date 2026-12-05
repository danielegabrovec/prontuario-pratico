---
argomento: ricette
titolo: Ricette pronte
intro: Le richieste più comuni sulla rubrica in MongoDB, ognuna completa e da copiare.
---

## Cercare i nomi che iniziano con un testo {#ricetta-nome-inizia-con}
tipo: ricetta
cosa: Un `$regex` ancorato con `^` trova i nomi che cominciano con un testo, ignorando maiuscole e minuscole, e protegge i caratteri speciali scritti dall’utente.
cerca: inizia con prefisso autocompletamento ricerca nome regex starts with like
livello: base
vedi: mongo.find-regex, mongo.find-regex-i

Un `$regex` con l’opzione `i` non usa bene un indice: su collezioni grandi conserva anche un campo con il nome in minuscolo e cerca su quello.

### 1. Scrivere il modello
cosa: Il segno `^` lega il modello all’inizio del testo, l’opzione `i` ignora la differenza tra maiuscole e minuscole.

```mongo
{ nome: { $regex: '^ma', $options: 'i' } }
```

### 2. Proteggere i caratteri speciali
cosa: Se il testo arriva dall’utente, metti una barra davanti a `.`, `*`, `(` e agli altri caratteri che per la regex hanno un significato.

```mongo
const escapa = (testo) => testo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
```

### Completo

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', cognome: 'Bianchi', email: 'anna@example.com', citta: 'Roma', nato: ISODate('1990-05-12') },
  { _id: 2, nome: 'Marco', cognome: 'Conti', email: 'marco@example.com', citta: 'Milano', nato: ISODate('1985-11-03') },
  { _id: 3, nome: 'Giulia', cognome: 'Amato', email: 'giulia@example.com', citta: 'Torino', nato: ISODate('1998-02-21') },
  { _id: 4, nome: 'Luca', cognome: 'Ferri', email: 'luca@example.com', citta: 'Milano', nato: ISODate('1979-07-30') },
  { _id: 5, nome: 'Sara', cognome: 'Bruni', email: 'sara@example.com' },
  { _id: 6, nome: 'Paolo', cognome: 'Galli', email: 'paolo@example.com', citta: 'Napoli', nato: ISODate('1965-12-01') },
  { _id: 7, nome: 'Elena', cognome: 'Costa', email: 'elena@example.com', citta: 'Bologna', nato: ISODate('2001-09-15') },
  { _id: 8, nome: 'Davide', cognome: 'Marini', citta: 'Roma', nato: ISODate('1993-04-08') }
])
```

```mongo
const inizio = 'ma'
const escapa = (testo) => testo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

db.contatti.find(
  { nome: { $regex: '^' + escapa(inizio), $options: 'i' } },
  { _id: 0, nome: 1, cognome: 1 }
).sort({ nome: 1 })
```

```uscita
[ { nome: 'Marco', cognome: 'Conti' } ]
```

## Contare i contatti per città {#ricetta-conta-per-citta}
tipo: ricetta
cosa: Raggruppa i contatti per città e li conta, dalla città con più contatti; quelli senza città restano fuori.
cerca: conteggio raggruppare group by quanti per città statistica classifica
livello: base
vedi: mongo.group-conta, mongo.group-filtra

Senza il primo `$match` i contatti senza città formerebbero un gruppo con `_id` nullo.

### 1. Escludere i contatti senza città
cosa: `$ne: null` scarta sia i documenti con `citta` nulla sia quelli in cui il campo manca.

```mongo
{ $match: { citta: { $ne: null } } }
```

### 2. Raggruppare e contare
cosa: Un gruppo per ogni città; `$sum: 1` aggiunge uno per ogni documento del gruppo.

```mongo
{ $group: { _id: '$citta', quanti: { $sum: 1 } } }
```

### 3. Ordinare
cosa: Prima per numero di contatti decrescente, poi per nome della città, così l’ordine è sempre lo stesso.

```mongo
{ $sort: { quanti: -1, _id: 1 } }
```

### Completo

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', citta: 'Roma' },
  { _id: 2, nome: 'Marco', citta: 'Milano' },
  { _id: 3, nome: 'Giulia', citta: 'Torino' },
  { _id: 4, nome: 'Luca', citta: 'Milano' },
  { _id: 5, nome: 'Sara' },
  { _id: 6, nome: 'Paolo', citta: 'Napoli' },
  { _id: 7, nome: 'Elena', citta: 'Bologna' },
  { _id: 8, nome: 'Davide', citta: 'Roma' }
])
```

```mongo
db.contatti.aggregate([
  { $match: { citta: { $ne: null } } },
  { $group: { _id: '$citta', quanti: { $sum: 1 } } },
  { $sort: { quanti: -1, _id: 1 } }
])
```

```uscita
[
  { _id: 'Milano', quanti: 2 },
  { _id: 'Roma', quanti: 2 },
  { _id: 'Bologna', quanti: 1 },
  { _id: 'Napoli', quanti: 1 },
  { _id: 'Torino', quanti: 1 }
]
```

## Aggiungere una chiamata all’array di un contatto {#ricetta-aggiungi-chiamata}
tipo: ricetta
cosa: Con un solo `updateOne` aggiunge la chiamata all’array incorporato e aggiorna il totale dei minuti, in modo atomico.
cerca: aggiungere push array chiamata incorporata contatore totale inc atomico storico
livello: medio
vedi: mongo.push, mongo.inc, mongo.modello-array-illimitati

Tenere il totale accanto all’array evita di ricalcolarlo a ogni lettura; i due campi cambiano insieme, perché l’operazione è su un solo documento.

### 1. Trovare il contatto
cosa: Un filtro sull’`_id` (o sull’email) seleziona il documento da aggiornare.

```mongo
{ _id: 1 }
```

### 2. Aggiungere la chiamata e aumentare il totale
cosa: `$push` aggiunge in fondo all’array, `$inc` somma i minuti al totale nello stesso aggiornamento.

```mongo
{
  $push: { chiamate: { giorno: ISODate('2027-07-02'), minuti: 9 } },
  $inc: { minutiTotali: 9 }
}
```

### Completo

```mongo prepara
db.contatti.insertOne({
  _id: 1, nome: 'Anna',
  chiamate: [
    { giorno: ISODate('2027-05-03'), minuti: 12 },
    { giorno: ISODate('2027-06-10'), minuti: 7 }
  ],
  minutiTotali: 19
})
```

```mongo
db.contatti.updateOne(
  { _id: 1 },
  {
    $push: { chiamate: { giorno: ISODate('2027-07-02'), minuti: 9 } },
    $inc: { minutiTotali: 9 }
  }
)

db.contatti.findOne(
  { _id: 1 },
  { _id: 0, nome: 1, minutiTotali: 1, chiamate: { $slice: -1 } }
)
```

## I tre contatti con più minuti di chiamata {#ricetta-tre-piu-minuti}
tipo: ricetta
cosa: Somma i minuti delle chiamate per contatto, tiene i primi tre e va a prendere il nome nella collezione dei contatti.
cerca: classifica top tre più minuti somma chiamate lookup nome primi group
livello: medio
vedi: mongo.group-sum, mongo.agg-sort-limit, mongo.lookup-interno

Il `$limit` va prima del `$lookup`: così l’unione si fa solo per tre contatti e non per tutti.

### 1. Sommare i minuti per contatto
cosa: Un gruppo per `contattoId` con il totale dei minuti.

```mongo
{ $group: { _id: '$contattoId', minuti: { $sum: '$minuti' } } }
```

### 2. Prendere i primi tre
cosa: Ordina dal totale più alto e tiene tre risultati.

```mongo
{ $sort: { minuti: -1 } },
{ $limit: 3 }
```

### 3. Aggiungere il nome
cosa: `$lookup` cerca il contatto con quell’`_id`; `$unwind` trasforma l’array di un elemento in un documento.

```mongo
{ $lookup: { from: 'contatti', localField: '_id', foreignField: '_id', as: 'contatto' } },
{ $unwind: '$contatto' }
```

### Completo

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna' }, { _id: 2, nome: 'Marco' }, { _id: 3, nome: 'Giulia' },
  { _id: 4, nome: 'Luca' }, { _id: 6, nome: 'Paolo' }
])
db.chiamate.insertMany([
  { contattoId: 1, minuti: 12 }, { contattoId: 2, minuti: 4 }, { contattoId: 1, minuti: 7 },
  { contattoId: 3, minuti: 25 }, { contattoId: 6, minuti: 3 }, { contattoId: 2, minuti: 18 },
  { contattoId: 4, minuti: 9 }
])
```

```mongo
db.chiamate.aggregate([
  { $group: { _id: '$contattoId', minuti: { $sum: '$minuti' } } },
  { $sort: { minuti: -1 } },
  { $limit: 3 },
  { $lookup: { from: 'contatti', localField: '_id', foreignField: '_id', as: 'contatto' } },
  { $unwind: '$contatto' },
  { $project: { _id: 0, nome: '$contatto.nome', minuti: 1 } }
])
```

## Aggiornare molti documenti insieme {#ricetta-aggiorna-molti}
tipo: ricetta
cosa: Prova il filtro con un conteggio, poi lo usa in `updateMany` e confronta quanti documenti sono stati davvero cambiati.
cerca: aggiornare molti updateMany massa filtro conteggio sicuro modifiedCount gruppo
livello: base
vedi: mongo.update-many, mongo.current-date, mongo.delete-controlla

La stessa abitudine vale per `deleteMany`: filtro in una variabile, conteggio, poi l’operazione.

### 1. Salvare il filtro e contare
cosa: Con il filtro in una variabile sei certo di contare e aggiornare gli stessi documenti.

```mongo
const filtro = { citta: 'Milano' }
const quanti = db.contatti.countDocuments(filtro)
```

### 2. Aggiornare e controllare
cosa: `updateMany` restituisce `modifiedCount`: deve essere uguale al conteggio.

```mongo
const risultato = db.contatti.updateMany(filtro, { $set: { gruppo: 'Lavoro' } })
```

### Completo

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', citta: 'Roma' },
  { _id: 2, nome: 'Marco', citta: 'Milano' },
  { _id: 4, nome: 'Luca', citta: 'Milano' }
])
```

```mongo
const filtro = { citta: 'Milano' }
const quanti = db.contatti.countDocuments(filtro)

const risultato = db.contatti.updateMany(filtro, {
  $set: { gruppo: 'Lavoro' },
  $currentDate: { modificato: true }
})

print(`Da aggiornare: ${quanti}, aggiornati: ${risultato.modifiedCount}`)
```

```uscita
Da aggiornare: 2, aggiornati: 2
```

## Inserire o aggiornare un contatto per email {#ricetta-upsert-email}
tipo: ricetta
cosa: Un indice unico sull’email e un `upsert` creano il contatto se manca e lo aggiornano se esiste, senza mai creare doppioni.
cerca: upsert email inserisci o aggiorna unico duplicati sincronizzare import setOnInsert
livello: medio
vedi: mongo.upsert, mongo.set-on-insert, mongo.index-unique

Se due richieste arrivano insieme, l’indice unico fa fallire la seconda con `E11000`: nel codice si riprova.

### 1. Rendere unica l’email
cosa: L’indice unico impedisce due contatti con la stessa email.

```mongo
db.contatti.createIndex({ email: 1 }, { unique: true })
```

### 2. Aggiornare o creare
cosa: `$set` vale sempre, `$setOnInsert` solo quando il documento viene creato; `upsert: true` abilita la creazione.

```mongo
db.contatti.updateOne(
  { email },
  { $set: { nome }, $setOnInsert: { creato: new Date() } },
  { upsert: true }
)
```

### Completo

```mongo
db.contatti.createIndex({ email: 1 }, { unique: true })

const salva = (email, nome) => db.contatti.updateOne(
  { email },
  { $set: { nome }, $setOnInsert: { creato: new Date() } },
  { upsert: true }
)

salva('sara@example.com', 'Sara')
salva('sara@example.com', 'Sara Bruni')

print(db.contatti.countDocuments({ email: 'sara@example.com' }))
```

## Mostrare la rubrica a pagine {#ricetta-paginare}
tipo: ricetta
cosa: Calcola `skip` e `limit` dal numero di pagina e ordina in modo stabile, così una riga non compare in due pagine.
cerca: paginazione pagina skip limit offset pagine elenco ordinato per pagina
livello: base
vedi: mongo.skip, mongo.limit, mongo.sort-piu-campi

Per rubriche molto grandi `skip` rallenta: filtra invece per `_id` maggiore dell’ultimo letto e usa solo `limit`.

### 1. Ordinare in modo stabile
cosa: Aggiungere `_id` in fondo all’ordinamento rende l’ordine sempre uguale anche a parità di cognome.

```mongo
.sort({ cognome: 1, _id: 1 })
```

### 2. Saltare e limitare
cosa: La pagina `p` di `n` righe salta `(p - 1) * n` documenti.

```mongo
.skip((pagina - 1) * perPagina).limit(perPagina)
```

### Completo

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', cognome: 'Bianchi' }, { _id: 2, nome: 'Marco', cognome: 'Conti' },
  { _id: 3, nome: 'Giulia', cognome: 'Amato' }, { _id: 4, nome: 'Luca', cognome: 'Ferri' },
  { _id: 5, nome: 'Sara', cognome: 'Bruni' }, { _id: 6, nome: 'Paolo', cognome: 'Galli' },
  { _id: 7, nome: 'Elena', cognome: 'Costa' }, { _id: 8, nome: 'Davide', cognome: 'Marini' }
])
```

```mongo
const perPagina = 3
const pagina = 2

db.contatti.find({}, { _id: 0, nome: 1, cognome: 1 })
  .sort({ cognome: 1, _id: 1 })
  .skip((pagina - 1) * perPagina)
  .limit(perPagina)
```

```uscita
[
  { nome: 'Marco', cognome: 'Conti' },
  { nome: 'Elena', cognome: 'Costa' },
  { nome: 'Luca', cognome: 'Ferri' }
]
```

## Trovare i contatti senza email {#ricetta-senza-email}
tipo: ricetta
cosa: Con `$in: [null, '']` trova i contatti in cui l’email manca, è nulla o è un testo vuoto.
cerca: senza email mancante vuoto null stringa vuota campo assente contatti incompleti
livello: base
vedi: mongo.find-null, mongo.find-exists

`{ email: null }` da solo non trova le email scritte come testo vuoto, per questo si aggiunge `''`.

### 1. Il campo manca o è nullo
cosa: Il confronto con `null` trova anche i documenti senza il campo.

```mongo
{ email: null }
```

### 2. Includere il testo vuoto
cosa: Con `$in` unisci le due possibilità in una sola condizione.

```mongo
{ email: { $in: [null, ''] } }
```

### Completo

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', cognome: 'Bianchi', email: 'anna@example.com' },
  { _id: 5, nome: 'Sara', cognome: 'Bruni', email: '' },
  { _id: 8, nome: 'Davide', cognome: 'Marini' }
])
```

```mongo
db.contatti.find(
  { email: { $in: [null, ''] } },
  { _id: 0, nome: 1, cognome: 1 }
)
```

```uscita
[
  { nome: 'Sara', cognome: 'Bruni' },
  { nome: 'Davide', cognome: 'Marini' }
]
```

## Chi è nato negli anni Novanta {#ricetta-nati-anni-novanta}
tipo: ricetta
cosa: Un intervallo di date con `$gte` e `$lt` seleziona un decennio; il risultato è ordinato per data di nascita.
cerca: nati anni novanta decennio intervallo date 1990 1999 nascita periodo anno
livello: base
vedi: mongo.find-date, mongo.sort

Usa `$lt` con il primo giorno del periodo successivo: così non perdi i documenti dell’ultimo giorno.

### 1. Gli estremi
cosa: Dal primo gennaio 1990 incluso al primo gennaio 2000 escluso.

```mongo
{ nato: { $gte: ISODate('1990-01-01'), $lt: ISODate('2000-01-01') } }
```

### 2. Ordinare per data
cosa: Ordine crescente: dal più anziano al più giovane del gruppo.

```mongo
.sort({ nato: 1 })
```

### Completo

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', cognome: 'Bianchi', nato: ISODate('1990-05-12') },
  { _id: 2, nome: 'Marco', cognome: 'Conti', nato: ISODate('1985-11-03') },
  { _id: 3, nome: 'Giulia', cognome: 'Amato', nato: ISODate('1998-02-21') },
  { _id: 5, nome: 'Sara', cognome: 'Bruni' },
  { _id: 7, nome: 'Elena', cognome: 'Costa', nato: ISODate('2001-09-15') },
  { _id: 8, nome: 'Davide', cognome: 'Marini', nato: ISODate('1993-04-08') }
])
```

```mongo
db.contatti.find(
  { nato: { $gte: ISODate('1990-01-01'), $lt: ISODate('2000-01-01') } },
  { _id: 0, nome: 1, cognome: 1 }
).sort({ nato: 1 })
```

```uscita
[
  { nome: 'Anna', cognome: 'Bianchi' },
  { nome: 'Davide', cognome: 'Marini' },
  { nome: 'Giulia', cognome: 'Amato' }
]
```

## Calcolare i minuti totali di ogni contatto {#ricetta-minuti-totali}
tipo: ricetta
cosa: Se le chiamate stanno in un array incorporato, `$sum` sul percorso `chiamate.minuti` ne somma i valori senza bisogno di `$unwind`.
cerca: totale minuti somma array incorporato chiamate addFields sum percorso per contatto
livello: medio
vedi: mongo.group-sum, mongo.add-fields

Un array vuoto dà come somma 0: i contatti senza chiamate restano nel risultato.

### 1. Sommare i valori dell’array
cosa: `'$chiamate.minuti'` produce l’elenco dei minuti; `$sum` li somma.

```mongo
{ $addFields: { minutiTotali: { $sum: '$chiamate.minuti' } } }
```

### 2. Ordinare e scegliere i campi
cosa: Ordine decrescente per totale e proiezione dei soli campi che servono.

```mongo
{ $sort: { minutiTotali: -1 } },
{ $project: { _id: 0, nome: 1, minutiTotali: 1 } }
```

### Completo

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', chiamate: [{ minuti: 12 }, { minuti: 7 }] },
  { _id: 2, nome: 'Marco', chiamate: [{ minuti: 4 }, { minuti: 18 }] },
  { _id: 3, nome: 'Giulia', chiamate: [{ minuti: 25 }] },
  { _id: 5, nome: 'Sara', chiamate: [] }
])
```

```mongo
db.contatti.aggregate([
  { $addFields: { minutiTotali: { $sum: '$chiamate.minuti' } } },
  { $sort: { minutiTotali: -1 } },
  { $project: { _id: 0, nome: 1, minutiTotali: 1 } }
])
```

```uscita
[
  { nome: 'Giulia', minutiTotali: 25 },
  { nome: 'Marco', minutiTotali: 22 },
  { nome: 'Anna', minutiTotali: 19 },
  { nome: 'Sara', minutiTotali: 0 }
]
```

## Trovare i contatti che non hanno mai chiamato {#ricetta-senza-chiamate}
tipo: ricetta
cosa: Unisce i contatti alle chiamate con `$lookup` e tiene quelli per cui l’elenco delle chiamate è vuoto.
cerca: senza chiamate mai chiamato lookup size zero assenza corrispondenza anti join
livello: medio
vedi: mongo.lookup, mongo.find-size

Con collezioni grandi serve un indice su `chiamate.contattoId`, altrimenti ogni contatto scorre tutte le chiamate.

### 1. Unire le chiamate
cosa: Ogni contatto riceve l’array delle sue chiamate, vuoto se non ne ha.

```mongo
{ $lookup: { from: 'chiamate', localField: '_id', foreignField: 'contattoId', as: 'chiamate' } }
```

### 2. Tenere i contatti con l’array vuoto
cosa: `$size: 0` seleziona solo i contatti senza nessuna chiamata.

```mongo
{ $match: { chiamate: { $size: 0 } } }
```

### Completo

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna' }, { _id: 2, nome: 'Marco' }, { _id: 5, nome: 'Sara' },
  { _id: 7, nome: 'Elena' }, { _id: 8, nome: 'Davide' }
])
db.chiamate.insertMany([
  { contattoId: 1, minuti: 12 }, { contattoId: 2, minuti: 4 }, { contattoId: 1, minuti: 7 }
])
```

```mongo
db.contatti.aggregate([
  { $lookup: { from: 'chiamate', localField: '_id', foreignField: 'contattoId', as: 'chiamate' } },
  { $match: { chiamate: { $size: 0 } } },
  { $project: { _id: 0, nome: 1 } }
])
```

## Rinominare un campo in tutti i documenti {#ricetta-rinomina-campo}
tipo: ricetta
cosa: Conta i documenti che hanno ancora il vecchio nome, li rinomina con `$rename` e verifica che non ne restino.
cerca: rinominare campo migrazione rename cambiare nome colonna tutti documenti schema
livello: medio
vedi: mongo.rename, mongo.update-many

Dopo la migrazione aggiorna anche il codice che legge il campo, e gli indici che lo usavano.

### 1. Contare chi ha il vecchio nome
cosa: `$exists: true` trova i documenti da migrare.

```mongo
db.contatti.countDocuments({ cell: { $exists: true } })
```

### 2. Rinominare
cosa: `$rename` sposta il valore sotto il nuovo nome; i documenti senza il campo non cambiano.

```mongo
db.contatti.updateMany({}, { $rename: { cell: 'telefono' } })
```

### Completo

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', cell: '333 000 0101' },
  { _id: 2, nome: 'Marco', cell: '333 000 0102' },
  { _id: 3, nome: 'Giulia', telefono: '333 000 0103' }
])
```

```mongo
const prima = db.contatti.countDocuments({ cell: { $exists: true } })
const risultato = db.contatti.updateMany({}, { $rename: { cell: 'telefono' } })
const rimasti = db.contatti.countDocuments({ cell: { $exists: true } })

print(`Da migrare: ${prima}, migrati: ${risultato.modifiedCount}, rimasti: ${rimasti}`)
```

```uscita
Da migrare: 2, migrati: 2, rimasti: 0
```

## Eliminare un contatto con le sue chiamate {#ricetta-elimina-con-chiamate}
tipo: ricetta
cosa: Elimina il contatto e tutte le sue chiamate in una transazione: o spariscono entrambi o non cambia niente.
cerca: eliminare contatto chiamate transazione cascade cancellare collegati sessione atomico
livello: avanzato
vedi: mongo.transazione-esegui, mongo.transazione-abort, mongo.replica-set-locale

Richiede un replica set. Se le chiamate stanno nell’array del contatto, è sufficiente un `deleteOne` e la transazione non serve.

### 1. Aprire la sessione
cosa: Le collezioni da usare nella transazione si prendono dalla sessione, non da `db`.

```mongo
const sessione = db.getMongo().startSession()
const rubrica = sessione.getDatabase('rubrica')
```

### 2. Eliminare e confermare
cosa: Se tutto va bene `commitTransaction` rende definitive le due eliminazioni, altrimenti `abortTransaction` le annulla.

```mongo
sessione.startTransaction()
rubrica.chiamate.deleteMany({ contattoId: 8 })
rubrica.contatti.deleteOne({ _id: 8 })
sessione.commitTransaction()
```

### Completo

```mongo
const sessione = db.getMongo().startSession()
const rubrica = sessione.getDatabase('rubrica')

sessione.startTransaction()
try {
  const chiamate = rubrica.chiamate.deleteMany({ contattoId: 8 })
  const contatto = rubrica.contatti.deleteOne({ _id: 8 })
  sessione.commitTransaction()
  print(`Eliminati ${contatto.deletedCount} contatto e ${chiamate.deletedCount} chiamate`)
} catch (errore) {
  sessione.abortTransaction()
  print('Annullato: ' + errore.message)
} finally {
  sessione.endSession()
}
```

## Le chiamate di un mese con il nome del contatto {#ricetta-chiamate-giugno}
tipo: ricetta
cosa: Filtra le chiamate di giugno 2027, aggiunge il nome del contatto con `$lookup` e le ordina per giorno.
cerca: chiamate mese giugno nome contatto lookup periodo filtro data unione ordinate
livello: medio
vedi: mongo.lookup-interno, mongo.find-date

Filtra per data prima del `$lookup`: l’unione si fa solo sulle chiamate del mese.

### 1. Filtrare il mese
cosa: Dal primo giugno incluso al primo luglio escluso.

```mongo
{ $match: { giorno: { $gte: ISODate('2027-06-01'), $lt: ISODate('2027-07-01') } } }
```

### 2. Aggiungere il nome
cosa: `$lookup` e `$unwind` portano nel documento il contatto collegato.

```mongo
{ $lookup: { from: 'contatti', localField: 'contattoId', foreignField: '_id', as: 'contatto' } },
{ $unwind: '$contatto' }
```

### Completo

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna' }, { _id: 2, nome: 'Marco' },
  { _id: 3, nome: 'Giulia' }, { _id: 6, nome: 'Paolo' }
])
db.chiamate.insertMany([
  { contattoId: 1, giorno: ISODate('2027-05-03'), minuti: 12 },
  { contattoId: 2, giorno: ISODate('2027-05-04'), minuti: 4 },
  { contattoId: 1, giorno: ISODate('2027-06-10'), minuti: 7 },
  { contattoId: 3, giorno: ISODate('2027-06-11'), minuti: 25 },
  { contattoId: 6, giorno: ISODate('2027-06-12'), minuti: 3 },
  { contattoId: 2, giorno: ISODate('2027-07-01'), minuti: 18 }
])
```

```mongo
db.chiamate.aggregate([
  { $match: { giorno: { $gte: ISODate('2027-06-01'), $lt: ISODate('2027-07-01') } } },
  { $lookup: { from: 'contatti', localField: 'contattoId', foreignField: '_id', as: 'contatto' } },
  { $unwind: '$contatto' },
  { $sort: { giorno: 1 } },
  { $project: { _id: 0, nome: '$contatto.nome', giorno: 1, minuti: 1 } }
])
```
