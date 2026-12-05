---
argomento: asincronia
titolo: Thread, processi e asyncio
intro: threading, ThreadPoolExecutor, multiprocessing e asyncio con async/await, gather, TaskGroup, timeout e code.
---

## Eseguire una funzione in un thread {#thread-base}
sintassi: threading.Thread(target=funzione, args=(…)).start()
cosa: Un `Thread` esegue una funzione in parallelo al resto del programma; `start()` lo avvia e `join()` aspetta che finisca.
cerca: threading thread parallelo avviare start join target args filo
concetto: asincrono.thread
livello: base
vedi: py.thread-join-lista, py.asyncio-base

Passa gli argomenti come tupla: con un solo valore serve la virgola, `args=('Anna',)`.

```python
import threading

def lavora(nome):
    print(f'{nome}: fatto')

filo = threading.Thread(target=lavora, args=('Anna',))
filo.start()
filo.join()
print('fine')
```

```uscita
Anna: fatto
fine
```

## Aspettare più thread {#thread-join-lista}
sintassi: for filo in fili: filo.join()
cosa: Si avviano tutti i thread e poi si chiama `join()` su ciascuno; l’ordine di arrivo dei risultati non è garantito, quindi ordinali.
cerca: join attendere thread lista fili avviare molti risultati ordine
concetto: asincrono.attendi-thread
livello: base
vedi: py.thread-base

```python
import threading

risultati = []

def quadrato(n):
    risultati.append(n * n)

fili = [threading.Thread(target=quadrato, args=(n,)) for n in range(1, 5)]
for filo in fili:
    filo.start()
for filo in fili:
    filo.join()
print(sorted(risultati))
```

```uscita
[1, 4, 9, 16]
```

## Proteggere dati condivisi con un Lock {#thread-lock}
sintassi: with lucchetto: …
cosa: Un `Lock` fa entrare un thread alla volta nella sezione critica: senza, due thread che modificano lo stesso dato possono perdere aggiornamenti.
cerca: lock mutex race condition sezione critica thread sicuro condivisi
concetto: asincrono.mutex
livello: medio

`with lucchetto:` rilascia il lock anche se dentro c’è un errore.

```python
import threading
from concurrent.futures import ThreadPoolExecutor

totale = [0]
lucchetto = threading.Lock()

def incrementa():
    for _ in range(10_000):
        with lucchetto:
            totale[0] += 1

with ThreadPoolExecutor(4) as pool:
    for _ in range(4):
        pool.submit(incrementa)
print(totale[0])
```

```uscita
40000
```

## Usare un pool di thread con ThreadPoolExecutor {#threadpool-map}
sintassi: with ThreadPoolExecutor(max_workers=n) as pool: pool.map(funzione, elementi)
cosa: Il pool riusa un numero fisso di thread; `map` applica la funzione a ogni elemento e restituisce i risultati nello stesso ordine di partenza.
cerca: ThreadPoolExecutor concurrent.futures pool thread map lavoratori parallelo
livello: medio
vedi: py.threadpool-submit

I thread aiutano con i lavori che aspettano (rete, disco), non con i calcoli puri.

```python
from concurrent.futures import ThreadPoolExecutor

def lunghezza(nome):
    return len(nome)

nomi = ['Anna', 'Marco', 'Giulia']
with ThreadPoolExecutor(max_workers=3) as pool:
    risultati = list(pool.map(lunghezza, nomi))
print(risultati)
```

```uscita
[4, 5, 6]
```

## Prendere i risultati appena sono pronti {#threadpool-submit}
sintassi: futuro = pool.submit(funzione, argomenti)   /   futuro.result()
cosa: `submit` avvia un lavoro e restituisce un `Future`; `result()` aspetta il risultato (e rilancia l’eccezione se il lavoro è fallito), `as_completed` li dà in ordine di fine.
cerca: submit future result as_completed concurrent.futures risultato lavoro thread
livello: medio
vedi: py.threadpool-map

```python
from concurrent.futures import ThreadPoolExecutor, as_completed

def quadrato(n):
    return n * n

with ThreadPoolExecutor() as pool:
    futuri = [pool.submit(quadrato, n) for n in range(1, 5)]
    risultati = [f.result() for f in as_completed(futuri)]
print(sorted(risultati))
```

```uscita
[1, 4, 9, 16]
```

## Passare messaggi tra thread con Queue {#thread-queue}
sintassi: queue.Queue()  ·  coda.put(valore)  ·  coda.get()
cosa: `queue.Queue` è una coda sicura tra thread: uno inserisce con `put`, l’altro legge con `get`, che aspetta se la coda è vuota.
cerca: queue coda produttore consumatore canale messaggi thread put get
concetto: asincrono.canale
livello: medio
vedi: py.asyncio-queue, py.thread-priorityqueue

Un valore speciale come `None` segnala al consumatore che il lavoro è finito.

