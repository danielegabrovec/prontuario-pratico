---
argomento: indicizzare
titolo: Indici, slicing e maschere
intro: Leggere e scrivere parti di un tensore: indici, slice, maschere booleane, where, gather, ordinamenti.
---

## Leggere un elemento o una riga {#indice-leggi}
sintassi: t[i] · t[i, j]
cosa: Gli indici partono da 0 e possono essere negativi; con meno indici di dimensioni si ottiene una riga intera.
cerca: indice indexing elemento riga leggere accesso posizione negativo
concetto: dati.leggi-elemento
livello: base

```python
import torch

m = torch.tensor([[10, 11, 12], [20, 21, 22]])
print(m[0].tolist(), m[1, 2].item(), m[-1, -1].item())
```

```uscita
[10, 11, 12] 22 22
```

## Prendere una fetta con lo slicing {#indice-slice}
sintassi: t[inizio:fine:passo, inizio:fine]
cosa: Seleziona un intervallo per dimensione; la fine è esclusa e il risultato è una vista sugli stessi dati.
cerca: slice slicing fetta intervallo sottomatrice colonne righe sottotensore
concetto: dati.fetta
livello: base

Scrivere nella fetta modifica anche il tensore originale.

```python
import torch

m = torch.arange(12).reshape(3, 4)
print(m[:2, 1:3].tolist())
print(m[:, 0].tolist(), m[::2, ::2].tolist())
```

```uscita
[[1, 2], [5, 6]]
[0, 4, 8] [[0, 2], [8, 10]]
```

## Usare i puntini per le dimensioni intermedie {#indice-ellissi}
sintassi: t[..., indice]
cosa: `...` sta per «tutte le dimensioni che mancano»: comodo per indicare l’ultima senza contare le altre.
cerca: ellipsis puntini ... ultima dimensione canali Ellipsis
livello: medio

```python
import torch

t = torch.arange(24).reshape(2, 3, 4)
print(t[..., 0].shape)
print(t[0, ..., -1].tolist())
```

```uscita
torch.Size([2, 3])
[3, 7, 11]
```

## Modificare una parte di un tensore {#indice-scrivi}
sintassi: t[indici] = valore
cosa: Assegna un numero o un tensore (della forma compatibile) alla parte selezionata, sul posto.
cerca: assegnare scrivere modificare fetta valore sostituire riga set
livello: base

```python
import torch

m = torch.zeros(3, 3)
m[0] = 1
m[:, 2] = torch.tensor([5.0, 6.0, 7.0])
m[1, 1] = -1
print(m.tolist())
```

```uscita
[[1.0, 1.0, 5.0], [0.0, -1.0, 6.0], [0.0, 0.0, 7.0]]
```

## Selezionare con una lista di indici {#indice-lista}
sintassi: t[[i, j, k]] · t[tensore_indici]
cosa: Con una lista o un tensore di interi preleva proprio quelle posizioni, anche ripetute e fuori ordine; il risultato è una copia.
cerca: fancy indexing lista indici advanced selezione posizioni index_select
concetto: dati.seleziona-indici
livello: base

```python
import torch

t = torch.tensor([10, 20, 30, 40])
print(t[[3, 0, 0]].tolist())
print(t[torch.tensor([1, 2])].tolist())
print(torch.index_select(t, 0, torch.tensor([2, 1])).tolist())
```

```uscita
[40, 10, 10]
[20, 30]
[30, 20]
```

## Filtrare con una maschera booleana {#indice-maschera}
sintassi: t[condizione]
cosa: Un tensore di `bool` della stessa forma seleziona gli elementi veri e li restituisce in un vettore.
cerca: maschera mask booleana filtrare condizione boolean indexing selezionare masked_select
concetto: dati.filtra
livello: base

```python
import torch

voti = torch.tensor([18, 30, 22, 27, 15])
print(voti[voti >= 20].tolist())
print((voti > 20).tolist())
print(voti[(voti > 15) & (voti < 28)].tolist())
```

```uscita
[30, 22, 27]
[False, True, True, True, False]
[18, 22, 27]
```

## Sostituire con una maschera {#indice-masked-fill}
sintassi: t.masked_fill(maschera, valore)
cosa: Restituisce una copia in cui dove la maschera è vera c’è `valore`; `masked_fill_` lo fa sul posto.
cerca: masked_fill maschera sostituire riempire attention causale -inf padding
livello: base

Si usa con `-inf` per escludere le posizioni dall’attention prima del softmax.

```python
import torch

x = torch.tensor([1.0, 2.0, 3.0, 4.0])
nuovo = x.masked_fill(x > 2, 0.0)
print(nuovo.tolist(), x.tolist())
```

```uscita
[1.0, 2.0, 0.0, 0.0] [1.0, 2.0, 3.0, 4.0]
```

## Scegliere tra due tensori con where {#indice-where}
sintassi: torch.where(condizione, se_vero, se_falso)
cosa: Costruisce un tensore prendendo ogni elemento dal primo o dal secondo a seconda della condizione.
cerca: where condizione if else scegliere elemento per elemento ternario clip
concetto: dati.scegli-se
livello: base

I due rami possono essere anche numeri.

```python
import torch

x = torch.tensor([-2.0, 0.5, 3.0])
print(torch.where(x > 0, x, torch.zeros_like(x)).tolist())
print(torch.where(x > 0, 1, -1).tolist())
```

```uscita
[0.0, 0.5, 3.0]
[-1, 1, 1]
```

