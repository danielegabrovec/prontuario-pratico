---
argomento: dataclass-enum
titolo: Dataclass, Enum e NamedTuple
intro: Classi di dati con dataclasses, costanti con enum e tuple nominate con typing.NamedTuple.
---

## Definire una classe di dati con @dataclass {#dataclass-base}
sintassi: @dataclass class Nome: campo: tipo
cosa: `@dataclass` genera da solo `__init__`, `__repr__` e `__eq__` a partire dai campi annotati: niente codice ripetitivo.
cerca: dataclass classe dati record struttura init repr eq campi annotati
concetto: oggetto.struttura-dati
livello: base
vedi: py.dataclass-field, py.dataclass-frozen

```python
from dataclasses import dataclass

@dataclass
class Contatto:
    nome: str
    citta: str

anna = Contatto('Anna', 'Roma')
print(anna)
print(anna == Contatto('Anna', 'Roma'))
```

```uscita
Contatto(nome='Anna', citta='Roma')
True
```

## Dare valori predefiniti con default e field {#dataclass-field}
sintassi: campo: tipo = valore   ·   campo: list = field(default_factory=list)
cosa: I campi con valore predefinito vanno dopo quelli senza; per liste e dizionari serve `field(default_factory=…)`, così ogni oggetto ha la sua copia.
cerca: field default_factory valore predefinito lista mutabile dataclass campo opzionale
livello: base
vedi: py.dataclass-base

Scrivere `membri: list = []` è un errore: `dataclass` lo rifiuta.

```python
from dataclasses import dataclass, field

@dataclass
class Gruppo:
    nome: str
    membri: list[str] = field(default_factory=list)
    attivo: bool = True

famiglia = Gruppo('Famiglia')
famiglia.membri.append('Anna')
print(famiglia)
print(Gruppo('Amici').membri)
```

```uscita
Gruppo(nome='Famiglia', membri=['Anna'], attivo=True)
[]
```

## Rendere immutabile un oggetto con frozen {#dataclass-frozen}
sintassi: @dataclass(frozen=True)
cosa: Con `frozen=True` i campi non si possono riassegnare dopo la creazione; l’oggetto diventa anche hashable, quindi usabile come chiave di dizionario.
cerca: frozen immutabile congelato sola lettura hashable dataclass FrozenInstanceError
concetto: oggetto.congela
livello: medio

```python
from dataclasses import FrozenInstanceError, dataclass

@dataclass(frozen=True)
class Punto:
    x: int
    y: int

p = Punto(1, 2)
try:
    p.x = 5
except FrozenInstanceError as errore:
    print(type(errore).__name__)
print({p: 'origine'}[Punto(1, 2)])
```

```uscita
FrozenInstanceError
origine
```

## Confrontare e ordinare gli oggetti con order {#dataclass-order}
sintassi: @dataclass(order=True)
cosa: Con `order=True` la classe riceve `<`, `<=`, `>` e `>=`, che confrontano i campi nell’ordine in cui sono dichiarati.
cerca: order ordinare confrontare sorted maggiore minore dataclass ordinamento campi
livello: medio

```python
from dataclasses import dataclass

@dataclass(order=True)
class Versione:
    maggiore: int
    minore: int

versioni = [Versione(3, 12), Versione(3, 9), Versione(2, 7)]
print(sorted(versioni)[0])
print(Versione(3, 13) > Versione(3, 12))
```

```uscita
Versione(maggiore=2, minore=7)
True
```

## Risparmiare memoria con slots {#dataclass-slots}
sintassi: @dataclass(slots=True)
cosa: Con `slots=True` gli oggetti non hanno il dizionario `__dict__`: occupano meno memoria e non accettano attributi non dichiarati.
cerca: slots memoria __slots__ attributi dinamici dataclass ottimizzare
livello: avanzato
da: Python 3.10
vedi: py.classe-slots

```python
from dataclasses import dataclass

@dataclass(slots=True)
class Contatto:
    nome: str

c = Contatto('Anna')
try:
    c.telefono = '333 000 0101'
except AttributeError:
    print('attributo non ammesso')
print(hasattr(c, '__dict__'))
```

```uscita
attributo non ammesso
False
```

## Calcolare un campo con __post_init__ {#dataclass-post-init}
sintassi: def __post_init__(self): …   ·   campo: tipo = field(init=False)
cosa: `__post_init__` gira subito dopo l’`__init__` generato: serve a validare o a calcolare campi derivati, dichiarati con `field(init=False)`.
cerca: __post_init__ campo calcolato validazione dataclass init=False derivato
livello: medio

```python
from dataclasses import dataclass, field

@dataclass
class Contatto:
    nome: str
    cognome: str
    completo: str = field(init=False)

    def __post_init__(self):
        self.completo = f'{self.nome} {self.cognome}'

print(Contatto('Anna', 'Bianchi').completo)
```

```uscita
Anna Bianchi
```

## Convertire in dizionario o copiare con modifiche {#dataclass-asdict}
sintassi: dataclasses.asdict(oggetto)  ·  dataclasses.replace(oggetto, campo=valore)
cosa: `asdict` trasforma l’oggetto in un dizionario (anche per i campi annidati); `replace` crea una copia cambiando solo i campi indicati.
cerca: asdict replace copia modificare dizionario json dataclass convertire campi
livello: medio
vedi: py.dataclass-frozen, py.copy-replace

