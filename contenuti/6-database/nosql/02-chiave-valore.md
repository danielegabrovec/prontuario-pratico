---
argomento: chiave-valore
titolo: Chiave-valore
intro: Chiavi ben costruite, DynamoDB con AWS SDK v3, Deno KV e i cenni a etcd e Consul. Redis ha il suo catalogo.
---

## Costruire le chiavi con un prefisso {#kv-chiavi-prefisso}
cosa: In un archivio chiave-valore la chiave è l’unico indice: dai nomi a struttura fissa, con tipo e identificativo separati da un carattere, così li ritrovi e li raggruppi.
cerca: nomi chiavi prefisso convenzioni namespace key design separatore due punti
livello: base
vedi: redis.convenzioni-nomi, nosql.tipo-chiave-valore

Se devi cercare per un altro campo, crea una seconda chiave che contiene gli identificativi, per esempio `citta:Roma`.

```text
contatto:1                 scheda del contatto
contatto:1:chiamate        elenco delle chiamate
citta:Roma                 identificativi dei contatti di Roma
sessione:9f3a1c            sessione con scadenza
```

## Creare una tabella DynamoDB {#dynamodb-chiavi}
sintassi: new CreateTableCommand({ TableName, KeySchema, AttributeDefinitions, BillingMode })
cosa: La chiave primaria di DynamoDB è la chiave di partizione (`HASH`), da sola o con una chiave di ordinamento (`RANGE`). Si dichiarano solo gli attributi della chiave.
cerca: dynamodb createtable partition key sort key hash range tabella aws schema
concetto: sql.crea-tabella
livello: medio
vedi: nosql.dynamodb-put, nosql.dynamodb-query

Con `PAY_PER_REQUEST` non devi stimare la capacità in anticipo. Tutte le chiamate di Anna stanno nella stessa partizione, ordinate per giorno.

```js
import { DynamoDBClient, CreateTableCommand } from '@aws-sdk/client-dynamodb'

const client = new DynamoDBClient({ region: 'eu-west-1' })
await client.send(new CreateTableCommand({
  TableName: 'chiamate',
  AttributeDefinitions: [
    { AttributeName: 'contatto', AttributeType: 'S' },
    { AttributeName: 'giorno', AttributeType: 'S' },
  ],
  KeySchema: [
    { AttributeName: 'contatto', KeyType: 'HASH' },
    { AttributeName: 'giorno', KeyType: 'RANGE' },
  ],
  BillingMode: 'PAY_PER_REQUEST',
}))
```

## Collegarsi a DynamoDB con il client documentale {#dynamodb-client}
sintassi: DynamoDBDocumentClient.from(new DynamoDBClient(configurazione))
cosa: Il client documentale di `lib-dynamodb` converte gli oggetti JavaScript nei tipi di DynamoDB e viceversa, così scrivi `minuti: 12` invece di `{ N: '12' }`.
cerca: dynamodb client sdk v3 aws documentclient lib-dynamodb connessione credenziali region
concetto: dbcodice.connetti
livello: base
vedi: nosql.dynamodb-put, nosql.dynamodb-get

Per provare in locale con DynamoDB Local aggiungi `endpoint: 'http://localhost:8000'` alla configurazione. Le credenziali arrivano dalla catena predefinita di AWS (variabili d’ambiente o profilo).

```js
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb'

const client = new DynamoDBClient({ region: 'eu-west-1' })
const db = DynamoDBDocumentClient.from(client)
```

## Scrivere un elemento con PutItem {#dynamodb-put}
sintassi: db.send(new PutCommand({ TableName, Item }))
cosa: Salva un elemento intero; se esiste già un elemento con la stessa chiave lo sostituisce senza avvisare.
cerca: putitem putcommand scrivere inserire elemento item dynamodb salvare
concetto: mappa.scrivi
livello: base
vedi: nosql.dynamodb-get, nosql.dynamodb-update

Per inserire solo se non esiste aggiungi `ConditionExpression: 'attribute_not_exists(contatto)'`.

