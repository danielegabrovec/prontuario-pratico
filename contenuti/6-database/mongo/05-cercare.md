---
argomento: cercare
titolo: Cercare documenti
intro: find e findOne con filtri, operatori di confronto e logici, espressioni regolari, campi annidati e array.
---

## Leggere tutti i documenti {#find-tutti}
sintassi: db.collezione.find()
cosa: Senza filtro restituisce tutti i documenti della collezione. Il risultato è un cursore: mongosh ne mostra 20 per volta e `it` mostra i successivi.
cerca: leggere tutto elenco select tutti documenti cursore it find vuoto
concetto: sql.leggi-tutto
livello: base
vedi: mongo.find-filtro, mongo.display-batch-size

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', citta: 'Roma', preferito: true },
  { _id: 2, nome: 'Marco', citta: 'Milano', preferito: false },
  { _id: 3, nome: 'Giulia', citta: 'Torino', preferito: true },
  { _id: 4, nome: 'Luca', citta: 'Milano', preferito: false }
])
```

```mongo
db.contatti.find()
```

## Cercare con un filtro {#find-filtro}
sintassi: db.collezione.find({ campo: valore })
cosa: Il primo argomento è il filtro: un documento con i campi e i valori da trovare. Con più campi devono valere tutti insieme.
cerca: filtro cercare where condizione uguale campo valore query selezionare
concetto: sql.filtra
livello: base
vedi: mongo.find-and-implicito, mongo.find-one

Il confronto è esatto e distingue maiuscole e minuscole: `'milano'` non trova `'Milano'`.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', citta: 'Roma', preferito: true },
  { _id: 2, nome: 'Marco', citta: 'Milano', preferito: false },
  { _id: 3, nome: 'Giulia', citta: 'Torino', preferito: true },
  { _id: 4, nome: 'Luca', citta: 'Milano', preferito: false }
])
```

```mongo
db.contatti.find({ citta: 'Milano' })
```

```uscita
[
  { _id: 2, nome: 'Marco', citta: 'Milano', preferito: false },
  { _id: 4, nome: 'Luca', citta: 'Milano', preferito: false }
]
```

## Cercare un solo documento {#find-one}
sintassi: db.collezione.findOne(filtro)
cosa: Restituisce il primo documento che corrisponde al filtro, come documento e non come cursore. Se non c’è, restituisce `null`.
cerca: primo uno solo singolo documento findOne trovare per id null
livello: base
vedi: mongo.driver-find-one

Senza ordinamento «primo» significa il primo in ordine naturale, che non è garantito: aggiungi un `sort` con `find().sort().limit(1)` se conta.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', citta: 'Roma', preferito: true },
  { _id: 3, nome: 'Giulia', citta: 'Torino', preferito: true }
])
```

```mongo
db.contatti.findOne({ citta: 'Torino' })
```

```uscita
{ _id: 3, nome: 'Giulia', citta: 'Torino', preferito: true }
```

## Confrontare numeri: $gt, $gte, $lt, $lte {#find-confronti}
sintassi: { campo: { $gte: valore } }
cosa: Gli operatori di confronto stanno dentro un documento al posto del valore: `$gt` maggiore, `$gte` maggiore o uguale, `$lt` minore, `$lte` minore o uguale.
cerca: maggiore minore confronto numeri intervallo gt gte lt lte between
livello: base
vedi: mongo.find-date

Per un intervallo metti più operatori nello stesso documento: `{ minuti: { $gt: 5, $lt: 20 } }`.

```mongo prepara
db.chiamate.insertMany([
  { _id: 1, contattoId: 1, minuti: 12, tipo: 'uscita' },
  { _id: 2, contattoId: 2, minuti: 4, tipo: 'entrata' },
  { _id: 3, contattoId: 1, minuti: 7, tipo: 'entrata' },
  { _id: 4, contattoId: 3, minuti: 25, tipo: 'uscita' }
])
```

```mongo
db.chiamate.find({ minuti: { $gte: 10 } })
```

```uscita
[
  { _id: 1, contattoId: 1, minuti: 12, tipo: 'uscita' },
  { _id: 4, contattoId: 3, minuti: 25, tipo: 'uscita' }
]
```

## Cercare i diversi da un valore: $ne {#find-ne}
sintassi: { campo: { $ne: valore } }
cosa: Trova i documenti in cui il campo ha un valore diverso da quello indicato. Include anche quelli in cui il campo manca.
cerca: diverso not equal ne escludere tranne disuguale
livello: base

Per escludere anche i documenti senza il campo aggiungi `$exists: true` nello stesso filtro.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', citta: 'Roma', preferito: true },
  { _id: 2, nome: 'Marco', citta: 'Milano', preferito: false },
  { _id: 3, nome: 'Giulia', citta: 'Torino', preferito: true },
  { _id: 4, nome: 'Luca', citta: 'Milano', preferito: false }
])
```

