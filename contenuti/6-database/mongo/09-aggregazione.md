---
argomento: aggregazione
titolo: Aggregazione
intro: La pipeline di aggregazione: filtrare, raggruppare, calcolare, spezzare gli array e unire collezioni.
---

## Costruire una pipeline {#aggregate-base}
sintassi: db.collezione.aggregate([fase1, fase2, …])
cosa: Una pipeline è una lista di fasi: ogni fase riceve i documenti della precedente e passa il suo risultato alla successiva. Si usa per filtrare, raggruppare e calcolare.
cerca: aggregate pipeline fasi stage aggregazione calcoli report group by
livello: base
vedi: mongo.agg-match, mongo.group-conta

Metti `$match` e `$limit` il più presto possibile: meno documenti restano da elaborare nelle fasi dopo.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', citta: 'Roma', preferito: true },
  { _id: 2, nome: 'Marco', citta: 'Milano', preferito: false },
  { _id: 3, nome: 'Giulia', citta: 'Torino', preferito: true }
])
```

```mongo
db.contatti.aggregate([
  { $match: { preferito: true } },
  { $sort: { nome: 1 } },
  { $project: { _id: 0, nome: 1, citta: 1 } }
])
```

## Filtrare con $match {#agg-match}
sintassi: { $match: filtro }
cosa: Lascia passare solo i documenti che corrispondono al filtro, che si scrive come quello di `find`. Come prima fase può usare gli indici.
cerca: match filtro fase pipeline where selezione aggregazione primo
livello: base
vedi: mongo.find-filtro

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', citta: 'Roma' },
  { _id: 2, nome: 'Marco', citta: 'Milano' },
  { _id: 3, nome: 'Giulia', citta: 'Torino' }
])
```

```mongo
db.contatti.aggregate([
  { $match: { citta: { $in: ['Roma', 'Torino'] } } },
  { $project: { _id: 0, nome: 1 } }
])
```

```uscita
[ { nome: 'Anna' }, { nome: 'Giulia' } ]
```

## Contare per gruppo con $group {#group-conta}
sintassi: { $group: { _id: '$campo', quanti: { $sum: 1 } } }
cosa: `$group` crea un documento per ogni valore diverso di `_id` e calcola gli accumulatori. Con `$sum: 1` conta i documenti di ogni gruppo.
cerca: group by raggruppare contare per città conteggio accumulatore sum 1 gruppo
concetto: sql.raggruppa
livello: base
vedi: mongo.ricetta-conta-per-citta, mongo.group-filtra

