---
argomento: collezioni
titolo: Liste, tuple, dizionari e insiemi
intro: Le collezioni di base e le operazioni che si usano ogni giorno, più deque, namedtuple, bisect e heapq.
---

## Creare una lista {#lista-crea}
sintassi: [elemento, elemento, …]
cosa: Una lista è una sequenza ordinata e modificabile di valori, anche di tipi diversi.
cerca: list array elenco vettore creare nuova
concetto: lista.crea
livello: base

```python
nomi = ['Anna', 'Marco', 'Giulia']
vuota = []
print(nomi, len(vuota))
```

```uscita
['Anna', 'Marco', 'Giulia'] 0
```

## Contare gli elementi di una lista {#lista-len}
sintassi: len(lista)
cosa: Restituisce quanti elementi contiene la lista; vale `0` per la lista vuota.
cerca: lunghezza len length size count numero elementi quanti
concetto: lista.lunghezza
livello: base

```python
nomi = ['Anna', 'Marco', 'Giulia']
print(len(nomi), len([]))
```

```uscita
3 0
```

## Leggere un elemento per posizione {#lista-indice}
sintassi: lista[indice]
cosa: Gli indici partono da 0; un indice fuori misura solleva `IndexError`.
cerca: indice posizione elemento accesso index IndexError primo list index out of range
concetto: lista.leggi
livello: base

```python
nomi = ['Anna', 'Marco', 'Giulia']
print(nomi[0], nomi[2])
try:
    print(nomi[3])
except IndexError as errore:
    print(errore)
```

```uscita
Anna Giulia
list index out of range
```

## Leggere l’ultimo elemento {#lista-ultimo}
sintassi: lista[-1]
cosa: Gli indici negativi contano dal fondo: `-1` è l’ultimo, `-2` il penultimo.
cerca: ultimo elemento indice negativo last fondo coda penultimo
concetto: lista.ultimo
livello: base

Su una lista vuota `lista[-1]` solleva `IndexError`.

```python
nomi = ['Anna', 'Marco', 'Giulia']
print(nomi[-1], nomi[-2])
```

```uscita
Giulia Marco
```

## Modificare un elemento {#lista-modifica}
sintassi: lista[indice] = valore
cosa: Assegna un nuovo valore alla posizione indicata: la lista è modificabile.
cerca: modificare cambiare sostituire elemento assegnare posizione aggiornare
concetto: lista.modifica
livello: base

```python
nomi = ['Anna', 'Marco', 'Giulia']
nomi[1] = 'Luca'
print(nomi)
```

```uscita
['Anna', 'Luca', 'Giulia']
```

## Aggiungere in fondo a una lista {#lista-append}
sintassi: lista.append(valore)
cosa: Mette un valore alla fine della lista; la lista cresce da sola.
cerca: push aggiungere inserire fondo coda append
concetto: lista.aggiungi-fondo
livello: base
vedi: py.lista-extend

```python
nomi = ['Anna', 'Marco']
nomi.append('Giulia')
print(nomi)
```

```uscita
['Anna', 'Marco', 'Giulia']
```

## Aggiungere all’inizio di una lista {#lista-inizio}
sintassi: lista.insert(0, valore)
cosa: Mette il valore in testa e sposta gli altri di una posizione: è lento su liste lunghe, dove conviene `collections.deque`.
cerca: unshift inizio testa prepend aggiungere davanti insert primo posto
concetto: lista.aggiungi-inizio
livello: base
vedi: py.deque-coda

```python
nomi = ['Anna', 'Marco']
nomi.insert(0, 'Zoe')
print(nomi)
```

```uscita
['Zoe', 'Anna', 'Marco']
```

## Aggiungere più elementi insieme {#lista-extend}
sintassi: lista.extend(iterabile)
cosa: Aggiunge in fondo tutti gli elementi di un’altra sequenza, uno per uno.
cerca: concatenare unire estendere append molti
concetto: lista.unisci
livello: base

Con `append` aggiungeresti l’intera lista come un solo elemento.

```python
nomi = ['Anna']
nomi.extend(['Marco', 'Giulia'])
print(nomi)
```

