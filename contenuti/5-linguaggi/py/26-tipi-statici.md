---
argomento: tipi-statici
titolo: Tipi statici avanzati
intro: Final, ClassVar, overload, Self, Annotated, NewType, ParamSpec, TypeIs, TypedDict avanzati, TypeVar e strumenti di controllo.
---

## Accettare qualunque tipo con Any {#tipi-any}
sintassi: valore: Any   /   valore: object
cosa: `Any` spegne il controllo dei tipi su quel valore; `object` invece accetta tutto ma permette solo ciò che hanno tutti gli oggetti.
cerca: Any object tipo qualsiasi dinamico typing unknown controllo disattivare mypy
livello: base
vedi: py.typing-annotazioni, py.tipi-cast

Preferisci `object` quando vuoi accettare tutto in sicurezza e poi restringere con `isinstance`.

```python
from typing import Any

def maiuscolo(valore: Any) -> None:
    print(valore.upper())

def maiuscolo_sicuro(valore: object) -> None:
    if isinstance(valore, str):
        print(valore.upper())

maiuscolo('ciao')
maiuscolo_sicuro('ciao')
maiuscolo_sicuro(42)
```

```uscita
CIAO
CIAO
```

## Dichiarare una costante con Final {#tipi-final}
sintassi: NOME: Final = valore   /   NOME: Final[int] = valore
cosa: `Final` dice ai controllori di tipo che il nome non va riassegnato; a runtime Python non impedisce niente.
cerca: Final costante immutabile riassegnare typing mypy costante di modulo const
livello: medio
vedi: py.variabile-costante

L’errore lo segnala solo mypy o l’editor: il programma, eseguito, riassegna senza problemi.

```python
from typing import Final

MASSIMO: Final = 10
MASSIMO = 20
print(MASSIMO)
```

```uscita
20
```

## Vietare di estendere o ridefinire con @final {#tipi-final-classe}
sintassi: @final su una classe o un metodo
cosa: Il decoratore `@final` avvisa che la classe non va estesa o che il metodo non va ridefinito; il controllo lo fa il controllore di tipi.
cerca: final decorator classe metodo ereditarietà vietare sealed non estendere override
livello: avanzato
da: Python 3.11
vedi: py.tipi-override

Da Python 3.11 `@final` imposta anche l’attributo `__final__`.

```python
from typing import final

class Base:
    @final
    def identificatore(self) -> int:
        return 1

@final
class Foglia(Base):
    pass

print(Foglia.__final__, Base.identificatore.__final__)
```

```uscita
True True
```

## Dichiarare un attributo di classe con ClassVar {#tipi-classvar}
sintassi: attributo: ClassVar[tipo] = valore
cosa: `ClassVar` segna un attributo che appartiene alla classe e non alle singole istanze, così il controllore di tipi vieta di assegnarlo da un’istanza.
cerca: ClassVar attributo di classe condiviso contatore typing dataclass istanza
livello: avanzato
vedi: py.classe-attributi

Nelle dataclass un campo `ClassVar` non diventa un parametro dell’`__init__`.

```python
from typing import ClassVar

class Contatto:
    totale: ClassVar[int] = 0

    def __init__(self, nome: str) -> None:
        self.nome = nome
        Contatto.totale += 1

Contatto('Anna')
Contatto('Marco')
print(Contatto.totale)
```

```uscita
2
```

## Descrivere più firme con @overload {#tipi-overload}
sintassi: @overload def f(x: int) -> int: …
cosa: Dichiara più firme della stessa funzione per dire che il tipo del risultato dipende dal tipo dell’argomento; l’ultima definizione, senza decoratore, contiene il codice.
cerca: overload firme multiple tipo di ritorno dipende argomenti typing sovraccarico
concetto: funzione.sovraccarico
livello: avanzato

Le firme con `@overload` sono solo descrizioni: a runtime vale l’ultima definizione.