## Trovare le posizioni degli elementi veri {#indice-nonzero}
sintassi: torch.nonzero(t) · torch.argwhere(t)
cosa: Restituisce le coordinate degli elementi diversi da zero (o veri), una riga per elemento.
cerca: nonzero argwhere posizioni coordinate indici elementi veri trovare
livello: medio

Con `as_tuple=True` ottieni un tensore di indici per ogni dimensione, comodo per indicizzare.

```python
import torch

t = torch.tensor([[0, 3], [5, 0]])
print(torch.nonzero(t).tolist())
righe, colonne = torch.nonzero(t, as_tuple=True)
print(righe.tolist(), colonne.tolist())
```

```uscita
[[0, 1], [1, 0]]
[0, 1] [1, 0]
```

## Prendere i valori con gather {#indice-gather}
sintassi: torch.gather(t, dim, indici)
cosa: Lungo `dim` legge dal tensore le posizioni date da `indici` (stessa forma del risultato): serve per estrarre la probabilità della classe giusta.
cerca: gather prendere valori indici lungo dimensione classe giusta log probabilità take_along_dim
concetto: dati.gather
livello: medio

```python
import torch

punteggi = torch.tensor([[0.25, 0.75, 0.0], [0.5, 0.25, 0.25]])
classe = torch.tensor([[1], [0]])
print(punteggi.gather(1, classe).tolist())
print(torch.take_along_dim(punteggi, classe, dim=1).squeeze(1).tolist())
```

```uscita
[[0.75], [0.5]]
[0.75, 0.5]
```

## Scrivere valori con scatter {#indice-scatter}
sintassi: t.scatter(dim, indici, valori)
cosa: È l’inverso di `gather`: scrive i valori nelle posizioni date; con `valori` scalare è il modo classico di fare una codifica one-hot.
cerca: scatter one hot scrivere posizioni index_add scatter_add inverso gather
livello: avanzato

```python
import torch

classi = torch.tensor([[2], [0], [1]])
one_hot = torch.zeros(3, 3).scatter(1, classi, 1.0)
print(one_hot.tolist())
```

```uscita
[[0.0, 0.0, 1.0], [1.0, 0.0, 0.0], [0.0, 1.0, 0.0]]
```

## Codificare le classi in one-hot {#indice-one-hot}
sintassi: torch.nn.functional.one_hot(classi, num_classes)
cosa: Trasforma un vettore di interi nelle righe di una matrice con un solo `1` per riga; il risultato è `int64`.
cerca: one_hot codifica classi etichette categoria vettore binario onehot
concetto: dati.one-hot
livello: base

```python
import torch
import torch.nn.functional as F

etichette = torch.tensor([0, 2, 1])
print(F.one_hot(etichette, num_classes=3).tolist())
```

```uscita
[[1, 0, 0], [0, 0, 1], [0, 1, 0]]
```

## Ordinare un tensore {#indice-sort}
sintassi: torch.sort(t, dim=-1, descending=False)
cosa: Restituisce i valori ordinati e gli indici originali; `argsort` dà solo gli indici.
cerca: sort ordinare argsort ordinamento crescente decrescente indici descending
concetto: dati.ordina
livello: base

```python
import torch

t = torch.tensor([30, 10, 20])
valori, indici = torch.sort(t, descending=True)
print(valori.tolist(), indici.tolist())
print(torch.argsort(t).tolist())
```

```uscita
[30, 20, 10] [0, 2, 1]
[1, 2, 0]
```

## Trovare i valori più grandi {#indice-topk}
sintassi: torch.topk(t, k, dim=-1, largest=True)
cosa: Restituisce i `k` valori più grandi (o più piccoli con `largest=False`) e le loro posizioni.
cerca: topk migliori k massimi top-k più grandi classifica accuratezza top5
concetto: dati.primi-k
livello: base

```python
import torch

punteggi = torch.tensor([0.125, 0.5, 0.25, 0.75])
valori, indici = torch.topk(punteggi, 2)
print(valori.tolist(), indici.tolist())
```

```uscita
[0.75, 0.5] [3, 1]
```

## Trovare i valori distinti {#indice-unique}
sintassi: torch.unique(t, return_counts=False)
cosa: Restituisce i valori diversi in ordine crescente; con `return_counts=True` anche quante volte compare ciascuno.
cerca: unique distinti duplicati conteggi bincount valori diversi contare
concetto: dati.valori-distinti
livello: medio

```python
import torch

t = torch.tensor([3, 1, 3, 3, 2, 1])
valori, volte = torch.unique(t, return_counts=True)
print(valori.tolist(), volte.tolist())
print(torch.bincount(t).tolist())
```

```uscita
[1, 2, 3] [2, 1, 3]
[0, 2, 1, 3]
```

## Trovare dove inserire un valore in ordine {#indice-searchsorted}
sintassi: torch.searchsorted(ordinato, valori)
cosa: Per ogni valore restituisce la posizione in cui inserirlo mantenendo l’ordine: ricerca binaria su tensori.
cerca: searchsorted ricerca binaria bisect posizione inserimento bucketize
livello: avanzato

```python
import torch

soglie = torch.tensor([10, 20, 30])
voti = torch.tensor([5, 15, 25, 35])
print(torch.searchsorted(soglie, voti).tolist())
print(torch.bucketize(voti, soglie).tolist())
```

```uscita
[0, 1, 2, 3]
[0, 1, 2, 3]
```
