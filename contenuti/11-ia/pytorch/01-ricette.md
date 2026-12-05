---
argomento: ricette
titolo: Ricette pronte
intro: Le cose più cercate, ognuna completa: prevedere, spostare sul dispositivo, convertire, valutare e confrontare.
---

## Fare una previsione con un modello {#ricetta-prevedi}
sintassi: modello.eval(); with torch.no_grad(): classe = modello(x).argmax(dim=1)
cosa: Per usare un modello già addestrato: modalità `eval`, nessun gradiente, poi `softmax` per le probabilità e `argmax` per la classe.
cerca: predict previsione inferenza usare modello probabilità classe predetta softmax argmax inference
concetto: ia.prevedi
livello: base
vedi: pytorch.addestra-valuta, pytorch.op-softmax

```python
import torch
from torch import nn

torch.manual_seed(0)
modello = nn.Sequential(nn.Linear(2, 8), nn.ReLU(), nn.Linear(8, 3))
x = torch.tensor([[0.5, -1.0], [2.0, 1.0]])
modello.eval()
with torch.no_grad():
    probabilita = torch.softmax(modello(x), dim=1)
print(probabilita.shape, probabilita.sum(dim=1).round().tolist())
print(probabilita.argmax(dim=1).shape)
```

```uscita
torch.Size([2, 3]) [1.0, 1.0]
torch.Size([2])
```

## Mettere modello e dati sullo stesso dispositivo {#ricetta-dispositivo}
sintassi: modello.to(device); x = x.to(device)
cosa: Il codice che funziona su GPU e CPU: scegli `device` una volta, poi sposta il modello e ogni lotto che gli passi.
cerca: device to cuda cpu spostare modello dati stesso dispositivo gpu RuntimeError
concetto: dati.sposta-dispositivo
livello: base
vedi: pytorch.avvio-dispositivo, pytorch.avvio-to-device, pytorch.prest-ciclo-portabile

Il modello va spostato una volta sola, i dati a ogni lotto. Senza scheda NVIDIA `device` vale `'cpu'` e il codice funziona uguale.

```python
import torch
from torch import nn

device = 'cuda' if torch.cuda.is_available() else 'cpu'
modello = nn.Linear(3, 1).to(device)
for _ in range(2):
    x = torch.randn(4, 3).to(device)
    y = modello(x)
print(next(modello.parameters()).device.type == y.device.type, y.shape)
```

```uscita
True torch.Size([4, 1])
```

## Passare da tensore a NumPy e a lista e ritorno {#ricetta-conversioni}
sintassi: t.detach().cpu().numpy() · torch.from_numpy(a) · t.tolist()
cosa: La catena sicura per uscire da PyTorch: `detach()` toglie il grafo, `cpu()` porta i dati in memoria normale, poi `numpy()` o `tolist()`.
cerca: numpy tolist convertire tensore array lista detach cpu from_numpy pandas matplotlib
livello: base
vedi: pytorch.tensore-numpy, pytorch.grad-detach, pytorch.prest-torna-cpu

```python
import numpy as np
import torch

t = torch.tensor([1.0, 2.0], requires_grad=True) * 2
a = t.detach().cpu().numpy()
print(a, a.dtype)
print(torch.from_numpy(a + 1).tolist(), type(t.tolist()).__name__)
print(np.array([[1, 2], [3, 4]]).shape, torch.tensor(np.zeros((2, 3))).dtype)
```

```uscita
[2. 4.] float32
[3.0, 5.0] list
(2, 2) torch.float64
```

## Valutare un modello su tutto un DataLoader {#ricetta-valuta-lotti}
sintassi: def valuta(modello, caricatore): … return corrette / totale
cosa: Una funzione riutilizzabile che somma le previsioni giuste su tutti i lotti, con `eval` e `no_grad`, e restituisce l’accuratezza.
cerca: valutare accuratezza dataloader test validazione lotti funzione evaluate accuracy loop totale
concetto: ia.valuta
livello: base
vedi: pytorch.dati-dataloader, pytorch.addestra-accuratezza

```python
import torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset


def valuta(modello, caricatore):
    modello.eval()
    with torch.no_grad():
        giuste = [(modello(x).argmax(dim=1) == y).sum().item() for x, y in caricatore]
    return sum(giuste) / len(caricatore.dataset)


dati = TensorDataset(torch.tensor([[1.0, 0], [0, 1], [2, 0], [0, 3]]), torch.tensor([0, 1, 0, 1]))
print(valuta(nn.Identity(), DataLoader(dati, batch_size=3)))
```

```uscita
1.0
```

## Trovare la soluzione di una regressione lineare {#ricetta-minimi-quadrati}
sintassi: torch.linalg.lstsq(A, B).solution
cosa: Per una regressione lineare non serve addestrare una rete: i minimi quadrati danno i coefficienti con una sola chiamata.
cerca: lstsq minimi quadrati least squares regressione lineare soluzione esatta coefficienti pseudoinversa pinv
livello: medio
vedi: pytorch.addestra-ciclo, numpy.alg-lstsq, pytorch.op-risolvi-sistema

Aggiungi una colonna di uni a `A` per ottenere anche l’intercetta.

```python
import torch

x = torch.linspace(0, 1, 20)
y = 3 * x + 1
A = torch.stack([x, torch.ones_like(x)], dim=1)
coefficienti = torch.linalg.lstsq(A, y.unsqueeze(1)).solution
print([round(c, 3) for c in coefficienti.flatten().tolist()])
```

```uscita
[3.0, 1.0]
```