```js
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb'

const db = DynamoDBDocumentClient.from(new DynamoDBClient({ region: 'eu-west-1' }))

await db.send(new PutCommand({
  TableName: 'chiamate',
  Item: { contatto: 'anna', giorno: '2027-05-03', minuti: 12 },
}))
```

## Leggere un elemento con GetItem {#dynamodb-get}
sintassi: db.send(new GetCommand({ TableName, Key }))
cosa: Legge un solo elemento dando la chiave completa (partizione e ordinamento). Il risultato è in `risposta.Item`, che manca se l’elemento non esiste.
cerca: getitem getcommand leggere elemento item chiave dynamodb risposta
concetto: mappa.leggi
livello: base
vedi: nosql.dynamodb-put, nosql.dynamodb-query

```js
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, GetCommand } from '@aws-sdk/lib-dynamodb'

const db = DynamoDBDocumentClient.from(new DynamoDBClient({ region: 'eu-west-1' }))

const risposta = await db.send(new GetCommand({
  TableName: 'chiamate',
  Key: { contatto: 'anna', giorno: '2027-05-03' },
}))
console.log(risposta.Item?.minuti)
```

## Leggere più elementi con Query {#dynamodb-query}
sintassi: db.send(new QueryCommand({ TableName, KeyConditionExpression, ExpressionAttributeValues }))
cosa: Legge gli elementi di una partizione, con una condizione facoltativa sulla chiave di ordinamento. È il modo efficiente di cercare in DynamoDB.
cerca: query querycommand keyconditionexpression partizione intervallo between dynamodb elenco
concetto: sql.filtra
livello: medio
vedi: nosql.dynamodb-scan, nosql.dynamodb-chiavi

La condizione sulla chiave di partizione è obbligatoria e usa `=`. I valori si passano con segnaposto che iniziano con i due punti.

```js
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, QueryCommand } from '@aws-sdk/lib-dynamodb'

const db = DynamoDBDocumentClient.from(new DynamoDBClient({ region: 'eu-west-1' }))

const risposta = await db.send(new QueryCommand({
  TableName: 'chiamate',
  KeyConditionExpression: 'contatto = :c AND giorno >= :da',
  ExpressionAttributeValues: { ':c': 'anna', ':da': '2027-06-01' },
}))
console.log(risposta.Items)
```

## Modificare un attributo con UpdateItem {#dynamodb-update}
sintassi: db.send(new UpdateCommand({ TableName, Key, UpdateExpression, ExpressionAttributeValues }))
cosa: Cambia singoli attributi senza riscrivere l’elemento; con `SET minuti = minuti + :extra` fa il calcolo direttamente nel database.
cerca: updateitem updatecommand updateexpression set aggiornare attributo incremento dynamodb
concetto: sql.aggiorna
livello: medio
vedi: nosql.dynamodb-put

Se la chiave non esiste, `UpdateItem` crea l’elemento (upsert), ma `minuti + :extra` dà errore se `minuti` manca: in quel caso scrivi `if_not_exists(minuti, :zero) + :extra`.

```js
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, UpdateCommand } from '@aws-sdk/lib-dynamodb'

const db = DynamoDBDocumentClient.from(new DynamoDBClient({ region: 'eu-west-1' }))

await db.send(new UpdateCommand({
  TableName: 'chiamate',
  Key: { contatto: 'anna', giorno: '2027-05-03' },
  UpdateExpression: 'SET minuti = minuti + :extra',
  ExpressionAttributeValues: { ':extra': 3 },
}))
```

## Eliminare un elemento con DeleteItem {#dynamodb-delete}
sintassi: db.send(new DeleteCommand({ TableName, Key }))
cosa: Elimina l’elemento con la chiave data. Non dà errore se l’elemento non esiste.
cerca: deleteitem deletecommand cancellare rimuovere elemento chiave dynamodb
concetto: mappa.rimuovi
livello: base
vedi: nosql.dynamodb-put

