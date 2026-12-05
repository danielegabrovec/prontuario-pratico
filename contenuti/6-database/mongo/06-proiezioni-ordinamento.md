---
argomento: proiezioni-ordinamento
titolo: Proiezioni, ordinamento e conteggi
intro: Scegliere i campi da leggere, ordinare, limitare, contare e prendere i valori distinti.
---

## Scegliere i campi da leggere {#proiezione-includi}
sintassi: db.collezione.find(filtro, { campo1: 1, campo2: 1 })
cosa: Il secondo argomento di `find` è la proiezione: con `1` indichi i campi da restituire. L’`_id` è sempre incluso, a meno che tu non lo escluda.
cerca: proiezione campi colonne select includere projection scegliere solo alcuni campi
livello: base
vedi: mongo.proiezione-escludi, mongo.proiezione-senza-id

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', cognome: 'Bianchi', citta: 'Roma', telefono: '333 000 0101' },
  { _id: 2, nome: 'Marco', cognome: 'Conti', citta: 'Milano', telefono: '333 000 0102' }
])
```

```mongo
db.contatti.find({}, { nome: 1, cognome: 1 })
```

```uscita
[
  { _id: 1, nome: 'Anna', cognome: 'Bianchi' },
  { _id: 2, nome: 'Marco', cognome: 'Conti' }
]
```

## Escludere dei campi {#proiezione-escludi}
sintassi: db.collezione.find(filtro, { campo: 0 })
cosa: Con `0` indichi i campi da togliere: tutti gli altri vengono restituiti. Non puoi mescolare `0` e `1` nella stessa proiezione, tranne che per l’`_id`.
cerca: escludere togliere nascondere campi proiezione zero tutti tranne
livello: base
vedi: mongo.proiezione-includi

```mongo prepara
db.contatti.insertOne({ _id: 1, nome: 'Anna', cognome: 'Bianchi', citta: 'Roma', telefono: '333 000 0101' })
```

```mongo
db.contatti.find({}, { telefono: 0, citta: 0 })
```

```uscita
[ { _id: 1, nome: 'Anna', cognome: 'Bianchi' } ]
```

## Togliere l’_id dal risultato {#proiezione-senza-id}
sintassi: db.collezione.find(filtro, { _id: 0, campo: 1 })
cosa: L’`_id` è l’unico campo che puoi escludere insieme a una proiezione di inclusione. Ottieni documenti con solo i campi che chiedi.
cerca: senza id escludere _id nascondere id solo nome proiezione
livello: base

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', cognome: 'Bianchi' },
  { _id: 2, nome: 'Marco', cognome: 'Conti' }
])
```

```mongo
db.contatti.find({}, { _id: 0, nome: 1 })
```

```uscita
[ { nome: 'Anna' }, { nome: 'Marco' } ]
```

## Leggere solo una parte di un array {#proiezione-slice}
sintassi: { campoArray: { $slice: n } }
cosa: `$slice` nella proiezione restituisce solo i primi `n` elementi dell’array; con un numero negativo gli ultimi `n`.
cerca: slice array ultimi primi elementi proiezione limitare array chiamate recenti
livello: medio
vedi: mongo.push-each

```mongo prepara
db.contatti.insertOne({
  _id: 1, nome: 'Anna',
  chiamate: [{ minuti: 12 }, { minuti: 7 }, { minuti: 3 }]
})
```

```mongo
db.contatti.find({}, { _id: 0, nome: 1, chiamate: { $slice: -2 } })
```

## Calcolare un campo nella proiezione {#proiezione-calcolata}
sintassi: { nuovoCampo: { $concat: ['$campo1', ' ', '$campo2'] } }
cosa: Nella proiezione puoi usare le espressioni dell’aggregazione per restituire campi calcolati, come «Nome Cognome» in un solo campo.
cerca: campo calcolato concat espressione proiezione nome completo alias derivato
livello: avanzato
da: MongoDB 4.4
vedi: mongo.add-fields