```mongo
db.contatti.find({ citta: { $ne: 'Milano' } })
```

```uscita
[
  { _id: 1, nome: 'Anna', citta: 'Roma', preferito: true },
  { _id: 3, nome: 'Giulia', citta: 'Torino', preferito: true }
]
```

## Cercare tra più valori: $in {#find-in}
sintassi: { campo: { $in: [valore1, valore2] } }
cosa: Trova i documenti in cui il campo vale uno qualsiasi dei valori della lista. È il modo breve di scrivere tanti `$or` sullo stesso campo.
cerca: in lista elenco uno tra più valori oppure insieme any
concetto: sql.filtra-lista
livello: base
vedi: mongo.find-nin, mongo.find-or

Se il campo è un array, è sufficiente che uno dei suoi elementi sia nella lista. Nella lista puoi mettere anche espressioni regolari.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', citta: 'Roma', preferito: true },
  { _id: 2, nome: 'Marco', citta: 'Milano', preferito: false },
  { _id: 3, nome: 'Giulia', citta: 'Torino', preferito: true },
  { _id: 4, nome: 'Luca', citta: 'Milano', preferito: false }
])
```

```mongo
db.contatti.find({ citta: { $in: ['Roma', 'Torino'] } })
```

```uscita
[
  { _id: 1, nome: 'Anna', citta: 'Roma', preferito: true },
  { _id: 3, nome: 'Giulia', citta: 'Torino', preferito: true }
]
```

## Escludere una lista di valori: $nin {#find-nin}
sintassi: { campo: { $nin: [valore1, valore2] } }
cosa: Trova i documenti in cui il campo non vale nessuno dei valori della lista. Include anche i documenti in cui il campo manca.
cerca: not in escludere lista nessuno tra valori nin
livello: base
vedi: mongo.find-in

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', citta: 'Roma', preferito: true },
  { _id: 2, nome: 'Marco', citta: 'Milano', preferito: false },
  { _id: 3, nome: 'Giulia', citta: 'Torino', preferito: true },
  { _id: 4, nome: 'Luca', citta: 'Milano', preferito: false }
])
```

```mongo
db.contatti.find({ citta: { $nin: ['Roma', 'Milano'] } })
```

## Unire condizioni con $and {#find-and}
sintassi: { $and: [condizione1, condizione2] }
cosa: Richiede che tutte le condizioni della lista siano vere. Serve quando la stessa chiave o lo stesso operatore deve comparire due volte nel filtro, per esempio due `$or`.
cerca: and tutte le condizioni insieme e logico congiunzione lista
livello: medio
vedi: mongo.find-and-implicito, mongo.find-or

Per condizioni su campi diversi non serve: bastano più campi nello stesso filtro.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', citta: 'Roma', preferito: true },
  { _id: 2, nome: 'Marco', citta: 'Milano', preferito: false },
  { _id: 4, nome: 'Luca', citta: 'Milano', preferito: false }
])
```

```mongo
db.contatti.find({
  $and: [{ citta: 'Milano' }, { preferito: false }]
})
```

## Più campi nel filtro: AND implicito {#find-and-implicito}
sintassi: { campo1: valore1, campo2: valore2 }
cosa: Le condizioni scritte nello stesso documento valgono tutte insieme: è un AND senza bisogno di `$and`.
cerca: and implicito più campi insieme condizioni multiple filtro combinato virgola
livello: base
vedi: mongo.find-and

Non puoi ripetere due volte la stessa chiave nel documento: la seconda cancella la prima.

```mongo prepara
db.contatti.insertMany([
  { _id: 2, nome: 'Marco', citta: 'Milano', preferito: false },
  { _id: 4, nome: 'Luca', citta: 'Milano', preferito: true }
])
```

```mongo
db.contatti.find({ citta: 'Milano', preferito: true })
```

```uscita
[ { _id: 4, nome: 'Luca', citta: 'Milano', preferito: true } ]
```

## Almeno una condizione vera: $or {#find-or}
sintassi: { $or: [condizione1, condizione2] }
cosa: Trova i documenti che soddisfano almeno una delle condizioni della lista.
cerca: or oppure almeno una alternativa logico disgiunzione
livello: base
vedi: mongo.find-in, mongo.find-and

Se le alternative riguardano lo stesso campo, `$in` è più corto e più facile da indicizzare.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', citta: 'Roma', preferito: true },
  { _id: 2, nome: 'Marco', citta: 'Milano', preferito: false },
  { _id: 3, nome: 'Giulia', citta: 'Torino', preferito: true }
])
```

