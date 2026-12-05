---
argomento: prestazioni
titolo: Misurare tempo e memoria, scegliere la struttura giusta
intro: timeit, cProfile, tracemalloc, getsizeof e i confronti di velocità tra le strutture dati più comuni.
---

## Confrontare due soluzioni con timeit.repeat {#timeit-confronta}
sintassi: min(timeit.repeat(funzione_o_testo, number=n, repeat=r))
cosa: `repeat` ripete la misura più volte: il valore più basso (`min`) è il meno disturbato da altri programmi, ed è quello da confrontare.
cerca: timeit repeat confrontare velocità benchmark min soluzioni più veloce misura affidabile
livello: medio
uscita: varia
vedi: py.timeit-base

I tempi cambiano da computer a computer. Prendi il minimo, non la media: i tempi più alti vengono dal resto del computer.

```python
import timeit

def con_ciclo():
    totale = 0
    for n in range(1000):
        totale += n
    return totale

a = min(timeit.repeat(con_ciclo, number=2000, repeat=5))
b = min(timeit.repeat('sum(range(1000))', number=2000, repeat=5))
print(f'ciclo {a:.4f} s, sum {b:.4f} s')
print('più veloce:', 'sum' if b < a else 'ciclo')
```

## Misurare un’espressione da terminale {#timeit-terminale}
sintassi: python -m timeit -n 1000 -r 5 "espressione"
cosa: Il modulo `timeit` da riga di comando sceglie da solo quante ripetizioni fare e stampa il tempo migliore per esecuzione.
cerca: python -m timeit terminale riga di comando misurare espressione -s setup benchmark
livello: medio
prova: sintassi

Con `-s "import json"` esegui prima un’istruzione di preparazione, che non viene misurata.

```bash
python -m timeit -n 1000 -r 5 "sum(range(100))"
```

## Profilare un blocco con with {#cprofile-with}
sintassi: with cProfile.Profile() as profilo: …
cosa: Il profilatore usato come context manager registra solo ciò che accade nel blocco; `pstats.Stats` ordina e stampa le funzioni più lente.
cerca: cProfile with context manager pstats Stats sort_stats print_stats profilare blocco 3.8
livello: avanzato
da: Python 3.8
uscita: varia
vedi: py.cprofile-base

```python
import cProfile
import pstats

def lenta():
    return sum(i * i for i in range(100_000))

with cProfile.Profile() as profilo:
    lenta()
pstats.Stats(profilo).sort_stats('cumulative').print_stats(3)
```

## Salvare il profilo ed esaminarlo dopo {#cprofile-salva}
sintassi: profilo.dump_stats('file.prof')  ·  pstats.Stats('file.prof')
cosa: Un profilo si può salvare su file e analizzarlo quando vuoi; da terminale lo ottieni con `python -m cProfile -o file.prof programma.py`.
cerca: cProfile dump_stats prof file salvare profilo pstats snakeviz python -m pstats analisi
livello: avanzato
vedi: py.cprofile-with

```python
import cProfile
import pstats

profilo = cProfile.Profile()
profilo.runcall(sum, range(100_000))
profilo.dump_stats('esito.prof')
stats = pstats.Stats('esito.prof')
print(stats.total_calls > 0)
```

```uscita
True
```

## Misurare la memoria usata con tracemalloc {#tracemalloc-totale}
sintassi: tracemalloc.start()  ·  tracemalloc.get_traced_memory()
cosa: Dopo `start()` il modulo conta la memoria allocata da Python: `get_traced_memory()` restituisce i byte usati ora e il picco massimo.
cerca: tracemalloc memoria uso picco get_traced_memory byte consumo ram misurare allocazioni
concetto: debug.misura-memoria
livello: avanzato

Il tracciamento rallenta il programma: accendilo solo mentre indaghi.

```python
import tracemalloc

tracemalloc.start()
dati = [str(i) * 10 for i in range(10_000)]
corrente, picco = tracemalloc.get_traced_memory()
tracemalloc.stop()
print(corrente > 100_000, picco >= corrente)
```

```uscita
True True
```

## Trovare le righe che usano più memoria {#tracemalloc-righe}
sintassi: tracemalloc.take_snapshot().statistics('lineno')
cosa: Una «fotografia» della memoria, ordinata per riga di codice: la prima statistica è la riga che ha allocato di più.
cerca: tracemalloc snapshot statistics lineno riga memoria perdita leak top righe allocate
livello: avanzato
vedi: py.tracemalloc-totale

```python
import tracemalloc

tracemalloc.start()
dati = [str(i) * 10 for i in range(10_000)]
foto = tracemalloc.take_snapshot()
tracemalloc.stop()
riga = foto.statistics('lineno')[0]
print(riga.traceback[0].lineno, riga.size > 100_000)
```

```uscita
4 True
```

## Conoscere la memoria occupata da un oggetto {#memoria-getsizeof}
sintassi: sys.getsizeof(oggetto)
cosa: Restituisce i byte occupati dall’oggetto stesso, senza quelli degli oggetti che contiene: una lista di liste risulta «piccola» anche se non lo è.
cerca: getsizeof sys dimensione memoria byte oggetto occupa quanto pesa lista dizionario
concetto: debug.memoria-oggetto
livello: base
vedi: py.tracemalloc-totale

I valori esatti dipendono dalla versione e dal sistema: confronta, non fidarti dei numeri assoluti.

```python
import sys

vuota = []
piena = list(range(1000))
annidata = [list(range(1000))]
print(sys.getsizeof(piena) > sys.getsizeof(vuota))
print(sys.getsizeof(annidata) < sys.getsizeof(piena))
```

