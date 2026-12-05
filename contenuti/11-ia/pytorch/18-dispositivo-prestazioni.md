---
argomento: dispositivo-prestazioni
titolo: Dispositivo e prestazioni
intro: Trovare la GPU, spostare modelli e dati, caricamento veloce, precisione mista, torch.compile e misura dei tempi.
---

## Riassegnare il tensore dopo .to(device) {#prest-modello-dati}
sintassi: modello.to(device) · x = x.to(device)
cosa: Sul modello `.to()` agisce sul posto; su un tensore restituisce una copia, che devi riassegnare, altrimenti `x` resta dov’era.
cerca: to device same device Expected all tensors cuda cpu spostare gpu riassegnare
livello: base
vedi: pytorch.ricetta-dispositivo, pytorch.avvio-to-device

Per controllare dove sta un modello guarda un suo parametro.

```python
import torch
from torch import nn

device = 'cuda' if torch.cuda.is_available() else 'cpu'
modello = nn.Linear(3, 1).to(device)
x = torch.ones(2, 3).to(device)
print(next(modello.parameters()).device.type == x.device.type)
```

```uscita
True
```

## Sapere se c’è una GPU e quale è {#prest-gpu-info}
sintassi: torch.accelerator.current_accelerator() · torch.cuda.is_available()
cosa: Dice se c’è un acceleratore (scheda NVIDIA con CUDA, ma anche MPS su Apple o XPU su Intel) e come si chiama; senza, il calcolo resta sulla CPU.
cerca: gpu cuda nvidia mps apple xpu is_available device_count get_device_name accelerator scheda grafica
livello: base
uscita: varia
vedi: pytorch.avvio-dispositivo, pytorch.prest-ciclo-portabile

Gli esempi del libro girano su CPU, senza un argomento dedicato a CUDA: con una scheda NVIDIA installa la build CUDA di PyTorch dal sito ufficiale e il resto del codice non cambia.

```python
import torch

acc = torch.accelerator.current_accelerator()
device = acc if acc is not None else torch.device('cpu')
print(device.type, torch.cuda.is_available(), torch.cuda.device_count())
if torch.cuda.is_available():
    print(torch.cuda.get_device_name(0))
```

## Scrivere un ciclo che gira con e senza GPU {#prest-ciclo-portabile}
sintassi: for x, y in caricatore: x, y = x.to(device), y.to(device)
cosa: Il modello si sposta una volta prima del ciclo; ogni lotto si sposta dentro al ciclo. Lo stesso codice funziona su CPU e su GPU.
cerca: ciclo portabile cpu gpu lotti to device DataLoader batch spostare
livello: base

Lo spostamento del lotto va fatto per ogni lotto: il `DataLoader` restituisce sempre tensori sulla CPU.

```python
import torch
from torch.utils.data import DataLoader, TensorDataset

device = 'cuda' if torch.cuda.is_available() else 'cpu'
dati = TensorDataset(torch.randn(8, 3), torch.randint(0, 2, (8,)))
for x, y in DataLoader(dati, batch_size=4):
    x, y = x.to(device), y.to(device)
    print(x.device.type == device, y.shape)
```

```uscita
True torch.Size([4])
True torch.Size([4])
```

## Riportare i risultati sulla CPU {#prest-torna-cpu}
sintassi: tensore.detach().cpu().numpy()
cosa: `numpy()`, `item()` su gruppi di valori, grafici e salvataggi con altre librerie vogliono la CPU: prima `detach()` (stacca dal grafo), poi `cpu()`.
cerca: cpu numpy convert cuda tensor detach item tolist ritorno gpu risultati
livello: base

Su un tensore già sulla CPU `.cpu()` non copia niente: puoi scriverlo sempre.

```python
import torch
from torch import nn

device = 'cuda' if torch.cuda.is_available() else 'cpu'
modello = nn.Linear(2, 1).to(device)
y = modello(torch.ones(3, 2, device=device))
print(y.detach().cpu().numpy().shape)
```

```uscita
(3, 1)
```

## Accelerare il trasferimento con pin_memory {#prest-pin-memory}
sintassi: DataLoader(dati, pin_memory=True); x.to(device, non_blocking=True)
cosa: Con `pin_memory=True` i lotti restano in memoria «bloccata», da cui la copia verso la GPU è più veloce e può essere asincrona (`non_blocking=True`).
cerca: pin_memory non_blocking DataLoader trasferimento GPU memoria bloccata velocità copia asincrona
livello: medio

Utile solo con una GPU: su CPU genera un avviso, quindi attivalo solo se `device == 'cuda'`.

