---
argomento: generici
titolo: Tipi, generici e Protocol
intro: Annotazioni di tipo, generici con la sintassi 3.12, Protocol, TypedDict, Literal, unioni e alias.
---

## Annotare i tipi di una funzione {#typing-annotazioni}
sintassi: def funzione(parametro: tipo = valore) -> tipo
cosa: Le annotazioni dichiarano i tipi di parametri e risultato; Python non le controlla a runtime, le usano editor e strumenti come mypy.
cerca: type hints suggerimenti di tipo annotation mypy pyright pep 484
concetto: interfaccia.annotazioni
livello: base
vedi: py.typing-collezioni, py.hint-base, py.fn-documenta

Le annotazioni restano visibili in `__annotations__`, ma passare un tipo sbagliato non genera errori da solo.

```python
def saluta(nome: str, volte: int = 1) -> str:
    return ' '.join([f'Ciao {nome}!'] * volte)

eta: int = 30
print(saluta('Anna', 2))
print(saluta.__annotations__)
```

```uscita
Ciao Anna! Ciao Anna!
{'nome': <class 'str'>, 'volte': <class 'int'>, 'return': <class 'str'>}
```

## Annotare liste, dizionari e tuple {#typing-collezioni}
sintassi: list[tipo], dict[tipoChiave, tipoValore], tuple[tipo, tipo]
cosa: Dalla 3.9 i tipi nativi accettano le parentesi quadre per dire che cosa contengono; non serve più importare `List` e `Dict` da `typing`.
cerca: list[int] dict[str, int] tuple set generic alias elementi contenuto List Dict
livello: base
da: Python 3.9
vedi: py.typing-annotazioni, py.tipi-abstract-collezioni, py.tipi-tupla

Una tupla di lunghezza fissa elenca un tipo per posizione; per lunghezza libera usa `tuple[int, ...]`.

```python
def totale(prezzi: list[float]) -> float:
    return sum(prezzi)

rubrica: dict[str, tuple[str, str]] = {'Anna': ('Bianchi', 'Roma')}
liberi: tuple[int, ...] = (1, 2, 3)
print(totale([1.5, 2.5]))
print(rubrica['Anna'], len(liberi))
```

```uscita
4.0
('Bianchi', 'Roma') 3
```

## Scrivere una funzione generica {#typing-funzione-generica}
sintassi: def funzione[T](parametro: T) -> T
cosa: Con `[T]` dopo il nome la funzione lavora con qualunque tipo e dice che il risultato ha lo stesso tipo dell’argomento.
cerca: generic typevar tipo parametrico template pep 695 def f[T]
concetto: interfaccia.generico-funzione
livello: medio
da: Python 3.12
vedi: py.typing-classe-generica, py.typing-vincolo

Prima della 3.12 si dichiarava `T = TypeVar('T')` fuori dalla funzione.

```python
def primo[T](elementi: list[T]) -> T:
    return elementi[0]

numero = primo([3, 4, 5])
nome = primo(['Anna', 'Marco'])
print(numero, nome)
```

```uscita
3 Anna
```

## Scrivere una classe generica {#typing-classe-generica}
sintassi: class Classe[T]: …
cosa: `class C[T]` crea una classe che si adatta al tipo del contenuto; un controllore di tipi sa che `prendi()` restituisce lo stesso `T`.
cerca: generic class tipo parametrico contenitore stack box pep 695
concetto: interfaccia.generico-tipo
livello: medio
da: Python 3.12
vedi: py.typing-funzione-generica

Scrivere `Scatola[str](…)` è facoltativo e a runtime non cambia nulla: il tipo lo deduce il controllore dal contenuto.

```python
class Scatola[T]:
    def __init__(self, contenuto: T) -> None:
        self.contenuto = contenuto

    def prendi(self) -> T:
        return self.contenuto

print(Scatola[str]('rubrica').prendi())
print(Scatola(42).prendi())
```

```uscita
rubrica
42
```

## Limitare i tipi di un generico {#typing-vincolo}
sintassi: def funzione[T: Limite](x: T)  oppure  [T: (tipoA, tipoB)]
cosa: Dopo i due punti un tipo solo è un limite superiore; una tupla di tipi elenca le sole scelte ammesse.
cerca: bound constraints typevar limite superiore restringere tipi ammessi
concetto: interfaccia.vincolo
livello: avanzato
da: Python 3.12
vedi: py.typing-funzione-generica

```python
from collections.abc import Sized

def piu_lungo[T: Sized](a: T, b: T) -> T:
    return a if len(a) >= len(b) else b

def raddoppia[N: (int, str)](valore: N) -> N:
    return valore * 2

print(piu_lungo('ciao', 'buongiorno'))
print(raddoppia(21), raddoppia('ab'))
```

```uscita
buongiorno
42 abab
```

## Definire un’interfaccia con Protocol {#typing-protocol}
sintassi: class Nome(Protocol): def metodo(self) -> tipo: …
cosa: Un Protocol descrive i metodi richiesti; qualunque classe che li ha lo soddisfa, senza ereditare (tipizzazione strutturale, il «duck typing» controllabile).
cerca: protocol interfaccia duck typing strutturale structural subtyping typing
concetto: interfaccia.definisci
livello: medio
vedi: py.typing-protocol-runtime, py.tipi-protocol-call

Il corpo dei metodi di un Protocol è `...`: nessuna implementazione.

```python
from typing import Protocol

class Salutabile(Protocol):
    def saluta(self) -> str: ...

class Contatto:
    def saluta(self) -> str:
        return 'Ciao dalla rubrica'

def presenta(chi: Salutabile) -> None:
    print(chi.saluta())

presenta(Contatto())
```