```python
from typing import overload

@overload
def raddoppia(x: int) -> int: ...
@overload
def raddoppia(x: str) -> str: ...
def raddoppia(x):
    return x * 2

print(raddoppia(4), raddoppia('ab'))
```

```uscita
8 abab
```

## Restituire il proprio tipo con Self {#tipi-self}
sintassi: def metodo(self) -> Self
cosa: `Self` indica «un’istanza della stessa classe», anche delle sottoclassi: serve per i metodi che restituiscono `self` e per i costruttori alternativi.
cerca: Self typing return self fluent builder concatenare metodi sottoclasse classmethod
livello: medio
da: Python 3.11
vedi: py.classe-classmethod

```python
from typing import Self

class Costruttore:
    def __init__(self) -> None:
        self.parti: list[str] = []

    def aggiungi(self, parte: str) -> Self:
        self.parti.append(parte)
        return self

print(Costruttore().aggiungi('a').aggiungi('b').parti)
```

```uscita
['a', 'b']
```

## Aggiungere informazioni a un tipo con Annotated {#tipi-annotated}
sintassi: Annotated[tipo, metadato, …]
cosa: `Annotated` affianca al tipo dei metadati arbitrari che librerie come pydantic o FastAPI leggono, senza cambiare il tipo per il controllore.
cerca: Annotated metadati vincoli validazione typing pydantic fastapi get_type_hints include_extras
livello: avanzato
vedi: py.tipi-get-type-hints

```python
from typing import Annotated, get_type_hints

Percentuale = Annotated[int, 'da 0 a 100']

def sconto(valore: Percentuale) -> None:
    pass

print(get_type_hints(sconto, include_extras=True)['valore'])
```

```uscita
typing.Annotated[int, 'da 0 a 100']
```

## Distinguere tipi uguali con NewType {#tipi-newtype}
sintassi: Nome = NewType('Nome', tipo_base)
cosa: `NewType` crea un tipo distinto per il controllore (un `IdUtente` non è un semplice `int`) senza costo a runtime: il valore resta quello di base.
cerca: NewType tipo distinto id utente evitare confusione parametri scambiati typing alias
livello: avanzato

```python
from typing import NewType

IdUtente = NewType('IdUtente', int)

def carica(identificatore: IdUtente) -> str:
    return f'utente {identificatore}'

anna = IdUtente(7)
print(carica(anna), type(anna))
```

```uscita
utente 7 <class 'int'>
```

## Dire al controllore di tipi di fidarsi con cast {#tipi-cast}
sintassi: cast(tipo, valore)
cosa: `cast` non converte e non controlla niente: restituisce lo stesso valore e dice al controllore di trattarlo come il tipo indicato.
cerca: cast typing forzare tipo restringere type narrowing mypy fidati
livello: avanzato
vedi: py.tipi-any

Se ti sbagli, l’errore compare più tardi e lontano dal `cast`: meglio restringere con `isinstance` quando puoi.

```python
from typing import cast

dati: object = {'nome': 'Anna'}
rubrica = cast(dict[str, str], dati)
print(rubrica['nome'], rubrica is dati)
```

```uscita
Anna True
```

## Importare tipi con TYPE_CHECKING {#tipi-type-checking}
sintassi: if TYPE_CHECKING: from modulo import Tipo
cosa: `TYPE_CHECKING` è falso a runtime e vero per i controllori: gli import dentro il blocco servono solo ai tipi e non causano import circolari.
cerca: TYPE_CHECKING import circolare circular import annotazioni stringa typing evitare
livello: avanzato
vedi: py.tipi-riferimento-in-avanti

Con l’import nascosto devi scrivere il tipo tra apici o usare `from __future__ import annotations`.

```python
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from decimal import Decimal

def raddoppia(valore: 'Decimal') -> 'Decimal':
    return valore * 2

print(TYPE_CHECKING, raddoppia.__annotations__['valore'])
```

```uscita
False Decimal
```

