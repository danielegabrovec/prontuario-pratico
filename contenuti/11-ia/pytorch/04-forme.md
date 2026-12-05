---
argomento: forme
titolo: Cambiare forma, unire e dividere
intro: reshape, view, permute, squeeze e unsqueeze; cat, stack, split e chunk.
---

## Cambiare la forma con reshape {#forma-reshape}
sintassi: t.reshape(*nuova_forma)
cosa: Dà ai dati la forma richiesta senza cambiarli; il numero totale di elementi deve restare uguale. Un `-1` viene calcolato da solo.
cerca: reshape cambiare forma ridimensionare -1 matrice vettore resize
concetto: dati.rimodella
livello: base
vedi: pytorch.forma-view, pytorch.forma-contiguous

Quando può restituisce una vista sugli stessi dati, altrimenti li copia: per questo non si sa a priori se condivide la memoria.

```python
import torch

t = torch.arange(12)
print(t.reshape(3, 4).shape)
print(t.reshape(2, -1).shape)
print(t.reshape(-1, 6).shape)
```

```uscita
torch.Size([3, 4])
torch.Size([2, 6])
torch.Size([2, 6])
```

## Cambiare la forma con view {#forma-view}
sintassi: t.view(*nuova_forma)
cosa: Come `reshape`, ma restituisce sempre una vista sugli stessi dati: modificare l’una cambia l’altra.
cerca: view vista memoria condivisa contiguous reshape senza copia
concetto: dati.vista-copia
livello: base

Se il tensore non è contiguo `view` dà errore: usa `reshape` o `.contiguous()`.

```python
import torch

t = torch.arange(6)
v = t.view(2, 3)
v[0, 0] = 99
print(t.tolist())
print(v.is_contiguous())
```

```uscita
[99, 1, 2, 3, 4, 5]
True
```

## Capire quando serve contiguous {#forma-contiguous}
sintassi: t.contiguous()
cosa: Dopo `transpose` o `permute` i dati non sono più in ordine in memoria: `view` fallisce, `contiguous()` ne fa una copia ordinata.
cerca: contiguous is_contiguous view RuntimeError stride non contiguo memoria
livello: medio

```python
import torch

t = torch.arange(6).reshape(2, 3).transpose(0, 1)
print(t.is_contiguous())
try:
    t.view(6)
except RuntimeError:
    print('view fallisce')
print(t.contiguous().view(6).tolist())
```

```uscita
False
view fallisce
[0, 3, 1, 4, 2, 5]
```

## Appiattire un tensore {#forma-flatten}
sintassi: t.flatten(start_dim=0, end_dim=-1)
cosa: Unisce le dimensioni in una; con `start_dim=1` conserva la prima (la dimensione del lotto).
cerca: flatten appiattire una dimensione ravel view(-1) batch Flatten
concetto: dati.appiattisci
livello: base

```python
import torch

immagini = torch.zeros(8, 3, 4, 4)
print(immagini.flatten().shape)
print(immagini.flatten(start_dim=1).shape)
print(torch.nn.Flatten()(immagini).shape)
```

```uscita
torch.Size([384])
torch.Size([8, 48])
torch.Size([8, 48])
```

## Scambiare due dimensioni {#forma-transpose}
sintassi: t.transpose(dim0, dim1) · t.T · t.mT
cosa: Scambia due dimensioni; `t.T` traspone una matrice, `t.mT` traspone le ultime due dimensioni anche con il lotto.
cerca: transpose trasposta trasporre T mT scambiare dimensioni matrice swapaxes
concetto: dati.trasponi
livello: base

```python
import torch

m = torch.arange(6).reshape(2, 3)
print(m.T.shape, m.transpose(0, 1).shape)
lotto = torch.zeros(5, 2, 3)
print(lotto.mT.shape)
```

```uscita
torch.Size([3, 2]) torch.Size([3, 2])
torch.Size([5, 3, 2])
```

