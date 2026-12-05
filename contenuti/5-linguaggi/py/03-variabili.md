---
argomento: variabili
titolo: Variabili, costanti e tipi
intro: Creare variabili, conoscere i tipi, convertire i valori e trattare l’assenza di valore con None.
---

## Creare una variabile {#variabile-crea}
sintassi: nome = valore
cosa: Il segno `=` lega un nome a un valore; la variabile nasce alla prima assegnazione, senza parole chiave né tipo.
cerca: assegnare dichiarare variabile nome valore assegnazione let var
concetto: variabile.dichiara
livello: base

I nomi distinguono maiuscole e minuscole: `eta` e `Eta` sono due variabili diverse.

```python
nome = 'Anna'
eta = 34
eta = eta + 1
print(nome, eta)
```

```uscita
Anna 35
```

## Scegliere nomi validi per le variabili {#variabile-nomi}
sintassi: keyword.iskeyword(nome)
cosa: Un nome contiene lettere, cifre e `_`, non inizia con una cifra e non può essere una parola riservata come `class` o `for`.
cerca: identificatore nome valido keyword riservate sintassi errore SyntaxError
livello: base

```python
import keyword

print(keyword.iskeyword('class'), keyword.iskeyword('classe'))
print('lambda' in keyword.kwlist)
```

```uscita
True False
True
```

## Conoscere i tipi di base {#tipi-base}
sintassi: int · float · str · bool · None · list · tuple · set · dict
cosa: I valori più usati sono numeri interi e decimali, testi, vero/falso, il valore vuoto `None` e le quattro collezioni.
cerca: tipi dati int float str bool NoneType list tuple set dict primitivi
livello: base

```python
valori = [42, 3.14, 'ciao', True, None, [1], (1,), {1}, {'a': 1}]
print(*[type(v).__name__ for v in valori])
```

```uscita
int float str bool NoneType list tuple set dict
```

## Capire la tipizzazione dinamica ma forte {#tipizzazione-dinamica}
sintassi: nome = valore_di_un_altro_tipo
cosa: Il tipo appartiene al valore, non al nome: puoi riassegnare tipi diversi, ma Python non mescola tipi incompatibili in silenzio.
cerca: dinamica forte typing duck TypeError dynamic type riassegnare tipo
livello: base

```python
x = 10
print(type(x).__name__)
x = 'dieci'
print(type(x).__name__)
try:
    print('5' + 5)
except TypeError as errore:
    print('Errore:', errore)
```

```uscita
int
str
Errore: can only concatenate str (not "int") to str
```

## Conoscere il tipo di un valore {#variabile-type}
sintassi: type(valore)
cosa: Restituisce la classe del valore; per controllare un tipo nelle condizioni di solito è meglio `isinstance`.
cerca: type tipo classe typeof controllare tipo sapere che tipo è
concetto: variabile.tipo-di
livello: base
vedi: py.oggetto-isinstance

```python
print(type(3.5))
print(type('ciao') is str)
print(type([]).__name__)
```

```uscita
<class 'float'>
True
list
```

## Convertire un valore in un altro tipo {#variabile-converti}
sintassi: int(x) · float(x) · str(x) · bool(x) · list(x)
cosa: Il nome del tipo usato come funzione crea il valore convertito; `int()` taglia i decimali senza arrotondare.
cerca: cast casting conversione tipo int float str bool list tuple set
concetto: variabile.converti-tipo
livello: base

```python
print(int(3.9), float(2), str(10), bool(''), list('abc'))
```

```uscita
3 2.0 10 False ['a', 'b', 'c']
```

## Convertire un testo in numero {#variabile-testo-numero}
sintassi: int(testo) · float(testo) · int(testo, base)
cosa: `int` e `float` leggono un testo; se non è un numero valido sollevano `ValueError`. Il decimale usa il punto, non la virgola.
cerca: parse stringa in intero decimale atoi parseInt ValueError base esadecimale
concetto: variabile.testo-in-numero
livello: base
vedi: py.ricetta-leggi-numero

`int('ff', 16)` legge un numero in base 16, `int('101', 2)` in binario.