## Annotare un decoratore con ParamSpec {#tipi-paramspec}
sintassi: def deco[**P, R](f: Callable[P, R]) -> Callable[P, R]
cosa: `ParamSpec` cattura i parametri di una funzione, così un decoratore può restituire una funzione con la stessa firma dell’originale.
cerca: ParamSpec decoratore tipizzato Callable P.args P.kwargs firma preservare typing wrapper
livello: avanzato
da: Python 3.12
vedi: py.decoratore-base, py.typing-callable

Prima della 3.12 si scriveva `P = ParamSpec('P')` e `R = TypeVar('R')` fuori dalla funzione.

```python
from collections.abc import Callable

def registra[**P, R](funzione: Callable[P, R]) -> Callable[P, R]:
    def interna(*args: P.args, **kwargs: P.kwargs) -> R:
        print('chiamo', funzione.__name__)
        return funzione(*args, **kwargs)
    return interna

@registra
def somma(a: int, b: int = 0) -> int:
    return a + b

print(somma(2, b=3))
```

```uscita
chiamo somma
5
```

## Restringere un tipo con una funzione TypeIs {#tipi-typeis}
sintassi: def controlla(x: object) -> TypeIs[tipo]
cosa: Una funzione che restituisce `TypeIs[T]` dice al controllore che, se è vera, il valore è di tipo `T`, e che nel ramo falso non lo è.
cerca: TypeIs type narrowing restringere tipo funzione controllo isinstance personalizzato typing 3.13
livello: avanzato
da: Python 3.13
vedi: py.tipi-typeguard

```python
from typing import TypeIs

def e_testo(valore: object) -> TypeIs[str]:
    return isinstance(valore, str)

def lunghezza(valore: int | str) -> int:
    if e_testo(valore):
        return len(valore)
    return valore

print(lunghezza('ciao'), lunghezza(7))
```

```uscita
4 7
```

## Restringere un tipo con TypeGuard {#tipi-typeguard}
sintassi: def controlla(x: …) -> TypeGuard[tipo]
cosa: Come `TypeIs` ma solo nel ramo vero: il tipo si restringe se la funzione restituisce `True`, mentre nel ramo falso resta quello di prima.
cerca: TypeGuard narrowing restringere tipo lista di stringhe validazione typing funzione guardia
livello: avanzato
vedi: py.tipi-typeis

Se il tipo ristretto è un sottotipo preciso preferisci `TypeIs`; `TypeGuard` serve quando non lo è, come per `list[str]` da `list[object]`.

```python
from typing import TypeGuard

def sono_stringhe(elenco: list[object]) -> TypeGuard[list[str]]:
    return all(isinstance(x, str) for x in elenco)

dati: list[object] = ['a', 'b']
if sono_stringhe(dati):
    print(', '.join(dati))
```

```uscita
a, b
```

## Verificare tutti i casi con assert_never {#tipi-never}
sintassi: assert_never(valore)
cosa: Messa nell’`else` finale, fa segnalare al controllore ogni caso dimenticato; se viene davvero eseguita solleva un errore.
cerca: assert_never Never esaustivo tutti i casi literal enum match typing exhaustive controllo
livello: avanzato
da: Python 3.11
vedi: py.typing-literal

Aggiungi un valore a `Stato` e il controllore segnala subito `descrivi`, finché non gestisci anche quello.

```python
from typing import Literal, assert_never

Stato = Literal['aperto', 'chiuso']

def descrivi(stato: Stato) -> str:
    if stato == 'aperto':
        return 'si può entrare'
    elif stato == 'chiuso':
        return 'vietato'
    else:
        assert_never(stato)

print(descrivi('chiuso'))
```

```uscita
vietato
```

## Rendere facoltativa una chiave di TypedDict {#tipi-notrequired}
sintassi: chiave: NotRequired[tipo]   /   chiave: Required[tipo]
cosa: `NotRequired` segna una chiave che può mancare nel dizionario; con `total=False` tutte lo sono, salvo quelle marcate `Required`.
cerca: NotRequired Required TypedDict chiave facoltativa total=False opzionale dizionario tipizzato
livello: medio
da: Python 3.11
vedi: py.typing-typeddict