Il campo si indica con il `$` davanti, e l’ordine dei gruppi non è garantito: aggiungi `$sort`.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', citta: 'Roma' },
  { _id: 2, nome: 'Marco', citta: 'Milano' },
  { _id: 3, nome: 'Giulia', citta: 'Torino' },
  { _id: 4, nome: 'Luca', citta: 'Milano' }
])
```

```mongo
db.contatti.aggregate([
  { $group: { _id: '$citta', quanti: { $sum: 1 } } },
  { $sort: { quanti: -1, _id: 1 } }
])
```

```uscita
[
  { _id: 'Milano', quanti: 2 },
  { _id: 'Roma', quanti: 1 },
  { _id: 'Torino', quanti: 1 }
]
```

## Sommare un campo per gruppo {#group-sum}
sintassi: { $group: { _id: '$campo', totale: { $sum: '$altroCampo' } } }
cosa: Con `$sum` seguito da un campo somma i valori di quel campo per ogni gruppo: qui i minuti totali di ogni contatto.
cerca: somma totale per gruppo sum minuti accumulatore totale per contatto
concetto: sql.somma
livello: base
vedi: mongo.ricetta-minuti-totali

```mongo prepara
db.chiamate.insertMany([
  { _id: 1, contattoId: 1, minuti: 12 }, { _id: 2, contattoId: 2, minuti: 4 },
  { _id: 3, contattoId: 1, minuti: 7 }, { _id: 4, contattoId: 3, minuti: 25 },
  { _id: 5, contattoId: 4, minuti: 9 }
])
```

```mongo
db.chiamate.aggregate([
  { $group: { _id: '$contattoId', totale: { $sum: '$minuti' } } },
  { $sort: { totale: -1 } }
])
```

```uscita
[
  { _id: 3, totale: 25 },
  { _id: 1, totale: 19 },
  { _id: 4, totale: 9 },
  { _id: 2, totale: 4 }
]
```

## Calcolare la media {#group-avg}
sintassi: { $group: { _id: null, media: { $avg: '$campo' } } }
cosa: `$avg` calcola la media di un campo. Con `_id: null` tutti i documenti finiscono in un solo gruppo, quindi ottieni un unico risultato complessivo.
cerca: media avg average valore medio totale generale gruppo unico id null
concetto: sql.media
livello: base

I documenti in cui il campo manca o non è un numero vengono ignorati dalla media.

```mongo prepara
db.chiamate.insertMany([
  { _id: 1, minuti: 12 }, { _id: 2, minuti: 4 }, { _id: 3, minuti: 7 },
  { _id: 4, minuti: 25 }, { _id: 5, minuti: 9 }
])
```

```mongo
db.chiamate.aggregate([
  { $group: { _id: null, media: { $avg: '$minuti' } } }
])
```

```uscita
[ { _id: null, media: 11.4 } ]
```

## Trovare il massimo e il minimo {#group-max-min}
sintassi: { $group: { _id: …, alto: { $max: '$campo' }, basso: { $min: '$campo' } } }
cosa: `$max` e `$min` danno il valore più grande e il più piccolo di un campo, per gruppo o su tutti i documenti.
cerca: massimo minimo max min valore più alto più basso estremi gruppo
livello: base
vedi: mongo.sort-limit-uno

Per avere l’intero documento con il massimo, ordina e limita: vedi `sort-limit-uno`.

```mongo prepara
db.chiamate.insertMany([
  { _id: 1, minuti: 12 }, { _id: 2, minuti: 4 }, { _id: 4, minuti: 25 }
])
```

```mongo
db.chiamate.aggregate([
  { $group: { _id: null, piuLunga: { $max: '$minuti' }, piuBreve: { $min: '$minuti' } } }
])
```

```uscita
[ { _id: null, piuLunga: 25, piuBreve: 4 } ]
```

## Ordinare e limitare nella pipeline {#agg-sort-limit}
sintassi: { $sort: { campo: -1 } }, { $limit: n }
cosa: `$sort` ordina i documenti che arrivano alla fase, `$limit` ne tiene i primi `n`. Insieme danno una classifica.
cerca: classifica top n sort limit ordinare aggregazione primi skip
livello: base
vedi: mongo.ricetta-tre-piu-minuti

`$sort` seguito da `$limit` viene ottimizzato: MongoDB tiene in memoria solo i primi `n`.

```mongo prepara
db.chiamate.insertMany([
  { _id: 1, minuti: 12 }, { _id: 2, minuti: 4 }, { _id: 3, minuti: 7 },
  { _id: 4, minuti: 25 }, { _id: 5, minuti: 9 }
])
```

```mongo
db.chiamate.aggregate([
  { $sort: { minuti: -1 } },
  { $limit: 2 },
  { $project: { _id: 0, minuti: 1 } }
])
```

```uscita
[ { minuti: 25 }, { minuti: 12 } ]
```

## Scegliere e calcolare campi con $project {#agg-project}
sintassi: { $project: { campo: 1, nuovo: espressione } }
cosa: Decide quali campi restano e può crearne di nuovi con le espressioni, per esempio per cambiare le maiuscole.
cerca: project proiezione campi calcolati toUpper espressione colonne rinominare pipeline
livello: base
vedi: mongo.proiezione-includi

Nella pipeline `1` include il campo e `0` lo esclude, come nella proiezione di `find`; un valore diverso è un’espressione.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', citta: 'Roma' },
  { _id: 2, nome: 'Marco', citta: 'Milano' }
])
```

