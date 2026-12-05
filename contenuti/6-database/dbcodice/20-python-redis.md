---
argomento: python-redis
titolo: Python con Redis (redis-py)
intro: Il client redis-py usato come nei programmi veri: cache con scadenza, contatori, hash, classifiche, scansione e pipeline. Gli esempi girano su fakeredis, che ha la stessa interfaccia ma resta in memoria.
---

## Collegarsi a Redis {#py-redis-connetti}
sintassi: redis.Redis(host, port, decode_responses=True) · redis.Redis.from_url(url)
cosa: `Redis` crea il client; con `decode_responses=True` i valori tornano come testo e non come `bytes`. `from_url` legge l’indirizzo completo da una variabile d’ambiente.
cerca: redis.Redis from_url decode_responses ping connessione host port client collegarsi REDIS_URL
concetto: dbcodice.connetti
livello: base
vedi: redis.py-connetti, dbcodice.node-redis-connetti, dbcodice.py-pg-apri
prova: compila

Il client ha già un pool di connessioni interno: se ne crea uno per programma. Questo esempio è solo compilato, perché serve un server Redis in ascolto.

```python
import os

import redis

r = redis.Redis.from_url(os.environ.get('REDIS_URL', 'redis://localhost:6379'), decode_responses=True)
print(r.ping())
r.close()
```

## Mettere in cache un risultato con scadenza {#py-redis-cache}
sintassi: r.set(chiave, json.dumps(valore), ex=secondi) · json.loads(r.get(chiave))
cosa: Prima chiedi a Redis; se la chiave manca leggi dal database e salvi il risultato con una scadenza. Redis salva solo testo: i dizionari passano da `json.dumps` e `json.loads`.
cerca: cache cache-aside set ex scadenza ttl json dumps loads expire risultato query
concetto: dbcodice.cache
livello: medio
vedi: redis.cache-con-scadenza, dbcodice.node-redis-cache

Senza scadenza la cache non si svuota mai. Se i dati cambiano nel database, cancella la chiave con `r.delete(chiave)`.

```python prepara
import json

import fakeredis

r = fakeredis.FakeRedis(decode_responses=True)
```

```python
def contatto(id):
    chiave = f'contatto:{id}'
    if (salvato := r.get(chiave)) is not None:
        return json.loads(salvato)
    dati = {'id': id, 'nome': 'Anna'}  # qui andrebbe la lettura dal database
    r.set(chiave, json.dumps(dati), ex=60)
    return dati


print(contatto(1), r.ttl('contatto:1') > 0, contatto(1))
```

```uscita
{'id': 1, 'nome': 'Anna'} True {'id': 1, 'nome': 'Anna'}
```

## Contare con un valore atomico {#py-redis-contatore}
sintassi: r.incr(chiave) · r.incrby(chiave, n) · r.decr(chiave)
cosa: `incr` aumenta il numero di uno in modo atomico e restituisce il nuovo valore: più processi insieme non perdono nessun conteggio. Una chiave mancante parte da 0.
cerca: incr incrby decr contatore atomico visite counter incrementare numero race condition
concetto: dbcodice.contatore
livello: base
vedi: redis.contatore-visite, dbcodice.node-redis-contatore

Leggere il numero, sommare in Python e riscriverlo non è atomico: due richieste insieme sovrascrivono il risultato l’una dell’altra.

```python
import fakeredis

r = fakeredis.FakeRedis(decode_responses=True)
print(r.incr('visite:home'))
print(r.incrby('visite:home', 10))
print(r.get('visite:home'))
```

```uscita
1
11
11
```

## Salvare un oggetto in un hash {#py-redis-hash}
sintassi: r.hset(chiave, mapping={…}) · r.hgetall(chiave)
cosa: `hset` con `mapping` scrive i campi di un dizionario sotto una sola chiave, `hgetall` li rilegge. I valori tornano sempre come testo: numeri e booleani vanno convertiti a mano.
cerca: hash hset hgetall hget hincrby dizionario campi record oggetto sessione mapping
concetto: dbcodice.mappa-oggetti
livello: medio
vedi: redis.py-hash, dbcodice.node-redis-hash