```python
from typing import NotRequired, TypedDict

class Contatto(TypedDict):
    nome: str
    email: NotRequired[str]

anna: Contatto = {'nome': 'Anna'}
print(anna, sorted(Contatto.__required_keys__), sorted(Contatto.__optional_keys__))
```

```uscita
{'nome': 'Anna'} ['nome'] ['email']
```

## Rendere una chiave di TypedDict di sola lettura {#tipi-readonly}
sintassi: chiave: ReadOnly[tipo]
cosa: Con `ReadOnly` il controllore vieta di riassegnare quella chiave dopo la creazione del dizionario; a runtime il dizionario resta normale.
cerca: ReadOnly TypedDict sola lettura chiave immutabile typing 3.13 dizionario tipizzato
livello: avanzato
da: Python 3.13

```python
from typing import ReadOnly, TypedDict

class Utente(TypedDict):
    id: ReadOnly[int]
    nome: str

u: Utente = {'id': 1, 'nome': 'Anna'}
u['nome'] = 'Anna Maria'
print(u, sorted(Utente.__readonly_keys__))
```

```uscita
{'id': 1, 'nome': 'Anna Maria'} ['id']
```

## Usare TypeVar nel modo classico {#tipi-typevar-classico}
sintassi: T = TypeVar('T', bound=Tipo)   /   N = TypeVar('N', int, float)
cosa: Fino alla 3.11 i generici si dichiaravano con `TypeVar`; `bound` limita a una classe e più tipi elencati ammettono solo quelli.
cerca: TypeVar bound constraints generico vecchio stile pre 3.12 typing vincolo Generic
livello: medio
vedi: py.typing-vincolo, py.typing-funzione-generica

Il codice con `TypeVar` funziona ancora ed è compatibile con Python 3.8 e successivi.

```python
from collections.abc import Sized
from typing import TypeVar

N = TypeVar('N', int, float)
S = TypeVar('S', bound=Sized)

def doppio(x: N) -> N:
    return x * 2

def piu_lungo(a: S, b: S) -> S:
    return a if len(a) >= len(b) else b

print(doppio(3), doppio(1.5), piu_lungo('ciao', 'ci'))
```

```uscita
6 3.0 ciao
```

## Dare un tipo predefinito a un generico {#tipi-typevar-default}
sintassi: class Classe[T = tipo]: …
cosa: Un parametro di tipo può avere un valore predefinito, usato quando chi scrive `Classe` non indica il tipo.
cerca: TypeVar default parametro di tipo predefinito PEP 696 generico 3.13 class Scatola
livello: avanzato
da: Python 3.13
vedi: py.typing-classe-generica

```python
class Scatola[T = int]:
    def __init__(self, valore: T) -> None:
        self.valore = valore

    def __repr__(self) -> str:
        return f'Scatola({self.valore!r})'

print(Scatola(3), Scatola('x'))
print(Scatola.__type_params__[0].__default__)
```

```uscita
Scatola(3) Scatola('x')
<class 'int'>
```

## Tipizzare i **kwargs con Unpack {#tipi-unpack-kwargs}
sintassi: def f(**opzioni: Unpack[MioTypedDict])
cosa: `Unpack` con un `TypedDict` descrive nome e tipo di ciascun argomento con nome accettato da `**kwargs`.
cerca: Unpack kwargs TypedDict argomenti con nome tipizzati opzioni typing keyword arguments
livello: avanzato
da: Python 3.12
vedi: py.fn-kwargs, py.typing-typeddict

```python
from typing import TypedDict, Unpack

class Opzioni(TypedDict, total=False):
    colore: str
    spessore: int

def disegna(**opzioni: Unpack[Opzioni]) -> None:
    print(opzioni)

disegna(colore='rosso', spessore=2)
```

```uscita
{'colore': 'rosso', 'spessore': 2}
```

