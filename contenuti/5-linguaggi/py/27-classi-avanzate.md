---
argomento: classi-avanzate
titolo: Classi avanzate e metodi speciali
intro: Metodi speciali, slots, descrittori, metaclassi, classi astratte, ereditarietà multipla e copia personalizzata.
---

## Usare un oggetto come chiave con __hash__ {#classe-hash}
sintassi: def __hash__(self): return hash((self.a, self.b))
cosa: Per mettere gli oggetti in un `set` o come chiavi di un dizionario servono `__eq__` e `__hash__` coerenti: oggetti uguali devono avere lo stesso hash.
cerca: hash eq set chiave dizionario unhashable type hashable oggetto uguaglianza TypeError
concetto: oggetto.hash
livello: medio
vedi: py.classe-eq

Se definisci `__eq__` senza `__hash__`, Python mette `__hash__ = None` e l’oggetto non è più utilizzabile in un insieme.

```python
class Punto:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __eq__(self, altro):
        return isinstance(altro, Punto) and (self.x, self.y) == (altro.x, altro.y)

    def __hash__(self):
        return hash((self.x, self.y))

insieme = {Punto(1, 2), Punto(1, 2), Punto(3, 4)}
print(len(insieme), Punto(1, 2) in insieme)
```

```uscita
2 True
```

## Confrontare con altri tipi usando NotImplemented {#classe-eq-notimplemented}
sintassi: return NotImplemented
cosa: Se `__eq__` non sa confrontare con quel tipo restituisce `NotImplemented`: Python prova il confronto dall’altro lato e poi risponde `False`.
cerca: NotImplemented __eq__ confronto tipi diversi operatori binari riflesso errore comune
livello: medio
vedi: py.classe-eq, py.classe-radd

Non sollevare `TypeError` e non restituire `False` a mano: il valore speciale lascia all’altro operando la possibilità di rispondere.

```python
class Metro:
    def __init__(self, valore):
        self.valore = valore

    def __eq__(self, altro):
        if not isinstance(altro, Metro):
            return NotImplemented
        return self.valore == altro.valore

print(Metro(2) == Metro(2), Metro(2) == 'due', Metro(2) != Metro(3))
```

```uscita
True False True
```

## Generare tutti i confronti con total_ordering {#classe-total-ordering}
sintassi: @functools.total_ordering
cosa: Scrivi solo `__eq__` e uno tra `__lt__`, `__le__`, `__gt__`, `__ge__`: il decoratore ricava gli altri tre confronti.
cerca: total_ordering functools ordinare oggetti confronti lt le gt ge sorted max versione
concetto: oggetto.confronto-ordine
livello: medio
vedi: py.classe-lt

```python
from functools import total_ordering

@total_ordering
class Versione:
    def __init__(self, maggiore, minore):
        self.numeri = (maggiore, minore)

    def __eq__(self, altro):
        return self.numeri == altro.numeri

    def __lt__(self, altro):
        return self.numeri < altro.numeri

print(Versione(1, 2) <= Versione(1, 3), Versione(2, 0) > Versione(1, 9))
```

```uscita
True True
```

## Definire l’operatore in con __contains__ {#classe-contains}
sintassi: def __contains__(self, elemento)
cosa: `elemento in oggetto` chiama `__contains__`; senza di lui Python prova `__iter__` e poi `__getitem__`.
cerca: contains in operatore appartenenza oggetto not in membership metodo speciale
concetto: oggetto.contiene
livello: medio
vedi: py.classe-iter

```python
class Rubrica:
    def __init__(self, nomi):
        self.nomi = nomi

    def __contains__(self, nome):
        return nome.casefold() in (n.casefold() for n in self.nomi)

rubrica = Rubrica(['Anna', 'Marco'])
print('anna' in rubrica, 'Luca' in rubrica, 'Luca' not in rubrica)
```

```uscita
True False True
```

