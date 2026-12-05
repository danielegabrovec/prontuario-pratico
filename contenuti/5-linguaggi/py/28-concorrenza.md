---
argomento: concorrenza
titolo: Concorrenza avanzata e processi
intro: Semafori, lock ed eventi in asyncio, generatori asincroni, thread e processi, subprocess con pipe e timeout, segnali.
---

## Limitare le operazioni contemporanee con Semaphore {#asyncio-semaphore}
sintassi: limite = asyncio.Semaphore(n)   /   async with limite: …
cosa: Un semaforo lascia entrare al massimo `n` coroutine nel blocco `async with`: le altre aspettano. Serve per non sommergere un server di richieste.
cerca: Semaphore limitare concorrenza richieste parallele rate limit async with pool massimo contemporanee
concetto: asincrono.semaforo
livello: medio
vedi: py.asyncio-gather, py.asyncio-taskgroup

```python
import asyncio

async def lavoro(n, limite, stato):
    async with limite:
        stato['ora'] += 1
        stato['picco'] = max(stato['picco'], stato['ora'])
        await asyncio.sleep(0.01)
        stato['ora'] -= 1

async def main():
    limite, stato = asyncio.Semaphore(2), {'ora': 0, 'picco': 0}
    await asyncio.gather(*(lavoro(n, limite, stato) for n in range(6)))
    print(stato['picco'])

asyncio.run(main())
```

```uscita
2
```

## Proteggere dati condivisi con asyncio.Lock {#asyncio-lock}
sintassi: async with asyncio.Lock(): …
cosa: Se una coroutine fa `await` a metà di un aggiornamento, un’altra può inserirsi: il lock rende il blocco esclusivo. Non è lo stesso del `Lock` dei thread.
cerca: asyncio Lock mutex sezione critica race condition coroutine dati condivisi esclusione
concetto: asincrono.mutex
livello: medio
vedi: py.thread-lock

Senza il lock lo stesso programma stamperebbe `1`: le cinque coroutine leggono tutte `0` prima che una scriva.

```python
import asyncio

async def incrementa(dati, lock):
    async with lock:
        valore = dati['n']
        await asyncio.sleep(0.001)
        dati['n'] = valore + 1

async def main():
    dati, lock = {'n': 0}, asyncio.Lock()
    await asyncio.gather(*(incrementa(dati, lock) for _ in range(5)))
    print(dati['n'])

asyncio.run(main())
```

```uscita
5
```

## Far aspettare una coroutine con Event {#asyncio-event}
sintassi: evento = asyncio.Event()   /   await evento.wait()   /   evento.set()
cosa: Un evento è un semaforo a due stati: chi chiama `wait()` si sospende finché qualcuno non chiama `set()`; poi tutti ripartono.
cerca: asyncio Event wait set segnale avviso coroutine sincronizzare attendere evento clear
livello: medio
vedi: py.thread-event

```python
import asyncio

async def attendi(evento):
    await evento.wait()
    print('via!')

async def main():
    evento = asyncio.Event()
    compito = asyncio.create_task(attendi(evento))
    await asyncio.sleep(0.01)
    print('evento pronto')
    evento.set()
    await compito

asyncio.run(main())
```

```uscita
evento pronto
via!
```

## Prendere il primo che finisce con asyncio.wait {#asyncio-wait-primo}
sintassi: await asyncio.wait(compiti, return_when=asyncio.FIRST_COMPLETED)
cosa: `wait` restituisce due insiemi, finiti e in attesa, appena la condizione scelta è vera; i compiti rimasti vanno annullati a mano.
cerca: asyncio.wait FIRST_COMPLETED primo risultato corsa race hedged request pendenti annullare
concetto: asincrono.prima-che-finisce
livello: avanzato
vedi: py.asyncio-cancel, py.asyncio-gather

```python
import asyncio

async def attesa(nome, secondi):
    await asyncio.sleep(secondi)
    return nome

async def main():
    compiti = [asyncio.create_task(attesa(n, s)) for n, s in [('veloce', 0.01), ('lenta', 5)]]
    fatti, pendenti = await asyncio.wait(compiti, return_when=asyncio.FIRST_COMPLETED)
    print([t.result() for t in fatti])
    for t in pendenti:
        t.cancel()

asyncio.run(main())
```

```uscita
['veloce']
```

