---
argomento: decoratori
titolo: Decoratori e context manager
intro: Decoratori di funzione e di classe, con argomenti, lru_cache, e context manager con classe o contextlib.
---

## Scrivere un decoratore di funzione {#decoratore-base}
sintassi: def decoratore(funzione): … return interna  ·  @decoratore
cosa: Un decoratore è una funzione che riceve una funzione e ne restituisce una nuova che aggiunge qualcosa prima o dopo la chiamata.
cerca: decorator decoratore @ wrapper avvolgere funzione aggiungere comportamento log
livello: medio
vedi: py.decoratore-wraps, py.decoratore-argomenti

`@nome` sopra una `def` equivale a scrivere `funzione = nome(funzione)` dopo la definizione.

```python
from functools import wraps

def registra_chiamate(funzione):
    @wraps(funzione)
    def interna(*args, **kwargs):
        print(f'chiamo {funzione.__name__}{args}')
        return funzione(*args, **kwargs)
    return interna

@registra_chiamate
def somma(a, b):
    return a + b

print(somma(2, 3))
```

```uscita
chiamo somma(2, 3)
5
```

## Conservare nome e docstring con functools.wraps {#decoratore-wraps}
sintassi: @functools.wraps(funzione)
cosa: Senza `wraps` la funzione decorata perde nome e documentazione e diventa quella interna; `wraps` li copia dall’originale.
cerca: wraps functools __name__ __doc__ metadati decoratore nome perso help
livello: medio
vedi: py.decoratore-base

```python
from functools import wraps

def uno():
    """Documenta uno."""

def senza(f):
    return lambda: f()

def con(f):
    return wraps(f)(lambda: f())

print(senza(uno).__name__, senza(uno).__doc__)
print(con(uno).__name__, con(uno).__doc__)
```

```uscita
<lambda> None
uno Documenta uno.
```

## Passare argomenti a un decoratore {#decoratore-argomenti}
sintassi: def decoratore(argomento): def interno(funzione): … return interno
cosa: Per scrivere `@ripeti(3)` serve un livello in più: la funzione esterna riceve gli argomenti e restituisce il vero decoratore.
cerca: decoratore con parametri argomenti tre livelli factory @ripeti fabbrica
livello: avanzato
vedi: py.decoratore-base

```python
from functools import wraps

def ripeti(volte):
    def decoratore(funzione):
        @wraps(funzione)
        def interna(*args, **kwargs):
            return [funzione(*args, **kwargs) for _ in range(volte)]
        return interna
    return decoratore

@ripeti(3)
def saluta(nome):
    return f'Ciao {nome}'

print(saluta('Anna'))
```

```uscita
['Ciao Anna', 'Ciao Anna', 'Ciao Anna']
```

## Usare una classe come decoratore {#decoratore-classe}
sintassi: class Decoratore: def __init__(self, funzione): … def __call__(self, *args): …
cosa: Se una classe ha `__init__(funzione)` e `__call__`, `@Classe` funziona come decoratore e l’oggetto può tenere uno stato, come un contatore.
cerca: decoratore classe __call__ stato contatore callable oggetto richiamabile
livello: avanzato
vedi: py.decoratore-base

```python
class ContaChiamate:
    def __init__(self, funzione):
        self.funzione = funzione
        self.chiamate = 0

    def __call__(self, *args, **kwargs):
        self.chiamate += 1
        return self.funzione(*args, **kwargs)

@ContaChiamate
def saluta():
    return 'ciao'

print(saluta(), saluta(), saluta.chiamate)
```

```uscita
ciao ciao 2
```

## Applicare più decoratori insieme {#decoratore-impilati}
sintassi: @esterno  @interno  def funzione(): …
cosa: Con più decoratori impilati si applica prima quello più vicino alla `def` e poi, a ritroso, gli altri.
cerca: decoratori multipli impilati ordine applicazione stack più decoratori
livello: avanzato

```python
def tra_parentesi(funzione):
    return lambda: f'({funzione()})'

def tra_stelle(funzione):
    return lambda: f'*{funzione()}*'

@tra_stelle
@tra_parentesi
def nome():
    return 'Anna'

print(nome())
```