```uscita
['Anna', 'Marco', 'Giulia']
```

## Inserire un elemento in una posizione {#lista-insert}
sintassi: lista.insert(posizione, valore)
cosa: Inserisce il valore prima della posizione indicata e fa scorrere avanti quelli successivi.
cerca: inserire posizione insert splice in mezzo indice aggiungere
concetto: lista.inserisci
livello: base

```python
nomi = ['Anna', 'Marco']
nomi.insert(1, 'Luca')
print(nomi)
```

```uscita
['Anna', 'Luca', 'Marco']
```

## Togliere l’ultimo elemento {#lista-pop}
sintassi: lista.pop()
cosa: Rimuove l’ultimo elemento e lo restituisce; su una lista vuota solleva `IndexError`.
cerca: pop togliere ultimo rimuovere fondo stack estrarre prelevare
concetto: lista.rimuovi-fondo
livello: base

```python
nomi = ['Anna', 'Marco', 'Giulia']
ultimo = nomi.pop()
print(ultimo, nomi)
```

```uscita
Giulia ['Anna', 'Marco']
```

## Rimuovere un elemento per posizione {#lista-del}
sintassi: lista.pop(indice) · del lista[indice]
cosa: `pop(i)` toglie l’elemento in quella posizione e lo restituisce; `del` lo toglie senza restituirlo e funziona anche con gli slice.
cerca: rimuovere indice posizione del pop cancellare eliminare elemento splice
concetto: lista.rimuovi-posizione
livello: base

```python
nomi = ['Anna', 'Marco', 'Giulia', 'Luca']
primo = nomi.pop(0)
del nomi[1]
print(primo, nomi)
```

```uscita
Anna ['Marco', 'Luca']
```

## Rimuovere un valore da una lista {#lista-remove}
sintassi: lista.remove(valore)
cosa: Toglie la prima occorrenza del valore; se manca solleva `ValueError`.
cerca: remove rimuovere valore eliminare cancellare occorrenza ValueError
concetto: lista.rimuovi-valore
livello: base

```python
nomi = ['Anna', 'Marco', 'Anna']
nomi.remove('Anna')
print(nomi)
try:
    nomi.remove('Zoe')
except ValueError as errore:
    print(errore)
```

```uscita
['Marco', 'Anna']
list.remove(x): x not in list
```

## Verificare se una lista contiene un valore {#lista-contiene}
sintassi: valore in lista
cosa: Restituisce `True` se il valore compare in lista; scorre gli elementi uno per uno, quindi su liste molto lunghe conviene un `set`.
cerca: contiene includes in appartenenza presente cercare valore exists
concetto: lista.contiene
livello: base

```python
nomi = ['Anna', 'Marco', 'Giulia']
print('Marco' in nomi, 'Zoe' in nomi)
```

```uscita
True False
```

## Trovare la posizione di un valore {#lista-index}
sintassi: lista.index(valore)
cosa: Restituisce l’indice della prima occorrenza; se il valore manca solleva `ValueError`.
cerca: index posizione indexOf trovare indice cercare valore ValueError
concetto: lista.cerca-posizione
livello: base

```python
nomi = ['Anna', 'Marco', 'Giulia']
print(nomi.index('Marco'))
print(nomi.index('Zoe') if 'Zoe' in nomi else -1)
```

```uscita
1
-1
```

## Trovare il primo elemento che rispetta una regola {#lista-trova}
sintassi: next((x for x in lista if condizione), predefinito)
cosa: Scorre la lista e si ferma al primo elemento che soddisfa la condizione; senza predefinito, se non c’è, solleva `StopIteration`.
cerca: find trova primo elemento condizione next generatore ricerca first
concetto: lista.trova
livello: medio

```python
eta = [12, 17, 25, 40]
primo_adulto = next((e for e in eta if e >= 18), None)
print(primo_adulto)
```

```uscita
25
```

## Filtrare con una comprensione {#lista-filtra}
sintassi: [espressione for elemento in iterabile if condizione]
cosa: Crea una nuova lista con solo gli elementi che rispettano la condizione.
cerca: filter filtrare list comprehension selezionare condizione
concetto: lista.filtra
livello: base

