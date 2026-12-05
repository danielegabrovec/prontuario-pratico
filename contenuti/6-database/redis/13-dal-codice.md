---
argomento: dal-codice
titolo: Redis dal codice
intro: Il client Node.js redis (versione 5) e un esempio con redis-py.
---

## Collegarsi a Redis da Node.js {#node-connetti}
sintassi: createClient({ url }).connect()
cosa: `createClient` prepara il client, `connect` apre la connessione; gestisci l’evento `error` per non far cadere il programma, poi chiudi con `close`.
cerca: node nodejs connessione createClient connect redis client npm ping
concetto: dbcodice.connetti
livello: base
prova: compila
vedi: redis.node-set-get, redis.py-connetti

Installa il pacchetto con `npm install redis`. Senza il gestore `error`, una connessione persa fa terminare il programma.

```js
import { createClient } from 'redis'

const client = createClient({ url: 'redis://localhost:6379' })
client.on('error', (errore) => console.error('Errore Redis', errore))

await client.connect()
console.log(await client.ping())
await client.close()
```

```uscita
PONG
```

## Salvare e leggere un valore con scadenza {#node-set-get}
sintassi: client.set(chiave, valore, { expiration: { type: 'EX', value: secondi } })
cosa: `set` salva il valore e accetta le opzioni di `SET` in un oggetto; `get` lo rilegge, o restituisce `null` se manca.
cerca: node set get ex scadenza chiave valore cache null stringa expiration
livello: base
prova: compila
vedi: redis.set-scadenza, redis.node-connetti

I nomi dei comandi sono in camelCase: `hSet`, `lPush`, `sAdd`, `zAdd`. La forma breve `{ EX: 60 }` della versione 4 funziona ancora, ma nella 5 è deprecata.

```js
import { createClient } from 'redis'

const client = await createClient().connect()

await client.set('contatto:1:nome', 'Anna', { expiration: { type: 'EX', value: 60 } })
console.log(await client.get('contatto:1:nome'))
console.log(await client.get('contatto:99:nome'))

await client.close()
```

```uscita
Anna
null
```

## Scrivere e leggere un hash da Node.js {#node-hash}
sintassi: client.hSet(chiave, oggetto) · client.hGetAll(chiave)
cosa: `hSet` scrive i campi di un oggetto JavaScript, `hGetAll` restituisce un oggetto con tutti i campi, tutti di tipo testo.
cerca: node hash hset hgetall oggetto contatto campi record
livello: base
prova: compila
vedi: redis.hset, redis.hgetall

I valori numerici tornano come testo: converti con `Number(...)` quando servono.

```js
import { createClient } from 'redis'

const client = await createClient().connect()

await client.hSet('contatto:1', { nome: 'Anna', cognome: 'Bianchi' })
const contatto = await client.hGetAll('contatto:1')
console.log(JSON.stringify(contatto))

await client.close()
```

```uscita
{"nome":"Anna","cognome":"Bianchi"}
```

## Usare una lista da Node.js {#node-lista}
sintassi: client.rPush(chiave, elementi) · client.lRange(chiave, inizio, fine)
cosa: `rPush` accoda uno o più elementi, `lRange` restituisce un array di testi; `lPop` toglie il primo.
cerca: node lista rpush lrange lpop coda array elenco
livello: base
prova: compila
vedi: redis.rpush, redis.lrange

```js
import { createClient } from 'redis'

const client = await createClient().connect()

await client.rPush('coda:email', ['anna', 'marco', 'giulia'])
console.log(await client.lRange('coda:email', 0, -1))
console.log(await client.lPop('coda:email'))

await client.close()
```

```uscita
[ 'anna', 'marco', 'giulia' ]
anna
```

## Eseguire una transazione da Node.js {#node-multi}
sintassi: client.multi().comando().exec()
cosa: `multi` raccoglie i comandi in una transazione; `exec` li esegue insieme e restituisce un array con le risposte.
cerca: node multi exec transazione batch comandi atomico incrBy risposte
concetto: dbcodice.transazione
livello: medio
prova: compila
vedi: redis.multi-exec, redis.node-pipeline

```js
import { createClient } from 'redis'

const client = await createClient().connect()

await client.set('saldo:anna', '100')
const risposte = await client.multi().incrBy('saldo:anna', 25).get('saldo:anna').exec()
console.log(risposte)

await client.close()
```

