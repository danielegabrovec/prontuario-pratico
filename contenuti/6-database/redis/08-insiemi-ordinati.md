---
argomento: insiemi-ordinati
titolo: Insiemi ordinati
intro: Membri unici con un punteggio: Redis li tiene sempre in ordine, perfetti per le classifiche.
---

## Aggiungere membri con un punteggio {#zadd}
sintassi: ZADD chiave [NX | XX] [GT | LT] punteggio membro [punteggio membro ...]
cosa: Aggiunge i membri con il loro punteggio; se il membro esiste già ne aggiorna il punteggio. Restituisce quanti membri sono nuovi.
cerca: aggiungere punteggio score zset sorted set classifica membro zadd
livello: base
vedi: redis.zincrby, redis.zrange, redis.classifica

`NX` non tocca i membri già presenti, `XX` aggiorna solo quelli presenti, `GT` e `LT` aggiornano solo se il nuovo punteggio è maggiore o minore.

```redis
ZADD classifica 120 anna 95 marco 210 giulia
ZADD classifica 130 anna
ZADD classifica NX 500 anna
```

```uscita
(integer) 3
(integer) 0
(integer) 0
```

## Aumentare il punteggio di un membro {#zincrby}
sintassi: ZINCRBY chiave incremento membro
cosa: Somma l’incremento al punteggio del membro (anche negativo) e restituisce il nuovo punteggio; se il membro manca lo crea.
cerca: incrementare punteggio aggiungere punti zincrby score classifica
livello: base
vedi: redis.zadd, redis.classifica

Il punteggio viene restituito come testo, tra virgolette.

```redis
ZADD classifica 120 anna
ZINCRBY classifica 15 anna
ZINCRBY classifica 10 luca
```

```uscita
(integer) 1
"135"
"10"
```

## Leggere i membri per posizione {#zrange}
sintassi: ZRANGE chiave inizio fine [WITHSCORES]
cosa: Restituisce i membri dalla posizione `inizio` alla `fine`, dal punteggio più basso al più alto; `WITHSCORES` aggiunge i punteggi.
cerca: leggere ordinati posizione intervallo zrange withscores classifica elenco
livello: base
vedi: redis.zrange-rev, redis.zrange-byscore

Le posizioni negative contano dal fondo: `0 -1` restituisce tutto.

```redis
ZADD classifica 120 anna 95 marco 210 giulia
ZRANGE classifica 0 -1
ZRANGE classifica 0 1 WITHSCORES
```

```uscita
(integer) 3
1) "marco"
2) "anna"
3) "giulia"
1) "marco"
2) "95"
3) "anna"
4) "120"
```

## Leggere la classifica dal più alto {#zrange-rev}
sintassi: ZRANGE chiave inizio fine REV [WITHSCORES]
cosa: Con `REV` l’ordine si inverte: la posizione 0 è il punteggio più alto, quindi `0 2` dà il podio.
cerca: classifica decrescente top primi migliori podio rev zrevrange punteggio più alto
livello: base
da: Redis 6.2
vedi: redis.zrange, redis.classifica

Prima della 6.2 si usava `ZREVRANGE`, ancora disponibile.

```redis
ZADD classifica 120 anna 95 marco 210 giulia
ZRANGE classifica 0 1 REV WITHSCORES
```

```uscita
(integer) 3
1) "giulia"
2) "210"
3) "anna"
4) "120"
```

## Leggere i membri in un intervallo di punteggio {#zrange-byscore}
sintassi: ZRANGE chiave minimo massimo BYSCORE [WITHSCORES] [LIMIT inizio quanti]
cosa: Restituisce i membri con un punteggio tra minimo e massimo (inclusi); una parentesi davanti al numero esclude quell’estremo.
cerca: intervallo punteggio byscore filtrare range zrangebyscore soglia inf
livello: medio
da: Redis 6.2
vedi: redis.zcount, redis.zrange

`-inf` e `+inf` indicano nessun limite. Il vecchio comando era `ZRANGEBYSCORE`.

```redis
ZADD classifica 120 anna 95 marco 210 giulia
ZRANGE classifica 100 300 BYSCORE WITHSCORES
ZRANGE classifica (120 +inf BYSCORE
```

```uscita
(integer) 3
1) "anna"
2) "120"
3) "giulia"
4) "210"
1) "giulia"
```

## Conoscere la posizione di un membro {#zrank}
sintassi: ZRANK chiave membro · ZREVRANK chiave membro
cosa: `ZRANK` dà la posizione (da 0) nell’ordine crescente, `ZREVRANK` in quello decrescente; `(nil)` se il membro non c’è.
cerca: posizione rank grado piazzamento zrank zrevrank classifica
livello: base
vedi: redis.zscore, redis.zrange-rev

```redis
ZADD classifica 120 anna 95 marco 210 giulia
ZRANK classifica anna
ZREVRANK classifica giulia
ZRANK classifica luca
```

```uscita
(integer) 3
(integer) 1
(integer) 0
(nil)
```

## Leggere il punteggio di un membro {#zscore}
sintassi: ZSCORE chiave membro
cosa: Restituisce il punteggio del membro come testo, oppure `(nil)` se non è nell’insieme.
cerca: punteggio score leggere membro zscore valore classifica
livello: base
vedi: redis.zrank, redis.zincrby

```redis
ZADD classifica 120 anna
ZSCORE classifica anna
ZSCORE classifica luca
```

```uscita
(integer) 1
"120"
(nil)
```

## Togliere un membro {#zrem}
sintassi: ZREM chiave membro [membro ...]
cosa: Toglie i membri indicati e restituisce quanti ne ha tolti davvero.
cerca: rimuovere togliere eliminare membro zrem classifica cancellare
livello: base
vedi: redis.zadd, redis.srem

```redis
ZADD classifica 120 anna 95 marco
ZREM classifica marco luca
ZRANGE classifica 0 -1
```

```uscita
(integer) 2
(integer) 1
1) "anna"
```

## Contare i membri in un intervallo di punteggio {#zcount}
sintassi: ZCOUNT chiave minimo massimo
cosa: Restituisce quanti membri hanno un punteggio tra minimo e massimo (estremi inclusi); `ZCARD` conta tutti i membri.
cerca: contare intervallo punteggio zcount zcard quanti soglia
livello: medio
vedi: redis.zrange-byscore

```redis
ZADD classifica 120 anna 95 marco 210 giulia
ZCOUNT classifica 90 200
ZCOUNT classifica -inf +inf
```

```uscita
(integer) 3
(integer) 2
(integer) 3
```