## Chiamare un oggetto come una funzione {#classe-call}
sintassi: def __call__(self, argomenti)
cosa: `__call__` rende l’istanza chiamabile con le parentesi: utile per funzioni che ricordano uno stato o per oggetti configurabili.
cerca: __call__ callable oggetto come funzione functor istanza chiamabile stato
concetto: oggetto.chiamabile
livello: medio
vedi: py.fn-closure

```python
class Moltiplicatore:
    def __init__(self, fattore):
        self.fattore = fattore

    def __call__(self, valore):
        return valore * self.fattore

doppio = Moltiplicatore(2)
print(doppio(21), callable(doppio), list(map(doppio, [1, 2, 3])))
```

```uscita
42 True [2, 4, 6]
```

## Decidere quando un oggetto è vero o falso {#classe-bool}
sintassi: def __bool__(self)
cosa: `if oggetto:` chiama `__bool__`; se manca usa `__len__` (vero se diverso da zero) e se manca anche quello l’oggetto è sempre vero.
cerca: __bool__ truthy falsy veritiero falso oggetto vuoto if oggetto len
livello: medio
vedi: py.cond-veri-falsi

```python
class Carrello:
    def __init__(self):
        self.articoli = []

    def __bool__(self):
        return bool(self.articoli)

carrello = Carrello()
print(bool(carrello))
carrello.articoli.append('pane')
print(bool(carrello))
```

```uscita
False
True
```

## Sommare oggetti con sum e __radd__ {#classe-radd}
sintassi: def __radd__(self, altro)
cosa: Quando `a + b` fallisce perché `a` non conosce `b`, Python prova `b.__radd__(a)`: serve per `sum(...)`, che parte da `0`.
cerca: __radd__ sum riflesso operatore destra 0 + oggetto somma di oggetti
livello: avanzato
vedi: py.classe-add

```python
class Importo:
    def __init__(self, euro):
        self.euro = euro

    def __add__(self, altro):
        return Importo(self.euro + altro.euro)

    def __radd__(self, altro):
        return self if altro == 0 else NotImplemented

    def __repr__(self):
        return f'Importo({self.euro})'

print(sum([Importo(5), Importo(10)]))
```

```uscita
Importo(15)
```

## Definire segno e valore assoluto {#classe-operatori-unari}
sintassi: def __neg__(self)   /   def __abs__(self)
cosa: `-oggetto` chiama `__neg__` e `abs(oggetto)` chiama `__abs__`; esistono anche `__pos__`, `__invert__` e `__round__`.
cerca: __neg__ __abs__ operatori unari meno negativo vettore valore assoluto __pos__ __invert__
livello: avanzato
vedi: py.classe-add

```python
class Vettore:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __neg__(self):
        return Vettore(-self.x, -self.y)

    def __abs__(self):
        return (self.x ** 2 + self.y ** 2) ** 0.5

    def __repr__(self):
        return f'Vettore({self.x}, {self.y})'

print(-Vettore(3, 4), abs(Vettore(3, 4)))
```

```uscita
Vettore(-3, -4) 5.0
```

## Leggere e scrivere con le parentesi quadre {#classe-setitem}
sintassi: def __getitem__(self, chiave)   /   def __setitem__(self, chiave, valore)
cosa: `oggetto[k]` chiama `__getitem__`, `oggetto[k] = v` chiama `__setitem__` e `del oggetto[k]` chiama `__delitem__`; la chiave può essere una fetta.
cerca: __getitem__ __setitem__ __delitem__ slice fetta parentesi quadre indice oggetto contenitore
livello: medio
vedi: py.classe-len-getitem

Con `p[:2]` l’argomento ricevuto è un oggetto `slice`: passandolo a una lista ottieni la fetta.

```python
class Playlist:
    def __init__(self, brani):
        self.brani = list(brani)

    def __getitem__(self, posizione):
        return self.brani[posizione]

    def __setitem__(self, posizione, valore):
        self.brani[posizione] = valore

p = Playlist(['a', 'b', 'c', 'd'])
p[0] = 'z'
print(p[:2], p[-1])
```