## Rimandare la valutazione delle annotazioni {#tipi-future-annotations}
sintassi: from __future__ import annotations
cosa: Le annotazioni restano testo e non vengono valutate subito: puoi citare nomi definiti più avanti, compresa la classe stessa, senza apici.
cerca: __future__ annotations forward reference riferimento in avanti classe stessa apici pep 563
livello: medio
vedi: py.tipi-riferimento-in-avanti

L’import deve essere la prima istruzione del file.

```python
from __future__ import annotations

class Nodo:
    def __init__(self, successivo: Nodo | None = None) -> None:
        self.successivo = successivo

print(Nodo.__init__.__annotations__['successivo'])
```

```uscita
Nodo | None
```

## Citare una classe non ancora definita {#tipi-riferimento-in-avanti}
sintassi: def f(x: 'NomeClasse') -> 'NomeClasse'
cosa: Scrivere il tipo tra apici rimanda la risoluzione: serve per riferirsi alla classe che si sta definendo o a una definita più avanti.
cerca: forward reference stringa apici annotazione classe stessa NameError tipo ricorsivo albero
livello: medio
vedi: py.tipi-future-annotations

Python 3.14 rimanda da solo la valutazione delle annotazioni: da lì gli apici non servono più.

```python
class Albero:
    def __init__(self, valore: int, figli: 'list[Albero] | None' = None) -> None:
        self.valore = valore
        self.figli = figli or []

    def somma(self) -> int:
        return self.valore + sum(f.somma() for f in self.figli)

print(Albero(1, [Albero(2), Albero(3)]).somma())
```

```uscita
6
```

## Leggere le annotazioni a runtime {#tipi-get-type-hints}
sintassi: typing.get_type_hints(oggetto)
cosa: Restituisce un dizionario nome → tipo per una funzione o una classe, risolvendo anche le annotazioni scritte come stringhe.
cerca: get_type_hints __annotations__ annotazioni runtime introspezione tipi funzione classe typing leggere
livello: avanzato
vedi: py.typing-annotazioni, py.debug-ispeziona

Su una funzione la chiave `'return'` contiene il tipo del risultato.

```python
from typing import get_type_hints

class Punto:
    x: int
    y: int = 0

def somma(a: int, b: float = 0.0) -> float:
    return a + b

print(get_type_hints(Punto))
print(get_type_hints(somma))
```

```uscita
{'x': <class 'int'>, 'y': <class 'int'>}
{'a': <class 'int'>, 'b': <class 'float'>, 'return': <class 'float'>}
```

## Dichiarare un metodo ridefinito con @override {#tipi-override}
sintassi: @override
cosa: Il controllore segnala un errore se il metodo marcato non esiste nella classe madre: scopri subito un nome scritto male o un metodo rinominato.
cerca: override decorator ridefinire metodo sottoclasse refactoring typing 3.12 errore nome
livello: medio
da: Python 3.12
vedi: py.classe-sovrascrivi, py.tipi-final-classe

```python
from typing import override

class Animale:
    def verso(self) -> str:
        return '...'

class Cane(Animale):
    @override
    def verso(self) -> str:
        return 'bau'

print(Cane().verso(), Cane.verso.__override__)
```

```uscita
bau True
```

## Accettare qualunque iterabile, sequenza o mappa {#tipi-abstract-collezioni}
sintassi: Iterable[T]   /   Sequence[T]   /   Mapping[K, V]
cosa: Per i parametri usa i tipi astratti di `collections.abc`: la funzione accetta liste, tuple e altro, e non si lega a un tipo concreto.
cerca: Iterable Sequence Mapping collections.abc parametro generico list invariante tipo astratto
livello: base
vedi: py.typing-collezioni

Una `list[int]` non è accettata dove si chiede `list[float]`; una `Sequence[float]` sì.