```python
import torch
from torch.utils.data import DataLoader, TensorDataset

device = 'cuda' if torch.cuda.is_available() else 'cpu'
dati = TensorDataset(torch.randn(8, 3))
caricatore = DataLoader(dati, batch_size=4, pin_memory=(device == 'cuda'))
for (x,) in caricatore:
    x = x.to(device, non_blocking=True)
    print(x.shape)
```

```uscita
torch.Size([4, 3])
torch.Size([4, 3])
```

## Caricare i dati con più processi {#prest-num-workers}
sintassi: DataLoader(dati, num_workers=4, persistent_workers=True)
cosa: Ogni lavoratore prepara lotti in un processo separato mentre il modello calcola: serve quando il caricamento o le trasformazioni sono lenti.
cerca: num_workers persistent_workers prefetch_factor multiprocessing DataLoader lento caricamento parallelo main guard Windows
livello: base

Su Windows e macOS il codice che crea il `DataLoader` deve stare sotto `if __name__ == '__main__':`, altrimenti i processi figli rilanciano il programma.

```python
import torch
from torch.utils.data import DataLoader, TensorDataset

if __name__ == '__main__':
    dati = TensorDataset(torch.arange(8.0).unsqueeze(1), torch.arange(8))
    caricatore = DataLoader(dati, batch_size=4, num_workers=2)
    print([x.shape[0] for x, y in caricatore])
```

```uscita
[4, 4]
```

## Calcolare in bfloat16 con autocast {#prest-autocast-cpu}
sintassi: with torch.autocast(device_type='cpu', dtype=torch.bfloat16): …
cosa: Dentro `autocast` le operazioni adatte (come `Linear`) lavorano in precisione ridotta; i pesi restano in `float32`. Su CPU il tipo di riferimento è `bfloat16`.
cerca: autocast bfloat16 bf16 precisione mista mixed precision cpu dtype velocità memoria float16
concetto: ia.precisione-mista
livello: medio
vedi: pytorch.prest-precisione-mista, pytorch.prest-memoria-dtype

Il guadagno di velocità dipende dalla CPU: serve il supporto hardware a `bfloat16`.

```python
import torch
from torch import nn

modello = nn.Linear(4, 3)
x = torch.randn(2, 4)
with torch.autocast(device_type='cpu', dtype=torch.bfloat16):
    y = modello(x)
print(y.dtype, modello.weight.dtype)
```

```uscita
torch.bfloat16 torch.float32
```

## Addestrare in precisione mista su GPU {#prest-precisione-mista}
sintassi: scaler = torch.amp.GradScaler('cuda'); scaler.scale(perdita).backward(); scaler.step(ott); scaler.update()
cosa: Su GPU si usa `float16` con `autocast` e un `GradScaler`, che moltiplica la perdita per evitare che i gradienti piccoli diventino zero. Con `enabled=False` diventa neutro.
cerca: GradScaler autocast float16 amp mixed precision cuda scale unscale gpu addestramento mista
livello: medio

Con `bfloat16` il `GradScaler` non serve. Qui il codice è scritto per girare anche su CPU, dove non cambia nulla.

```python
import torch
device = 'cuda' if torch.cuda.is_available() else 'cpu'
usa = device == 'cuda'
modello = torch.nn.Linear(4, 1).to(device)
ott = torch.optim.SGD(modello.parameters(), lr=0.1)
scaler = torch.amp.GradScaler('cuda', enabled=usa)
x = torch.randn(16, 4, device=device)
for _ in range(3):
    ott.zero_grad()
    with torch.autocast(device, dtype=torch.float16, enabled=usa):
        perdita = torch.nn.functional.mse_loss(modello(x), x.sum(1, keepdim=True))
    scaler.scale(perdita).backward()
    scaler.step(ott)
    scaler.update()
print(scaler.is_enabled(), perdita.dtype)
```

```uscita
False torch.float32
```

## Compilare un modello con torch.compile {#prest-compile}
sintassi: modello_veloce = torch.compile(modello)
cosa: Traduce le funzioni PyTorch in codice ottimizzato alla prima chiamata (lenta) e le rende più veloci dalle successive. Il risultato si usa come il modello originale.
cerca: torch.compile inductor compilare modello velocità jit dynamo mode max-autotune fullgraph
prova: doc
livello: avanzato

Il backend predefinito `inductor` genera codice C++: serve un compilatore (su Windows Visual Studio con `cl`), altrimenti dà `InvalidCxxCompiler`.

```python
import torch
from torch import nn

modello = nn.Sequential(nn.Linear(8, 16), nn.ReLU(), nn.Linear(16, 1))
compilato = torch.compile(modello)
print(compilato(torch.randn(4, 8)).shape)
```

## Provare torch.compile senza un compilatore {#prest-compile-eager}
sintassi: torch.compile(funzione, backend='aot_eager')
cosa: Il backend `aot_eager` cattura il grafo come fa `compile` ma non genera codice nativo: verifica che il modello sia compilabile senza bisogno di un compilatore C++.
cerca: torch.compile backend eager aot_eager senza compilatore debug dynamo graph break InvalidCxxCompiler
livello: avanzato

