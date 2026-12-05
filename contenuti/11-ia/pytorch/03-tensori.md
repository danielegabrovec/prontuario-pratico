---
argomento: tensori
titolo: Creare tensori, tipi e forma
intro: Come nascono i tensori: da liste, da numeri casuali, da intervalli; tipi numerici e conversioni.
---

## Creare un tensore da una lista {#tensore-lista}
sintassi: torch.tensor(dati, dtype=None)
cosa: Costruisce un tensore copiando i dati di una lista (anche annidata) o di un array NumPy.
cerca: tensor crea nuovo lista array list from tensore da dati Tensor costruttore
concetto: dati.crea-da-lista
livello: base

Il tipo viene dedotto: numeri interi danno `int64`, numeri con la virgola `float32`. Non usare `torch.Tensor(...)` con una lista: è il vecchio costruttore, sempre `float32`.

```python
import torch

voti = torch.tensor([[28, 30], [25, 27]])
print(voti)
print(voti.shape, voti.dtype)
```

```uscita
tensor([[28, 30],
        [25, 27]])
torch.Size([2, 2]) torch.int64
```

## Creare un tensore di zeri o di uni {#tensore-zeri-uni}
sintassi: torch.zeros(*forma) / torch.ones(*forma)
cosa: Crea un tensore della forma indicata riempito di `0` oppure di `1`, di tipo `float32`.
cerca: zeros ones zeri uni riempire vuoto inizializzare matrice
concetto: dati.zeri
livello: base

```python
import torch

z = torch.zeros(2, 3)
u = torch.ones((3,), dtype=torch.int32)
print(z)
print(u, u.dtype)
```

```uscita
tensor([[0., 0., 0.],
        [0., 0., 0.]])
tensor([1, 1, 1], dtype=torch.int32) torch.int32
```

## Riempire un tensore con un valore {#tensore-full}
sintassi: torch.full(forma, valore)
cosa: Crea un tensore della forma data con tutti gli elementi uguali a `valore`; il tipo segue il valore.
cerca: full fill costante riempire valore uguale
livello: base

```python
import torch

x = torch.full((2, 2), 7)
y = torch.full((2,), 0.5)
print(x.tolist(), x.dtype)
print(y.tolist(), y.dtype)
```

```uscita
[[7, 7], [7, 7]] torch.int64
[0.5, 0.5] torch.float32
```

## Creare una sequenza di numeri {#tensore-arange}
sintassi: torch.arange(inizio, fine, passo)
cosa: Come `range`, ma restituisce un tensore; la fine è esclusa e il passo può avere la virgola.
cerca: arange range sequenza intervallo passo numeri consecutivi
concetto: dati.intervallo
livello: base

```python
import torch

print(torch.arange(5))
print(torch.arange(2, 10, 3))
print(torch.arange(0, 1, 0.25))
```

```uscita
tensor([0, 1, 2, 3, 4])
tensor([2, 5, 8])
tensor([0.0000, 0.2500, 0.5000, 0.7500])
```

## Creare punti equidistanti {#tensore-linspace}
sintassi: torch.linspace(inizio, fine, passi)
cosa: Restituisce `passi` valori equidistanti che includono sia l’inizio sia la fine.
cerca: linspace punti equidistanti intervallo suddividere griglia logspace
concetto: dati.punti-equidistanti
livello: base

```python
import torch

print(torch.linspace(0, 1, 5))
print(torch.logspace(0, 2, 3))
```

```uscita
tensor([0.0000, 0.2500, 0.5000, 0.7500, 1.0000])
tensor([  1.,  10., 100.])
```

## Creare la matrice identità {#tensore-eye}
sintassi: torch.eye(n)
cosa: Crea una matrice quadrata con `1` sulla diagonale e `0` altrove.
cerca: eye identità identity matrice diagonale diag
livello: base

```python
import torch

print(torch.eye(3))
print(torch.diag(torch.tensor([1, 2, 3])))
```

```uscita
tensor([[1., 0., 0.],
        [0., 1., 0.],
        [0., 0., 1.]])
tensor([[1, 0, 0],
        [0, 2, 0],
        [0, 0, 3]])
```

## Creare numeri casuali uniformi {#tensore-rand}
sintassi: torch.rand(*forma)
cosa: Numeri casuali tra 0 incluso e 1 escluso, tutti con la stessa probabilità.
cerca: rand random casuali uniforme numeri a caso 0 1 sorteggio
concetto: dati.casuali-uniformi
livello: base

Usa `torch.manual_seed` prima per avere sempre gli stessi numeri.

```python
import torch

torch.manual_seed(0)
x = torch.rand(2, 3)
print(x.shape, bool((x >= 0).all() and (x < 1).all()))
```

```uscita
torch.Size([2, 3]) True
```