```python
from collections.abc import Iterable, Mapping, Sequence

def somma_tutti(numeri: Iterable[int]) -> int:
    return sum(numeri)

def primo(elementi: Sequence[str]) -> str:
    return elementi[0]

def quanti(voci: Mapping[str, int]) -> int:
    return len(voci)

print(somma_tutti(range(4)), primo(('a', 'b')), quanti({'x': 1}))
```

```uscita
6 a 1
```

## Annotare un generatore {#tipi-generatore}
sintassi: -> Iterator[T]   /   -> Generator[Prodotto, Inviato, Ritorno]
cosa: Per un generatore semplice va bene `Iterator[T]`; `Generator` serve se usi anche `send` o il valore di `return`.
cerca: Generator Iterator yield annotazione tipo generatore return send typing collections.abc
livello: medio
vedi: py.generatore-yield

```python
from collections.abc import Generator, Iterator

def conta(fino: int) -> Iterator[int]:
    yield from range(fino)

def unico() -> Generator[int, None, str]:
    yield 1
    return 'fatto'

print(list(conta(3)), list(unico()))
```

```uscita
[0, 1, 2] [1]
```

## Annotare funzioni e iteratori asincroni {#tipi-async}
sintassi: async def f() -> tipo   /   async def g() -> AsyncIterator[tipo]
cosa: Una `async def` si annota col tipo che restituisce `await`, non con `Coroutine`; un generatore asincrono si annota con `AsyncIterator`.
cerca: async annotazione Coroutine Awaitable AsyncIterator AsyncGenerator tipo asincrono typing
livello: medio
vedi: py.asyncio-base

```python
import asyncio
from collections.abc import AsyncIterator, Coroutine
from typing import Any

async def cinque() -> int:
    return 5

async def numeri() -> AsyncIterator[int]:
    yield 1

chiamata: Coroutine[Any, Any, int] = cinque()
print(type(chiamata).__name__, asyncio.run(chiamata), type(numeri()).__name__)
```

```uscita
coroutine 5 async_generator
```

## Descrivere tuple di lunghezza fissa o variabile {#tipi-tupla}
sintassi: tuple[int, str]   /   tuple[int, ...]
cosa: `tuple[int, str]` è una tupla di esattamente due elementi con quei tipi; `tuple[int, ...]` è una tupla di qualunque lunghezza di soli `int`.
cerca: tuple tipo lunghezza fissa variabile ellipsis ... coordinate annotazione tupla typing
livello: base
vedi: py.typing-collezioni

```python
def coordinata() -> tuple[float, float]:
    return 45.4, 9.2

def voti() -> tuple[int, ...]:
    return (7, 8, 9, 10)

x, y = coordinata()
print(x, y, sum(voti()))
```

```uscita
45.4 9.2 34
```

## Passare una classe come valore con type[…] {#tipi-classe-come-valore}
sintassi: classe: type[Tipo]
cosa: `type[A]` indica che il parametro è una classe (non un’istanza) che è `A` o una sua sottoclasse: serve per le funzioni che creano oggetti.
cerca: type[Classe] classe come parametro factory istanziare tipo della classe typing metaclasse
livello: medio
vedi: py.typing-funzione-generica

```python
class Animale:
    verso = '...'

class Cane(Animale):
    verso = 'bau'

def crea[A: Animale](classe: type[A]) -> A:
    return classe()

print(crea(Cane).verso, type(crea(Cane)).__name__)
```

```uscita
bau Cane
```

## Controllare con isinstance una unione di tipi {#tipi-isinstance-unione}
sintassi: isinstance(valore, int | float)
cosa: `isinstance` accetta una unione con `|` oppure una tupla di classi; non accetta invece i tipi generici parametrizzati come `list[int]`.
cerca: isinstance unione | tupla di tipi list[int] TypeError generico parametrizzato runtime
livello: medio
vedi: py.oggetto-isinstance

Per controllare gli elementi di una lista devi scorrerli: `all(isinstance(x, int) for x in lista)`.