Non accelera niente: serve per scoprire i «graph break» o per provare il codice su macchine senza compilatore.

```python
import torch

f = torch.compile(lambda x: torch.sin(x) + torch.cos(x), backend='aot_eager')
x = torch.zeros(3)
print(f(x).tolist())
print(torch.equal(f(x), torch.sin(x) + torch.cos(x)))
```

```uscita
[1.0, 1.0, 1.0]
True
```

## Misurare il tempo di un calcolo {#prest-tempo}
sintassi: inizio = time.perf_counter(); …; time.perf_counter() - inizio
cosa: Fai una prima esecuzione di riscaldamento, poi misura più ripetizioni e dividi. Su GPU chiama `torch.cuda.synchronize()` prima di leggere il tempo, perché i calcoli sono asincroni.
cerca: tempo misurare perf_counter benchmark warmup cuda synchronize cronometro prestazioni durata
livello: medio

La prima esecuzione include inizializzazioni e falsa la misura.

```python
import time
import torch

x = torch.randn(512, 512)
x @ x
inizio = time.perf_counter()
for _ in range(20):
    x @ x
secondi = (time.perf_counter() - inizio) / 20
print(secondi > 0)
```

```uscita
True
```

## Confrontare codice con torch.utils.benchmark {#prest-benchmark-timer}
sintassi: Timer(stmt='x @ x', globals={'x': x}).timeit(numero)
cosa: `Timer` ripete l’istruzione e restituisce una misura con media e mediana; gestisce riscaldamento e (su GPU) la sincronizzazione.
cerca: torch.utils.benchmark Timer timeit blocked_autorange confronto prestazioni misura mean median
livello: avanzato

```python
import torch
from torch.utils.benchmark import Timer

x = torch.randn(256, 256)
misura = Timer(stmt='x @ x', globals={'x': x}).timeit(20)
print(misura.mean > 0, misura.number_per_run)
```

```uscita
True 20
```

## Trovare i colli di bottiglia con il profiler {#prest-profiler}
sintassi: with torch.profiler.profile(activities=[ProfilerActivity.CPU]) as prof: …
cosa: Registra quanto tempo richiede ogni operazione; `key_averages().table()` produce una tabella ordinabile per tempo totale.
cerca: profiler profile ProfilerActivity key_averages table record_function colli di bottiglia operazioni lente
livello: avanzato

Aggiungi `ProfilerActivity.CUDA` se hai una GPU.

```python
import torch
from torch.profiler import ProfilerActivity, profile, record_function

x = torch.randn(256, 256)
with profile(activities=[ProfilerActivity.CPU]) as prof:
    with record_function('prodotto'):
        x @ x
nomi = [e.key for e in prof.key_averages()]
tabella = prof.key_averages().table(sort_by='cpu_time_total', row_limit=3)
print('prodotto' in nomi, 'Name' in tabella)
```

```uscita
True True
```

## Confrontare la memoria dei tipi numerici {#prest-memoria-dtype}
sintassi: sum(p.numel() * p.element_size() for p in modello.parameters())
cosa: `float32` usa 4 byte per valore, `bfloat16` e `float16` ne usano 2: convertire un modello con `.to(torch.bfloat16)` ne dimezza la memoria.
cerca: memoria dimensione modello byte element_size nelement dtype bfloat16 float16 mezza precisione MB
livello: medio

Il calcolo sui parametri non include gli attivi (le uscite intermedie), che durante l’addestramento spesso pesano di più.

```python
import torch
from torch import nn


def megabyte(m):
    return sum(p.numel() * p.element_size() for p in m.parameters()) / 1e6


modello = nn.Linear(1000, 1000)
print(round(megabyte(modello), 2))
print(round(megabyte(modello.to(torch.bfloat16)), 2))
```

```uscita
4.0
2.0
```

## Preferire operazioni vettoriali ai cicli {#prest-vettorizza}
sintassi: x ** 2 invece di [v ** 2 for v in x]
cosa: Un’operazione su tutto il tensore gira in codice ottimizzato; un ciclo Python che tocca un elemento alla volta è molto più lento e a volte di centinaia di volte.
cerca: vettorizzazione vectorize ciclo for lento loop elemento item prestazioni
concetto: dati.operazione-vettoriale
livello: base

Evita anche `.item()` e `.tolist()` dentro i cicli di addestramento: costringono a sincronizzare.

```python
import torch

x = torch.randn(1000)
con_ciclo = torch.tensor([v.item() ** 2 for v in x])
vettoriale = x ** 2
print(torch.allclose(con_ciclo, vettoriale))
```

```uscita
True
```
