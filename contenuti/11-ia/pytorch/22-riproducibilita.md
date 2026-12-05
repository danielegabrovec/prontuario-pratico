---
argomento: riproducibilita
titolo: Riproducibilità
intro: Semi di ogni libreria, stato del generatore, lavoratori del DataLoader e registro delle versioni.
---

## Fissare i semi di tutte le librerie {#ripr-semi-tutti}
sintassi: random.seed(s); np.random.seed(s); torch.manual_seed(s)
cosa: Python, NumPy e PyTorch hanno generatori casuali separati: per ripetere un esperimento si fissano tutti e tre con lo stesso numero, in una piccola funzione chiamata all’inizio.
cerca: seed random numpy torch manual_seed riproducibile esperimento tutti semi funzione fissa semi
livello: base
vedi: pytorch.avvio-seme, pytorch.ripr-seme-prima-modello

Su GPU servono anche i flag di determinismo (vedi le voci seguenti).

```python
import random
import numpy as np
import torch


def fissa_semi(seme):
    random.seed(seme)
    np.random.seed(seme)
    torch.manual_seed(seme)


fissa_semi(7)
a = (random.random(), np.random.rand(), torch.rand(1).item())
fissa_semi(7)
print(a == (random.random(), np.random.rand(), torch.rand(1).item()))
```

```uscita
True
```

## Fissare il seme prima di creare il modello {#ripr-seme-prima-modello}
sintassi: torch.manual_seed(seme); modello = nn.Linear(…)
cosa: I pesi iniziali sono casuali: sono uguali tra due esecuzioni solo se il seme viene fissato prima di creare gli strati, non dopo.
cerca: seed inizializzazione pesi iniziali modello uguale ordine manual_seed prima dopo creazione
livello: base

Cambiare l’ordine delle istruzioni che usano numeri casuali cambia i risultati anche con lo stesso seme.

```python
import torch
from torch import nn

torch.manual_seed(0)
a = nn.Linear(3, 2)
torch.manual_seed(0)
b = nn.Linear(3, 2)
c = nn.Linear(3, 2)
print(torch.equal(a.weight, b.weight), torch.equal(b.weight, c.weight))
```

```uscita
True False
```

## Salvare e ripristinare lo stato del generatore {#ripr-stato-rng}
sintassi: stato = torch.get_rng_state(); torch.set_rng_state(stato)
cosa: Lo stato del generatore è un tensore di byte: se lo salvi (per esempio nel checkpoint) puoi riprendere la stessa sequenza casuale dal punto esatto in cui eri.
cerca: get_rng_state set_rng_state stato generatore casuale riprendere sequenza checkpoint rng
livello: medio

Per riprendere un addestramento in modo identico salva anche lo stato di NumPy e di `random`.

```python
import torch

torch.manual_seed(0)
stato = torch.get_rng_state()
a = torch.rand(2)
torch.set_rng_state(stato)
b = torch.rand(2)
print(torch.equal(a, b), stato.dtype)
```

```uscita
True torch.uint8
```

## Cambiare seme senza toccare quello globale {#ripr-fork-rng}
sintassi: with torch.random.fork_rng(): torch.manual_seed(s); …
cosa: `fork_rng` salva lo stato del generatore all’ingresso e lo ripristina all’uscita: dentro puoi usare un altro seme senza disturbare la sequenza del programma.
cerca: fork_rng seme temporaneo isolare generatore ripristina stato casuale blocco with
livello: avanzato

```python
import torch

torch.manual_seed(0)
with torch.random.fork_rng():
    torch.manual_seed(123)
    interno = torch.rand(1)
dopo = torch.rand(1)
torch.manual_seed(0)
print(torch.equal(dopo, torch.rand(1)))
```

```uscita
True
```

## Ottenere due addestramenti identici {#ripr-due-addestramenti}
sintassi: stesso seme, stessi dati, stesso ordine delle operazioni
cosa: Con lo stesso seme, gli stessi dati e la stessa configurazione, su CPU due addestramenti danno pesi uguali bit per bit; con un seme diverso i pesi cambiano.
cerca: riproducibilità addestramento identico bit per bit pesi uguali stesso seme risultati ripetibili
livello: medio

Se cambi numero di thread i risultati possono differire nelle ultime cifre decimali.

