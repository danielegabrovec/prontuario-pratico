---
argomento: debug
titolo: Debug, log e misure
intro: print con f-string, pdb, logging, avvisi, timeit e cProfile.
---

## Controllare un valore con print per il debug {#debug-fstring-uguale}
sintassi: print(f'{variabile=}')
cosa: Il modo più rapido per controllare una variabile con `print`: scrive il nome e il valore, senza etichette scritte a mano.
cerca: print debug controllo variabile stampare valore repr !r ispezione rapida console.log
concetto: debug.stampa-valore
livello: base
da: Python 3.8
vedi: py.fstring-debug, py.debug-breakpoint

Il valore è mostrato con `repr`: le stringhe hanno gli apici e gli a capo si vedono come `\n`, utile per distinguere `'3'` da `3`.

```python
totale = 42
nome = 'Anna'
codice = '3\n'
print(f'{totale=}')
print(f'{nome=} {codice=}')
```

```uscita
totale=42
nome='Anna' codice='3\n'
```

## Ispezionare un oggetto {#debug-ispeziona}
sintassi: vars(oggetto) · dir(oggetto) · type(oggetto) · hasattr(oggetto, 'nome')
cosa: `vars` restituisce gli attributi come dizionario, `dir` elenca tutti i nomi disponibili, `type` dà la classe.
cerca: vars dir type hasattr ispezionare attributi oggetto introspezione inspect
concetto: debug.ispeziona
livello: base

Nel REPL `help(oggetto)` mostra la documentazione.

```python
class Contatto:
    def __init__(self, nome, citta):
        self.nome = nome
        self.citta = citta

anna = Contatto('Anna', 'Roma')
print(vars(anna))
print(type(anna).__name__, hasattr(anna, 'nome'))
print([n for n in dir(anna) if not n.startswith('_')])
```

```uscita
{'nome': 'Anna', 'citta': 'Roma'}
Contatto True
['citta', 'nome']
```

## Fermare il programma con breakpoint() {#debug-breakpoint}
sintassi: breakpoint()
cosa: Ferma l’esecuzione in quel punto e apre il debugger `pdb` nel terminale, dove puoi guardare le variabili e proseguire a passi.
cerca: breakpoint pdb debugger fermare esecuzione punto interruzione PYTHONBREAKPOINT
concetto: debug.breakpoint
livello: base
prova: fermo
vedi: py.debug-pdb-comandi

Con la variabile d’ambiente `PYTHONBREAKPOINT=0` tutti i `breakpoint()` vengono ignorati.

```python
def dividi(a, b):
    breakpoint()
    return a / b

print(dividi(10, 2))
```

## Muoversi dentro pdb {#debug-pdb-comandi}
sintassi: python -m pdb programma.py
cosa: In `pdb` si usa la tastiera: `n` esegue la riga, `s` entra nella funzione, `c` prosegue, `p espressione` stampa, `l` mostra il codice, `q` esce.
cerca: pdb comandi step next continue debugger terminale post-mortem
livello: medio
prova: fermo
vedi: py.debug-breakpoint

Con `python -m pdb` il debugger parte dall’inizio; se il programma va in errore si ferma sul punto del guasto (post-mortem).

```bash
python -m pdb app.py
```

## Scrivere messaggi di log con livelli {#logging-base}
sintassi: logging.basicConfig(level=…, format=…)  ·  logging.info('messaggio')
cosa: I livelli, dal più leggero, sono `DEBUG`, `INFO`, `WARNING`, `ERROR`, `CRITICAL`: `level` sceglie da quale in su registrare.
cerca: logging basicConfig livelli debug info warning error critical log format
concetto: debug.log-livelli
livello: base
vedi: py.logging-logger, py.logging-formato, py.logging-console-file, py.logging-dictconfig

Il livello predefinito è `WARNING`; senza `stream` i messaggi vanno sull’errore standard.

```python
import logging
import sys

logging.basicConfig(stream=sys.stdout, level=logging.INFO, format='%(levelname)s: %(message)s')
logging.debug('non appare')
logging.info('avvio')
logging.warning('attenzione')
logging.error('errore')
```

```uscita
INFO: avvio
WARNING: attenzione
ERROR: errore
```

## Usare un logger con il nome del modulo {#logging-logger}
sintassi: logger = logging.getLogger(__name__)
cosa: Ogni modulo prende il suo logger con `getLogger(__name__)`: i messaggi portano il nome del modulo e si possono filtrare per modulo.
cerca: getLogger logger __name__ modulo nome gerarchia handler libreria
livello: medio
vedi: py.logging-base

Nelle librerie crea il logger ma lascia la configurazione (`basicConfig`) all’applicazione.

