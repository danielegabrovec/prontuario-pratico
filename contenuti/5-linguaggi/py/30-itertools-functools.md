---
argomento: itertools-functools
titolo: itertools, functools, operator e contextlib
intro: Gli strumenti della libreria standard per iterare, comporre funzioni e gestire i blocchi with, oltre quelli di base.
---

## Abbinare due liste di lunghezza diversa {#itertools-zip-longest}
sintassi: itertools.zip_longest(a, b, fillvalue=valore)
cosa: Come `zip`, ma non si ferma alla lista più corta: le posizioni mancanti sono riempite con `fillvalue` (di base `None`).
cerca: zip_longest zip lunghezza diversa riempire fillvalue pareggiare liste abbinare
concetto: ciclo.abbina-lunghezze-diverse
livello: base
vedi: py.ciclo-zip

```python
from itertools import zip_longest

nomi = ['Anna', 'Marco', 'Giulia']
citta = ['Roma', 'Milano']
for nome, c in zip_longest(nomi, citta, fillvalue='?'):
    print(nome, c)
```

```uscita
Anna Roma
Marco Milano
Giulia ?
```

## Ripetere una sequenza all’infinito {#itertools-cycle}
sintassi: itertools.cycle(iterabile)
cosa: Restituisce gli elementi uno dopo l’altro e, finiti, riparte dal primo, senza mai terminare: utile per turni e colori alternati.
cerca: cycle ciclico infinito turni alternare round robin rotazione ripetere sequenza
concetto: ciclo.ripeti-infinito
livello: medio
vedi: py.itertools-islice

Fermalo con `break` o con `islice`, altrimenti il ciclo non finisce mai.

```python
from itertools import cycle

turni = cycle(['Anna', 'Marco', 'Giulia'])
for giorno in range(1, 6):
    print(giorno, next(turni))
```

```uscita
1 Anna
2 Marco
3 Giulia
4 Anna
5 Marco
```

## Ripetere un valore con itertools.repeat {#itertools-repeat}
sintassi: itertools.repeat(valore, volte)
cosa: Produce lo stesso valore `volte` volte (o all’infinito senza il secondo argomento): comodo per affiancare una costante a `map` e `zip`.
cerca: repeat ripetere valore costante map zip argomento fisso infinito
livello: medio

```python
from itertools import repeat

print(list(repeat('-', 3)))
print(list(map(pow, [2, 3, 4], repeat(2))))
```

```uscita
['-', '-', '-']
[4, 9, 16]
```

## Prendere gli elementi finché la condizione è vera {#itertools-takewhile}
sintassi: itertools.takewhile(condizione, iterabile)
cosa: Restituisce gli elementi dall’inizio e si ferma al primo che non rispetta la condizione, anche se dopo ce ne sono altri validi.
cerca: takewhile prendere finché condizione fermarsi primo falso prefisso lazy
concetto: lista.prendi-finche
livello: medio
vedi: py.itertools-dropwhile

```python
from itertools import takewhile

voti = [18, 22, 25, 9, 30]
print(list(takewhile(lambda voto: voto >= 18, voti)))
```

```uscita
[18, 22, 25]
```

## Saltare gli elementi iniziali {#itertools-dropwhile}
sintassi: itertools.dropwhile(condizione, iterabile)
cosa: Scarta gli elementi finché la condizione è vera e poi restituisce tutto il resto, senza più controllare.
cerca: dropwhile saltare scartare intestazione commenti iniziali righe vuote resto
livello: medio
vedi: py.itertools-takewhile

Dopo il primo elemento che fallisce la condizione, `dropwhile` non la valuta più.

```python
from itertools import dropwhile

righe = ['# commento', '# altro', 'Anna', '# fine', 'Marco']
print(list(dropwhile(lambda riga: riga.startswith('#'), righe)))
```

```uscita
['Anna', '# fine', 'Marco']
```

## Applicare una funzione a gruppi di argomenti {#itertools-starmap}
sintassi: itertools.starmap(funzione, iterabile_di_tuple)
cosa: Come `map`, ma ogni elemento è una tupla spacchettata negli argomenti della funzione: `starmap(f, [(1, 2)])` chiama `f(1, 2)`.
cerca: starmap map tuple spacchettare argomenti coppie funzione unpack
livello: medio

```python
from itertools import starmap

coppie = [(2, 3), (4, 2), (5, 5)]
print(list(starmap(pow, coppie)))
```

```uscita
[8, 16, 3125]
```

