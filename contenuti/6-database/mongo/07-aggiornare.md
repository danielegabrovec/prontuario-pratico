---
argomento: aggiornare
titolo: Aggiornare documenti
intro: updateOne e updateMany con gli operatori $set, $inc, $push e gli altri, upsert, sostituzioni e aggiornamenti con lettura.
---

## Aggiornare un documento {#update-one}
sintassi: db.collezione.updateOne(filtro, { $set: { campo: valore } })
cosa: Cambia il primo documento che corrisponde al filtro. Senza un operatore come `$set` il comando dà errore: così non sostituisci per sbaglio tutto il documento.
cerca: aggiornare modificare cambiare update set campo valore uno solo risultato matchedCount
concetto: sql.aggiorna
livello: base
vedi: mongo.update-many, mongo.set-annidato

`matchedCount` dice quanti documenti hanno corrisposto al filtro, `modifiedCount` quanti sono davvero cambiati: se il valore era già quello, il secondo è 0.

```mongo prepara
db.contatti.insertOne({ _id: 1, nome: 'Anna', telefono: '333 000 0101' })
```

```mongo
db.contatti.updateOne({ _id: 1 }, { $set: { telefono: '333 000 0199' } })
```

```uscita
{
  acknowledged: true,
  insertedId: null,
  matchedCount: 1,
  modifiedCount: 1,
  upsertedCount: 0
}
```

## Aggiornare più documenti {#update-many}
sintassi: db.collezione.updateMany(filtro, aggiornamento)
cosa: Applica l’aggiornamento a tutti i documenti che corrispondono al filtro. Con il filtro vuoto `{}` li cambia tutti.
cerca: aggiornare molti tutti documenti massa updateMany filtro vuoto
livello: base
vedi: mongo.update-pipeline, mongo.ricetta-aggiorna-molti