```mongo
db.contatti.find({
  $or: [{ citta: 'Milano' }, { preferito: true }]
})
```

## Negare una condizione: $not {#find-not}
sintassi: { campo: { $not: { operatore: valore } } }
cosa: Trova i documenti che non rispettano la condizione, compresi quelli in cui il campo manca.
cerca: not negazione contrario non rispettano escludere condizione nor
livello: medio

`$not` si applica a un operatore, non a un valore: per «diverso da» usa `$ne`. Per negare più condizioni insieme c’è `$nor`.

```mongo prepara
db.chiamate.insertMany([
  { _id: 1, contattoId: 1, minuti: 12 },
  { _id: 2, contattoId: 2, minuti: 4 },
  { _id: 3, contattoId: 1, minuti: 7 }
])
```

```mongo
db.chiamate.find({ minuti: { $not: { $gt: 10 } } })
```

## Il campo esiste? $exists {#find-exists}
sintassi: { campo: { $exists: true } }
cosa: Con `true` trova i documenti che hanno il campo, anche se vale `null`; con `false` quelli in cui il campo manca del tutto.
cerca: esiste campo mancante assente exists presente senza campo
livello: base
vedi: mongo.find-null

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', email: 'anna@example.com' },
  { _id: 5, nome: 'Sara' },
  { _id: 8, nome: 'Davide', email: null }
])
```

```mongo
db.contatti.find({ email: { $exists: false } })
```

```uscita
[ { _id: 5, nome: 'Sara' } ]
```

## Cercare i valori null o mancanti {#find-null}
sintassi: { campo: null }
cosa: Il filtro `{ campo: null }` trova sia i documenti in cui il campo vale `null` sia quelli in cui manca. Per i soli `null` usa `$type: 'null'`.
cerca: null mancante vuoto assente is null senza valore type
livello: medio
vedi: mongo.find-exists

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', email: 'anna@example.com' },
  { _id: 5, nome: 'Sara' },
  { _id: 8, nome: 'Davide', email: null }
])
```

```mongo
db.contatti.find({ email: null })
db.contatti.find({ email: { $type: 'null' } })
```

## Cercare un testo con $regex {#find-regex}
sintassi: { campo: { $regex: 'modello' } }
cosa: Trova i testi che corrispondono a un’espressione regolare. Scritta come `/^A/` è identica, ma più comoda da leggere.
cerca: regex espressione regolare inizia con finisce contiene like pattern testo parziale
concetto: sql.filtra-testo
livello: base
vedi: mongo.find-regex-i, mongo.ricetta-nome-inizia-con

`^` ancora il modello all’inizio del testo: in questo caso MongoDB può usare un indice sul campo.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna' },
  { _id: 2, nome: 'Marco' },
  { _id: 3, nome: 'Giulia' }
])
```

```mongo
db.contatti.find({ nome: { $regex: '^A' } })
db.contatti.find({ nome: /a$/ })
```

## Cercare un testo senza maiuscole {#find-regex-i}
sintassi: { campo: { $regex: 'modello', $options: 'i' } }
cosa: L’opzione `i` fa ignorare la differenza tra maiuscole e minuscole. Si può scrivere anche come `/modello/i`.
cerca: case insensitive maiuscole minuscole ignorare regex options i insensibile
livello: base
vedi: mongo.sort-collation

Con `i` un indice non viene sfruttato a pieno, nemmeno uno con collation: per ricerche frequenti confronta un campo già in minuscolo.

```mongo prepara
db.contatti.insertOne({ _id: 4, nome: 'Luca' })
```

```mongo
db.contatti.find({ nome: { $regex: '^LU', $options: 'i' } })
```

```uscita
[ { _id: 4, nome: 'Luca' } ]
```

## Campi annidati con la notazione punto {#find-punto}
sintassi: { 'campo.sottocampo': valore }
cosa: Per cercare dentro un documento incorporato scrivi il percorso con il punto, tra apici. Il percorso funziona anche attraverso gli array.
cerca: annidato incorporato punto dot notation sottocampo percorso indirizzo embedded
livello: base
vedi: mongo.insert-annidato, mongo.set-annidato

Scrivere `{ indirizzo: { citta: 'Roma' } }` cerca invece un indirizzo che sia esattamente quel documento, e di solito non trova niente.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', indirizzo: { via: 'Via Roma 1', citta: 'Roma' } },
  { _id: 2, nome: 'Marco', indirizzo: { via: 'Via Dante 5', citta: 'Milano' } }
])
```

```mongo
db.contatti.find({ 'indirizzo.citta': 'Roma' })
```