## Tenere gli elementi che non rispettano la regola {#itertools-filterfalse}
sintassi: itertools.filterfalse(condizione, iterabile)
cosa: È il contrario di `filter`: restituisce gli elementi per cui la condizione è falsa.
cerca: filterfalse filter scartare escludere negazione contrario condizione
livello: medio

```python
from itertools import filterfalse

valori = ['12', 'Anna', '7', 'Luca']
print(list(filterfalse(str.isdigit, valori)))
```

```uscita
['Anna', 'Luca']
```

## Filtrare con una lista di veri e falsi {#itertools-compress}
sintassi: itertools.compress(dati, selettori)
cosa: Tiene gli elementi di `dati` la cui posizione corrisponde a un valore vero in `selettori`.
cerca: compress selettori maschera booleana filtrare lista booleani mask
livello: medio

```python
from itertools import compress

nomi = ['Anna', 'Marco', 'Giulia', 'Luca']
preferiti = [True, False, True, False]
print(list(compress(nomi, preferiti)))
```

```uscita
['Anna', 'Giulia']
```

## Generare combinazioni con ripetizione {#itertools-combinazioni-ripetute}
sintassi: itertools.combinations_with_replacement(seq, k)
cosa: Come `combinations`, ma lo stesso elemento può essere scelto più volte; l’ordine non conta.
cerca: combinations_with_replacement ripetizione combinazioni multiinsieme dadi scelte
livello: medio
vedi: py.itertools-combinazioni

```python
from itertools import combinations_with_replacement

print(list(combinations_with_replacement('ABC', 2)))
```

```uscita
[('A', 'A'), ('A', 'B'), ('A', 'C'), ('B', 'B'), ('B', 'C'), ('C', 'C')]
```

## Duplicare un iteratore con tee {#itertools-tee}
sintassi: a, b = itertools.tee(iteratore, n=2)
cosa: Crea copie indipendenti di un iteratore, così puoi scorrerlo più volte; dopo `tee` non usare più l’originale.
cerca: tee duplicare iteratore copiare generatore due volte consumare riutilizzare
livello: avanzato
vedi: py.generatore-next

`tee` tiene in memoria gli elementi già letti da una copia e non dall’altra: per molti dati è meglio una lista.

```python
from itertools import tee

numeri = iter([1, 2, 3])
a, b = tee(numeri)
print(sum(a), list(b))
```

```uscita
6 [1, 2, 3]
```

## Chiamare una funzione fino al valore finale {#iter-sentinella}
sintassi: iter(funzione, sentinella)
cosa: Con due argomenti `iter` chiama la funzione a ogni giro e si ferma quando restituisce la sentinella: lo schema per leggere un file a blocchi.
cerca: iter sentinel sentinella callable leggere blocchi read lambda fino alla fine
livello: avanzato
vedi: py.io-leggi-blocchi

```python
import io

flusso = io.StringIO('abcdefghij')
for blocco in iter(lambda: flusso.read(4), ''):
    print(blocco)
```

```uscita
abcd
efgh
ij
```

## Calcolare un attributo una volta sola {#functools-cached-property}
sintassi: @functools.cached_property
cosa: Come una `property`, ma il risultato viene calcolato alla prima lettura e salvato nell’oggetto: le letture successive non rifanno il calcolo.
cerca: cached_property property cache calcolo pigro lazy attributo memorizzare oggetto
livello: medio
vedi: py.classe-property

Per rifare il calcolo cancella l’attributo con `del oggetto.nome`.

```python
from functools import cached_property

class Contatto:
    def __init__(self, nome):
        self.nome = nome

    @cached_property
    def iniziali(self):
        print('calcolo…')
        return self.nome[:2].upper()

c = Contatto('Anna')
print(c.iniziali)
print(c.iniziali)
```

```uscita
calcolo…
AN
AN
```

## Scegliere la funzione in base al tipo {#functools-singledispatch}
sintassi: @singledispatch  ·  @funzione.register
cosa: Una funzione generica con più versioni: Python sceglie quella giusta guardando il tipo del primo argomento, senza una catena di `isinstance`.
cerca: singledispatch overload sovraccarico tipo dispatch register polimorfismo funzione generica
concetto: funzione.dispatch-tipo
livello: avanzato
vedi: py.tipi-overload

