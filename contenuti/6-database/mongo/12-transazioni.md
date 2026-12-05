---
argomento: transazioni
titolo: Transazioni
intro: Quando servono, che cosa richiedono (un replica set) e come si usano in mongosh.
---

## Quando serve una transazione {#transazione-quando}
sintassi: updateOne(filtro, { $inc: …, $push: … })
cosa: Ogni operazione su un solo documento è già atomica, anche se cambia molti campi o array incorporati. La transazione serve quando devi modificare più documenti o più collezioni in blocco.
cerca: atomicità atomico transazione quando serve singolo documento acid tutto o niente operazione
livello: base
vedi: mongo.transazione-esegui, mongo.modello-incorpora-riferisci

Un buon modello con i dati incorporati riduce il bisogno di transazioni: se i dati che cambiano insieme stanno nello stesso documento, bastano gli operatori.

```mongo
db.contatti.updateOne(
  { _id: 1, minutiResidui: { $gte: 12 } },
  {
    $inc: { minutiResidui: -12 },
    $push: { chiamate: { minuti: 12, giorno: new Date() } }
  }
)
```

## Avviare un replica set locale {#replica-set-locale}
sintassi: rs.initiate()
cosa: Le transazioni funzionano solo su un replica set o un cluster, non su un server isolato. Per provarle in locale avvia `mongod --replSet rs0` e lancia `rs.initiate()` una volta.
cerca: replica set transazioni requisito rs.initiate replSet server singolo locale sviluppo atlas
livello: medio
vedi: mongo.transazione-esegui

Su Atlas il cluster è già un replica set. Con un server avviato senza `--replSet`, la prima operazione dentro la transazione dà un errore.

```mongo
rs.initiate()
rs.status().ok
```

## Eseguire una transazione {#transazione-esegui}
sintassi: sessione.startTransaction() … sessione.commitTransaction()
cosa: Apri una sessione, prendi le collezioni da `sessione.getDatabase(…)` e, tra `startTransaction` e `commitTransaction`, le modifiche diventano visibili tutte insieme.
cerca: transazione sessione startTransaction commitTransaction più collezioni acid atomica spostare
concetto: sql.transazione
livello: medio
vedi: mongo.transazione-abort, mongo.driver-transazione

Le operazioni fatte con la collezione ottenuta dal database globale `db` restano fuori dalla transazione: usa sempre quella della sessione.

```mongo
const sessione = db.getMongo().startSession()
const rubrica = sessione.getDatabase('rubrica')
sessione.startTransaction()
const contatto = rubrica.contatti.findOne({ _id: 8 })
rubrica.archivio.insertOne(contatto)
rubrica.contatti.deleteOne({ _id: 8 })
sessione.commitTransaction()
sessione.endSession()
```

## Annullare una transazione {#transazione-abort}
sintassi: sessione.abortTransaction()
cosa: Se qualcosa va storto prima del `commit`, `abortTransaction` scarta tutte le modifiche fatte nella transazione: è come se non fosse successo niente.
cerca: annullare rollback abort transazione errore scartare modifiche try catch
concetto: sql.rollback
livello: medio

Anche se la transazione fallisce per un errore, chiudi sempre la sessione con `endSession()`.

```mongo
const sessione = db.getMongo().startSession()
const rubrica = sessione.getDatabase('rubrica')
sessione.startTransaction()
try {
  rubrica.chiamate.deleteMany({ contattoId: 8 })
  rubrica.contatti.deleteOne({ _id: 8 })
  sessione.commitTransaction()
} catch (errore) {
  sessione.abortTransaction()
} finally {
  sessione.endSession()
}
```

## Scegliere le garanzie della transazione {#transazione-opzioni}
sintassi: sessione.startTransaction({ readConcern: …, writeConcern: … })
cosa: Con `readConcern` e `writeConcern` scegli quanto sono solide letture e scritture. Con `snapshot` e `majority` ottieni la garanzia più forte.
cerca: readConcern writeConcern snapshot majority garanzie opzioni transazione durata limite sessione
livello: avanzato

Una transazione che dura più di 60 secondi (valore predefinito) viene annullata dal server: tienile brevi.

```mongo
const sessione = db.getMongo().startSession()
sessione.startTransaction({
  readConcern: { level: 'snapshot' },
  writeConcern: { w: 'majority' }
})
sessione.abortTransaction()
sessione.endSession()
```