```python
contatti = [('Anna', 'Roma'), ('Marco', 'Milano'), ('Davide', 'Roma')]
romani = [nome for nome, citta in contatti if citta == 'Roma']
print(romani)
```

```uscita
['Anna', 'Davide']
```

## Trasformare ogni elemento {#lista-trasforma}
sintassi: [espressione for x in lista] · list(map(funzione, lista))
cosa: Produce una nuova lista in cui ogni elemento è il risultato di un calcolo sul corrispondente elemento di partenza.
cerca: map trasformare applicare ogni elemento comprehension convertire lista nuova
concetto: lista.trasforma
livello: base

```python
nomi = ['Anna', 'Marco']
print([n.upper() for n in nomi])
print(list(map(len, nomi)))
```

```uscita
['ANNA', 'MARCO']
[4, 5]
```

## Ridurre una lista a un solo valore {#lista-riduci}
sintassi: functools.reduce(funzione, lista, iniziale)
cosa: Applica una funzione a due argomenti accumulando il risultato elemento dopo elemento.
cerca: reduce fold accumulare aggregare ridurre prodotto functools unico valore
concetto: lista.riduci
livello: medio

Per somme e massimi esistono funzioni già pronte: `sum`, `max`, `min`.

```python
from functools import reduce

numeri = [2, 3, 4]
prodotto = reduce(lambda acc, n: acc * n, numeri, 1)
print(prodotto)
```

```uscita
24
```

## Sommare gli elementi di una lista {#lista-somma}
sintassi: sum(lista)
cosa: Somma tutti i numeri della lista; con una lista vuota restituisce `0`.
cerca: sum somma totale addizione media numeri lista aggregare
concetto: lista.somma
livello: base

```python
minuti = [12, 4, 7, 25]
print(sum(minuti))
print(sum(minuti) / len(minuti))
```

```uscita
48
12.0
```

## Contare gli elementi che rispettano una regola {#lista-conta-se}
sintassi: sum(1 for x in lista if condizione) · lista.count(valore)
cosa: Il generatore conta gli elementi che soddisfano la condizione; `count` conta quelli uguali a un valore preciso.
cerca: count contare condizione quanti elementi filtro sum generatore occorrenze
concetto: lista.conta
livello: base

```python
eta = [12, 17, 25, 40, 25]
print(sum(1 for e in eta if e >= 18))
print(eta.count(25))
```

```uscita
3
2
```

## Trovare l’elemento più grande {#lista-max}
sintassi: max(lista) · max(lista, key=funzione)
cosa: Restituisce il massimo; con `key` confronta gli elementi in base a un criterio, come la lunghezza.
cerca: max massimo più grande maggiore key elemento min minimo
concetto: lista.massimo
livello: base

```python
nomi = ['Anna', 'Giulia', 'Marco']
print(max(nomi, key=len), max([3, 9, 4]))
```

```uscita
Giulia 9
```

## Ordinare una copia {#ordina-copia}
sintassi: sorted(iterabile, key=funzione, reverse=False)
cosa: Restituisce una nuova lista ordinata; l’originale non cambia.
cerca: sort ordine alfabetico ordinamento key lambda copia
concetto: lista.ordina
livello: base
vedi: py.ordina-sul-posto

Con `key=str.casefold` ignora la differenza tra maiuscole e minuscole.

```python
nomi = ['Zoe', 'anna', 'Marco']
print(sorted(nomi, key=str.casefold))
print(nomi)
```

```uscita
['anna', 'Marco', 'Zoe']
['Zoe', 'anna', 'Marco']
```

## Ordinare la lista stessa {#ordina-sul-posto}
sintassi: lista.sort(key=funzione, reverse=False)
cosa: Ordina la lista senza crearne un’altra e restituisce `None`.
cerca: sort ordinare sul posto in place modificare
concetto: lista.ordina
livello: base

Scrivere `nomi = nomi.sort()` è un errore classico: `nomi` diventa `None`.

```python
eta = [41, 25, 33]
eta.sort(reverse=True)
print(eta)
```

```uscita
[41, 33, 25]
```

