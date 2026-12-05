---
argomento: transazioni
titolo: Transazioni e pipeline
intro: Più comandi eseguiti insieme, con o senza garanzie di isolamento.
---

## Eseguire più comandi in una transazione {#multi-exec}
sintassi: MULTI · comandi · EXEC
cosa: `MULTI` apre la transazione, i comandi vanno in coda (`QUEUED`), `EXEC` li esegue tutti di seguito, senza che altri client si inseriscano.
cerca: transazione multi exec atomico blocco comandi insieme queued
concetto: sql.transazione
livello: medio
vedi: redis.discard, redis.watch, redis.transazione-errore

Le risposte arrivano tutte insieme dopo `EXEC`, in un elenco.

```redis
MULTI
SET saldo:anna 100
INCRBY saldo:anna 25
EXEC
```

```uscita
OK
QUEUED
QUEUED
1) OK
2) (integer) 125
```

## Annullare una transazione {#discard}
sintassi: DISCARD
cosa: Butta via i comandi messi in coda dopo `MULTI` e chiude la transazione, senza eseguire niente.
cerca: annullare transazione discard rollback abbandonare coda comandi
concetto: sql.rollback
livello: medio
vedi: redis.multi-exec, redis.transazione-errore

È un annullamento prima dell’esecuzione: dopo `EXEC` non si torna indietro.

```redis
SET saldo:anna 100
MULTI
INCRBY saldo:anna 25
DISCARD
GET saldo:anna
```

```uscita
OK
OK
QUEUED
OK
"100"
```

## Controllare se una chiave cambia con WATCH {#watch}
sintassi: WATCH chiave [chiave ...]
cosa: Osserva le chiavi: se un altro client le modifica prima di `EXEC`, la transazione non viene eseguita e `EXEC` risponde `(nil)`. È il blocco ottimistico.
cerca: watch ottimistico optimistic locking cas concorrenza conflitto exec nil
livello: avanzato
vedi: redis.multi-exec, redis.unwatch

Se `EXEC` risponde `(nil)` leggi di nuovo il valore e ripeti la transazione.

```redis
SET saldo:anna 100
WATCH saldo:anna
GET saldo:anna
MULTI
SET saldo:anna 125
EXEC
```

```uscita
OK
OK
"100"
OK
QUEUED
1) OK
```

## Smettere di osservare le chiavi {#unwatch}
sintassi: UNWATCH
cosa: Toglie tutte le chiavi osservate con `WATCH` quando decidi di non fare più la transazione.
cerca: unwatch annullare osservazione chiavi watch rilasciare
livello: avanzato
vedi: redis.watch

`EXEC` e `DISCARD` lo fanno già da soli.

```redis
WATCH saldo:anna
UNWATCH
```

```uscita
OK
OK
```

## Capire gli errori dentro una transazione {#transazione-errore}
sintassi: MULTI · comando che fallisce · EXEC
cosa: Se un comando fallisce mentre `EXEC` lo esegue, gli altri vanno avanti: Redis non annulla le modifiche già fatte.
cerca: errore transazione rollback exec fallisce wrongtype parziale atomicità
livello: avanzato
vedi: redis.multi-exec, redis.discard

Un errore di sintassi nella coda fa invece rifiutare tutta la transazione con `EXECABORT`.

```redis
SET testo ciao
MULTI
INCR testo
SET contatore 1
EXEC
GET contatore
```

```uscita
OK
OK
QUEUED
QUEUED
1) (error) ERR value is not an integer or out of range
2) OK
"1"
```

## Mandare molti comandi in una volta con la pipeline {#pipeline-cli}
sintassi: redis-cli --pipe
cosa: Legge i comandi dallo standard input e li invia senza aspettare ogni risposta: molto più veloce per caricare tanti dati.
cerca: pipeline pipe massivo caricamento bulk import comandi velocità
livello: avanzato
prova: fermo
vedi: redis.cli-comando-singolo

Ogni comando termina con `\r\n`. A differenza di `MULTI`, la pipeline non dà garanzie di isolamento: serve solo a risparmiare viaggi di rete.

```bash
printf 'SET contatto:1:nome Anna\r\nSET contatto:2:nome Marco\r\nGET contatto:1:nome\r\n' | redis-cli --pipe
```

```uscita
All data transferred. Waiting for the last reply...
Last reply received from server.
errors: 0, replies: 3
```
