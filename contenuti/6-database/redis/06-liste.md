---
argomento: liste
titolo: Liste
intro: Elenchi ordinati di testi, utili per code, pile e cronologie.
---

## Aggiungere in testa a una lista {#lpush}
sintassi: LPUSH chiave elemento [elemento ...]
cosa: Inserisce uno o più elementi all’inizio della lista e restituisce la nuova lunghezza; crea la lista se manca.
cerca: aggiungere inizio testa lista push head prepend elenco
concetto: lista.aggiungi-inizio
livello: base
vedi: redis.rpush, redis.lrange

Con più elementi vengono inseriti uno dopo l’altro: l’ultimo indicato finisce in testa.

```redis
LPUSH chiamate:recenti anna
LPUSH chiamate:recenti marco giulia
LRANGE chiamate:recenti 0 -1
```

```uscita
(integer) 1
(integer) 3
1) "giulia"
2) "marco"
3) "anna"
```

## Aggiungere in fondo a una lista {#rpush}
sintassi: RPUSH chiave elemento [elemento ...]
cosa: Inserisce uno o più elementi alla fine della lista e restituisce la nuova lunghezza.
cerca: aggiungere fondo coda lista push tail append accodare
concetto: lista.aggiungi-fondo
livello: base
vedi: redis.lpush, redis.lpop-rpop

```redis
RPUSH coda:email anna marco
RPUSH coda:email giulia
LRANGE coda:email 0 -1
```

```uscita
(integer) 2
(integer) 3
1) "anna"
2) "marco"
3) "giulia"
```

## Togliere un elemento da un’estremità {#lpop-rpop}
sintassi: LPOP chiave [quanti] · RPOP chiave [quanti]
cosa: `LPOP` toglie e restituisce il primo elemento, `RPOP` l’ultimo; con un numero ne toglie più d’uno. Su lista vuota risponde `(nil)`.
cerca: togliere estrarre pop primo ultimo rimuovere elemento coda pila
concetto: lista.rimuovi-fondo
livello: base
vedi: redis.blpop, redis.rpush

Con `RPUSH` e `LPOP` ottieni una coda (il primo entrato esce per primo), con `LPUSH` e `LPOP` una pila. Il numero dopo la chiave richiede Redis 6.2.

```redis
RPUSH coda:email anna marco giulia luca
LPOP coda:email
RPOP coda:email
LPOP coda:email 2
LPOP coda:email
```

```uscita
(integer) 4
"anna"
"luca"
1) "marco"
2) "giulia"
(nil)
```

## Leggere una parte della lista {#lrange}
sintassi: LRANGE chiave inizio fine
cosa: Restituisce gli elementi dalla posizione `inizio` alla `fine` inclusa; le posizioni negative contano dal fondo, `-1` è l’ultimo.
cerca: leggere elementi intervallo fetta slice indici lrange lista pagina
concetto: lista.fetta
livello: base
vedi: redis.llen, redis.ltrim

`LRANGE chiave 0 -1` restituisce tutta la lista. Gli indici fuori misura non danno errore.

```redis
RPUSH gruppo:ordine anna marco giulia luca sara
LRANGE gruppo:ordine 0 2
LRANGE gruppo:ordine -2 -1
```

```uscita
(integer) 5
1) "anna"
2) "marco"
3) "giulia"
1) "luca"
2) "sara"
```

## Contare gli elementi di una lista {#llen}
sintassi: LLEN chiave
cosa: Restituisce quanti elementi ha la lista, oppure 0 se la chiave non esiste.
cerca: lunghezza contare quanti elementi lista dimensione coda
concetto: lista.lunghezza
livello: base
vedi: redis.lrange

```redis
RPUSH coda:email anna marco giulia
LLEN coda:email
LLEN coda:vuota
```

```uscita
(integer) 3
(integer) 3
(integer) 0
```

## Tenere solo gli ultimi N elementi {#ltrim}
sintassi: LTRIM chiave inizio fine
cosa: Taglia la lista tenendo solo gli elementi tra le due posizioni; con `-3 -1` restano gli ultimi tre.
cerca: tagliare limitare ultimi recenti cronologia ltrim lista capped
livello: medio
vedi: redis.ultime-ricerche, redis.lrange

Dopo ogni `LPUSH` aggiungi `LTRIM chiave 0 N-1` per avere una lista di lunghezza fissa.

```redis
RPUSH ricerche anna marco giulia luca sara
LTRIM ricerche -3 -1
LRANGE ricerche 0 -1
```

```uscita
(integer) 5
OK
1) "giulia"
2) "luca"
3) "sara"
```

## Aspettare un elemento con BLPOP {#blpop}
sintassi: BLPOP chiave [chiave ...] secondi
cosa: Come `LPOP`, ma se la lista è vuota aspetta fino al tempo indicato; con 0 aspetta senza limite. Restituisce nome della lista e valore.
cerca: attesa bloccante coda worker consumer blpop brpop timeout polling
livello: medio
vedi: redis.coda-lavori, redis.lpop-rpop

Se scade il tempo risponde `(nil)`. `BRPOP` è la versione che prende dalla fine.

```redis
RPUSH coda:email anna
BLPOP coda:email 5
```

```uscita
(integer) 1
1) "coda:email"
2) "anna"
```

## Spostare un elemento tra due liste {#lmove}
sintassi: LMOVE origine destinazione LEFT|RIGHT LEFT|RIGHT
cosa: Toglie un elemento dall’origine e lo mette nella destinazione in un solo passaggio: così un lavoro non si perde se il programma si ferma.
cerca: spostare elemento due liste coda affidabile in corso rpoplpush lmove
livello: medio
da: Redis 6.2
vedi: redis.coda-lavori, redis.lpop-rpop

Il primo `LEFT` o `RIGHT` dice da quale estremità prendere, il secondo dove inserire. Prende il posto del vecchio `RPOPLPUSH`.

```redis
RPUSH coda:lavori lavoro:1 lavoro:2 lavoro:3
LMOVE coda:lavori in-corso LEFT RIGHT
LRANGE in-corso 0 -1
LRANGE coda:lavori 0 -1
```

```uscita
(integer) 3
"lavoro:1"
1) "lavoro:1"
1) "lavoro:2"
2) "lavoro:3"
```
