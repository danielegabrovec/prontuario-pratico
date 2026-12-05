---
argomento: operazioni
titolo: Operazioni, broadcasting e riduzioni
intro: Aritmetica elemento per elemento, matmul, broadcasting, somme e medie lungo una dimensione.
---

## Fare aritmetica elemento per elemento {#op-aritmetica}
sintassi: a + b · a - b · a * b · a / b · a ** n · a // b · a % b
cosa: Gli operatori lavorano su ogni elemento; con un numero a destra lo applicano a tutti.
cerca: somma prodotto divisione potenza resto operatori add mul div pow
concetto: dati.aritmetica
livello: base

`a * b` non è il prodotto di matrici: per quello c’è `@`.

```python
import torch

a = torch.tensor([1.0, 2.0, 3.0])
b = torch.tensor([4.0, 5.0, 6.0])
print((a + b).tolist(), (a * b).tolist())
print((a ** 2).tolist(), (b // a).tolist(), (b % 4).tolist())
```

```uscita
[5.0, 7.0, 9.0] [4.0, 10.0, 18.0]
[1.0, 4.0, 9.0] [4.0, 2.0, 2.0] [0.0, 1.0, 2.0]
```

## Applicare funzioni matematiche {#op-funzioni}
sintassi: torch.exp(t) · torch.log(t) · torch.sqrt(t) · torch.abs(t) · torch.sin(t)
cosa: Applicano la funzione a ogni elemento e restituiscono un tensore nuovo della stessa forma.
cerca: exp log sqrt abs sin cos tanh radice logaritmo esponenziale round
concetto: dati.funzioni
livello: base

Servono tensori decimali: `torch.sqrt` su interi li converte in `float32`.

```python
import torch

x = torch.tensor([1.0, 4.0, 9.0])
print(torch.sqrt(x).tolist())
print(torch.log(torch.exp(x[:1])).tolist())
print(torch.round(torch.tensor([1.4, 2.6, -0.5])).tolist())
```

```uscita
[1.0, 2.0, 3.0]
[1.0]
[1.0, 3.0, -0.0]
```

## Limitare i valori in un intervallo {#op-clamp}
sintassi: torch.clamp(t, min=None, max=None)
cosa: Porta i valori sotto `min` a `min` e quelli sopra `max` a `max`.
cerca: clamp clip limitare intervallo minimo massimo saturare
concetto: dati.limita
livello: base

```python
import torch

t = torch.tensor([-3, 0, 5, 12])
print(torch.clamp(t, min=0, max=10).tolist())
print(t.clamp(min=1).tolist())
```

```uscita
[0, 0, 5, 10]
[1, 1, 5, 12]
```

## Usare il broadcasting {#op-broadcasting}
sintassi: a + b con forme diverse
cosa: Se le forme sono compatibili la più piccola viene «allargata»: si confrontano le dimensioni da destra e ognuna deve essere uguale o valere 1.
cerca: broadcasting trasmissione forme compatibili riga colonna somma matrice vettore size must match
concetto: dati.broadcasting
livello: base

```python
import torch

m = torch.zeros(3, 4)
riga = torch.tensor([1.0, 2.0, 3.0, 4.0])
colonna = torch.tensor([[10.0], [20.0], [30.0]])
print((m + riga).shape, (m + colonna).shape)
print((colonna + riga).shape)
```

```uscita
torch.Size([3, 4]) torch.Size([3, 4])
torch.Size([3, 4])
```

## Capire l’errore di forme incompatibili {#op-errore-forme}
sintassi: a + b   # forme (3) e (4): RuntimeError
cosa: Succede quando due forme non sono compatibili per il broadcasting: controlla `shape` di entrambi e aggiungi `unsqueeze` dove serve.
cerca: RuntimeError size of tensor must match non-singleton dimension errore forme mat1 mat2
livello: base
atteso: errore

L’errore dice anche in quale dimensione: la numerazione parte da 0.

```python
import torch

a = torch.zeros(3)
b = torch.zeros(4)
print(a.shape, b.shape)
print(a + b)
```

## Moltiplicare matrici {#op-matmul}
sintassi: a @ b · torch.matmul(a, b)
cosa: Prodotto di matrici: `(n, k) @ (k, m)` dà `(n, m)`. Con tre dimensioni moltiplica lotto per lotto.
cerca: matmul prodotto matriciale mm bmm dot @ moltiplicazione matrici mat1 mat2
concetto: dati.matmul
livello: base

```python
import torch

a = torch.tensor([[1.0, 2.0], [3.0, 4.0]])
b = torch.tensor([[0.0, 1.0], [1.0, 0.0]])
print((a @ b).tolist())
v = torch.tensor([1.0, 1.0])
print((a @ v).tolist(), torch.dot(v, v).item())
print((torch.ones(5, 2, 3) @ torch.ones(5, 3, 4)).shape)
```

