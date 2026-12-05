---
argomento: script
titolo: Script Lua e funzioni
intro: Eseguire logica dentro Redis, in un solo passaggio e senza interruzioni.
---

## Eseguire uno script Lua {#eval}
sintassi: EVAL script numeroChiavi [chiave ...] [argomento ...]
cosa: Esegue un piccolo programma Lua dentro il server, in un solo passaggio e senza che altri comandi si inseriscano.
cerca: lua script eval eseguire programma server atomico scripting
livello: medio
vedi: redis.eval-keys-argv, redis.script-load-evalsha

Lo script restituisce un valore che Redis converte: un numero Lua diventa un intero, una tabella diventa un elenco, il testo resta testo.

```redis
EVAL "return 1 + 2" 0
EVAL "return {1, 2, 'anna'}" 0
```

```uscita
(integer) 3
1) (integer) 1
2) (integer) 2
3) "anna"
```

## Passare chiavi e argomenti allo script {#eval-keys-argv}
sintassi: EVAL script numeroChiavi chiave... argomento...
cosa: Dentro lo script le chiavi sono nella tabella `KEYS`, gli altri valori in `ARGV`; `redis.call` esegue un comando Redis.
cerca: keys argv redis.call lua parametri chiavi argomenti script incrby
livello: medio
vedi: redis.eval, redis.lock-distribuito

Il numero dopo lo script dice quante delle parole seguenti sono chiavi: elencare le chiavi come tali serve a Redis Cluster per instradare lo script. Gli indici in Lua partono da 1.

```redis
SET saldo:anna 100
EVAL "return redis.call('INCRBY', KEYS[1], ARGV[1])" 1 saldo:anna 25
```

```uscita
OK
(integer) 125
```

## Caricare uno script e richiamarlo con l’hash {#script-load-evalsha}
sintassi: SCRIPT LOAD script · EVALSHA hash numeroChiavi [chiave ...] [argomento ...]
cosa: `SCRIPT LOAD` salva lo script nel server e restituisce il suo hash SHA1; con `EVALSHA` lo richiami senza rimandare il testo.
cerca: script load evalsha sha1 cache script riutilizzare hash
livello: avanzato
vedi: redis.eval

Se il server viene riavviato lo script caricato va perso: in quel caso `EVALSHA` risponde `NOSCRIPT` e va ricaricato.

```redis
SET contatto:1:nome Anna
SCRIPT LOAD "return redis.call('GET', KEYS[1])"
EVALSHA d3c21d0c2b9ca22f82737626a27bcaf5d288f99f 1 contatto:1:nome
```

```uscita
OK
"d3c21d0c2b9ca22f82737626a27bcaf5d288f99f"
"Anna"
```

## Caricare una funzione con FUNCTION LOAD {#function-load}
sintassi: FUNCTION LOAD [REPLACE] codice
cosa: Registra una libreria di funzioni Lua nel server; la prima riga `#!lua name=…` dà il nome alla libreria, che sopravvive al riavvio.
cerca: function load libreria lua register_function redis 7 funzioni server
livello: avanzato
da: Redis 7.0
vedi: redis.fcall, redis.eval

Le funzioni sostituiscono gli script per la logica che vuoi tenere stabile: fanno parte dei dati e finiscono nel salvataggio su disco. Con `REPLACE` sostituisci una libreria con lo stesso nome.

```redis
FUNCTION LOAD "#!lua name=rubrica\nredis.register_function('saluta', function(keys, args) return 'Ciao ' .. args[1] end)"
```

```uscita
"rubrica"
```

## Chiamare una funzione con FCALL {#fcall}
sintassi: FCALL funzione numeroChiavi [chiave ...] [argomento ...]
cosa: Esegue una funzione registrata con `FUNCTION LOAD`; chiavi e argomenti arrivano come tabelle `keys` e `args`.
cerca: fcall chiamare funzione invocare function lua argomenti redis 7
livello: avanzato
da: Redis 7.0
vedi: redis.function-load

`FCALL_RO` è la versione per le funzioni che non scrivono, usabile anche sulle repliche.

```redis
FUNCTION LOAD "#!lua name=rubrica\nredis.register_function('saluta', function(keys, args) return 'Ciao ' .. args[1] end)"
FCALL saluta 0 Anna
```

```uscita
"rubrica"
"Ciao Anna"
```