## Elaborare i risultati nell’ordine di arrivo {#asyncio-as-completed}
sintassi: for futuro in asyncio.as_completed(coroutine): await futuro
cosa: `gather` restituisce i risultati nell’ordine di partenza; `as_completed` li consegna appena ciascuno è pronto, dal più veloce al più lento.
cerca: as_completed ordine di arrivo risultati man mano completati progresso asyncio gather differenza
livello: medio
vedi: py.asyncio-gather, py.threadpool-submit

```python
import asyncio

async def attesa(nome, secondi):
    await asyncio.sleep(secondi)
    return nome

async def main():
    lavori = [attesa('terzo', 0.03), attesa('primo', 0.01), attesa('secondo', 0.02)]
    for futuro in asyncio.as_completed(lavori):
        print(await futuro)

asyncio.run(main())
```

```uscita
primo
secondo
terzo
```

## Produrre valori nel tempo con async yield {#asyncio-generatore-async}
sintassi: async def f(): … yield valore   /   async for x in f(): …
cosa: Una `async def` con `yield` è un generatore asincrono: puoi fare `await` tra un valore e l’altro e consumarlo con `async for` o con una comprensione `async`.
cerca: async generator async for yield asincrono flusso stream comprensione asincrona aiter anext
concetto: asincrono.stream
livello: medio
vedi: py.generatore-yield, py.asyncio-queue

```python
import asyncio

async def conto(fino):
    for n in range(1, fino + 1):
        await asyncio.sleep(0.001)
        yield n

async def main():
    async for n in conto(3):
        print(n)
    print([n async for n in conto(6) if n % 2 == 0])

asyncio.run(main())
```

```uscita
1
2
3
[2, 4, 6]
```

## Scrivere un async with con asynccontextmanager {#asyncio-async-with}
sintassi: @asynccontextmanager async def nome(): … yield risorsa …
cosa: Come `contextmanager`, ma per risorse che si aprono e si chiudono con `await`: connessioni, sessioni, transazioni.
cerca: asynccontextmanager async with contesto asincrono apri chiudi connessione __aenter__ __aexit__
livello: avanzato
vedi: py.decoratore-contesto-generatore

Metti la chiusura in un `try … finally` attorno a `yield`, così avviene anche se il corpo solleva un’eccezione.

```python
import asyncio
from contextlib import asynccontextmanager

@asynccontextmanager
async def connessione(nome):
    print('apro', nome)
    yield nome.upper()
    print('chiudo', nome)

async def main():
    async with connessione('db') as conn:
        print('uso', conn)

asyncio.run(main())
```

```uscita
apro db
uso DB
chiudo db
```

## Leggere l’esito di un task {#asyncio-task-esito}
sintassi: compito.done()   /   compito.result()   /   compito.exception()
cosa: Un task ha uno stato interrogabile: `done()` dice se è finito, `exception()` restituisce l’errore senza sollevarlo e `result()` il valore o rilancia l’errore.
cerca: task done result exception cancelled get_name stato asyncio esito errore never retrieved
livello: medio
vedi: py.asyncio-create-task, py.asyncio-gather-errori

Un errore che nessuno legge produce il messaggio «Task exception was never retrieved».

```python
import asyncio

async def fallisce():
    raise ValueError('troppo presto')

async def main():
    compito = asyncio.create_task(fallisce(), name='scarico')
    await asyncio.sleep(0.01)
    print(compito.get_name(), compito.done(), compito.cancelled())
    print(repr(compito.exception()))

asyncio.run(main())
```

```uscita
scarico True False
ValueError('troppo presto')
```

## Gestire gli errori di un TaskGroup con except* {#asyncio-taskgroup-errori}
sintassi: except* TipoErrore as gruppo: …
cosa: Se più task di un `TaskGroup` falliscono, gli errori arrivano insieme in un `ExceptionGroup`: `except*` ne intercetta quelli di un tipo e lascia passare gli altri.
cerca: TaskGroup ExceptionGroup except* errori multipli task falliti gruppo di eccezioni asyncio 3.11
livello: avanzato
da: Python 3.11
vedi: py.asyncio-taskgroup, py.eccezione-gruppo

```python
import asyncio

async def guasto(n):
    await asyncio.sleep(0.01)
    raise ValueError(f'guasto {n}')

async def main():
    try:
        async with asyncio.TaskGroup() as gruppo:
            gruppo.create_task(guasto(1))
            gruppo.create_task(guasto(2))
    except* ValueError as gruppo_errori:
        print(sorted(str(e) for e in gruppo_errori.exceptions))

asyncio.run(main())
```

```uscita
['guasto 1', 'guasto 2']
```

