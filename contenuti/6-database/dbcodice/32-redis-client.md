---
argomento: redis-client
titolo: Redis da C#, Java e Go (StackExchange.Redis, Jedis, go-redis)
intro: I client ufficiali di Redis, il database chiave-valore in memoria usato per cache, sessioni e code. Qui non c’è un server di prova: gli esempi sono compilati con i tipi veri dei client e puntano a localhost:6379.
---

## Scrivere e leggere una chiave con scadenza in C# {#cs-redis-stringhe}
sintassi: await db.StringSetAsync(chiave, valore, scadenza) · await db.StringGetAsync(chiave) · await db.StringIncrementAsync(chiave)
cosa: Con StackExchange.Redis `ConnectionMultiplexer` si crea una volta sola e `GetDatabase()` dà l’oggetto per i comandi. Una chiave con scadenza sparisce da sola: ideale per sessioni e cache.
cerca: StackExchange.Redis ConnectionMultiplexer GetDatabase StringSet StringGet StringIncrement KeyTimeToLive scadenza cache sessione
concetto: dbcodice.chiave-valore
livello: base
vedi: dbcodice.cs-redis-strutture, dbcodice.go-redis-stringhe
prova: compila

`ConnectionMultiplexer` è pensato per essere condiviso da tutto il programma: non crearne uno per richiesta. Una chiave che non esiste dà un `RedisValue` vuoto (`HasValue` falso).

```csharp
#:package StackExchange.Redis@3.5.0

using StackExchange.Redis;

var redis = await ConnectionMultiplexer.ConnectAsync("localhost:6379");
var db = redis.GetDatabase();
await db.StringSetAsync("sessione:42", "anna", TimeSpan.FromMinutes(30));
string? utente = await db.StringGetAsync("sessione:42");
long visite = await db.StringIncrementAsync("visite");
TimeSpan? scade = await db.KeyTimeToLiveAsync("sessione:42");
Console.WriteLine($"{utente}, visite {visite}, scade tra {scade?.TotalMinutes:F0} minuti");
```

## Usare hash, liste, insiemi e classifiche in C# {#cs-redis-strutture}
sintassi: HashSetAsync · HashGetAllAsync · ListRightPushAsync · ListLeftPopAsync · SetAddAsync · SortedSetAddAsync
cosa: Redis ha strutture oltre alle stringhe: l’hash è un piccolo oggetto, la lista una coda, l’insieme raccoglie valori unici e il sorted set li ordina per punteggio (classifiche).
cerca: Hash List Set SortedSet HashSetAsync ListRightPush ListLeftPop SortedSetAdd classifica coda struttura dati
concetto: dbcodice.strutture-redis
livello: medio
vedi: dbcodice.cs-redis-stringhe, dbcodice.go-redis-strutture
prova: compila

Per una coda di lavoro `ListRightPush` aggiunge in fondo e `ListLeftPop` toglie dalla testa: il primo che entra è il primo a uscire.

```csharp
#:package StackExchange.Redis@3.5.0

using StackExchange.Redis;

var db = (await ConnectionMultiplexer.ConnectAsync("localhost:6379")).GetDatabase();
await db.HashSetAsync("contatto:1", [new HashEntry("nome", "Anna"), new HashEntry("citta", "Roma")]);
await db.ListRightPushAsync("coda", ["lavoro1", "lavoro2"]);
await db.SortedSetAddAsync("classifica", "anna", 120);
await db.SetAddAsync("gruppi:anna", ["famiglia", "amici"]);
var campi = await db.HashGetAllAsync("contatto:1");
RedisValue prossimo = await db.ListLeftPopAsync("coda");
var primi = await db.SortedSetRangeByRankAsync("classifica", 0, 2, Order.Descending);
Console.WriteLine($"{campi.Length} campi, prossimo {prossimo}, primi {primi.Length}");
```

## Scrivere e leggere una chiave con scadenza in Java {#java-redis-stringhe}
sintassi: jedis.setex(chiave, secondi, valore) · jedis.get(chiave) · jedis.incr(chiave) · jedis.ttl(chiave)
cosa: Con Jedis ogni comando è un metodo con lo stesso nome (`set`, `get`, `incr`, `expire`). `setex` scrive con una scadenza in secondi: la chiave sparisce da sola, ideale per sessioni e cache.
cerca: Jedis set setex get incr ttl expire scadenza cache sessione redis.clients.jedis JedisPool
concetto: dbcodice.chiave-valore
livello: base
vedi: dbcodice.java-redis-strutture, dbcodice.cs-redis-stringhe
prova: compila

Un `Jedis` solo non è sicuro tra thread: per più richieste insieme prendi le connessioni da un `JedisPool`. `get` restituisce `null` per una chiave inesistente.

