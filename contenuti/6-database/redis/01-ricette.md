---
argomento: ricette
titolo: Ricette pronte
intro: Le cose più cercate con Redis: cache, contatori, classifiche, code e lock, ognuna completa.
---

## Mettere un risultato in cache con scadenza {#cache-con-scadenza}
tipo: ricetta
cosa: Salva un valore calcolato per un tempo limitato: finché la chiave esiste lo leggi da Redis, poi sparisce da sola.
cerca: cache ttl expire scadenza temporanea memorizzare risultato caching
livello: base
vedi: redis.set-scadenza, redis.ttl-pttl, redis.expire

Il codice dell’applicazione fa così: se `GET` dà `(nil)`, calcola il valore e lo salva con `SET … EX`.

### 1. Cercare nella cache
cosa: `GET` restituisce `(nil)` se la chiave non esiste o è scaduta.

```redis
GET cache:contatto:1
```

### 2. Salvare con una scadenza
cosa: `EX 60` fa sparire la chiave dopo 60 secondi.

```redis
SET cache:contatto:1 "Anna Bianchi" EX 60
```

### 3. Controllare quanto manca
cosa: `TTL` dice i secondi rimasti.

```redis
TTL cache:contatto:1
```

### Completo

```redis
GET cache:contatto:1
SET cache:contatto:1 "Anna Bianchi" EX 60
GET cache:contatto:1
TTL cache:contatto:1
```

```uscita
(nil)
OK
"Anna Bianchi"
(integer) 60
```

## Contare le visite di una pagina {#contatore-visite}
tipo: ricetta
cosa: Un contatore che aumenta a ogni visita, senza leggere prima il valore e senza rischi con più client insieme.
cerca: contatore visite hit counter incrementare pagina statistiche atomico
livello: base
vedi: redis.incr, redis.incrby-decr

`INCR` è atomico: due client che incrementano nello stesso istante non perdono nessun conteggio.

### 1. Contare una visita
cosa: `INCR` crea la chiave a 0 se manca e poi aggiunge 1.

```redis
INCR visite:home
```

### 2. Contare per giorno
cosa: Metti la data nel nome della chiave per avere un totale per ogni giorno.

```redis
INCR visite:home:2027-06-10
```

### Completo

```redis
INCR visite:home
INCR visite:home
INCRBY visite:home 10
GET visite:home
```

```uscita
(integer) 1
(integer) 2
(integer) 12
"12"
```

## Fare una classifica con un insieme ordinato {#classifica}
tipo: ricetta
cosa: Tiene i punteggi dei giocatori già in ordine: aggiungi, aumenta i punti e leggi i primi senza ordinare niente.
cerca: classifica leaderboard punteggio ranking zset sorted set podio top
livello: base
vedi: redis.zadd, redis.zincrby, redis.zrange-rev, redis.zrank

Il punteggio è un numero, il membro è il nome: Redis mantiene l’ordine a ogni modifica.

### 1. Inserire i punteggi
cosa: `ZADD` accetta più coppie punteggio e membro in un solo comando.

```redis
ZADD classifica:giochi 120 anna 95 marco 210 giulia
```

### 2. Assegnare altri punti
cosa: `ZINCRBY` somma al punteggio attuale e restituisce il nuovo valore.

```redis
ZINCRBY classifica:giochi 50 marco
```

### 3. Leggere il podio
cosa: `REV` parte dal punteggio più alto, `WITHSCORES` aggiunge i punti.

```redis
ZRANGE classifica:giochi 0 2 REV WITHSCORES
```

### Completo

```redis
ZADD classifica:giochi 120 anna 95 marco 210 giulia
ZINCRBY classifica:giochi 50 marco
ZRANGE classifica:giochi 0 2 REV WITHSCORES
ZREVRANK classifica:giochi anna
```

```uscita
(integer) 3
"145"
1) "giulia"
2) "210"
3) "marco"
4) "145"
5) "anna"
6) "120"
(integer) 2
```

## Limitare le richieste per minuto {#limite-richieste}
tipo: ricetta
cosa: Conta le richieste di un utente in una finestra di 60 secondi; se il conteggio supera la soglia, l’applicazione rifiuta.
cerca: rate limit limitatore throttling richieste minuto api abuso finestra
livello: medio
vedi: redis.incr, redis.expire, redis.eval-keys-argv

La finestra dura 60 secondi dalla prima richiesta, poi il conteggio riparte da zero. Se il programma si ferma tra `INCR` e `EXPIRE`, la scadenza arriva con la richiesta successiva; per fare i due passi in uno usa `MULTI` o uno script Lua.

