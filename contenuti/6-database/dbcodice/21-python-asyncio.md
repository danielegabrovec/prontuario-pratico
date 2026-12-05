---
argomento: python-asyncio
titolo: Python asincrono con psycopg e sqlite3 (asyncio)
intro: Il database dentro programmi asyncio: psycopg in versione asincrona per PostgreSQL e asyncio.to_thread per le librerie sincrone come sqlite3.
---

## Interrogare PostgreSQL in modo asincrono {#py-async-pg-leggi}
sintassi: await psycopg.AsyncConnection.connect(url) · await conn.execute(sql, parametri) · await cur.fetchall()
cosa: psycopg ha una versione asincrona con gli stessi metodi della sincrona, ma da aspettare con `await`. La connessione si apre con `async with await …connect(…)` e si chiude da sola.
cerca: asyncio psycopg AsyncConnection await async with fetchall asincrono coroutine connect asyncio.run
concetto: dbcodice.interroga
livello: medio
vedi: dbcodice.py-pg-apri, dbcodice.py-async-pg-parallelo

Il `with` asincrono è `async with`. Su Windows psycopg non funziona con il ciclo di eventi predefinito (`ProactorEventLoop`): `loop_factory=asyncio.SelectorEventLoop` risolve, e su Linux e macOS non cambia nulla.

```python
import asyncio
import os

import psycopg


async def main():
    async with await psycopg.AsyncConnection.connect(os.environ['DATABASE_URL']) as conn:
        cur = await conn.execute('SELECT nome FROM contatti WHERE citta = %s ORDER BY nome', ('Milano',))
        print([riga[0] for riga in await cur.fetchall()])


asyncio.run(main(), loop_factory=asyncio.SelectorEventLoop)
```

```uscita
['Luca', 'Marco']
```

## Eseguire più query insieme con gather {#py-async-pg-parallelo}
sintassi: await asyncio.gather(coroutine1(), coroutine2(), …)
cosa: `gather` lancia le coroutine insieme e aspetta tutte: mentre una attende il database, le altre procedono. Ogni coroutine usa la sua connessione, perché una connessione fa una cosa per volta.
cerca: asyncio gather parallelo concorrenti più query insieme connessioni coroutine task concorrenza
livello: avanzato
vedi: dbcodice.py-async-pg-leggi, dbcodice.node-pg-pool

Con molte richieste insieme servono un pool (`psycopg_pool.AsyncConnectionPool`) e un limite: ogni connessione costa un processo sul server.

```python prepara
import asyncio
import os

import psycopg
```

```python
async def nome(id):
    async with await psycopg.AsyncConnection.connect(os.environ['DATABASE_URL']) as conn:
        riga = await (await conn.execute('SELECT nome FROM contatti WHERE id = %s', (id,))).fetchone()
        return riga[0]


async def main():
    print(await asyncio.gather(nome(1), nome(2), nome(3)))


asyncio.run(main(), loop_factory=asyncio.SelectorEventLoop)
```

```uscita
['Anna', 'Marco', 'Giulia']
```

## Fare una transazione asincrona {#py-async-pg-transazione}
sintassi: async with conn.transaction(): … (annidato = SAVEPOINT)
cosa: Anche in modalità asincrona `conn.transaction()` apre una transazione che si conferma a fine blocco e si annulla se esce un’eccezione. Il blocco si scrive con `async with`.
cerca: async transaction async with commit rollback savepoint transazione asincrona AsyncConnection
concetto: dbcodice.transazione
livello: medio
vedi: dbcodice.py-pg-transazione-blocco, dbcodice.py-async-pg-leggi

```python prepara
import asyncio
import os

import psycopg
```

```python
async def main():
    async with await psycopg.AsyncConnection.connect(os.environ['DATABASE_URL']) as conn:
        async with conn.transaction():
            await conn.execute('UPDATE contatti SET preferito = true WHERE id = %s', (2,))
        cur = await conn.execute('SELECT preferito FROM contatti WHERE id = %s', (2,))
        print((await cur.fetchone())[0])


asyncio.run(main(), loop_factory=asyncio.SelectorEventLoop)
```

```uscita
True
```

## Usare sqlite3 senza bloccare il ciclo asyncio {#py-async-sqlite}
sintassi: await asyncio.to_thread(funzione, argomenti)
cosa: `sqlite3` è sincrono: una query lenta fermerebbe tutto il ciclo di eventi. `to_thread` la esegue in un altro thread; la connessione va aperta e chiusa dentro la stessa funzione.
cerca: asyncio to_thread sqlite3 bloccante thread executor asincrono aiosqlite ciclo eventi
concetto: dbcodice.interroga
livello: avanzato
vedi: dbcodice.py-sqlite-apri, dbcodice.py-async-pg-leggi

Una connessione `sqlite3` non si può condividere tra thread: ogni chiamata a `to_thread` apre la sua. Chi vuole una vera API asincrona usa il pacchetto `aiosqlite`.

```python
import asyncio
import sqlite3
from contextlib import closing


def conta(percorso):
    with closing(sqlite3.connect(percorso)) as conn:
        return conn.execute('SELECT COUNT(*) FROM contatti').fetchone()[0]


async def main():
    print(await asyncio.to_thread(conta, 'rubrica.sqlite'))


asyncio.run(main())
```

```uscita
8
```