## Eseguire un programma esterno con asyncio {#asyncio-subprocess}
sintassi: await asyncio.create_subprocess_exec(programma, *argomenti, stdout=PIPE)
cosa: Avvia un processo senza bloccare il ciclo degli eventi: con `communicate()` aspetti la fine e ricevi l’output, mentre le altre coroutine continuano.
cerca: asyncio subprocess create_subprocess_exec create_subprocess_shell comando esterno non bloccante communicate pipe
livello: avanzato
vedi: py.subprocess-run, py.subprocess-popen

```python
import asyncio
import sys

async def main():
    processo = await asyncio.create_subprocess_exec(
        sys.executable, '-c', 'print("dal figlio")', stdout=asyncio.subprocess.PIPE)
    uscita, _ = await processo.communicate()
    print(uscita.decode().strip(), processo.returncode)

asyncio.run(main())
```

```uscita
dal figlio 0
```

## Scrivere un server e un client TCP con asyncio {#asyncio-server-eco}
sintassi: asyncio.start_server(gestore, host, porta)   /   asyncio.open_connection(host, porta)
cosa: Gli stream di asyncio offrono un server e un client TCP senza callback: il gestore riceve un lettore e uno scrittore e usa `await`.
cerca: asyncio start_server open_connection StreamReader StreamWriter tcp socket server client eco readline drain
livello: avanzato
vedi: py.socket-eco

La porta `0` fa scegliere al sistema una porta libera.

```python
import asyncio

async def gestisci(lettore, scrittore):
    dati = await lettore.readline()
    scrittore.write(dati.upper())
    await scrittore.drain()

async def main():
    server = await asyncio.start_server(gestisci, '127.0.0.1', 0)
    lettore, scrittore = await asyncio.open_connection(*server.sockets[0].getsockname()[:2])
    scrittore.write(b'ciao\n')
    print((await lettore.readline()).decode().strip())
    server.close()

asyncio.run(main())
```

```uscita
CIAO
```

## Ripetere un’azione a intervalli con asyncio {#asyncio-ripeti}
sintassi: while True: …; await asyncio.sleep(intervallo)
cosa: Un task in background con un ciclo infinito e `asyncio.sleep` ripete un’azione ogni intervallo; per fermarlo lo annulli con `cancel()`.
cerca: periodico intervallo timer ripetere task background heartbeat polling asyncio sleep ciclo cancel
concetto: asincrono.ripeti
livello: medio
uscita: varia
vedi: py.asyncio-cancel, py.asyncio-create-task

```python
import asyncio

async def battito():
    while True:
        print('battito')
        await asyncio.sleep(0.1)

async def main():
    compito = asyncio.create_task(battito())
    await asyncio.sleep(0.25)
    compito.cancel()
    print('fermato')

asyncio.run(main())
```

## Far partire più thread insieme con un Event {#thread-event}
sintassi: evento = threading.Event()   /   evento.wait()   /   evento.set()
cosa: Un `Event` è un segnale tra thread: chi chiama `wait()` si ferma finché un altro thread non chiama `set()`.
cerca: threading Event wait set clear is_set segnale thread sincronizzare avvio stop flag
concetto: asincrono.condizione
livello: medio
vedi: py.thread-base, py.asyncio-event

Un `Event` è anche il modo pulito per chiedere a un thread di fermarsi: il ciclo controlla `evento.is_set()`.

```python
import threading

pronto = threading.Event()

def lavoratore():
    pronto.wait()
    print('partito')

t = threading.Thread(target=lavoratore)
t.start()
print('attendo', pronto.is_set())
pronto.set()
t.join()
```

```uscita
attendo False
partito
```

## Dare a ogni thread i suoi dati con threading.local {#thread-local}
sintassi: dati = threading.local()   /   dati.nome = valore
cosa: Gli attributi di un oggetto `local` hanno un valore diverso per ogni thread: servono per connessioni o contesti che non vanno condivisi.
cerca: threading.local thread local storage dati per thread variabile locale contesto isolati
livello: avanzato
vedi: py.thread-base

```python
import threading

dati = threading.local()

def lavora(nome):
    dati.nome = nome
    print(threading.current_thread().name, dati.nome)

for n in 'ab':
    t = threading.Thread(target=lavora, args=(n,), name=f'filo-{n}')
    t.start()
    t.join()
print(hasattr(dati, 'nome'))
```

```uscita
filo-a a
filo-b b
False
```