### 1. Contare la richiesta
cosa: `INCR` restituisce il numero di richieste fatte finora nella finestra.

```redis
INCR limite:utente:1
```

### 2. Fissare la durata della finestra
cosa: `EXPIRE … NX` imposta la scadenza solo se la chiave non ne ha già una (Redis 7).

```redis
EXPIRE limite:utente:1 60 NX
```

### 3. Decidere nel codice
cosa: Se il valore di `INCR` supera la soglia (per esempio 100), l’applicazione risponde con un errore 429.

### Completo

```redis
INCR limite:utente:1
EXPIRE limite:utente:1 60 NX
INCR limite:utente:1
EXPIRE limite:utente:1 60 NX
```

```uscita
(integer) 1
(integer) 1
(integer) 2
(integer) 0
```

## Tenere una sessione utente in un hash {#sessione-hash}
tipo: ricetta
cosa: Salva i dati di una sessione in un hash con una scadenza che si rinnova a ogni richiesta.
cerca: sessione session login utente cookie hash scadenza rinnovare token
livello: medio
vedi: redis.hset, redis.hgetall, redis.expire

La chiave porta l’identificatore della sessione; il valore sono i campi, leggibili uno alla volta con `HGET`.

### 1. Creare la sessione
cosa: `HSET` scrive più campi in un colpo solo.

```redis
HSET sessione:a1b2c3 utente 1 ruolo admin
```

### 2. Dare una durata
cosa: Dopo 30 minuti senza rinnovi la sessione sparisce.

```redis
EXPIRE sessione:a1b2c3 1800
```

### 3. Leggerla e rinnovarla
cosa: A ogni richiesta leggi i campi e ripeti `EXPIRE` per riportare il tempo a 30 minuti.

```redis
HGETALL sessione:a1b2c3
```

### Completo

```redis
HSET sessione:a1b2c3 utente 1 ruolo admin
EXPIRE sessione:a1b2c3 1800
HGETALL sessione:a1b2c3
EXPIRE sessione:a1b2c3 1800
```

```uscita
(integer) 2
(integer) 1
1) "utente"
2) "1"
3) "ruolo"
4) "admin"
(integer) 1
```

## Fare una coda di lavori con una lista {#coda-lavori}
tipo: ricetta
cosa: Un programma mette i lavori in una lista e un altro li prende uno alla volta, aspettando se la coda è vuota.
cerca: coda queue job worker producer consumer lista fifo attesa
livello: medio
vedi: redis.lpush, redis.blpop, redis.lmove

Si aggiunge da un lato (`LPUSH`) e si toglie dall’altro (`BRPOP`): il primo lavoro inserito è il primo servito.

### 1. Aggiungere i lavori
cosa: `LPUSH` restituisce la lunghezza della coda dopo l’inserimento.

```redis
LPUSH lavori:email "anna@example.com"
LPUSH lavori:email "marco@example.com"
```

### 2. Prendere il prossimo lavoro
cosa: `BRPOP` aspetta fino a 5 secondi che arrivi un elemento e poi restituisce coda e valore.

```redis
BRPOP lavori:email 5
```

### Completo

```redis
LPUSH lavori:email "anna@example.com"
LPUSH lavori:email "marco@example.com"
LLEN lavori:email
BRPOP lavori:email 5
```

```uscita
(integer) 1
(integer) 2
(integer) 2
1) "lavori:email"
2) "anna@example.com"
```

## Prendere un lock con SET NX PX {#lock-distribuito}
tipo: ricetta
cosa: Un solo client alla volta ottiene il lock; scade da solo se il client si blocca, e si rilascia solo con il proprio token.
cerca: lock mutex blocco distribuito exclusive nx px concorrenza token
livello: avanzato
vedi: redis.set-nx-xx, redis.eval-keys-argv

Il token (un valore casuale diverso per ogni client) evita di cancellare il lock preso da un altro dopo la scadenza del tuo. Per sistemi con più server Redis servono garanzie più forti di questo schema.

### 1. Prendere il lock
cosa: `NX` scrive solo se la chiave non esiste, `PX 10000` la fa scadere dopo 10 secondi.

```redis
SET lock:rubrica 7f3a NX PX 10000
```

### 2. Provare da un secondo client
cosa: Con il lock già preso la risposta è `(nil)`: il secondo client aspetta e riprova.

```redis
SET lock:rubrica 9c1d NX PX 10000
```

