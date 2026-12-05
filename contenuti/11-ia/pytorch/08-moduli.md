---
argomento: moduli
titolo: Moduli e reti neurali (torch.nn)
intro: nn.Module, Linear, attivazioni, Sequential, parametri e inizializzazione dei pesi.
---

## Definire una rete con nn.Module {#modulo-classe}
sintassi: class Rete(nn.Module): def __init__(self): … def forward(self, x): …
cosa: Una rete è una classe che eredita da `nn.Module`: gli strati si creano in `__init__` (dopo `super().__init__()`) e `forward` dice come usarli.
cerca: nn.Module classe rete neurale forward __init__ super modello definire custom
concetto: ia.definisci-modello
livello: base

Si usa il modello come una funzione, `modello(x)`, non `modello.forward(x)`: così scattano anche gli hook.

```python
import torch
from torch import nn


class Rete(nn.Module):
    def __init__(self):
        super().__init__()
        self.nascosto = nn.Linear(4, 8)
        self.uscita = nn.Linear(8, 3)

    def forward(self, x):
        return self.uscita(self.nascosto(x).relu())


print(Rete()(torch.zeros(5, 4)).shape)
```

```uscita
torch.Size([5, 3])
```

## Creare uno strato lineare {#modulo-linear}
sintassi: nn.Linear(ingressi, uscite, bias=True)
cosa: Calcola `y = x @ W.T + b`: ha una matrice di pesi di forma `(uscite, ingressi)` e un vettore `b` di bias.
cerca: Linear dense fully connected strato lineare pesi bias in_features out_features
concetto: ia.strato-lineare
livello: base

L’ultima dimensione dell’input deve valere `ingressi`; le altre sono libere (lotto, sequenza…).

```python
import torch
from torch import nn

strato = nn.Linear(3, 2)
print(strato.weight.shape, strato.bias.shape)
print(strato(torch.ones(10, 3)).shape)
print(strato(torch.ones(4, 7, 3)).shape)
```

```uscita
torch.Size([2, 3]) torch.Size([2])
torch.Size([10, 2])
torch.Size([4, 7, 2])
```

## Scegliere una funzione di attivazione {#modulo-attivazioni}
sintassi: nn.ReLU() · nn.Sigmoid() · nn.Tanh() · nn.GELU() · nn.LeakyReLU()
cosa: Aggiungono la non linearità tra gli strati; esistono sia come moduli (`nn.ReLU()`) sia come funzioni (`torch.relu`, `F.relu`).
cerca: relu sigmoid tanh gelu leaky softplus attivazione activation non linearità funzione
concetto: ia.attivazione
livello: base

ReLU è la scelta predefinita per gli strati nascosti; Sigmoid dà valori in (0, 1), Tanh in (-1, 1).

```python
import torch
from torch import nn

x = torch.tensor([-2.0, 0.0, 2.0])
print(nn.ReLU()(x).tolist())
print([round(v, 2) for v in torch.sigmoid(x).tolist()])
print([round(v, 2) for v in nn.Tanh()(x).tolist()])
```

```uscita
[0.0, 0.0, 2.0]
[0.12, 0.5, 0.88]
[-0.96, 0.0, 0.96]
```

## Collegare gli strati con Sequential {#modulo-sequential}
sintassi: nn.Sequential(strato1, strato2, …)
cosa: Un contenitore che applica gli strati uno dopo l’altro: va bene per reti lineari senza rami.
cerca: Sequential sequenza strati pipeline rete semplice mlp OrderedDict contenitore
concetto: ia.sequenziale
livello: base

Con `OrderedDict` puoi dare un nome a ogni strato; `modello[0]` legge il primo.

```python
import torch
from torch import nn

modello = nn.Sequential(
    nn.Linear(4, 16),
    nn.ReLU(),
    nn.Linear(16, 1),
)
print(modello(torch.randn(8, 4)).shape)
print(modello[0], len(modello))
```