## Invertire l’ordine di una lista {#lista-inverti}
sintassi: lista.reverse() · reversed(lista) · lista[::-1]
cosa: `reverse()` inverte sul posto; `reversed()` e lo slice `[::-1]` danno una versione rovesciata senza toccare l’originale.
cerca: reverse invertire rovesciare ordine contrario lista al contrario
concetto: lista.inverti
livello: base

```python
n = [1, 2, 3]
print(n[::-1], list(reversed(n)))
n.reverse()
print(n)
```

```uscita
[3, 2, 1] [3, 2, 1]
[3, 2, 1]
```

## Estrarre una parte di una lista {#lista-fetta}
sintassi: lista[inizio:fine:passo]
cosa: Lo slicing restituisce una nuova lista dall’indice `inizio` incluso a `fine` escluso; non dà errore se esce dai limiti.
cerca: slice fetta sottolista porzione intervallo indici sottoinsieme primi ultimi
concetto: lista.fetta
livello: base

```python
n = [10, 20, 30, 40, 50]
print(n[1:3], n[:2], n[-2:], n[::2])
```

```uscita
[20, 30] [10, 20] [40, 50] [10, 30, 50]
```

## Copiare una lista {#lista-copia}
sintassi: lista.copy() · list(lista) · lista[:]
cosa: Con `b = a` i due nomi puntano alla stessa lista; per averne una indipendente serve una copia.
cerca: copia clone riferimento shallow copy duplicare lista stessa lista effetti
concetto: lista.copia
livello: base
vedi: py.copia-profonda

La copia è superficiale: le liste annidate restano condivise.

```python
a = [1, 2, 3]
b = a
c = a.copy()
a.append(4)
print(b, c)
```

```uscita
[1, 2, 3, 4] [1, 2, 3]
```

## Copiare una struttura annidata in profondità {#copia-profonda}
sintassi: copy.deepcopy(oggetto)
cosa: Duplica anche gli oggetti contenuti, a ogni livello: le modifiche alla copia non toccano l’originale e viceversa.
cerca: deepcopy copia profonda annidata clone nested liste di liste copy modulo
concetto: oggetto.copia-profonda
livello: medio

```python
import copy

a = [[1, 2], [3]]
superficiale = a.copy()
profonda = copy.deepcopy(a)
a[0].append(99)
print(superficiale, profonda)
```

```uscita
[[1, 2, 99], [3]] [[1, 2], [3]]
```

## Togliere i doppioni {#togli-doppioni}
sintassi: list(dict.fromkeys(lista))
cosa: Rimuove i valori ripetuti mantenendo l’ordine della prima comparsa.
cerca: duplicati unici distinct set insieme doppioni
concetto: lista.unici
livello: medio
vedi: py.insieme-crea

Con `set(lista)` togli i doppioni ma perdi l’ordine.

```python
citta = ['Roma', 'Milano', 'Roma', 'Torino']
print(list(dict.fromkeys(citta)))
```

```uscita
['Roma', 'Milano', 'Torino']
```

## Creare una tupla {#tupla-crea}
sintassi: (a, b, c) · (a,)
cosa: Una tupla è una sequenza immutabile: dopo la creazione non si cambiano gli elementi. Con un solo elemento serve la virgola finale.
cerca: tuple tupla immutabile coppia record fissa singleton virgola
concetto: variabile.tupla
livello: base

```python
punto = (3, 4)
singolo = (7,)
print(punto[0], len(singolo))
try:
    punto[0] = 9
except TypeError as errore:
    print(errore)
```

```uscita
3 1
'tuple' object does not support item assignment
```

## Scompattare una tupla o una lista in variabili {#scompatta}
sintassi: a, b = coppia · primo, *resto = lista
cosa: Assegna ogni elemento a una variabile; con `*` una variabile raccoglie tutti gli elementi che avanzano, in una lista.
cerca: unpacking scompattare destrutturare destructuring tupla variabili asterisco resto
concetto: variabile.destruttura
livello: base

```python
coppia = ('Anna', 'Roma')
nome, citta = coppia
primo, *altri = [1, 2, 3, 4]
print(nome, citta, primo, altri)
```

```uscita
Anna Roma 1 [2, 3, 4]
```