```python
from dataclasses import asdict, dataclass, replace

@dataclass
class Contatto:
    nome: str
    citta: str

anna = Contatto('Anna', 'Roma')
print(asdict(anna))
print(replace(anna, citta='Milano'))
```

```uscita
{'nome': 'Anna', 'citta': 'Roma'}
Contatto(nome='Anna', citta='Milano')
```

## Definire costanti con nome usando Enum {#enum-base}
sintassi: class Nome(Enum): MEMBRO = valore
cosa: Un `Enum` dà un nome a un insieme chiuso di valori; ogni membro ha `name` e `value`, e si confronta con `is` o `==`.
cerca: enum enumerazione costanti nome valore membri stato opzioni elenco valori fissi
concetto: variabile.enumerazione
livello: base
vedi: py.enum-auto, py.enum-accesso, py.match-costanti

Usare un enum al posto di stringhe o numeri sparsi evita refusi: `Gruppo.AMICI` non si scrive male senza che Python se ne accorga.

```python
from enum import Enum

class Gruppo(Enum):
    FAMIGLIA = 1
    AMICI = 2
    LAVORO = 3

print(Gruppo.AMICI)
print(Gruppo.AMICI.name, Gruppo.AMICI.value)
print(Gruppo.AMICI is Gruppo(2))
```

```uscita
Gruppo.AMICI
AMICI 2
True
```

## Numerare i membri in automatico con auto {#enum-auto}
sintassi: MEMBRO = auto()
cosa: `auto()` assegna a ogni membro il valore successivo, a partire da 1: serve quando il valore numerico non conta.
cerca: auto enum valori automatici numerazione progressiva membri senza numeri
livello: base

```python
from enum import Enum, auto

class Stato(Enum):
    NUOVO = auto()
    IN_CORSO = auto()
    FINITO = auto()

print([(s.name, s.value) for s in Stato])
```

```uscita
[('NUOVO', 1), ('IN_CORSO', 2), ('FINITO', 3)]
```

## Enum con valori testo: StrEnum {#enum-strenum}
sintassi: class Nome(StrEnum): MEMBRO = 'testo'
cosa: I membri di `StrEnum` sono anche stringhe: si confrontano con un testo, si stampano senza prefisso e si usano ovunque serva una `str`.
cerca: StrEnum stringa enum testo json confronto str valori testo
livello: medio
da: Python 3.11

```python
from enum import StrEnum

class Colore(StrEnum):
    ROSSO = 'rosso'
    VERDE = 'verde'

print(Colore.ROSSO, Colore.ROSSO == 'rosso')
print(f'colore: {Colore.VERDE}')
```

```uscita
rosso True
colore: verde
```

## Enum con valori numerici confrontabili: IntEnum {#enum-intenum}
sintassi: class Nome(IntEnum): MEMBRO = numero
cosa: I membri di `IntEnum` si comportano da interi: si confrontano, si ordinano e si sommano; adatto a livelli o priorità.
cerca: IntEnum intero priorità livello confronto ordinamento enum numerico
livello: medio

```python
from enum import IntEnum

class Priorita(IntEnum):
    BASSA = 1
    MEDIA = 2
    ALTA = 3

print(Priorita.ALTA > Priorita.BASSA, Priorita.MEDIA + 1)
print(sorted([Priorita.ALTA, Priorita.BASSA]))
```

```uscita
True 3
[<Priorita.BASSA: 1>, <Priorita.ALTA: 3>]
```

## Trovare un membro per nome o per valore {#enum-accesso}
sintassi: Enum['NOME']  ·  Enum(valore)  ·  list(Enum)
cosa: Le parentesi quadre cercano per nome, le tonde per valore; un valore inesistente solleva `ValueError`, e `list(Enum)` elenca tutti i membri.
cerca: enum cercare per nome per valore iterare membri list ValueError lookup
livello: base
vedi: py.enum-base

```python
from enum import Enum

class Gruppo(Enum):
    FAMIGLIA = 1
    AMICI = 2

print(Gruppo['AMICI'], Gruppo(1))
print(list(Gruppo))
try:
    Gruppo(9)
except ValueError as errore:
    print(errore)
```

```uscita
Gruppo.AMICI Gruppo.FAMIGLIA
[<Gruppo.FAMIGLIA: 1>, <Gruppo.AMICI: 2>]
9 is not a valid Gruppo
```

## Creare una tupla nominata con tipi {#namedtuple-typing}
sintassi: class Nome(NamedTuple): campo: tipo = predefinito
cosa: `typing.NamedTuple` è la forma a classe di `namedtuple`: campi con tipo e valori predefiniti, immutabile e scompattabile come una tupla.
cerca: NamedTuple typing tupla nominata immutabile campi tipo _replace _asdict
livello: medio
vedi: py.namedtuple-crea

Scegli `NamedTuple` per dati immutabili e leggeri, `dataclass` quando servono modifiche o metodi.

```python
from typing import NamedTuple

class Punto(NamedTuple):
    x: int
    y: int = 0

p = Punto(3)
x, y = p
print(p, p.x, y)
print(p._replace(y=5), p._asdict())
```

```uscita
Punto(x=3, y=0) 3 0
Punto(x=3, y=5) {'x': 3, 'y': 0}
```
