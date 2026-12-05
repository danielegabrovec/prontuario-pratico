---
argomento: pattern-matching
titolo: match e case a fondo
intro: Tutti i tipi di pattern di match/case: nomi, sequenze, mappe, classi, dataclass, as, alternative e casi d’uso reali.
---

## Catturare il valore in una variabile {#match-cattura}
sintassi: case nome: …  ·  case nome if condizione: …
cosa: Un nome semplice in un `case` corrisponde a qualunque valore e lo salva nella variabile; con una guardia `if` scegli quando vale.
cerca: match case cattura variabile nome guardia if capture pattern wildcard valore 3.10
livello: base
da: Python 3.10
vedi: py.cond-match

Un nome semplice corrisponde sempre: mettilo come ultimo `case`, altrimenti Python segnala un errore di sintassi.

```python
def descrivi(valore):
    match valore:
        case 0:
            return 'zero'
        case n if n < 0:
            return f'negativo {n}'
        case n:
            return f'positivo {n}'

print(descrivi(0), descrivi(-4), descrivi(9))
```

```uscita
zero negativo -4 positivo 9
```

## Confrontare con costanti usando il punto {#match-costanti}
sintassi: case Classe.COSTANTE: …
cosa: Un nome con il punto (`Gruppo.AMICI`) è letto come valore da confrontare, non come variabile da riempire: così si usano Enum e costanti di un modulo.
cerca: match case enum costante nome con punto dotted valore confronto pattern
livello: medio
da: Python 3.10
vedi: py.enum-base

Un nome senza il punto (`AMICI`) sarebbe invece una cattura.

```python
from enum import Enum

class Gruppo(Enum):
    FAMIGLIA = 1
    AMICI = 2

def saluta(gruppo):
    match gruppo:
        case Gruppo.FAMIGLIA:
            return 'ciao!'
        case _:
            return 'buongiorno'

print(saluta(Gruppo.FAMIGLIA), saluta(Gruppo.AMICI))
```

```uscita
ciao! buongiorno
```

## Catturare il resto di una sequenza con * {#match-resto-sequenza}
sintassi: case [primo, *resto]: …  ·  case [primo, *_, ultimo]: …
cosa: Un pattern a lista corrisponde per lunghezza: con `*resto` raccogli gli elementi in più in una lista; `*_` li scarta.
cerca: match sequenza lista star resto *resto *_ primo ultimo lunghezza destrutturare
livello: base
da: Python 3.10
vedi: py.cond-match-pattern

```python
def leggi(elenco):
    match elenco:
        case []:
            return 'vuoto'
        case [primo]:
            return f'solo {primo}'
        case [primo, *_, ultimo]:
            return f'da {primo} a {ultimo}'

print(leggi([]), leggi(['Anna']), leggi(['Anna', 'Marco', 'Luca']))
```

```uscita
vuoto solo Anna da Anna a Luca
```

## Leggere un dizionario con case {#match-mappa}
sintassi: case {'chiave': valore, **resto}: …
cosa: Un pattern a dizionario controlla che le chiavi indicate esistano e ne cattura i valori; le altre chiavi sono ammesse e `**resto` le raccoglie.
cerca: match mappa dizionario dict chiavi **resto pattern estrarre campi json
concetto: condizione.pattern-mappa
livello: base
da: Python 3.10

A differenza delle sequenze, un dizionario può avere chiavi in più senza impedire la corrispondenza.

```python
def leggi(dato):
    match dato:
        case {'nome': nome, 'citta': citta}:
            return f'{nome} abita a {citta}'
        case {'nome': nome, **altro}:
            return f'{nome} con {len(altro)} altri campi'

print(leggi({'nome': 'Anna', 'citta': 'Roma', 'eta': 35}))
print(leggi({'nome': 'Marco', 'eta': 40, 'email': 'marco@example.com'}))
```

```uscita
Anna abita a Roma
Marco con 2 altri campi
```

## Riconoscere un oggetto per classe e attributi {#match-classe}
sintassi: case Classe(attributo=valore, …): …
cosa: Il pattern controlla che l’oggetto sia di quella classe (`isinstance`) e poi confronta o cattura i suoi attributi per nome.
cerca: match classe oggetto attributi isinstance pattern Class(x=) istanza nome attributo
concetto: condizione.pattern-classe
livello: base
da: Python 3.10

```python
class Punto:
    def __init__(self, x, y):
        self.x = x
        self.y = y

def posizione(p):
    match p:
        case Punto(x=0, y=0):
            return 'origine'
        case Punto(x=0):
            return 'asse y'
        case Punto(x=x, y=y):
            return f'in {x},{y}'

print(posizione(Punto(0, 0)), posizione(Punto(0, 5)), posizione(Punto(2, 3)))
```

```uscita
origine asse y in 2,3
```

## Usare le dataclass nei pattern {#match-dataclass}
sintassi: case Contatto('Anna', citta): …
cosa: Le dataclass permettono pattern posizionali: gli argomenti seguono l’ordine dei campi, senza scrivere i nomi.
cerca: match dataclass posizionale campi pattern ordine campi destrutturare classe dati
livello: medio
da: Python 3.10
vedi: py.dataclass-base, py.match-match-args

```python
from dataclasses import dataclass

@dataclass
class Contatto:
    nome: str
    citta: str

def descrivi(c):
    match c:
        case Contatto('Anna', citta):
            return f'Anna vive a {citta}'
        case Contatto(nome, 'Roma'):
            return f'{nome} è romano'

print(descrivi(Contatto('Anna', 'Milano')), descrivi(Contatto('Luca', 'Roma')))
```

