---
argomento: node-redis
titolo: Node con Redis (client redis)
intro: Il client ufficiale redis per Node usato come lo si usa nei programmi: cache con scadenza, contatori, hash, classifiche, lock, scansione delle chiavi e gestione degli errori. Compilati con i tipi.
---

## Collegarsi a Redis {#node-redis-connetti}
sintassi: createClient({ url }) · client.on('error', …) · await client.connect()
cosa: `createClient` prepara il client, `connect` apre la connessione. Il gestore dell’evento `error` è obbligatorio: senza, un errore di rete fa terminare il programma.
cerca: createClient connect redis url REDIS_URL on error client collegarsi node-redis close
concetto: dbcodice.connetti
livello: base
vedi: redis.node-connetti, dbcodice.node-pg-apri, dbcodice.py-redis-connetti
prova: compila

Il client usa una sola connessione e manda i comandi in sequenza, anche con `Promise.all`: non serve un pool. L’indirizzo ha la forma `redis://utente:password@host:6379`.

```ts
import { createClient } from 'redis'

const redis = createClient({ url: process.env.REDIS_URL ?? 'redis://localhost:6379' })
redis.on('error', (errore) => console.error('Redis:', errore.message))
await redis.connect()
console.log(await redis.ping())
await redis.close()
```

## Mettere in cache un risultato con scadenza {#node-redis-cache}
sintassi: await redis.set(chiave, JSON.stringify(valore), { EX: secondi })
cosa: Prima chiedi a Redis; se la chiave manca leggi dal database e salvi il risultato con una scadenza. Redis salva solo testo: gli oggetti passano da `JSON.stringify` e `JSON.parse`.
cerca: cache cache-aside set EX scadenza ttl json stringify parse expire risultato query
concetto: dbcodice.cache
livello: medio
vedi: redis.cache-con-scadenza, dbcodice.node-redis-scadenza
prova: compila

Senza scadenza la cache non si svuota mai. Quando i dati cambiano nel database, cancella la chiave con `redis.del(chiave)`.

```ts
import { createClient } from 'redis'

const redis = createClient({ url: process.env.REDIS_URL })
await redis.connect()

async function contatto(id: number, leggi: (id: number) => Promise<object>) {
  const chiave = `contatto:${id}`
  const salvato = await redis.get(chiave)
  if (salvato) return JSON.parse(salvato)
  const dati = await leggi(id)
  await redis.set(chiave, JSON.stringify(dati), { EX: 60 })
  return dati
}
console.log(await contatto(1, async (id) => ({ id, nome: 'Anna' })))
await redis.close()
```

## Contare con un valore atomico {#node-redis-contatore}
sintassi: await redis.incr(chiave) · incrBy(chiave, n) · decr(chiave)
cosa: `incr` aumenta il numero di uno in modo atomico e restituisce il nuovo valore: più processi insieme non perdono nessun conteggio. Una chiave mancante parte da 0.
cerca: incr incrBy decr contatore atomico visite counter incrementare numero race condition
concetto: dbcodice.contatore
livello: base
vedi: redis.contatore-visite, redis.incr
prova: compila

Leggere il numero, sommare in JavaScript e riscriverlo non è atomico: due richieste insieme sovrascrivono il risultato l’una dell’altra.

```ts
import { createClient } from 'redis'

const redis = createClient({ url: process.env.REDIS_URL })
await redis.connect()
const visite = await redis.incr('visite:home')
const altre = await redis.incrBy('visite:home', 10)
console.log(visite, altre)
await redis.close()
```

## Salvare un oggetto in un hash {#node-redis-hash}
sintassi: await redis.hSet(chiave, { campo: valore }) · await redis.hGetAll(chiave)
cosa: `hSet` scrive i campi di un oggetto sotto una sola chiave, `hGetAll` li rilegge. I valori tornano sempre come testo: numeri e booleani vanno convertiti a mano.
cerca: hash hSet hGetAll hGet hIncrBy oggetto campi record mappa sessione oggetto redis
concetto: dbcodice.mappa-oggetti
livello: medio
vedi: redis.node-hash, dbcodice.node-sqlite-oggetti
prova: compila

