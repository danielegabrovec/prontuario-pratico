---
argomento: inserire
titolo: Inserire documenti
intro: insertOne e insertMany, documenti annidati, array, date e numeri.
---

## Inserire un documento {#insert-one}
sintassi: db.collezione.insertOne(documento)
cosa: Aggiunge un documento alla collezione e restituisce l’`_id` con cui è stato salvato. Se manca l’`_id`, lo genera MongoDB.
cerca: inserire aggiungere nuovo documento record insert salvare creare
concetto: sql.inserisci
livello: base
vedi: mongo.insert-many, mongo.driver-insert-one

```mongo
db.contatti.insertOne({ _id: 1, nome: 'Anna', cognome: 'Bianchi', citta: 'Roma' })
```

```uscita
{ acknowledged: true, insertedId: 1 }
```

## Inserire più documenti {#insert-many}
sintassi: db.collezione.insertMany([documento1, documento2])
cosa: Inserisce una lista di documenti con una sola richiesta al server: è molto più veloce di tanti `insertOne` in fila.
cerca: inserire molti più documenti lista array bulk insertMany massa caricare
concetto: sql.inserisci-molte
livello: base
vedi: mongo.insert-ordered

```mongo
db.contatti.insertMany([
  { _id: 2, nome: 'Marco', cognome: 'Conti' },
  { _id: 3, nome: 'Giulia', cognome: 'Amato' }
])
```

## Inserire senza fermarsi al primo errore {#insert-ordered}
sintassi: db.collezione.insertMany(documenti, { ordered: false })
cosa: Con `ordered: false` MongoDB prova tutti i documenti e segnala alla fine gli errori; con il valore predefinito `true` si ferma al primo errore.
cerca: ordered insertMany errore duplicato continuare saltare fermarsi bulk
livello: medio
vedi: mongo.insert-duplicato

I documenti già inseriti prima dell’errore restano nella collezione in entrambi i casi.

```mongo
db.contatti.insertMany([
  { _id: 1, nome: 'Anna' },
  { _id: 1, nome: 'Doppione' },
  { _id: 2, nome: 'Marco' }
], { ordered: false })
```

## Scegliere l’_id da soli {#insert-id-proprio}
sintassi: { _id: valore, … }
cosa: L’`_id` può essere di qualsiasi tipo tranne un array: numero, testo, `UUID`. Deve essere unico nella collezione.
cerca: _id personalizzato proprio chiave testo numero uuid scegliere
livello: medio
vedi: mongo.id-obbligatorio

Usa un `_id` tuo solo se hai già un identificatore naturale e stabile, come un codice.

```mongo
db.gruppi.insertMany([
  { _id: 'famiglia', nome: 'Famiglia' },
  { _id: 'amici', nome: 'Amici' }
])
```

## Inserire un documento annidato {#insert-annidato}
sintassi: { campo: { sottocampo: valore } }
cosa: Un valore può essere a sua volta un documento: così tieni insieme i dati che si leggono insieme, per esempio l’indirizzo di un contatto.
cerca: annidato incorporato embedded sottodocumento oggetto dentro oggetto indirizzo
livello: base
vedi: mongo.find-punto, mongo.modello-incorpora-riferisci

```mongo
db.contatti.insertOne({
  nome: 'Anna',
  indirizzo: { via: 'Via Roma 1', cap: '00100', citta: 'Roma' }
})
```

## Inserire un array {#insert-array}
sintassi: { campo: [valore1, valore2] }
cosa: Un campo può contenere una lista di valori, anche di documenti. Serve per telefoni, etichette, righe di un ordine.
cerca: array lista elenco più valori campo multiplo etichette tag
livello: base
vedi: mongo.find-array-contiene, mongo.push

```mongo
db.contatti.insertOne({
  nome: 'Marco',
  telefoni: ['333 000 0102', '06 555 0102'],
  gruppi: ['Lavoro', 'Amici']
})
```

## Scrivere una data {#insert-date}
sintassi: ISODate('AAAA-MM-GGTHH:MM:SSZ')
cosa: `ISODate` e `new Date` creano un valore di tipo data. Un testo come `'1990-05-12'` resta un testo e non si confronta come una data.
cerca: data date ISODate new Date nato compleanno tipo data utc
livello: base
vedi: mongo.find-date

Le date sono sempre salvate in UTC: `ISODate('1990-05-12')` vale la mezzanotte UTC di quel giorno.

```mongo
db.contatti.insertOne({ nome: 'Anna', nato: ISODate('1990-05-12') })
db.contatti.insertOne({ nome: 'Marco', nato: new Date('1985-11-03') })
```

## Salvare data e ora di adesso {#insert-adesso}
sintassi: new Date()
cosa: `new Date()` senza argomenti dà il momento attuale. Per mettere la data del server in un aggiornamento esiste anche `$currentDate`.
cerca: adesso ora corrente timestamp now creato il data inserimento
livello: base
uscita: varia
vedi: mongo.current-date

`Date.now()` restituisce invece un numero (millisecondi), non una data.

```mongo
db.chiamate.insertOne({ contattoId: 1, minuti: 5, inizio: new Date() })
```

## Scegliere il tipo dei numeri {#insert-numeri}
sintassi: NumberInt(5) · NumberLong('…') · NumberDecimal('…')
cosa: Le funzioni `NumberInt`, `NumberLong` e `NumberDecimal` salvano il numero con il tipo preciso. `NumberDecimal` serve per gli importi, perché evita gli errori dei decimali in virgola mobile.
cerca: numero intero long decimal decimal128 double tipo prezzo importo precisione
livello: avanzato

```mongo
db.prodotti.insertOne({
  quantita: NumberInt(5),
  codice: NumberLong('9007199254740993'),
  prezzo: NumberDecimal('19.99')
})
```

## L’errore di chiave duplicata {#insert-duplicato}
sintassi: E11000 duplicate key error
cosa: Inserire un documento con un `_id` (o un valore di un indice unico) già presente fallisce con l’errore `E11000`: il secondo documento non viene salvato.
cerca: E11000 duplicato duplicate key errore unico chiave già esistente
livello: base
vedi: mongo.index-unique, mongo.upsert

```mongo
db.contatti.insertOne({ _id: 1, nome: 'Anna' })
db.contatti.insertOne({ _id: 1, nome: 'Altra Anna' })
```

```uscita
MongoServerError: E11000 duplicate key error collection: rubrica.contatti index: _id_ dup key: { _id: 1 }
```