## Creare un dizionario {#dizionario-crea}
sintassi: {chiave: valore, …} · dict(chiave=valore)
cosa: Un dizionario associa chiavi a valori; le chiavi devono essere immutabili (testi, numeri, tuple).
cerca: dict dizionario mappa hash map oggetto chiave valore creare
concetto: mappa.crea
livello: base

```python
contatto = {'nome': 'Anna', 'citta': 'Roma'}
vuoto = {}
print(contatto, len(vuoto))
print(dict(nome='Anna', eta=34))
```

```uscita
{'nome': 'Anna', 'citta': 'Roma'} 0
{'nome': 'Anna', 'eta': 34}
```

## Leggere il valore di una chiave {#dizionario-leggi}
sintassi: dizionario[chiave]
cosa: Restituisce il valore associato alla chiave; se la chiave non esiste solleva `KeyError`.
cerca: leggere chiave valore accesso KeyError dict parentesi quadre
concetto: mappa.leggi
livello: base
vedi: py.dizionario-get

```python
contatto = {'nome': 'Anna'}
print(contatto['nome'])
try:
    contatto['citta']
except KeyError as errore:
    print('manca', errore)
```

```uscita
Anna
manca 'citta'
```

## Leggere un valore con un predefinito {#dizionario-get}
sintassi: dizionario.get(chiave, predefinito)
cosa: Restituisce il valore della chiave o il predefinito se la chiave manca, senza errori.
cerca: dict dizionario mappa chiave mancante KeyError default get
concetto: mappa.leggi-riserva
livello: base

```python
telefoni = {'Anna': '333 000 0101'}
print(telefoni.get('Anna'))
print(telefoni.get('Zoe', 'sconosciuto'))
```

```uscita
333 000 0101
sconosciuto
```

## Aggiungere o cambiare una voce {#dizionario-scrivi}
sintassi: dizionario[chiave] = valore
cosa: Se la chiave esiste ne sostituisce il valore, altrimenti la crea in fondo.
cerca: aggiungere modificare impostare chiave valore set put inserire dict
concetto: mappa.scrivi
livello: base

```python
contatto = {'nome': 'Anna'}
contatto['citta'] = 'Roma'
contatto['nome'] = 'Anna Maria'
print(contatto)
```

```uscita
{'nome': 'Anna Maria', 'citta': 'Roma'}
```

## Rimuovere una voce da un dizionario {#dizionario-rimuovi}
sintassi: dizionario.pop(chiave, predefinito) · del dizionario[chiave]
cosa: `pop` toglie la voce e restituisce il valore (con il predefinito non sbaglia se manca); `del` la toglie e solleva `KeyError` se manca.
cerca: rimuovere eliminare cancellare chiave pop del dict voce delete
concetto: mappa.rimuovi
livello: base

```python
d = {'a': 1, 'b': 2, 'c': 3}
valore = d.pop('a')
del d['b']
print(valore, d, d.pop('z', None))
```

```uscita
1 {'c': 3} None
```

## Verificare se esiste una chiave {#dizionario-in}
sintassi: chiave in dizionario
cosa: Controlla le chiavi, non i valori, ed è molto veloce.
cerca: esiste chiave contiene in has haskey presente dict controllo
concetto: mappa.contiene-chiave
livello: base

```python
d = {'nome': 'Anna'}
print('nome' in d, 'citta' in d)
print('Anna' in d.values())
```

```uscita
True False
True
```

## Elencare le chiavi {#dizionario-chiavi}
sintassi: dizionario.keys()
cosa: Restituisce una vista sulle chiavi, nell’ordine di inserimento; `list()` la trasforma in lista.
cerca: chiavi keys elencare nomi dict lista di chiavi
concetto: mappa.chiavi
livello: base

```python
d = {'nome': 'Anna', 'citta': 'Roma'}
print(list(d.keys()))
print(list(d))
```

```uscita
['nome', 'citta']
['nome', 'citta']
```

## Elencare i valori {#dizionario-valori}
sintassi: dizionario.values()
cosa: Restituisce una vista sui valori, nell’ordine di inserimento.
cerca: valori values elencare contenuti dict lista di valori
concetto: mappa.valori
livello: base

