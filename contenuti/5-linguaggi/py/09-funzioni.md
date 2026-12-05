---
argomento: funzioni
titolo: Funzioni
intro: Definire funzioni, parametri di ogni tipo, lambda, chiusure e ricorsione.
---

## Definire una funzione {#fn-def}
sintassi: def nome(parametri): … return valore
cosa: `def` crea una funzione con un nome; `return` restituisce il risultato. Senza `return` la funzione restituisce `None`.
cerca: def funzione definire function metodo return chiamata procedura
concetto: funzione.definisci
livello: base

```python
def saluta(nome):
    return f'Ciao, {nome}!'

print(saluta('Anna'))
```

```uscita
Ciao, Anna!
```

## Restituire più valori {#fn-restituisci-piu}
sintassi: return a, b
cosa: Una funzione restituisce una tupla; chi la chiama può scompattarla direttamente in più variabili.
cerca: restituire più valori tupla return multiplo coppia scompattare unpacking
concetto: funzione.restituisci-piu
livello: base

```python
def minimo_massimo(numeri):
    return min(numeri), max(numeri)

piccolo, grande = minimo_massimo([4, 9, 2])
print(piccolo, grande)
```

```uscita
2 9
```

## Dare un valore predefinito a un parametro {#fn-default}
sintassi: def f(a, b=valore):
cosa: Un parametro con `=` è facoltativo: se il chiamante non lo passa, usa il valore predefinito. I parametri senza valore vanno prima.
cerca: default predefinito parametro opzionale facoltativo valore di default argomento
concetto: funzione.parametri-predefiniti
livello: base

```python
def saluta(nome, saluto='Ciao'):
    return f'{saluto}, {nome}!'

print(saluta('Anna'))
print(saluta('Anna', 'Buongiorno'))
```

```uscita
Ciao, Anna!
Buongiorno, Anna!
```

## Evitare il predefinito modificabile {#fn-default-mutabile}
sintassi: def f(x, elenco=None): if elenco is None: elenco = []
cosa: Il valore predefinito è creato una sola volta, alla definizione: una lista `[]` come predefinito si accumula tra le chiamate. Usa `None`.
cerca: default mutabile lista condivisa bug trappola mutable default argument None
livello: medio
vedi: py.fn-default

```python
def aggiungi(voce, elenco=[]):
    elenco.append(voce)
    return elenco

print(aggiungi('a'), aggiungi('b'))

def aggiungi_ok(voce, elenco=None):
    if elenco is None:
        elenco = []
    elenco.append(voce)
    return elenco

print(aggiungi_ok('a'), aggiungi_ok('b'))
```

```uscita
['a', 'b'] ['a', 'b']
['a'] ['b']
```

## Passare gli argomenti per nome {#fn-nominati}
sintassi: funzione(parametro=valore)
cosa: Nella chiamata puoi indicare il nome del parametro: l’ordine non conta e il codice è più leggibile.
cerca: keyword arguments argomenti con nome nominati ordine parametri chiamata
concetto: funzione.parametri-nominati
livello: base

```python
def crea_contatto(nome, citta, preferito=False):
    return f'{nome} ({citta}) preferito={preferito}'

print(crea_contatto(citta='Roma', nome='Anna', preferito=True))
```

```uscita
Anna (Roma) preferito=True
```

## Accettare un numero variabile di argomenti {#fn-args}
sintassi: def f(*argomenti):
cosa: Un parametro con `*` raccoglie tutti gli argomenti posizionali in più in una tupla, anche nessuno.
cerca: args varargs argomenti variabili numero variabile tupla asterisco parametri
concetto: funzione.parametri-variabili
livello: base

```python
def somma(*numeri):
    return sum(numeri)

print(somma(1, 2, 3), somma())
```

```uscita
6 0
```

