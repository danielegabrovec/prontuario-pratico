---
argomento: cicli
titolo: Cicli
intro: for e while, range, enumerate, zip, break, continue e gli strumenti di itertools.
---

## Scorrere gli elementi di una sequenza {#ciclo-for-ogni}
sintassi: for elemento in sequenza:
cosa: Il ciclo `for` prende uno alla volta gli elementi di liste, tuple, testi, insiemi, dizionari e di ogni iterabile.
cerca: for in foreach scorrere iterare elementi lista ciclo ogni
concetto: ciclo.per-ogni
livello: base

```python
for nome in ['Anna', 'Marco', 'Giulia']:
    print(nome)
```

```uscita
Anna
Marco
Giulia
```

## Ripetere un numero di volte {#ciclo-range}
sintassi: for _ in range(n):
cosa: `range(n)` produce i numeri da 0 a `n - 1`: scorrendolo il corpo viene eseguito `n` volte. Il nome `_` indica una variabile non usata.
cerca: ripetere n volte for range contatore ciclo numero di volte repeat
concetto: ciclo.per
livello: base

```python
for i in range(3):
    print('giro', i)
```

```uscita
giro 0
giro 1
giro 2
```

## Generare una sequenza di numeri {#ciclo-range-passi}
sintassi: range(inizio, fine, passo)
cosa: Genera numeri da `inizio` a `fine` escluso con il passo dato; con passo negativo conta all’indietro. Per vederli, convertili con `list()`.
cerca: range sequenza intervallo passo step numeri contare indietro list
concetto: ciclo.intervallo
livello: base

`range` non crea la lista in memoria: calcola i numeri quando servono.

```python
print(list(range(5)))
print(list(range(2, 10, 2)))
print(list(range(5, 0, -1)))
```

```uscita
[0, 1, 2, 3, 4]
[2, 4, 6, 8]
[5, 4, 3, 2, 1]
```

## Scorrere con l’indice usando enumerate {#ciclo-enumerate}
sintassi: for indice, elemento in enumerate(sequenza, start=0):
cosa: Restituisce coppie (posizione, elemento); evita il vecchio `range(len(lista))`. Con `start` scegli da dove numerare.
cerca: enumerate indice posizione contatore numerare elementi for index
concetto: ciclo.per-indice
livello: base

```python
nomi = ['Anna', 'Marco']
for posizione, nome in enumerate(nomi, start=1):
    print(posizione, nome)
```

```uscita
1 Anna
2 Marco
```

## Scorrere due liste insieme {#ciclo-zip}
sintassi: for a, b in zip(lista1, lista2):
cosa: `zip` abbina gli elementi nella stessa posizione e si ferma alla lista più corta; con `strict=True` (da Python 3.10) solleva errore se le lunghezze differiscono.
cerca: zip parallelo coppie due liste insieme abbinare strict combinare
concetto: ciclo.coppie
livello: base

```python
nomi = ['Anna', 'Marco', 'Giulia']
citta = ['Roma', 'Milano', 'Torino']
for nome, luogo in zip(nomi, citta):
    print(nome, luogo)
```

```uscita
Anna Roma
Marco Milano
Giulia Torino
```

## Ripetere finché una condizione è vera {#ciclo-while}
sintassi: while condizione:
cosa: Controlla la condizione prima di ogni giro e ripete finché è vera: qualcosa nel corpo deve cambiarla, o il ciclo non finisce.
cerca: while finché ripetere condizione ciclo indefinito contare indietro loop infinito
concetto: ciclo.finche
livello: base

```python
n = 3
while n > 0:
    print(n)
    n -= 1
print('Via!')
```

```uscita
3
2
1
Via!
```

## Ripetere almeno una volta {#ciclo-fai-finche}
sintassi: while True: … if condizione_di_uscita: break
cosa: Python non ha `do … while`: si scrive un ciclo infinito e si esce con `break` alla fine del corpo.
cerca: do while almeno una volta ciclo infinito while True break uscita
concetto: ciclo.fai-finche
livello: base

```python
tentativi = 0
while True:
    tentativi += 1
    print('Tentativo', tentativi)
    if tentativi >= 3:
        break
```

```uscita
Tentativo 1
Tentativo 2
Tentativo 3
```

