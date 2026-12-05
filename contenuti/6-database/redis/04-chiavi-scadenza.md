---
argomento: chiavi-scadenza
titolo: Chiavi e scadenze
intro: Cancellare, rinominare, cercare le chiavi e farle scadere.
---

## Far scadere una chiave {#expire}
sintassi: EXPIRE chiave secondi [NX | XX | GT | LT]
cosa: Imposta quanti secondi restano alla chiave; passato il tempo Redis la cancella da solo. Risponde 1 se ha impostato la scadenza, 0 se la chiave non esiste.
cerca: scadenza ttl timeout expire pexpire expireat cancellare automatico secondi
concetto: sql.scadenza
livello: base
vedi: redis.ttl-pttl, redis.persist, redis.set-scadenza

Per i millisecondi usa `PEXPIRE`; per un istante preciso `EXPIREAT`. Le opzioni `NX`, `XX`, `GT` e `LT` (Redis 7) decidono quando sostituire una scadenza già presente.

```redis
SET codice:anna 482913
EXPIRE codice:anna 60
TTL codice:anna
EXPIRE codice:inesistente 60
```

```uscita
OK
(integer) 1
(integer) 60
(integer) 0
```

## Leggere quanto manca alla scadenza {#ttl-pttl}
sintassi: TTL chiave · PTTL chiave
cosa: `TTL` restituisce i secondi rimasti, `PTTL` i millisecondi; `-1` vuol dire nessuna scadenza, `-2` chiave inesistente.
cerca: tempo rimasto ttl pttl scade quando secondi residui controllare scadenza
livello: base
vedi: redis.expire, redis.persist

```redis
SET codice:anna 482913 EX 100
TTL codice:anna
SET nota:1 ciao
TTL nota:1
TTL nota:2
```

```uscita
OK
(integer) 100
OK
(integer) -1
(integer) -2
```

## Togliere la scadenza {#persist}
sintassi: PERSIST chiave
cosa: Rende permanente una chiave che aveva una scadenza; risponde 1 se l’ha tolta, 0 se non ce n’era una.
cerca: rimuovere scadenza permanente non scade persist annullare ttl
livello: medio
vedi: redis.expire, redis.getex

Anche un nuovo `SET` sulla chiave toglie la scadenza, a meno di usare l’opzione `KEEPTTL`.

```redis
SET sessione:anna attiva EX 100
PERSIST sessione:anna
TTL sessione:anna
PERSIST sessione:anna
```

```uscita
OK
(integer) 1
(integer) -1
(integer) 0
```

## Verificare se una chiave esiste {#exists}
sintassi: EXISTS chiave [chiave ...]
cosa: Restituisce quante delle chiavi indicate esistono; con una sola chiave il risultato è 1 oppure 0.
cerca: esiste presente controllare verificare chiave contiene exists
concetto: mappa.contiene-chiave
livello: base
vedi: redis.hexists, redis.sismember

Con più chiavi un nome ripetuto viene contato ogni volta che compare.

```redis
SET contatto:1:nome Anna
EXISTS contatto:1:nome
EXISTS contatto:9:nome
EXISTS contatto:1:nome contatto:2:nome
```

```uscita
OK
(integer) 1
(integer) 0
(integer) 1
```

## Cancellare una o più chiavi {#del-unlink}
sintassi: DEL chiave [chiave ...] · UNLINK chiave [chiave ...]
cosa: Eliminano le chiavi e restituiscono quante ne hanno cancellate; `UNLINK` libera la memoria in secondo piano ed è meglio per i valori grandi.
cerca: cancellare eliminare rimuovere del unlink delete chiave liberare memoria
concetto: mappa.rimuovi
livello: base
vedi: redis.exists, redis.flushdb

Le chiavi che non esistono non danno errore: vengono ignorate nel conteggio.

```redis
MSET temp:1 a temp:2 b temp:3 c
DEL temp:1
UNLINK temp:2 temp:3 temp:4
```

```uscita
OK
(integer) 1
(integer) 2
```

## Rinominare una chiave {#rename}
sintassi: RENAME chiave nuovoNome
cosa: Cambia il nome della chiave tenendo valore e scadenza; se il nuovo nome esiste già lo sovrascrive.
cerca: rinominare cambiare nome chiave renamenx spostare
livello: medio
vedi: redis.del-unlink

Con `RENAMENX` il cambio avviene solo se il nuovo nome è libero. Se la chiave di partenza non esiste, Redis risponde con un errore.

```redis
SET bozza:1 testo
RENAME bozza:1 definitivo:1
GET definitivo:1
RENAME bozza:1 altro
```

```uscita
OK
OK
"testo"
(error) ERR no such key
```

## Dare un nome alle chiavi con i due punti {#convenzioni-nomi}
sintassi: tipo:id:campo
cosa: Per convenzione i nomi usano i due punti come separatore: prima il tipo di dato, poi l’identificatore, poi eventualmente il campo.
cerca: naming convenzione nomi prefisso namespace organizzare chiavi due punti
livello: base
vedi: redis.scan-match, redis.keys

Niente spazi nei nomi e nomi corti: la chiave occupa memoria quanto il valore. I prefissi ti permettono poi di cercare per gruppo con `SCAN … MATCH`.

```redis
SET contatto:1:nome Anna
HSET contatto:1 cognome Bianchi telefono "333 000 0101"
SADD gruppo:famiglia contatto:1
```

```uscita
OK
(integer) 2
(integer) 1
```

## Scorrere le chiavi con SCAN {#scan-match}
sintassi: SCAN cursore [MATCH modello] [COUNT n] [TYPE tipo]
cosa: Elenca le chiavi a piccoli blocchi senza bloccare il server: parti dal cursore 0 e ripeti con il cursore restituito finché torna 0.
cerca: scan cursore match count iterare chiavi pattern produzione keys alternativa
concetto: mappa.scorri
livello: medio
vedi: redis.keys, redis.convenzioni-nomi

`COUNT` è solo un suggerimento sulla grandezza del blocco. Una stessa chiave può comparire più volte e un blocco può essere vuoto anche se il cursore non è 0.

```redis
MSET contatto:1:nome Anna contatto:2:nome Marco gruppo:famiglia x
SCAN 0 MATCH contatto:* COUNT 100
```

```uscita
OK
1) "0"
2) 1) "contatto:2:nome"
   2) "contatto:1:nome"
```