```uscita
torch.Size([8, 1])
Linear(in_features=4, out_features=16, bias=True) 3
```

## Contare i parametri di un modello {#modulo-conta-parametri}
sintassi: sum(p.numel() for p in modello.parameters())
cosa: `parameters()` elenca tutti i tensori da addestrare; sommando `numel()` si ottiene il numero totale di pesi.
cerca: parameters numel conta parametri pesi quanti dimensione modello trainable summary
concetto: ia.conta-parametri
livello: base

Per i soli addestrabili filtra con `if p.requires_grad`.

```python
from torch import nn

modello = nn.Sequential(nn.Linear(4, 16), nn.ReLU(), nn.Linear(16, 1))
totale = sum(p.numel() for p in modello.parameters())
addestrabili = sum(p.numel() for p in modello.parameters() if p.requires_grad)
print(totale, addestrabili)
```

```uscita
97 97
```

## Elencare i parametri per nome {#modulo-named-parameters}
sintassi: for nome, p in modello.named_parameters(): …
cosa: Restituisce coppie `(nome, tensore)` con nomi come `0.weight` o `uscita.bias`: serve per ispezionare, congelare o dare tassi diversi.
cerca: named_parameters nomi parametri weight bias ispezionare congelare freeze requires_grad
livello: base

```python
from torch import nn

modello = nn.Sequential(nn.Linear(2, 3), nn.ReLU(), nn.Linear(3, 1))
for nome, p in modello.named_parameters():
    print(nome, tuple(p.shape))
```

```uscita
0.weight (3, 2)
0.bias (3,)
2.weight (1, 3)
2.bias (1,)
```

## Attraversare i sotto-moduli {#modulo-children-modules}
sintassi: modello.children() · modello.modules() · modello.named_modules()
cosa: `children()` dà i moduli di primo livello; `modules()` scende in profondità e include anche il modello stesso.
cerca: children modules named_modules sotto-moduli attraversare strati ispezionare apply
livello: medio

```python
from torch import nn

modello = nn.Sequential(nn.Linear(2, 3), nn.ReLU(), nn.Sequential(nn.Linear(3, 1)))
print(len(list(modello.children())), len(list(modello.modules())))
lineari = [m for m in modello.modules() if isinstance(m, nn.Linear)]
print(len(lineari))
```

```uscita
3 5
2
```

## Tenere più strati in una lista {#modulo-modulelist}
sintassi: nn.ModuleList([strato, …]) · nn.ModuleDict({nome: strato})
cosa: Una normale lista Python non registra gli strati (i loro pesi non vengono visti); `ModuleList` e `ModuleDict` sì.
cerca: ModuleList ModuleDict lista strati registrare parametri cicli for dinamica ParameterList
livello: medio

Se il modello non impara e `parameters()` è vuoto, di solito gli strati stanno in una lista Python.

```python
from torch import nn


class Pila(nn.Module):
    def __init__(self, n):
        super().__init__()
        self.strati = nn.ModuleList([nn.Linear(4, 4) for _ in range(n)])

    def forward(self, x):
        for strato in self.strati:
            x = strato(x).relu()
        return x


print(len(list(Pila(3).parameters())))
```

```uscita
6
```

## Creare un parametro proprio {#modulo-parameter}
sintassi: self.nome = nn.Parameter(tensore)
cosa: Avvolgere un tensore in `nn.Parameter` lo registra nel modulo: comparirà in `parameters()` e verrà addestrato.
cerca: nn.Parameter parametro addestrabile registrare tensore register_buffer buffer peso scalare
livello: medio

Per valori che il modello deve portarsi dietro ma non addestrare (medie, maschere) usa `register_buffer`.

```python
from torch import nn, tensor


class Scala(nn.Module):
    def __init__(self):
        super().__init__()
        self.fattore = nn.Parameter(tensor(2.0))
        self.register_buffer('offset', tensor(1.0))

    def forward(self, x):
        return x * self.fattore + self.offset


m = Scala()
print([n for n, _ in m.named_parameters()], m(tensor([1.0, 2.0])).tolist())
```