### 3. Rilasciare solo se il token è il tuo
cosa: Uno script Lua confronta il token e cancella nello stesso passo, senza interruzioni.

```redis
EVAL "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end" 1 lock:rubrica 7f3a
```

### Completo

```redis
SET lock:rubrica 7f3a NX PX 10000
SET lock:rubrica 9c1d NX PX 10000
EVAL "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end" 1 lock:rubrica 7f3a
```

```uscita
OK
(nil)
(integer) 1
```

## Tenere le ultime N ricerche {#ultime-ricerche}
tipo: ricetta
cosa: Una lista che conserva solo gli ultimi elementi inseriti: aggiungi in testa e tagli il resto.
cerca: cronologia recenti ultimi history ltrim lista limitata tagliare
livello: base
vedi: redis.lpush, redis.ltrim, redis.lrange

La lista non cresce mai oltre N elementi, quindi occupa una quantità fissa di memoria.

### 1. Aggiungere in testa
cosa: Ogni nuova ricerca va in testa alla lista con `LPUSH`.

```redis
LPUSH ricerche:utente:1 giulia
```

### 2. Tagliare la coda
cosa: `LTRIM chiave 0 1` tiene solo gli elementi dalla posizione 0 alla 1.

```redis
LTRIM ricerche:utente:1 0 1
```

### Completo

```redis
LPUSH ricerche:utente:1 anna
LPUSH ricerche:utente:1 marco
LPUSH ricerche:utente:1 giulia
LTRIM ricerche:utente:1 0 1
LRANGE ricerche:utente:1 0 -1
```

```uscita
(integer) 1
(integer) 2
(integer) 3
OK
1) "giulia"
2) "marco"
```

## Contare i visitatori unici di un giorno {#visitatori-unici}
tipo: ricetta
cosa: Un insieme per giorno: aggiungere lo stesso visitatore più volte non lo conta due volte.
cerca: visitatori unici distinti unique set sadd scard giornalieri
livello: base
vedi: redis.sadd, redis.scard, redis.sismember, redis.conteggio-approssimato

Un insieme tiene ogni membro in memoria. Per milioni di visitatori vedi la ricetta con HyperLogLog.

### 1. Registrare le visite
cosa: `SADD` restituisce quanti membri sono davvero nuovi.

```redis
SADD visitatori:2027-06-10 anna marco
SADD visitatori:2027-06-10 anna giulia
```

### 2. Contare e controllare
cosa: `SCARD` conta i membri, `SISMEMBER` verifica un nome.

```redis
SCARD visitatori:2027-06-10
SISMEMBER visitatori:2027-06-10 luca
```

### Completo

```redis
SADD visitatori:2027-06-10 anna marco
SADD visitatori:2027-06-10 anna giulia
SCARD visitatori:2027-06-10
SISMEMBER visitatori:2027-06-10 luca
```

```uscita
(integer) 2
(integer) 1
(integer) 3
(integer) 0
```

## Generare identificatori progressivi {#id-progressivo}
tipo: ricetta
cosa: Un contatore dà il prossimo numero libero; con quel numero costruisci la chiave del nuovo record.
cerca: id progressivo autoincrement sequenza chiave primaria nuovo record contatore
livello: medio
vedi: redis.incr, redis.hset, redis.convenzioni-nomi

Anche con molti client insieme ogni `INCR` restituisce un numero diverso: non servono lock.

### 1. Prendere il prossimo numero
cosa: `INCR` aumenta di uno e restituisce il valore ottenuto.

```redis
INCR contatti:ultimo-id
```

### 2. Salvare il record con quel numero
cosa: Il numero entra nel nome della chiave: `contatto:9`.

```redis
HSET contatto:9 nome Valentina cognome Neri
```

### Completo

```redis
SET contatti:ultimo-id 8
INCR contatti:ultimo-id
HSET contatto:9 nome Valentina cognome Neri
HGET contatto:9 nome
```

```uscita
OK
(integer) 9
(integer) 2
"Valentina"
```

## Cercare i contatti per città con gli insiemi {#indice-per-citta}
tipo: ricetta
cosa: Un insieme per ogni città e per ogni gruppo: con l’intersezione trovi chi sta in due posti insieme.
cerca: indice secondario filtro ricerca città gruppo sinter sdiff tag
livello: medio
vedi: redis.sadd, redis.sinter, redis.sdiff

Redis non ha indici su campi dentro un hash: li costruisci tu con insiemi che contengono le chiavi dei record. Gli insiemi non garantiscono l’ordine dei membri.

