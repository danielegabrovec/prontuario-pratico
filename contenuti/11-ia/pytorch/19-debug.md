---
argomento: debug
titolo: Debug e problemi comuni
intro: Forme che non tornano, hook, gradienti nulli o esplosi, NaN e controlli per capire cosa non va.
---

## Leggere l’errore delle forme in un Linear {#debug-forme-linear}
sintassi: RuntimeError: mat1 and mat2 shapes cannot be multiplied (AxB and CxD)
cosa: L’ultima dimensione dell’ingresso deve essere uguale a `in_features`. L’errore mostra le due forme: `(2x3 and 4x1)` significa lotto 2 con 3 valori contro un `Linear(4, 1)`.
cerca: mat1 mat2 shapes cannot be multiplied in_features errore forma Linear RuntimeError dimensioni
concetto: ia.errore-forme
livello: base

Con le CNN la causa tipica è un `Flatten` che produce più (o meno) valori di quelli attesi.

```python
import torch
from torch import nn

try:
    nn.Linear(4, 1)(torch.ones(2, 3))
except RuntimeError as errore:
    print(str(errore).split(': ')[-1])
```

```uscita
mat1 and mat2 shapes cannot be multiplied (2x3 and 4x1)
```

## Spiare gli strati con forward hook {#debug-hook-forward}
sintassi: strato.register_forward_hook(funzione(modulo, ingresso, uscita))
cosa: Un hook è una funzione chiamata ogni volta che lo strato calcola: qui stampa la forma dell’uscita di ciascuno, senza toccare il codice del modello.
cerca: register_forward_hook hook forward ispezionare uscite intermedie attivazioni forma strati remove handle
concetto: ia.hook
livello: base

`register_forward_hook` restituisce una maniglia: chiama `.remove()` quando non serve più.

```python
import torch
from torch import nn

rete = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 2))


def stampa(modulo, ingresso, uscita):
    print(type(modulo).__name__, tuple(uscita.shape))


for strato in rete:
    strato.register_forward_hook(stampa)
rete(torch.randn(5, 4))
```

```uscita
Linear (5, 8)
ReLU (5, 8)
Linear (5, 2)
```

## Vedere il gradiente di un tensore intermedio {#debug-hook-gradiente}
sintassi: tensore.register_hook(funzione(grad))
cosa: Per un tensore che non è una foglia `.grad` resta vuoto; un hook sul tensore riceve il suo gradiente durante `backward()` e può stamparlo o modificarlo.
cerca: register_hook gradiente tensore intermedio retain_grad backward hook grad non foglia ispezionare
livello: medio

In alternativa chiama `y.retain_grad()` prima di `backward()` e leggi `y.grad`.

```python
import torch

x = torch.tensor([1.0, 2.0], requires_grad=True)
y = x * 3
y.register_hook(lambda g: print('gradiente di y:', g.tolist()))
(y ** 2).sum().backward()
print(x.grad.tolist())
```

```uscita
gradiente di y: [6.0, 12.0]
[18.0, 36.0]
```

## Guardare la norma dei gradienti {#debug-norme-gradienti}
sintassi: p.grad.norm() per ogni (nome, p) in modello.named_parameters()
cosa: Dopo `backward()` la norma del gradiente di ogni parametro dice se un blocco non impara (valori vicini a zero) o è instabile (valori enormi).
cerca: norma gradiente vanishing exploding gradient monitorare named_parameters grad norm diagnosi
livello: medio

Registrare queste norme a ogni epoca è il modo più rapido per diagnosticare un addestramento che non parte.

```python
import torch
from torch import nn

torch.manual_seed(0)
rete = nn.Sequential(nn.Linear(2, 4), nn.Tanh(), nn.Linear(4, 1))
rete(torch.randn(8, 2)).pow(2).mean().backward()
for nome, p in rete.named_parameters():
    print(nome, round(p.grad.norm().item(), 3))
```

```uscita
0.weight 0.32
0.bias 0.172
2.weight 0.364
2.bias 0.342
```