Il risultato esiste solo nella risposta: il documento salvato non cambia.

```mongo prepara
db.contatti.insertOne({ _id: 1, nome: 'Anna', cognome: 'Bianchi' })
```

```mongo
db.contatti.find({}, {
  _id: 0,
  nomeCompleto: { $concat: ['$nome', ' ', '$cognome'] }
})
```

## Ordinare i risultati {#sort}
sintassi: cursore.sort({ campo: 1 })
cosa: Ordina il risultato per il campo indicato: `1` in ordine crescente, `-1` decrescente. È un metodo del cursore, si concatena a `find`.
cerca: ordinare sort order by crescente decrescente alfabetico asc desc
concetto: sql.ordina
livello: base
vedi: mongo.sort-piu-campi, mongo.limit

I documenti senza il campo vengono prima in ordine crescente.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', cognome: 'Bianchi' },
  { _id: 3, nome: 'Giulia', cognome: 'Amato' }
])
```

```mongo
db.contatti.find({}, { _id: 0, cognome: 1 }).sort({ cognome: 1 })
```

```uscita
[ { cognome: 'Amato' }, { cognome: 'Bianchi' } ]
```

## Ordinare per più campi {#sort-piu-campi}
sintassi: cursore.sort({ campo1: 1, campo2: -1 })
cosa: I campi nel documento di ordinamento si applicano nell’ordine in cui li scrivi: il secondo decide solo a parità del primo.
cerca: ordinare più campi criteri secondario multiplo città cognome order by due colonne
livello: base

```mongo prepara
db.contatti.insertMany([
  { _id: 2, nome: 'Marco', cognome: 'Conti', citta: 'Milano' },
  { _id: 4, nome: 'Luca', cognome: 'Ferri', citta: 'Milano' },
  { _id: 1, nome: 'Anna', cognome: 'Bianchi', citta: 'Roma' }
])
```

```mongo
db.contatti.find().sort({ citta: 1, cognome: -1 })
```

## Ordinare senza distinguere le maiuscole {#sort-collation}
sintassi: cursore.collation({ locale: 'it', strength: 2 })
cosa: Con una collation italiana l’ordine segue le regole della lingua e `strength: 2` ignora la differenza tra maiuscole e minuscole. Vale anche per i confronti del filtro.
cerca: collation locale italiano maiuscole minuscole accenti ordine alfabetico case insensitive
livello: medio
vedi: mongo.find-regex-i

Senza collation l’ordinamento è per codice dei caratteri: le maiuscole vengono prima di tutte le minuscole. Con `strength: 1` si ignorano anche gli accenti.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'zoe' },
  { _id: 2, nome: 'Anna' },
  { _id: 3, nome: 'élodie' }
])
```

```mongo
db.contatti.find().sort({ nome: 1 }).collation({ locale: 'it', strength: 2 })
```

## Limitare il numero di risultati {#limit}
sintassi: cursore.limit(n)
cosa: Restituisce al massimo `n` documenti. Insieme a `sort`, MongoDB ordina sempre prima di limitare, in qualunque ordine scrivi i due metodi.
cerca: limit primi n risultati top massimo righe prime
concetto: sql.limita
livello: base
vedi: mongo.skip, mongo.sort-limit-uno

```mongo prepara
db.chiamate.insertMany([
  { _id: 1, minuti: 12 }, { _id: 2, minuti: 4 },
  { _id: 3, minuti: 7 }, { _id: 4, minuti: 25 }
])
```

```mongo
db.chiamate.find({}, { _id: 0 }).sort({ minuti: -1 }).limit(2)
```

```uscita
[ { minuti: 25 }, { minuti: 12 } ]
```

## Trovare il documento con il valore più alto {#sort-limit-uno}
sintassi: db.collezione.find().sort({ campo: -1 }).limit(1)
cosa: Ordina in modo decrescente e prendi un solo documento: ottieni il massimo (o, in crescente, il minimo) con tutti i suoi campi.
cerca: massimo minimo più alto più basso ultimo più recente ordinamento limit
livello: base
vedi: mongo.group-max-min