## Uscire da un ciclo con break {#ciclo-break}
sintassi: break
cosa: Interrompe subito il ciclo più interno e continua con il codice che lo segue.
cerca: break uscire interrompere ciclo fermare trovato esci for while
concetto: ciclo.interrompi
livello: base

```python
for n in [3, 8, 12, 5]:
    if n > 10:
        print('Trovato', n)
        break
```

```uscita
Trovato 12
```

## Saltare al giro successivo con continue {#ciclo-continue}
sintassi: continue
cosa: Salta il resto del corpo e passa all’elemento successivo; utile per scartare i casi che non servono.
cerca: continue saltare iterazione successiva scartare ciclo giro skip
concetto: ciclo.continua
livello: base

```python
for n in range(6):
    if n % 2 == 0:
        continue
    print(n)
```

```uscita
1
3
5
```

## Eseguire codice se il ciclo non è stato interrotto {#ciclo-else}
sintassi: for … : … else: …
cosa: Il blocco `else` del ciclo gira solo se il ciclo è finito senza `break`: comodo per le ricerche che possono fallire.
cerca: for else while else nessun break ricerca non trovato ciclo clausola
livello: medio

```python
for n in [2, 4, 6]:
    if n % 2 == 1:
        print('dispari trovato')
        break
else:
    print('tutti pari')
```

```uscita
tutti pari
```

## Scorrere una sequenza al contrario o ordinata {#ciclo-reversed}
sintassi: reversed(sequenza) · sorted(sequenza)
cosa: `reversed` scorre dall’ultimo al primo elemento senza copiare; `sorted` scorre una copia ordinata. L’originale non cambia.
cerca: reversed al contrario inverso sorted ordinato scorrere ordine decrescente
livello: base

```python
nomi = ['Marco', 'Anna', 'Giulia']
for nome in reversed(nomi):
    print(nome)
print(sorted(nomi))
```

```uscita
Giulia
Anna
Marco
['Anna', 'Giulia', 'Marco']
```

## Generare numeri all’infinito con itertools.count {#itertools-count}
sintassi: itertools.count(inizio, passo) · itertools.islice(it, n)
cosa: `count` produce numeri senza fine; `islice` ne prende solo un tratto, per non restare in un ciclo infinito.
cerca: itertools count islice infinito contatore sequenza illimitata progressione
livello: medio
vedi: py.itertools-islice

```python
from itertools import count, islice

print(list(islice(count(10, 5), 4)))
```

```uscita
[10, 15, 20, 25]
```

## Scorrere più sequenze una dopo l’altra {#itertools-chain}
sintassi: itertools.chain(seq1, seq2, …)
cosa: Presenta più sequenze come una sola, senza copiarle in una lista nuova; `chain.from_iterable(lista_di_liste)` fa lo stesso partendo da una lista di liste.
cerca: chain from_iterable concatenare iterabili unire sequenze itertools appiattire
livello: medio
vedi: py.ricetta-appiattisci

Per appiattire una lista di liste scrivi `list(chain.from_iterable(gruppi))`.

```python
from itertools import chain

amici = ['Giulia', 'Sara']
lavoro = ['Marco', 'Luca']
for nome in chain(amici, lavoro):
    print(nome)
```

```uscita
Giulia
Sara
Marco
Luca
```

## Sostituire due cicli annidati con product {#itertools-product}
sintassi: itertools.product(seq1, seq2, repeat=1)
cosa: Genera tutte le coppie del prodotto cartesiano in un solo ciclo, al posto di due `for` uno dentro l’altro.
cerca: product prodotto cartesiano cicli annidati combinazioni griglia coppie itertools
livello: medio

```python
from itertools import product

for riga, colonna in product(range(2), range(3)):
    print(riga, colonna)
```

```uscita
0 0
0 1
0 2
1 0
1 1
1 2
```

## Generare combinazioni e permutazioni {#itertools-combinazioni}
sintassi: itertools.combinations(seq, k) · itertools.permutations(seq, k)
cosa: `combinations` genera i gruppi di `k` elementi senza badare all’ordine, `permutations` tenendo conto dell’ordine.
cerca: combinations permutations combinazioni permutazioni gruppi squadre itertools anagrammi
livello: medio

```python
from itertools import combinations, permutations

print(list(combinations('ABC', 2)))
print(len(list(permutations('ABC'))))
```

```uscita
[('A', 'B'), ('A', 'C'), ('B', 'C')]
6
```