```uscita
[[2.0, 1.0], [4.0, 3.0]]
[3.0, 7.0] 2.0
torch.Size([5, 2, 4])
```

## Scrivere un prodotto con einsum {#op-einsum}
sintassi: torch.einsum('ij,jk->ik', a, b)
cosa: Descrive con lettere quali dimensioni si moltiplicano e quali si sommano: un solo comando per matmul, trasposte, tracce e prodotti per lotto.
cerca: einsum sommatoria indici notazione Einstein prodotto tensoriale contrazione
livello: medio

Le lettere ripetute in ingresso e assenti in uscita vengono sommate.

```python
import torch

a = torch.tensor([[1.0, 2.0], [3.0, 4.0]])
print(torch.einsum('ij,jk->ik', a, a).tolist())
print(torch.einsum('ii->', a).item())
print(torch.einsum('ij->j', a).tolist())
```

```uscita
[[7.0, 10.0], [15.0, 22.0]]
5.0
[4.0, 6.0]
```

## Sommare e fare la media lungo una dimensione {#op-somma-media}
sintassi: t.sum(dim=None, keepdim=False) · t.mean(dim=None, keepdim=False)
cosa: Senza `dim` riduce tutto a un numero; con `dim` elimina quella dimensione. `keepdim=True` la lascia con misura 1.
cerca: sum mean somma media dim asse axis keepdim riduzione prod aggregazione
concetto: dati.somma-asse
livello: base

`mean` vuole numeri decimali: converti gli interi con `.float()`.

```python
import torch

m = torch.tensor([[1.0, 2.0, 3.0], [4.0, 5.0, 6.0]])
print(m.sum().item(), m.sum(dim=0).tolist(), m.mean(dim=1).tolist())
print(m.sum(dim=1, keepdim=True).shape)
```

```uscita
21.0 [5.0, 7.0, 9.0] [2.0, 5.0]
torch.Size([2, 1])
```

## Trovare il massimo e la sua posizione {#op-max-argmax}
sintassi: t.max(dim) · t.argmax(dim) · t.min(dim) · t.argmin(dim)
cosa: Con `dim`, `max` restituisce valori e indici; `argmax` solo gli indici: è la classe predetta di un modello.
cerca: max min argmax argmin massimo minimo posizione classe predetta maximum
concetto: dati.massimo
livello: base

Senza `dim`, `max()` dà il massimo di tutto; `torch.maximum(a, b)` confronta due tensori elemento per elemento.

```python
import torch

p = torch.tensor([[0.25, 0.75, 0.0], [0.5, 0.25, 0.25]])
valori, indici = p.max(dim=1)
print(valori.tolist(), indici.tolist())
print(p.argmax(dim=1).tolist(), p.max().item())
```

```uscita
[0.75, 0.5] [1, 0]
[1, 0] 0.75
```

## Calcolare varianza e deviazione standard {#op-std-var}
sintassi: t.std(dim=None, correction=1) · t.var(dim=None, correction=1)
cosa: Per default usano la correzione di Bessel (dividono per `n - 1`); con `correction=0` dividono per `n`.
cerca: std var varianza deviazione standard statistica unbiased correction dispersione
concetto: dati.deviazione
livello: base

```python
import torch

x = torch.tensor([2.0, 4.0, 4.0, 4.0, 5.0, 5.0, 7.0, 9.0])
print(round(x.std().item(), 4))
print(x.std(correction=0).item(), x.var(correction=0).item())
```

```uscita
2.1381
2.0 4.0
```

## Calcolare somme e prodotti cumulati {#op-cumsum}
sintassi: torch.cumsum(t, dim) · torch.cumprod(t, dim)
cosa: Restituisce un tensore della stessa forma in cui ogni elemento è la somma (o il prodotto) di tutti i precedenti lungo `dim`.
cerca: cumsum cumprod cumulata somma parziale running totale progressivo
livello: medio

```python
import torch

t = torch.tensor([1, 2, 3, 4])
print(torch.cumsum(t, dim=0).tolist())
print(torch.cumprod(t, dim=0).tolist())
```

```uscita
[1, 3, 6, 10]
[1, 2, 6, 24]
```

## Confrontare tensori {#op-confronto}
sintassi: torch.equal(a, b) · torch.allclose(a, b) · a == b
cosa: `==` confronta elemento per elemento e dà un tensore di `bool`; `equal` dà un solo `bool`; `allclose` tollera piccole differenze decimali.
cerca: equal allclose isclose confrontare uguali tolleranza == eguaglianza decimali
concetto: dati.uguali
livello: base

Non confrontare numeri decimali con `==`: `0.1 + 0.2` non è `0.3`.