## Eseguire una funzione dopo un ritardo con Timer {#thread-timer}
sintassi: threading.Timer(secondi, funzione)   /   timer.start()   /   timer.cancel()
cosa: `Timer` avvia in un thread una funzione dopo il ritardo indicato; finché non scatta lo puoi annullare con `cancel()`.
cerca: Timer threading ritardo eseguire dopo timeout schedulare funzione cancel promemoria setTimeout
concetto: asincrono.ritardo
livello: medio
vedi: py.thread-base

```python
import threading

def avvisa():
    print('scaduto')

timer = threading.Timer(0.3, avvisa)
timer.start()
print('in attesa')
timer.join()
```

```uscita
in attesa
scaduto
```

## Servire prima i compiti urgenti con PriorityQueue {#thread-priorityqueue}
sintassi: queue.PriorityQueue()   /   coda.put((priorita, elemento))
cosa: Una `PriorityQueue` restituisce sempre l’elemento con il valore più basso: inserisci coppie `(priorità, compito)`. È sicura tra più thread.
cerca: PriorityQueue coda priorità queue thread urgente ordine put get heap compiti
livello: medio
vedi: py.thread-queue, py.heapq-minimi

```python
import queue

coda = queue.PriorityQueue()
coda.put((2, 'normale'))
coda.put((1, 'urgente'))
coda.put((3, 'bassa'))
while not coda.empty():
    print(coda.get()[1])
```

```uscita
urgente
normale
bassa
```

## Leggere l’errore di un compito in un thread pool {#thread-eccezione}
sintassi: futuro.exception()   /   futuro.result()
cosa: Un errore dentro un thread non arriva al chiamante da solo: con un executor viene conservato nel futuro, e `result()` lo rilancia.
cerca: ThreadPoolExecutor eccezione futuro exception result errore nel thread propagare submit errore silenzioso
livello: medio
vedi: py.threadpool-submit

```python
from concurrent.futures import ThreadPoolExecutor

def dividi(a, b):
    return a / b

with ThreadPoolExecutor() as pool:
    futuro = pool.submit(dividi, 1, 0)
    print(futuro.exception())
    try:
        futuro.result()
    except ZeroDivisionError as errore:
        print('rilanciata:', errore)
```

```uscita
division by zero
rilanciata: division by zero
```

## Avviare un processo con multiprocessing.Process {#processo-process}
sintassi: Process(target=funzione, args=(…))   /   .start()   /   .join()
cosa: Ogni `Process` è un programma Python separato con la sua memoria e senza il GIL condiviso: per calcoli pesanti sfrutta tutti i core.
cerca: multiprocessing Process start join exitcode processo figlio cpu bound parallelo core spawn
concetto: asincrono.processo
livello: medio
vedi: py.multiprocessing-pool, py.processpool-executor

Il blocco `if __name__ == '__main__':` è obbligatorio su Windows e macOS, dove i processi partono con `spawn` e reimportano il file.

```python
from multiprocessing import Process

def lavora(nome):
    print('ciao da', nome)

if __name__ == '__main__':
    p = Process(target=lavora, args=('figlio',))
    p.start()
    p.join()
    print('codice', p.exitcode)
```

```uscita
ciao da figlio
codice 0
```

## Usare un pool di processi con ProcessPoolExecutor {#processpool-executor}
sintassi: with ProcessPoolExecutor() as pool: pool.map(funzione, dati)
cosa: Stessa interfaccia di `ThreadPoolExecutor` ma con processi: per lavori che usano la CPU. Funzione e argomenti devono essere serializzabili con pickle.
cerca: ProcessPoolExecutor concurrent.futures processi pool map submit cpu bound calcolo parallelo pickle
livello: medio
vedi: py.threadpool-map, py.multiprocessing-pool

```python
from concurrent.futures import ProcessPoolExecutor

def quadrato(n):
    return n * n

if __name__ == '__main__':
    with ProcessPoolExecutor(2) as pool:
        print(list(pool.map(quadrato, range(5))))
```

```uscita
[0, 1, 4, 9, 16]
```

## Leggere l’output di un processo riga per riga {#subprocess-popen}
sintassi: subprocess.Popen(comando, stdout=subprocess.PIPE, text=True)
cosa: `Popen` avvia il processo senza aspettarlo: scorri `stdout` per ricevere le righe mentre vengono prodotte, utile per comandi lunghi.
cerca: Popen stdout pipe righe in tempo reale streaming subprocess output progressivo processo
livello: medio
vedi: py.subprocess-run, py.subprocess-output