## Creare numeri casuali normali {#tensore-randn}
sintassi: torch.randn(*forma)
cosa: Numeri casuali con distribuzione normale (media 0, deviazione standard 1): il modo comune di inizializzare dati o pesi.
cerca: randn normale gaussiana gaussian media deviazione standard normal_ pesi
concetto: dati.casuali-normali
livello: base

Per un’altra media e deviazione: `torch.normal(mean, std, size)` oppure `media + dev * randn`.

```python
import torch

torch.manual_seed(0)
x = torch.randn(1000)
print(round(x.mean().item(), 1), round(x.std().item(), 1))
y = torch.normal(10.0, 2.0, size=(3,))
print(y.shape)
```

```uscita
0.0 1.0
torch.Size([3])
```

## Creare interi casuali {#tensore-randint}
sintassi: torch.randint(basso, alto, forma)
cosa: Interi casuali da `basso` incluso ad `alto` escluso; `randperm(n)` dà invece una permutazione di `0…n-1`.
cerca: randint randperm intero casuale permutazione mescolare shuffle sorteggio
livello: base

```python
import torch

torch.manual_seed(1)
dadi = torch.randint(1, 7, (5,))
print(dadi.shape, int(dadi.min()) >= 1, int(dadi.max()) <= 6)
print(sorted(torch.randperm(4).tolist()))
```

```uscita
torch.Size([5]) True True
[0, 1, 2, 3]
```

## Creare un tensore simile a un altro {#tensore-like}
sintassi: torch.zeros_like(altro) / ones_like / full_like / rand_like
cosa: Crea un tensore con forma, tipo e dispositivo di un altro, ma contenuto nuovo.
cerca: zeros_like ones_like full_like rand_like empty_like stessa forma copia struttura
livello: base

```python
import torch

modello = torch.tensor([[1.5, 2.5], [3.5, 4.5]])
print(torch.zeros_like(modello))
print(torch.full_like(modello, 9).tolist())
print(torch.ones_like(modello, dtype=torch.int64).dtype)
```

```uscita
tensor([[0., 0.],
        [0., 0.]])
[[9.0, 9.0], [9.0, 9.0]]
torch.int64
```

## Creare un tensore vuoto non inizializzato {#tensore-empty}
sintassi: torch.empty(*forma)
cosa: Riserva la memoria senza scriverla: i valori sono casuali (spazzatura). Va bene solo se riempi tutto subito.
cerca: empty non inizializzato memoria spazzatura allocare veloce
livello: avanzato

```python
import torch

x = torch.empty(2, 3)
x.fill_(1.0)
print(x.shape, x.sum().item())
```

```uscita
torch.Size([2, 3]) 6.0
```

## Creare un tensore scalare {#tensore-scalare}
sintassi: torch.tensor(valore)
cosa: Un numero solo diventa un tensore a 0 dimensioni (forma `torch.Size([])`); `.item()` lo riporta a numero Python.
cerca: scalare scalar 0 dimensioni item numero singolo zero-dim
livello: base

```python
import torch

s = torch.tensor(3.5)
print(s.shape, s.ndim, s.item())
```

```uscita
torch.Size([]) 0 3.5
```

## Leggere forma, dimensioni ed elementi {#tensore-forma-info}
sintassi: t.shape · t.ndim · t.numel()
cosa: `shape` dà le misure di ogni dimensione, `ndim` il numero di dimensioni, `numel()` quanti elementi ci sono in tutto.
cerca: shape size ndim numel dimensioni forma misure quanti elementi dim
concetto: dati.forma
livello: base

```python
import torch

t = torch.zeros(2, 3, 4)
print(t.shape, t.size(1), t.size(-1))
print(t.ndim, t.numel())
```

```uscita
torch.Size([2, 3, 4]) 3 4
3 24
```

## Conoscere e scegliere il tipo numerico {#tensore-dtype}
sintassi: torch.tensor(dati, dtype=torch.float32)
cosa: `dtype` fissa il tipo: `float32` (predefinito per i decimali), `float64`, `int64`, `int32`, `bool`, `float16`, `bfloat16`, `uint8`.
cerca: dtype tipo float32 float64 int64 bool uint8 half double long tipi numerici
concetto: dati.tipo
livello: base

```python
import torch

a = torch.tensor([1, 2], dtype=torch.float64)
b = torch.tensor([1, 0, 2]) > 0
print(a.dtype, b.dtype)
print(torch.zeros(1, dtype=torch.uint8).element_size(), a.element_size())
```

```uscita
torch.float64 torch.bool
1 8
```

## Convertire il tipo di un tensore {#tensore-converti-dtype}
sintassi: t.to(torch.float32) · t.float() · t.long() · t.int() · t.bool()
cosa: Restituisce una copia col tipo richiesto; l’originale non cambia. La conversione a intero tronca verso lo zero.
cerca: to float long int bool astype cast convertire conversione dtype half
concetto: dati.converti-tipo
livello: base