```uscita
[ 125, '125' ]
```

## Mandare i comandi in pipeline da Node.js {#node-pipeline}
sintassi: client.multi().comando().execAsPipeline()
cosa: Invia i comandi tutti insieme come una pipeline: un solo viaggio di rete, ma senza isolamento della transazione.
cerca: node pipeline execAsPipeline batch velocità comandi round trip
livello: avanzato
prova: compila
vedi: redis.pipeline-cli, redis.node-multi

Aggiungi i comandi con la stessa sintassi di `multi`, ma al posto di `exec` chiama `execAsPipeline`.

```js
import { createClient } from 'redis'

const client = await createClient().connect()

const risposte = await client.multi()
  .set('contatto:1:nome', 'Anna')
  .set('contatto:2:nome', 'Marco')
  .mGet(['contatto:1:nome', 'contatto:2:nome'])
  .execAsPipeline()
console.log(risposte)

await client.close()
```

```uscita
[ 'OK', 'OK', [ 'Anna', 'Marco' ] ]
```

## Pubblicare e ascoltare messaggi da Node.js {#node-pubsub}
sintassi: sottoscrittore.subscribe(canale, (messaggio, canale) => {}) · client.publish(canale, messaggio)
cosa: Una connessione in ascolto non può eseguire altri comandi: crea la seconda con `duplicate()` e usa quella per `subscribe`.
cerca: node pubsub subscribe publish duplicate canale messaggi ascolto callback
livello: medio
prova: compila
vedi: redis.subscribe, redis.publish

La funzione passata a `subscribe` viene chiamata a ogni messaggio ricevuto.

```js
import { createClient } from 'redis'

const client = await createClient().connect()
const sottoscrittore = client.duplicate()
await sottoscrittore.connect()

await sottoscrittore.subscribe('notizie:chiamate', (messaggio, canale) => {
  console.log(canale, messaggio)
})
await client.publish('notizie:chiamate', 'Anna ha chiamato')
await new Promise((ok) => setTimeout(ok, 100))

await sottoscrittore.close()
await client.close()
```

```uscita
notizie:chiamate Anna ha chiamato
```

## Collegarsi a Redis da Python {#py-connetti}
sintassi: redis.Redis(host, port, decode_responses=True)
cosa: Crea il client di redis-py; con `decode_responses=True` i valori tornano come testo (`str`) e non come byte.
cerca: python redis-py connessione client pip decode_responses ping host port
concetto: dbcodice.connetti
livello: base
prova: fermo
vedi: redis.py-set-get, redis.node-connetti

Installa il pacchetto con `pip install redis`. Senza `decode_responses=True` ottieni oggetti `bytes` come `b'Anna'`.

```python
import redis

r = redis.Redis(host='localhost', port=6379, decode_responses=True)
print(r.ping())
```

```uscita
True
```

## Salvare e leggere un valore con Python {#py-set-get}
sintassi: r.set(chiave, valore, ex=secondi) · r.get(chiave)
cosa: `set` accetta le opzioni di `SET` come parametri con nome (`ex`, `px`, `nx`, `xx`); `get` restituisce `None` se la chiave manca.
cerca: python set get ex scadenza none chiave valore redis-py cache
livello: base
prova: fermo
vedi: redis.set-scadenza, redis.py-connetti

```python
import redis

r = redis.Redis(decode_responses=True)

r.set('contatto:1:nome', 'Anna', ex=60)
print(r.get('contatto:1:nome'))
print(r.get('contatto:99:nome'))
```

```uscita
Anna
None
```

## Scrivere e leggere un hash con Python {#py-hash}
sintassi: r.hset(chiave, mapping=dizionario) · r.hgetall(chiave)
cosa: `hset` con `mapping` scrive più campi da un dizionario; `hgetall` restituisce un dizionario con tutti i campi.
cerca: python hash hset hgetall dizionario mapping contatto campi redis-py
livello: base
prova: fermo
vedi: redis.hset, redis.hgetall

```python
import redis

r = redis.Redis(decode_responses=True)

r.hset('contatto:1', mapping={'nome': 'Anna', 'cognome': 'Bianchi'})
contatto = r.hgetall('contatto:1')
print(contatto)
```

```uscita
{'nome': 'Anna', 'cognome': 'Bianchi'}
```
