---
argomento: eliminare
titolo: Eliminare documenti
intro: deleteOne, deleteMany, eliminare e ricevere il documento, svuotare una collezione con prudenza.
---

## Eliminare un documento {#delete-one}
sintassi: db.collezione.deleteOne(filtro)
cosa: Elimina il primo documento che corrisponde al filtro e restituisce quanti ne ha eliminati (0 o 1).
cerca: eliminare cancellare rimuovere documento delete uno solo deletedCount
concetto: sql.elimina
livello: base
vedi: mongo.delete-controlla, mongo.driver-delete

Per eliminare proprio un documento preciso filtra per `_id`: un filtro generico elimina il primo che trova.

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna' },
  { _id: 8, nome: 'Davide' }
])
```

```mongo
db.contatti.deleteOne({ _id: 8 })
```

```uscita
{ acknowledged: true, deletedCount: 1 }
```

## Eliminare più documenti {#delete-many}
sintassi: db.collezione.deleteMany(filtro)
cosa: Elimina tutti i documenti che corrispondono al filtro e restituisce quanti sono.
cerca: eliminare cancellare molti più documenti deleteMany filtro massa pulizia
livello: base
vedi: mongo.delete-svuota

```mongo prepara
db.contatti.insertMany([
  { _id: 1, nome: 'Anna', preferito: true },
  { _id: 2, nome: 'Marco', preferito: false },
  { _id: 4, nome: 'Luca', preferito: false }
])
```

```mongo
db.contatti.deleteMany({ preferito: false })
```

```uscita
{ acknowledged: true, deletedCount: 2 }
```

## Controllare prima di eliminare {#delete-controlla}
sintassi: const filtro = { … }; countDocuments(filtro); deleteMany(filtro)
cosa: Salva il filtro in una variabile, contane i risultati e, solo se il numero è quello atteso, usalo per eliminare. Un filtro sbagliato non si annulla.
cerca: sicurezza controllo prima verifica anteprima dry run filtro variabile prudenza
livello: base

Un filtro con un errore di battitura nel nome del campo può selezionare tutto o niente: il conteggio lo rivela.

```mongo prepara
db.contatti.insertMany([
  { _id: 2, nome: 'Marco', citta: 'Milano' },
  { _id: 4, nome: 'Luca', citta: 'Milano' },
  { _id: 1, nome: 'Anna', citta: 'Roma' }
])
```

```mongo
const filtro = { citta: 'Milano' }
db.contatti.countDocuments(filtro)
db.contatti.deleteMany(filtro)
```

## Eliminare un documento e leggerlo {#find-one-and-delete}
sintassi: db.collezione.findOneAndDelete(filtro, { sort: { campo: 1 } })
cosa: Elimina un documento e lo restituisce nello stesso comando atomico. Con `sort` scegli quale eliminare tra quelli che corrispondono.
cerca: findOneAndDelete eliminare e restituire coda prendi il primo prelevare atomico
livello: medio
vedi: mongo.find-one-and-update

È il modo giusto per prelevare l’elemento successivo da una coda: due processi non prendono lo stesso documento.

```mongo prepara
db.coda.insertMany([
  { _id: 1, compito: 'chiamare Anna', stato: 'da fare' },
  { _id: 2, compito: 'scrivere a Marco', stato: 'da fare' }
])
```

```mongo
db.coda.findOneAndDelete({ stato: 'da fare' }, { sort: { _id: 1 } })
```

```uscita
{ _id: 1, compito: 'chiamare Anna', stato: 'da fare' }
```

## Svuotare una collezione {#delete-svuota}
sintassi: db.collezione.deleteMany({})
cosa: Con il filtro vuoto elimina tutti i documenti ma lascia la collezione e i suoi indici. Con `drop()` elimini invece anche la collezione.
cerca: svuotare tutto cancellare tutto truncate vuota deleteMany filtro vuoto drop
livello: base
vedi: mongo.drop-collezione

`deleteMany({})` e `drop()` non si annullano: controlla con `db` e `show collections` di essere nel posto giusto.

```mongo prepara
db.coda.insertMany([{ _id: 1 }, { _id: 2 }, { _id: 3 }, { _id: 4 }])
```

```mongo
db.coda.deleteMany({})
```

```uscita
{ acknowledged: true, deletedCount: 4 }
```

## Eliminare i documenti più vecchi di una data {#delete-vecchi}
sintassi: db.collezione.deleteMany({ campoData: { $lt: ISODate('…') } })
cosa: Filtra per data con `$lt` e usa `deleteMany` per ripulire i documenti vecchi. Per farlo in automatico c’è l’indice TTL.
cerca: eliminare vecchi scaduti data pulizia log retention anteriori prima di
livello: medio
vedi: mongo.index-ttl, mongo.find-date

```mongo prepara
db.chiamate.insertMany([
  { _id: 1, giorno: ISODate('2026-05-03'), minuti: 12 },
  { _id: 2, giorno: ISODate('2027-06-10'), minuti: 7 }
])
```

```mongo
db.chiamate.deleteMany({ giorno: { $lt: ISODate('2027-01-01') } })
```