```uscita
Ciao dalla rubrica
```

## Controllare un Protocol con isinstance {#typing-protocol-runtime}
sintassi: @runtime_checkable class Nome(Protocol): …
cosa: Con `@runtime_checkable` anche `isinstance` verifica la presenza dei metodi; controlla solo i nomi, non le firme.
cerca: isinstance protocol runtime_checkable verifica metodi duck
livello: avanzato
vedi: py.typing-protocol

```python
from typing import Protocol, runtime_checkable

@runtime_checkable
class Chiudibile(Protocol):
    def close(self) -> None: ...

class Connessione:
    def close(self) -> None:
        print('chiusa')

print(isinstance(Connessione(), Chiudibile))
print(isinstance(42, Chiudibile))
```

```uscita
True
False
```

## Descrivere un dizionario con TypedDict {#typing-typeddict}
sintassi: class Nome(TypedDict): chiave: tipo
cosa: Dà un tipo per chiave a un dizionario con chiavi note, utile per JSON e record; a runtime resta un normale `dict`.
cerca: typeddict dizionario tipizzato chiavi record json NotRequired total
livello: medio
vedi: py.tipi-notrequired, py.tipi-readonly

Le chiavi facoltative si marcano con `NotRequired[tipo]` (da Python 3.11) oppure con `total=False`.

```python
from typing import NotRequired, TypedDict

class Contatto(TypedDict):
    nome: str
    citta: str
    email: NotRequired[str]

anna: Contatto = {'nome': 'Anna', 'citta': 'Roma'}
print(anna['citta'], type(anna).__name__)
print(sorted(Contatto.__annotations__))
```

```uscita
Roma dict
['citta', 'email', 'nome']
```

## Limitare un valore con Literal {#typing-literal}
sintassi: Literal['a', 'b', 3]
cosa: `Literal` dice che un valore può essere solo uno di quelli elencati; il controllore di tipi segnala tutto il resto.
cerca: literal valori ammessi costanti enum stringhe fisse get_args
livello: medio
vedi: py.enum-base

`get_args` restituisce i valori elencati, comodo per validare davvero a runtime.

```python
from typing import Literal, get_args

Gruppo = Literal['Famiglia', 'Amici', 'Lavoro']

def imposta(gruppo: Gruppo) -> str:
    return f'Gruppo: {gruppo}'

print(imposta('Amici'))
print(get_args(Gruppo))
```

```uscita
Gruppo: Amici
('Famiglia', 'Amici', 'Lavoro')
```

## Ammettere più tipi con | {#typing-unione}
sintassi: tipoA | tipoB
cosa: L’operatore `|` unisce due tipi: il valore può essere dell’uno o dell’altro; funziona anche dentro `isinstance`.
cerca: union unione or pipe Union tipi multipli alternativa
concetto: interfaccia.unione
livello: base
da: Python 3.10
vedi: py.typing-optional

```python
def descrivi(valore: int | str | None) -> str:
    if valore is None:
        return 'niente'
    return f'{type(valore).__name__}: {valore}'

print(descrivi(7))
print(descrivi('ciao'))
print(descrivi(None))
print(isinstance(7, int | str))
```

```uscita
int: 7
str: ciao
niente
True
```

## Valore che può mancare con Optional {#typing-optional}
sintassi: Optional[tipo]   oppure   tipo | None
cosa: `Optional[str]` significa «str oppure None»; è la stessa cosa di `str | None`, che oggi si preferisce.
cerca: optional none null nullable può mancare union typing
livello: base
vedi: py.typing-unione

Controlla sempre `is not None` prima di usare il valore: il controllore di tipi lo pretende.

```python
from typing import Optional

emails = {'Anna': 'anna@example.com'}

def trova_email(nome: str) -> Optional[str]:
    return emails.get(nome)

email = trova_email('Davide')
print(email)
print(email.upper() if email is not None else 'nessuna email')
print(Optional[str] == (str | None))
```

```uscita
None
nessuna email
True
```

## Descrivere il tipo di una funzione con Callable {#typing-callable}
sintassi: Callable[[tipoParametro, …], tipoRisultato]
cosa: Annota un parametro che è una funzione: prima la lista dei tipi degli argomenti, poi il tipo restituito.
cerca: callable funzione come parametro callback firma collections.abc
concetto: funzione.tipo-funzione
livello: medio

Importa `Callable` da `collections.abc`; la versione di `typing` è un alias deprecato.

```python
from collections.abc import Callable

def applica(funzione: Callable[[int, int], int], a: int, b: int) -> int:
    return funzione(a, b)

print(applica(lambda x, y: x + y, 3, 4))
print(applica(pow, 2, 10))
```

```uscita
7
1024
```

## Dare un nome a un tipo con type {#typing-alias-type}
sintassi: type Nome = tipo   oppure   type Nome[T] = tipo
cosa: L’istruzione `type` crea un alias di tipo, anche generico, che si può usare nelle annotazioni al posto di un’espressione lunga.
cerca: type alias TypeAlias pep 695 alias tipo nome
livello: medio
da: Python 3.12

Il valore dell’alias si legge in `__value__`.

```python
type Rubrica = dict[str, list[str]]
type Coppia[T] = tuple[T, T]

amici: Rubrica = {'Famiglia': ['Anna', 'Paolo']}
punto: Coppia[int] = (1, 2)
print(amici, punto)
print(Rubrica.__value__)
```

```uscita
{'Famiglia': ['Anna', 'Paolo']} (1, 2)
dict[str, list[str]]
```
