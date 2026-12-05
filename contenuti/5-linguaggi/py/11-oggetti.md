---
argomento: oggetti
titolo: Oggetti e classi
intro: Definire classi, costruttori, attributi, metodi, proprietà, ereditarietà e i metodi speciali più utili.
---

## Definire una classe {#classe-def}
sintassi: class Nome:
cosa: `class` crea un nuovo tipo di oggetto. Per convenzione il nome è in `CamelCase`; la prima stringa del corpo è la docstring.
cerca: class classe definire tipo oggetto CamelCase modello struttura
concetto: oggetto.classe
livello: base

```python
class Contatto:
    """Una persona della rubrica."""

print(Contatto.__name__)
print(Contatto.__doc__)
```

```uscita
Contatto
Una persona della rubrica.
```

## Scrivere il costruttore con __init__ {#classe-init}
sintassi: def __init__(self, parametri):
cosa: `__init__` è chiamato quando crei un oggetto e prepara i suoi attributi; `self` è l’oggetto che si sta costruendo.
cerca: init costruttore constructor self attributi inizializzare dunder istanza
concetto: oggetto.costruttore
livello: base

```python
class Contatto:
    def __init__(self, nome, citta):
        self.nome = nome
        self.citta = citta

anna = Contatto('Anna', 'Roma')
print(anna.nome, anna.citta)
```

```uscita
Anna Roma
```

## Creare un oggetto {#classe-crea}
sintassi: oggetto = NomeClasse(argomenti)
cosa: Si chiama la classe come una funzione, senza `new`: ogni chiamata crea un oggetto indipendente con i propri attributi.
cerca: istanza istanziare creare oggetto new costruire chiamare classe
concetto: oggetto.crea
livello: base

```python
class Contatto:
    def __init__(self, nome):
        self.nome = nome

anna = Contatto('Anna')
marco = Contatto('Marco')
print(anna.nome, marco.nome, anna is marco)
```

```uscita
Anna Marco False
```

## Distinguere attributi di istanza e di classe {#classe-attributi}
sintassi: self.attributo · NomeClasse.attributo
cosa: Un attributo assegnato a `self` appartiene al singolo oggetto; uno scritto nel corpo della classe è condiviso da tutti.
cerca: attributo di classe istanza condiviso contatore self variabile classe static campo
livello: base

```python
class Contatto:
    totale = 0

    def __init__(self, nome):
        self.nome = nome
        Contatto.totale += 1

Contatto('Anna')
Contatto('Marco')
print(Contatto.totale)
```

```uscita
2
```

## Aggiungere un metodo a una classe {#classe-metodo}
sintassi: def metodo(self, parametri):
cosa: Un metodo è una funzione dentro la classe il cui primo parametro, `self`, riceve l’oggetto su cui lo chiami.
cerca: metodo method self funzione classe chiamare oggetto comportamento
concetto: oggetto.metodo
livello: base

```python
class Contatto:
    def __init__(self, nome, citta):
        self.nome = nome
        self.citta = citta

    def presenta(self):
        return f'{self.nome} abita a {self.citta}'

print(Contatto('Anna', 'Roma').presenta())
```

```uscita
Anna abita a Roma
```

## Rappresentare un oggetto come testo {#classe-str-repr}
sintassi: def __str__(self) · def __repr__(self)
cosa: `__str__` dà il testo per `print` e `str()`; `__repr__` dà una descrizione per il programmatore, usata anche nelle liste.
cerca: str repr toString stampare oggetto rappresentazione testo dunder print leggibile
concetto: oggetto.testo
livello: base

```python
class Contatto:
    def __init__(self, nome):
        self.nome = nome

    def __str__(self):
        return f'Contatto {self.nome}'

    def __repr__(self):
        return f'Contatto({self.nome!r})'

c = Contatto('Anna')
print(c)
print([c])
```

```uscita
Contatto Anna
[Contatto('Anna')]
```

## Calcolare un valore come se fosse un attributo {#classe-property}
sintassi: @property
cosa: Un metodo con `@property` si legge senza parentesi, come un attributo, ma il valore è calcolato a ogni lettura.
cerca: property proprietà getter attributo calcolato decoratore lettura senza parentesi
concetto: oggetto.proprieta
livello: medio
vedi: py.classe-sola-lettura

```python
class Cerchio:
    def __init__(self, raggio):
        self.raggio = raggio

    @property
    def area(self):
        return 3.14159 * self.raggio ** 2

c = Cerchio(2)
print(round(c.area, 2))
```

```uscita
12.57
```

## Controllare un valore con un setter {#classe-setter}
sintassi: @nome.setter
cosa: Il setter intercetta l’assegnazione `oggetto.nome = valore`: puoi validare o correggere il dato prima di salvarlo.
cerca: setter validazione proprietà assegnazione controllo valore property getter incapsulamento
concetto: oggetto.getter-setter
livello: medio
vedi: py.classe-property

Per rifiutare un valore sbagliato, nel setter solleva `ValueError`.