## Riordinare le dimensioni {#forma-permute}
sintassi: t.permute(*ordine)
cosa: Mette le dimensioni nell’ordine indicato: per esempio da `(lotto, altezza, larghezza, canali)` a `(lotto, canali, altezza, larghezza)`.
cerca: permute riordinare dimensioni canali NHWC NCHW movedim axes
concetto: dati.riordina-dimensioni
livello: base

```python
import torch

foto = torch.zeros(2, 32, 48, 3)
print(foto.permute(0, 3, 1, 2).shape)
print(foto.movedim(-1, 1).shape)
```

```uscita
torch.Size([2, 3, 32, 48])
torch.Size([2, 3, 32, 48])
```

## Aggiungere una dimensione {#forma-unsqueeze}
sintassi: t.unsqueeze(dim)
cosa: Inserisce una dimensione di misura 1 nella posizione `dim`; con `None` nell’indice si ottiene lo stesso.
cerca: unsqueeze aggiungere dimensione newaxis None batch colonna riga
concetto: dati.aggiungi-dimensione
livello: base

```python
import torch

v = torch.tensor([1, 2, 3])
print(v.unsqueeze(0).shape, v.unsqueeze(1).shape)
print(v[:, None].shape, v[None, :].shape)
```

```uscita
torch.Size([1, 3]) torch.Size([3, 1])
torch.Size([3, 1]) torch.Size([1, 3])
```

## Togliere le dimensioni di misura 1 {#forma-squeeze}
sintassi: t.squeeze(dim=None)
cosa: Elimina le dimensioni di misura 1; se indichi `dim` toglie solo quella, e solo se vale 1.
cerca: squeeze togliere dimensione 1 rimuovere singleton batch
concetto: dati.rimuovi-dimensione
livello: base

```python
import torch

t = torch.zeros(1, 3, 1, 2)
print(t.squeeze().shape)
print(t.squeeze(0).shape)
print(t.squeeze(1).shape)
```

```uscita
torch.Size([3, 2])
torch.Size([3, 1, 2])
torch.Size([1, 3, 1, 2])
```

## Allargare un tensore senza copiare {#forma-expand}
sintassi: t.expand(*forma)
cosa: Ripete una dimensione di misura 1 fino alla misura chiesta, senza copiare i dati (usa `-1` per lasciare le altre).
cerca: expand ripetere broadcast espandere senza copia stride vista
livello: medio

Il risultato è una vista: scrivere nelle sue celle può dare errore. Per copiare davvero usa `repeat`.

```python
import torch

colonna = torch.tensor([[1], [2], [3]])
largo = colonna.expand(3, 4)
print(largo.shape)
print(largo[2].tolist())
print(colonna.expand(-1, 2).tolist())
```

```uscita
torch.Size([3, 4])
[3, 3, 3, 3]
[[1, 1], [2, 2], [3, 3]]
```

## Ripetere un tensore copiando i dati {#forma-repeat}
sintassi: t.repeat(*volte) · torch.tile(t, volte)
cosa: Ripete il tensore lungo ogni dimensione il numero di volte indicato, producendo una copia nuova.
cerca: repeat tile ripetere copiare replicare repeat_interleave
livello: medio

`repeat_interleave` ripete ogni elemento, non l’intero blocco.

```python
import torch

v = torch.tensor([1, 2])
print(v.repeat(3).tolist())
print(v.repeat(2, 2).shape)
print(v.repeat_interleave(2).tolist())
```

```uscita
[1, 2, 1, 2, 1, 2]
torch.Size([2, 4])
[1, 1, 2, 2]
```

## Unire tensori lungo una dimensione {#forma-cat}
sintassi: torch.cat(tensori, dim=0)
cosa: Concatena una lista di tensori lungo una dimensione esistente; le altre dimensioni devono coincidere.
cerca: cat concatenare unire concatenate append aggiungere righe colonne
concetto: dati.concatena
livello: base

