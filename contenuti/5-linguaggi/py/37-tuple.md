---
argomento: tuple
titolo: Tuple · tuple
intro: Sequenze immutabili, ordinate e con ripetizioni.
---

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

## Contare gli elementi in una tupla {#tupla-len}
sintassi: len(tupla)
cosa: Conta tutti gli elementi, comprese le ripetizioni. Con una tupla vuota restituisce zero.
cerca: lunghezza dimensione quanti tuple len
livello: base

```python
tupla = (4, 7, 4)
print(len(tupla))
```

```uscita
3
```

## Contare le occorrenze in una tupla {#tupla-count}
sintassi: tupla.count(valore)
cosa: Conta solo gli elementi uguali al valore richiesto. Se il valore manca restituisce zero.
cerca: tuple.count tupla.count contare ripetizioni frequenza
livello: base

```python
tupla = (4, 7, 4)
print(tupla.count(4))
```

```uscita
2
```

## Cercare la posizione in una tupla {#tupla-index}
sintassi: tupla.index(valore)
cosa: Restituisce il primo indice, partendo da zero. Se il valore manca solleva ValueError.
cerca: tuple.index tupla.index trovare indice posizione
livello: base

```python
tupla = (4, 7, 4)
print(tupla.index(7))
```

```uscita
1
```

## Creare una tupla con un solo elemento {#tupla-singola}
sintassi: (valore,)
cosa: La virgola distingue una tupla da una semplice espressione tra parentesi.
cerca: tuple singola singleton
livello: base

```python
print((4,))
```

```uscita
(4,)
```

## Estrarre una parte della tupla {#tupla-slice}
sintassi: tupla[inizio:fine]
cosa: La fine è esclusa. La tupla iniziale resta invariata.
cerca: slicing fetta tuple
livello: base

```python
tupla = (4, 7, 4)
print(tupla[1:])
```

```uscita
(7, 4)
```

## Aggiungere un elemento creando una nuova tupla {#tupla-concatena}
sintassi: tupla + (valore,)
cosa: La concatenazione produce una nuova sequenza. Non esiste append per le tuple.
cerca: append unire tuple immutabile
livello: base

```python
tupla = (4, 7, 4)
print(tupla + (8,))
```

```uscita
(4, 7, 4, 8)
```

## Sostituire un elemento di una tupla {#tupla-modifica}
sintassi: tupla[:i] + (nuovo,) + tupla[i+1:]
cosa: Ricostruisci la sequenza con il nuovo valore. Assegnare direttamente all’indice genera TypeError.
cerca: modificare tuple tupla modifica
livello: base

```python
tupla = (4, 7, 4)
print(tupla[:1] + (9,) + tupla[2:])
```

```uscita
(4, 9, 4)
```

## Convertire una lista in tupla {#tupla-converti}
sintassi: tuple(lista)
cosa: Crea una sequenza immutabile. Gli eventuali oggetti mutabili al suo interno restano condivisi.
cerca: trasformare list tuple
livello: base

```python
print(tuple([4, 7]))
```

```uscita
(4, 7)
```

## Verificare la presenza in una tupla {#tupla-contiene}
sintassi: valore in tupla
cosa: Controlla se il valore compare almeno una volta senza richiedere la posizione.
cerca: membership contiene tupla contiene
livello: base

```python
tupla = (4, 7, 4)
print(7 in tupla)
```

```uscita
True
```