```uscita
['z', 'b'] d
```

## Personalizzare le f-string con __format__ {#classe-format}
sintassi: def __format__(self, specifica)
cosa: Dopo i due punti di una f-string, `{oggetto:specifica}`, Python chiama `__format__` con il testo della specifica: puoi inventarne di tue.
cerca: __format__ f-string format specifica personalizzata formattare oggetto format spec
livello: avanzato
vedi: py.str-fstring

```python
class Euro:
    def __init__(self, valore):
        self.valore = valore

    def __format__(self, specifica):
        if specifica == 'testo':
            return f'{self.valore} euro'
        return format(self.valore, specifica) + ' EUR'

prezzo = Euro(12.5)
print(f'{prezzo:testo}', f'{prezzo:.2f}')
```

```uscita
12.5 euro 12.50 EUR
```

## Scrivere un iteratore con __next__ {#classe-next}
sintassi: def __iter__(self): return self   /   def __next__(self)
cosa: Un iteratore restituisce sé stesso da `__iter__` e a ogni `__next__` il valore successivo; alla fine solleva `StopIteration`.
cerca: __next__ iteratore iterator protocollo StopIteration classe iteratore for personalizzato
livello: avanzato
vedi: py.classe-iter, py.generatore-next

Un generatore con `yield` fa lo stesso in meno righe: scrivi la classe solo se serve stato o altri metodi.

```python
class Conto:
    def __init__(self, fino):
        self.corrente = 0
        self.fino = fino

    def __iter__(self):
        return self

    def __next__(self):
        if self.corrente >= self.fino:
            raise StopIteration
        self.corrente += 1
        return self.corrente

print(list(Conto(3)))
```

```uscita
[1, 2, 3]
```

## Risparmiare memoria con __slots__ {#classe-slots}
sintassi: __slots__ = ('attributo1', 'attributo2')
cosa: Con `__slots__` gli attributi consentiti sono fissati in anticipo e le istanze non hanno il dizionario `__dict__`: meno memoria e niente attributi inventati.
cerca: __slots__ memoria attributi fissi __dict__ ottimizzare AttributeError istanze molte
livello: avanzato
vedi: py.dataclass-slots

```python
class Punto:
    __slots__ = ('x', 'y')

    def __init__(self, x, y):
        self.x = x
        self.y = y

p = Punto(1, 2)
try:
    p.z = 3
except AttributeError as errore:
    print(type(errore).__name__)
print(hasattr(p, '__dict__'))
```

```uscita
AttributeError
False
```

## Esporre un attributo in sola lettura {#classe-sola-lettura}
sintassi: @property senza setter
cosa: Una property con solo il getter si legge ma non si assegna: tentare di scriverla solleva `AttributeError`.
cerca: sola lettura read only property senza setter attributo non modificabile AttributeError
concetto: oggetto.sola-lettura
livello: medio
vedi: py.classe-property

```python
class Cerchio:
    def __init__(self, raggio):
        self._raggio = raggio

    @property
    def raggio(self):
        return self._raggio

c = Cerchio(2)
try:
    c.raggio = 5
except AttributeError:
    print('non assegnabile')
print(c.raggio)
```

```uscita
non assegnabile
2
```

## Calcolare un attributo con un descrittore {#classe-descrittore-get}
sintassi: def __get__(self, oggetto, classe=None)
cosa: Un descrittore è un oggetto assegnato a un attributo di classe: leggendo l’attributo Python chiama il suo `__get__`. Così funzionano `property`, i metodi e `classmethod`.
cerca: descrittore descriptor __get__ protocollo attributo di classe property come funziona
livello: avanzato
vedi: py.classe-property, py.classe-descrittore-set

```python
class Maiuscolo:
    def __get__(self, oggetto, classe=None):
        return oggetto.nome.upper()

class Contatto:
    nome_grande = Maiuscolo()

    def __init__(self, nome):
        self.nome = nome

print(Contatto('Anna').nome_grande)
```