```python
import torch

a = torch.tensor([0.1], dtype=torch.float64) + 0.2
b = torch.tensor([0.3], dtype=torch.float64)
print((a == b).tolist(), torch.allclose(a, b))
print(torch.equal(torch.tensor([1, 2]), torch.tensor([1, 2])))
```

```uscita
[False] True
True
```

## Modificare un tensore sul posto {#op-in-place}
sintassi: t.add_(x) · t.mul_(x) · t.zero_() · t.fill_(x)
cosa: I metodi con il trattino basso finale cambiano il tensore stesso invece di crearne uno nuovo: risparmiano memoria.
cerca: in-place sul posto underscore add_ mul_ zero_ modifica diretta inplace
livello: base

Con autograd un’operazione sul posto può dare «a leaf Variable that requires grad is being used in an in-place operation».

```python
import torch

t = torch.tensor([1.0, 2.0])
nuovo = t.add(10)
t.add_(1)
t.mul_(2)
print(t.tolist(), nuovo.tolist())
t.zero_()
print(t.tolist())
```

```uscita
[4.0, 6.0] [11.0, 12.0]
[0.0, 0.0]
```

## Trasformare punteggi in probabilità con softmax {#op-softmax}
sintassi: torch.softmax(t, dim) · F.softmax(t, dim=-1)
cosa: Rende positivi i valori e li normalizza perché sommino a 1 lungo `dim`; `dim` è obbligatorio.
cerca: softmax probabilità normalizzare logit sigmoid log_softmax distribuzione
concetto: dati.softmax
livello: base

Con `CrossEntropyLoss` non applicarlo: la perdita lo fa già.

```python
import torch

logit = torch.tensor([[1.0, 1.0, 1.0], [0.0, 0.0, 10.0]])
p = torch.softmax(logit, dim=1)
print([round(v, 3) for v in p[0].tolist()])
print(p.sum(dim=1).round().tolist(), p[1].argmax().item())
```

```uscita
[0.333, 0.333, 0.333]
[1.0, 1.0] 2
```

## Calcolare la norma di un vettore {#op-norma}
sintassi: torch.linalg.norm(t, ord=2, dim=None)
cosa: Misura la lunghezza di un vettore (norma 2 per default) o di una matrice; con `dim` la calcola riga per riga.
cerca: norm norma lunghezza distanza euclidea linalg vector_norm normalizzare
concetto: dati.norma
livello: medio

```python
import torch

v = torch.tensor([3.0, 4.0])
print(torch.linalg.norm(v).item(), torch.linalg.norm(v, ord=1).item())
m = torch.tensor([[3.0, 4.0], [6.0, 8.0]])
print(torch.linalg.norm(m, dim=1).tolist())
```

```uscita
5.0 7.0
[5.0, 10.0]
```

## Prevedere il tipo del risultato di un’operazione {#op-promozione-tipi}
sintassi: torch.result_type(a, b)
cosa: Fra intero e decimale vince il decimale; `/` fra interi dà sempre un decimale, `//` resta intero e un confronto dà `bool`. Fra due decimali di tipo diverso vince il più largo.
cerca: promozione tipi type promotion dtype risultato int float divisione intera result_type mescolare
livello: medio
vedi: pytorch.tensore-dtype, pytorch.tensore-converti-dtype

Un numero Python non cambia il tipo del tensore, salvo che passi da intero a decimale.

```python
import torch

i = torch.tensor([1, 2, 3])
d = torch.tensor([0.5, 0.5, 0.5])
print((i + d).dtype, (i + 1.5).dtype, (i / 2).dtype)
print((i // 2).dtype, (i > 1).dtype)
mezzo = torch.tensor([1.0], dtype=torch.float16)
print(torch.result_type(i, d), (mezzo + torch.tensor([1.0])).dtype)
```

```uscita
torch.float32 torch.float32 torch.float32
torch.int64 torch.bool
torch.float32 torch.float32
```

## Risolvere un sistema di equazioni lineari {#op-risolvi-sistema}
sintassi: torch.linalg.solve(A, B)
cosa: Trova `x` tale che `A @ x = B`; è più preciso e più veloce che calcolare l’inversa e moltiplicare. `torch.linalg.inv` e `torch.linalg.det` danno inversa e determinante.
cerca: solve sistema equazioni lineari inversa inv determinante det linalg risolvere ax=b
livello: medio
vedi: numpy.alg-solve, pytorch.ricetta-minimi-quadrati

Con `A` non invertibile `solve` dà un errore.

```python
import torch

A = torch.tensor([[2.0, 1.0], [1.0, 3.0]])
b = torch.tensor([[3.0], [5.0]])
x = torch.linalg.solve(A, b)
print([round(v, 3) for v in x.flatten().tolist()])
print(torch.allclose(A @ x, b), round(torch.linalg.det(A).item(), 3))
print(torch.allclose(torch.linalg.inv(A) @ b, x))
```

```uscita
[0.8, 1.4]
True 5.0
True
```
