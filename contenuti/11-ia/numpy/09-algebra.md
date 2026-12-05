---
argomento: algebra
titolo: Algebra lineare
intro: Prodotti di matrici, inversa, sistemi lineari, determinante, norme, autovalori e minimi quadrati.
---

## Moltiplicare due matrici {#alg-matmul}
sintassi: a @ b, np.matmul(a, b)
cosa: L’operatore `@` è il prodotto riga per colonna; `*` invece moltiplica elemento per elemento.
cerca: matmul prodotto matrici righe per colonne moltiplicazione matriciale operatore @ dot
concetto: dati.matmul
livello: base

```python
import numpy as np

a = np.array([[1, 2], [3, 4]])
b = np.array([[0, 1], [1, 0]])
print(a @ b)
print(a * b)
print(a @ np.array([1, 1]))
```

```uscita
[[2 1]
 [4 3]]
[[0 2]
 [3 0]]
[3 7]
```

## Calcolare il prodotto scalare di due vettori {#alg-dot}
sintassi: np.dot(a, b), a @ b
cosa: Moltiplica gli elementi in posizione uguale e somma i prodotti: dà un solo numero.
cerca: dot prodotto scalare vettori inner product scalare somma dei prodotti
livello: base

```python
import numpy as np

a = np.array([1, 2, 3])
b = np.array([4, 5, 6])
print(np.dot(a, b))
print(a @ b)
print((a * b).sum())
```

```uscita
32
32
32
```

## Calcolare la matrice inversa {#alg-inv}
sintassi: np.linalg.inv(a)
cosa: Restituisce la matrice che moltiplicata per `a` dà l’identità; se `a` è singolare solleva `LinAlgError`.
cerca: inv inversa matrice invertire LinAlgError singular matrix singolare linalg
livello: medio

Per risolvere un sistema usa `solve`: è più preciso che calcolare l’inversa.

```python
import numpy as np

a = np.array([[4.0, 7.0], [2.0, 6.0]])
inversa = np.linalg.inv(a)
print(np.round(inversa, 2))
print(np.allclose(a @ inversa, np.eye(2)))
try:
    np.linalg.inv(np.array([[1.0, 2.0], [2.0, 4.0]]))
except np.linalg.LinAlgError as errore:
    print(errore)
```

```uscita
[[ 0.6 -0.7]
 [-0.2  0.4]]
True
Singular matrix
```

## Risolvere un sistema di equazioni lineari {#alg-solve}
sintassi: np.linalg.solve(a, b)
cosa: Trova `x` tale che `a @ x = b`, senza passare dall’inversa; con `2x + y = 5` e `x + 3y = 10` dà `x = 1`, `y = 3`.
cerca: solve sistema equazioni lineari incognite risolvere ax=b linalg
livello: medio

```python
import numpy as np

a = np.array([[2.0, 1.0], [1.0, 3.0]])
b = np.array([5.0, 10.0])
x = np.linalg.solve(a, b)
print(np.round(x, 6))
print(np.allclose(a @ x, b))
```

```uscita
[1. 3.]
True
```

## Calcolare il determinante {#alg-det}
sintassi: np.linalg.det(a)
cosa: Restituisce il determinante di una matrice quadrata; vale `0` (circa) se la matrice non è invertibile.
cerca: det determinante matrice quadrata singolare invertibile linalg
livello: medio

Il risultato è decimale e può avere piccoli errori: arrotondalo prima di confrontarlo.

```python
import numpy as np

a = np.array([[4.0, 7.0], [2.0, 6.0]])
print(round(float(np.linalg.det(a)), 6))
print(round(float(np.linalg.det(np.array([[1.0, 2.0], [2.0, 4.0]]))), 6))
```

```uscita
10.0
0.0
```

## Calcolare la norma o la lunghezza di un vettore {#alg-norm}
sintassi: np.linalg.norm(a, ord=None, axis=None)
cosa: La norma predefinita è la lunghezza euclidea; con `axis` la calcoli per riga o per colonna, con `ord=1` somma i valori assoluti.
cerca: norm norma lunghezza vettore modulo distanza euclidea frobenius ord
concetto: dati.norma
livello: medio