```python
import torch

a = torch.ones(2, 3)
b = torch.zeros(1, 3)
print(torch.cat([a, b], dim=0).shape)
print(torch.cat([a, a], dim=1).shape)
```

```uscita
torch.Size([3, 3])
torch.Size([2, 6])
```

## Impilare tensori in una dimensione nuova {#forma-stack}
sintassi: torch.stack(tensori, dim=0)
cosa: Mette tensori della stessa forma uno sopra l’altro creando una dimensione nuova: così si forma un lotto.
cerca: stack impilare nuova dimensione batch hstack vstack dstack lotto
concetto: dati.impila
livello: base

```python
import torch

a = torch.tensor([1, 2, 3])
b = torch.tensor([4, 5, 6])
print(torch.stack([a, b]).shape)
print(torch.stack([a, b], dim=1).tolist())
```

```uscita
torch.Size([2, 3])
[[1, 4], [2, 5], [3, 6]]
```

## Dividere un tensore in parti uguali {#forma-chunk}
sintassi: torch.chunk(t, parti, dim=0)
cosa: Divide in al massimo `parti` pezzi della stessa misura (l’ultimo può essere più piccolo).
cerca: chunk dividere parti uguali spezzare tensor_split
concetto: dati.dividi-parti
livello: medio

```python
import torch

t = torch.arange(10)
pezzi = torch.chunk(t, 3)
print([p.tolist() for p in pezzi])
```

```uscita
[[0, 1, 2, 3], [4, 5, 6, 7], [8, 9]]
```

## Dividere un tensore con misure scelte {#forma-split}
sintassi: torch.split(t, misura_o_lista, dim=0)
cosa: Con un numero dà pezzi di quella misura; con una lista dà pezzi di misure diverse che sommano alla lunghezza.
cerca: split dividere spezzare misure pezzi lotti sezioni
concetto: dati.dividi-misure
livello: medio

```python
import torch

t = torch.arange(10)
print([p.tolist() for p in torch.split(t, 4)])
a, b = torch.split(t, [3, 7])
print(a.shape, b.shape)
```

```uscita
[[0, 1, 2, 3], [4, 5, 6, 7], [8, 9]]
torch.Size([3]) torch.Size([7])
```

## Separare un tensore in tutte le sue righe {#forma-unbind}
sintassi: torch.unbind(t, dim=0)
cosa: Restituisce una tupla con tutti i sotto-tensori lungo la dimensione, senza quella dimensione.
cerca: unbind separare righe tupla scomporre unpack dimensione
livello: medio

```python
import torch

m = torch.arange(6).reshape(2, 3)
righe = torch.unbind(m)
colonne = torch.unbind(m, dim=1)
print(len(righe), righe[1].tolist(), len(colonne))
```

```uscita
2 [3, 4, 5] 3
```

## Invertire e far scorrere gli elementi {#forma-flip-roll}
sintassi: torch.flip(t, dims) · torch.roll(t, shifts, dims)
cosa: `flip` inverte l’ordine lungo le dimensioni indicate; `roll` fa scorrere gli elementi in modo circolare.
cerca: flip roll invertire scorrere rotazione circolare reverse shift
livello: medio

```python
import torch

v = torch.tensor([1, 2, 3, 4])
print(torch.flip(v, dims=[0]).tolist())
print(torch.roll(v, shifts=1).tolist())
```

```uscita
[4, 3, 2, 1]
[4, 1, 2, 3]
```

## Ruotare una matrice di 90 gradi {#forma-rot90}
sintassi: torch.rot90(t, k=1, dims=(0, 1))
cosa: Ruota la matrice in senso antiorario di `k` volte 90 gradi.
cerca: rot90 ruotare rotazione matrice 90 gradi immagine antiorario
livello: avanzato

```python
import torch

m = torch.tensor([[1, 2], [3, 4]])
print(torch.rot90(m).tolist())
print(torch.rot90(m, k=2).tolist())
```

```uscita
[[2, 4], [1, 3]]
[[4, 3], [2, 1]]
```