```python
import queue
import threading

coda = queue.Queue()

def produttore():
    for n in range(3):
        coda.put(n)
    coda.put(None)

threading.Thread(target=produttore).start()
while (valore := coda.get()) is not None:
    print('ricevuto', valore)
```

```uscita
ricevuto 0
ricevuto 1
ricevuto 2
```

## Usare più processi con multiprocessing {#multiprocessing-pool}
sintassi: with Pool(n) as pool: pool.map(funzione, elementi)
cosa: `multiprocessing` lancia processi separati, ognuno con il suo interprete: sfrutta più core anche per i calcoli puri.
cerca: multiprocessing Pool processi core cpu parallelo calcolo spawn
livello: avanzato

Su Windows e macOS il codice che avvia i processi deve stare sotto `if __name__ == '__main__':`; gli argomenti e i risultati devono essere serializzabili.

```python
from multiprocessing import Pool

def quadrato(n):
    return n * n

if __name__ == '__main__':
    with Pool(2) as pool:
        print(pool.map(quadrato, [1, 2, 3, 4]))
```

```uscita
[1, 4, 9, 16]
```

## Scrivere una funzione asincrona {#asyncio-base}
sintassi: async def funzione(): …   /   asyncio.run(funzione())
cosa: `async def` definisce una coroutine; `asyncio.run` avvia il ciclo di eventi, la esegue fino alla fine e restituisce il suo risultato.
cerca: asyncio async await coroutine run event loop funzione asincrona
concetto: asincrono.async-await
livello: base
vedi: py.asyncio-sleep

Chiamare `saluta('Anna')` da solo non esegue niente: crea la coroutine, che va attesa con `await` o passata ad `asyncio.run`.

```python
import asyncio

async def saluta(nome):
    print(f'Ciao {nome}')
    return len(nome)

risultato = asyncio.run(saluta('Anna'))
print(risultato)
```

```uscita
Ciao Anna
4
```

## Aspettare senza bloccare con asyncio.sleep {#asyncio-sleep}
sintassi: await asyncio.sleep(secondi)
cosa: Sospende solo la coroutine corrente e lascia lavorare le altre; `time.sleep` invece bloccherebbe l’intero programma.
cerca: sleep pausa attesa ritardo delay await asyncio.sleep bloccare
concetto: asincrono.ritardo
livello: base
vedi: py.asyncio-base

```python
import asyncio

async def principale():
    print('prima')
    await asyncio.sleep(0.1)
    print('dopo')

asyncio.run(principale())
```

```uscita
prima
dopo
```

## Eseguire più coroutine insieme con gather {#asyncio-gather}
sintassi: risultati = await asyncio.gather(coroutine1, coroutine2, …)
cosa: `gather` le fa girare in contemporanea e restituisce la lista dei risultati nell’ordine in cui le hai passate, non in quello di fine.
cerca: gather insieme parallelo concorrenza attendere tutte coroutine risultati lista
concetto: asincrono.attendi-tutte
livello: base
vedi: py.asyncio-gather-errori, py.asyncio-taskgroup, py.asyncio-as-completed

```python
import asyncio

async def carica(nome, secondi):
    await asyncio.sleep(secondi)
    return f'{nome} pronto'

async def principale():
    risultati = await asyncio.gather(carica('Anna', 0.2), carica('Marco', 0.1))
    print(risultati)

asyncio.run(principale())
```

```uscita
['Anna pronto', 'Marco pronto']
```

## Raccogliere anche gli errori con gather {#asyncio-gather-errori}
sintassi: await asyncio.gather(…, return_exceptions=True)
cosa: Con `return_exceptions=True` un errore non interrompe gli altri: finisce nella lista dei risultati al posto del valore.
cerca: gather return_exceptions errori eccezioni tutte coroutine fallite risultati misti
concetto: asincrono.attendi-esiti
livello: medio
vedi: py.asyncio-gather

```python
import asyncio

async def dividi(n):
    return 10 // n

async def principale():
    esiti = await asyncio.gather(dividi(2), dividi(0), return_exceptions=True)
    for esito in esiti:
        if isinstance(esito, Exception):
            print('errore:', type(esito).__name__)
        else:
            print('ok:', esito)

asyncio.run(principale())
```

```uscita
ok: 5
errore: ZeroDivisionError
```

## Avviare una coroutine in background {#asyncio-create-task}
sintassi: compito = asyncio.create_task(coroutine)
cosa: `create_task` mette la coroutine in programma subito e restituisce un `Task`: il codice dopo continua, e con `await compito` ne ritiri il risultato.
cerca: create_task task background avviare senza aspettare concorrenza fire and forget
livello: medio
vedi: py.asyncio-gather

Conserva un riferimento al task: se nessuno lo tiene, può essere eliminato prima della fine.

```python
import asyncio

async def lavoro(nome):
    await asyncio.sleep(0.1)
    print(nome, 'finito')

async def principale():
    compito = asyncio.create_task(lavoro('A'))
    print('avviato')
    await compito

asyncio.run(principale())
```

