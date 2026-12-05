---
argomento: regolarizzazione
titolo: Regolarizzazione, scheduler e inizializzazione
intro: Weight decay, penalità L1, arresto anticipato, scheduler del learning rate e inizializzazione dei pesi.
---

## Frenare i pesi grandi con il weight decay {#reg-weight-decay}
sintassi: torch.optim.SGD(parametri, lr=0.1, weight_decay=0.01)
cosa: Il weight decay (penalità L2) tira a ogni passo i pesi verso zero e riduce l’overfitting. Con gradiente nullo, `SGD` porta il peso da `w` a `w * (1 - lr * decay)`.
cerca: weight_decay L2 regolarizzazione penalità decadimento pesi overfitting sgd shrink
concetto: ia.weight-decay
livello: medio

Valori tipici: da `1e-5` a `1e-2`.

```python
import torch

w = torch.tensor([1.0], requires_grad=True)
ott = torch.optim.SGD([w], lr=0.1, weight_decay=0.5)
w.grad = torch.zeros(1)
ott.step()
print(round(w.item(), 3))
```

```uscita
0.95
```

## Preferire AdamW ad Adam con weight decay {#reg-adamw}
sintassi: torch.optim.AdamW(parametri, lr=1e-3, weight_decay=0.01)
cosa: In `Adam` la penalità entra nel gradiente e viene poi «normalizzata», perdendo effetto; `AdamW` la applica separatamente sui pesi. È la scelta standard per i Transformer.
cerca: AdamW Adam weight_decay decoupled disaccoppiato regolarizzazione transformer ottimizzatore
livello: medio

Con `AdamW` il decadimento vale `peso * lr * weight_decay`, indipendente dalla scala dei gradienti.

```python
import torch

for classe in (torch.optim.Adam, torch.optim.AdamW):
    w = torch.tensor([1.0], requires_grad=True)
    ott = classe([w], lr=0.1, weight_decay=0.5)
    w.grad = torch.zeros(1)
    ott.step()
    print(classe.__name__, round(w.item(), 3))
```

```uscita
Adam 0.9
AdamW 0.95
```

## Escludere bias e normalizzazioni dal weight decay {#reg-escludi-bias}
sintassi: [{'params': con_decay, 'weight_decay': 0.01}, {'params': senza_decay, 'weight_decay': 0.0}]
cosa: Spesso si penalizzano solo i pesi delle matrici e non i bias né i parametri di `LayerNorm` e `BatchNorm` (quelli con una sola dimensione). Si ottiene con due gruppi di parametri.
cerca: weight decay escludere bias norm param_groups gruppi parametri ndim LayerNorm esclusione
livello: avanzato

```python
import torch
from torch import nn

rete = nn.Sequential(nn.Linear(4, 8), nn.LayerNorm(8), nn.Linear(8, 2))
con = [p for p in rete.parameters() if p.ndim > 1]
senza = [p for p in rete.parameters() if p.ndim <= 1]
ott = torch.optim.AdamW([{'params': con, 'weight_decay': 0.01}, {'params': senza, 'weight_decay': 0.0}], lr=1e-3)
print(len(con), len(senza), [g['weight_decay'] for g in ott.param_groups])
```

```uscita
2 4 [0.01, 0.0]
```

## Aggiungere una penalità L1 {#reg-l1}
sintassi: perdita = perdita_dati + lam * sum(p.abs().sum() for p in modello.parameters())
cosa: La penalità L1 somma i valori assoluti dei pesi: spinge molti pesi a zero e favorisce modelli più semplici. PyTorch non la offre negli ottimizzatori: si somma alla perdita.
cerca: L1 lasso penalità sparsità regolarizzazione norma pesi abs perdita totale
livello: medio

La penalità L2 equivalente è `sum(p.pow(2).sum() for p in …)`.

```python
import torch
from torch import nn

modello = nn.Linear(3, 1)
nn.init.constant_(modello.weight, 0.5)
nn.init.zeros_(modello.bias)
x, y = torch.ones(4, 3), torch.ones(4, 1)
dati = nn.functional.mse_loss(modello(x), y)
l1 = sum(p.abs().sum() for p in modello.parameters())
print(dati.item(), l1.item(), round((dati + 0.1 * l1).item(), 3))
```

```uscita
0.25 1.5 0.4
```

## Fermarsi e ripristinare i pesi migliori {#reg-early-stopping-pesi}
sintassi: if perdita < migliore - delta: migliore, pesi = perdita, copy.deepcopy(modello.state_dict())
cosa: L’arresto anticipato ricorda i pesi dell’epoca migliore e, quando la perdita di validazione non migliora più di `delta` per `pazienza` epoche, li rimette nel modello.
cerca: early stopping pesi migliori best model deepcopy pazienza min_delta ripristinare validazione
concetto: ia.arresto-anticipato
livello: medio
vedi: pytorch.addestra-early-stopping, pytorch.salva-copia-pesi