## Cercare un valore dentro un array {#find-array-contiene}
sintassi: { campoArray: valore }
cosa: Se il campo è un array, il filtro con un valore semplice trova i documenti in cui almeno un elemento è uguale a quel valore.
cerca: array contiene elemento valore dentro lista tag in array includes
livello: base
vedi: mongo.find-all, mongo.insert-array

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', gruppi: ['Famiglia', 'Amici'] },
  { _id: 2, nome: 'Marco', gruppi: ['Lavoro'] }
])
```

```mongo
db.contatti.find({ gruppi: 'Amici' })
```

```uscita
[ { _id: 1, nome: 'Anna', gruppi: [ 'Famiglia', 'Amici' ] } ]
```

## Array che contengono tutti i valori: $all {#find-all}
sintassi: { campoArray: { $all: [valore1, valore2] } }
cosa: Trova i documenti il cui array contiene tutti i valori elencati, in qualsiasi ordine e anche insieme ad altri.
cerca: all array contiene tutti elementi insieme gruppi etichette tag più valori
livello: medio
vedi: mongo.find-array-contiene

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', gruppi: ['Famiglia', 'Amici'] },
  { _id: 2, nome: 'Marco', gruppi: ['Lavoro', 'Amici'] },
  { _id: 3, nome: 'Luca', gruppi: ['Lavoro'] }
])
```

```mongo
db.contatti.find({ gruppi: { $all: ['Lavoro', 'Amici'] } })
```

## Cercare nei documenti di un array: $elemMatch {#find-elemmatch}
sintassi: { campoArray: { $elemMatch: { condizione1, condizione2 } } }
cosa: Trova i documenti in cui almeno un elemento dell’array soddisfa tutte le condizioni insieme. Senza `$elemMatch` ogni condizione può essere soddisfatta da elementi diversi.
cerca: elemMatch array di documenti elemento condizioni stesso elemento chiamate incorporate
livello: medio
vedi: mongo.find-punto, mongo.posizionale

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', chiamate: [{ minuti: 12, tipo: 'uscita' }, { minuti: 3, tipo: 'entrata' }] },
  { _id: 2, nome: 'Marco', chiamate: [{ minuti: 4, tipo: 'uscita' }, { minuti: 20, tipo: 'entrata' }] }
])
```

```mongo
db.contatti.find({
  chiamate: { $elemMatch: { minuti: { $gt: 10 }, tipo: 'uscita' } }
})
```

## Cercare un array per lunghezza: $size {#find-size}
sintassi: { campoArray: { $size: numero } }
cosa: Trova i documenti il cui array ha esattamente quel numero di elementi. Non accetta intervalli come «almeno 2».
cerca: size lunghezza array numero elementi esatto conta elementi vuoto
livello: medio

Per «almeno 2 elementi» cerca che esista il secondo elemento: `{ 'telefoni.1': { $exists: true } }`.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', telefoni: ['333 000 0101'] },
  { _id: 2, nome: 'Marco', telefoni: ['333 000 0102', '06 555 0102'] }
])
```

```mongo
db.contatti.find({ telefoni: { $size: 2 } })
```

## Cercare in un intervallo di date {#find-date}
sintassi: { campo: { $gte: ISODate('…'), $lt: ISODate('…') } }
cosa: Le date si confrontano con gli stessi operatori dei numeri. Per un giorno o un anno scrivi l’estremo iniziale con `$gte` e il primo istante escluso con `$lt`.
cerca: data intervallo tra due date nato anno periodo ISODate range
livello: base
vedi: mongo.insert-date, mongo.ricetta-nati-anni-novanta

Il filtro funziona solo se il campo contiene vere date, non testi.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', nato: ISODate('1990-05-12') },
  { _id: 2, nome: 'Marco', nato: ISODate('1985-11-03') }
])
```

```mongo
db.contatti.find({
  nato: { $gte: ISODate('1990-01-01'), $lt: ISODate('2000-01-01') }
})
```

## Confrontare due campi tra loro: $expr {#find-expr}
sintassi: { $expr: { $gt: ['$campo1', '$campo2'] } }
cosa: `$expr` permette di usare le espressioni dell’aggregazione nel filtro: serve per confrontare un campo con un altro invece che con un valore fisso.
cerca: expr confronto due campi colonne stesso documento espressione aggregazione
livello: avanzato
vedi: mongo.agg-match

Dentro `$expr` i nomi dei campi si scrivono con il `$` davanti, come negli operatori di aggregazione.

```mongo prepara
db.chiamate.insertMany([
  { _id: 1, minuti: 12, soglia: 10 },
  { _id: 2, minuti: 4, soglia: 5 }
])
```

```mongo
db.chiamate.find({ $expr: { $gt: ['$minuti', '$soglia'] } })
```

```uscita
[ { _id: 1, minuti: 12, soglia: 10 } ]
```