Un hash è comodo per aggiornare un solo campo (`hSet(chiave, 'citta', 'Roma')`) senza riscrivere l’oggetto intero come farebbe una stringa JSON.

```ts
import { createClient } from 'redis'

const redis = createClient({ url: process.env.REDIS_URL })
await redis.connect()
await redis.hSet('contatto:1', { nome: 'Anna', citta: 'Roma', preferito: '1' })
const dati = await redis.hGetAll('contatto:1')
const contatto = { nome: dati.nome, citta: dati.citta, preferito: dati.preferito === '1' }
console.log(contatto)
await redis.close()
```

## Fare una classifica con un insieme ordinato {#node-redis-classifica}
sintassi: await redis.zAdd(chiave, { score, value }) · zRangeWithScores(chiave, 0, 2, { REV: true })
cosa: Un insieme ordinato tiene i membri ordinati per punteggio. `zAdd` aggiunge o aggiorna, `zRangeWithScores` con `REV` legge dal punteggio più alto.
cerca: sorted set zAdd zRange zRangeWithScores REV classifica leaderboard punteggio top n ranking
concetto: dbcodice.classifica
livello: medio
vedi: redis.classifica, redis.zadd
prova: compila

Il punteggio è un numero, il membro un testo. Per aumentare un punteggio esistente usa `zIncrBy(chiave, 5, 'Anna')`.

```ts
import { createClient } from 'redis'

const redis = createClient({ url: process.env.REDIS_URL })
await redis.connect()
await redis.zAdd('minuti', [{ score: 19, value: 'Anna' }, { score: 22, value: 'Marco' }, { score: 25, value: 'Giulia' }])
const primi = await redis.zRangeWithScores('minuti', 0, 1, { REV: true })
console.log(primi.map((r) => `${r.value} ${r.score}`))
await redis.close()
```

## Scorrere le chiavi senza bloccare Redis {#node-redis-scan}
sintassi: for await (const chiavi of redis.scanIterator({ MATCH: 'schema:*', COUNT: 100 }))
cosa: `scanIterator` visita le chiavi un po’ per volta. `KEYS` invece le legge tutte in un colpo e blocca il server finché non finisce: in produzione non si usa mai.
cerca: scan scanIterator KEYS MATCH COUNT chiavi elencare pattern cursore iterare
concetto: dbcodice.scansione-chiavi
livello: medio
vedi: redis.scan-match, redis.keys
prova: compila

Una scansione può restituire la stessa chiave più volte: se ti serve l’elenco senza doppioni mettilo in un `Set`.

```ts
import { createClient } from 'redis'

const redis = createClient({ url: process.env.REDIS_URL })
await redis.connect()
const trovate = new Set<string>()
for await (const chiavi of redis.scanIterator({ MATCH: 'contatto:*', COUNT: 100 })) {
  for (const chiave of chiavi) trovate.add(chiave)
}
console.log([...trovate].sort())
await redis.close()
```

## Prendere un blocco con SET NX {#node-redis-lock}
sintassi: await redis.set(chiave, token, { NX: true, PX: millisecondi })
cosa: `NX` scrive solo se la chiave non esiste e `PX` la fa scadere: chi ottiene `OK` ha il blocco. La scadenza evita che resti occupato per sempre se il processo muore.
cerca: lock distribuito set NX PX mutex blocco esclusivo scadenza singleton lavoro
livello: avanzato
vedi: redis.lock-distribuito, redis.set-nx-xx
prova: compila

Rilascia il blocco solo se il valore è ancora il tuo token (con uno script Lua): un `del` cieco potrebbe togliere il blocco a un altro, se il tuo è già scaduto.

