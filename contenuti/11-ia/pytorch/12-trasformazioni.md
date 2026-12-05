---
argomento: trasformazioni
titolo: Trasformazioni e normalizzazione
intro: torchvision.transforms.v2 su tensori, più la standardizzazione dei dati fatta a mano.
---

## Convertire un’immagine in numeri decimali {#trasf-dtype}
sintassi: v2.ToDtype(torch.float32, scale=True)
cosa: Converte un’immagine da `uint8` (0–255) a `float32` e, con `scale=True`, la riporta nell’intervallo 0–1.
cerca: ToDtype ToTensor uint8 float scale 0 255 immagine tensore convertire torchvision v2
concetto: ia.immagine-in-tensore
livello: base

`ToTensor` è il vecchio nome: nelle versioni recenti si usa `ToImage()` seguito da `ToDtype`.

```python
import torch
from torchvision.transforms import v2

img = torch.full((3, 2, 2), 255, dtype=torch.uint8)
piccolo = v2.ToDtype(torch.float32, scale=True)(img)
print(piccolo.dtype, piccolo.max().item(), piccolo.shape)
```

```uscita
torch.float32 1.0 torch.Size([3, 2, 2])
```

## Normalizzare con media e deviazione standard {#trasf-normalize}
sintassi: v2.Normalize(mean=[…], std=[…])
cosa: Per ogni canale calcola `(valore - media) / deviazione`: porta i valori 0–1 a un intervallo attorno allo zero, come si aspetta la rete.
cerca: Normalize media deviazione standard canali normalizzare immagini imagenet mean std 0.5
concetto: ia.normalizza
livello: base

L’immagine deve essere già `float`; media e deviazione hanno un valore per canale.

```python
import torch
from torchvision.transforms import v2

img = torch.ones(3, 4, 4)
norma = v2.Normalize(mean=[0.5, 0.5, 0.5], std=[0.25, 0.25, 0.25])
out = norma(img)
print(out[0, 0, 0].item(), out.shape)
print((out * 0.25 + 0.5).allclose(img))
```

```uscita
2.0 torch.Size([3, 4, 4])
True
```

## Ridimensionare e ritagliare un’immagine {#trasf-resize-crop}
sintassi: v2.Resize((altezza, larghezza)) · v2.CenterCrop(lato) · v2.RandomCrop(lato)
cosa: `Resize` cambia le dimensioni, `CenterCrop` ritaglia al centro, `RandomCrop` in un punto casuale: l’ultimo serve per aumentare i dati.
cerca: Resize CenterCrop RandomCrop ritagliare ridimensionare immagine crop scala antialias
livello: base

Passa `antialias=True` a `Resize` per evitare avvisi e risultati più morbidi.

```python
import torch
from torchvision.transforms import v2

img = torch.randint(0, 256, (3, 32, 48), dtype=torch.uint8)
print(v2.Resize((16, 16), antialias=True)(img).shape)
print(v2.CenterCrop(20)(img).shape)
print(v2.RandomCrop(10)(img).shape)
```

```uscita
torch.Size([3, 16, 16])
torch.Size([3, 20, 20])
torch.Size([3, 10, 10])
```

## Aumentare i dati con trasformazioni casuali {#trasf-aumenta}
sintassi: v2.Compose([v2.RandomHorizontalFlip(p=0.5), v2.RandomRotation(15), …])
cosa: `Compose` applica le trasformazioni in ordine; quelle casuali producono una variante diversa a ogni chiamata, solo in addestramento.
cerca: data augmentation aumentare dati Compose flip rotation ColorJitter RandomHorizontalFlip casuale variante
livello: medio

Con `p=1.0` la trasformazione scatta sempre: comodo per verificarla.

```python
import torch
from torchvision.transforms import v2

img = torch.arange(12, dtype=torch.float32).reshape(1, 3, 4)
aumenta = v2.Compose([v2.RandomHorizontalFlip(p=1.0), v2.RandomVerticalFlip(p=0.0)])
out = aumenta(img)
print(out[0, 0].tolist(), torch.equal(out, img.flip(-1)))
```

```uscita
[3.0, 2.0, 1.0, 0.0] True
```

## Applicare le trasformazioni in un Dataset {#trasf-nel-dataset}
sintassi: def __getitem__(self, i): … return self.trasforma(img), etichetta
cosa: Il dataset riceve la trasformazione nel costruttore e la applica a ogni esempio in `__getitem__`: così quelle casuali cambiano a ogni epoca.
cerca: transform dataset trasformazione __getitem__ torchvision datasets transform parametro immagini lazy
livello: medio

Per usarlo con un `DataLoader` aggiungi anche `__len__`; i dataset di torchvision (`MNIST`, `ImageFolder`) accettano lo stesso argomento `transform=`.

```python
import torch
from torch.utils.data import Dataset
from torchvision.transforms import v2


class Immagini(Dataset):
    def __init__(self, trasforma):
        self.dati, self.trasforma = torch.randint(0, 256, (3, 3, 4, 4)).byte(), trasforma

    def __getitem__(self, i):
        return self.trasforma(self.dati[i]), i


x, y = Immagini(v2.ToDtype(torch.float32, scale=True))[2]
print(x.dtype, x.shape, y)
```

```uscita
torch.float32 torch.Size([3, 4, 4]) 2
```

## Standardizzare i dati tabellari {#trasf-standardizza}
sintassi: (x - x.mean(dim=0)) / x.std(dim=0)
cosa: Porta ogni colonna a media 0 e deviazione 1: media e deviazione si calcolano sui dati di addestramento e si riusano su validazione e test.
cerca: standardizzare normalizzare feature scaling z-score StandardScaler media std colonne tabulare min-max
concetto: dati.normalizza
livello: base

```python
import torch

x = torch.tensor([[1.0, 100.0], [2.0, 200.0], [3.0, 300.0]])
media, dev = x.mean(dim=0), x.std(dim=0)
z = (x - media) / dev
print(z[:, 0].tolist(), z.mean(dim=0).abs().max().item() < 1e-6)
nuovo = (torch.tensor([[2.0, 250.0]]) - media) / dev
print(nuovo.tolist())
```

```uscita
[-1.0, 0.0, 1.0] True
[[0.0, 0.5]]
```