Le etichette per `CrossEntropyLoss` devono essere `long`.

```python
import torch

x = torch.tensor([1.7, -1.7, 3.2])
print(x.long().tolist())
print(x.to(torch.float64).dtype, x.bool().tolist())
```

```uscita
[1, -1, 3]
torch.float64 [True, True, True]
```

## Portare un tensore a numero o a lista {#tensore-item-tolist}
sintassi: t.item() · t.tolist()
cosa: `item()` estrae il numero da un tensore con un solo elemento; `tolist()` converte l’intero tensore in liste Python.
cerca: item tolist numero python lista converte estrarre valore scalar to list
livello: base

`item()` su un tensore con più elementi dà un errore.

```python
import torch

t = torch.tensor([[1, 2], [3, 4]])
print(t.sum().item(), t.tolist())
try:
    t.item()
except RuntimeError:
    print('errore')
```

```uscita
10 [[1, 2], [3, 4]]
errore
```

## Passare da un array NumPy a un tensore {#tensore-numpy}
sintassi: torch.from_numpy(array) · t.numpy()
cosa: `from_numpy` e `numpy()` condividono la memoria: cambiando uno cambia anche l’altro. Per una copia usa `torch.tensor(array)`.
cerca: numpy from_numpy ndarray convertire condivide memoria array pandas
livello: base
vedi: pytorch.ricetta-conversioni, pytorch.tensore-as-tensor

`.numpy()` non funziona se il tensore richiede il gradiente o sta sulla GPU: prima `detach().cpu()`.

```python
import numpy as np
import torch

a = np.array([1.0, 2.0, 3.0])
t = torch.from_numpy(a)
a[0] = 99.0
print(t.tolist())
copia = torch.tensor(a)
a[1] = -1.0
print(copia.tolist(), t.numpy().dtype)
```

```uscita
[99.0, 2.0, 3.0]
[99.0, 2.0, 3.0] float64
```

## Copiare un tensore {#tensore-clone}
sintassi: t.clone()
cosa: Crea una copia indipendente con memoria propria; un’assegnazione `b = a` invece dà un altro nome allo stesso tensore.
cerca: clone copia copy deepcopy duplicare memoria condivisa detach
concetto: dati.copia
livello: base

```python
import torch

a = torch.tensor([1, 2, 3])
b = a
c = a.clone()
a[0] = 100
print(b.tolist(), c.tolist())
```

```uscita
[100, 2, 3] [1, 2, 3]
```

## Prendere la parte triangolare di una matrice {#tensore-triangolare}
sintassi: torch.tril(t) · torch.triu(t)
cosa: Azzera gli elementi sopra (`tril`) o sotto (`triu`) la diagonale: serve per le maschere causali.
cerca: tril triu triangolare maschera causale diagonale ones
livello: medio

```python
import torch

maschera = torch.tril(torch.ones(3, 3))
print(maschera)
print(torch.triu(torch.ones(3, 3), diagonal=1).sum().item())
```

```uscita
tensor([[1., 0., 0.],
        [1., 1., 0.],
        [1., 1., 1.]])
3.0
```

## Creare una griglia di coordinate {#tensore-meshgrid}
sintassi: torch.meshgrid(x, y, indexing='ij')
cosa: Dai due vettori delle coordinate costruisce due matrici con ogni coppia `(x, y)`.
cerca: meshgrid griglia coordinate indexing ij xy prodotto cartesiano
livello: medio

Scrivi sempre `indexing`: senza dà un avviso.

```python
import torch

x = torch.tensor([0, 1, 2])
y = torch.tensor([10, 20])
gx, gy = torch.meshgrid(x, y, indexing='ij')
print(gx.shape, gx.tolist())
print(gy.tolist())
```

```uscita
torch.Size([3, 2]) [[0, 0], [1, 1], [2, 2]]
[[10, 20], [10, 20], [10, 20]]
```

## Creare un tensore senza copiare quando si può {#tensore-as-tensor}
sintassi: torch.as_tensor(dati, dtype=None)
cosa: Come `torch.tensor`, ma riusa la memoria di un array NumPy (o di un tensore dello stesso tipo) invece di copiarla; da una lista copia comunque.
cerca: as_tensor from_numpy copia memoria condivisa tensor ndarray zero copy
livello: medio
vedi: pytorch.tensore-numpy, pytorch.tensore-lista

Se poi modifichi l’array NumPy cambia anche il tensore: usa `torch.tensor` quando vuoi una copia sicura.

```python
import numpy as np
import torch

a = np.array([1.0, 2.0])
condiviso = torch.as_tensor(a)
copia = torch.tensor(a)
a[0] = 9.0
print(condiviso.tolist(), copia.tolist())
print(torch.as_tensor([1, 2], dtype=torch.float32).dtype)
```

```uscita
[9.0, 2.0] [1.0, 2.0]
torch.float32
```
