---
argomento: pubsub
titolo: Pubblicare e sottoscrivere
intro: Messaggi inviati a un canale e ricevuti da chi è in ascolto in quel momento.
---

## Pubblicare un messaggio su un canale {#publish}
sintassi: PUBLISH canale messaggio
cosa: Invia il messaggio a tutti i client in ascolto sul canale e restituisce quanti lo hanno ricevuto.
cerca: pubblicare inviare messaggio canale publish notifica broadcast evento
livello: base
vedi: redis.subscribe, redis.psubscribe

I messaggi non vengono salvati: chi non è in ascolto in quel momento li perde. Per non perderli usa gli stream.

```redis
PUBLISH notizie:chiamate "Anna ha chiamato"
```

```uscita
(integer) 0
```

## Ascoltare un canale {#subscribe}
sintassi: SUBSCRIBE canale [canale ...]
cosa: Mette la connessione in ascolto: da quel momento riceve ogni messaggio pubblicato sul canale, finché non esci.
cerca: sottoscrivere ascoltare canale subscribe ricevere messaggi notifiche
livello: base
vedi: redis.publish, redis.psubscribe

Una connessione in ascolto non può eseguire altri comandi: apri un secondo terminale per pubblicare.

```redis
SUBSCRIBE notizie:chiamate
```

```uscita
1) "subscribe"
2) "notizie:chiamate"
3) (integer) 1
1) "message"
2) "notizie:chiamate"
3) "Anna ha chiamato"
```

## Ascoltare più canali con un modello {#psubscribe}
sintassi: PSUBSCRIBE modello [modello ...]
cosa: Si iscrive a tutti i canali il cui nome corrisponde al modello (`*`, `?`, `[ab]`), anche a quelli che nasceranno dopo.
cerca: pattern modello canali psubscribe wildcard glob sottoscrivere molti
livello: medio
vedi: redis.subscribe, redis.publish

I messaggi arrivano come `pmessage`, con modello, canale e testo.

```redis
PSUBSCRIBE notizie:*
```

```uscita
1) "psubscribe"
2) "notizie:*"
3) (integer) 1
1) "pmessage"
2) "notizie:*"
3) "notizie:chiamate"
4) "Anna ha chiamato"
```

## Vedere chi è in ascolto {#pubsub-numsub}
sintassi: PUBSUB CHANNELS [modello] · PUBSUB NUMSUB [canale ...]
cosa: `CHANNELS` elenca i canali con almeno un ascoltatore, `NUMSUB` dice quanti ascoltatori ha ogni canale.
cerca: ascoltatori canali attivi numsub channels sottoscrittori controllare pubsub
livello: medio
vedi: redis.subscribe, redis.publish

Lancia questi comandi da un’altra connessione, mentre un `SUBSCRIBE` è aperto.

```redis
PUBSUB CHANNELS notizie:*
PUBSUB NUMSUB notizie:chiamate
```

```uscita
1) "notizie:chiamate"
1) "notizie:chiamate"
2) (integer) 1
```