Senza `deepcopy` i «pesi migliori» sono solo riferimenti ai tensori che continuano a cambiare. Qui l’addestramento è simulato.

```python
import copy
from torch import nn

modello = nn.Linear(1, 1)
migliore, attesa, pesi = float('inf'), 0, None
for epoca, perdita in enumerate([0.9, 0.6, 0.62, 0.61, 0.63, 0.64]):
    nn.init.constant_(modello.weight, epoca)
    if perdita < migliore - 0.01:
        migliore, attesa, pesi = perdita, 0, copy.deepcopy(modello.state_dict())
    else:
        attesa += 1
    if attesa == 3:
        break
modello.load_state_dict(pesi)
print(epoca, modello.weight.item())
```

```uscita
4 1.0
```

## Far scendere il learning rate a coseno {#reg-scheduler-coseno}
sintassi: torch.optim.lr_scheduler.CosineAnnealingLR(ott, T_max, eta_min=0)
cosa: Il learning rate scende da `lr` a `eta_min` seguendo mezza curva a coseno in `T_max` passi: veloce all’inizio, dolce alla fine.
cerca: CosineAnnealingLR coseno cosine annealing scheduler decadimento T_max eta_min lr curva
concetto: ia.scheduler-coseno
livello: medio

Chiama `scheduler.step()` dopo `ott.step()`, una volta per epoca.

```python
import torch

w = torch.zeros(1, requires_grad=True)
ott = torch.optim.SGD([w], lr=0.1)
sch = torch.optim.lr_scheduler.CosineAnnealingLR(ott, T_max=4)
lrs = []
for _ in range(5):
    lrs.append(round(ott.param_groups[0]['lr'], 4))
    ott.step()
    sch.step()
print(lrs)
```

```uscita
[0.1, 0.0854, 0.05, 0.0146, 0.0]
```

## Salire e scendere con OneCycleLR {#reg-scheduler-onecycle}
sintassi: torch.optim.lr_scheduler.OneCycleLR(ott, max_lr, total_steps)
cosa: Il tasso sale fino a `max_lr` e poi scende molto sotto il valore iniziale, in un unico ciclo. Si chiama `step()` dopo ogni lotto, non a fine epoca.
cerca: OneCycleLR one cycle super convergence max_lr total_steps steps_per_epoch scheduler lotto
livello: medio

`total_steps` è `epoche * lotti_per_epoca`: lo scheduler solleva un errore se lo superi.

```python
import torch

w = torch.zeros(1, requires_grad=True)
ott = torch.optim.SGD([w], lr=0.1)
sch = torch.optim.lr_scheduler.OneCycleLR(ott, max_lr=0.5, total_steps=10)
lrs = []
for _ in range(10):
    lrs.append(ott.param_groups[0]['lr'])
    ott.step()
    sch.step()
print(round(lrs[0], 3), round(max(lrs), 3), lrs.index(max(lrs)))
```

```uscita
0.02 0.5 2
```

## Ridurre il learning rate se la perdita si ferma {#reg-scheduler-plateau}
sintassi: ReduceLROnPlateau(ott, mode='min', factor=0.5, patience=2).step(perdita_val)
cosa: Controlla la perdita di validazione: se non migliora per `patience` epoche moltiplica il learning rate per `factor`. È l’unico scheduler che vuole la perdita come argomento di `step`.
cerca: ReduceLROnPlateau plateau patience factor perdita validazione scheduler adattivo riduzione lr
livello: medio

```python
import torch

w = torch.zeros(1, requires_grad=True)
ott = torch.optim.SGD([w], lr=0.1)
sch = torch.optim.lr_scheduler.ReduceLROnPlateau(ott, factor=0.5, patience=1)
for perdita in [1.0, 0.9, 0.9, 0.9, 0.9]:
    sch.step(perdita)
    print(perdita, ott.param_groups[0]['lr'])
```

```uscita
1.0 0.1
0.9 0.1
0.9 0.1
0.9 0.05
0.9 0.05
```

## Partire piano con un riscaldamento {#reg-warmup}
sintassi: LambdaLR(ott, lambda passo: min(1.0, (passo + 1) / passi_warmup))
cosa: Nel warmup il learning rate cresce da quasi zero al valore pieno nei primi passi, per non destabilizzare modelli grandi. `LambdaLR` moltiplica `lr` per il numero che la funzione restituisce.
cerca: warmup LambdaLR riscaldamento learning rate crescente lineare transformer lr_lambda scheduler
livello: medio