```python
import numpy as np

print(np.linalg.norm([3, 4]))
print(np.linalg.norm([3, 4], ord=1))
m = np.array([[3.0, 4.0], [6.0, 8.0]])
print(np.linalg.norm(m, axis=1))
```

```uscita
5.0
7.0
[ 5. 10.]
```

## Calcolare autovalori e autovettori {#alg-eig}
sintassi: np.linalg.eig(a), np.linalg.eigh(a)
cosa: Restituisce autovalori e autovettori (in colonna); per matrici simmetriche `eigh` è più rapido e ordina i valori.
cerca: eig eigh autovalori autovettori eigenvalues eigenvectors diagonalizzare pca
livello: avanzato

```python
import numpy as np

a = np.array([[2.0, 1.0], [1.0, 2.0]])
valori, vettori = np.linalg.eigh(a)
print(np.round(valori, 6))
print(np.allclose(a @ vettori, vettori * valori))
```

```uscita
[1. 3.]
True
```

## Calcolare rango e traccia {#alg-rango-traccia}
sintassi: np.linalg.matrix_rank(a), np.trace(a)
cosa: Il rango è il numero di righe indipendenti; la traccia è la somma degli elementi della diagonale.
cerca: rango rank traccia trace diagonale dipendenti matrix_rank
livello: avanzato

```python
import numpy as np

a = np.array([[1, 2], [2, 4]])
print(np.linalg.matrix_rank(a))
print(np.linalg.matrix_rank(np.eye(3)))
print(np.trace(np.eye(3)))
```

```uscita
1
3
3.0
```

## Adattare una retta ai dati {#alg-polyfit}
sintassi: np.polyfit(x, y, grado)
cosa: Trova i coefficienti del polinomio che meglio approssima i punti, dal grado più alto al termine noto.
cerca: polyfit regressione lineare retta minimi quadrati polinomio interpolare fit
livello: medio

`np.polyval(coefficienti, x)` calcola i valori del polinomio trovato.

```python
import numpy as np

x = np.array([0, 1, 2, 3])
y = np.array([1, 3, 5, 7])
coefficienti = np.polyfit(x, y, 1)
print(np.round(coefficienti, 3))
print(np.round(np.polyval(coefficienti, 4), 3))
```

```uscita
[2. 1.]
9.0
```

## Risolvere ai minimi quadrati {#alg-lstsq}
sintassi: np.linalg.lstsq(a, b, rcond=None)
cosa: Trova `x` che rende minima la distanza tra `a @ x` e `b` quando il sistema ha più equazioni che incognite.
cerca: lstsq minimi quadrati regressione sistema sovradeterminato fit lineare
livello: avanzato

```python
import numpy as np

x = np.array([0.0, 1.0, 2.0, 3.0])
y = np.array([1.1, 2.9, 5.1, 7.0])
a = np.column_stack([x, np.ones_like(x)])
coef, residui, rango, valori = np.linalg.lstsq(a, y, rcond=None)
print(np.round(coef, 3), rango)
```

```uscita
[1.99 1.04] 2
```

## Scrivere un prodotto con einsum {#alg-einsum}
sintassi: np.einsum('ij,jk->ik', a, b)
cosa: Descrive con indici quali assi moltiplicare e sommare: prodotti di matrici, tracce, somme per asse in una sola formula.
cerca: einsum notazione di einstein indici sommare prodotto tensori contrazione
livello: avanzato

```python
import numpy as np

a = np.array([[1, 2], [3, 4]])
print(np.einsum('ij->j', a))
print(np.einsum('ii', a))
print(np.einsum('ij,j->i', a, [1, 1]))
print(np.einsum('i,j->ij', [1, 2, 3], [10, 20]))
```

```uscita
[4 6]
5
[3 7]
[[10 20]
 [20 40]
 [30 60]]
```