```python
print(int('42') + 1)
print(float('3.5') * 2)
print(int('ff', 16), int('101', 2))
```

```uscita
43
7.0
255 5
```

## Convertire un numero in testo {#variabile-numero-testo}
sintassi: str(numero) · f'{numero}'
cosa: `str()` trasforma un numero in testo; `+` non unisce testo e numeri, quindi serve la conversione o una f-string.
cerca: intero in stringa to string toString concatenare numero testo cast
concetto: variabile.numero-in-testo
livello: base

```python
n = 8
print(str(n) + ' contatti')
print(f'{n} contatti')
```

```uscita
8 contatti
8 contatti
```

## Rappresentare l’assenza di valore con None {#variabile-none}
sintassi: nome = None
cosa: `None` è l’unico valore del tipo `NoneType` e significa «nessun valore»: è quello che restituisce una funzione senza `return`.
cerca: null nil vuoto assenza valore nullo NoneType niente
concetto: variabile.nullo
livello: base

```python
telefono = None
print(telefono)

def saluta():
    print('Ciao')

risultato = saluta()
print(risultato)
```

```uscita
None
Ciao
None
```

## Controllare se un valore è None {#variabile-controlla-none}
sintassi: valore is None · valore is not None
cosa: Si usa `is`, non `==`: `None` esiste in una sola copia e il confronto per identità è quello previsto da PEP 8.
cerca: is None null check mancante nullo AttributeError NoneType not subscriptable
concetto: variabile.controlla-nullo
livello: base

Non confondere `None` con `0`, `''` o `[]`: sono valori validi, anche se contano come falsi in un `if`.

```python
email = None
if email is None:
    print('Email mancante')

punti = 0
print(punti is None, punti is not None)
```

```uscita
Email mancante
False True
```

## Assegnare più variabili insieme {#variabile-multipla}
sintassi: a, b, c = 1, 2, 3 · a = b = 0
cosa: Con le virgole assegni più valori in una riga; con `a = b = 0` dai lo stesso valore a più nomi.
cerca: assegnazione multipla tupla unpacking più variabili stessa riga inizializzare
livello: base

Con valori modificabili come le liste, `a = b = []` crea una sola lista condivisa dai due nomi.

```python
x = y = 0
nome, eta, citta = 'Anna', 34, 'Roma'
print(x, y)
print(nome, eta, citta)
```

```uscita
0 0
Anna 34 Roma
```

## Scambiare il valore di due variabili {#variabile-scambia}
sintassi: a, b = b, a
cosa: Scambia due valori senza una variabile d’appoggio: a destra si costruisce prima una tupla, poi la si scompatta.
cerca: swap scambio invertire due variabili temporanea tupla
livello: base

```python
a, b = 'Anna', 'Marco'
a, b = b, a
print(a, b)
```

```uscita
Marco Anna
```

## Dichiarare una costante {#variabile-costante}
sintassi: NOME_COSTANTE = valore
cosa: Python non ha costanti vere: per convenzione un nome tutto maiuscolo indica un valore che non va modificato.
cerca: const costante final immutabile maiuscolo convenzione Final
concetto: variabile.costante
livello: base

Con `from typing import Final` un controllore di tipi come `mypy` segnala i cambiamenti, ma l’interprete non li impedisce.

```python
IVA = 0.22
MAX_TENTATIVI = 3

prezzo = 100
print(prezzo * (1 + IVA), MAX_TENTATIVI)
```

```uscita
122.0 3
```

## Aggiungere suggerimenti di tipo alle variabili {#hint-base}
sintassi: nome: tipo = valore · def f(x: tipo) -> tipo
cosa: Le annotazioni dichiarano il tipo atteso; documentano il codice e aiutano gli editor, ma a runtime Python non le controlla.
cerca: type hints annotazioni typing mypy pyright tipo atteso return freccia
livello: base
vedi: py.typing-annotazioni

```python
nome: str = 'Anna'
eta: int = 34

def saluta(chi: str) -> str:
    return f'Ciao, {chi}'

print(saluta(nome))
print(saluta.__annotations__)
```

```uscita
Ciao, Anna
{'chi': <class 'str'>, 'return': <class 'str'>}
```