Un hash permette di aggiornare un solo campo (`r.hset(chiave, 'citta', 'Roma')`) senza riscrivere l’oggetto intero come farebbe una stringa JSON.

```python
import fakeredis

r = fakeredis.FakeRedis(decode_responses=True)
r.hset('contatto:1', mapping={'nome': 'Anna', 'citta': 'Roma', 'preferito': 1})
dati = r.hgetall('contatto:1')
contatto = {'nome': dati['nome'], 'citta': dati['citta'], 'preferito': dati['preferito'] == '1'}
print(contatto)
```

```uscita
{'nome': 'Anna', 'citta': 'Roma', 'preferito': True}
```

## Fare una classifica con un insieme ordinato {#py-redis-classifica}
sintassi: r.zadd(chiave, {membro: punteggio}) · r.zrevrange(chiave, 0, n - 1, withscores=True)
cosa: Un insieme ordinato tiene i membri ordinati per punteggio. `zadd` aggiunge o aggiorna, `zrevrange` legge dal punteggio più alto; con `withscores=True` restituisce coppie `(membro, punteggio)`.
cerca: sorted set zadd zrange zrevrange withscores classifica leaderboard punteggio top n ranking
concetto: dbcodice.classifica
livello: medio
vedi: redis.classifica, dbcodice.node-redis-classifica

Il punteggio è un numero, il membro un testo. Per aumentare un punteggio esistente usa `r.zincrby(chiave, 5, 'Anna')`.

```python
import fakeredis

r = fakeredis.FakeRedis(decode_responses=True)
r.zadd('minuti', {'Anna': 19, 'Marco': 22, 'Giulia': 25})
print(r.zrevrange('minuti', 0, 1, withscores=True))
```

```uscita
[('Giulia', 25.0), ('Marco', 22.0)]
```

## Scorrere le chiavi senza bloccare Redis {#py-redis-scan}
sintassi: for chiave in r.scan_iter(match='contatto:*', count=100)
cosa: `scan_iter` visita le chiavi un po’ per volta. `keys('*')` invece le legge tutte in un colpo e blocca il server finché non finisce: in produzione non si usa mai.
cerca: scan scan_iter keys match count chiavi elencare pattern cursore iterare
concetto: dbcodice.scansione-chiavi
livello: medio
vedi: redis.scan-match, dbcodice.node-redis-scan

Una scansione può restituire la stessa chiave più volte: se ti serve l’elenco senza doppioni mettilo in un `set`.

```python
import fakeredis

r = fakeredis.FakeRedis(decode_responses=True)
for numero in range(1, 4):
    r.set(f'contatto:{numero}', 'x')
r.set('sessione:abc', 'y')
print(sorted(set(r.scan_iter(match='contatto:*', count=100))))
```

```uscita
['contatto:1', 'contatto:2', 'contatto:3']
```

## Eseguire più comandi insieme con una pipeline {#py-redis-pipeline}
sintassi: pipe = r.pipeline() · pipe.set(…) · pipe.incr(…) · pipe.execute()
cosa: La pipeline manda i comandi in blocco e li esegue in una sola andata e ritorno. Di default sono anche una transazione: arrivano al server uno dopo l’altro, senza che altri comandi si infilino.
cerca: pipeline execute transaction multi exec watch batch comandi insieme atomica round trip
concetto: dbcodice.transazione
livello: medio
vedi: redis.py-set-get, dbcodice.node-redis-contatore

`execute()` restituisce la lista dei risultati, nell’ordine dei comandi. Con `pipeline(transaction=False)` si ottiene il solo invio in blocco.

```python
import fakeredis

r = fakeredis.FakeRedis(decode_responses=True)
pipe = r.pipeline()
pipe.set('contatto:1', 'Anna')
pipe.incr('contatti:totale')
pipe.expire('contatto:1', 3600)
print(pipe.execute())
```

```uscita
[True, 1, True]
```