```python
voti = {'Anna': 8, 'Marco': 6}
print(list(voti.values()))
print(sum(voti.values()))
```

```uscita
[8, 6]
14
```

## Scorrere chiavi e valori insieme {#dizionario-items}
sintassi: for chiave, valore in dizionario.items():
cosa: `items()` restituisce le coppie (chiave, valore): si scompattano direttamente nel `for`.
cerca: items iterare scorrere chiavi valori coppie dict ciclo entries
concetto: mappa.scorri
livello: base

```python
voti = {'Anna': 8, 'Marco': 6}
for nome, voto in voti.items():
    print(f'{nome}: {voto}')
```

```uscita
Anna: 8
Marco: 6
```

## Aggiornare un dizionario con altre voci {#dizionario-update}
sintassi: dizionario.update(altro)
cosa: Copia nel dizionario tutte le voci di un altro, sovrascrivendo le chiavi già presenti; restituisce `None`.
cerca: update aggiornare unire modificare sul posto sovrascrivere dict estendere
livello: base

```python
d = {'a': 1}
d.update({'a': 2, 'b': 3})
d.update(c=4)
print(d)
```

```uscita
{'a': 2, 'b': 3, 'c': 4}
```

## Unire due dizionari {#dizionario-merge}
sintassi: a | b · {**a, **b}
cosa: Crea un nuovo dizionario con le voci di entrambi; se una chiave è in tutti e due vince il valore di destra.
cerca: unire merge combinare due dizionari operatore pipe spread sovrascrivere unire due dict
concetto: mappa.unisci
livello: medio
da: Python 3.9

```python
base = {'tema': 'chiaro', 'lingua': 'it'}
utente = {'tema': 'scuro'}
print(base | utente)
print({**base, **utente})
```

```uscita
{'tema': 'scuro', 'lingua': 'it'}
{'tema': 'scuro', 'lingua': 'it'}
```

## Aggiungere un valore solo se la chiave manca {#dizionario-setdefault}
sintassi: dizionario.setdefault(chiave, valore)
cosa: Restituisce il valore della chiave; se manca la crea con il valore dato. Con una lista permette di accumulare elementi.
cerca: setdefault predefinito inserire se manca raggruppare liste dict inizializzare
livello: medio
vedi: py.dizionario-defaultdict

```python
gruppi = {}
gruppi.setdefault('Amici', []).append('Giulia')
gruppi.setdefault('Amici', []).append('Sara')
print(gruppi)
```

```uscita
{'Amici': ['Giulia', 'Sara']}
```

## Contare con un valore iniziale automatico {#dizionario-defaultdict}
sintassi: defaultdict(funzione)
cosa: Un `defaultdict` crea da solo il valore delle chiavi mancanti con la funzione data: `int` parte da 0, `list` da una lista vuota.
cerca: defaultdict collections valore iniziale automatico contatore raggruppare chiave mancante
livello: medio

```python
from collections import defaultdict

conteggio = defaultdict(int)
for lettera in 'banana':
    conteggio[lettera] += 1
print(dict(conteggio))
```

```uscita
{'b': 1, 'a': 3, 'n': 2}
```

## Creare un dizionario da coppie {#dizionario-da-coppie}
sintassi: dict(coppie) · {k: v for k, v in coppie}
cosa: Costruisce un dizionario da una sequenza di coppie (chiave, valore); la comprensione permette di trasformare le voci.
cerca: dict coppie tuple fromkeys comprehension convertire lista in dizionario costruire
concetto: mappa.da-coppie
livello: base
vedi: py.ricetta-unisci-in-dizionario

```python
coppie = [('Anna', 'Roma'), ('Marco', 'Milano')]
print(dict(coppie))
print({nome: len(nome) for nome, _ in coppie})
```

```uscita
{'Anna': 'Roma', 'Marco': 'Milano'}
{'Anna': 4, 'Marco': 5}
```

## Creare un insieme {#insieme-crea}
sintassi: {elemento, …} · set(iterabile)
cosa: Un insieme contiene valori senza ripetizioni e verifica l’appartenenza in modo velocissimo.
cerca: set insieme unici appartenenza in contiene
concetto: insieme.crea
livello: base

