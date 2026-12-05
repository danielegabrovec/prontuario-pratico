---
argomento: perdite-ottimizzatori
titolo: Funzioni di perdita e ottimizzatori
intro: MSE, CrossEntropy e BCE; SGD, Adam, scheduler del tasso di apprendimento e clipping dei gradienti.
---

## Misurare l’errore di una regressione con MSELoss {#perdita-mse}
sintassi: nn.MSELoss()(previsioni, obiettivi)
cosa: Errore quadratico medio: la media dei quadrati delle differenze. `nn.L1Loss` usa invece il valore assoluto, meno sensibile agli errori grandi.
cerca: MSELoss mse errore quadratico medio regressione L1Loss mae huber perdita loss
concetto: ia.perdita-regressione
livello: base

Previsioni e obiettivi devono avere la stessa forma: un `(8, 1)` contro un `(8,)` dà un risultato sbagliato con un semplice avviso, senza errore.

```python
import torch
from torch import nn

previsto = torch.tensor([2.0, 4.0, 6.0])
vero = torch.tensor([3.0, 4.0, 8.0])
print(round(nn.MSELoss()(previsto, vero).item(), 4))
print(nn.L1Loss()(previsto, vero).item())
```

```uscita
1.6667
1.0
```

## Classificare con CrossEntropyLoss {#perdita-cross-entropy}
sintassi: nn.CrossEntropyLoss()(logit, classi)
cosa: Per la classificazione in più classi: vuole i punteggi grezzi (logit) di forma `(lotto, classi)` e le classi giuste come interi `long` di forma `(lotto,)`.
cerca: CrossEntropyLoss classificazione logit etichette classi softmax nll perdita multiclasse
concetto: ia.perdita-classificazione
livello: base

Non mettere un `softmax` prima della perdita: lo fa lei, in modo più stabile.

```python
import torch
from torch import nn

logit = torch.tensor([[2.0, 0.0, 0.0], [0.0, 3.0, 0.0]])
classi = torch.tensor([0, 1])
perdita = nn.CrossEntropyLoss()(logit, classi)
print(round(perdita.item(), 4))
```

```uscita
0.1672
```

## Classificare in due classi con BCEWithLogitsLoss {#perdita-bce}
sintassi: nn.BCEWithLogitsLoss()(logit, obiettivi)
cosa: Per il sì/no (o per più etichette indipendenti): vuole logit grezzi e obiettivi decimali 0.0 o 1.0 della stessa forma.
cerca: BCEWithLogitsLoss BCELoss binaria sigmoid due classi multi-label perdita binary cross entropy
concetto: ia.perdita-binaria
livello: base

Preferiscila a `Sigmoid` + `BCELoss`: è più stabile numericamente. Gli obiettivi devono essere `float`, non `long`.

```python
import torch
from torch import nn

logit = torch.tensor([2.0, -1.0, 0.0])
obiettivo = torch.tensor([1.0, 0.0, 1.0])
perdita = nn.BCEWithLogitsLoss()(logit, obiettivo)
print(round(perdita.item(), 4))
print((logit > 0).int().tolist())
```

```uscita
0.3778
[1, 0, 0]
```

## Dare più peso alle classi rare {#perdita-pesi-classi}
sintassi: nn.CrossEntropyLoss(weight=pesi, reduction='mean')
cosa: `weight` ha un valore per classe: gli errori sulle classi con peso alto contano di più nella media. `reduction='none'` dà invece una perdita per esempio.
cerca: class weight sbilanciate imbalanced pesi classi rare reduction ignore_index perdita ponderata
livello: medio
vedi: pytorch.reg-label-smoothing, pytorch.dati-sampler-pesato

Con i pesi la media è ponderata: si divide per la somma dei pesi degli esempi, non per il loro numero.

```python
import torch
from torch import nn

logit = torch.tensor([[2.0, 0.0], [0.0, 1.0]])
classi = torch.tensor([0, 1])
singole = nn.CrossEntropyLoss(reduction='none')(logit, classi)
con_pesi = nn.CrossEntropyLoss(weight=torch.tensor([1.0, 5.0]))(logit, classi)
print([round(v, 4) for v in singole.tolist()])
print(round(singole.mean().item(), 4), round(con_pesi.item(), 4))
```

```uscita
[0.1269, 0.3133]
0.2201 0.2822
```

## Usare HuberLoss contro i valori anomali {#perdita-huber}
sintassi: nn.HuberLoss(delta=1.0)(previsioni, obiettivi)
cosa: Si comporta come l’errore quadratico per gli errori piccoli e come il valore assoluto per quelli grandi: pochi dati anomali non dominano la perdita. `SmoothL1Loss` è la stessa idea.
cerca: HuberLoss SmoothL1Loss outlier anomali robusta regressione delta L1 MSE errore grande
livello: medio
vedi: pytorch.perdita-mse

Con `delta=1.0` `HuberLoss` e `SmoothL1Loss` danno lo stesso risultato; per gli altri valori cambia la scala.