Prima di un `updateMany` pericoloso prova lo stesso filtro con `countDocuments`.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', citta: 'Roma' },
  { _id: 2, nome: 'Marco', citta: 'Milano' },
  { _id: 4, nome: 'Luca', citta: 'Milano' }
])
```

```mongo
db.contatti.updateMany({ citta: 'Milano' }, { $set: { gruppo: 'Lavoro' } })
```

```uscita
{
  acknowledged: true,
  insertedId: null,
  matchedCount: 2,
  modifiedCount: 2,
  upsertedCount: 0
}
```

## Cambiare un campo annidato {#set-annidato}
sintassi: { $set: { 'campo.sottocampo': valore } }
cosa: Con la notazione punto cambi un solo campo dentro un documento incorporato, senza toccare gli altri. Scrivere il sottodocumento intero lo sostituirebbe.
cerca: annidato punto sottocampo set indirizzo incorporato modificare dentro oggetto
livello: base
vedi: mongo.find-punto

```mongo prepara
db.contatti.insertOne({ _id: 1, nome: 'Anna', indirizzo: { via: 'Via Roma 1', citta: 'Roma' } })
```

```mongo
db.contatti.updateOne({ _id: 1 }, { $set: { 'indirizzo.via': 'Via Dante 5' } })
```

## Togliere un campo: $unset {#unset}
sintassi: { $unset: { campo: '' } }
cosa: Rimuove il campo dal documento. Il valore scritto accanto al nome non conta: per convenzione è il testo vuoto.
cerca: rimuovere eliminare campo unset togliere cancellare colonna proprietà
livello: base

Per tutti i documenti usa `updateMany({}, …)`. Il campo sparisce, non diventa `null`.

```mongo prepara
db.contatti.insertOne({ _id: 1, nome: 'Anna', telefono: '333 000 0101' })
```

```mongo
db.contatti.updateOne({ _id: 1 }, { $unset: { telefono: '' } })
```

## Aumentare o diminuire un numero: $inc {#inc}
sintassi: { $inc: { campo: incremento } }
cosa: Somma un numero al valore del campo in modo atomico; con un numero negativo sottrae. Se il campo manca, lo crea con quel valore.
cerca: incrementare contatore somma aumentare diminuire inc numero atomico visite
livello: base

L’operazione è atomica: due `$inc` simultanei non si sovrascrivono, a differenza di leggere, sommare e riscrivere.

```mongo prepara
db.contatti.insertOne({ _id: 1, nome: 'Anna', visite: 3 })
```

```mongo
db.contatti.updateOne({ _id: 1 }, { $inc: { visite: 1 } })
```

## Rinominare un campo: $rename {#rename}
sintassi: { $rename: { vecchioNome: 'nuovoNome' } }
cosa: Cambia il nome di un campo in tutti i documenti selezionati, mantenendo il valore.
cerca: rinominare campo rename nome colonna migrazione cambiare chiave
livello: medio
vedi: mongo.ricetta-rinomina-campo

```mongo prepara
db.contatti.insertOne({ _id: 1, nome: 'Anna', cell: '333 000 0101' })
```

```mongo
db.contatti.updateMany({}, { $rename: { cell: 'telefono' } })
```

## Segnare la data di modifica: $currentDate {#current-date}
sintassi: { $currentDate: { campo: true } }
cosa: Scrive nel campo la data e l’ora attuali del server. Utile per un campo «ultima modifica» sempre coerente.
cerca: data corrente modifica aggiornato il timestamp currentDate ora server
livello: medio
vedi: mongo.insert-adesso

Con `{ $type: 'timestamp' }` al posto di `true` salva un timestamp interno invece di una data.

```mongo prepara
db.contatti.insertOne({ _id: 1, nome: 'Anna' })
```

```mongo
db.contatti.updateOne(
  { _id: 1 },
  { $set: { telefono: '333 000 0199' }, $currentDate: { modificato: true } }
)
```

## Aggiungere un elemento a un array: $push {#push}
sintassi: { $push: { campoArray: valore } }
cosa: Aggiunge il valore in fondo all’array. Se il campo non esiste, lo crea come array con quell’unico elemento.
cerca: aggiungere array push fondo elemento lista append chiamata
livello: base
vedi: mongo.add-to-set, mongo.ricetta-aggiungi-chiamata

`$push` aggiunge anche se il valore c’è già: per evitare i doppioni usa `$addToSet`.

```mongo prepara
db.contatti.insertOne({ _id: 1, nome: 'Anna', chiamate: [{ minuti: 12 }] })
```

```mongo
db.contatti.updateOne({ _id: 1 }, { $push: { chiamate: { minuti: 9 } } })
```

## Aggiungere più elementi e tenerne un massimo {#push-each}
sintassi: { $push: { campoArray: { $each: [...], $slice: -n } } }
cosa: `$each` aggiunge una lista di elementi in una volta; `$slice` taglia l’array dopo l’aggiunta, per esempio per tenere solo gli ultimi `n`.
cerca: push each slice ultimi elementi limite lunghezza array cronologia più elementi
livello: medio
vedi: mongo.modello-array-illimitati

`$sort` e `$position` dentro lo stesso `$push` ordinano l’array e scelgono dove inserire.

```mongo prepara
db.contatti.insertOne({ _id: 1, nome: 'Anna', ultime: [3, 5] })
```

```mongo
db.contatti.updateOne(
  { _id: 1 },
  { $push: { ultime: { $each: [8, 2], $slice: -3 } } }
)
```

## Aggiungere a un array senza doppioni: $addToSet {#add-to-set}
sintassi: { $addToSet: { campoArray: valore } }
cosa: Aggiunge il valore all’array solo se non c’è già: l’array si comporta come un insieme.
cerca: aggiungere unico senza doppioni insieme set addToSet evitare duplicati array
livello: base
vedi: mongo.push

Per aggiungere più valori usa `{ $each: [...] }` dentro `$addToSet`.

```mongo prepara
db.contatti.insertOne({ _id: 1, nome: 'Anna', gruppi: ['Famiglia'] })
```

```mongo
db.contatti.updateOne({ _id: 1 }, { $addToSet: { gruppi: 'Amici' } })
```

## Togliere elementi da un array: $pull {#pull}
sintassi: { $pull: { campoArray: valoreOCondizione } }
cosa: Rimuove dall’array tutti gli elementi uguali al valore o che rispettano la condizione.
cerca: rimuovere elemento array pull togliere eliminare dalla lista condizione
livello: base

Con array di documenti la condizione riguarda i campi dell’elemento: `{ $pull: { chiamate: { minuti: { $lt: 5 } } } }`.

```mongo prepara
db.contatti.insertOne({ _id: 1, nome: 'Anna', gruppi: ['Famiglia', 'Lavoro', 'Amici'] })
```

```mongo
db.contatti.updateOne({ _id: 1 }, { $pull: { gruppi: 'Lavoro' } })
```

## Aggiornare l’elemento trovato: operatore $ {#posizionale}
sintassi: { $set: { 'campoArray.$.sottocampo': valore } }
cosa: Il `$` dopo il nome dell’array indica il primo elemento che ha corrisposto alla condizione del filtro. Serve a modificare proprio quello.
cerca: posizionale elemento array trovato modificare dentro array indice dollaro match
livello: medio
vedi: mongo.array-filters, mongo.find-elemmatch

Il campo dell’array deve comparire nel filtro, altrimenti MongoDB non sa quale elemento intendi.

```mongo prepara
db.contatti.insertOne({
  _id: 1, nome: 'Anna',
  chiamate: [{ minuti: 12 }, { minuti: 7 }]
})
```

```mongo
db.contatti.updateOne(
  { _id: 1, 'chiamate.minuti': 7 },
  { $set: { 'chiamate.$.tipo': 'breve' } }
)
```

## Aggiornare più elementi di un array: arrayFilters {#array-filters}
sintassi: { $set: { 'campoArray.$[nome].campo': valore } }, { arrayFilters: [...] }
cosa: `$[]` colpisce ogni elemento dell’array; `$[nome]` colpisce solo quelli che rispettano il filtro dato in `arrayFilters`.
cerca: arrayFilters tutti elementi array aggiornare condizione identificatore filtrato dollaro parentesi
livello: avanzato
vedi: mongo.posizionale

L’identificatore tra parentesi quadre deve cominciare con una lettera minuscola e comparire anche in `arrayFilters`.

```mongo prepara
db.contatti.insertOne({
  _id: 1, nome: 'Anna',
  chiamate: [{ minuti: 12 }, { minuti: 3 }, { minuti: 2 }]
})
```

```mongo
db.contatti.updateOne(
  { _id: 1 },
  { $set: { 'chiamate.$[c].tipo': 'breve' } },
  { arrayFilters: [{ 'c.minuti': { $lt: 5 } }] }
)
```

## Inserire o aggiornare: upsert {#upsert}
sintassi: db.collezione.updateOne(filtro, aggiornamento, { upsert: true })
cosa: Se nessun documento corrisponde al filtro, ne crea uno nuovo partendo dai campi del filtro e dall’aggiornamento; altrimenti aggiorna quello trovato.
cerca: upsert inserire o aggiornare se non esiste crea merge update insert
concetto: sql.inserisci-o-aggiorna
livello: medio
uscita: varia
vedi: mongo.set-on-insert, mongo.index-unique

Per evitare doppioni in caso di richieste simultanee, metti un indice unico sul campo del filtro.

```mongo
db.contatti.updateOne(
  { email: 'sara@example.com' },
  { $set: { nome: 'Sara', cognome: 'Bruni' } },
  { upsert: true }
)
```

## Valori solo alla creazione: $setOnInsert {#set-on-insert}
sintassi: { $setOnInsert: { campo: valore } }
cosa: Con `upsert`, i campi di `$setOnInsert` vengono scritti solo se il documento viene creato; se esiste già, restano come sono.
cerca: setOnInsert upsert solo creazione valore iniziale data creazione primo inserimento
livello: avanzato
vedi: mongo.upsert

```mongo
db.contatti.updateOne(
  { email: 'sara@example.com' },
  {
    $set: { nome: 'Sara', visto: new Date() },
    $setOnInsert: { creato: new Date() }
  },
  { upsert: true }
)
```

## Sostituire un intero documento {#replace-one}
sintassi: db.collezione.replaceOne(filtro, nuovoDocumento)
cosa: Sostituisce tutto il documento trovato con quello nuovo, tranne l’`_id`. I campi che non riscrivi spariscono.
cerca: sostituire replace documento intero riscrivere rimpiazzare tutti i campi
livello: medio
vedi: mongo.update-one

Il documento nuovo non può contenere operatori come `$set`.

```mongo prepara
db.contatti.insertOne({ _id: 1, nome: 'Anna', cognome: 'Bianchi', telefono: '333 000 0101' })
```

```mongo
db.contatti.replaceOne({ _id: 1 }, { nome: 'Anna', cognome: 'Rossi' })
```

## Aggiornare e ricevere il documento {#find-one-and-update}
sintassi: db.collezione.findOneAndUpdate(filtro, aggiornamento, { returnDocument: 'after' })
cosa: Aggiorna un documento e lo restituisce nello stesso comando, in modo atomico. Con `'after'` ricevi il documento già aggiornato, con `'before'` (predefinito) quello di prima.
cerca: findOneAndUpdate restituire documento aggiornato returnDocument after before atomico contatore
livello: medio
vedi: mongo.find-one-and-delete, mongo.driver-update-one

È il modo giusto di fare contatori o code: leggi e modifichi senza che un altro processo si inserisca in mezzo.

```mongo prepara
db.contatti.insertOne({ _id: 1, nome: 'Anna', visite: 3 })
```

```mongo
db.contatti.findOneAndUpdate(
  { _id: 1 },
  { $inc: { visite: 1 } },
  { returnDocument: 'after' }
)
```

```uscita
{ _id: 1, nome: 'Anna', visite: 4 }
```

## Aggiornare con una pipeline {#update-pipeline}
sintassi: db.collezione.updateMany(filtro, [{ $set: { campo: espressione } }])
cosa: Se il secondo argomento è un array, è una pipeline: puoi calcolare un campo a partire da altri campi dello stesso documento.
cerca: pipeline aggiornamento calcolato campo da altri campi expr concat update array
livello: avanzato
da: MongoDB 4.2
vedi: mongo.add-fields

I nomi dei campi nelle espressioni si scrivono con il `$` davanti.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', cognome: 'Bianchi' },
  { _id: 2, nome: 'Marco', cognome: 'Conti' }
])
```

```mongo
db.contatti.updateMany({}, [
  { $set: { nomeCompleto: { $concat: ['$nome', ' ', '$cognome'] } } }
])
```

## Eseguire più operazioni insieme: bulkWrite {#bulk-write}
sintassi: db.collezione.bulkWrite([{ insertOne: … }, { updateOne: … }, { deleteOne: … }])
cosa: Invia in una sola richiesta una lista di operazioni di tipo diverso: inserimenti, aggiornamenti, eliminazioni.
cerca: bulkWrite operazioni multiple batch insieme una richiesta massa misto
livello: avanzato
vedi: mongo.insert-many

Come per `insertMany`, con `{ ordered: false }` le operazioni non si fermano al primo errore.

```mongo
db.contatti.bulkWrite([
  { insertOne: { document: { _id: 9, nome: 'Irene' } } },
  { updateOne: { filter: { _id: 1 }, update: { $set: { preferito: true } } } },
  { deleteOne: { filter: { _id: 2 } } }
])
```