## Calcolare distanze e somiglianze tra vettori {#ricetta-distanze}
sintassi: torch.cdist(a, b) · F.cosine_similarity(a, b, dim=1) · F.normalize(t, dim=1)
cosa: `cdist` dà la distanza euclidea tra tutte le coppie di righe; `cosine_similarity` misura l’angolo (1 = stessa direzione).
cerca: cdist distanza euclidea cosine_similarity coseno somiglianza normalize vicini embedding similarity
livello: medio

```python
import torch
import torch.nn.functional as F

a = torch.tensor([[0.0, 0.0], [3.0, 4.0]])
b = torch.tensor([[0.0, 0.0]])
print(torch.cdist(a, b).flatten().tolist())
u = torch.tensor([[1.0, 0.0], [1.0, 1.0]])
v = torch.tensor([[2.0, 0.0], [-1.0, -1.0]])
print([round(c, 3) for c in F.cosine_similarity(u, v, dim=1).tolist()])
print(torch.allclose(F.normalize(torch.tensor([[3.0, 4.0]]), dim=1), torch.tensor([[0.6, 0.8]])))
```

```uscita
[0.0, 5.0]
[1.0, -1.0]
True
```

## Registrare la perdita a ogni epoca {#ricetta-storico-perdita}
sintassi: storico.append(perdita.item())
cosa: Salva in una lista la perdita di ogni epoca: `item()` la riduce a numero Python, così il grafo non resta in memoria.
cerca: storico perdita history loss curva epoche lista item grafico plot append
livello: base
vedi: pytorch.addestra-ciclo

Tenere `perdita` stessa (non `.item()`) nella lista fa crescere la memoria a ogni epoca.

```python
import torch
from torch import nn

x = torch.linspace(-1, 1, 20).unsqueeze(1)
y = 2 * x
modello = nn.Linear(1, 1)
ott = torch.optim.SGD(modello.parameters(), lr=0.1)
storico = []
for _ in range(30):
    ott.zero_grad()
    perdita = nn.functional.mse_loss(modello(x), y)
    perdita.backward()
    ott.step()
    storico.append(perdita.item())
print(len(storico), storico[-1] < storico[0])
```

```uscita
30 True
```

## Disegnare la curva della perdita {#ricetta-grafico-perdita}
sintassi: plt.plot(storico); plt.savefig('perdita.png')
cosa: Con matplotlib la lista delle perdite (numeri ottenuti con `.item()`) diventa un grafico; `savefig` scrive il file anche senza aprire una finestra.
cerca: grafico curva perdita loss plot matplotlib savefig epoche andamento training curve
livello: medio
vedi: pytorch.ricetta-storico-perdita

Il grafico si legge così: una curva che scende e poi si appiattisce è un addestramento sano.

```python
import matplotlib.pyplot as plt
import torch
x = torch.linspace(-1, 1, 30).unsqueeze(1)
modello = torch.nn.Linear(1, 1)
ott = torch.optim.SGD(modello.parameters(), lr=0.1)
storico = []
for _ in range(30):
    ott.zero_grad()
    perdita = torch.nn.functional.mse_loss(modello(x), 2 * x)
    perdita.backward()
    ott.step()
    storico.append(perdita.item())
plt.plot(storico)
plt.savefig('perdita.png')
print(len(storico), storico[-1] < storico[0])
```

```uscita
30 True
```

## Addestrare un classificatore su punti sintetici {#ricetta-classificatore}
tipo: ricetta
cosa: Una piccola rete impara a separare due gruppi di punti: dati inventati, rete, addestramento e accuratezza finale.
cerca: classificatore classificazione binaria rete neurale addestrare esempio completo punti sintetici accuracy
livello: medio
vedi: pytorch.perdita-bce, pytorch.addestra-accuratezza

### 1. Creare i dati
cosa: Due gruppi di punti attorno a centri diversi; l’etichetta è 0 o 1 e deve essere decimale per `BCEWithLogitsLoss`.

```python
x = torch.cat([torch.randn(50, 2) + 2, torch.randn(50, 2) - 2])
y = torch.cat([torch.zeros(50, 1), torch.ones(50, 1)])
```

### 2. Definire rete e ottimizzatore
cosa: Due strati lineari con ReLU in mezzo; l’uscita è un solo logit, senza `sigmoid`.

```python
modello = nn.Sequential(nn.Linear(2, 8), nn.ReLU(), nn.Linear(8, 1))
ott = torch.optim.Adam(modello.parameters(), lr=0.05)
```

### 3. Addestrare e misurare
cosa: Il ciclo di sempre; alla fine l’accuratezza si calcola con la soglia 0 sui logit.

```python
for _ in range(100):
    ott.zero_grad()
    nn.functional.binary_cross_entropy_with_logits(modello(x), y).backward()
    ott.step()
```

### Completo

```python
import torch
from torch import nn

torch.manual_seed(0)
x = torch.cat([torch.randn(50, 2) + 2, torch.randn(50, 2) - 2])
y = torch.cat([torch.zeros(50, 1), torch.ones(50, 1)])

modello = nn.Sequential(nn.Linear(2, 8), nn.ReLU(), nn.Linear(8, 1))
ott = torch.optim.Adam(modello.parameters(), lr=0.05)
for _ in range(100):
    ott.zero_grad()
    perdita = nn.functional.binary_cross_entropy_with_logits(modello(x), y)
    perdita.backward()
    ott.step()

modello.eval()
with torch.no_grad():
    previsti = (modello(x) > 0).float()
print(round((previsti == y).float().mean().item(), 2))
```

```uscita
1.0
```
