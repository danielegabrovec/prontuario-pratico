---
argomento: dati
titolo: Dataset e DataLoader
intro: Preparare i dati per l’addestramento: Dataset, TensorDataset, DataLoader, divisione e collate.
---

## Raccogliere tensori in un TensorDataset {#dati-tensor-dataset}
sintassi: TensorDataset(ingressi, obiettivi)
cosa: Abbina più tensori con la stessa prima dimensione: `dataset[i]` restituisce la tupla della riga `i` di ciascuno.
cerca: TensorDataset dataset tensori coppie x y abbinare len getitem
concetto: ia.dataset
livello: base

```python
import torch
from torch.utils.data import TensorDataset

x = torch.arange(10.0).reshape(5, 2)
y = torch.tensor([0, 1, 0, 1, 1])
dati = TensorDataset(x, y)
print(len(dati))
print(dati[2])
```

```uscita
5
(tensor([4., 5.]), tensor(0))
```

## Scrivere un Dataset proprio {#dati-dataset-proprio}
sintassi: class Mio(Dataset): __len__(self) · __getitem__(self, i)
cosa: Serve una classe con `__len__` (quanti esempi) e `__getitem__` (l’esempio `i`, di solito una tupla ingresso e obiettivo).
cerca: Dataset classe custom getitem len esempio personalizzato torch.utils.data lettura da file
livello: base

È il posto dove leggere un file, applicare trasformazioni o creare i dati sul momento.

```python
import torch
from torch.utils.data import Dataset


class Quadrati(Dataset):
    def __len__(self):
        return 6

    def __getitem__(self, i):
        return torch.tensor([float(i)]), torch.tensor([float(i * i)])


dati = Quadrati()
print(len(dati), dati[3])
```

```uscita
6 (tensor([3.]), tensor([9.]))
```

## Leggere i dati a lotti con DataLoader {#dati-dataloader}
sintassi: DataLoader(dataset, batch_size=32, shuffle=False)
cosa: Un iteratore che restituisce lotti di esempi impilati in tensori; con `shuffle=True` rimescola a ogni epoca.
cerca: DataLoader batch_size shuffle lotti iteratore mini-batch caricatore epoca num_workers
concetto: ia.carica-lotti
livello: base
vedi: pytorch.prest-num-workers, pytorch.prest-pin-memory

L’ultimo lotto può essere più piccolo; `drop_last=True` lo scarta.

```python
import torch
from torch.utils.data import DataLoader, TensorDataset

dati = TensorDataset(torch.arange(10.0).unsqueeze(1), torch.arange(10))
caricatore = DataLoader(dati, batch_size=4)
for x, y in caricatore:
    print(x.shape, y.tolist())
print(len(caricatore), len(DataLoader(dati, batch_size=4, drop_last=True)))
```

```uscita
torch.Size([4, 1]) [0, 1, 2, 3]
torch.Size([4, 1]) [4, 5, 6, 7]
torch.Size([2, 1]) [8, 9]
3 2
```

## Mescolare i dati in modo ripetibile {#dati-shuffle-seme}
sintassi: DataLoader(dataset, shuffle=True, generator=g)
cosa: Passando un `torch.Generator` con il seme l’ordine del rimescolamento è lo stesso a ogni esecuzione.
cerca: shuffle seme generator riproducibile ordine casuale DataLoader seed worker
livello: medio
vedi: pytorch.avvio-generatore, pytorch.ripr-worker

```python
import torch
from torch.utils.data import DataLoader


def ordine(seme):
    g = torch.Generator().manual_seed(seme)
    lotti = DataLoader(range(6), batch_size=3, shuffle=True, generator=g)
    return torch.cat(list(lotti)).tolist()


print(ordine(0) == ordine(0), sorted(ordine(1)))
```

```uscita
True [0, 1, 2, 3, 4, 5]
```

## Dividere i dati in addestramento e validazione {#dati-random-split}
sintassi: random_split(dataset, [n1, n2], generator=g)
cosa: Divide il dataset in sottoinsiemi casuali con le misure date, oppure con frazioni che sommano a 1.
cerca: random_split divisione train validation test training set suddividere percentuale 80 20 Subset
concetto: ia.dividi-dati
livello: base

