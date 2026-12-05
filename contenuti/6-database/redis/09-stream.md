---
argomento: stream
titolo: Stream
intro: Un registro di eventi in sola aggiunta, con lettura da più consumatori.
---

## Aggiungere un evento a uno stream {#xadd}
sintassi: XADD chiave * campo valore [campo valore ...]
cosa: Aggiunge un evento fatto di coppie campo e valore; con `*` Redis genera l’identificatore, nella forma millisecondi-sequenza.
cerca: stream evento log aggiungere xadd append messaggio registro
livello: medio
uscita: varia
vedi: redis.xrange, redis.xlen

Lo stream si crea alla prima `XADD`. La risposta è l’identificatore, per esempio `"1700000000000-0"`, sempre crescente.

```redis
XADD chiamate * contatto 1 minuti 12
XADD chiamate * contatto 2 minuti 4
```

## Contare gli eventi di uno stream {#xlen}
sintassi: XLEN chiave
cosa: Restituisce quanti eventi contiene lo stream.
cerca: contare eventi lunghezza stream xlen quanti messaggi
livello: medio
vedi: redis.xadd, redis.xrange

Con un identificatore scritto a mano (qui `1700000000000-0`) l’esempio dà sempre lo stesso risultato; deve essere maggiore dell’ultimo.

```redis
XADD chiamate 1700000000000-0 contatto 1 minuti 12
XADD chiamate 1700000000001-0 contatto 2 minuti 4
XLEN chiamate
```

```uscita
"1700000000000-0"
"1700000000001-0"
(integer) 2
```

## Leggere gli eventi in un intervallo {#xrange}
sintassi: XRANGE chiave inizio fine [COUNT n]
cosa: Restituisce gli eventi tra due identificatori; `-` è il più vecchio possibile e `+` il più recente.
cerca: leggere intervallo eventi xrange storico stream xrevrange
livello: medio
vedi: redis.xadd, redis.xread

`XREVRANGE` legge dal più recente al più vecchio.

```redis
XADD chiamate 1700000000000-0 contatto 1 minuti 12
XADD chiamate 1700000000001-0 contatto 2 minuti 4
XRANGE chiamate - +
```

```uscita
"1700000000000-0"
"1700000000001-0"
1) 1) "1700000000000-0"
   2) 1) "contatto"
      2) "1"
      3) "minuti"
      4) "12"
2) 1) "1700000000001-0"
   2) 1) "contatto"
      2) "2"
      3) "minuti"
      4) "4"
```

## Leggere i nuovi eventi con XREAD {#xread}
sintassi: XREAD [COUNT n] [BLOCK millisecondi] STREAMS chiave id
cosa: Legge gli eventi con identificatore maggiore di `id`; con `0` parte dall’inizio, con `$` aspetta solo quelli nuovi se aggiungi `BLOCK`.
cerca: leggere nuovi eventi xread block attesa stream tail follow
livello: medio
vedi: redis.xrange, redis.xreadgroup

Con `BLOCK 0` il comando aspetta senza limite finché arriva un evento. Il risultato elenca per ogni stream gli eventi trovati.

```redis
XADD chiamate 1700000000000-0 contatto 1 minuti 12
XREAD COUNT 10 STREAMS chiamate 0
```

```uscita
"1700000000000-0"
1) 1) "chiamate"
   2) 1) 1) "1700000000000-0"
         2) 1) "contatto"
            2) "1"
            3) "minuti"
            4) "12"
```

## Creare un gruppo di consumatori {#xgroup-create}
sintassi: XGROUP CREATE chiave gruppo id [MKSTREAM]
cosa: Crea un gruppo che si divide gli eventi dello stream: ogni evento va a un solo consumatore del gruppo. `0` parte dall’inizio, `$` dai nuovi.
cerca: gruppo consumatori consumer group xgroup create mkstream worker coda
livello: avanzato
vedi: redis.xreadgroup, redis.xack

Con `MKSTREAM` lo stream viene creato se non esiste. Creare due volte lo stesso gruppo dà l’errore `BUSYGROUP`.

```redis
XADD chiamate 1700000000000-0 contatto 1 minuti 12
XGROUP CREATE chiamate lettori 0
XGROUP CREATE chiamate lettori 0
```

```uscita
"1700000000000-0"
OK
(error) BUSYGROUP Consumer Group name already exists
```

## Leggere come membro di un gruppo {#xreadgroup}
sintassi: XREADGROUP GROUP gruppo consumatore [COUNT n] STREAMS chiave >
cosa: Consegna al consumatore gli eventi non ancora distribuiti del gruppo; il segno `>` significa «solo i nuovi».
cerca: leggere gruppo consumatore xreadgroup coda worker distribuire eventi pending
livello: avanzato
vedi: redis.xgroup-create, redis.xack

Gli eventi letti restano nella lista «in attesa» del consumatore finché non li confermi con `XACK`.

```redis
XADD chiamate 1700000000000-0 contatto 1 minuti 12
XGROUP CREATE chiamate lettori 0
XREADGROUP GROUP lettori consumatore1 COUNT 1 STREAMS chiamate >
```

```uscita
"1700000000000-0"
OK
1) 1) "chiamate"
   2) 1) 1) "1700000000000-0"
         2) 1) "contatto"
            2) "1"
            3) "minuti"
            4) "12"
```

## Confermare un evento elaborato {#xack}
sintassi: XACK chiave gruppo id [id ...]
cosa: Dice a Redis che l’evento è stato elaborato: esce dalla lista di quelli in attesa. Restituisce quanti ne ha confermati.
cerca: conferma ack acknowledge elaborato pending xack gruppo evento
livello: avanzato
vedi: redis.xreadgroup

Gli eventi non confermati si possono rivedere con `XPENDING` e riassegnare con `XAUTOCLAIM`.

```redis
XADD chiamate 1700000000000-0 contatto 1 minuti 12
XGROUP CREATE chiamate lettori 0
XREADGROUP GROUP lettori consumatore1 COUNT 1 STREAMS chiamate >
XACK chiamate lettori 1700000000000-0
```

```uscita
"1700000000000-0"
OK
1) 1) "chiamate"
   2) 1) 1) "1700000000000-0"
         2) 1) "contatto"
            2) "1"
            3) "minuti"
            4) "12"
(integer) 1
```