```uscita
ANNA
```

## Validare un attributo con un descrittore {#classe-descrittore-set}
sintassi: def __set__(self, oggetto, valore)   /   def __set_name__(self, classe, nome)
cosa: `__set__` intercetta le assegnazioni e `__set_name__` riceve il nome dell’attributo: un solo descrittore controlla molti campi di molte classi.
cerca: descrittore __set__ __set_name__ validazione attributo riutilizzabile property generica descriptor
livello: avanzato
vedi: py.classe-descrittore-get

Con `p.prezzo = -1` il descrittore solleva `ValueError`.

```python
class Positivo:
    def __set_name__(self, classe, nome):
        self.nome = nome

    def __set__(self, oggetto, valore):
        if valore <= 0:
            raise ValueError(f'{self.nome} deve essere positivo')
        oggetto.__dict__[self.nome] = valore

class Prodotto:
    prezzo = Positivo()

p = Prodotto()
p.prezzo = 5
print(p.prezzo)
```

```uscita
5
```

## Reagire alla creazione delle sottoclassi {#classe-init-subclass}
sintassi: def __init_subclass__(cls, **kwargs)
cosa: Il metodo speciale `__init_subclass__` viene chiamato sulla classe madre ogni volta che nasce una sottoclasse: ideale per registri di plugin e controlli.
cerca: __init_subclass__ sottoclasse registro plugin hook creazione classe metaclasse alternativa
livello: avanzato
vedi: py.classe-metaclasse, py.decoratore-registro

```python
class Plugin:
    registro = []

    def __init_subclass__(cls, **kwargs):
        super().__init_subclass__(**kwargs)
        Plugin.registro.append(cls.__name__)

class Esporta(Plugin):
    pass

class Importa(Plugin):
    pass

print(Plugin.registro)
```

```uscita
['Esporta', 'Importa']
```

## Personalizzare le classi con una metaclasse {#classe-metaclasse}
sintassi: class Meta(type): …   /   class Classe(metaclass=Meta)
cosa: Una metaclasse è la «classe delle classi»: eredita da `type` e personalizza come le classi vengono create; le sottoclassi la ereditano.
cerca: metaclass metaclasse type __new__ classe delle classi registro framework orm django
livello: avanzato
vedi: py.classe-init-subclass, py.classe-type-dinamico

Quasi sempre `__init_subclass__` o un decoratore di classe bastano e sono più semplici.

```python
class Registrata(type):
    classi = []

    def __new__(meta, nome, basi, attributi):
        classe = super().__new__(meta, nome, basi, attributi)
        meta.classi.append(nome)
        return classe

class Modello(metaclass=Registrata):
    pass

class Utente(Modello):
    pass

print(Registrata.classi, type(Utente).__name__)
```

```uscita
['Modello', 'Utente'] Registrata
```

## Creare una classe a runtime con type {#classe-type-dinamico}
sintassi: type(nome, basi, dizionario)
cosa: `type` con tre argomenti costruisce una classe da un nome, una tupla di classi madri e un dizionario di attributi e metodi.
cerca: type tre argomenti classe dinamica creare classe runtime metaprogrammazione dinamica
livello: avanzato
vedi: py.classe-metaclasse

```python
def saluta(self):
    return f'ciao da {self.nome}'

Persona = type('Persona', (), {'nome': 'Anna', 'saluta': saluta})
p = Persona()
print(p.saluta(), type(p).__name__)
```

```uscita
ciao da Anna Persona
```

## Definire una classe astratta con ABC {#classe-abc}
sintassi: class Madre(ABC): @abstractmethod def metodo(self)
cosa: Una classe con metodi `@abstractmethod` non si può istanziare: le sottoclassi devono ridefinirli tutti, altrimenti `TypeError`.
cerca: ABC abstractmethod classe astratta interfaccia abc istanziare TypeError metodo astratto
concetto: oggetto.classe-astratta
livello: medio
vedi: py.typing-protocol