```uscita
avviato
A finito
```

## Interrompere dopo un tempo massimo {#asyncio-timeout}
sintassi: async with asyncio.timeout(secondi): …
cosa: Se il blocco dura più del limite viene annullato e solleva `TimeoutError`; esiste anche `asyncio.wait_for(coroutine, secondi)` per una singola coroutine.
cerca: timeout wait_for limite tempo scadenza TimeoutError annullare asyncio
concetto: asincrono.timeout
livello: medio
da: Python 3.11

```python
import asyncio

async def lenta():
    await asyncio.sleep(5)

async def principale():
    try:
        async with asyncio.timeout(0.1):
            await lenta()
    except TimeoutError:
        print('troppo lento')

asyncio.run(principale())
```

```uscita
troppo lento
```

## Gestire un gruppo di task con TaskGroup {#asyncio-taskgroup}
sintassi: async with asyncio.TaskGroup() as gruppo: gruppo.create_task(…)
cosa: Alla fine del blocco `async with` tutti i task sono finiti; se uno fallisce gli altri vengono annullati e gli errori arrivano in un `ExceptionGroup`.
cerca: taskgroup structured concurrency gruppo task attendere errori annullare
livello: medio
da: Python 3.11
vedi: py.asyncio-gather, py.eccezione-gruppo

```python
import asyncio

async def quadrato(n):
    await asyncio.sleep(0.01 * n)
    return n * n

async def principale():
    async with asyncio.TaskGroup() as gruppo:
        compiti = [gruppo.create_task(quadrato(n)) for n in (3, 1, 2)]
    print([c.result() for c in compiti])

asyncio.run(principale())
```

```uscita
[9, 1, 4]
```

## Passare messaggi tra coroutine con asyncio.Queue {#asyncio-queue}
sintassi: coda = asyncio.Queue()  ·  await coda.put(x)  ·  await coda.get()
cosa: È la coda delle coroutine: `get` aspetta senza bloccare gli altri task finché arriva un elemento.
cerca: asyncio queue coda produttore consumatore canale coroutine put get
concetto: asincrono.canale
livello: medio
vedi: py.thread-queue

```python
import asyncio

async def consumatore(coda):
    for _ in range(3):
        print('ricevuto', await coda.get())

async def principale():
    coda = asyncio.Queue()
    compito = asyncio.create_task(consumatore(coda))
    for n in range(3):
        await coda.put(n)
    await compito

asyncio.run(principale())
```

```uscita
ricevuto 0
ricevuto 1
ricevuto 2
```

## Annullare un task {#asyncio-cancel}
sintassi: compito.cancel()
cosa: `cancel()` chiede al task di fermarsi: dentro di lui scatta `CancelledError` al prossimo `await`; `cancelled()` conferma l’esito.
cerca: cancel annullare task CancelledError interrompere fermare coroutine
concetto: asincrono.annulla
livello: avanzato
vedi: py.asyncio-task-esito

`CancelledError` non deriva da `Exception`: un `except Exception` non lo ferma, come è giusto.

```python
import asyncio

async def infinita():
    await asyncio.sleep(10)

async def principale():
    compito = asyncio.create_task(infinita())
    await asyncio.sleep(0.1)
    compito.cancel()
    await asyncio.gather(compito, return_exceptions=True)
    print(compito.cancelled())

asyncio.run(principale())
```

```uscita
True
```

## Eseguire codice bloccante senza fermare asyncio {#asyncio-to-thread}
sintassi: await asyncio.to_thread(funzione, argomenti)
cosa: `to_thread` esegue una funzione normale e bloccante in un thread separato, così il ciclo di eventi resta libero.
cerca: to_thread bloccante run_in_executor thread asyncio funzione sincrona
livello: medio

```python
import asyncio
import time

def lavoro_bloccante():
    time.sleep(0.1)
    return 'fatto'

async def principale():
    print(await asyncio.to_thread(lavoro_bloccante))

asyncio.run(principale())
```

```uscita
fatto
```

## Capire il GIL e i thread liberi di Python 3.13 {#gil-nota}
sintassi: sys._is_gil_enabled()
cosa: Il GIL fa eseguire un solo thread alla volta il codice Python; Python 3.13 offre una build sperimentale senza GIL, con la quale i thread possono usare più core.
cerca: gil global interpreter lock free-threading no-gil thread core pep 703 python3.13t _is_gil_enabled
livello: avanzato
da: Python 3.13
uscita: varia
vedi: py.multiprocessing-pool, py.thread-base

Nella build normale il GIL c’è: per i calcoli su più core usa `multiprocessing`, per l’attesa di rete o disco bastano thread o `asyncio`. La build senza GIL (`python3.13t`) è facoltativa e, in 3.13, sperimentale: alcune librerie con parti in C non la supportano ancora.

```python
import sys

attivo = getattr(sys, '_is_gil_enabled', lambda: True)()
print('GIL attivo:', attivo)
```