```python
import torch
from torch import nn

previsto = torch.tensor([1.0, 2.0, 3.0, 4.0])
vero = torch.tensor([1.5, 2.0, 3.0, 14.0])
print(nn.MSELoss()(previsto, vero).item())
print(nn.HuberLoss(delta=1.0)(previsto, vero).item())
print(nn.SmoothL1Loss()(previsto, vero).item())
```

```uscita
25.0625
2.40625
2.40625
```

## Aggiornare i pesi con SGD {#ottim-sgd}
sintassi: torch.optim.SGD(parametri, lr=0.01, momentum=0.0)
cosa: Discesa del gradiente: a ogni `step()` ogni peso diminuisce di `lr` volte il suo gradiente. `momentum=0.9` accelera in discesa.
cerca: SGD optim ottimizzatore discesa gradiente learning rate lr momentum step nesterov
concetto: ia.ottimizzatore
livello: base

L’ordine di un passo è sempre: `zero_grad()`, calcolo della perdita, `backward()`, `step()`.

```python
import torch

w = torch.tensor(5.0, requires_grad=True)
ottimizzatore = torch.optim.SGD([w], lr=0.1)
for _ in range(3):
    ottimizzatore.zero_grad()
    (w ** 2).backward()
    ottimizzatore.step()
print(round(w.item(), 4))
```

```uscita
2.56
```

## Usare l’ottimizzatore Adam {#ottim-adam}
sintassi: torch.optim.Adam(modello.parameters(), lr=1e-3)
cosa: Adatta il passo di ogni peso da solo: è la scelta di partenza più comune. `AdamW` aggiunge un `weight_decay` fatto meglio.
cerca: Adam AdamW ottimizzatore lr 1e-3 weight_decay adattivo betas parameters
concetto: ia.ottimizzatore-adam
livello: base

```python
import torch
from torch import nn

modello = nn.Linear(1, 1)
ottimizzatore = torch.optim.AdamW(modello.parameters(), lr=0.01, weight_decay=0.01)
print(type(ottimizzatore).__name__, ottimizzatore.defaults['lr'])
print(len(ottimizzatore.param_groups[0]['params']))
```

```uscita
AdamW 0.01
2
```

## Usare tassi diversi per parti diverse {#ottim-gruppi}
sintassi: Adam([{'params': a, 'lr': 1e-4}, {'params': b}], lr=1e-3)
cosa: Passando una lista di dizionari ogni gruppo di parametri può avere il suo `lr` o `weight_decay`; gli altri valori restano quelli generali.
cerca: param_groups gruppi parametri lr diverso fine tuning differenziale strato
livello: medio
vedi: pytorch.tl-gruppi-lr, pytorch.reg-escludi-bias

```python
import torch
from torch import nn

base = nn.Linear(4, 4)
testa = nn.Linear(4, 2)
ott = torch.optim.Adam(
    [{'params': base.parameters(), 'lr': 1e-5}, {'params': testa.parameters()}],
    lr=1e-2,
)
print([g['lr'] for g in ott.param_groups])
```

```uscita
[1e-05, 0.01]
```

## Far calare il tasso di apprendimento {#ottim-scheduler}
sintassi: torch.optim.lr_scheduler.StepLR(ottimizzatore, step_size, gamma)
cosa: Uno scheduler cambia `lr` durante l’addestramento; si chiama `scheduler.step()` una volta per epoca, dopo `ottimizzatore.step()`.
cerca: scheduler lr_scheduler StepLR CosineAnnealingLR ExponentialLR ReduceLROnPlateau get_last_lr decadimento
concetto: ia.scheduler
livello: base
vedi: pytorch.reg-scheduler-coseno, pytorch.reg-scheduler-plateau, pytorch.reg-warmup

`get_last_lr()` mostra il valore corrente; `ReduceLROnPlateau` invece vuole la perdita di validazione in `step(perdita)`.

```python
import torch

w = torch.zeros(1, requires_grad=True)
ott = torch.optim.SGD([w], lr=0.1)
scheduler = torch.optim.lr_scheduler.StepLR(ott, step_size=2, gamma=0.5)
for epoca in range(5):
    ott.step()
    scheduler.step()
    print(epoca, scheduler.get_last_lr())
```

```uscita
0 [0.1]
1 [0.05]
2 [0.05]
3 [0.025]
4 [0.025]
```

## Limitare la norma dei gradienti {#ottim-clip-grad}
sintassi: torch.nn.utils.clip_grad_norm_(parametri, max_norm)
cosa: Dopo `backward()` e prima di `step()` riduce i gradienti se la loro norma complessiva supera `max_norm`: evita le esplosioni di gradiente.
cerca: clip_grad_norm_ clip_grad_value_ esplosione gradiente exploding gradient nan limitare norma rnn
livello: medio

Restituisce la norma calcolata prima del taglio.

```python
import torch
from torch import nn

modello = nn.Linear(2, 1)
modello(torch.tensor([[100.0, 100.0]])).sum().backward()
norma = nn.utils.clip_grad_norm_(modello.parameters(), max_norm=1.0)
nuova = torch.linalg.norm(torch.cat([p.grad.flatten() for p in modello.parameters()]))
print(norma.item() > 1.0, round(nuova.item(), 4))
```

```uscita
True 1.0
```