Con un indice sul campo la query è veloce anche su milioni di documenti.

```mongo prepara
db.chiamate.insertMany([
  { _id: 1, contattoId: 1, minuti: 12 },
  { _id: 4, contattoId: 3, minuti: 25 }
])
```

```mongo
db.chiamate.find().sort({ minuti: -1 }).limit(1)
```

```uscita
[ { _id: 4, contattoId: 3, minuti: 25 } ]
```

## Saltare i primi risultati {#skip}
sintassi: cursore.skip(n)
cosa: Salta i primi `n` documenti. Con `limit` serve a mostrare i risultati a pagine: pagina `p` di `d` righe è `skip((p - 1) * d).limit(d)`.
cerca: skip saltare paginazione pagina offset pagine scorrere
livello: base
vedi: mongo.ricetta-paginare

`skip` deve comunque scorrere i documenti saltati: con migliaia di pagine è lento, e conviene filtrare per `_id` maggiore dell’ultimo letto.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna' }, { _id: 2, nome: 'Marco' },
  { _id: 3, nome: 'Giulia' }, { _id: 4, nome: 'Luca' }
])
```

```mongo
db.contatti.find({}, { _id: 0 }).sort({ _id: 1 }).skip(2).limit(2)
```

```uscita
[ { nome: 'Giulia' }, { nome: 'Luca' } ]
```

## Contare i documenti {#count-documents}
sintassi: db.collezione.countDocuments(filtro)
cosa: Conta i documenti che corrispondono al filtro; senza filtro li conta tutti. Per un totale veloce senza filtro c’è `estimatedDocumentCount()`.
cerca: contare conteggio count quanti numero documenti totale
concetto: sql.conta
livello: base
vedi: mongo.group-conta

Il vecchio `count()` è deprecato: usa `countDocuments`.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', citta: 'Roma' },
  { _id: 2, nome: 'Marco', citta: 'Milano' },
  { _id: 4, nome: 'Luca', citta: 'Milano' }
])
```

```mongo
db.contatti.countDocuments({ citta: 'Milano' })
```

```uscita
2
```

## Elencare i valori distinti di un campo {#distinct}
sintassi: db.collezione.distinct('campo', filtro)
cosa: Restituisce un array con i valori diversi presenti nel campo, senza doppioni. Il secondo argomento, facoltativo, limita i documenti considerati.
cerca: distinct distinti valori unici senza doppioni elenco valori diversi
concetto: sql.distinti
livello: base

L’ordine dei valori non è garantito, e il risultato deve stare in 16 MB: per insiemi molto grandi usa `$group`.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', gruppo: 'Famiglia' },
  { _id: 2, nome: 'Marco', gruppo: 'Lavoro' },
  { _id: 4, nome: 'Luca', gruppo: 'Lavoro' }
])
```

```mongo
db.contatti.distinct('gruppo')
```

## Scorrere un cursore {#cursore-foreach}
sintassi: db.collezione.find().forEach(funzione)
cosa: `find` restituisce un cursore: con `forEach` esegui una funzione per ogni documento, con `toArray()` ottieni tutto in un array JavaScript.
cerca: cursore foreach toArray iterare scorrere ciclo map next hasNext
livello: medio
vedi: mongo.driver-cursore

`toArray()` carica tutto in memoria: su collezioni grandi preferisci `forEach` o un filtro.

```mongo prepara
db.contatti.insertMany([{ _id: 1, nome: 'Anna' }, { _id: 2, nome: 'Marco' }])
```

```mongo
db.contatti.find().sort({ _id: 1 }).forEach((c) => print(c.nome))
const nomi = db.contatti.find().toArray().map((c) => c.nome)
```

```uscita
Anna
Marco
```