```python
from functools import singledispatch

@singledispatch
def descrivi(valore):
    return f'oggetto {valore}'

@descrivi.register
def _(valore: int):
    return f'numero {valore}'

@descrivi.register
def _(valore: list):
    return f'lista di {len(valore)}'

print(descrivi(5), descrivi([1, 2]), descrivi('x'))
```

```uscita
numero 5 lista di 2 oggetto x
```

## Ordinare con una funzione di confronto {#functools-cmp-to-key}
sintassi: sorted(lista, key=functools.cmp_to_key(confronta))
cosa: Adatta una funzione a due argomenti che restituisce un numero negativo, zero o positivo all’argomento `key` di `sorted` e `sort`.
cerca: cmp_to_key confronto cmp comparatore ordinare funzione due argomenti python 2 sort
livello: avanzato
vedi: py.ordina-copia

Di solito una `key` che restituisce una tupla, come `(len(n), n)`, è più semplice.

```python
from functools import cmp_to_key

def confronta(a, b):
    if len(a) != len(b):
        return len(a) - len(b)
    return (a > b) - (a < b)

nomi = ['Marco', 'Anna', 'Luca', 'Giulia']
print(sorted(nomi, key=cmp_to_key(confronta)))
```

```uscita
['Anna', 'Luca', 'Marco', 'Giulia']
```

## Estrarre campi con itemgetter {#operator-itemgetter}
sintassi: operator.itemgetter(chiave, …)
cosa: Crea una funzione che legge uno o più elementi con `[…]`: da usare come `key` di `sorted`, `min` e `max`, o per estrarre campi.
cerca: itemgetter operator chiave ordinare estrarre campi tuple dizionario key sorted
livello: base
vedi: py.ricetta-ordina-campo

Con più chiavi restituisce una tupla.

```python
from operator import itemgetter

contatti = [('Anna', 'Roma'), ('Marco', 'Milano'), ('Giulia', 'Torino')]
print(sorted(contatti, key=itemgetter(1)))
persona = {'nome': 'Anna', 'citta': 'Roma', 'eta': 35}
print(itemgetter('nome', 'citta')(persona))
```

```uscita
[('Marco', 'Milano'), ('Anna', 'Roma'), ('Giulia', 'Torino')]
('Anna', 'Roma')
```

## Ordinare oggetti per attributo con attrgetter {#operator-attrgetter}
sintassi: operator.attrgetter('attributo', …)
cosa: Crea una funzione che legge uno o più attributi di un oggetto: è l’equivalente di `itemgetter` per classi e dataclass.
cerca: attrgetter operator attributo ordinare oggetti dataclass classi key sorted
livello: base

```python
from dataclasses import dataclass
from operator import attrgetter

@dataclass
class Contatto:
    nome: str
    citta: str

contatti = [Contatto('Marco', 'Milano'), Contatto('Anna', 'Roma')]
print([c.nome for c in sorted(contatti, key=attrgetter('nome'))])
print(attrgetter('nome', 'citta')(contatti[0]))
```

```uscita
['Anna', 'Marco']
('Marco', 'Milano')
```

## Chiamare un metodo per nome con methodcaller {#operator-methodcaller}
sintassi: operator.methodcaller('metodo', argomenti…)
cosa: Crea una funzione che chiama un metodo con quel nome sull’oggetto ricevuto: va bene con `map` e `sorted`.
cerca: methodcaller operator metodo per nome map chiamare metodo stringa lambda
livello: medio

```python
from operator import methodcaller

print(list(map(methodcaller('strip'), ['  anna ', 'MARCO '])))
print(list(map(methodcaller('capitalize'), ['anna', 'MARCO'])))
print(methodcaller('split', ',')('a,b'))
```

```uscita
['anna', 'MARCO']
['Anna', 'Marco']
['a', 'b']
```

## Usare gli operatori come funzioni {#operator-funzioni}
sintassi: operator.add  ·  operator.mul  ·  operator.contains  ·  operator.neg
cosa: Il modulo `operator` offre ogni operatore come funzione: si passano a `reduce`, `map` e `accumulate` al posto di una `lambda`.
cerca: operator add mul sub contains neg funzione operatore reduce map lambda
livello: medio

```python
import operator
from functools import reduce

numeri = [2, 3, 4]
print(reduce(operator.mul, numeri))
print(list(map(operator.add, numeri, [10, 20, 30])))
print(operator.contains(numeri, 3), operator.neg(5))
```

```uscita
24
[12, 23, 34]
True -5
```