## Accettare argomenti con nome a piacere {#fn-kwargs}
sintassi: def f(**opzioni):
cosa: Un parametro con `**` raccoglie in un dizionario tutti gli argomenti con nome non previsti.
cerca: kwargs keyword arguments dizionario opzioni doppio asterisco argomenti nominati variabili
livello: medio
vedi: py.tipi-unpack-kwargs

```python
def scheda(**campi):
    for chiave, valore in campi.items():
        print(f'{chiave}: {valore}')

scheda(nome='Anna', citta='Roma')
```

```uscita
nome: Anna
citta: Roma
```

## Passare una lista o un dizionario come argomenti {#fn-spacchetta}
sintassi: funzione(*sequenza) · funzione(**dizionario)
cosa: Nella chiamata `*` spacchetta una sequenza in argomenti posizionali e `**` un dizionario in argomenti con nome.
cerca: unpacking spacchettare argomenti asterisco lista dizionario chiamata spread
livello: medio

```python
def area(base, altezza):
    return base * altezza

misure = (3, 4)
dati = {'base': 5, 'altezza': 2}
print(area(*misure), area(**dati))
```

```uscita
12 10
```

## Imporre parametri solo con nome {#fn-solo-nominali}
sintassi: def f(a, *, b):
cosa: I parametri dopo un `*` da solo devono essere passati per nome: rende chiare le chiamate con più opzioni.
cerca: keyword-only solo nominali asterisco parametri obbligo nome chiamata chiara
livello: medio

```python
def arrotonda(valore, *, cifre=2):
    return round(valore, cifre)

print(arrotonda(3.14159, cifre=3))
try:
    arrotonda(3.14159, 3)
except TypeError as errore:
    print(errore)
```

```uscita
3.142
arrotonda() takes 1 positional argument but 2 were given
```

## Imporre parametri solo posizionali {#fn-solo-posizionali}
sintassi: def f(a, b, /)
cosa: I parametri prima di una `/` non si possono passare per nome: il nome interno resta libero di cambiare senza rompere il codice.
cerca: positional-only solo posizionali barra slash parametri nome interno
livello: avanzato
da: Python 3.8

```python
def doppio(x, /):
    return x * 2

print(doppio(4))
try:
    doppio(x=4)
except TypeError as errore:
    print('Errore:', type(errore).__name__)
```

```uscita
8
Errore: TypeError
```

## Scrivere una funzione senza nome con lambda {#fn-lambda}
sintassi: lambda parametri: espressione
cosa: Una `lambda` è una funzione di una sola espressione: serve per piccole funzioni passate subito, come la chiave di `sorted`.
cerca: lambda anonima funzione senza nome espressione callback key inline
concetto: funzione.anonima
livello: base

```python
quadrato = lambda x: x * x
print(quadrato(5))

nomi = ['Marco', 'anna', 'Giulia']
print(sorted(nomi, key=lambda n: n.lower()))
```

```uscita
25
['anna', 'Giulia', 'Marco']
```

## Passare una funzione come argomento {#fn-come-valore}
sintassi: applica(funzione, valori)
cosa: Le funzioni sono valori: si assegnano a variabili, si mettono in liste e si passano ad altre funzioni, scrivendo il nome senza parentesi.
cerca: callback funzione come argomento higher order passare funzione parametro first-class
concetto: funzione.passa-funzione
livello: base

```python
def applica(funzione, valori):
    return [funzione(v) for v in valori]

print(applica(str.upper, ['a', 'b']))
print(applica(len, ['ciao', 'io']))
```

```uscita
['A', 'B']
[4, 2]
```

## Creare una funzione che ricorda dei valori {#fn-closure}
sintassi: def esterna(): x = 0; def interna(): nonlocal x; …; return interna
cosa: Una funzione interna conserva le variabili della funzione che l’ha creata, anche dopo il suo ritorno. `nonlocal` permette di modificarle.
cerca: closure chiusura nonlocal contatore funzione interna stato fabbrica
concetto: funzione.chiusura
livello: medio

```python
def contatore():
    totale = 0

    def incrementa():
        nonlocal totale
        totale += 1
        return totale

    return incrementa

conta = contatore()
print(conta(), conta(), conta())
```