Spesso il warmup è seguito da un decadimento a coseno (si uniscono con `SequentialLR`).

```python
import torch

w = torch.zeros(1, requires_grad=True)
ott = torch.optim.SGD([w], lr=0.1)
sch = torch.optim.lr_scheduler.LambdaLR(ott, lambda passo: min(1.0, (passo + 1) / 4))
lrs = []
for _ in range(6):
    lrs.append(round(ott.param_groups[0]['lr'], 4))
    ott.step()
    sch.step()
print(lrs)
```

```uscita
[0.025, 0.05, 0.075, 0.1, 0.1, 0.1]
```

## Inizializzare con Kaiming per le ReLU {#reg-init-kaiming}
sintassi: nn.init.kaiming_normal_(strato.weight, mode='fan_in', nonlinearity='relu')
cosa: L’inizializzazione di He estrae i pesi da una normale con deviazione `sqrt(2 / fan_in)`: mantiene stabile la scala delle attivazioni nelle reti con `ReLU`.
cerca: kaiming He init inizializzazione ReLU fan_in fan_out normal_ uniform_ scala attivazioni profonde
livello: medio
vedi: pytorch.modulo-init, pytorch.reg-init-xavier

Per le reti con `ReLU` è già il comportamento predefinito di `Conv2d` (in forma uniforme).

```python
import math
from torch import nn

strato = nn.Linear(512, 1000)
nn.init.kaiming_normal_(strato.weight, mode='fan_in', nonlinearity='relu')
print(round(strato.weight.std().item(), 2), round(math.sqrt(2 / 512), 2))
```

```uscita
0.06 0.06
```

## Inizializzare con Xavier per tanh e sigmoide {#reg-init-xavier}
sintassi: nn.init.xavier_uniform_(strato.weight, gain=nn.init.calculate_gain('tanh'))
cosa: L’inizializzazione di Glorot sceglie i pesi in `±sqrt(6 / (fan_in + fan_out))` (moltiplicato per `gain`): conserva la varianza tra ingresso e uscita con attivazioni simmetriche.
cerca: xavier glorot init inizializzazione tanh sigmoid gain calculate_gain xavier_uniform_ xavier_normal_
livello: medio

```python
import math
from torch import nn

strato = nn.Linear(100, 50)
nn.init.xavier_uniform_(strato.weight)
limite = math.sqrt(6 / (100 + 50))
print(strato.weight.abs().max().item() <= limite)
print(round(nn.init.calculate_gain('tanh'), 3))
```

```uscita
True
1.667
```

## Ammorbidire le etichette con label smoothing {#reg-label-smoothing}
sintassi: nn.CrossEntropyLoss(label_smoothing=0.1)
cosa: Invece di chiedere probabilità 1 per la classe giusta, ne chiede una poco inferiore e distribuisce il resto sulle altre: il modello si abitua a non essere troppo sicuro.
cerca: label_smoothing CrossEntropyLoss smoothing etichette ammorbidite overconfidence calibrazione regolarizzazione
livello: medio
vedi: pytorch.perdita-cross-entropy, pytorch.perdita-pesi-classi

Con `label_smoothing=0` la perdita di una previsione quasi perfetta tende a 0; con lo smoothing resta sopra zero.

```python
import torch
from torch import nn

logit = torch.tensor([[10.0, 0.0, 0.0]])
classe = torch.tensor([0])
print(nn.CrossEntropyLoss()(logit, classe).item() < 0.001)
print(nn.CrossEntropyLoss(label_smoothing=0.1)(logit, classe).item() > 0.5)
```

```uscita
True
True
```

## Aggiungere rumore ai dati di addestramento {#reg-rumore}
sintassi: x + 0.1 * torch.randn_like(x) if modello.training else x
cosa: Un rumore piccolo aggiunto solo durante l’addestramento funge da regolarizzazione (aumento dei dati): il modello non può memorizzare i valori esatti. In valutazione si lascia l’ingresso pulito.
cerca: rumore gaussiano noise augmentation randn_like aumento dati regolarizzazione training ingresso
livello: medio

Controlla `self.training` dentro `forward`, così `eval()` spegne il rumore da solo.

```python
import torch
from torch import nn


class ConRumore(nn.Module):
    def forward(self, x):
        return x + 0.1 * torch.randn_like(x) if self.training else x


strato = ConRumore()
x = torch.zeros(1000)
print(strato(x).std().item() > 0.05, strato.eval()(x).std().item())
```

```uscita
True 0.0
```