```ts
import { randomUUID } from 'node:crypto'
import { createClient } from 'redis'

const redis = createClient({ url: process.env.REDIS_URL })
await redis.connect()
const token = randomUUID()
const preso = await redis.set('blocco:importazione', token, { NX: true, PX: 30_000 })
console.log(preso === 'OK' ? 'blocco preso' : 'già occupato')
await redis.close()
```

## Impostare e controllare la scadenza {#node-redis-scadenza}
sintassi: await redis.expire(chiave, secondi) · await redis.ttl(chiave) · await redis.persist(chiave)
cosa: `expire` fa sparire la chiave dopo i secondi indicati, `ttl` dice quanti ne restano (`-1` senza scadenza, `-2` chiave inesistente), `persist` toglie la scadenza.
cerca: expire ttl pttl persist scadenza tempo di vita chiave sessione expireAt secondi
concetto: dbcodice.chiave-valore
livello: base
vedi: redis.expire, redis.ttl-pttl
prova: compila

Una nuova scrittura con `set` senza opzioni cancella la scadenza precedente: ripassala o usa `{ KEEPTTL: true }`.

```ts
import { createClient } from 'redis'

const redis = createClient({ url: process.env.REDIS_URL })
await redis.connect()
await redis.set('sessione:abc', 'anna')
await redis.expire('sessione:abc', 1800)
console.log(await redis.ttl('sessione:abc'), await redis.ttl('sessione:assente'))
await redis.close()
```

## Gestire la perdita della connessione {#node-redis-errore}
sintassi: createClient({ socket: { reconnectStrategy: (tentativi) => … } }) · redis.on('error', …)
cosa: Se la connessione cade, il client riprova da solo secondo `reconnectStrategy`, che restituisce i millisecondi da aspettare (o un `Error` per smettere). I comandi in attesa restano in coda.
cerca: reconnectStrategy riconnessione errore connessione persa ECONNREFUSED socket timeout retry backoff
concetto: dbcodice.errore
livello: avanzato
vedi: dbcodice.node-redis-connetti, dbcodice.node-pg-errore
prova: compila

Una pausa che cresce a ogni tentativo (backoff) evita di martellare un server già in difficoltà; il tetto di 3 secondi qui sotto è un esempio.

```ts
import { createClient } from 'redis'

const redis = createClient({
  url: process.env.REDIS_URL,
  socket: { reconnectStrategy: (tentativi) => (tentativi > 10 ? new Error('Redis non risponde') : Math.min(tentativi * 200, 3000)) },
})
redis.on('error', (errore) => console.error('Redis:', errore.message))
await redis.connect()
console.log('collegato:', redis.isReady)
await redis.close()
```

## Incapsulare Redis in una classe {#node-redis-repository}
sintassi: class CacheContatti { constructor(private redis: RedisClientType) {} }
cosa: Una classe sola conosce le chiavi (`contatto:ID`) e il formato JSON: il resto del programma chiama `leggi` e `salva` senza sapere che sotto c’è Redis.
cerca: repository classe cache incapsulare chiavi prefisso namespace servizio wrapper
concetto: dbcodice.repository
livello: medio
vedi: dbcodice.node-sqlite-repository, dbcodice.node-redis-cache
prova: compila

Un prefisso nelle chiavi (`contatto:`) evita collisioni con altri dati e permette di cercarle con `SCAN` e `MATCH`.

```ts
import { createClient, type RedisClientType } from 'redis'

class CacheContatti {
  constructor(private redis: RedisClientType) {}
  async leggi(id: number) { return JSON.parse((await this.redis.get(`contatto:${id}`)) ?? 'null') }
  async salva(id: number, dati: object) { await this.redis.set(`contatto:${id}`, JSON.stringify(dati), { EX: 60 }) }
}
const redis: RedisClientType = createClient({ url: process.env.REDIS_URL })
await redis.connect()
const cache = new CacheContatti(redis)
await cache.salva(1, { nome: 'Anna' })
console.log(await cache.leggi(1), await cache.leggi(2))
await redis.close()
```