```python
class Conto:
    _saldo = 0

    @property
    def saldo(self):
        return self._saldo

    @saldo.setter
    def saldo(self, valore):
        self._saldo = max(0, valore)

conto = Conto()
conto.saldo = -5
print(conto.saldo)
```

```uscita
0
```

## Creare un oggetto con un metodo di classe {#classe-classmethod}
sintassi: @classmethod def nome(cls, …)
cosa: Un metodo di classe riceve la classe (`cls`) invece dell’oggetto: tipico per costruttori alternativi.
cerca: classmethod cls metodo di classe costruttore alternativo factory from decoratore
concetto: oggetto.metodo-statico
livello: medio

```python
class Contatto:
    def __init__(self, nome, citta):
        self.nome, self.citta = nome, citta

    @classmethod
    def da_testo(cls, testo):
        nome, citta = testo.split(',')
        return cls(nome, citta)

c = Contatto.da_testo('Anna,Roma')
print(c.nome, c.citta)
```

```uscita
Anna Roma
```

## Scrivere una funzione di utilità dentro la classe {#classe-staticmethod}
sintassi: @staticmethod def nome(parametri)
cosa: Un metodo statico non riceve né `self` né `cls`: è una funzione normale raccolta nel namespace della classe.
cerca: staticmethod metodo statico utility funzione classe senza self decoratore static
concetto: oggetto.metodo-statico
livello: medio
vedi: py.classe-classmethod

```python
class Numeri:
    @staticmethod
    def e_pari(n):
        return n % 2 == 0

print(Numeri.e_pari(4), Numeri.e_pari(7))
```

```uscita
True False
```

## Estendere una classe {#classe-eredita}
sintassi: class Figlia(Madre):
cosa: La classe figlia riceve attributi e metodi della madre e può aggiungerne di nuovi; si indica la madre tra parentesi.
cerca: ereditarietà inheritance extends sottoclasse classe figlia madre derivata genitore
concetto: oggetto.eredita
livello: base

```python
class Persona:
    def __init__(self, nome):
        self.nome = nome

    def presenta(self):
        return f'Sono {self.nome}'

class Studente(Persona):
    pass

print(Studente('Anna').presenta())
```

```uscita
Sono Anna
```

## Ridefinire un metodo e chiamare super {#classe-sovrascrivi}
sintassi: super().metodo()
cosa: Se la figlia definisce un metodo con lo stesso nome della madre, vince la figlia; `super()` permette di riusare quello originale.
cerca: override sovrascrivere super ridefinire metodo ereditato polimorfismo genitore
concetto: oggetto.sovrascrivi
livello: base

```python
class Persona:
    def presenta(self):
        return 'Sono una persona'

class Studente(Persona):
    def presenta(self):
        return super().presenta() + ' e studio'

print(Studente().presenta())
```

```uscita
Sono una persona e studio
```

## Chiamare il costruttore della classe madre {#classe-super-init}
sintassi: super().__init__(parametri)
cosa: Nel costruttore della figlia, `super().__init__` inizializza la parte ereditata, poi si aggiungono gli attributi nuovi.
cerca: super init costruttore genitore ereditarietà inizializzare madre attributi figlia
livello: base

```python
class Persona:
    def __init__(self, nome):
        self.nome = nome

class Studente(Persona):
    def __init__(self, nome, corso):
        super().__init__(nome)
        self.corso = corso

s = Studente('Anna', 'Informatica')
print(s.nome, s.corso)
```

```uscita
Anna Informatica
```

## Verificare di che classe è un oggetto {#oggetto-isinstance}
sintassi: isinstance(oggetto, Classe) · issubclass(Figlia, Madre)
cosa: `isinstance` è vero anche per le classi madri e accetta una tupla di tipi; `type(x) is Classe` controlla solo la classe esatta.
cerca: isinstance issubclass type controllare tipo classe instanceof appartiene sottoclasse
concetto: oggetto.istanza-di
livello: base

```python
class Persona:
    pass

class Studente(Persona):
    pass

s = Studente()
print(isinstance(s, Persona), isinstance(s, Studente), type(s) is Persona)
print(issubclass(Studente, Persona), isinstance(5, (int, float)))
```

```uscita
True True False
True True
```

## Definire l’uguaglianza tra oggetti {#classe-eq}
sintassi: def __eq__(self, altro)
cosa: Di norma `==` confronta l’identità. Con `__eq__` decidi tu quando due oggetti sono uguali, di solito confrontando gli attributi.
cerca: eq uguaglianza confronto oggetti equals dunder == uguali attributi
concetto: oggetto.uguaglianza
livello: medio
vedi: py.dataclass-base, py.classe-hash, py.classe-eq-notimplemented

Se definisci `__eq__` l’oggetto non è più hashable: per usarlo in un `set` aggiungi anche `__hash__`.

```python
class Punto:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __eq__(self, altro):
        return isinstance(altro, Punto) and (self.x, self.y) == (altro.x, altro.y)

print(Punto(1, 2) == Punto(1, 2), Punto(1, 2) is Punto(1, 2))
```

```uscita
True False
```