```mongo
db.contatti.aggregate([
  { $project: { _id: 0, nome: 1, citta: { $toUpper: '$citta' } } }
])
```

## Aggiungere campi calcolati {#add-fields}
sintassi: { $addFields: { nuovoCampo: espressione } }
cosa: Aggiunge uno o più campi calcolati lasciando intatti tutti gli altri. `$set` è un altro nome della stessa fase.
cerca: addFields set aggiungere campo calcolato concat nome completo espressione derivato
livello: medio
vedi: mongo.update-pipeline, mongo.proiezione-calcolata

A differenza di `$project`, non devi ripetere i campi da tenere.

```mongo prepara
db.contatti.insertOne({ _id: 1, nome: 'Anna', cognome: 'Bianchi' })
```

```mongo
db.contatti.aggregate([
  { $addFields: { nomeCompleto: { $concat: ['$nome', ' ', '$cognome'] } } }
])
```

## Un documento per ogni elemento di un array {#unwind}
sintassi: { $unwind: '$campoArray' }
cosa: Per ogni elemento dell’array produce un documento che ripete gli altri campi: serve a raggruppare o contare gli elementi di un array.
cerca: unwind array spezzare srotolare elementi un documento per elemento gruppi appiattire
livello: medio
vedi: mongo.unwind-vuoti

Il documento con l’array vuoto o mancante sparisce dal risultato.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', gruppi: ['Famiglia', 'Amici'] },
  { _id: 2, nome: 'Marco', gruppi: ['Lavoro'] }
])
```

```mongo
db.contatti.aggregate([
  { $unwind: '$gruppi' },
  { $project: { _id: 0, nome: 1, gruppi: 1 } }
])
```

```uscita
[
  { nome: 'Anna', gruppi: 'Famiglia' },
  { nome: 'Anna', gruppi: 'Amici' },
  { nome: 'Marco', gruppi: 'Lavoro' }
]
```

## Tenere i documenti con array vuoto {#unwind-vuoti}
sintassi: { $unwind: { path: '$campoArray', preserveNullAndEmptyArrays: true } }
cosa: Con `preserveNullAndEmptyArrays: true` i documenti con l’array vuoto, `null` o mancante restano nel risultato; se l’array è vuoto o manca, il campo non compare.
cerca: unwind preserveNullAndEmptyArrays array vuoto mantenere documenti senza elementi
livello: avanzato
vedi: mongo.unwind

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', gruppi: ['Famiglia'] },
  { _id: 5, nome: 'Sara', gruppi: [] }
])
```

```mongo
db.contatti.aggregate([
  { $unwind: { path: '$gruppi', preserveNullAndEmptyArrays: true } }
])
```

## Unire due collezioni con $lookup {#lookup}
sintassi: { $lookup: { from: 'altra', localField: 'campo', foreignField: 'campoAltra', as: 'risultato' } }
cosa: Aggiunge a ogni documento un array con i documenti dell’altra collezione che hanno il valore uguale. È l’equivalente di un join esterno sinistro.
cerca: lookup join unire collezioni riferimento localField foreignField collegare left join
concetto: sql.unisci-tabelle
livello: medio
vedi: mongo.lookup-interno, mongo.ricetta-senza-chiamate

Se non c’è nessuna corrispondenza, l’array è vuoto e il documento resta nel risultato.

```mongo prepara
db.contatti.insertMany([{ _id: 1, nome: 'Anna' }, { _id: 5, nome: 'Sara' }])
db.chiamate.insertMany([
  { _id: 1, contattoId: 1, minuti: 12 },
  { _id: 3, contattoId: 1, minuti: 7 }
])
```

```mongo
db.contatti.aggregate([
  { $lookup: {
    from: 'chiamate',
    localField: '_id',
    foreignField: 'contattoId',
    as: 'chiamate'
  } }
])
```