```python
from abc import ABC, abstractmethod

class Forma(ABC):
    @abstractmethod
    def area(self): ...

class Quadrato(Forma):
    def area(self):
        return 9

try:
    Forma()
except TypeError as errore:
    print(errore)
print(Quadrato().area())
```

```uscita
Can't instantiate abstract class Forma without an implementation for abstract method 'area'
9
```

## Capire l’ordine di ricerca dei metodi con MRO {#classe-mro}
sintassi: Classe.__mro__   /   Classe.mro()
cosa: Con più classi madri Python cerca il metodo nell’ordine dell’MRO (linearizzazione C3): prima la classe, poi le madri da sinistra a destra, senza ripetizioni.
cerca: MRO method resolution order __mro__ ereditarietà multipla diamante C3 ordine ricerca metodi
livello: avanzato
vedi: py.classe-super-multiplo

```python
class A:
    def chi(self):
        return 'A'

class B(A):
    pass

class C(A):
    def chi(self):
        return 'C'

class D(B, C):
    pass

print([k.__name__ for k in D.__mro__], D().chi())
```

```uscita
['D', 'B', 'C', 'A', 'object'] C
```

## Chiamare i metodi di più classi madri con super {#classe-super-multiplo}
sintassi: super().metodo()
cosa: `super()` non va alla madre scritta nella riga, ma alla classe successiva nell’MRO: con l’ereditarietà multipla ogni classe può passare la mano alla prossima.
cerca: super ereditarietà multipla cooperativa mro catena metodi madre successiva diamante
livello: avanzato
vedi: py.classe-mro, py.classe-sovrascrivi

```python
class Cifra:
    def salva(self):
        return ['cifra']

class Log:
    def salva(self):
        return ['log'] + super().salva()

class Archivio(Log, Cifra):
    pass

print(Archivio().salva())
```

```uscita
['log', 'cifra']
```

## Aggiungere funzioni a una classe con un mixin {#classe-mixin}
sintassi: class Classe(MioMixin, Base)
cosa: Un mixin è una piccola classe che fornisce solo alcuni metodi e non si usa da sola: la mescoli ad altre classi con l’ereditarietà.
cerca: mixin mix-in riuso comportamento ereditarietà multipla metodi condivisi to_json serializzazione
livello: medio
vedi: py.classe-eredita, py.classe-mro

Metti i mixin prima della classe base nell’elenco delle madri, così i loro metodi vengono trovati per primi.

```python
import json

class JsonMixin:
    def to_json(self):
        return json.dumps(self.__dict__)

class Contatto(JsonMixin):
    def __init__(self, nome, citta):
        self.nome = nome
        self.citta = citta

print(Contatto('Anna', 'Roma').to_json())
```

```uscita
{"nome": "Anna", "citta": "Roma"}
```

## Gestire gli attributi mancanti con __getattr__ {#classe-getattr}
sintassi: def __getattr__(self, nome)
cosa: Python chiama `__getattr__` solo quando l’attributo non si trova normalmente: serve per delegare a un altro oggetto o leggere un dizionario come attributi.
cerca: __getattr__ attributo mancante delega proxy attributi dinamici AttributeError __getattribute__
livello: avanzato
vedi: py.oggetto-getattr, py.classe-setattr

Se non trovi il nome solleva `AttributeError`, altrimenti `hasattr` e `getattr` con il predefinito smettono di funzionare.

```python
class Configurazione:
    def __init__(self, dati):
        self._dati = dati

    def __getattr__(self, nome):
        try:
            return self._dati[nome]
        except KeyError:
            raise AttributeError(nome) from None

c = Configurazione({'porta': 8080})
print(c.porta, hasattr(c, 'host'))
```

```uscita
8080 False
```