```uscita
True
True
```

## Risparmiare memoria con un generatore {#memoria-generatore}
sintassi: (espressione for x in iterabile)
cosa: Una lista tiene in memoria tutti i valori; un generatore li produce uno alla volta e occupa poco spazio, qualunque sia il numero di elementi.
cerca: generatore memoria lista grande risparmio lazy getsizeof milioni elementi iteratore pigro
livello: medio
vedi: py.generatore-espressione

Con un generatore puoi scorrere i dati una volta sola.

```python
import sys

lista = [n * n for n in range(1_000_000)]
generatore = (n * n for n in range(1_000_000))
print(sys.getsizeof(lista) > 1_000_000)
print(sys.getsizeof(generatore) < 500)
print(sum(generatore))
```

```uscita
True
True
333332833333500000
```

## Togliere dall’inizio con deque, non pop(0) {#prestazioni-deque}
sintassi: coda.popleft()  ·  lista.pop(0)
cosa: `list.pop(0)` sposta tutti gli elementi successivi, quindi costa tanto più la lista è lunga; `deque.popleft()` ha costo costante.
cerca: deque popleft pop(0) coda fifo complessità O(1) O(n) lista lenta rimuovere inizio
livello: medio
vedi: py.deque-coda

```python
import timeit
from collections import deque

lista = list(range(100_000))
coda = deque(lista)
a = min(timeit.repeat(lambda: lista.pop(0), number=1000, repeat=5))
b = min(timeit.repeat(lambda: coda.popleft(), number=1000, repeat=5))
print('deque almeno 10 volte più veloce:', b * 10 < a)
```

```uscita
deque almeno 10 volte più veloce: True
```

## Cercare in un insieme invece che in una lista {#prestazioni-insieme}
sintassi: valore in insieme  ·  valore in lista
cosa: `in` su una lista confronta gli elementi uno per uno (tempo proporzionale alla lunghezza), su un `set` o `dict` usa una tabella hash (tempo quasi costante).
cerca: in set lista ricerca appartenenza complessità O(1) O(n) hash velocità lookup dizionario
livello: base
vedi: py.insieme-crea

Se devi cercare molte volte negli stessi dati, converti la lista in `set` una volta sola.

```python
import timeit

lista = list(range(10_000))
insieme = set(lista)
a = min(timeit.repeat(lambda: 9_999 in lista, number=1000, repeat=5))
b = min(timeit.repeat(lambda: 9_999 in insieme, number=1000, repeat=5))
print('insieme almeno 10 volte più veloce:', b * 10 < a)
```

```uscita
insieme almeno 10 volte più veloce: True
```

## Costruire un testo grande con join {#prestazioni-join}
sintassi: ''.join(pezzi)  ·  testo += pezzo
cosa: `join` crea il testo finale in una sola operazione; ripetere `+=` in un ciclo può ricopiare il testo a ogni giro, e con molti pezzi diventa lento.
cerca: join concatenare stringhe += ciclo lento prestazioni testo grande costruire append
livello: medio
uscita: varia
vedi: py.str-join

CPython ottimizza alcuni `+=`, ma non su tutti gli interpreti: `join` è la scelta sicura.

```python
import timeit

def con_somma():
    testo = ''
    for i in range(20_000):
        testo += str(i)
    return testo

def con_join():
    return ''.join(str(i) for i in range(20_000))

print(con_somma() == con_join())
print(f'+= {timeit.timeit(con_somma, number=20):.3f} s, join {timeit.timeit(con_join, number=20):.3f} s')
```

## Memorizzare molti numeri con array {#memoria-array}
sintassi: array.array('i', numeri)
cosa: Un `array` tiene numeri dello stesso tipo in un blocco compatto (4 byte per `'i'`): occupa molto meno di una lista di interi Python.
cerca: array modulo array typecode compatto numeri memoria lista interi byte risparmio
livello: avanzato
vedi: py.memoria-getsizeof

Per calcoli su grandi tabelle di numeri NumPy è ancora più adatto.

```python
import sys
from array import array

lista = list(range(100_000))
numeri = array('i', lista)
print(numeri.itemsize, numeri[99_999])
print(sys.getsizeof(numeri) < sys.getsizeof(lista))
```

```uscita
4 99999
True
```

## Scegliere l’orologio giusto per misurare il tempo {#prestazioni-orologio}
sintassi: time.perf_counter()  ·  time.monotonic()  ·  time.process_time()  ·  time.time()
cosa: `perf_counter` per misurare durate, `monotonic` per i timeout, `process_time` per il tempo di CPU; `time.time()` serve per la data e può essere corretto dal sistema.
cerca: perf_counter monotonic process_time time.time orologio get_clock_info durata cronometro scelta
livello: avanzato
vedi: py.ricetta-misura-tempo

```python
import time

for nome in ['perf_counter', 'monotonic', 'time']:
    info = time.get_clock_info(nome)
    print(nome, info.monotonic, info.adjustable)
```

```uscita
perf_counter True False
monotonic True False
time False True
```

## Misurare quanto costano le importazioni {#prestazioni-importtime}
sintassi: python -X importtime programma.py
cosa: Stampa sull’errore standard, per ogni modulo importato, il tempo in microsecondi: trovi quali importazioni rallentano l’avvio.
cerca: importtime -X avvio lento import tempo moduli startup cli lazy import ottimizzare
livello: avanzato
prova: sintassi

Il risultato è su `stderr`: per salvarlo aggiungi `2> importazioni.txt`.

```bash
python -X importtime programma.py 2> importazioni.txt
```
