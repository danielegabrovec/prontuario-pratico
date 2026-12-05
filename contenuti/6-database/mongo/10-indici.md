---
argomento: indici
titolo: Indici
intro: Creare indici semplici, composti, unici, TTL e di testo, e controllare se una query li usa.
---

## Creare un indice {#create-index}
sintassi: db.collezione.createIndex({ campo: 1 })
cosa: Crea un indice sul campo: le ricerche e gli ordinamenti su quel campo smettono di scorrere tutta la collezione. `1` è crescente, `-1` decrescente. Restituisce il nome dell’indice.
cerca: indice index createIndex velocizzare ricerche prestazioni creare ordinamento
concetto: sql.indice
livello: base
vedi: mongo.explain, mongo.get-indexes

Ogni indice rallenta un poco le scritture e occupa spazio: crealo per le query che usi davvero. Se esiste già uguale, il comando non fa niente.

```mongo
db.contatti.createIndex({ cognome: 1 })
```

```uscita
cognome_1
```

## Creare un indice su più campi {#index-composto}
sintassi: db.collezione.createIndex({ campo1: 1, campo2: 1 })
cosa: Un indice composto ordina i documenti per il primo campo e, a parità, per il secondo. Serve alle query su entrambi i campi e a quelle sul solo primo.
cerca: indice composto più campi compound ordine chiavi prefisso città cognome
livello: medio
vedi: mongo.create-index

L’ordine dei campi conta: l’indice sopra aiuta `{ citta }` e `{ citta, cognome }`, ma non una ricerca sul solo `cognome`.

```mongo
db.contatti.createIndex({ citta: 1, cognome: 1 })
```

```uscita
citta_1_cognome_1
```

## Impedire i doppioni con un indice unico {#index-unique}
sintassi: db.collezione.createIndex({ campo: 1 }, { unique: true })
cosa: Un indice unico rifiuta un secondo documento con lo stesso valore nel campo, con l’errore `E11000`. L’`_id` ha già un indice unico.
cerca: unico unique doppioni duplicati email vincolo univocità chiave
livello: base
vedi: mongo.insert-duplicato, mongo.index-partial

Un documento senza il campo conta come valore `null`: nella collezione ce ne può essere uno solo. Per campi facoltativi usa un indice parziale.

```mongo
db.contatti.createIndex({ email: 1 }, { unique: true })
```

```uscita
email_1
```

## Far scadere i documenti con un indice TTL {#index-ttl}
sintassi: db.collezione.createIndex({ campoData: 1 }, { expireAfterSeconds: secondi })
cosa: Un indice TTL elimina da solo i documenti quando la data nel campo è più vecchia di quei secondi. Serve per sessioni, codici temporanei, log.
cerca: ttl scadenza expire eliminare automatico sessioni time to live scaduti data
concetto: sql.scadenza
livello: medio
vedi: mongo.delete-vecchi

Il campo deve contenere una vera data. L’eliminazione la fa un processo in background circa ogni minuto, quindi non è precisa al secondo.

```mongo
db.sessioni.createIndex({ creata: 1 }, { expireAfterSeconds: 3600 })
```

```uscita
creata_1
```

## Creare un indice di testo {#index-text}
sintassi: db.collezione.createIndex({ campo1: 'text', campo2: 'text' })
cosa: Un indice di testo permette la ricerca per parole con `$text`. Ogni collezione ne può avere uno solo, ma può coprire più campi.
cerca: testo text ricerca full text parole indice testuale stemming lingua
livello: medio
vedi: mongo.text-search

```mongo
db.contatti.createIndex({ nome: 'text', cognome: 'text' })
```

```uscita
nome_text_cognome_text
```

## Cercare per parole con $text {#text-search}
sintassi: db.collezione.find({ $text: { $search: 'parole' } })
cosa: Trova i documenti che contengono almeno una delle parole indicate nei campi dell’indice di testo, ignorando maiuscole e accenti.
cerca: text search ricerca parole full text score rilevanza textScore cercare testo
livello: medio
vedi: mongo.index-text, mongo.find-regex

Per ordinare per rilevanza proietta `{ score: { $meta: 'textScore' } }` e ordina per quel campo. La ricerca vale per parole intere, non per pezzi di parola.

```mongo prepara
db.contatti.createIndex({ nome: 'text', cognome: 'text' })
db.contatti.insertMany([
  { nome: 'Anna', cognome: 'Bianchi' },
  { nome: 'Marco', cognome: 'Conti' }
])
```

```mongo
db.contatti.find({ $text: { $search: 'anna conti' } })
```

## Elencare gli indici {#get-indexes}
sintassi: db.collezione.getIndexes()
cosa: Restituisce un array con gli indici della collezione: ogni voce ha le chiavi, il nome e le opzioni. C’è sempre l’indice `_id_`.
cerca: elencare indici lista getIndexes mostra indexes nome indice verifica
livello: base

```mongo prepara
db.nuova.insertOne({ a: 1 })
```

```mongo
db.nuova.getIndexes()
```

```uscita
[ { v: 2, key: { _id: 1 }, name: '_id_' } ]
```

## Eliminare un indice {#drop-index}
sintassi: db.collezione.dropIndex('nomeIndice')
cosa: Elimina l’indice con quel nome (o con quella specifica di chiavi). Non puoi eliminare l’indice su `_id`.
cerca: eliminare indice dropIndex rimuovere togliere dropIndexes nome
livello: base
vedi: mongo.get-indexes

Il nome predefinito è fatto di campo e direzione: `cognome_1`, `citta_1_cognome_1`.

```mongo
db.contatti.dropIndex('cognome_1')
```

## Capire se una query usa un indice {#explain}
sintassi: cursore.explain('executionStats')
cosa: Mostra il piano scelto e le statistiche reali. Cerca `IXSCAN` (usa un indice) o `COLLSCAN` (scorre tutta la collezione) e confronta `totalDocsExamined` con `nReturned`.
cerca: explain piano query lenta ixscan collscan executionStats ottimizzare prestazioni indice usato
livello: medio
vedi: mongo.create-index, mongo.hint

Se `totalDocsExamined` è molto più grande di `nReturned`, la query legge tanti documenti per restituirne pochi: serve un indice.

```mongo
db.contatti.find({ citta: 'Roma' }).explain('executionStats')
```

## Indicizzare solo una parte dei documenti {#index-partial}
sintassi: createIndex({ campo: 1 }, { partialFilterExpression: filtro })
cosa: Un indice parziale contiene solo i documenti che rispettano il filtro: è più piccolo e permette un indice unico su un campo facoltativo.
cerca: parziale partial filtro indice più piccolo unico facoltativo sparse email opzionale
livello: avanzato
vedi: mongo.index-unique

Una query usa l’indice solo se il suo filtro è compreso in quello dell’indice.

```mongo
db.contatti.createIndex(
  { email: 1 },
  { unique: true, partialFilterExpression: { email: { $exists: true } } }
)
```

## Scegliere l’indice da usare {#hint}
sintassi: cursore.hint({ campo: 1 })
cosa: Obbliga MongoDB a usare l’indice indicato, per chiave o per nome, invece di quello che sceglierebbe da solo. Si usa per confronti e verifiche.
cerca: hint forzare indice scegliere piano query ottimizzatore test prestazioni
livello: avanzato
vedi: mongo.explain

Se l’indice indicato non esiste, la query fallisce con un errore.

```mongo
db.contatti.find({ citta: 'Roma' }).hint({ citta: 1 }).explain('executionStats')
```