```java
import redis.clients.jedis.Jedis;

try (Jedis redis = new Jedis("localhost", 6379)) {
    redis.setex("sessione:42", 1800, "anna");
    long visite = redis.incr("visite");
    System.out.println(redis.get("sessione:42") + ", visite " + visite + ", scade tra " + redis.ttl("sessione:42") / 60 + " minuti");
}
```

## Usare hash, liste, insiemi e classifiche in Java {#java-redis-strutture}
sintassi: jedis.hset · jedis.hgetAll · jedis.rpush · jedis.lpop · jedis.sadd · jedis.zadd · jedis.zrevrange
cosa: Redis ha strutture oltre alle stringhe: l’hash è un piccolo oggetto, la lista una coda, l’insieme raccoglie valori unici e il sorted set li ordina per punteggio (classifiche).
cerca: hset hgetAll rpush lpop sadd zadd zrevrange Hash SortedSet classifica coda
concetto: dbcodice.strutture-redis
livello: medio
vedi: dbcodice.java-redis-stringhe, dbcodice.cs-redis-strutture
prova: compila

`hset` accetta anche una `Map<String, String>` per scrivere più campi insieme.

```java
import redis.clients.jedis.Jedis;

try (Jedis redis = new Jedis("localhost", 6379)) {
    redis.hset("contatto:1", "nome", "Anna");
    redis.rpush("coda", "lavoro1", "lavoro2");
    redis.zadd("classifica", 120, "anna");
    redis.sadd("gruppi:anna", "famiglia", "amici");
    System.out.println(redis.hgetAll("contatto:1"));
    System.out.println(redis.lpop("coda"));
    System.out.println(redis.zrevrange("classifica", 0, 2));
}
```

## Scrivere e leggere una chiave con scadenza in Go {#go-redis-stringhe}
sintassi: client.Set(ctx, chiave, valore, scadenza) · client.Get(ctx, chiave).Result() · client.Incr(ctx, chiave)
cosa: Con go-redis ogni comando restituisce un oggetto: `.Result()` dà valore ed errore, `.Val()` solo il valore. Una chiave assente restituisce l’errore speciale `redis.Nil`, che non è un guasto.
cerca: go-redis NewClient Set Get Incr redis.Nil scadenza Expire cache sessione Result
concetto: dbcodice.chiave-valore
livello: base
vedi: dbcodice.go-redis-strutture, dbcodice.cs-redis-stringhe
prova: compila

Distingui sempre `redis.Nil` (la chiave non c’è) dagli altri errori (rete, server): il primo si gestisce con un valore predefinito, gli altri vanno segnalati.

```go
import (
	"context"
	"fmt"
	"time"

	"github.com/redis/go-redis/v9"
)

ctx := context.Background()
client := redis.NewClient(&redis.Options{Addr: "localhost:6379"})
client.Set(ctx, "sessione:42", "anna", 30*time.Minute)
utente, err := client.Get(ctx, "sessione:42").Result()
visite := client.Incr(ctx, "visite").Val()
_, assente := client.Get(ctx, "inesistente").Result()
fmt.Println(utente, err, visite, assente == redis.Nil)
```

## Usare hash, liste, insiemi e classifiche in Go {#go-redis-strutture}
sintassi: client.HSet · client.HGetAll · client.RPush · client.LPop · client.SAdd · client.ZAdd · client.ZRevRange
cosa: Redis ha strutture oltre alle stringhe: l’hash è un piccolo oggetto, la lista una coda, l’insieme raccoglie valori unici e il sorted set li ordina per punteggio (classifiche).
cerca: HSet HGetAll RPush LPop SAdd ZAdd ZRevRange Hash SortedSet classifica coda
concetto: dbcodice.strutture-redis
livello: medio
vedi: dbcodice.go-redis-stringhe, dbcodice.cs-redis-strutture
prova: compila

`HGetAll` restituisce una `map[string]string`; con `HGetAll(…).Scan(&struct)` e i tag `redis:"campo"` riempie una `struct`.

```go
import (
	"context"
	"fmt"

	"github.com/redis/go-redis/v9"
)

ctx := context.Background()
client := redis.NewClient(&redis.Options{Addr: "localhost:6379"})
client.HSet(ctx, "contatto:1", "nome", "Anna", "citta", "Roma")
client.RPush(ctx, "coda", "lavoro1", "lavoro2")
client.ZAdd(ctx, "classifica", redis.Z{Score: 120, Member: "anna"})
fmt.Println(client.HGetAll(ctx, "contatto:1").Val())
fmt.Println(client.LPop(ctx, "coda").Val())
fmt.Println(client.ZRevRange(ctx, "classifica", 0, 2).Val())
```
