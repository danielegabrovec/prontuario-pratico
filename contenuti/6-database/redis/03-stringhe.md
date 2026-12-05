---
argomento: stringhe
titolo: Stringhe e contatori
intro: SET, GET e i comandi per testi e numeri salvati in una sola chiave.
---

## Salvare un valore con SET {#set}
sintassi: SET chiave valore
cosa: Salva un testo o un numero in una chiave; se la chiave esiste già la sovrascrive, qualunque tipo avesse.
cerca: scrivere salvare memorizzare impostare string chiave valore sovrascrivere
concetto: mappa.scrivi
livello: base
vedi: redis.get, redis.set-nx-xx

Il valore è una sequenza di byte: può essere un testo, un numero o un JSON, fino a 512 MB.

```redis
SET contatto:1:nome Anna
SET contatto:1:telefono "333 000 0101"
```

```uscita
OK
OK
```

## Leggere un valore con GET {#get}
sintassi: GET chiave
cosa: Restituisce il valore della chiave, oppure `(nil)` se la chiave non esiste.
cerca: leggere ottenere recuperare string chiave nil mancante valore
concetto: mappa.leggi
livello: base
vedi: redis.set, redis.mset-mget

`GET` funziona solo sulle stringhe: su una lista o un hash risponde `WRONGTYPE`.

```redis
SET contatto:1:nome Anna
GET contatto:1:nome
GET contatto:99:nome
```

```uscita
OK
"Anna"
(nil)
```

## Salvare con una scadenza {#set-scadenza}
sintassi: SET chiave valore EX secondi | PX millisecondi
cosa: `EX` fa scadere la chiave dopo tot secondi, `PX` dopo tot millisecondi; è il modo più comune di fare una cache.
cerca: scadenza ttl expire cache temporaneo ex px otp codice secondi millisecondi
livello: base
vedi: redis.expire, redis.ttl-pttl, redis.cache-con-scadenza

Esistono anche `EXAT` e `PXAT`, che prendono un istante Unix al posto di una durata.

```redis
SET codice:anna 482913 EX 60
TTL codice:anna
SET lampo:1 si PX 1500
```

```uscita
OK
(integer) 60
OK
```

## Scrivere solo se la chiave non esiste {#set-nx-xx}
sintassi: SET chiave valore NX | XX
cosa: `NX` scrive solo se la chiave non c’è, `XX` solo se c’è già; se la condizione non vale risponde `(nil)`.
cerca: nx xx condizione esiste non esiste lock creare solo aggiornare solo
livello: medio
vedi: redis.lock-distribuito, redis.set

`SET … NX` è il mattone dei lock: due client provano insieme, uno solo ottiene `OK`.

```redis
SET contatto:1:nome Anna NX
SET contatto:1:nome Anna NX
SET contatto:9:nome Marta XX
SET contatto:1:nome Annalisa XX
```

```uscita
OK
(nil)
(nil)
OK
```

## Salvare e leggere più chiavi insieme {#mset-mget}
sintassi: MSET chiave valore [chiave valore ...] · MGET chiave [chiave ...]
cosa: `MSET` scrive più chiavi in un solo passaggio, `MGET` ne legge più d’una; le chiavi mancanti danno `(nil)`.
cerca: multiplo batch più chiavi insieme mset mget lotto round trip
livello: base
vedi: redis.set, redis.get

Un solo comando al posto di tanti riduce i viaggi di rete.

```redis
MSET contatto:1:nome Anna contatto:2:nome Marco contatto:3:nome Giulia
MGET contatto:1:nome contatto:3:nome contatto:9:nome
```

```uscita
OK
1) "Anna"
2) "Giulia"
3) (nil)
```

## Incrementare un numero {#incr}
sintassi: INCR chiave
cosa: Aumenta di 1 il numero salvato e restituisce il nuovo valore; se la chiave manca parte da 0.
cerca: incrementare contatore counter aumentare atomico visite numero
concetto: operatore.incrementa
livello: base
vedi: redis.incrby-decr, redis.contatore-visite

Il valore deve essere un intero a 64 bit, altrimenti risponde `ERR value is not an integer or out of range`. L’operazione è atomica anche con tanti client.

```redis
SET visite 10
INCR visite
INCR contatore:nuovo
GET visite
```

```uscita
OK
(integer) 11
(integer) 1
"11"
```

## Sommare e sottrarre numeri {#incrby-decr}
sintassi: INCRBY chiave n · DECR chiave · DECRBY chiave n · INCRBYFLOAT chiave n
cosa: Aggiungono o tolgono un numero qualsiasi; `INCRBYFLOAT` lavora con i decimali e restituisce un testo.
cerca: incrby decr decrby incrbyfloat sommare sottrarre decrementare decimali scorte
livello: base
vedi: redis.incr

Non esiste un `DECRBYFLOAT`: per sottrarre un decimale usa `INCRBYFLOAT` con un numero negativo.

```redis
SET scorte 100
INCRBY scorte 25
DECR scorte
DECRBY scorte 20
INCRBYFLOAT prezzo 0.5
```

```uscita
OK
(integer) 125
(integer) 124
(integer) 104
"0.5"
```

## Aggiungere testo in fondo {#append}
sintassi: APPEND chiave testo
cosa: Aggiunge il testo alla fine del valore (lo crea se manca) e restituisce la nuova lunghezza in byte.
cerca: concatenare accodare aggiungere testo fine stringa unire
concetto: testo.concatena
livello: base
vedi: redis.strlen

```redis
SET nota "Chiamare "
APPEND nota Anna
GET nota
```

```uscita
OK
(integer) 13
"Chiamare Anna"
```

## Leggere e cancellare insieme {#getdel}
sintassi: GETDEL chiave
cosa: Restituisce il valore e cancella la chiave in un solo passaggio: ideale per codici da usare una volta sola.
cerca: leggi e cancella consumare una volta otp token monouso pop getdel
livello: medio
da: Redis 6.2
vedi: redis.get, redis.del-unlink

Se la chiave non esiste restituisce `(nil)`.

```redis
SET otp:anna 482913
GETDEL otp:anna
GET otp:anna
```

```uscita
OK
"482913"
(nil)
```

## Leggere e cambiare la scadenza {#getex}
sintassi: GETEX chiave [EX secondi | PX millisecondi | PERSIST]
cosa: Restituisce il valore e nello stesso passaggio imposta una nuova scadenza o la toglie con `PERSIST`.
cerca: rinnovare scadenza leggere sliding session getex persist ttl
livello: medio
da: Redis 6.2
vedi: redis.expire, redis.persist

Utile per sessioni a scadenza mobile: ogni lettura prolunga la vita della chiave.

```redis
SET sessione:anna attiva
GETEX sessione:anna EX 120
TTL sessione:anna
GETEX sessione:anna PERSIST
```

```uscita
OK
"attiva"
(integer) 120
"attiva"
```

## Contare i byte di un valore {#strlen}
sintassi: STRLEN chiave
cosa: Restituisce la lunghezza in byte del valore, oppure 0 se la chiave non esiste.
cerca: lunghezza dimensione byte caratteri misurare stringa
concetto: testo.lunghezza
livello: base
vedi: redis.append

Conta byte, non caratteri: una lettera accentata come «è» occupa 2 byte.

```redis
SET contatto:1:nome Anna
STRLEN contatto:1:nome
STRLEN contatto:9:nome
```

```uscita
OK
(integer) 4
(integer) 0
```