`{}` crea un dizionario vuoto: per un insieme vuoto scrivi `set()`.

```python
amici = {'Giulia', 'Sara', 'Elena'}
print('Sara' in amici, 'Marco' in amici)
```

```uscita
True False
```

## Aggiungere un valore a un insieme {#insieme-add}
sintassi: insieme.add(valore)
cosa: Inserisce il valore; se c’è già non succede niente. L’ordine degli elementi di un insieme non è garantito.
cerca: add aggiungere inserire insieme set elemento unico
concetto: insieme.aggiungi
livello: base

```python
amici = {'Giulia', 'Sara'}
amici.add('Elena')
amici.add('Sara')
print(sorted(amici))
```

```uscita
['Elena', 'Giulia', 'Sara']
```

## Rimuovere un valore da un insieme {#insieme-remove}
sintassi: insieme.discard(valore) · insieme.remove(valore)
cosa: `discard` toglie il valore se c’è e non dà errore se manca; `remove` solleva `KeyError` se manca.
cerca: remove discard rimuovere togliere insieme set eliminare elemento KeyError
concetto: insieme.rimuovi
livello: base

```python
amici = {'Giulia', 'Sara'}
amici.discard('Zoe')
amici.remove('Sara')
print(amici)
```

```uscita
{'Giulia'}
```

## Unire due insiemi {#insieme-unione}
sintassi: a | b · a.union(b)
cosa: Restituisce un insieme con gli elementi presenti in almeno uno dei due.
cerca: unione union unire insiemi set combinare pipe
concetto: insieme.unione
livello: base

```python
a = {'Anna', 'Marco', 'Giulia'}
b = {'Giulia', 'Luca'}
print(sorted(a | b))
```

```uscita
['Anna', 'Giulia', 'Luca', 'Marco']
```

## Trovare gli elementi in comune tra due insiemi {#insieme-intersezione}
sintassi: a & b · a.intersection(b)
cosa: Restituisce solo gli elementi presenti in entrambi gli insiemi.
cerca: intersezione intersection comuni in comune insiemi set condivisi
concetto: insieme.intersezione
livello: base

```python
a = {'Anna', 'Marco', 'Giulia'}
b = {'Giulia', 'Luca'}
print(a & b)
```

```uscita
{'Giulia'}
```

## Trovare gli elementi presenti solo in un insieme {#insieme-differenza}
sintassi: a - b · a.difference(b)
cosa: Restituisce gli elementi di `a` che non sono in `b`; `a ^ b` dà quelli presenti in uno solo dei due.
cerca: differenza difference sottrarre insiemi set esclusivi solo in a simmetrica
concetto: insieme.differenza
livello: base

```python
a = {'Anna', 'Marco', 'Giulia'}
b = {'Giulia', 'Luca'}
print(sorted(a - b), sorted(a ^ b))
```

```uscita
['Anna', 'Marco'] ['Anna', 'Luca', 'Marco']
```

## Usare una coda con deque {#deque-coda}
sintassi: collections.deque(iterabile)
cosa: Una `deque` aggiunge e toglie elementi da entrambe le estremità in tempo costante: ideale per code e pile.
cerca: deque coda queue stack appendleft popleft doppia coda FIFO collections
concetto: struttura.deque
livello: medio
vedi: py.thread-queue

```python
from collections import deque

coda = deque(['Anna', 'Marco'])
coda.append('Giulia')
coda.appendleft('Zoe')
print(coda.popleft(), list(coda))
```

```uscita
Zoe ['Anna', 'Marco', 'Giulia']
```

## Creare una tupla con campi nominati {#namedtuple-crea}
sintassi: namedtuple('Nome', ['campo1', 'campo2'])
cosa: Una tupla i cui elementi si leggono anche per nome (`c.nome`): una struttura dati leggera e immutabile.
cerca: namedtuple tupla nominata struttura record campi nome collections immutabile
concetto: oggetto.struttura-dati
livello: medio
vedi: py.namedtuple-typing, py.dataclass-base

