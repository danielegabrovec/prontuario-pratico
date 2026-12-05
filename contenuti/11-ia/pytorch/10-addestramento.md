---
argomento: addestramento
titolo: Addestramento, valutazione e metriche
intro: Il ciclo di addestramento, train ed eval, accuratezza e arresto anticipato.
---

## Scrivere il ciclo di addestramento {#addestra-ciclo}
sintassi: for epoca in range(n): ott.zero_grad(); perdita = f(modello(x), y); perdita.backward(); ott.step()
cosa: Quattro passi ripetuti: azzera i gradienti, calcola la perdita, `backward()`, `step()`. È lo scheletro di ogni addestramento.
cerca: training loop addestrare rete neurale epoca zero_grad backward step ciclo train fit
concetto: ia.addestra
livello: base

Qui il modello impara `y = 3x + 1` da punti sintetici.

```python
import torch
from torch import nn

torch.manual_seed(0)
x = torch.linspace(-1, 1, 40).unsqueeze(1)
y = 3 * x + 1
modello = nn.Linear(1, 1)
ott = torch.optim.SGD(modello.parameters(), lr=0.3)
for epoca in range(100):
    ott.zero_grad()
    perdita = nn.functional.mse_loss(modello(x), y)
    perdita.backward()
    ott.step()
print(round(modello.weight.item(), 2), round(modello.bias.item(), 2))
```

```uscita
3.0 1.0
```

## Addestrare a mini-lotti {#addestra-lotti}
sintassi: for i in range(0, n, dimensione): indici = permutazione[i:i + dimensione]
cosa: Invece di usare tutti i dati insieme, a ogni passo si usa un piccolo lotto mescolato: più passi per epoca e meno memoria.
cerca: mini-batch batch lotti epoca randperm shuffle sgd stocastico dimensione lotto
livello: base
vedi: pytorch.dati-dataloader, pytorch.ricetta-regressione-multipla

Con un `DataLoader` lo stesso ciclo diventa `for x, y in caricatore`.

```python
import torch
from torch import nn

x = torch.linspace(-1, 1, 64).unsqueeze(1)
y = 2 * x - 1
modello = nn.Linear(1, 1)
ott = torch.optim.SGD(modello.parameters(), lr=0.2)
for epoca in range(40):
    ordine = torch.randperm(len(x))
    for i in range(0, len(x), 16):
        idx = ordine[i:i + 16]
        ott.zero_grad()
        nn.functional.mse_loss(modello(x[idx]), y[idx]).backward()
        ott.step()
print(round(modello.weight.item(), 2), round(modello.bias.item(), 2))
```

```uscita
2.0 -1.0
```

## Passare tra addestramento e valutazione {#addestra-train-eval}
sintassi: modello.train() · modello.eval()
cosa: `train()` attiva Dropout e BatchNorm in modalità di apprendimento; `eval()` li mette in modalità di uso. Il modello parte in `train`.
cerca: train eval modo valutazione addestramento training dropout batchnorm model.eval training flag
concetto: ia.modalita-valutazione
livello: base

`eval()` non spegne i gradienti: per quello serve anche `torch.no_grad()`.

```python
from torch import nn

modello = nn.Sequential(nn.Linear(2, 2), nn.Dropout(0.5))
print(modello.training, modello[1].training)
modello.eval()
print(modello.training, modello[1].training)
modello.train()
print(modello.training)
```

```uscita
True True
False False
True
```

## Valutare un modello senza addestrarlo {#addestra-valuta}
sintassi: modello.eval(); with torch.no_grad(): …
cosa: Per misurare la perdita su dati nuovi: modalità `eval`, nessun gradiente e nessun `step()`.
cerca: valutazione evaluation validation test perdita media no_grad eval inferenza loss validazione
livello: base

Ricordati di rimettere `modello.train()` prima di riprendere l’addestramento.

```python
import torch
from torch import nn

torch.manual_seed(0)
modello = nn.Linear(1, 1)
x = torch.linspace(0, 1, 10).unsqueeze(1)
y = 2 * x
modello.eval()
with torch.no_grad():
    perdita = nn.functional.mse_loss(modello(x), y)
print(perdita.requires_grad, perdita.item() > 0)
```

```uscita
False True
```

## Calcolare l’accuratezza {#addestra-accuratezza}
sintassi: (logit.argmax(dim=1) == classi).float().mean()
cosa: La frazione di previsioni giuste: la classe predetta è l’indice del punteggio più alto per ogni esempio.
cerca: accuracy accuratezza precisione percentuale corrette argmax metrica classificazione
concetto: ia.accuratezza
livello: base

```python
import torch

logit = torch.tensor([[2.0, 0.1, 0.1], [0.1, 3.0, 0.2], [0.5, 0.4, 0.1], [0.0, 0.0, 1.0]])
classi = torch.tensor([0, 1, 1, 2])
previste = logit.argmax(dim=1)
print(previste.tolist())
print((previste == classi).float().mean().item())
```

```uscita
[0, 1, 0, 2]
0.75
```

## Calcolare precisione e richiamo {#addestra-precisione-richiamo}
sintassi: vp = ((prev == 1) & (vere == 1)).sum()
cosa: Dai conteggi di veri positivi (`vp`), falsi positivi (`fp`) e falsi negativi (`fn`): precisione = `vp / (vp + fp)`, richiamo = `vp / (vp + fn)`.
cerca: precision recall richiamo f1 matrice confusione vero positivo falso positivo metriche binaria
livello: base
vedi: pytorch.ricetta-multiclasse-confusione

```python
import torch

vere = torch.tensor([1, 1, 0, 0, 1, 0])
prev = torch.tensor([1, 0, 0, 1, 1, 0])
vp = ((prev == 1) & (vere == 1)).sum().item()
fp = ((prev == 1) & (vere == 0)).sum().item()
fn = ((prev == 0) & (vere == 1)).sum().item()
print(vp, fp, fn, round(vp / (vp + fp), 3), round(vp / (vp + fn), 3))
```

```uscita
2 1 1 0.667 0.667
```

## Fermare l’addestramento quando non migliora {#addestra-early-stopping}
sintassi: if perdita_val < migliore: migliore = perdita_val; attesa = 0 else: attesa += 1
cosa: Si controlla la perdita di validazione a ogni epoca e ci si ferma dopo `pazienza` epoche senza miglioramenti: evita l’overfitting.
cerca: early stopping arresto anticipato pazienza patience overfitting validazione migliore epoca
livello: medio
vedi: pytorch.reg-early-stopping-pesi, pytorch.ricetta-validazione-early-stopping

Conserva anche i pesi migliori con `copy.deepcopy(modello.state_dict())`.

```python
perdite_val = [0.9, 0.7, 0.6, 0.62, 0.61, 0.65, 0.7]
migliore, attesa, pazienza = float('inf'), 0, 2
for epoca, perdita in enumerate(perdite_val):
    if perdita < migliore:
        migliore, attesa = perdita, 0
    else:
        attesa += 1
    if attesa >= pazienza:
        print('stop all’epoca', epoca, 'migliore', migliore)
        break
```

```uscita
stop all’epoca 4 migliore 0.6
```
