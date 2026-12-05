---
argomento: insiemi
titolo: Insiemi
intro: Raccolte di valori unici senza ordine, con unione, intersezione e differenza.
---

## Aggiungere a un insieme {#sadd}
sintassi: SADD chiave membro [membro ...]
cosa: Aggiunge uno o più membri e restituisce quanti erano davvero nuovi; i doppioni vengono ignorati.
cerca: aggiungere insieme set membro unico doppioni sadd tag
concetto: insieme.aggiungi
livello: base
vedi: redis.srem, redis.smembers

```redis
SADD gruppo:amici giulia sara elena
SADD gruppo:amici sara luca
```

```uscita
(integer) 3
(integer) 1
```

## Togliere da un insieme {#srem}
sintassi: SREM chiave membro [membro ...]
cosa: Toglie i membri indicati e restituisce quanti ne ha tolti davvero.
cerca: rimuovere togliere eliminare membro insieme srem cancellare
concetto: insieme.rimuovi
livello: base
vedi: redis.sadd

```redis
SADD gruppo:amici giulia sara elena
SREM gruppo:amici sara
SREM gruppo:amici paolo
```

```uscita
(integer) 3
(integer) 1
(integer) 0
```

## Elencare i membri di un insieme {#smembers}
sintassi: SMEMBERS chiave
cosa: Restituisce tutti i membri dell’insieme, in un ordine non garantito.
cerca: elencare membri tutti insieme leggere smembers contenuto sscan
livello: base
vedi: redis.scard, redis.sismember

Su insiemi molto grandi blocca il server: scorrili con `SSCAN`.

```redis
SADD gruppo:amici giulia sara elena
SMEMBERS gruppo:amici
```

```uscita
(integer) 3
1) "giulia"
2) "sara"
3) "elena"
```

## Verificare l’appartenenza a un insieme {#sismember}
sintassi: SISMEMBER chiave membro
cosa: Restituisce 1 se il membro è nell’insieme, 0 se non c’è; non cerca scorrendo, è sempre veloce.
cerca: appartiene contiene membro insieme verifica sismember smismember presente
concetto: insieme.contiene
livello: base
vedi: redis.sadd, redis.exists

`SMISMEMBER` (Redis 6.2) controlla più membri in una volta.

```redis
SADD gruppo:amici giulia sara elena
SISMEMBER gruppo:amici sara
SISMEMBER gruppo:amici marco
```

```uscita
(integer) 3
(integer) 1
(integer) 0
```

## Contare i membri di un insieme {#scard}
sintassi: SCARD chiave
cosa: Restituisce quanti membri contiene l’insieme, oppure 0 se la chiave non esiste.
cerca: contare quanti membri cardinalità dimensione insieme scard
concetto: insieme.conta
livello: base
vedi: redis.smembers, redis.visitatori-unici

```redis
SADD gruppo:amici giulia sara elena
SCARD gruppo:amici
SCARD gruppo:vuoto
```

```uscita
(integer) 3
(integer) 3
(integer) 0
```

## Trovare i membri in comune {#sinter}
sintassi: SINTER chiave [chiave ...]
cosa: Restituisce i membri presenti in tutti gli insiemi indicati; `SINTERSTORE` salva il risultato in una nuova chiave.
cerca: intersezione comuni insiemi sinter incrocio sinterstore
concetto: insieme.intersezione
livello: medio
vedi: redis.sunion, redis.sdiff, redis.indice-per-citta

L’ordine dei membri restituiti non è garantito.

```redis
SADD gruppo:famiglia anna paolo
SADD preferiti anna giulia paolo
SINTER gruppo:famiglia preferiti
```

```uscita
(integer) 2
(integer) 3
1) "anna"
2) "paolo"
```

## Unire più insiemi {#sunion}
sintassi: SUNION chiave [chiave ...]
cosa: Restituisce i membri presenti in almeno uno degli insiemi, senza ripetizioni; `SUNIONSTORE` salva il risultato.
cerca: unione unire insiemi sunion combinare sunionstore
concetto: insieme.unione
livello: medio
vedi: redis.sinter, redis.sdiff

Paolo compare una volta sola anche se è in entrambi gli insiemi.

```redis
SADD gruppo:famiglia anna paolo
SADD gruppo:lavoro marco luca paolo
SUNION gruppo:famiglia gruppo:lavoro
```

```uscita
(integer) 2
(integer) 3
1) "anna"
2) "paolo"
3) "marco"
4) "luca"
```

## Trovare i membri presenti solo nel primo insieme {#sdiff}
sintassi: SDIFF chiave [chiave ...]
cosa: Restituisce i membri del primo insieme che non compaiono negli altri. L’ordine delle chiavi conta.
cerca: differenza sottrarre esclusi sdiff insiemi solo nel primo sdiffstore
concetto: insieme.differenza
livello: medio
vedi: redis.sinter, redis.sunion

```redis
SADD gruppo:famiglia anna paolo
SADD preferiti anna giulia paolo
SDIFF preferiti gruppo:famiglia
```

```uscita
(integer) 2
(integer) 3
1) "giulia"
```

## Prendere un membro a caso {#srandmember}
sintassi: SRANDMEMBER chiave [quanti]
cosa: Restituisce uno o più membri scelti a caso senza toglierli; con `SPOP` li toglie anche.
cerca: casuale random estrazione sorteggio membro srandmember spop
livello: medio
uscita: varia
vedi: redis.smembers

Con un numero positivo i membri sono tutti diversi; con un numero negativo possono ripetersi.

```redis
SADD gruppo:amici giulia sara elena
SRANDMEMBER gruppo:amici
SRANDMEMBER gruppo:amici 2
```
