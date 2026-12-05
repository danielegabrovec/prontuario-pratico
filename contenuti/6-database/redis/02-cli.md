---
argomento: cli
titolo: Il programma redis-cli
intro: Collegarsi al server, scegliere il database e controllare cosa contiene.
---

## Collegarsi con redis-cli {#cli-avvia}
sintassi: redis-cli -h indirizzo -p porta
cosa: Apre una sessione interattiva sul server; senza opzioni usa `127.0.0.1` e la porta 6379.
cerca: connettere terminale shell client host port localhost console
concetto: sql.connetti
livello: base
prova: fermo
vedi: redis.ping, redis.cli-comando-singolo

Il prompt mostra indirizzo e porta; se scegli un database diverso da 0 compare anche il suo numero, per esempio `127.0.0.1:6379[1]>`.

```bash
redis-cli -h redis.example.com -p 6380
```

```uscita
redis.example.com:6380>
```

## Collegarsi con una password {#cli-password}
sintassi: redis-cli -a password
cosa: Passa la password all’avvio con `-a`, oppure collegati e usa il comando `AUTH password`.
cerca: auth autenticazione password acl utente requirepass login sicurezza
livello: base
prova: fermo
vedi: redis.cli-avvia

Con `-a` la password resta nella cronologia della shell e Redis stampa un avviso: preferisci `AUTH` dentro redis-cli o la variabile d’ambiente `REDISCLI_AUTH`.

```bash
redis-cli -a segreta PING
```

```uscita
PONG
```

## Eseguire un solo comando dalla shell {#cli-comando-singolo}
sintassi: redis-cli -n numero comando argomenti
cosa: Passa il comando dopo le opzioni: esegue, stampa il risultato ed esce; `-n` sceglie il database.
cerca: script una riga non interattivo shell -n database one-liner automazione
livello: base
prova: fermo
vedi: redis.cli-avvia, redis.select

Le virgolette della shell servono per i valori con spazi: `redis-cli SET nota "ciao a tutti"`. Se l’uscita va in un file o in una pipe, redis-cli stampa il valore senza virgolette.

```bash
redis-cli -n 1 GET contatto:1:nome
```

```uscita
"Anna"
```

## Controllare che il server risponda {#ping}
sintassi: PING [messaggio]
cosa: Risponde `PONG`, oppure ripete il messaggio che gli dai: serve per sapere se il server è vivo.
cerca: test connessione health check vivo risposta pong eco
livello: base
vedi: redis.cli-avvia

```redis
PING
PING ciao
```

```uscita
PONG
"ciao"
```

## Scegliere il database con SELECT {#select}
sintassi: SELECT numero
cosa: Passa a un altro database numerato; i database predefiniti sono 16, da 0 a 15, e le chiavi non si vedono tra l’uno e l’altro.
cerca: database numero indice db0 db1 cambiare separare ambienti
concetto: sql.usa-database
livello: base
vedi: redis.cli-comando-singolo, redis.dbsize

In Redis Cluster esiste solo il database 0. Per separare i dati di applicazioni diverse è più sicuro usare un prefisso nei nomi delle chiavi.

```redis
SET contatto:1:nome Anna
SELECT 1
GET contatto:1:nome
SELECT 0
GET contatto:1:nome
```

```uscita
OK
OK
(nil)
OK
"Anna"
```

## Elencare le chiavi con KEYS {#keys}
sintassi: KEYS modello
cosa: Restituisce tutte le chiavi che corrispondono al modello (`*`, `?`, `[a-c]`); su database grandi blocca il server.
cerca: elencare chiavi pattern glob wildcard trovare tutte lente blocca
concetto: mappa.chiavi
livello: base
vedi: redis.scan-match, redis.dbsize

Usa `KEYS` solo in sviluppo: in produzione scorri le chiavi con `SCAN`. L’ordine del risultato non è garantito.

```redis
SET contatto:1:nome Anna
SET contatto:2:nome Marco
KEYS contatto:*
```

```uscita
OK
OK
1) "contatto:2:nome"
2) "contatto:1:nome"
```

## Conoscere il tipo di una chiave {#type}
sintassi: TYPE chiave
cosa: Dice che struttura contiene la chiave: `string`, `list`, `set`, `zset`, `hash`, `stream`, oppure `none` se non esiste.
cerca: tipo struttura dati string list hash zset verificare ispezionare wrongtype
livello: base
vedi: redis.keys

Se un comando non è adatto al tipo della chiave, Redis risponde `WRONGTYPE`: con `TYPE` capisci subito perché.

```redis
SET contatto:1:nome Anna
RPUSH coda:email anna
TYPE contatto:1:nome
TYPE coda:email
TYPE contatto:9
```

```uscita
OK
(integer) 1
string
list
none
```

## Contare le chiavi del database {#dbsize}
sintassi: DBSIZE
cosa: Restituisce quante chiavi contiene il database selezionato; è un comando immediato anche con milioni di chiavi.
cerca: contare numero chiavi totale quante dimensione database count
livello: base
vedi: redis.select, redis.flushdb

```redis
MSET a 1 b 2 c 3
DBSIZE
```

```uscita
OK
(integer) 3
```

## Svuotare il database con FLUSHDB {#flushdb}
sintassi: FLUSHDB [ASYNC | SYNC]
cosa: Cancella tutte le chiavi del database selezionato, senza chiedere conferma; `FLUSHALL` lo fa per tutti i database.
cerca: svuotare cancellare tutto reset pulire azzerare flushall pericoloso
livello: base
vedi: redis.dbsize, redis.del-unlink

Attenzione: non c’è modo di tornare indietro, a meno di un backup. Con `ASYNC` la memoria viene liberata in secondo piano e il comando risponde subito.

```redis
MSET a 1 b 2 c 3
FLUSHDB
DBSIZE
```

```uscita
OK
OK
(integer) 0
```

## Guardare i comandi in arrivo con MONITOR {#monitor}
sintassi: MONITOR
cosa: Mostra in tempo reale ogni comando ricevuto dal server, con ora, database e client: utile per il debug.
cerca: debug log comandi tempo reale tracciare traffico spiare ascoltare
livello: medio
uscita: varia
vedi: redis.cli-avvia

Rallenta molto il server: non lasciarlo acceso in produzione. Ogni riga ha la forma `ora [database indirizzo] "COMANDO" "argomento"`.

```redis
MONITOR
```
