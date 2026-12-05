---
argomento: comprensioni
titolo: Comprensioni, generatori e itertools
intro: Comprensioni di liste, dizionari e insiemi, generatori con yield e le funzioni di itertools più usate (le altre sono in «itertools, functools, operator e contextlib»).
---

## Costruire una lista con una comprensione {#comprensione-lista}
sintassi: [espressione for elemento in iterabile]
cosa: Una comprensione crea una nuova lista applicando un’espressione a ogni elemento, in una riga sola invece di un ciclo con `append`.
cerca: list comprehension map trasformare lista nuova ciclo for compatto
concetto: lista.trasforma
livello: base
vedi: py.comprensione-filtro

```python
nomi = ['Anna', 'Marco', 'Giulia']
maiuscoli = [nome.upper() for nome in nomi]
lunghezze = [len(nome) for nome in nomi]
print(maiuscoli, lunghezze)
```

```uscita
['ANNA', 'MARCO', 'GIULIA'] [4, 5, 6]
```

## Tenere solo alcuni elementi {#comprensione-filtro}
sintassi: [espressione for elemento in iterabile if condizione]
cosa: Con `if` in fondo la comprensione include solo gli elementi per cui la condizione è vera.
cerca: filter filtrare condizione if comprensione lista selezionare
concetto: lista.filtra
livello: base
vedi: py.comprensione-ifelse

```python
numeri = range(1, 11)
pari = [n for n in numeri if n % 2 == 0]
lunghi = [nome for nome in ['Anna', 'Giulia', 'Marco'] if len(nome) > 4]
print(pari)
print(lunghi)
```

```uscita
[2, 4, 6, 8, 10]
['Giulia', 'Marco']
```

## Scegliere un valore diverso per ogni elemento {#comprensione-ifelse}
sintassi: [valoreA if condizione else valoreB for elemento in iterabile]
cosa: Un `if … else` messo prima del `for` decide il valore di ogni elemento senza scartarne nessuno.
cerca: if else espressione condizionale ternario comprensione etichetta valore
livello: base
vedi: py.comprensione-filtro

L’`if` dopo il `for` filtra, l’`if … else` prima del `for` trasforma.

```python
numeri = [1, 2, 3, 4]
etichette = ['pari' if n % 2 == 0 else 'dispari' for n in numeri]
print(etichette)
```

```uscita
['dispari', 'pari', 'dispari', 'pari']
```

## Appiattire con due cicli {#comprensione-annidata}
sintassi: [x for gruppo in gruppi for x in gruppo]
cosa: Due `for` nella stessa comprensione si leggono come due cicli annidati, nello stesso ordine: il primo è quello esterno.
cerca: appiattire flatten annidata lista di liste due for matrice piatta
concetto: lista.appiattisci
livello: medio
vedi: py.itertools-chain

```python
gruppi = [['Anna', 'Paolo'], ['Marco', 'Luca'], ['Giulia']]
tutti = [nome for gruppo in gruppi for nome in gruppo]
coppie = [(x, y) for x in range(2) for y in 'ab']
print(tutti)
print(coppie)
```

```uscita
['Anna', 'Paolo', 'Marco', 'Luca', 'Giulia']
[(0, 'a'), (0, 'b'), (1, 'a'), (1, 'b')]
```

## Costruire un dizionario con una comprensione {#comprensione-dizionario}
sintassi: {chiave: valore for elemento in iterabile}
cosa: Le graffe con `chiave: valore` creano un dizionario; è comodo per indicizzare dati o per invertire chiavi e valori.
cerca: dict comprehension dizionario costruire invertire indice chiavi valori
livello: base

```python
nomi = ['Anna', 'Marco', 'Giulia']
lunghezze = {nome: len(nome) for nome in nomi}
invertito = {v: k for k, v in lunghezze.items()}
print(lunghezze)
print(invertito)
```

```uscita
{'Anna': 4, 'Marco': 5, 'Giulia': 6}
{4: 'Anna', 5: 'Marco', 6: 'Giulia'}
```

## Costruire un insieme senza doppioni {#comprensione-insieme}
sintassi: {espressione for elemento in iterabile}
cosa: Le graffe senza `chiave: valore` creano un insieme: i valori ripetuti restano una volta sola.
cerca: set comprehension insieme unici doppioni distinti iniziali
livello: base

Un insieme non ha ordine: usa `sorted` per stamparlo in modo stabile.

```python
citta = ['Roma', 'Milano', 'Roma', 'Torino', 'Milano']
iniziali = {c[0] for c in citta}
print(sorted(iniziali))
```

```uscita
['M', 'R', 'T']
```

## Produrre valori uno alla volta con yield {#generatore-yield}
sintassi: def funzione(): … yield valore
cosa: Una funzione con `yield` è un generatore: restituisce un valore, si ferma e riprende da lì alla richiesta successiva, senza costruire l’elenco intero.
cerca: yield generator generatore pigro lazy iteratore funzione memoria
concetto: ciclo.generatore
livello: medio
vedi: py.generatore-espressione, py.generatore-yield-from, py.classe-iter, py.tipi-generatore

Un generatore si consuma una volta: dopo l’ultimo valore è vuoto.

```python
def conto_alla_rovescia(n):
    while n > 0:
        yield n
        n -= 1

for numero in conto_alla_rovescia(3):
    print(numero)
print(list(conto_alla_rovescia(3)))
```

```uscita
3
2
1
[3, 2, 1]
```