```uscita
1 2 3
```

## Modificare una variabile globale {#fn-global}
sintassi: global nome
cosa: Senza `global`, assegnare dentro una funzione crea una variabile locale. Con `global` modifichi quella del modulo.
cerca: global variabile globale scope ambito UnboundLocalError modificare esterna
livello: medio

Le variabili globali rendono il codice difficile da seguire: se puoi, passa un parametro e restituisci il risultato.

```python
visite = 0

def registra():
    global visite
    visite += 1

registra()
registra()
print(visite)
```

```uscita
2
```

## Documentare e annotare una funzione {#fn-documenta}
sintassi: def f(a: tipo) -> tipo: """Descrizione."""
cosa: La docstring spiega che cosa fa la funzione; le annotazioni indicano tipi di parametri e risultato, senza controlli a runtime.
cerca: docstring annotazioni tipi return documentazione help hint funzione __doc__
livello: base
vedi: py.hint-base

```python
def totale(prezzi: list[float], sconto: float = 0) -> float:
    """Somma i prezzi e toglie lo sconto."""
    return sum(prezzi) - sconto

print(totale([10.0, 5.5], 2))
print(totale.__doc__)
```

```uscita
13.5
Somma i prezzi e toglie lo sconto.
```

## Scrivere una funzione ricorsiva {#fn-ricorsione}
sintassi: def f(n): if caso_base: return …; return f(n - 1)
cosa: Una funzione che richiama se stessa deve avere un caso base che la ferma; Python limita la profondità a circa 1000 chiamate.
cerca: ricorsione ricorsiva fattoriale caso base RecursionError ricorsivo profondità
concetto: funzione.ricorsione
livello: base

```python
def fattoriale(n):
    if n <= 1:
        return 1
    return n * fattoriale(n - 1)

print(fattoriale(5))
```

```uscita
120
```

## Memorizzare i risultati di una funzione {#fn-memoizza}
sintassi: @functools.cache
cosa: Il decoratore `cache` ricorda i risultati per ogni gruppo di argomenti: una stessa chiamata non viene ricalcolata.
cerca: cache memoize lru_cache memoizzare funzioni pure fibonacci velocizzare functools
concetto: funzione.memoizza
livello: medio
da: Python 3.9
vedi: py.decoratore-lru-cache

Gli argomenti devono essere hashable: niente liste o dizionari. `cache` non ha limite di memoria: con tanti argomenti diversi usa `lru_cache(maxsize=…)`.

```python
from functools import cache

@cache
def fibonacci(n):
    return n if n < 2 else fibonacci(n - 1) + fibonacci(n - 2)

print(fibonacci(80))
```

```uscita
23416728348467685
```

## Comporre più funzioni in una {#fn-componi}
sintassi: reduce(lambda acc, f: f(acc), funzioni, valore)
cosa: Applica in fila più funzioni, passando a ciascuna il risultato della precedente: la composizione si scrive con `reduce`.
cerca: composizione compose pipe catena funzioni reduce pipeline trasformazioni
concetto: funzione.composizione
livello: avanzato

```python
from functools import reduce

def componi(*funzioni):
    return lambda x: reduce(lambda acc, f: f(acc), funzioni, x)

pulisci = componi(str.strip, str.lower, str.title)
print(pulisci('  ANNA bianchi '))
```

```uscita
Anna Bianchi
```

## Fissare alcuni argomenti con partial {#fn-partial}
sintassi: functools.partial(funzione, argomento=valore)
cosa: Crea una nuova funzione con alcuni argomenti già riempiti, utile come callback con parametri fissi.
cerca: partial applicazione parziale functools argomenti fissi callback currying
concetto: funzione.applicazione-parziale
livello: medio

```python
from functools import partial

def potenza(base, esponente):
    return base ** esponente

quadrato = partial(potenza, esponente=2)
print(quadrato(7))
```

```uscita
49
```