```uscita
['fattore'] [3.0, 5.0]
```

## Spegnere casualmente neuroni con Dropout {#modulo-dropout}
sintassi: nn.Dropout(p=0.5)
cosa: In addestramento azzera a caso una frazione `p` dei valori (scalando gli altri) per ridurre l’overfitting; in valutazione non fa niente.
cerca: dropout overfitting regolarizzazione p spegnere neuroni eval train BatchNorm
livello: base
vedi: pytorch.addestra-train-eval, pytorch.reg-rumore

Ricorda `modello.eval()` prima di valutare, altrimenti il dropout resta attivo.

```python
import torch
from torch import nn

d = nn.Dropout(p=0.5)
x = torch.ones(8)
d.train()
print(set(d(x).tolist()) <= {0.0, 2.0})
d.eval()
print(d(x).tolist())
```

```uscita
True
[1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0]
```

## Inizializzare i pesi {#modulo-init}
sintassi: nn.init.xavier_uniform_(strato.weight) · nn.init.zeros_(strato.bias)
cosa: Le funzioni di `nn.init` riscrivono i pesi sul posto con una distribuzione scelta; si applicano a tutta la rete con `modello.apply(funzione)`.
cerca: init inizializzazione pesi xavier kaiming normal_ zeros_ apply costante weight
concetto: ia.inizializza-pesi
livello: medio
vedi: pytorch.reg-init-kaiming, pytorch.reg-init-xavier

```python
import torch
from torch import nn


def inizializza(m):
    if isinstance(m, nn.Linear):
        nn.init.constant_(m.weight, 0.5)
        nn.init.zeros_(m.bias)


modello = nn.Sequential(nn.Linear(2, 2), nn.ReLU(), nn.Linear(2, 1))
modello.apply(inizializza)
print(modello[0].weight.tolist(), modello[2].bias.tolist())
```

```uscita
[[0.5, 0.5], [0.5, 0.5]] [0.0]
```

## Normalizzare le attivazioni {#modulo-normalizzazione}
sintassi: nn.BatchNorm1d(n) · nn.LayerNorm(n)
cosa: `LayerNorm` normalizza ogni esempio sulle sue caratteristiche; `BatchNorm1d` usa le statistiche del lotto e si comporta diversamente in `train` e `eval`.
cerca: BatchNorm LayerNorm normalizzazione batch norm layer norm train eval statistiche
livello: medio

`BatchNorm` non funziona bene con lotti di un esempio solo in addestramento.

```python
import torch
from torch import nn

x = torch.tensor([[1.0, 2.0, 3.0, 4.0], [10.0, 20.0, 30.0, 40.0]])
y = nn.LayerNorm(4)(x)
print(y.shape, y.mean(dim=1).abs().max().item() < 1e-6)
print(nn.BatchNorm1d(4).training)
```

```uscita
torch.Size([2, 4]) True
True
```

## Vedere la struttura di un modello {#modulo-stampa}
sintassi: print(modello)
cosa: Stampa gli strati in ordine, con nome e iperparametri di ciascuno: è il modo più rapido per controllare un’architettura.
cerca: print model summary struttura architettura repr strati stampare rete torchinfo
livello: base
vedi: pytorch.modulo-conta-parametri, pytorch.cnn-forma-rete

Mostra gli strati, non le forme dei dati: per quelle fai passare un esempio, come nella voce collegata.

```python
from torch import nn

modello = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 2))
print(modello)
print(modello[0].in_features, modello[2].out_features)
```

```uscita
Sequential(
  (0): Linear(in_features=4, out_features=8, bias=True)
  (1): ReLU()
  (2): Linear(in_features=8, out_features=2, bias=True)
)
4 2
```
