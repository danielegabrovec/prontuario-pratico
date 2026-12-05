---
argomento: cache
titolo: Cache
intro: Memcached, le alternative a Redis e le strategie per tenere una cache coerente. Redis ha il suo catalogo.
---

## Salvare un valore in Memcached {#memcached-set}
sintassi: set chiave flag scadenza byte
cosa: Memcached parla un protocollo di testo, sulla porta 11211. `set` salva il valore sulla riga successiva: `scadenza` è in secondi (0 vuol dire mai) e `byte` è la lunghezza del valore.
cerca: memcached set salvare valore scadenza exptime flags telnet nc porta 11211
concetto: mappa.scrivi
livello: base
vedi: nosql.memcached-get, nosql.cache-ttl

Per provare collegati con `nc localhost 11211`. La riga `STORED` è la risposta del server.

```text
set citta:anna 0 300 4
Roma
STORED
```

## Leggere un valore da Memcached {#memcached-get}
sintassi: get chiave [chiave2 …]
cosa: Restituisce una riga `VALUE` con chiave, flag e lunghezza, poi il valore, poi `END`. Se la chiave manca o è scaduta risponde solo `END`.
cerca: memcached get leggere valore chiave multiget miss hit end
concetto: mappa.leggi
livello: base
vedi: nosql.memcached-set, nosql.cache-aside

Puoi chiedere più chiavi in un solo `get`, separate da spazi.

```text
get citta:anna
VALUE citta:anna 0 4
Roma
END
```

## Eliminare un valore da Memcached {#memcached-delete}
sintassi: delete chiave
cosa: Toglie la chiave dalla cache. Risponde `DELETED`, oppure `NOT_FOUND` se non c’era.
cerca: memcached delete eliminare cancellare chiave invalidare deleted not_found
concetto: mappa.rimuovi
livello: base
vedi: nosql.cache-invalidazione

```text
delete citta:anna
DELETED
```

## Usare Valkey o KeyDB al posto di Redis {#valkey-keydb}
sintassi: valkey-server · valkey-cli · keydb-server · keydb-cli
cosa: Valkey e KeyDB sono fork di Redis con lo stesso protocollo e quasi gli stessi comandi: i client per Redis funzionano senza cambiare codice.
cerca: valkey keydb redis fork alternativa compatibile cache linux foundation licenza
livello: medio
vedi: redis.set, redis.get
prova: fermo

Valkey è mantenuto dalla Linux Foundation; KeyDB è una versione multithread. Controlla sempre le differenze sui comandi più recenti.

```bash
valkey-server
valkey-cli SET citta:anna Roma
valkey-cli GET citta:anna
```

## Strategia cache-aside {#cache-aside}
sintassi: cerca nella cache; se manca leggi dal database e salva nella cache
cosa: Il codice controlla prima la cache: se trova il dato lo usa, altrimenti lo legge dal database e lo copia nella cache per le volte dopo. È la strategia più usata.
cerca: cache aside lazy loading hit miss strategia lettura database memoria
concetto: web.cache-dati
livello: base
vedi: nosql.cache-invalidazione, nosql.cache-ttl
prova: esegui

La cache contiene solo ciò che è stato davvero richiesto. Dopo una modifica nel database il dato in cache resta vecchio finché non lo invalidi.

```js
const cache = new Map()
const database = new Map([[1, { nome: 'Anna', citta: 'Roma' }]])

function leggiContatto(id) {
  if (cache.has(id)) return { ...cache.get(id), origine: 'cache' }
  const contatto = database.get(id)
  cache.set(id, contatto)
  return { ...contatto, origine: 'database' }
}

console.log(leggiContatto(1))
console.log(leggiContatto(1))
```

```uscita
{ nome: 'Anna', citta: 'Roma', origine: 'database' }
{ nome: 'Anna', citta: 'Roma', origine: 'cache' }
```

## Strategia write-through {#cache-write-through}
sintassi: scrivi nel database e, nello stesso passo, nella cache
cosa: Ogni scrittura aggiorna sia il database sia la cache, così la cache non resta mai indietro. Le scritture costano un po’ di più.
cerca: write through scrittura cache coerente aggiornare database sincrona strategia
livello: medio
vedi: nosql.cache-aside
prova: esegui

Se la scrittura nella cache fallisce dopo quella nel database, le due copie divergono: decidi come gestire l’errore.

```js
const cache = new Map()
const database = new Map()

function salvaContatto(id, contatto) {
  database.set(id, contatto)
  cache.set(id, contatto)
}

salvaContatto(1, { nome: 'Anna', citta: 'Roma' })
console.log(cache.get(1).citta, database.get(1).citta)
salvaContatto(1, { nome: 'Anna', citta: 'Torino' })
console.log(cache.get(1).citta, database.get(1).citta)
```

```uscita
Roma Roma
Torino Torino
```

## Invalidare la cache dopo una modifica {#cache-invalidazione}
sintassi: scrivi nel database, poi elimina la chiave dalla cache
cosa: Dopo ogni modifica cancella la chiave in cache: la prossima lettura la ricarica fresca dal database. È la regola che completa il cache-aside.
cerca: invalidazione cache invalidate delete evict dato vecchio stale coerenza modifica
livello: medio
vedi: nosql.cache-aside, nosql.memcached-delete
prova: esegui

Eliminare è più sicuro che riscrivere il valore nella cache: due scritture ravvicinate non possono lasciare un dato vecchio.

```js
const cache = new Map([[1, { nome: 'Anna', citta: 'Roma' }]])
const database = new Map([[1, { nome: 'Anna', citta: 'Roma' }]])

function aggiornaContatto(id, campi) {
  database.set(id, { ...database.get(id), ...campi })
  cache.delete(id)
}

aggiornaContatto(1, { citta: 'Torino' })
console.log(cache.has(1), database.get(1).citta)
```

```uscita
false Torino
```

## Dare una scadenza ai dati in cache {#cache-ttl}
sintassi: salva il valore con l’istante di scadenza e ignoralo dopo
cosa: Il TTL limita il tempo in cui un dato vecchio può restare in cache. Scegli secondi o minuti per dati che cambiano, ore per dati quasi fissi.
cerca: ttl scadenza cache time to live expire jitter stampede durata dati vecchi
concetto: sql.scadenza
livello: base
vedi: redis.expire, redis.cache-con-scadenza, nosql.memcached-set
prova: esegui

Aggiungi una piccola variazione casuale al TTL, così molte chiavi non scadono nello stesso istante. In Redis e Memcached la scadenza la gestisce il server.

```js
const cache = new Map()

function salva(chiave, valore, secondi, ora) {
  cache.set(chiave, { valore, scade: ora + secondi * 1000 })
}

function leggi(chiave, ora) {
  const voce = cache.get(chiave)
  if (!voce || voce.scade <= ora) return undefined
  return voce.valore
}

salva('citta:anna', 'Roma', 60, 0)
console.log(leggi('citta:anna', 30000), leggi('citta:anna', 61000))
```

```uscita
Roma undefined
```