```python
import torch
from torch.utils.data import TensorDataset, random_split

dati = TensorDataset(torch.arange(10.0), torch.arange(10))
g = torch.Generator().manual_seed(0)
train, val = random_split(dati, [0.8, 0.2], generator=g)
print(len(train), len(val))
print(sorted(train.indices + val.indices))
```

```uscita
8 2
[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
```

## Prendere un pezzo di un dataset o unirne due {#dati-subset-concat}
sintassi: Subset(dataset, indici) · ConcatDataset([d1, d2])
cosa: `Subset` guarda solo gli indici scelti, senza copiare; `ConcatDataset` mette due dataset uno dopo l’altro.
cerca: Subset ConcatDataset sottoinsieme unire dataset indici selezionare filtro classi
livello: medio

```python
import torch
from torch.utils.data import ConcatDataset, Subset, TensorDataset

a = TensorDataset(torch.arange(5))
b = TensorDataset(torch.arange(100, 103))
primi = Subset(a, [0, 1])
tutti = ConcatDataset([a, b])
print(len(primi), len(tutti), tutti[6][0].item())
```

```uscita
2 8 101
```

## Costruire i lotti a mano con collate_fn {#dati-collate}
sintassi: DataLoader(dataset, batch_size=n, collate_fn=funzione)
cosa: Di solito i lotti si impilano da soli; con esempi di lunghezza diversa serve una `collate_fn` che li porti alla stessa lunghezza con `pad_sequence`.
cerca: collate_fn pad_sequence padding lunghezza variabile sequenze testo lotto personalizzato batch_first
livello: medio

```python
import torch
from torch.nn.utils.rnn import pad_sequence
from torch.utils.data import DataLoader

frasi = [torch.tensor([1, 2, 3]), torch.tensor([4]), torch.tensor([5, 6])]


def unisci(lotto):
    return pad_sequence(lotto, batch_first=True, padding_value=0)


for x in DataLoader(frasi, batch_size=3, collate_fn=unisci):
    print(x.tolist())
```

```uscita
[[1, 2, 3], [4, 0, 0], [5, 6, 0]]
```

## Bilanciare le classi campionando con pesi {#dati-sampler-pesato}
sintassi: WeightedRandomSampler(pesi, num_samples, replacement=True)
cosa: Pesca gli esempi con probabilità proporzionale ai pesi: dà più peso alle classi rare. Si passa a `DataLoader(sampler=…)`, senza `shuffle`.
cerca: WeightedRandomSampler sampler bilanciare classi sbilanciate oversampling imbalanced pesi campionamento
livello: avanzato

```python
import torch
from torch.utils.data import DataLoader, TensorDataset, WeightedRandomSampler

etichette = torch.tensor([0] * 90 + [1] * 10)
pesi = (1.0 / torch.bincount(etichette).float())[etichette]
sampler = WeightedRandomSampler(pesi, num_samples=100, replacement=True)
caricatore = DataLoader(TensorDataset(etichette), batch_size=100, sampler=sampler)
(lotto,) = next(iter(caricatore))
print(len(lotto), 30 < int(lotto.sum()) < 70)
```

```uscita
100 True
```

## Leggere dati in streaming con IterableDataset {#dati-iterable}
sintassi: class Flusso(IterableDataset): def __iter__(self): yield …
cosa: Per dati che arrivano in sequenza (file enormi, righe lette una alla volta) serve solo `__iter__`: il `DataLoader` li raggruppa in lotti come al solito.
cerca: IterableDataset streaming flusso file grandi generatore __iter__ yield stream dati infiniti
livello: medio
vedi: pytorch.dati-dataset-proprio, pytorch.dati-dataloader

Non ha `__len__` né `__getitem__` e non accetta `shuffle=True`. Con più `num_workers` ogni lavoratore ripete tutto il flusso, a meno che tu non lo divida con `get_worker_info()`.

```python
import torch
from torch.utils.data import DataLoader, IterableDataset


class Flusso(IterableDataset):
    def __iter__(self):
        for i in range(7):
            yield torch.tensor([float(i)])


for lotto in DataLoader(Flusso(), batch_size=3):
    print(lotto.flatten().tolist())
```

```uscita
[0.0, 1.0, 2.0]
[3.0, 4.0, 5.0]
[6.0]
```
