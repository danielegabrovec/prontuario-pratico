---
argomento: modellazione
titolo: Modellare i dati
intro: Decidere la forma dei documenti: incorporare o riferire, relazioni, limiti e quando è meglio un database SQL.
---

## Incorporare o riferire {#modello-incorpora-riferisci}
sintassi: { campo: [ … ] }  oppure  { altraCollezione: id }
cosa: Incorpora i dati che si leggono insieme e crescono poco. Riferisci, con un id in un’altra collezione, quelli che crescono molto, servono da soli o sono condivisi.
cerca: modellazione incorporare riferimento embedding referencing schema design normalizzare denormalizzare scelta
livello: medio
vedi: mongo.modello-uno-a-molti-incorporato, mongo.modello-uno-a-molti-riferimento

La domanda guida è: quali dati leggo insieme? Una query su un solo documento è più semplice e veloce di un `$lookup`.

```mongo
// incorporato: le chiamate stanno dentro il contatto
db.contatti.insertOne({ _id: 1, nome: 'Anna', chiamate: [{ minuti: 12 }, { minuti: 7 }] })

// riferito: le chiamate stanno in un’altra collezione
db.chiamate.insertOne({ contattoId: 1, minuti: 12 })
```

## Uno-a-molti con un array incorporato {#modello-uno-a-molti-incorporato}
sintassi: { _id: 1, telefoni: [valore1, valore2] }
cosa: Per relazioni con pochi elementi che si leggono sempre insieme al padre, come i telefoni o gli indirizzi di un contatto, metti i figli in un array nel documento.
cerca: uno a molti incorporato array figli telefoni indirizzi relazione embedded
livello: base
vedi: mongo.modello-array-illimitati

Si legge e si scrive con una sola operazione, anche in modo atomico.

```mongo
db.contatti.insertOne({
  _id: 2,
  nome: 'Marco',
  telefoni: [
    { tipo: 'cellulare', numero: '333 000 0102' },
    { tipo: 'ufficio', numero: '02 555 0102' }
  ]
})
```

## Uno-a-molti con riferimenti {#modello-uno-a-molti-riferimento}
sintassi: { contattoId: idDelContatto }
cosa: Quando i figli sono molti o crescono nel tempo, come le chiamate, mettili in una collezione propria con l’id del padre. Per leggerli insieme usi `$lookup`.
cerca: uno a molti riferimento collezione separata figli foreign key id padre
livello: base
vedi: mongo.lookup, mongo.index-composto

Crea un indice sul campo che riferisce il padre: è quello su cui cercherai.

```mongo
db.chiamate.createIndex({ contattoId: 1, giorno: -1 })
db.chiamate.insertMany([
  { contattoId: 1, giorno: ISODate('2027-05-03'), minuti: 12 },
  { contattoId: 1, giorno: ISODate('2027-06-10'), minuti: 7 }
])
```

## Molti-a-molti con un array di id {#modello-molti-a-molti}
sintassi: { gruppiId: [id1, id2] }
cosa: Per relazioni in cui entrambi i lati hanno molti elementi, come contatti e gruppi, tieni un array di id da un lato solo, di solito quello che ne ha meno.
cerca: molti a molti many to many relazione array id tabella ponte
livello: medio
vedi: mongo.lookup

Un indice su un campo array indicizza ogni elemento: la ricerca «tutti i contatti del gruppo 2» è veloce.

```mongo
db.gruppi.insertMany([{ _id: 1, nome: 'Famiglia' }, { _id: 2, nome: 'Amici' }])
db.contatti.insertOne({ _id: 1, nome: 'Anna', gruppiId: [1, 2] })
db.contatti.createIndex({ gruppiId: 1 })
db.contatti.find({ gruppiId: 2 })
```