```uscita
Anna vive a Milano Luca è romano
```

## Scegliere i pattern posizionali con __match_args__ {#match-match-args}
sintassi: __match_args__ = ('x', 'y')
cosa: Le classi normali non hanno pattern posizionali finché non definisci `__match_args__`: l’elenco dei nomi degli attributi nell’ordine voluto.
cerca: __match_args__ match args posizionali classe personalizzata attributi ordine pattern
livello: avanzato
da: Python 3.10

Le dataclass e le tuple nominate lo definiscono da sole.

```python
class Punto:
    __match_args__ = ('x', 'y')

    def __init__(self, x, y):
        self.x = x
        self.y = y

match Punto(3, 4):
    case Punto(a, b):
        print(a + b)
```

```uscita
7
```

## Dare un nome a una parte con as {#match-as}
sintassi: case (pattern) as nome: …
cosa: `as` salva in una variabile il valore che ha corrisposto a un pattern più complesso, per usarlo nel blocco.
cerca: match as alias sottopattern salvare valore alternativa nome pattern cattura
livello: medio
da: Python 3.10

```python
def descrivi(dato):
    match dato:
        case [('Anna' | 'Marco') as nome, citta]:
            return f'{nome} -> {citta}'
        case {'tipo': 'persona' | 'azienda' as tipo}:
            return tipo

print(descrivi(['Marco', 'Roma']), descrivi({'tipo': 'azienda'}))
```

```uscita
Marco -> Roma azienda
```

## Accettare più tipi alternativi {#match-tipi}
sintassi: case int() | float(): …  ·  case str() as testo: …
cosa: `tipo()` senza argomenti controlla solo il tipo; con `|` si accettano più tipi e con `as` si cattura il valore.
cerca: match tipo isinstance int float str alternativa pattern tipo() controllo tipi
livello: medio
da: Python 3.10

`bool` è un sottotipo di `int`: `True` è riconosciuto come numero.

```python
def tipo(valore):
    match valore:
        case int() | float():
            return 'numero'
        case str() as testo:
            return f'testo di {len(testo)}'
        case list() | tuple():
            return 'sequenza'
        case _:
            return 'altro'

print(tipo(3.5), tipo('ciao'), tipo((1, 2)), tipo(None))
```

```uscita
numero testo di 4 sequenza altro
```

## Interpretare un comando scritto dall’utente {#match-comando}
sintassi: match riga.split(): case ['comando', argomento]: …
cosa: Dividendo la riga in parole, ogni `case` descrive la forma di un comando: nome e numero di argomenti, con `*parole` per quelli liberi.
cerca: match comando riga split interprete shell cli menu parole argomenti analizzare
livello: base
da: Python 3.10
vedi: py.str-split

```python
def esegui(riga):
    match riga.split():
        case ['aggiungi', nome]:
            return f'aggiungo {nome}'
        case ['cerca', *parole]:
            return 'cerco ' + ' '.join(parole)
        case ['esci' | 'quit']:
            return 'ciao'
        case _:
            return 'comando sconosciuto'

for riga in ['aggiungi Anna', 'cerca Anna Bianchi', 'quit', 'boh']:
    print(esegui(riga))
```

```uscita
aggiungo Anna
cerco Anna Bianchi
ciao
comando sconosciuto
```

## Leggere un messaggio JSON annidato {#match-json}
sintassi: case {'tipo': 'x', 'dati': [{'nome': n}, *_]}: …
cosa: I pattern di dizionari e liste si annidano: un solo `case` controlla la forma di un messaggio JSON e ne estrae i campi che servono.
cerca: match json messaggio annidato dizionario lista api risposta tipo pattern destrutturare
livello: medio
da: Python 3.10
vedi: py.json-loads

```python
import json

def leggi(testo):
    match json.loads(testo):
        case {'tipo': 'errore', 'messaggio': messaggio}:
            return f'errore: {messaggio}'
        case {'tipo': 'contatti', 'dati': [{'nome': primo}, *_]}:
            return f'primo contatto: {primo}'
        case _:
            return 'non riconosciuto'

print(leggi('{"tipo": "contatti", "dati": [{"nome": "Anna"}, {"nome": "Marco"}]}'))
print(leggi('{"tipo": "errore", "messaggio": "timeout"}'))
```

```uscita
primo contatto: Anna
errore: timeout
```

## Controllare due valori insieme {#match-tupla}
sintassi: match (a, b): case (0, 0): …
cosa: Mettendo i valori in una tupla, un solo `match` controlla le combinazioni; `_` dice «qualunque valore» in quella posizione.
cerca: match tupla due valori combinazioni fizzbuzz coppia tabella decisione wildcard
livello: base
da: Python 3.10

```python
for n in range(1, 8):
    match (n % 3, n % 5):
        case (0, 0):
            print('FizzBuzz')
        case (0, _):
            print('Fizz')
        case (_, 0):
            print('Buzz')
        case _:
            print(n)
```

```uscita
1
2
Fizz
4
Buzz
Fizz
7
```

## Confrontare None, True e False {#match-singoli}
sintassi: case None: …  ·  case True: …
cosa: `None`, `True` e `False` sono confrontati con `is`, mentre gli altri valori con `==`: per questo `True` e `1`, uguali per `==`, vanno in `case` diversi.
cerca: match None True False singleton is booleano uno confronto letterale pattern
livello: avanzato
da: Python 3.10

```python
def tipo(valore):
    match valore:
        case None:
            return 'niente'
        case True:
            return 'vero'
        case 1:
            return 'uno'

print(tipo(None), tipo(True), tipo(1))
```

```uscita
niente vero uno
```