## Usare un’espressione generatrice {#generatore-espressione}
sintassi: (espressione for elemento in iterabile)
cosa: Con le tonde al posto delle quadre ottieni un generatore: calcola i valori solo quando servono, anche per sequenze enormi.
cerca: generator expression espressione generatrice tonde sum pigra memoria
livello: medio
vedi: py.generatore-yield

Dentro una funzione come `sum` o `max` le tonde si possono omettere: `sum(n * n for n in …)`.

```python
quadrati = (n * n for n in range(1_000_000))
print(next(quadrati), next(quadrati), next(quadrati))
print(sum(n * n for n in range(10)))
```

```uscita
0 1 4
285
```

## Restituire i valori di un altro iterabile {#generatore-yield-from}
sintassi: yield from iterabile
cosa: `yield from` restituisce uno a uno tutti i valori di un altro iterabile o generatore, al posto di un ciclo `for … yield`.
cerca: yield from delegare sottogeneratore concatenare iterabili ricorsione generatore
livello: avanzato

```python
def tutti(*liste):
    for lista in liste:
        yield from lista

print(list(tutti([1, 2], ['a'], (True,))))
```

```uscita
[1, 2, 'a', True]
```

## Avanzare a mano con iter e next {#generatore-next}
sintassi: iteratore = iter(iterabile)  ·  next(iteratore, riserva)
cosa: `iter` crea l’iteratore e `next` ne prende un valore alla volta; finiti i valori solleva `StopIteration`, oppure restituisce il valore di riserva se lo indichi.
cerca: iter next iteratore StopIteration valore riserva manualmente primo elemento
livello: medio

`next(iter(x), None)` è un modo rapido per leggere il primo elemento di qualunque iterabile.

```python
iteratore = iter(['Anna', 'Marco'])
print(next(iteratore))
print(next(iteratore))
print(next(iteratore, 'finito'))
```

```uscita
Anna
Marco
finito
```

## Prendere una fetta da un iterabile con islice {#itertools-islice}
sintassi: itertools.islice(iterabile, inizio, fine, passo)
cosa: Come lo slicing delle liste, ma funziona su generatori e sequenze infinite, senza costruirle.
cerca: islice slice fetta generatore infinito count prime n elementi itertools
concetto: lista.fetta
livello: medio

```python
from itertools import count, islice

pari = (n for n in count(0, 2))
print(list(islice(pari, 5)))
print(list(islice('abcdefg', 2, 5)))
```

```uscita
[0, 2, 4, 6, 8]
['c', 'd', 'e']
```

## Raggruppare gli elementi con groupby {#itertools-groupby}
sintassi: itertools.groupby(iterabile, key=funzione)
cosa: Raggruppa gli elementi consecutivi con la stessa chiave: per raggruppare tutti i dati, ordinali prima con la stessa chiave.
cerca: groupby raggruppare gruppi chiave itertools sorted categoria aggregare
concetto: lista.raggruppa
livello: medio

Senza `sorted` i gruppi si spezzano ogni volta che la chiave cambia.

```python
from itertools import groupby
from operator import itemgetter

contatti = [('Anna', 'Roma'), ('Marco', 'Milano'), ('Luca', 'Milano'), ('Paolo', 'Napoli')]
for citta, gruppo in groupby(sorted(contatti, key=itemgetter(1)), key=itemgetter(1)):
    print(citta, [nome for nome, _ in gruppo])
```

```uscita
Milano ['Marco', 'Luca']
Napoli ['Paolo']
Roma ['Anna']
```

## Calcolare totali progressivi con accumulate {#itertools-accumulate}
sintassi: itertools.accumulate(iterabile, funzione)
cosa: Restituisce i risultati parziali: per impostazione la somma cumulata, oppure quello che calcola la funzione che passi (`max`, `min`, `operator.mul`); `initial` aggiunge un valore di partenza.
cerca: accumulate somma cumulata progressiva running total prefisso itertools massimo progressivo initial saldo
livello: medio

```python
from itertools import accumulate

minuti = [12, 4, 7, 25]
print(list(accumulate(minuti)))
print(list(accumulate(minuti, max)))
print(list(accumulate([100, -20, 35], initial=0)))
```

```uscita
[12, 16, 23, 48]
[12, 12, 12, 25]
[0, 100, 80, 115]
```

## Scorrere gli elementi a coppie consecutive {#itertools-pairwise}
sintassi: itertools.pairwise(iterabile)
cosa: Produce le coppie di elementi vicini `(a, b), (b, c), …`: comodo per differenze e confronti tra un valore e il successivo.
cerca: pairwise coppie consecutive vicini differenze finestra scorrevole sliding window itertools
concetto: lista.finestre
livello: medio
da: Python 3.10

```python
from itertools import pairwise

giorni = [3, 4, 10, 11]
print(list(pairwise(giorni)))
print([b - a for a, b in pairwise(giorni)])
```

```uscita
[(3, 4), (4, 10), (10, 11)]
[1, 6, 1]
```

## Dividere in blocchi di uguale dimensione {#itertools-batched}
sintassi: itertools.batched(iterabile, n)
cosa: Produce tuple di `n` elementi; l’ultima può essere più corta. Serve per paginare o inviare dati a blocchi.
cerca: batched blocchi pagine chunk paginare dividere gruppi dimensione fissa
concetto: lista.pagina
livello: medio
da: Python 3.12

```python
from itertools import batched

nomi = ['Anna', 'Marco', 'Giulia', 'Luca', 'Sara']
for pagina in batched(nomi, 2):
    print(pagina)
```

```uscita
('Anna', 'Marco')
('Giulia', 'Luca')
('Sara',)
```