## Intercettare ogni assegnazione con __setattr__ {#classe-setattr}
sintassi: def __setattr__(self, nome, valore)
cosa: `__setattr__` viene chiamato a ogni `oggetto.nome = valore`: puoi validare, registrare o vietare le modifiche, poi scrivere con `super().__setattr__`.
cerca: __setattr__ intercettare assegnazione attributo immutabile validazione oggetto setattr controllo
livello: avanzato
vedi: py.classe-getattr, py.dataclass-frozen

```python
class Fisso:
    def __init__(self, nome):
        self.nome = nome

    def __setattr__(self, chiave, valore):
        if hasattr(self, chiave):
            raise AttributeError(f'{chiave} non modificabile')
        super().__setattr__(chiave, valore)

f = Fisso('Anna')
try:
    f.nome = 'Luca'
except AttributeError as errore:
    print(errore)
```

```uscita
nome non modificabile
```

## Vedere gli attributi di un oggetto con vars {#classe-vars}
sintassi: vars(oggetto)   /   oggetto.__dict__
cosa: Restituisce il dizionario degli attributi dell’istanza: è quello vero, quindi scrivendoci cambi l’oggetto.
cerca: vars __dict__ attributi oggetto dizionario introspezione dump stato istanza
livello: medio
vedi: py.debug-ispeziona

Le istanze con `__slots__` non hanno `__dict__`.

```python
class Punto:
    def __init__(self, x, y):
        self.x = x
        self.y = y

p = Punto(1, 2)
print(vars(p), p.__dict__ is vars(p))
vars(p)['z'] = 3
print(p.z)
```

```uscita
{'x': 1, 'y': 2} True
3
```

## Controllare la copia profonda con __deepcopy__ {#classe-deepcopy-personalizzato}
sintassi: def __deepcopy__(self, memo)
cosa: `copy.deepcopy` chiama `__deepcopy__` se esiste: la usi per condividere risorse che non si possono duplicare, come una connessione.
cerca: __deepcopy__ __copy__ copy deepcopy personalizzata memo risorsa condivisa connessione copia oggetto
livello: avanzato
vedi: py.copia-profonda, py.oggetto-copia

Passa sempre `memo` alle `deepcopy` interne, così i riferimenti ripetuti restano condivisi.

```python
import copy

class Sessione:
    def __init__(self, utente):
        self.utente = utente
        self.connessione = object()

    def __deepcopy__(self, memo):
        copia = Sessione(copy.deepcopy(self.utente, memo))
        copia.connessione = self.connessione
        return copia

s = Sessione(['Anna'])
c = copy.deepcopy(s)
print(c.utente is s.utente, c.connessione is s.connessione)
```

```uscita
False True
```

## Gestire le chiavi mancanti con __missing__ {#classe-missing}
sintassi: class Mio(dict): def __missing__(self, chiave)
cosa: Un dizionario ereditato da `dict` chiama `__missing__` quando `d[chiave]` non trova la chiave: restituisci un valore o solleva `KeyError`.
cerca: __missing__ dict sottoclasse chiave mancante valore predefinito defaultdict personalizzato KeyError
livello: avanzato
vedi: py.dizionario-defaultdict

`defaultdict` salva nel dizionario il valore creato; `__missing__` lo salva solo se lo scrivi tu.

```python
class Rubrica(dict):
    def __missing__(self, chiave):
        return f'{chiave}: sconosciuto'

r = Rubrica({'Anna': '333 000 0101'})
print(r['Anna'])
print(r['Luca'], len(r))
```

```uscita
333 000 0101
Luca: sconosciuto 1
```

## Estendere un dizionario con UserDict {#classe-userdict}
sintassi: from collections import UserDict
cosa: Se erediti da `dict`, metodi come `update` ignorano il tuo `__setitem__`; `UserDict` li fa passare tutti dai tuoi metodi.
cerca: UserDict UserList UserString ereditare dict list __setitem__ update ignorato sottoclasse contenitore
livello: avanzato
vedi: py.classe-missing

