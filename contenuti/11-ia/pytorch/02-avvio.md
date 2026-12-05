---
argomento: avvio
titolo: Avvio, versione, dispositivo e seme
intro: Importare PyTorch, scegliere il dispositivo, fissare il seme e regolare thread e stampa.
---

## Importare PyTorch {#avvio-import}
sintassi: import torch
cosa: Il pacchetto si chiama `torch`; le reti stanno in `torch.nn` e i dati in `torch.utils.data`.
cerca: import pytorch torch nn dataloader ModuleNotFoundError installare pip
concetto: dati.importa
livello: base

Il primo `import torch` è lento: carica molte librerie.

```python
import torch
from torch import nn
from torch.utils.data import DataLoader

print(type(torch.zeros(1)).__name__, nn.Linear.__name__, DataLoader.__name__)
```

```uscita
Tensor Linear DataLoader
```

## Vedere la versione di PyTorch {#avvio-versione}
sintassi: torch.__version__
cosa: Restituisce il numero di versione, con il suffisso della build (`+cpu` se è la versione per sola CPU).
cerca: version versione installata build cpu cuda torchvision
livello: base
uscita: varia

```python
import torch
import torchvision

print(torch.__version__)
print(torchvision.__version__)
```

## Scegliere il dispositivo {#avvio-dispositivo}
sintassi: device = 'cuda' if torch.cuda.is_available() else 'cpu'
cosa: Usa la scheda grafica se c’è e la CPU altrimenti: un solo modo di scrivere, che funziona su ogni computer.
cerca: device gpu cpu cuda nvidia is_available scheda grafica torch.device mps
concetto: dati.dispositivo
livello: base
uscita: varia
vedi: pytorch.prest-gpu-info, pytorch.ricetta-dispositivo

Poi sposta modello e dati con `.to(device)`. Gli esempi del libro girano su CPU, quindi qui `device` vale `'cpu'`.

```python
import torch

device = 'cuda' if torch.cuda.is_available() else 'cpu'
x = torch.ones(2, 3, device=device)
print(device, x.device.type)
```

## Spostare un tensore su un dispositivo {#avvio-to-device}
sintassi: tensore.to(dispositivo)
cosa: Restituisce il tensore sul dispositivo indicato; se è già lì restituisce lo stesso oggetto senza copiarlo.
cerca: to device cpu cuda spostare copia gpu RuntimeError same device
livello: base

Se mescoli tensori su dispositivi diversi ottieni «Expected all tensors to be on the same device».

```python
import torch

device = 'cuda' if torch.cuda.is_available() else 'cpu'
x = torch.arange(4.0)
y = x.to(device)
print(y.device.type == device)
print(x.to('cpu') is x)
```

```uscita
True
True
```

## Fissare il seme dei numeri casuali {#avvio-seme}
sintassi: torch.manual_seed(seme)
cosa: Rende ripetibili i numeri casuali: con lo stesso seme ottieni sempre la stessa sequenza.
cerca: seed random riproducibile riproducibilità casuale manual_seed rand randn
concetto: dati.seme
livello: base
vedi: pytorch.ripr-semi-tutti, pytorch.avvio-generatore

Chiamalo all’inizio del programma e ogni volta che vuoi ripartire dalla stessa sequenza.

```python
import torch

torch.manual_seed(0)
a = torch.rand(3)
torch.manual_seed(0)
b = torch.rand(3)
print(torch.equal(a, b))
print([round(v, 4) for v in a.tolist()])
```

```uscita
True
[0.4963, 0.7682, 0.0885]
```

## Usare un generatore casuale proprio {#avvio-generatore}
sintassi: torch.Generator().manual_seed(seme)
cosa: Un generatore separato dà numeri ripetibili senza toccare il seme globale: utile per dividere i dati sempre allo stesso modo.
cerca: Generator generator seme locale indipendente random_split shuffle
concetto: dati.casuale-generatore
livello: medio
vedi: pytorch.dati-shuffle-seme, pytorch.dati-random-split

Molte funzioni accettano `generator=`: `rand`, `randn`, `randperm`, `random_split`, `DataLoader`.

