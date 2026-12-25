---
argomento: liste
titolo: Liste · list
intro: Sequenze modificabili, ordinate e con ripetizioni.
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

## Contare le occorrenze in una lista {#lista-count}
sintassi: lista.count(valore)
cosa: Conta i valori uguali a quello indicato. Per la lunghezza totale usa len.
cerca: list.count frequenza lista count
livello: base

```python
lista = [4, 7, 4]
print(lista.count(4))
```

```uscita
2
```

## Svuotare una lista {#lista-clear}
sintassi: lista.clear()
cosa: Elimina tutti gli elementi dalla lista esistente, anche per chi ne conserva un riferimento.
cerca: list.clear azzerare lista clear
livello: base

```python
lista = [4, 7, 4]
lista.clear()
print(lista)
```

```uscita
[]
```

## Invertire una lista sul posto {#lista-reverse}
sintassi: lista.reverse()
cosa: Modifica l’ordine nella lista stessa e restituisce None.
cerca: list.reverse lista reverse
livello: base

```python
valori = [1, 2, 3]
valori.reverse()
print(valori)
```

```uscita
[3, 2, 1]
```
