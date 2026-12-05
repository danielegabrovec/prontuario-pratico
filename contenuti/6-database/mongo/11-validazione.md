---
argomento: validazione
titolo: Validazione dei documenti
intro: Dare una forma ai documenti con $jsonSchema: campi obbligatori, tipi, limiti e livello di controllo.
---

## Richiedere campi e tipi con $jsonSchema {#validator-create}
sintassi: db.createCollection(nome, { validator: { $jsonSchema: schema } })
cosa: Il validatore rifiuta i documenti che non rispettano lo schema: qui `nome` e `telefono` sono obbligatori e devono essere testi.
cerca: validazione schema jsonSchema validator obbligatorio required bsonType tipo regole collezione
livello: medio
vedi: mongo.validator-errore, mongo.validator-collmod

`bsonType` usa i nomi dei tipi BSON: `string`, `int`, `double`, `bool`, `date`, `array`, `object`, `objectId`.

```mongo
db.createCollection('contatti', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['nome', 'telefono'],
      properties: {
        nome: { bsonType: 'string' },
        telefono: { bsonType: 'string' }
      }
    }
  }
})
```

```uscita
{ ok: 1 }
```

## Limitare i valori ammessi {#validator-limiti}
sintassi: { enum: [...], pattern: '…', minLength: n, maxLength: n, minimum: n }
cosa: Dentro `properties` puoi restringere i valori: una lista chiusa con `enum`, un modello con `pattern`, lunghezze di testo e minimi e massimi per i numeri.
cerca: enum pattern minLength maxLength minimum maximum limiti valori ammessi regex vincoli
livello: medio
vedi: mongo.validator-create

Con `additionalProperties: false` vieti i campi non elencati, ma devi elencare anche `_id`.

```mongo
db.createCollection('persone', {
  validator: { $jsonSchema: {
    bsonType: 'object',
    properties: {
      nome: { bsonType: 'string', minLength: 1, maxLength: 50 },
      gruppo: { enum: ['Famiglia', 'Amici', 'Lavoro'] },
      telefono: { bsonType: 'string', pattern: '^[0-9 ]+$' }
    }
  } }
})
```

## Aggiungere la validazione a una collezione {#validator-collmod}
sintassi: db.runCommand({ collMod: 'collezione', validator: { $jsonSchema: schema } })
cosa: Il comando `collMod` imposta o cambia il validatore di una collezione che esiste già. I documenti già presenti non vengono controllati finché non li modifichi.
cerca: collMod modificare validatore collezione esistente aggiungere schema runCommand cambiare regole
livello: medio
vedi: mongo.validation-level

Il nuovo validatore sostituisce il precedente: riscrivi lo schema completo.

```mongo
db.runCommand({
  collMod: 'contatti',
  validator: { $jsonSchema: {
    bsonType: 'object',
    required: ['nome']
  } }
})
```

## Non bloccare i vecchi documenti: validationLevel {#validation-level}
sintassi: validationLevel: 'strict' | 'moderate' | 'off'
cosa: `strict` controlla ogni inserimento e aggiornamento. `moderate` controlla solo i documenti che erano già validi. `off` spegne i controlli.
cerca: validationLevel moderate strict off livello controllo documenti vecchi esistenti non validi
livello: avanzato
vedi: mongo.validator-collmod

Con `moderate` puoi aggiornare un vecchio documento non valido senza correggerlo; i nuovi documenti devono invece essere validi.

```mongo
db.runCommand({ collMod: 'contatti', validationLevel: 'moderate' })
```

## Avvisare invece di rifiutare: validationAction {#validation-action}
sintassi: validationAction: 'error' | 'warn'
cosa: Con `error` (predefinito) un documento non valido viene rifiutato. Con `warn` viene salvato e l’errore va solo nel registro del server.
cerca: validationAction warn error avviso rifiutare log migrazione graduale validazione morbida
livello: avanzato
vedi: mongo.validation-level

`warn` è utile per introdurre regole nuove senza rompere l’applicazione: guardi i log, correggi, poi passi a `error`.

```mongo
db.runCommand({ collMod: 'contatti', validationAction: 'warn' })
```

## Leggere le regole di validazione {#validator-leggi}
sintassi: db.getCollectionInfos({ name: 'collezione' })
cosa: Restituisce le informazioni sulla collezione: in `options` trovi il validatore, il livello e l’azione impostati.
cerca: leggere vedere regole validatore schema getCollectionInfos opzioni collezione configurazione
livello: medio

```mongo
db.getCollectionInfos({ name: 'contatti' })[0].options
```

## L’errore Document failed validation {#validator-errore}
sintassi: MongoServerError: Document failed validation
cosa: Appare quando inserisci o aggiorni un documento che non rispetta il validatore. Nei dettagli dell’errore (`errInfo`) trovi quale regola è stata violata.
cerca: errore failed validation documento non valido rifiutato schema errInfo inserimento fallito
livello: medio
vedi: mongo.validator-create

Per rendere l’errore leggibile, leggi `errInfo.details` nel codice che gestisce l’eccezione.

```mongo
db.contatti.insertOne({ nome: 'Anna' })
```