```python
import torch

g = torch.Generator().manual_seed(42)
print(torch.randperm(5, generator=g).tolist())
g.manual_seed(42)
print(torch.randperm(5, generator=g).tolist())
```

```uscita
[2, 4, 3, 0, 1]
[2, 4, 3, 0, 1]
```

## Leggere e cambiare il numero di thread {#avvio-thread}
sintassi: torch.set_num_threads(n)
cosa: Su CPU PyTorch divide i calcoli grandi tra più thread; `get_num_threads` dice quanti ne usa.
cerca: thread cpu parallelo num_threads get_num_threads prestazioni core OMP
livello: medio
uscita: varia

Con pochi dati più thread non aiutano: possono perfino rallentare.

```python
import torch

predefinito = torch.get_num_threads()
torch.set_num_threads(2)
print(torch.get_num_threads())
torch.set_num_threads(predefinito)
print(predefinito >= 1)
```

## Vedere il tipo numerico predefinito {#avvio-tipo-predefinito}
sintassi: torch.get_default_dtype()
cosa: I numeri con la virgola diventano `float32` salvo diversa indicazione; i numeri interi diventano `int64`.
cerca: default dtype float32 float64 precisione get_default_dtype tipo predefinito
livello: medio

```python
import torch

print(torch.get_default_dtype())
print(torch.tensor([1.5]).dtype, torch.tensor([1]).dtype)
```

```uscita
torch.float32
torch.float32 torch.int64
```

## Cambiare il tipo numerico predefinito {#avvio-set-dtype}
sintassi: torch.set_default_dtype(torch.float64)
cosa: Cambia il tipo dei nuovi tensori decimali, utile per calcoli più precisi; i modelli diventano più lenti e pesanti.
cerca: set_default_dtype float64 double precisione doppia
livello: avanzato

Rimetti `torch.float32` quando hai finito: l’impostazione vale per tutto il programma.

```python
import torch

torch.set_default_dtype(torch.float64)
print(torch.tensor([0.1]).dtype, torch.rand(2).dtype)
torch.set_default_dtype(torch.float32)
print(torch.tensor([0.1]).dtype)
```

```uscita
torch.float64 torch.float64
torch.float32
```

## Cambiare come si stampano i tensori {#avvio-printoptions}
sintassi: torch.set_printoptions(precision=4, sci_mode=False)
cosa: Regola le cifre decimali, la notazione scientifica e il numero di elementi mostrati da `print`.
cerca: printoptions precision stampa decimali sci_mode threshold linewidth formato
livello: medio

Cambia solo come appare il tensore, non i suoi valori.

```python
import torch

x = torch.tensor([1 / 3, 2 / 3])
print(x)
torch.set_printoptions(precision=2)
print(x)
torch.set_printoptions(profile='default')
print(x)
```

```uscita
tensor([0.3333, 0.6667])
tensor([0.33, 0.67])
tensor([0.3333, 0.6667])
```

## Capire se un oggetto è un tensore {#avvio-is-tensor}
sintassi: torch.is_tensor(oggetto)
cosa: Dice se l’oggetto è un `torch.Tensor`; `isinstance(oggetto, torch.Tensor)` fa lo stesso.
cerca: is_tensor isinstance tipo controllo Tensor lista numpy
livello: base

```python
import torch

print(torch.is_tensor(torch.zeros(2)), torch.is_tensor([0, 0]))
print(isinstance(torch.zeros(2), torch.Tensor))
```

```uscita
True False
True
```

## Rendere i calcoli deterministici {#avvio-deterministico}
sintassi: torch.use_deterministic_algorithms(True)
cosa: Obbliga PyTorch a usare solo algoritmi con risultato identico a ogni esecuzione, o a dare errore se non ne esistono.
cerca: deterministic deterministico riproducibile determinismo benchmark errore operazione
livello: avanzato
vedi: pytorch.ripr-warn-only

Serve soprattutto su GPU; su CPU i risultati con lo stesso seme di solito sono già ripetibili.

```python
import torch

torch.use_deterministic_algorithms(True)
print(torch.are_deterministic_algorithms_enabled())
torch.use_deterministic_algorithms(False)
print(torch.are_deterministic_algorithms_enabled())
```

```uscita
True
False
```
