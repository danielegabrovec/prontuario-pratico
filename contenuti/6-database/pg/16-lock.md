---
argomento: lock
titolo: Isolamento e blocchi
intro: Livelli di isolamento delle transazioni, blocchi di riga e di tabella, code di lavori e advisory lock.
---

## Il livello di isolamento predefinito {#lock-isolamento-default}
sintassi: SHOW default_transaction_isolation
cosa: PostgreSQL usa `READ COMMITTED`: ogni istruzione vede i dati confermati fino a quel momento, anche dentro la stessa transazione.
cerca: isolamento read committed transazione livello predefinito show concorrenza letture
livello: medio
vedi: pg.lock-isolamento-imposta

Due `SELECT` della stessa transazione possono vedere dati diversi, se nel frattempo qualcuno ha fatto `COMMIT`.

```sql
SHOW default_transaction_isolation;
```

```uscita
default_transaction_isolation
read committed
```

## Scegliere il livello di isolamento {#lock-isolamento-imposta}
sintassi: BEGIN ISOLATION LEVEL REPEATABLE READ | SERIALIZABLE
cosa: `REPEATABLE READ` mostra a tutta la transazione la stessa fotografia dei dati; `SERIALIZABLE` garantisce l’effetto di esecuzioni una dopo l’altra.
cerca: isolamento repeatable read serializable transazione livello snapshot begin concorrenza
livello: avanzato
vedi: pg.lock-isolamento-default

Con i livelli alti una transazione può fallire con un errore di serializzazione: va ritentata.

```sql
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT current_setting('transaction_isolation') AS livello;
```

```uscita
livello
repeatable read
```

## Bloccare le righe che stai per modificare {#lock-for-update}
concetto: sql.blocca-righe
sintassi: SELECT … FOR UPDATE
cosa: Legge le righe e le blocca: nessun altro può modificarle finché la transazione non termina. Evita che due persone aggiornino lo stesso dato insieme.
cerca: for update blocco riga lock pessimistico transazione modifica concorrente select
livello: base
vedi: pg.lock-nowait

Il blocco dura fino a `COMMIT` o `ROLLBACK`.

```sql
BEGIN;
SELECT preferito FROM contatti WHERE id = 1 FOR UPDATE;
UPDATE contatti SET preferito = NOT preferito WHERE id = 1;
COMMIT;
SELECT preferito FROM contatti WHERE id = 1;
```

```uscita
preferito
false
```

## Non aspettare un blocco con NOWAIT {#lock-nowait}
sintassi: SELECT … FOR UPDATE NOWAIT
cosa: Se la riga è già bloccata da un altro, l’istruzione fallisce subito con un errore invece di aspettare.
cerca: nowait for update errore subito non aspettare lock riga bloccata 55p03
livello: avanzato
vedi: pg.lock-for-update

Con `FOR UPDATE SKIP LOCKED` invece le righe bloccate vengono saltate.

```sql
SELECT id, nome FROM contatti WHERE id = 2 FOR UPDATE NOWAIT;
```

```uscita
id | nome
2  | Marco
```

## Prendere il prossimo lavoro da una coda {#lock-skip-locked}
sintassi: … FOR UPDATE SKIP LOCKED
cosa: `SKIP LOCKED` salta le righe già bloccate da altri: più processi possono prendere lavori diversi dalla stessa tabella senza mai incrociarsi.
cerca: coda queue lavori skip locked worker job parallelo for update tabella messaggi
livello: avanzato
ex: rp:postgresql/6#5

È il modo standard di usare una tabella come coda.

```sql prepara
CREATE TABLE lavori (id SERIAL PRIMARY KEY, compito TEXT, stato TEXT NOT NULL DEFAULT 'nuovo');
INSERT INTO lavori (compito) VALUES ('invia email'), ('crea pdf'), ('pulisci cache');
```

```sql
UPDATE lavori SET stato = 'preso'
WHERE id = (SELECT id FROM lavori WHERE stato = 'nuovo'
            ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED)
RETURNING id, compito;
```

```uscita
id | compito
1  | invia email
```

## Un blocco a scelta con gli advisory lock {#lock-advisory}
sintassi: pg_advisory_lock(numero)   ·   pg_try_advisory_lock(numero)   ·   pg_advisory_unlock(numero)
cosa: Blocchi con un numero scelto da te, non legati a una riga o a una tabella: servono a far girare un solo programma alla volta.
cerca: advisory lock blocco applicativo mutex numero esclusivo un solo processo pg_try_advisory_lock
livello: avanzato

`pg_try_advisory_lock` non aspetta: restituisce `false` se il blocco è già preso. Con `pg_advisory_xact_lock` il blocco cade a fine transazione.

```sql
SELECT pg_try_advisory_lock(42) AS ottenuto,
       pg_advisory_unlock(42) AS rilasciato;
```

```uscita
ottenuto | rilasciato
true     | true
```

## Bloccare una tabella intera {#lock-tabella}
sintassi: LOCK TABLE tabella IN modalità MODE
cosa: Prende un blocco sull’intera tabella per la durata della transazione; `SHARE` permette di leggere ma non di scrivere agli altri.
cerca: lock table blocco tabella share exclusive access modalità transazione pg_locks
livello: avanzato

Usalo con cautela: un blocco ampio fa aspettare tutte le altre scritture.

```sql
BEGIN;
LOCK TABLE chiamate IN SHARE MODE;
SELECT mode FROM pg_locks
WHERE relation = 'chiamate'::regclass AND pid = pg_backend_pid();
```

```uscita
mode
ShareLock
```

## Porre un limite all’attesa di un blocco {#lock-timeout}
sintassi: SET lock_timeout = '2s'
cosa: Se un blocco non si libera entro il tempo indicato, l’istruzione fallisce con un errore invece di restare in attesa.
cerca: lock_timeout timeout attesa blocco statement_timeout deadlock secondi limite
livello: medio

Vale per la sessione; con `SET LOCAL` solo per la transazione corrente.

```sql
SET lock_timeout = '2s';
SHOW lock_timeout;
```

```uscita
lock_timeout
2s
```