```uscita
*(Anna)*
```

## Registrare funzioni con un decoratore {#decoratore-registro}
sintassi: def registra(funzione): registro[nome] = funzione; return funzione
cosa: Un decoratore può limitarsi a salvare la funzione in un dizionario e restituirla identica: lo schema dei comandi, delle rotte e dei plugin.
cerca: registro registry plugin comandi rotte dizionario decoratore dispatch
livello: avanzato

```python
comandi = {}

def comando(nome):
    def registra(funzione):
        comandi[nome] = funzione
        return funzione
    return registra

@comando('saluta')
def saluta():
    return 'ciao'

print(sorted(comandi), comandi['saluta']())
```

```uscita
['saluta'] ciao
```

## Memorizzare i risultati con lru_cache {#decoratore-lru-cache}
sintassi: @functools.lru_cache(maxsize=128)
cosa: `lru_cache` ricorda gli ultimi `maxsize` risultati; `cache_info()` mostra successi e fallimenti, `cache_clear()` svuota la memoria.
cerca: lru_cache cache memoizzazione cache_info cache_clear maxsize functools velocizzare
concetto: funzione.memoizza
livello: medio
vedi: py.fn-memoizza

Gli argomenti devono essere hashable; con `maxsize=None` la memoria cresce senza limite.

```python
from functools import lru_cache

@lru_cache(maxsize=128)
def quadrato(n):
    print(f'calcolo {n}')
    return n * n

print(quadrato(4), quadrato(4))
print(quadrato.cache_info())
quadrato.cache_clear()
```

```uscita
calcolo 4
16 16
CacheInfo(hits=1, misses=1, maxsize=128, currsize=1)
```

## Scrivere un context manager con una classe {#decoratore-contesto-classe}
sintassi: class Nome: def __enter__(self): … def __exit__(self, tipo, valore, traceback): …
cosa: `__enter__` gira all’ingresso nel `with` e il suo risultato va dopo `as`; `__exit__` gira all’uscita, anche con un errore, che puoi sopprimere restituendo `True`.
cerca: context manager __enter__ __exit__ with classe risorsa pulizia protocollo
livello: medio
vedi: py.decoratore-contesto-generatore, py.eccezione-risorsa

```python
class Sezione:
    def __enter__(self):
        print('inizio')
        return self

    def __exit__(self, tipo, valore, traceback):
        print('fine', 'con errore' if tipo else 'senza errori')
        return False

with Sezione():
    print('lavoro')
```

```uscita
inizio
lavoro
fine senza errori
```

## Scrivere un context manager con contextlib {#decoratore-contesto-generatore}
sintassi: @contextlib.contextmanager  def nome(): … yield valore … 
cosa: Un generatore con un solo `yield` diventa un context manager: il codice prima dello `yield` è l’ingresso, quello dopo l’uscita (metti `try/finally` per le pulizie).
cerca: contextmanager contextlib generatore yield with risorsa semplice decoratore
livello: medio
vedi: py.decoratore-contesto-classe

```python
from contextlib import contextmanager

@contextmanager
def sezione(nome):
    print(f'entro in {nome}')
    try:
        yield nome.upper()
    finally:
        print(f'esco da {nome}')

with sezione('rubrica') as titolo:
    print(titolo)
```

```uscita
entro in rubrica
RUBRICA
esco da rubrica
```

## Catturare ciò che stampa un blocco {#contextlib-redirect-stdout}
sintassi: with contextlib.redirect_stdout(buffer): …
cosa: Dentro il blocco tutto quello che `print` scrive va nel buffer indicato invece che a video: utile per testare funzioni che stampano.
cerca: redirect_stdout catturare output print buffer StringIO stdout test contextlib
livello: avanzato

```python
import io
from contextlib import redirect_stdout

buffer = io.StringIO()
with redirect_stdout(buffer):
    print('catturato')
print(repr(buffer.getvalue()))
```

```uscita
'catturato\n'
```
