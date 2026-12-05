---
argomento: avanzato
titolo: Tecniche avanzate
intro: Accumulo dei gradienti, checkpoint delle attivazioni, autograd personalizzato, media mobile dei pesi, gradienti per esempio e altro.
---

## Simulare un lotto grande accumulando i gradienti {#avanz-accumulo}
sintassi: (perdita / passi).backward() per ogni micro-lotto; ott.step() ogni `passi` lotti
cosa: Se un lotto grande non sta in memoria, lo si divide in micro-lotti: i gradienti si sommano in `.grad` (dividendo la perdita per il numero di pezzi) e si chiama `step()` una sola volta.
cerca: gradient accumulation accumulo gradienti lotto grande memoria micro-batch accumulate steps
concetto: ia.accumula-gradienti
livello: medio

Il risultato coincide con quello del lotto intero (se i pezzi hanno la stessa dimensione).

```python
import torch
from torch import nn

torch.manual_seed(0)
m = nn.Linear(3, 1)
x, y = torch.randn(8, 3), torch.randn(8, 1)
nn.functional.mse_loss(m(x), y).backward()
intero = m.weight.grad.clone()
m.zero_grad()
for xs, ys in zip(x.chunk(4), y.chunk(4)):
    (nn.functional.mse_loss(m(xs), ys) / 4).backward()
print(torch.allclose(intero, m.weight.grad, atol=1e-6))
```

```uscita
True
```

## Risparmiare memoria con il checkpoint {#avanz-checkpoint-attivazioni}
sintassi: torch.utils.checkpoint.checkpoint(blocco, x, use_reentrant=False)
cosa: Non conserva le uscite intermedie di un blocco: le ricalcola durante `backward()`. Usa meno memoria e più tempo; i gradienti sono identici.
cerca: gradient checkpointing checkpoint attivazioni memoria out of memory ricalcolo torch.utils.checkpoint
livello: avanzato

Passa sempre `use_reentrant=False`: è la versione consigliata.

```python
import torch
from torch import nn
from torch.utils.checkpoint import checkpoint

blocco = nn.Sequential(nn.Linear(8, 64), nn.ReLU(), nn.Linear(64, 8))
x = torch.randn(4, 8, requires_grad=True)
blocco(x).sum().backward()
normale = x.grad.clone()
x.grad = None
checkpoint(blocco, x, use_reentrant=False).sum().backward()
print(torch.allclose(normale, x.grad))
```

```uscita
True
```

## Scrivere un’operazione con il suo gradiente {#avanz-autograd-function}
sintassi: class Op(torch.autograd.Function): forward(ctx, x) · backward(ctx, grad)
cosa: Quando devi definire tu il gradiente (per un’operazione non derivabile o per un’altra implementazione) estendi `Function`: `forward` calcola, `backward` restituisce il gradiente per ciascun ingresso.
cerca: autograd Function custom backward forward ctx save_for_backward gradiente personalizzato apply staticmethod
concetto: ia.autograd-proprio
livello: avanzato

Verifica il risultato con `torch.autograd.gradcheck`.

```python
import torch

class Quadrato(torch.autograd.Function):
    @staticmethod
    def forward(ctx, x):
        ctx.save_for_backward(x)
        return x ** 2

    @staticmethod
    def backward(ctx, g):
        return 2 * ctx.saved_tensors[0] * g

x = torch.tensor([1.0, 3.0], requires_grad=True)
Quadrato.apply(x).sum().backward()
print(x.grad.tolist())
```

```uscita
[2.0, 6.0]
```

## Fare la media mobile dei pesi (EMA) {#avanz-ema}
sintassi: AveragedModel(modello, multi_avg_fn=get_ema_multi_avg_fn(0.999))
cosa: Tiene una copia del modello i cui pesi sono la media mobile esponenziale di quelli veri: `update_parameters` dopo ogni passo, poi si usa la copia per valutare. Spesso è più stabile.
cerca: EMA exponential moving average AveragedModel swa_utils media mobile pesi update_parameters stabilità
livello: avanzato

La prima chiamata copia i pesi; dalla seconda calcola `decay * media + (1 - decay) * nuovo`.

```python
import torch
from torch import nn
from torch.optim.swa_utils import AveragedModel, get_ema_multi_avg_fn

m = nn.Linear(2, 1)
ema = AveragedModel(m, multi_avg_fn=get_ema_multi_avg_fn(0.9))
for valore in (1.0, 3.0):
    with torch.no_grad():
        m.weight.fill_(valore)
    ema.update_parameters(m)
print(round(ema.module.weight[0, 0].item(), 3), ema.n_averaged.item())
```

```uscita
1.2 2
```

## Calcolare i gradienti di ogni esempio {#avanz-gradienti-per-esempio}
sintassi: vmap(grad(perdita), in_dims=(None, 0, 0))(parametri, x, y)
cosa: `torch.func` permette di derivare una funzione e di applicarla in parallelo a ogni esempio del lotto: ottieni un gradiente per esempio, non solo la media.
cerca: torch.func vmap grad functional_call per-sample gradients gradiente per esempio privacy clipping
livello: avanzato

`functional_call` esegue il modulo con parametri passati come dizionario.

```python
import torch
from torch import nn
from torch.func import functional_call, grad, vmap

modello = nn.Linear(3, 1)
params = {k: v.detach() for k, v in modello.named_parameters()}


def perdita(p, x, y):
    previsione = functional_call(modello, p, (x.unsqueeze(0),))
    return nn.functional.mse_loss(previsione, y.unsqueeze(0))


g = vmap(grad(perdita), in_dims=(None, 0, 0))(params, torch.randn(5, 3), torch.randn(5, 1))
print({k: tuple(v.shape) for k, v in g.items()})
```