```python
valore = 3.5
print(isinstance(valore, int | float))
print(isinstance('a', (int, str)))
try:
    isinstance([1], list[int])
except TypeError as errore:
    print(errore)
```

```uscita
True
True
isinstance() argument 2 cannot be a parameterized generic
```

## Descrivere una funzione con un Protocol {#tipi-protocol-call}
sintassi: class Nome(Protocol): def __call__(self, …) -> …
cosa: Un `Protocol` con `__call__` descrive una funzione con parametri con nome o facoltativi, cosa che `Callable` non sa esprimere.
cerca: Protocol __call__ callable protocol firma con nomi parametri keyword funzione callback typing
livello: avanzato
vedi: py.typing-protocol, py.typing-callable

```python
from typing import Protocol

class Saluto(Protocol):
    def __call__(self, nome: str) -> str: ...

def formale(nome: str) -> str:
    return f'Gentile {nome}'

def usa(saluto: Saluto) -> None:
    print(saluto(nome='Anna'))

usa(formale)
```

```uscita
Gentile Anna
```

## Controllare i tipi mentre il programma gira {#tipi-controllo-runtime}
sintassi: if not isinstance(valore, tipo): raise TypeError(…)
cosa: Le annotazioni non vengono controllate a runtime: ai bordi del programma (input, file, rete) valida con `isinstance` e solleva un errore chiaro.
cerca: validazione runtime isinstance TypeError controllo tipi annotazioni ignorate pydantic dati esterni
livello: medio
vedi: py.tipi-isinstance-unione

`bool` è sottoclasse di `int`: `isinstance(True, int)` è vero, quindi escludilo se serve.

```python
def leggi_eta(valore: object) -> int:
    if not isinstance(valore, int) or isinstance(valore, bool):
        raise TypeError(f'serve un intero, non {type(valore).__name__}')
    return valore

print(leggi_eta(30))
try:
    leggi_eta('30')
except TypeError as errore:
    print(errore)
```

```uscita
30
serve un intero, non str
```

## Scrivere una classe generica con Generic {#tipi-generic-classico}
sintassi: class Classe(Generic[T]): …
cosa: Prima della sintassi `class C[T]` (3.12) una classe generica estendeva `Generic[T]` con `T` creato da `TypeVar`.
cerca: Generic TypeVar classe generica vecchio stile pre 3.12 Generic[T] typing codice esistente
livello: medio
vedi: py.typing-classe-generica, py.tipi-typevar-classico

```python
from typing import Generic, TypeVar

T = TypeVar('T')

class Scatola(Generic[T]):
    def __init__(self, valore: T) -> None:
        self.valore = valore

    def prendi(self) -> T:
        return self.valore

print(Scatola[int](3).prendi(), Scatola('x').prendi())
```

```uscita
3 x
```

## Controllare i tipi con mypy {#tipi-mypy}
sintassi: mypy file.py   /   mypy --strict cartella
cosa: `mypy` legge le annotazioni e segnala i tipi che non quadrano senza eseguire il programma; `--strict` attiva tutti i controlli.
cerca: mypy pyright type checker controllo tipi statico strict installare linter errori
livello: base
prova: doc
vedi: py.typing-annotazioni

In alternativa esistono `pyright` e `ty`; l’editor (Pylance, PyCharm) fa lo stesso controllo mentre scrivi.

```bash
python -m pip install mypy
mypy --strict app.py
```

## Zittire un errore del controllore di tipi {#tipi-type-ignore}
sintassi: istruzione  # type: ignore[codice]
cosa: Il commento `# type: ignore` spegne gli errori di tipo su quella riga; indicare il codice tra parentesi evita di nascondere anche altri problemi.
cerca: type ignore mypy silenziare errore falso positivo commento pyright ignore codice errore
livello: medio
vedi: py.tipi-cast

Con `warn_unused_ignores = true` mypy avvisa quando un `ignore` non serve più.

```python
valore: int = 'testo'  # type: ignore[assignment]
print(valore)
```

```uscita
testo
```