## Rendere ordinabili gli oggetti {#classe-lt}
sintassi: def __lt__(self, altro)
cosa: Con `__lt__` (minore di) `sorted`, `min` e `max` sanno ordinare i tuoi oggetti; `functools.total_ordering` genera gli altri confronti.
cerca: lt ordinamento confronto sorted oggetti minore dunder total_ordering ordinare classi
livello: avanzato
vedi: py.dataclass-order, py.classe-total-ordering

```python
class Voto:
    def __init__(self, valore):
        self.valore = valore

    def __lt__(self, altro):
        return self.valore < altro.valore

    def __repr__(self):
        return f'Voto({self.valore})'

print(sorted([Voto(8), Voto(6), Voto(9)]))
print(max(Voto(8), Voto(6)))
```

```uscita
[Voto(6), Voto(8), Voto(9)]
Voto(8)
```

## Far usare un oggetto con len e con l’indice {#classe-len-getitem}
sintassi: def __len__(self) · def __getitem__(self, indice)
cosa: Con `__len__` l’oggetto risponde a `len()`; con `__getitem__` si legge con le parentesi quadre e funziona anche con gli slice.
cerca: len getitem dunder collezione contenitore protocollo sequenza indice parentesi quadre
livello: avanzato
vedi: py.classe-setitem

```python
class Rubrica:
    def __init__(self, nomi):
        self.nomi = nomi

    def __len__(self):
        return len(self.nomi)

    def __getitem__(self, indice):
        return self.nomi[indice]

r = Rubrica(['Anna', 'Marco', 'Giulia'])
print(len(r), r[0], r[1:])
```

```uscita
3 Anna ['Marco', 'Giulia']
```

## Rendere un oggetto utilizzabile in un ciclo for {#classe-iter}
sintassi: def __iter__(self)
cosa: `__iter__` restituisce un iteratore: da quel momento l’oggetto si usa in `for`, in `list()` e con lo scompattamento.
cerca: iter iterabile iteratore for dunder ciclo oggetto proprio scorrere __next__
concetto: ciclo.iterabile
livello: avanzato
vedi: py.classe-next

```python
class Rubrica:
    def __init__(self, nomi):
        self.nomi = nomi

    def __iter__(self):
        return iter(self.nomi)

for nome in Rubrica(['Anna', 'Marco']):
    print(nome)
```

```uscita
Anna
Marco
```

## Definire l’operatore + per i propri oggetti {#classe-add}
sintassi: def __add__(self, altro)
cosa: Con `__add__` l’operatore `+` somma i tuoi oggetti; gli altri operatori hanno metodi analoghi, come `__sub__` e `__mul__`.
cerca: add operatore overloading dunder somma oggetti più operator sovraccarico
livello: avanzato

```python
class Importo:
    def __init__(self, euro):
        self.euro = euro

    def __add__(self, altro):
        return Importo(self.euro + altro.euro)

totale = Importo(10) + Importo(5)
print(totale.euro)
```

```uscita
15
```

## Nascondere un attributo per convenzione {#classe-privato}
sintassi: self._nome · self.__nome
cosa: Python non ha campi privati veri: `_nome` segnala «uso interno», `__nome` viene rinominato in `_Classe__nome` per evitare scontri con le sottoclassi.
cerca: privato private incapsulamento underscore name mangling attributo nascosto protetto
concetto: oggetto.privato
livello: medio

```python
class Conto:
    def __init__(self):
        self._saldo = 100
        self.__codice = 1234

c = Conto()
print(c._saldo)
print(hasattr(c, '__codice'), c._Conto__codice)
```

```uscita
100
False 1234
```

## Leggere e scrivere un attributo per nome {#oggetto-getattr}
sintassi: getattr(oggetto, 'nome', predefinito) · setattr(oggetto, 'nome', valore)
cosa: Permettono di usare un nome di attributo scritto in una variabile; `hasattr` lo verifica e `vars` mostra tutti gli attributi.
cerca: getattr setattr hasattr vars dict attributi dinamico riflessione introspezione nome
livello: medio
vedi: py.classe-getattr, py.classe-vars

```python
class Contatto:
    pass

c = Contatto()
setattr(c, 'nome', 'Anna')
print(getattr(c, 'nome'), getattr(c, 'citta', 'n/d'), hasattr(c, 'nome'))
print(vars(c))
```

```uscita
Anna n/d True
{'nome': 'Anna'}
```

## Copiare un oggetto {#oggetto-copia}
sintassi: copy.copy(oggetto)
cosa: Crea un secondo oggetto con gli stessi attributi; è una copia superficiale, quindi le liste interne restano condivise.
cerca: copy copia clonare duplicare oggetto shallow attributi condivisi modulo copy
concetto: oggetto.copia
livello: medio
vedi: py.copia-profonda

```python
import copy

class Contatto:
    def __init__(self, nome):
        self.nome = nome

a = Contatto('Anna')
b = copy.copy(a)
b.nome = 'Marco'
print(a.nome, b.nome)
```

```uscita
Anna Marco
```