```python
import torch
from torch import nn

def addestra(seme):
    torch.manual_seed(seme)
    x = torch.randn(32, 3)
    m = nn.Linear(3, 1)
    ott = torch.optim.SGD(m.parameters(), lr=0.1)
    for _ in range(20):
        ott.zero_grad()
        nn.functional.mse_loss(m(x), x.sum(1, keepdim=True)).backward()
        ott.step()
    return m.weight.detach()

print(torch.equal(addestra(0), addestra(0)), torch.equal(addestra(0), addestra(1)))
```

```uscita
True False
```

## Rendere ripetibili i lavoratori del DataLoader {#ripr-worker}
sintassi: DataLoader(dati, num_workers=2, generator=g, worker_init_fn=funzione)
cosa: Ogni lavoratore riceve come seme un numero base più il proprio numero; il numero base viene dal `generator` del `DataLoader`. Con un generatore fissato anche il caricamento parallelo è ripetibile.
cerca: worker_init_fn num_workers seed lavoratori DataLoader generator ripetibile parallelo casuale augmentation initial_seed
livello: avanzato
vedi: pytorch.dati-shuffle-seme, pytorch.prest-num-workers

`random`, `torch` e (se installato) `numpy` sono già inizializzati in ogni lavoratore con quel seme; `worker_init_fn` serve per altre librerie.

```python
import torch
from torch.utils.data import DataLoader


def seme_del_lavoratore(lotto):
    return torch.tensor([torch.initial_seed()])


if __name__ == '__main__':
    g = torch.Generator().manual_seed(0)
    base = torch.empty((), dtype=torch.int64).random_(generator=torch.Generator().manual_seed(0))
    caricatore = DataLoader(range(4), batch_size=2, collate_fn=seme_del_lavoratore, num_workers=1, generator=g)
    print(next(iter(caricatore)).item() == base.item())
```

```uscita
True
```

## Disattivare le scelte non deterministiche di cuDNN {#ripr-cudnn}
sintassi: torch.backends.cudnn.deterministic = True; torch.backends.cudnn.benchmark = False
cosa: Su GPU `cudnn` può scegliere algoritmi diversi a ogni esecuzione; i due flag lo costringono a usare sempre lo stesso algoritmo deterministico, a costo di un po’ di velocità.
cerca: cudnn deterministic benchmark flag backends gpu convoluzioni scelta algoritmo riproducibilità
livello: avanzato

Sulla CPU i flag esistono ma non hanno effetto.

```python
import torch

torch.backends.cudnn.deterministic = True
torch.backends.cudnn.benchmark = False
print(torch.backends.cudnn.deterministic, torch.backends.cudnn.benchmark)
```

```uscita
True False
```

## Avvisare invece di fermarsi con warn_only {#ripr-warn-only}
sintassi: torch.use_deterministic_algorithms(True, warn_only=True)
cosa: Con `warn_only=True` le operazioni senza versione deterministica non danno errore ma un avviso: così scopri dove nasce la non ripetibilità senza fermare il programma.
cerca: use_deterministic_algorithms warn_only CUBLAS_WORKSPACE_CONFIG deterministico avviso errore operazione gpu
livello: avanzato

Su GPU con cuBLAS serve anche la variabile d’ambiente `CUBLAS_WORKSPACE_CONFIG=:4096:8`.

```python
import torch

torch.use_deterministic_algorithms(True, warn_only=True)
print(torch.are_deterministic_algorithms_enabled())
print(torch.is_deterministic_algorithms_warn_only_enabled())
torch.use_deterministic_algorithms(False)
```

```uscita
True
True
```

## Registrare le versioni usate {#ripr-versioni}
sintassi: torch.__version__ · platform.platform() · sys.version
cosa: Per ripetere un risultato dopo mesi serve sapere con che cosa è stato ottenuto: salva versioni di Python, PyTorch e CUDA insieme al seme e agli iperparametri.
cerca: versione torch version cuda platform ambiente log esperimento iperparametri registrare
livello: medio

Con una build per CPU `torch.version.cuda` vale `None`.

```python
import platform
import sys
import torch

info = {
    'python': sys.version.split()[0],
    'torch': torch.__version__,
    'sistema': platform.system(),
    'cuda': torch.version.cuda,
}
print(sorted(info))
```

```uscita
['cuda', 'python', 'sistema', 'torch']
```