## Trovare i parametri senza gradiente {#debug-grad-none}
sintassi: [n for n, p in modello.named_parameters() if p.grad is None]
cosa: Se dopo `backward()` un parametro ha `grad` uguale a `None`, non ha contribuito alla perdita: strato non usato in `forward`, `detach()` di troppo o `requires_grad=False`.
cerca: grad None parametri non addestrati strato non usato detach requires_grad nessun gradiente
livello: medio

Un parametro con gradiente `None` non cambia mai, anche se l’ottimizzatore lo contiene.

```python
import torch
from torch import nn

rete = nn.ModuleDict({'usato': nn.Linear(2, 2), 'inutile': nn.Linear(2, 2)})
rete['usato'](torch.ones(1, 2)).sum().backward()
print([n for n, p in rete.named_parameters() if p.grad is None])
```

```uscita
['inutile.weight', 'inutile.bias']
```

## Scoprire dove nasce un NaN {#debug-detect-anomaly}
sintassi: with torch.autograd.set_detect_anomaly(True): …
cosa: In modalità «anomalia» `backward()` si ferma sulla prima operazione che produce NaN e indica quale funzione e quale riga del `forward` l’ha creata.
cerca: detect_anomaly set_detect_anomaly nan inf backward errore Function returned nan values debug autograd
concetto: ia.rileva-anomalie
livello: medio

Rallenta molto: usalo solo per cercare il problema, poi toglilo.

```python
import torch

x = torch.tensor(0.0, requires_grad=True)
with torch.autograd.set_detect_anomaly(True):
    try:
        (torch.sqrt(x) * 0).backward()
    except RuntimeError as errore:
        print(str(errore).split(' in its')[0])
```

```uscita
Function 'SqrtBackward0' returned nan values
```

## Controllare NaN e infiniti {#debug-nan-controllo}
sintassi: torch.isnan(x) · torch.isinf(x) · torch.isfinite(x) · torch.nan_to_num(x)
cosa: Le funzioni `isnan`, `isinf` e `isfinite` danno maschere booleane; `nan_to_num` sostituisce i valori anomali. Nel ciclo controlla `torch.isfinite(perdita)` per fermarti subito.
cerca: nan inf isnan isinf isfinite nan_to_num perdita non valida controllo valori mancanti
concetto: dati.valori-mancanti
livello: base

Un NaN nella perdita contagia tutti i pesi al primo `step()`.

```python
import torch

x = torch.tensor([1.0, float('nan'), float('inf')])
print(torch.isnan(x).tolist(), torch.isinf(x).tolist())
print(torch.nan_to_num(x, nan=0.0, posinf=9.0).tolist())
perdita = torch.tensor(float('nan'))
print(bool(torch.isfinite(perdita)))
```

```uscita
[False, True, False] [False, False, True]
[1.0, 0.0, 9.0]
False
```

## Evitare il logaritmo di zero {#debug-log-stabile}
sintassi: torch.log_softmax(x, dim) invece di torch.log(torch.softmax(x, dim))
cosa: Con punteggi grandi `softmax` arrotonda a 0 e `log(0)` vale `-inf`. Le funzioni composte (`log_softmax`, `cross_entropy`, `BCEWithLogitsLoss`) sono numericamente stabili.
cerca: log softmax stabilità numerica -inf log zero logsumexp BCEWithLogits nan perdita logit
livello: medio

Lo stesso vale per `sigmoid` seguita da `log`: usa `logsigmoid` o `BCEWithLogitsLoss`.

```python
import torch

punteggi = torch.tensor([1000.0, 0.0])
print(torch.log(torch.softmax(punteggi, dim=0)).tolist())
print(torch.log_softmax(punteggi, dim=0).tolist())
```

```uscita
[0.0, -inf]
[0.0, -1000.0]
```

## Riconoscere un tasso di apprendimento troppo alto {#debug-lr-alto}
sintassi: torch.optim.SGD(parametri, lr=…)
cosa: Con `lr` troppo grande la perdita non cala: oscilla e cresce fino a diventare enorme o `inf`. Se la perdita sale a ogni passo, riduci `lr` di un fattore 10.
cerca: learning rate troppo alto divergenza loss aumenta esplode perdita cresce inf oscilla
livello: base

