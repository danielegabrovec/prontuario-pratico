---
argomento: database-collezioni
titolo: Database e collezioni
intro: Creare, rinominare ed eliminare database e collezioni, e capire l’_id dei documenti.
---

## Creare un database {#crea-database}
sintassi: use nomeDatabase
cosa: Non esiste un comando «crea database»: scegli il nome con `use` e il database nasce alla prima scrittura.
cerca: creare database nuovo implicito primo inserimento use vuoto
concetto: sql.crea-database
livello: base
vedi: mongo.use-database, mongo.show-dbs

Finché non scrivi un documento, `show dbs` non lo elenca.

```mongo
use agenda
db.contatti.insertOne({ nome: 'Anna' })
show dbs
```

## Creare una collezione al primo inserimento {#crea-collezione-implicita}
sintassi: db.collezione.insertOne(documento)
cosa: Una collezione si crea da sola quando ci scrivi per la prima volta o quando ci crei un indice: non serve dichiararla prima.
cerca: creare collezione implicita automatica primo documento tabella nuova
livello: base
vedi: mongo.create-collection

Un errore di battitura nel nome crea una collezione nuova e vuota senza avvisarti: controlla sempre con `show collections`.

```mongo
use rubrica
db.chiamate.insertOne({ contattoId: 1, minuti: 12 })
show collections
```

## Creare una collezione con le opzioni {#create-collection}
sintassi: db.createCollection(nome, opzioni)
cosa: Crea la collezione scegliendo le opzioni. Una collezione `capped` ha dimensione fissa e, quando è piena, sovrascrive i documenti più vecchi.
cerca: createCollection capped limitata dimensione massima log collation opzioni validator
concetto: sql.crea-tabella
livello: medio
vedi: mongo.validator-create

`size` è in byte ed è obbligatorio per le collezioni capped.

```mongo
db.createCollection('registro', { capped: true, size: 1048576, max: 1000 })
```

```uscita
{ ok: 1 }
```

## Creare una vista {#create-view}
sintassi: db.createView(nomeVista, collezioneOrigine, pipeline)
cosa: Una vista è una collezione di sola lettura, calcolata ogni volta da una pipeline di aggregazione sulla collezione di origine.
cerca: vista view pipeline sola lettura virtuale filtro salvato
livello: avanzato
vedi: mongo.aggregate-base

Non copia i dati: se la collezione di origine cambia, la vista cambia con lei.

```mongo
db.createView('preferiti', 'contatti', [
  { $match: { preferito: true } },
  { $project: { _id: 0, nome: 1, cognome: 1 } }
])
db.preferiti.find()
```

## Eliminare una collezione {#drop-collezione}
sintassi: db.collezione.drop()
cosa: Elimina la collezione con tutti i suoi documenti e i suoi indici. Restituisce `true` se esisteva, `false` se non c’era.
cerca: eliminare cancellare drop collezione tabella rimuovere tutto
concetto: sql.elimina-tabella
livello: base
vedi: mongo.delete-svuota

Non c’è modo di annullare: se vuoi tenere gli indici, usa `deleteMany({})`.

```mongo
db.chiamate.drop()
```

```uscita
true
```

## Eliminare un database {#drop-database}
sintassi: db.dropDatabase()
cosa: Elimina il database corrente con tutte le sue collezioni. Controlla prima con `db` che sia quello giusto.
cerca: eliminare cancellare database dropDatabase rimuovere tutto corrente
livello: base

```mongo
use prove
db.dropDatabase()
```

## Rinominare una collezione {#rename-collezione}
sintassi: db.collezione.renameCollection(nuovoNome, eliminaDestinazione)
cosa: Cambia il nome della collezione tenendo documenti e indici. Con `true` come secondo argomento elimina prima una collezione che avesse già quel nome.
cerca: rinominare nome collezione renameCollection cambiare nome tabella
livello: medio

Senza il secondo argomento, se il nome nuovo esiste già il comando fallisce.

```mongo
db.chiamate.renameCollection('telefonate')
db.telefonate.renameCollection('chiamate', true)
```

## L’_id di ogni documento {#id-obbligatorio}
sintassi: { _id: valore }
cosa: Ogni documento ha un campo `_id` unico nella collezione. Se non lo scrivi tu, MongoDB aggiunge un `ObjectId` generato al momento dell’inserimento.
cerca: _id chiave primaria identificatore automatico unico obbligatorio
concetto: sql.chiave-primaria
livello: base
uscita: varia
vedi: mongo.insert-id-proprio, mongo.objectid

L’`_id` ha sempre un indice unico e non si può modificare con un aggiornamento.

```mongo
db.contatti.insertOne({ nome: 'Anna' })
db.contatti.findOne({ nome: 'Anna' })._id
```

## Cercare per ObjectId {#objectid}
sintassi: ObjectId('ventiquattroCifreEsadecimali')
cosa: Un ObjectId si scrive come 24 cifre esadecimali ma non è un testo: per cercarlo devi costruirlo con `ObjectId()`, altrimenti il confronto non trova niente.
cerca: objectid stringa esadecimale cercare per id new ObjectId hex conversione
livello: base

Nel driver Node la stessa cosa si scrive `new ObjectId(testo)`.

```mongo
db.contatti.findOne({ _id: ObjectId('65f1a2b3c4d5e6f708192a3b') })
```

## Leggere la data dentro un ObjectId {#objectid-data}
sintassi: oggettoId.getTimestamp()
cosa: I primi quattro byte di un ObjectId sono i secondi trascorsi dal 1970: `getTimestamp()` li restituisce come data, cioè quando è stato generato l’id.
cerca: objectid data creazione timestamp getTimestamp quando creato
livello: avanzato

Va bene per curiosità o per un controllo, non come campo «data di creazione» ufficiale: scrivi una data vera nel documento.

```mongo
const id = ObjectId('65f1a2b3c4d5e6f708192a3b')
id.getTimestamp()
```

```uscita
ISODate('2024-03-13T12:57:23.000Z')
```