## Unire e tenere solo le righe con corrispondenza {#lookup-interno}
sintassi: { $lookup: … }, { $unwind: '$risultato' }
cosa: Dopo `$lookup`, un `$unwind` produce un documento per ogni corrispondenza ed elimina quelli senza: è l’equivalente di un join interno.
cerca: lookup unwind join interno inner join una riga per corrispondenza chiamate
livello: medio
vedi: mongo.lookup

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna' }, { _id: 2, nome: 'Marco' }, { _id: 5, nome: 'Sara' }
])
db.chiamate.insertMany([
  { _id: 1, contattoId: 1, minuti: 12 },
  { _id: 2, contattoId: 2, minuti: 4 },
  { _id: 3, contattoId: 1, minuti: 7 }
])
```

```mongo
db.contatti.aggregate([
  { $lookup: { from: 'chiamate', localField: '_id', foreignField: 'contattoId', as: 'c' } },
  { $unwind: '$c' },
  { $project: { _id: 0, nome: 1, minuti: '$c.minuti' } }
])
```

```uscita
[
  { nome: 'Anna', minuti: 12 },
  { nome: 'Anna', minuti: 7 },
  { nome: 'Marco', minuti: 4 }
]
```

## Unire con una condizione propria {#lookup-pipeline}
sintassi: { $lookup: { from, let: { variabile: '$campo' }, pipeline: [...], as } }
cosa: La forma con `let` e `pipeline` permette di filtrare o calcolare sull’altra collezione prima di unire, usando le variabili del documento di partenza con `$$`.
cerca: lookup pipeline let variabili sottoquery condizione join avanzato filtrare
livello: avanzato
vedi: mongo.lookup

Dentro la pipeline interna le variabili di `let` si leggono con due `$`, per esempio `$$id`.

```mongo
db.contatti.aggregate([{
  $lookup: {
    from: 'chiamate',
    let: { id: '$_id' },
    pipeline: [
      { $match: { $expr: { $eq: ['$contattoId', '$$id'] }, minuti: { $gt: 10 } } }
    ],
    as: 'lunghe'
  }
}])
```

## Contare i documenti con $count {#agg-count}
sintassi: { $count: 'nomeCampo' }
cosa: Produce un solo documento con il numero di documenti arrivati alla fase, nel campo che scegli. Se non arriva nessun documento, non produce niente.
cerca: count contare fase pipeline totale quanti risultato aggregazione
livello: base
vedi: mongo.count-documents

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', citta: 'Roma' },
  { _id: 2, nome: 'Marco', citta: 'Milano' },
  { _id: 4, nome: 'Luca', citta: 'Milano' }
])
```

```mongo
db.contatti.aggregate([
  { $match: { citta: 'Milano' } },
  { $count: 'totale' }
])
```

```uscita
[ { totale: 2 } ]
```