```python
from collections import UserDict

class DizionarioMaiuscolo(UserDict):
    def __setitem__(self, chiave, valore):
        super().__setitem__(chiave.upper(), valore)

d = DizionarioMaiuscolo()
d['anna'] = 1
d.update(marco=2)
print(dict(d))
```

```uscita
{'ANNA': 1, 'MARCO': 2}
```

## Eseguire codice quando un oggetto viene distrutto {#classe-del}
sintassi: def __del__(self)
cosa: `__del__` viene chiamato quando l’oggetto sparisce dalla memoria; il momento esatto non è garantito, quindi non affidargli la chiusura di risorse.
cerca: __del__ distruttore finalizzatore garbage collector del oggetto distrutto chiusura risorse
concetto: oggetto.distruttore
livello: avanzato
vedi: py.eccezione-risorsa, py.decoratore-contesto-classe

Per file, connessioni e blocchi usa `with` o `try … finally`, non `__del__`.

```python
class Risorsa:
    def __init__(self, nome):
        self.nome = nome

    def __del__(self):
        print('chiudo', self.nome)

r = Risorsa('db')
del r
print('fine')
```

```uscita
chiudo db
fine
```

## Tenere riferimenti deboli con weakref {#classe-weakref}
sintassi: weakref.ref(oggetto)   /   weakref.WeakValueDictionary()
cosa: Un riferimento debole non tiene in vita l’oggetto: quando nessun altro lo usa sparisce da solo, anche dalla cache che lo conteneva.
cerca: weakref WeakValueDictionary riferimento debole cache memoria garbage collection WeakSet
livello: avanzato
vedi: py.classe-del, py.decoratore-lru-cache

```python
import weakref

class Immagine:
    pass

cache = weakref.WeakValueDictionary()
img = Immagine()
cache['a'] = img
print('a' in cache)
del img
print('a' in cache)
```

```uscita
True
False
```

## Evitare la lista condivisa tra le istanze {#classe-attributo-mutabile}
sintassi: self.elenco = [] dentro __init__
cosa: Un attributo di classe mutabile (lista, dizionario, insieme) è uno solo per tutte le istanze: crealo in `__init__` per averne uno ciascuna.
cerca: attributo di classe mutabile condiviso lista bug errore comune istanze trappola
livello: base
vedi: py.classe-attributi, py.fn-default-mutabile

```python
class Squadra:
    membri = []

    def aggiungi(self, nome):
        self.membri.append(nome)

a = Squadra()
b = Squadra()
a.aggiungi('Anna')
print(b.membri)
```

```uscita
['Anna']
```

## Controllare la creazione dell’oggetto con __new__ {#classe-new}
sintassi: def __new__(cls, …)
cosa: `__new__` crea l’oggetto prima che `__init__` lo inizializzi: lo ridefinisci per i singleton o per le sottoclassi di tipi immutabili come `int` e `str`.
cerca: __new__ singleton istanza unica creazione oggetto immutabile cls costruttore __init__ differenza
livello: avanzato
vedi: py.classe-init

```python
class Singolo:
    _istanza = None

    def __new__(cls):
        if cls._istanza is None:
            cls._istanza = super().__new__(cls)
        return cls._istanza

print(Singolo() is Singolo())
```

```uscita
True
```

## Riconoscere le capacità con collections.abc {#classe-isinstance-abc}
sintassi: isinstance(oggetto, collections.abc.Iterable)
cosa: Le classi di `collections.abc` descrivono capacità (iterabile, contenitore, chiamabile): `isinstance` le riconosce anche negli oggetti che hanno solo i metodi giusti.
cerca: collections.abc Iterable Sized Callable Mapping Sequence isinstance duck typing capacità controllo
livello: avanzato
vedi: py.oggetto-isinstance, py.tipi-abstract-collezioni

```python
from collections.abc import Callable, Iterable, Sized

print(isinstance([1], Iterable), isinstance('ciao', Sized), isinstance(len, Callable))
print(isinstance(5, Iterable))
```

```uscita
True True True
False
```