```uscita
{'weight': (5, 1, 3), 'bias': (5, 1)}
```

## Calcolare la matrice jacobiana {#avanz-jacobiano}
sintassi: torch.autograd.functional.jacobian(funzione, ingresso)
cosa: La jacobiana raccoglie le derivate di ogni uscita rispetto a ogni ingresso. Per `v ** 2` è una matrice diagonale con `2 * v`.
cerca: jacobian jacobiana hessian derivate matrice autograd.functional jacrev derivate parziali
livello: avanzato

Per la derivata seconda usa `torch.autograd.functional.hessian`.

```python
import torch
from torch.autograd.functional import jacobian

j = jacobian(lambda v: v ** 2, torch.tensor([1.0, 2.0]))
print(j.tolist())
```

```uscita
[[2.0, 0.0], [0.0, 4.0]]
```

## Ottimizzare con L-BFGS e closure {#avanz-lbfgs}
sintassi: torch.optim.LBFGS(parametri, lr=1, max_iter=20); ott.step(closure)
cosa: `LBFGS` è un ottimizzatore del secondo ordine per problemi piccoli: chiama più volte una `closure` che azzera i gradienti, calcola la perdita, fa `backward()` e la restituisce.
cerca: LBFGS closure ottimizzatore secondo ordine quasi newton max_iter line_search problemi piccoli
livello: avanzato

```python
import torch

w = torch.tensor([5.0], requires_grad=True)
ott = torch.optim.LBFGS([w], lr=1.0, max_iter=20)


def closure():
    ott.zero_grad()
    perdita = ((w - 2) ** 2).sum()
    perdita.backward()
    return perdita


ott.step(closure)
print(round(w.item(), 3))
```

```uscita
2.0
```

## Condividere i pesi tra due strati {#avanz-pesi-condivisi}
sintassi: self.uscita.weight = self.embedding.weight
cosa: Assegnando lo stesso `Parameter` a due strati (weight tying) i due usano e addestrano gli stessi numeri; `parameters()` li conta una volta sola.
cerca: weight tying pesi condivisi embedding output parametro Parameter stesso peso linguistico
livello: avanzato

I due pesi devono avere la stessa forma: un `Embedding(100, 16)` e un `Linear(16, 100)` condividono la matrice `100 x 16`.

```python
import torch
from torch import nn


class Lm(nn.Module):
    def __init__(self):
        super().__init__()
        self.emb = nn.Embedding(100, 16)
        self.out = nn.Linear(16, 100, bias=False)
        self.out.weight = self.emb.weight


m = Lm()
print(m.out.weight is m.emb.weight, sum(p.numel() for p in m.parameters()))
```

```uscita
True 1600
```

## Scrivere una perdita propria {#avanz-perdita-propria}
sintassi: def perdita(previsione, etichette): … return valore_scalare
cosa: Una perdita è una funzione (o un `nn.Module`) che restituisce un solo numero derivabile. Qui la «focal loss» dà meno peso agli esempi già facili, con `gamma` che regola quanto.
cerca: perdita personalizzata custom loss focal loss funzione nn.Module reduction none cross_entropy sbilanciamento
livello: medio

Con `gamma=0` la focal loss coincide con la cross-entropy.

```python
import torch
from torch import nn


def focale(logit, y, gamma=2.0):
    ce = nn.functional.cross_entropy(logit, y, reduction='none')
    return ((1 - torch.exp(-ce)) ** gamma * ce).mean()


logit, y = torch.randn(4, 3), torch.tensor([0, 1, 2, 1])
print(torch.allclose(focale(logit, y, gamma=0.0), nn.functional.cross_entropy(logit, y)))
```

```uscita
True
```

## Scegliere a caso con la temperatura {#avanz-temperatura}
sintassi: torch.multinomial(torch.softmax(punteggi / T, dim=0), n, replacement=True)
cosa: Per generare, si divide il punteggio per una temperatura `T` prima di `softmax`: `T` bassa rende la scelta quasi deterministica, `T` alta più varia. `multinomial` estrae dalla distribuzione.
cerca: temperature temperatura sampling multinomial generazione testo softmax campionare top-k casuale
livello: medio

```python
import torch

punteggi = torch.tensor([2.0, 1.0, 0.1])
for T in (0.5, 1.0, 2.0):
    p = torch.softmax(punteggi / T, dim=0)
    print(T, [round(v, 2) for v in p.tolist()])
torch.manual_seed(0)
print(len(torch.multinomial(p, 5, replacement=True)))
```

```uscita
0.5 [0.86, 0.12, 0.02]
1.0 [0.66, 0.24, 0.1]
2.0 [0.5, 0.3, 0.19]
5
```

## Comprimere i dati con un autoencoder {#avanz-autoencoder}
sintassi: ricostruzione = decodifica(codifica(x)); perdita = mse(ricostruzione, x)
cosa: Un autoencoder impara a ridurre i dati a pochi numeri (il «codice») e a ricostruirli: qui 8 caratteristiche che in realtà dipendono da 2 vengono compresse in 2.
cerca: autoencoder codifica decodifica compressione ricostruzione riduzione dimensioni bottleneck non supervisionato
livello: medio

```python
import torch
from torch import nn

torch.manual_seed(0)
x = torch.randn(64, 2) @ torch.randn(2, 8)
codifica, decodifica = nn.Linear(8, 2), nn.Linear(2, 8)
ott = torch.optim.Adam([*codifica.parameters(), *decodifica.parameters()], lr=0.05)
for _ in range(300):
    ott.zero_grad()
    perdita = nn.functional.mse_loss(decodifica(codifica(x)), x)
    perdita.backward()
    ott.step()
print(perdita.item() < 0.01)
```

```uscita
True
```