```python
import torch
from torch import nn

torch.manual_seed(0)
x = torch.linspace(-1, 1, 20).unsqueeze(1)
y = 3 * x
for lr in (0.1, 3.0):
    m = nn.Linear(1, 1)
    ott = torch.optim.SGD(m.parameters(), lr=lr)
    for _ in range(20):
        ott.zero_grad()
        perdita = nn.functional.mse_loss(m(x), y)
        perdita.backward()
        ott.step()
    print(lr, perdita.item() < 1)
```

```uscita
0.1 True
3.0 False
```

## Far overfittare un piccolo lotto {#debug-overfit-lotto}
sintassi: ripeti addestramento su 8 esempi e controlla che la perdita arrivi quasi a 0
cosa: Prova di sanità: un modello e un ciclo corretti devono memorizzare pochi esempi. Se non ci riescono c’è un errore nel codice (perdita, etichette, ottimizzatore), non nei dati.
cerca: overfit single batch sanity check memorizzare piccolo lotto debug addestramento perdita non
livello: base

Fallo prima di lanciare un addestramento lungo.

```python
import torch
from torch import nn

torch.manual_seed(0)
x, y = torch.randn(8, 5), torch.randint(0, 3, (8,))
rete = nn.Sequential(nn.Linear(5, 32), nn.ReLU(), nn.Linear(32, 3))
ott = torch.optim.Adam(rete.parameters(), lr=0.05)
for _ in range(100):
    ott.zero_grad()
    perdita = nn.functional.cross_entropy(rete(x), y)
    perdita.backward()
    ott.step()
print(perdita.item() < 0.01)
```

```uscita
True
```

## Correggere il tipo delle etichette {#debug-dtype-etichette}
sintassi: etichette.long()
cosa: `cross_entropy` vuole indici di classe interi (`int64`); un tensore `float` come etichetta dà un errore sul tipo. Per `BCEWithLogitsLoss` invece le etichette devono essere `float`.
cerca: expected scalar type Long but found Float dtype etichette target cross_entropy long
livello: base

L’errore inverso («expected scalar type Float but found Long») compare con le etichette intere nelle perdite binarie.

```python
import torch
from torch.nn import functional as F

logit = torch.randn(3, 2)
etichette = torch.tensor([0.0, 1.0, 1.0])
try:
    F.cross_entropy(logit, etichette)
except RuntimeError as errore:
    print(type(errore).__name__, 'Long' in str(errore))
print(F.cross_entropy(logit, etichette.long()).dim())
```

```uscita
RuntimeError True
0
```

## Non accumulare la perdita come tensore {#debug-accumula-perdita}
sintassi: totale += perdita.item()
cosa: Sommare i tensori di perdita mantiene vivo il grafo di tutti i passi e la memoria cresce a ogni iterazione. Per i totali da stampare usa `.item()` (o `.detach()`).
cerca: memory leak accumulare perdita item detach out of memory grafo totale loss
livello: medio

```python
import torch

w = torch.ones(1, requires_grad=True)
totale_sbagliato = 0
totale = 0.0
for _ in range(3):
    perdita = (w * 2).sum()
    totale_sbagliato = totale_sbagliato + perdita
    totale += perdita.item()
print(totale_sbagliato.requires_grad, totale)
```

```uscita
True 6.0
```

## Verificare un gradiente scritto a mano {#debug-gradcheck}
sintassi: torch.autograd.gradcheck(funzione, (ingresso,))
cosa: Confronta il gradiente calcolato con quello numerico (differenze finite) e dà `True` se coincidono. Serve per controllare funzioni `autograd` personalizzate.
cerca: gradcheck gradiente numerico differenze finite verifica backward autograd Function custom test
livello: avanzato

Richiede tensori in `double` con `requires_grad=True`: in `float32` il confronto è troppo impreciso.

```python
import torch

x = torch.randn(4, dtype=torch.double, requires_grad=True)
print(torch.autograd.gradcheck(lambda t: (t ** 3).sum(), (x,)))
```

```uscita
True
```