```js
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, DeleteCommand } from '@aws-sdk/lib-dynamodb'

const db = DynamoDBDocumentClient.from(new DynamoDBClient({ region: 'eu-west-1' }))

await db.send(new DeleteCommand({
  TableName: 'chiamate',
  Key: { contatto: 'anna', giorno: '2027-05-03' },
}))
```

## Leggere tutta la tabella con Scan {#dynamodb-scan}
sintassi: db.send(new ScanCommand({ TableName, FilterExpression, ExpressionAttributeValues }))
cosa: Percorre l’intera tabella e filtra dopo la lettura. Costa quanto la tabella è grande, quindi va bene per tabelle piccole o per lavori occasionali.
cerca: scan scancommand filterexpression tutta tabella paginazione lastevaluatedkey costo
livello: medio
vedi: nosql.dynamodb-query

Ogni risposta contiene al massimo circa 1 MB: se c’è `LastEvaluatedKey`, ripeti la chiamata con `ExclusiveStartKey`.

```js
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, ScanCommand } from '@aws-sdk/lib-dynamodb'

const db = DynamoDBDocumentClient.from(new DynamoDBClient({ region: 'eu-west-1' }))

const risposta = await db.send(new ScanCommand({
  TableName: 'chiamate',
  FilterExpression: 'minuti > :soglia',
  ExpressionAttributeValues: { ':soglia': 10 },
}))
console.log(risposta.Items?.length)
```

## Far scadere gli elementi con il TTL {#dynamodb-ttl}
sintassi: new UpdateTimeToLiveCommand({ TableName, TimeToLiveSpecification })
cosa: Indica un attributo numerico con un istante Unix in secondi: dopo quell’istante DynamoDB elimina l’elemento da solo.
cerca: ttl scadenza expire dynamodb timetolive sessioni cancellazione automatica
concetto: sql.scadenza
livello: medio
vedi: redis.expire

La cancellazione non è immediata (di solito avviene entro qualche giorno dalla scadenza): filtra gli elementi scaduti anche in lettura. L’attributo (qui `scade`) lo scrivi tu in ogni elemento.

```js
import { DynamoDBClient, UpdateTimeToLiveCommand } from '@aws-sdk/client-dynamodb'

const client = new DynamoDBClient({ region: 'eu-west-1' })

await client.send(new UpdateTimeToLiveCommand({
  TableName: 'sessioni',
  TimeToLiveSpecification: { Enabled: true, AttributeName: 'scade' },
}))
```

## Usare Deno KV {#deno-kv}
sintassi: const kv = await Deno.openKv()
cosa: Deno ha un archivio chiave-valore incorporato: le chiavi sono array di parti, e `list` scorre tutte le chiavi con lo stesso prefisso.
cerca: deno kv openkv set get list prefisso archivio incorporato lmdb
livello: avanzato
vedi: nosql.kv-chiavi-prefisso

La documentazione ufficiale segna `Deno.openKv` come API instabile: avvia con `deno run --unstable-kv`. In Node.js un archivio incorporato simile è LMDB, con il pacchetto `lmdb`.

```js
const kv = await Deno.openKv()

await kv.set(['contatti', 'anna'], { citta: 'Roma' })
const voce = await kv.get(['contatti', 'anna'])
console.log(voce.value)

for await (const elemento of kv.list({ prefix: ['contatti'] })) {
  console.log(elemento.key, elemento.value)
}
```

## etcd e Consul: chiavi per la configurazione {#etcd-consul}
sintassi: etcdctl put chiave valore · consul kv put chiave valore
cosa: etcd e Consul sono archivi chiave-valore piccoli e coerenti, usati per configurazione, scoperta dei servizi e coordinamento, non come database dei dati dell’app.
cerca: etcd consul etcdctl kv configurazione coordinamento servizi kubernetes lock
livello: avanzato
vedi: nosql.tipo-chiave-valore
prova: fermo

```bash
etcdctl put contatto:anna Roma
etcdctl get contatto:anna

consul kv put contatto/anna Roma
consul kv get contatto/anna
```
