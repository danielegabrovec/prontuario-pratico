---
argomento: hash
titolo: Hash
intro: Un oggetto con più campi dentro una sola chiave, come una riga della rubrica.
---

## Scrivere i campi di un hash {#hset}
sintassi: HSET chiave campo valore [campo valore ...]
cosa: Crea l’hash se manca e scrive uno o più campi; restituisce quanti campi sono nuovi, non quelli modificati.
cerca: hash oggetto record campi scrivere hmset mappa dizionario
concetto: mappa.scrivi
livello: base
vedi: redis.hget, redis.hgetall

`HMSET` fa la stessa cosa ma è deprecato: usa `HSET`.

```redis
HSET contatto:1 nome Anna cognome Bianchi citta Roma
HSET contatto:1 citta Milano
```

```uscita
(integer) 3
(integer) 0
```

## Leggere un campo di un hash {#hget}
sintassi: HGET chiave campo
cosa: Restituisce il valore di un campo, oppure `(nil)` se il campo o la chiave non esistono.
cerca: leggere campo hash valore ottenere proprietà
concetto: mappa.leggi
livello: base
vedi: redis.hset, redis.hmget

```redis
HSET contatto:1 nome Anna cognome Bianchi
HGET contatto:1 nome
HGET contatto:1 telefono
```

```uscita
(integer) 2
"Anna"
(nil)
```

## Leggere tutto l’hash {#hgetall}
sintassi: HGETALL chiave
cosa: Restituisce tutti i campi e i valori come elenco alternato: campo, valore, campo, valore.
cerca: leggere tutto hash oggetto intero campi valori dump
concetto: mappa.scorri
livello: base
vedi: redis.hget, redis.hkeys

Su hash con migliaia di campi è lento: usa `HSCAN` per scorrerli a blocchi.

```redis
HSET contatto:1 nome Anna cognome Bianchi
HGETALL contatto:1
```

```uscita
(integer) 2
1) "nome"
2) "Anna"
3) "cognome"
4) "Bianchi"
```

## Leggere più campi insieme {#hmget}
sintassi: HMGET chiave campo [campo ...]
cosa: Restituisce solo i campi richiesti, nello stesso ordine; quelli mancanti danno `(nil)`.
cerca: leggere più campi selezionare alcuni campi proiezione hmget colonne
livello: base
vedi: redis.hget, redis.hgetall

```redis
HSET contatto:1 nome Anna cognome Bianchi citta Roma
HMGET contatto:1 nome citta telefono
```

```uscita
(integer) 3
1) "Anna"
2) "Roma"
3) (nil)
```

## Aumentare un campo numerico {#hincrby}
sintassi: HINCRBY chiave campo n
cosa: Somma un intero al campo e restituisce il nuovo valore; se il campo manca parte da 0. Per i decimali c’è `HINCRBYFLOAT`.
cerca: incrementare campo contatore hash somma hincrby statistiche
concetto: mappa.conta
livello: medio
vedi: redis.incr

```redis
HSET contatto:1 chiamate 3
HINCRBY contatto:1 chiamate 1
HINCRBY contatto:1 minuti 12
```

```uscita
(integer) 1
(integer) 4
(integer) 12
```

## Cancellare un campo {#hdel}
sintassi: HDEL chiave campo [campo ...]
cosa: Toglie uno o più campi dall’hash e restituisce quanti ne ha cancellati davvero.
cerca: cancellare rimuovere eliminare campo hash togliere hdel
concetto: mappa.rimuovi
livello: base
vedi: redis.hexists, redis.del-unlink

Quando l’ultimo campo viene tolto, l’hash sparisce.

```redis
HSET contatto:1 nome Anna telefono "333 000 0101"
HDEL contatto:1 telefono
HDEL contatto:1 telefono
HGETALL contatto:1
```

```uscita
(integer) 2
(integer) 1
(integer) 0
1) "nome"
2) "Anna"
```

## Verificare se un campo esiste {#hexists}
sintassi: HEXISTS chiave campo
cosa: Restituisce 1 se il campo c’è nell’hash, 0 se manca.
cerca: esiste campo hash verificare presente controllare hexists
concetto: mappa.contiene-chiave
livello: base
vedi: redis.exists, redis.hdel

```redis
HSET contatto:1 nome Anna
HEXISTS contatto:1 nome
HEXISTS contatto:1 email
```

```uscita
(integer) 1
(integer) 1
(integer) 0
```

## Elencare i nomi dei campi {#hkeys}
sintassi: HKEYS chiave
cosa: Restituisce solo i nomi dei campi dell’hash, senza i valori; `HLEN` ne dà il numero.
cerca: elencare nomi campi chiavi hash keys hlen quanti campi
concetto: mappa.chiavi
livello: base
vedi: redis.hvals, redis.hgetall

```redis
HSET contatto:1 nome Anna cognome Bianchi
HKEYS contatto:1
HLEN contatto:1
```

```uscita
(integer) 2
1) "nome"
2) "cognome"
(integer) 2
```

## Elencare i valori dei campi {#hvals}
sintassi: HVALS chiave
cosa: Restituisce solo i valori dell’hash, senza i nomi dei campi, nello stesso ordine di `HKEYS`.
cerca: elencare valori hash vals contenuti campi
concetto: mappa.valori
livello: base
vedi: redis.hkeys, redis.hgetall

```redis
HSET contatto:1 nome Anna cognome Bianchi
HVALS contatto:1
```

```uscita
(integer) 2
1) "Anna"
2) "Bianchi"
```

## Far scadere un campo di un hash {#hexpire}
sintassi: HEXPIRE chiave secondi FIELDS quanti campo [campo ...]
cosa: Imposta una scadenza su singoli campi, non su tutta la chiave. Per ogni campo risponde 1 se impostata, -2 se il campo non esiste.
cerca: scadenza campo hash hexpire httl ttl per campo temporaneo hpersist
livello: avanzato
da: Redis 7.4
vedi: redis.expire, redis.hset

`HTTL` legge i secondi rimasti: `-1` vuol dire nessuna scadenza, `-2` campo inesistente.

```redis
HSET contatto:1 nome Anna codice 482913
HEXPIRE contatto:1 60 FIELDS 1 codice
HTTL contatto:1 FIELDS 1 codice
HEXPIRE contatto:1 60 FIELDS 1 email
```

```uscita
(integer) 2
1) (integer) 1
1) (integer) 60
1) (integer) -2
```