```python
import logging
import sys

logging.basicConfig(stream=sys.stdout, level=logging.INFO, format='%(levelname)s:%(name)s:%(message)s')
logger = logging.getLogger(__name__)
logger.info('contatto salvato')
```

```uscita
INFO:__main__:contatto salvato
```

## Scrivere i log su file {#logging-file}
sintassi: logging.basicConfig(filename='app.log', encoding='utf-8', …)
cosa: Con `filename` i messaggi vanno in un file invece che a video; ogni esecuzione aggiunge in fondo, salvo `filemode='w'`.
cerca: logging file filename log su file salvare registro app.log filemode
concetto: debug.log-file
livello: base
da: Python 3.9
vedi: py.logging-rotazione

```python
import logging
from pathlib import Path

logging.basicConfig(filename='app.log', encoding='utf-8', level=logging.INFO,
                    format='%(levelname)s %(message)s')
logging.info('programma avviato')
logging.warning('disco quasi pieno')
print(Path('app.log').read_text(encoding='utf-8'), end='')
```

```uscita
INFO programma avviato
WARNING disco quasi pieno
```

## Registrare un’eccezione con la traccia {#logging-eccezione}
sintassi: logging.exception('messaggio')
cosa: Dentro un `except`, `logging.exception` scrive il messaggio al livello `ERROR` e aggiunge la traccia dello stack: niente da formattare a mano.
cerca: logging exception traceback errore log traccia stack except registrare
livello: medio
vedi: py.eccezione-traccia, py.logging-exc-info

Qui il log va in un buffer di testo per mostrarne la prima e l’ultima riga.

```python
import io
import logging

flusso = io.StringIO()
logging.basicConfig(stream=flusso, format='%(levelname)s: %(message)s')
try:
    1 / 0
except ZeroDivisionError:
    logging.exception('calcolo fallito')
righe = flusso.getvalue().splitlines()
print(righe[0], '|', righe[-1])
```

```uscita
ERROR: calcolo fallito | ZeroDivisionError: division by zero
```

## Vedere gli avvisi del linguaggio {#debug-avvisi}
sintassi: warnings.warn('testo', Categoria)   ·   python -W error   ·   python -X dev
cosa: `warnings` segnala usi sconsigliati senza fermare il programma; con `-W error` diventano eccezioni e con `-X dev` si attivano controlli extra.
cerca: warnings warn DeprecationWarning avvisi -W -X dev errori obsoleto
concetto: debug.avvisi
livello: medio
vedi: py.warnings-filtro, py.warnings-deprecated

`DeprecationWarning` di norma è nascosto fuori dai test: lanciando `python -W default` lo vedi.

```python
import warnings

with warnings.catch_warnings(record=True) as avvisi:
    warnings.simplefilter('always')
    warnings.warn('funzione obsoleta', DeprecationWarning)
print(avvisi[0].category.__name__, avvisi[0].message)
```

```uscita
DeprecationWarning funzione obsoleta
```

## Misurare il tempo di un pezzo di codice {#timeit-base}
sintassi: timeit.timeit('espressione', number=ripetizioni)
cosa: `timeit` esegue il codice molte volte e restituisce i secondi totali, con meno disturbi di una misura singola; per un blocco intero usa `time.perf_counter()`.
cerca: timeit tempo misurare prestazioni benchmark perf_counter durata secondi velocità
concetto: debug.misura-pezzo
livello: medio
uscita: varia
vedi: py.timeit-confronta

Per confrontare due versioni, misura entrambe con lo stesso `number` e guarda il valore più basso di `timeit.repeat`.

```python
import timeit

secondi = timeit.timeit('sum(range(100))', number=10_000)
print(f'{secondi:.3f} secondi per 10000 esecuzioni')
```

## Trovare le parti lente con cProfile {#cprofile-base}
sintassi: cProfile.Profile().runcall(funzione)  ·  python -m cProfile -s cumulative app.py
cosa: Il profilatore conta quante volte e per quanto tempo è eseguita ogni funzione: mostra dove il programma passa il tempo.
cerca: cProfile profilo profiler pstats lento collo di bottiglia ottimizzare cumulative
concetto: debug.profila
livello: avanzato
uscita: varia
vedi: py.cprofile-with, py.cprofile-salva

`sort_stats('cumulative')` ordina per tempo totale, comprese le funzioni chiamate.

```python
import cProfile
import pstats

def lenta():
    return sum(i * i for i in range(100_000))

profilo = cProfile.Profile()
profilo.runcall(lenta)
pstats.Stats(profilo).sort_stats('cumulative').print_stats(3)
```
