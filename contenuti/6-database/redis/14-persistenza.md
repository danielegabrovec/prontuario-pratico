---
argomento: persistenza
titolo: Persistenza e memoria
intro: Salvare i dati su disco, limitare la memoria e configurare il server.
---

## Salvare istantanee su disco con RDB {#rdb}
sintassi: save secondi modifiche
cosa: RDB scrive una fotografia dei dati in un file (`dump.rdb`). Ogni coppia `save secondi modifiche` dice: dopo tot secondi, se ci sono almeno tot modifiche.
cerca: rdb snapshot dump.rdb save istantanea salvataggio disco redis.conf persistenza
livello: medio
vedi: redis.bgsave, redis.aof, redis.redis-conf

Il file è compatto e veloce da caricare, ma se il server si ferma perdi le modifiche dall’ultima istantanea. Per disattivare RDB scrivi `save ""`.

```text
save 3600 1 300 100 60 10000
dbfilename dump.rdb
dir /var/lib/redis
```

## Salvare subito con BGSAVE {#bgsave}
sintassi: BGSAVE · SAVE · LASTSAVE
cosa: `BGSAVE` crea l’istantanea in un processo figlio e risponde subito; `SAVE` lo fa bloccando il server; `LASTSAVE` dà l’ora dell’ultimo salvataggio riuscito.
cerca: salvare subito bgsave save lastsave snapshot backup manuale rdb
livello: medio
uscita: varia
vedi: redis.rdb

Usa `BGSAVE` e lascia `SAVE` ai casi in cui il server non serve più nessuno. `LASTSAVE` restituisce un timestamp Unix in secondi.

```redis
BGSAVE
LASTSAVE
```

## Registrare ogni scrittura con AOF {#aof}
sintassi: appendonly yes
cosa: AOF aggiunge a un file ogni comando di scrittura e lo rilegge all’avvio: perdi meno dati di RDB. `appendfsync` decide quando forzare la scrittura su disco.
cerca: aof append only file appendonly appendfsync everysec durabilità log scritture
livello: medio
vedi: redis.rdb, redis.bgrewriteaof

Con `everysec` (il valore consigliato) al massimo perdi l’ultimo secondo; `always` è più sicuro ma lento; `no` lascia decidere al sistema operativo.

```text
appendonly yes
appendfsync everysec
```

## Compattare il file AOF {#bgrewriteaof}
sintassi: BGREWRITEAOF
cosa: Riscrive il file AOF in forma compatta, con il minimo numero di comandi che ricostruiscono i dati attuali; lavora in un processo figlio.
cerca: riscrivere compattare aof bgrewriteaof ridurre dimensione file log
livello: medio
vedi: redis.aof

Redis lo fa da solo quando il file cresce troppo; il comando serve per forzarlo.

```redis
BGREWRITEAOF
```

```uscita
Background append only file rewriting started
```

## Limitare la memoria usata {#maxmemory}
sintassi: CONFIG SET maxmemory quantità
cosa: Fissa il tetto di memoria per i dati: quando lo raggiunge, Redis applica la politica di eliminazione scelta. Senza tetto cresce finché il sistema non ne ha più.
cerca: maxmemory memoria limite ram tetto config set config get megabyte
livello: medio
vedi: redis.eviction, redis.redis-conf

Si scrive con le unità `mb` e `gb`; `CONFIG GET` restituisce sempre il valore in byte. Il valore 0 vuol dire nessun limite.

```redis
CONFIG SET maxmemory 256mb
CONFIG GET maxmemory
```

```uscita
OK
1) "maxmemory"
2) "268435456"
```

## Scegliere cosa eliminare con maxmemory-policy {#eviction}
sintassi: CONFIG SET maxmemory-policy politica
cosa: Decide cosa fare a memoria piena: `noeviction` rifiuta le scritture, `allkeys-lru` toglie le chiavi usate meno di recente, `volatile-ttl` quelle che scadono prima.
cerca: eviction politica lru lfu maxmemory-policy allkeys volatile cache espulsione memoria piena
livello: avanzato
vedi: redis.maxmemory

Per usare Redis come cache di solito si sceglie `allkeys-lru`. Le politiche `volatile-*` guardano solo le chiavi con una scadenza.

```redis
CONFIG SET maxmemory-policy allkeys-lru
CONFIG GET maxmemory-policy
```

```uscita
OK
1) "maxmemory-policy"
2) "allkeys-lru"
```

## Avviare il server con redis.conf {#redis-conf}
sintassi: redis-server percorso/redis.conf [--opzione valore]
cosa: Passa il file di configurazione come primo argomento; le opzioni dopo il file hanno la precedenza su quelle scritte dentro.
cerca: redis.conf configurazione file avvio server opzioni config rewrite impostazioni
livello: medio
prova: fermo
vedi: redis.maxmemory, redis.rdb

I valori cambiati con `CONFIG SET` valgono fino al riavvio; `CONFIG REWRITE` li scrive nel file di configurazione.

```bash
redis-server /etc/redis/redis.conf --port 6380
```