```python
from collections import namedtuple

Contatto = namedtuple('Contatto', ['nome', 'citta'])
c = Contatto('Anna', 'Roma')
print(c.nome, c[1])
print(c)
```

```uscita
Anna Roma
Contatto(nome='Anna', citta='Roma')
```

## Spostare una voce con OrderedDict {#ordereddict-sposta}
sintassi: OrderedDict.move_to_end(chiave, last=True)
cosa: I dizionari normali ricordano l’ordine, ma solo `OrderedDict` sa riordinarlo: `move_to_end` porta una chiave in fondo o, con `last=False`, in testa.
cerca: OrderedDict move_to_end ordine riordinare cache lru collections dizionario ordinato
livello: avanzato

```python
from collections import OrderedDict

d = OrderedDict(a=1, b=2, c=3)
d.move_to_end('a')
print(list(d))
d.move_to_end('c', last=False)
print(list(d))
```

```uscita
['b', 'c', 'a']
['c', 'b', 'a']
```

## Cercare in una lista ordinata con bisect {#bisect-ordinata}
sintassi: bisect.bisect_left(lista, valore) · bisect.insort(lista, valore)
cosa: Cerca con la ricerca binaria la posizione di un valore in una lista già ordinata; `insort` inserisce mantenendo l’ordine.
cerca: bisect insort ricerca binaria lista ordinata posizione inserimento ordinato binary search
livello: avanzato

```python
from bisect import bisect_left, insort

voti = [4, 6, 8, 10]
insort(voti, 7)
print(voti, bisect_left(voti, 8))
```

```uscita
[4, 6, 7, 8, 10] 3
```

## Estrarre i più piccoli con heapq {#heapq-minimi}
sintassi: heapq.nsmallest(n, iterabile) · heapq.heappush(heap, x) · heapq.heappop(heap)
cosa: Un heap restituisce sempre il valore minimo: `nsmallest` e `nlargest` estraggono i primi `n`, `heappush` e `heappop` gestiscono una coda di priorità.
cerca: heapq heap coda di priorità minimo nsmallest nlargest heappush heappop priority queue
concetto: struttura.coda-priorita
livello: avanzato

```python
import heapq

numeri = [5, 1, 8, 3, 9]
print(heapq.nsmallest(2, numeri), heapq.nlargest(2, numeri))
coda = []
for n in numeri:
    heapq.heappush(coda, n)
print(heapq.heappop(coda), heapq.heappop(coda))
```

```uscita
[1, 3] [9, 8]
1 3
```

## Contare le occorrenze {#conta-occorrenze}
sintassi: collections.Counter(iterabile)
cosa: Conta quante volte compare ogni valore e restituisce un dizionario speciale.
cerca: contare frequenza istogramma counter most_common occorrenze quante volte
concetto: mappa.conta
livello: medio
vedi: py.dizionario-defaultdict, py.ricetta-conta-parole

`Counter` è una sottoclasse di `dict`: il valore di una chiave mancante è `0`, senza `KeyError`.

```python
from collections import Counter

citta = ['Roma', 'Milano', 'Roma', 'Torino', 'Milano', 'Roma']
conteggio = Counter(citta)
print(conteggio.most_common(2))
```

```uscita
[('Roma', 3), ('Milano', 2)]
```

## Trasporre una matrice {#lista-trasponi}
sintassi: list(zip(*matrice))
cosa: `zip(*matrice)` abbina gli elementi nella stessa posizione di ogni riga e restituisce la matrice trasposta, con righe e colonne scambiate.
cerca: matrice trasposta transpose zip colonne righe lista di liste tabella
concetto: lista.trasponi
livello: medio
vedi: py.ciclo-zip, py.fn-spacchetta

Le righe devono avere la stessa lunghezza, altrimenti `zip` si ferma alla più corta. Per avere liste invece di tuple: `[list(c) for c in zip(*matrice)]`.

```python
voti = [[7, 8, 6],
        [9, 5, 8]]
colonne = list(zip(*voti))
print(colonne)
print([sum(colonna) / len(colonna) for colonna in colonne])
```

```uscita
[(7, 9), (8, 5), (6, 8)]
[8.0, 6.5, 7.0]
```