```python
import subprocess
import sys

figlio = [sys.executable, '-c', 'for n in range(3): print("riga", n, flush=True)']
with subprocess.Popen(figlio, stdout=subprocess.PIPE, text=True) as processo:
    for riga in processo.stdout:
        print('letto:', riga.strip())
print(processo.returncode)
```

```uscita
letto: riga 0
letto: riga 1
letto: riga 2
0
```

## Fermare un comando che ci mette troppo {#subprocess-timeout}
sintassi: subprocess.run(comando, timeout=secondi)
cosa: Con `timeout` il processo viene terminato dopo il tempo indicato e `run` solleva `TimeoutExpired`.
cerca: subprocess timeout TimeoutExpired comando lento bloccato kill tempo massimo run
concetto: processo.timeout-comando
livello: medio
vedi: py.subprocess-run, py.asyncio-timeout

```python
import subprocess
import sys

try:
    subprocess.run([sys.executable, '-c', 'import time; time.sleep(5)'], timeout=0.5)
except subprocess.TimeoutExpired as errore:
    print('scaduto dopo', errore.timeout, 's')
```

```uscita
scaduto dopo 0.5 s
```

## Scrivere nell’input di un processo {#subprocess-input}
sintassi: subprocess.run(comando, input=testo, capture_output=True, text=True)
cosa: Il parametro `input` viene inviato allo standard input del processo; con `capture_output` ottieni anche l’uscita nello stesso passaggio.
cerca: subprocess input stdin inviare dati processo pipe communicate capture_output filtro grep sort
concetto: processo.invia-input
livello: medio
vedi: py.subprocess-output, py.io-stdin-tutto

```python
import subprocess
import sys

risultato = subprocess.run(
    [sys.executable, '-c', 'import sys; print(sys.stdin.read().upper())'],
    input='ciao anna', capture_output=True, text=True)
print(risultato.stdout.strip())
```

```uscita
CIAO ANNA
```

## Gestire Ctrl+C con KeyboardInterrupt {#signal-keyboardinterrupt}
sintassi: try: … except KeyboardInterrupt: …
cosa: Ctrl+C solleva `KeyboardInterrupt` nel thread principale: intercettalo per uscire con garbo, e usa `finally` per la pulizia.
cerca: KeyboardInterrupt Ctrl+C SIGINT interruzione uscire pulito finally ciclo infinito terminare programma
concetto: processo.segnale
livello: base
vedi: py.eccezione-finally, py.signal-handler

`KeyboardInterrupt` non eredita da `Exception`: un `except Exception` non lo ferma.

```python
import signal

try:
    while True:
        signal.raise_signal(signal.SIGINT)
except KeyboardInterrupt:
    print('interrotto')
finally:
    print('pulizia')
```

```uscita
interrotto
pulizia
```

## Reagire ai segnali con signal.signal {#signal-handler}
sintassi: signal.signal(signal.SIGTERM, funzione(numero, frame))
cosa: Registra una funzione da chiamare quando il programma riceve un segnale, come la richiesta di terminare di `SIGTERM`: puoi chiudere i file e uscire in modo ordinato.
cerca: signal SIGTERM SIGINT handler segnali terminazione graceful shutdown docker kill raise_signal
concetto: processo.segnale
livello: avanzato
vedi: py.signal-keyboardinterrupt, py.processo-atexit

`SIGKILL` non si può intercettare. Su Windows i segnali disponibili sono pochi (`SIGINT`, `SIGTERM`, `SIGBREAK`).

```python
import signal

fermati = False

def richiesta_stop(numero, frame):
    global fermati
    fermati = True
    print('segnale', signal.Signals(numero).name)

signal.signal(signal.SIGTERM, richiesta_stop)
signal.raise_signal(signal.SIGTERM)
print(fermati)
```

```uscita
segnale SIGTERM
True
```

## Eseguire codice all’uscita del programma {#processo-atexit}
sintassi: atexit.register(funzione)
cosa: Le funzioni registrate con `atexit` vengono chiamate quando l’interprete termina normalmente, nell’ordine inverso di registrazione.
cerca: atexit register uscita programma pulizia fine programma chiusura risorse exit handler
concetto: processo.alla-uscita
livello: medio
vedi: py.signal-handler, py.avvio-esci

Non vengono chiamate se il processo muore per un segnale non gestito o con `os._exit`.

```python
import atexit

@atexit.register
def pulizia():
    print('pulizia finale')

print('lavoro')
```

```uscita
lavoro
pulizia finale
```