## Filtrare i gruppi dopo $group {#group-filtra}
sintassi: { $group: … }, { $match: { campoCalcolato: condizione } }
cosa: Un `$match` dopo `$group` filtra i gruppi in base ai valori calcolati. È l’equivalente di `HAVING` in SQL.
cerca: having filtrare gruppi dopo group match almeno più di conteggio risultato
livello: medio
vedi: mongo.group-conta

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', citta: 'Roma' },
  { _id: 2, nome: 'Marco', citta: 'Milano' },
  { _id: 4, nome: 'Luca', citta: 'Milano' }
])
```

```mongo
db.contatti.aggregate([
  { $group: { _id: '$citta', quanti: { $sum: 1 } } },
  { $match: { quanti: { $gte: 2 } } }
])
```

```uscita
[ { _id: 'Milano', quanti: 2 } ]
```

## Raggruppare per mese {#group-per-mese}
sintassi: { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$campo' } } } }
cosa: `$dateToString` trasforma una data in un testo con il formato scelto: usato come `_id` di `$group` raggruppa per mese, anno o giorno.
cerca: raggruppare mese anno data dateToString format periodo statistica per mese
livello: medio
vedi: mongo.ricetta-minuti-totali

```mongo prepara
db.chiamate.insertMany([
  { giorno: ISODate('2027-05-03'), minuti: 12 }, { giorno: ISODate('2027-05-04'), minuti: 4 },
  { giorno: ISODate('2027-06-10'), minuti: 7 }, { giorno: ISODate('2027-06-11'), minuti: 25 },
  { giorno: ISODate('2027-06-12'), minuti: 3 }, { giorno: ISODate('2027-07-01'), minuti: 18 },
  { giorno: ISODate('2027-07-02'), minuti: 9 }
])
```

```mongo
db.chiamate.aggregate([
  { $group: {
    _id: { $dateToString: { format: '%Y-%m', date: '$giorno' } },
    minuti: { $sum: '$minuti' }
  } },
  { $sort: { _id: 1 } }
])
```

```uscita
[
  { _id: '2027-05', minuti: 16 },
  { _id: '2027-06', minuti: 35 },
  { _id: '2027-07', minuti: 27 }
]
```

## Scegliere un valore con $cond {#agg-cond}
sintassi: { $cond: { if: condizione, then: valore1, else: valore2 } }
cosa: È il «se… allora… altrimenti» delle espressioni: restituisce un valore o l’altro in base alla condizione. Si usa in `$project`, `$addFields` e `$group`.
cerca: cond condizione se allora altrimenti ternario if then else espressione etichetta
livello: medio

```mongo prepara
db.chiamate.insertMany([{ minuti: 12 }, { minuti: 4 }, { minuti: 25 }])
```

```mongo
db.chiamate.aggregate([
  { $project: {
    _id: 0,
    minuti: 1,
    durata: { $cond: { if: { $gte: ['$minuti', 10] }, then: 'lunga', else: 'breve' } }
  } }
])
```

```uscita
[
  { minuti: 12, durata: 'lunga' },
  { minuti: 4, durata: 'breve' },
  { minuti: 25, durata: 'lunga' }
]
```

## Più risultati in una sola pipeline: $facet {#facet}
sintassi: { $facet: { nomeA: [fasi], nomeB: [fasi] } }
cosa: Esegue più pipeline sugli stessi documenti in una volta sola e restituisce un unico documento con un array per ogni pipeline.
cerca: facet più pipeline parallele contemporaneamente conteggio e raggruppamento filtri ricerca
livello: avanzato

Ogni sotto-pipeline lavora su tutti i documenti arrivati alla fase: l’output di `$facet` deve stare in 16 MB.

```mongo
db.contatti.aggregate([
  { $facet: {
    perCitta: [{ $group: { _id: '$citta', quanti: { $sum: 1 } } }],
    totale: [{ $count: 'n' }]
  } }
])
```

## Dividere in fasce con $bucket {#bucket}
sintassi: { $bucket: { groupBy: '$campo', boundaries: [0, 10, 20], default: 'altro', output: { … } } }
cosa: Raggruppa i documenti in fasce di valori: ogni fascia comincia dal limite indicato e finisce prima del successivo. `default` raccoglie quelli fuori dai limiti.
cerca: bucket fasce intervalli istogramma classi distribuzione boundaries raggruppare per range
livello: avanzato

I limiti devono essere in ordine crescente e dello stesso tipo. Senza `default`, un valore fuori fascia causa un errore.

```mongo prepara
db.chiamate.insertMany([
  { minuti: 12 }, { minuti: 4 }, { minuti: 7 }, { minuti: 25 }, { minuti: 9 }
])
```

```mongo
db.chiamate.aggregate([
  { $bucket: {
    groupBy: '$minuti',
    boundaries: [0, 10, 20, 30],
    default: 'oltre',
    output: { quante: { $sum: 1 } }
  } }
])
```