## Aprire un numero variabile di risorse {#contextlib-exitstack}
sintassi: with ExitStack() as pila: pila.enter_context(risorsa)
cosa: `ExitStack` apre quante risorse vuoi dentro un solo `with` e le chiude tutte alla fine, anche se una apertura va male a metà.
cerca: ExitStack enter_context più file contemporaneamente with dinamico risorse numero variabile
livello: avanzato

```python
from contextlib import ExitStack
from pathlib import Path

nomi = ['a.txt', 'b.txt', 'c.txt']
with ExitStack() as pila:
    aperti = [pila.enter_context(open(n, 'w', encoding='utf-8')) for n in nomi]
    for i, f in enumerate(aperti):
        f.write(f'file {i}')
print([Path(n).read_text(encoding='utf-8') for n in nomi])
```

```uscita
['file 0', 'file 1', 'file 2']
```

## Registrare azioni di pulizia con callback {#contextlib-callback}
sintassi: pila.callback(funzione, argomenti…)
cosa: Le funzioni registrate con `callback` partono all’uscita dal blocco, in ordine inverso a quello di registrazione, come i `finally` annidati.
cerca: ExitStack callback pulizia cleanup finally ordine inverso registrare azione uscita
livello: avanzato
vedi: py.contextlib-exitstack

```python
from contextlib import ExitStack

with ExitStack() as pila:
    pila.callback(print, 'chiudo la connessione')
    pila.callback(print, 'cancello i temporanei')
    print('lavoro')
```

```uscita
lavoro
cancello i temporanei
chiudo la connessione
```

## Cambiare cartella per un blocco con chdir {#contextlib-chdir}
sintassi: with contextlib.chdir(percorso): …
cosa: Entra in una cartella per la durata del blocco e, uscendo, ripristina quella di prima, anche in caso di errore.
cerca: chdir cartella corrente cambiare directory os.chdir temporaneo contesto 3.11 cwd
concetto: processo.cambia-cartella
livello: medio
da: Python 3.11
vedi: py.pathlib-cartella-corrente

Cambia la cartella dell’intero processo: attento con i thread.

```python
from contextlib import chdir
from pathlib import Path

Path('dati').mkdir()
with chdir('dati'):
    print(Path.cwd().name)
print(Path('dati').exists())
```

```uscita
dati
True
```

## Usare un with facoltativo con nullcontext {#contextlib-nullcontext}
sintassi: contextlib.nullcontext(valore)
cosa: È un context manager che non fa nulla: permette di scrivere un solo `with` anche quando la risorsa (un lock, un file) può mancare.
cerca: nullcontext facoltativo opzionale with lock niente condizionale contesto vuoto
livello: avanzato

```python
from contextlib import nullcontext
from threading import Lock

def esegui(blocco=None):
    with blocco if blocco else nullcontext():
        print('lavoro', 'con blocco' if blocco else 'senza blocco')

esegui()
esegui(Lock())
```

```uscita
lavoro senza blocco
lavoro con blocco
```

## Usare un context manager come decoratore {#contextlib-decorator}
sintassi: class Nome(contextlib.ContextDecorator): …
cosa: Una classe che eredita da `ContextDecorator` funziona sia come `with` sia come decoratore: il blocco `with` avvolge ogni chiamata della funzione.
cerca: ContextDecorator decoratore context manager with funzione avvolgere contextmanager decorator
livello: avanzato
vedi: py.decoratore-contesto-classe

La stessa classe vale anche come `with Misura():`. Anche i context manager creati con `@contextmanager` funzionano da decoratori.

```python
from contextlib import ContextDecorator

class Misura(ContextDecorator):
    def __enter__(self):
        print('inizio')

    def __exit__(self, *errore):
        print('fine')

@Misura()
def lavora():
    print('lavoro')

lavora()
```

```uscita
inizio
lavoro
fine
```

## Catturare ciò che va sull’errore standard {#contextlib-redirect-stderr}
sintassi: with contextlib.redirect_stderr(buffer): …
cosa: Per la durata del blocco ciò che viene scritto su `sys.stderr` finisce nel buffer indicato: utile nei test e per nascondere messaggi.
cerca: redirect_stderr stderr catturare errori buffer StringIO nascondere messaggi test
livello: avanzato
vedi: py.contextlib-redirect-stdout

```python
import contextlib
import io
import sys

errori = io.StringIO()
with contextlib.redirect_stderr(errori):
    print('avviso', file=sys.stderr)
print(repr(errori.getvalue()))
```

```uscita
'avviso\n'
```