### 1. Riempire gli indici
cosa: Ogni insieme elenca le chiavi dei contatti che appartengono a quella città o a quel gruppo.

```redis
SADD citta:roma contatto:1 contatto:8
SADD gruppo:famiglia contatto:1 contatto:6
```

### 2. Incrociare i filtri
cosa: `SINTER` dà chi è in entrambi, `SDIFF` chi è nel primo ma non nel secondo.

```redis
SINTER citta:roma gruppo:famiglia
SDIFF citta:roma gruppo:famiglia
```

### Completo

```redis
SADD citta:roma contatto:1 contatto:8
SADD gruppo:famiglia contatto:1 contatto:6
SINTER citta:roma gruppo:famiglia
SDIFF citta:roma gruppo:famiglia
```

```uscita
(integer) 2
(integer) 2
1) "contatto:1"
1) "contatto:8"
```

## Segnare chi è online con un battito {#presenza-online}
tipo: ricetta
cosa: Ogni client rinnova ogni pochi secondi una chiave con scadenza breve: se la chiave esiste, l’utente è online.
cerca: presenza online heartbeat offline stato utente connesso exists
livello: medio
vedi: redis.set-scadenza, redis.exists

Se l’utente smette di inviare il battito, la chiave scade e risulta offline senza che nessuno la cancelli.

### 1. Inviare il battito
cosa: `SET … EX 30` crea o rinnova la chiave con 30 secondi di vita.

```redis
SET presenza:contatto:1 1 EX 30
```

### 2. Controllare chi è online
cosa: `EXISTS` restituisce 1 se la chiave c’è ancora, 0 se è scaduta o non è mai esistita.

```redis
EXISTS presenza:contatto:1
```

### Completo

```redis
SET presenza:contatto:1 1 EX 30
EXISTS presenza:contatto:1
TTL presenza:contatto:1
EXISTS presenza:contatto:2
```

```uscita
OK
(integer) 1
(integer) 30
(integer) 0
```

## Contare in modo approssimato con HyperLogLog {#conteggio-approssimato}
tipo: ricetta
cosa: Stima quanti elementi diversi hai visto usando pochi kilobyte, con un errore intorno all’1%.
cerca: hyperloglog pfadd pfcount cardinalità unici stima approssimato milioni
livello: avanzato
vedi: redis.visitatori-unici, redis.scard

Con pochi elementi il risultato è quasi sempre esatto; a milioni di elementi la memoria resta costante, circa 12 KB.

### 1. Aggiungere gli elementi
cosa: `PFADD` restituisce 1 se la stima interna è cambiata, 0 altrimenti.

```redis
PFADD pagina:visitatori anna marco giulia anna
```

### 2. Leggere la stima
cosa: `PFCOUNT` restituisce quanti elementi diversi sono stati aggiunti, in modo approssimato.

```redis
PFCOUNT pagina:visitatori
```

### Completo

```redis
PFADD pagina:visitatori anna marco giulia anna
PFADD pagina:visitatori marco luca
PFCOUNT pagina:visitatori
```

```uscita
(integer) 1
(integer) 1
(integer) 4
```

## Segnare i giorni di attività con i bit {#giorni-attivi-bit}
tipo: ricetta
cosa: Una stringa usata come fila di bit: un bit per giorno, 1 se l’utente è stato attivo; contare i giorni è immediato.
cerca: bitmap setbit getbit bitcount bit giorni attività presenze flag
livello: avanzato
vedi: redis.set

Il bit numero 0 è il primo: per il giorno 3 del mese usi la posizione 3 o 2, a tua scelta, purché sempre uguale. Una bitmap per un anno intero occupa meno di 50 byte.

### 1. Segnare un giorno
cosa: `SETBIT chiave posizione valore` restituisce il valore precedente del bit.

```redis
SETBIT attivo:anna:2027-06 3 1
```

### 2. Leggere e contare
cosa: `GETBIT` legge un bit, `BITCOUNT` conta quanti bit valgono 1.

```redis
GETBIT attivo:anna:2027-06 3
BITCOUNT attivo:anna:2027-06
```

### Completo

```redis
SETBIT attivo:anna:2027-06 2 1
SETBIT attivo:anna:2027-06 3 1
SETBIT attivo:anna:2027-06 9 1
GETBIT attivo:anna:2027-06 3
BITCOUNT attivo:anna:2027-06
```

```uscita
(integer) 0
(integer) 0
(integer) 0
(integer) 1
(integer) 3
```