## Schema flessibile e i suoi rischi {#modello-schema-flessibile}
sintassi: documenti diversi nella stessa collezione
cosa: MongoDB non obbliga i documenti ad avere gli stessi campi: comodo per evolvere i dati, ma un errore di battitura crea un campo nuovo senza avvisarti.
cerca: schema flessibile schemaless campi diversi errori battitura incoerenza dati validazione rischio
livello: medio
vedi: mongo.validator-create

Lo schema esiste comunque, ma sta nel codice dell’applicazione: scrivilo anche nel database con la validazione `$jsonSchema`.

```mongo
db.contatti.insertMany([
  { nome: 'Anna', telefono: '333 000 0101' },
  { nome: 'Marco', telefon: '333 000 0102' }
])
db.contatti.find({ telefono: { $exists: false } })
```

## Il limite di 16 MB per documento {#modello-limite-16mb}
sintassi: Object.bsonsize(documento)
cosa: Un documento può occupare al massimo 16 MiB. `Object.bsonsize` ne dice la dimensione in byte: se un array cresce senza limite, prima o poi arrivi a quel tetto.
cerca: limite 16 MB dimensione documento bsonsize troppo grande massimo byte array enorme
livello: avanzato
vedi: mongo.modello-array-illimitati

Il limite riguarda il singolo documento, non la collezione, che può contenere miliardi di documenti.

```mongo
Object.bsonsize(db.contatti.findOne({ _id: 1 }))
```

## Array che crescono senza limite {#modello-array-illimitati}
sintassi: un documento per periodo, con un array limitato
cosa: Un array che cresce per sempre rallenta gli aggiornamenti e arriva al limite di 16 MB. Spezzalo in documenti per periodo, per esempio uno al mese, o usa una collezione separata.
cerca: array illimitato bucket pattern periodo documento per mese crescita chiamate storico
livello: avanzato
vedi: mongo.modello-limite-16mb, mongo.upsert

Con `upsert` il documento del mese si crea alla prima chiamata e si riempie dopo.

```mongo
db.chiamateMensili.updateOne(
  { contattoId: 1, mese: '2027-06' },
  { $push: { chiamate: { giorno: ISODate('2027-06-10'), minuti: 7 } } },
  { upsert: true }
)
```

## Copiare un dato per leggere più in fretta {#modello-duplica}
sintassi: { contatto: { _id: 1, nome: 'Anna' } }
cosa: Duplicare in un documento il dato che leggi spesso, come il nome del contatto dentro la chiamata, evita un `$lookup`. Il prezzo è che, se il dato cambia, devi aggiornarlo in tutte le copie.
cerca: duplicare denormalizzare copia dato ridondanza lettura veloce evitare lookup subset pattern
livello: avanzato

Conviene per dati che cambiano di rado, come un nome o un titolo.

```mongo
db.chiamate.insertOne({ contatto: { _id: 1, nome: 'Anna' }, minuti: 12 })

db.chiamate.updateMany(
  { 'contatto._id': 1 },
  { $set: { 'contatto.nome': 'Anna Maria' } }
)
```

## Quando scegliere SQL invece di MongoDB {#modello-quando-sql}
sintassi: relazioni complesse e consistenza forte → database relazionale
cosa: Se i dati sono molto collegati tra loro, li interroghi in modi imprevedibili o ti servono vincoli e transazioni su molte tabelle, un database relazionale è la scelta più semplice.
cerca: sql relazionale scegliere confronto join molte relazioni vincoli integrità quando usare mongodb
livello: medio
vedi: sql.join-tre-tabelle, mongo.lookup

MongoDB rende più comodi i dati a forma di documento, con schema che cambia e letture per documento intero. Non è una scelta di moda: dipende da come leggi i dati.

```mongo
// Tre collezioni da unire: in SQL bastano due JOIN, qui servono due $lookup
db.chiamate.aggregate([
  { $lookup: { from: 'contatti', localField: 'contattoId', foreignField: '_id', as: 'contatto' } },
  { $unwind: '$contatto' },
  { $lookup: { from: 'gruppi', localField: 'contatto.gruppoId', foreignField: '_id', as: 'gruppo' } }
])
```
