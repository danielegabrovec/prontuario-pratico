---
argomento: transfer-learning
titolo: Transfer learning con torchvision
intro: Modelli di torchvision, congelare i parametri, sostituire la testa e fare fine-tuning.
---

## Creare un modello di torchvision {#tl-modello}
sintassi: torchvision.models.resnet18(weights=None)
cosa: `torchvision.models` contiene architetture classiche già scritte (ResNet, MobileNet, EfficientNet…). Con `weights=None` i pesi sono casuali: nessun download.
cerca: torchvision models resnet18 resnet50 architettura pronta weights None fc 1000 classi imagenet
concetto: ia.modello-pronto
livello: base

Nei tuoi esempi di prova usa `weights=None`; per i pesi veri vedi la voce successiva.

```python
from torchvision import models

modello = models.resnet18(weights=None)
print(sum(p.numel() for p in modello.parameters()))
print(modello.fc)
```

```uscita
11689512
Linear(in_features=512, out_features=1000, bias=True)
```

## Caricare i pesi preaddestrati {#tl-pesi-preaddestrati}
sintassi: models.resnet18(weights=models.ResNet18_Weights.DEFAULT)
cosa: Con un valore dell’enum `Weights` il modello scarica (la prima volta) i pesi addestrati su ImageNet e li tiene in cache; `DEFAULT` sceglie i migliori disponibili.
cerca: weights DEFAULT IMAGENET1K_V1 pretrained preaddestrato scaricare pesi cache torch hub ResNet18_Weights
prova: doc
livello: base
vedi: pytorch.tl-trasformazioni-pesi, pytorch.tl-modello

Serve la rete la prima volta. Il vecchio argomento `pretrained=True` è deprecato: dà un avviso e si comporta come `ResNet18_Weights.IMAGENET1K_V1`.

```python
from torchvision import models

pesi = models.ResNet18_Weights.DEFAULT
modello = models.resnet18(weights=pesi)
modello.eval()
print(pesi.meta['categories'][:3])
```

## Congelare i parametri {#tl-congela}
sintassi: for p in modello.parameters(): p.requires_grad = False
cosa: I parametri congelati non ricevono gradiente e non cambiano: il modello preaddestrato resta com’è e si addestra solo la parte nuova.
cerca: congelare freeze requires_grad_ backbone non addestrare feature extractor parametri bloccati
concetto: ia.congela
livello: base

Per tutto il modello puoi scrivere anche `modello.requires_grad_(False)`.

```python
from torchvision import models

modello = models.resnet18(weights=None)
for p in modello.parameters():
    p.requires_grad = False
print(sum(p.numel() for p in modello.parameters() if p.requires_grad))
```

```uscita
0
```

## Sostituire la testa del modello {#tl-sostituisci-testa}
sintassi: modello.fc = nn.Linear(modello.fc.in_features, n_classi)
cosa: L’ultimo strato di un modello per 1000 classi si rimpiazza con uno nuovo per le tue classi: il nuovo strato nasce con `requires_grad=True`, anche se il resto è congelato.
cerca: sostituire testa head fc classi nuove num_classes cambiare ultimo strato classificatore in_features
concetto: ia.sostituisci-testa
livello: base

Il nome dell’ultimo strato cambia da modello a modello (`fc`, `classifier`, `heads`).

```python
import torch
from torch import nn
from torchvision import models

modello = models.resnet18(weights=None).requires_grad_(False)
modello.fc = nn.Linear(modello.fc.in_features, 5)
print([n for n, p in modello.named_parameters() if p.requires_grad])
print(modello(torch.randn(2, 3, 64, 64)).shape)
```

```uscita
['fc.weight', 'fc.bias']
torch.Size([2, 5])
```

## Addestrare solo la testa {#tl-addestra-testa}
sintassi: torch.optim.Adam(modello.fc.parameters(), lr=0.01)
cosa: Si passa all’ottimizzatore solo la testa e il modello resta in `eval()`: il resto non cambia. Il ciclo è quello di sempre.
cerca: addestrare testa feature extraction transfer learning ciclo ottimizzatore solo fc backbone fisso
livello: base

Qui i dati sono casuali: serve solo a mostrare che il corpo non si muove.

```python
import torch
from torch import nn
from torchvision import models
torch.manual_seed(0)
modello = models.resnet18(weights=None).requires_grad_(False)
modello.fc = nn.Linear(512, 3)
conv = modello.layer1[0].conv1.weight.clone()
x, y = torch.randn(8, 3, 32, 32), torch.randint(0, 3, (8,))
ott = torch.optim.Adam(modello.fc.parameters(), lr=0.01)
modello.eval()
for _ in range(3):
    ott.zero_grad()
    nn.functional.cross_entropy(modello(x), y).backward()
    ott.step()
print(torch.equal(conv, modello.layer1[0].conv1.weight))
```

```uscita
True
```

## Tenere ferma la BatchNorm del corpo congelato {#tl-batchnorm-congelata}
sintassi: modello.eval() · for m in modello.modules(): if isinstance(m, nn.BatchNorm2d): m.eval()
cosa: `requires_grad=False` non è sufficiente: in modalità `train()` la `BatchNorm` aggiorna comunque medie e varianze. Per congelarla davvero tienila in `eval()`.
cerca: BatchNorm congelata running_mean eval train freeze statistiche fine tuning batchnorm trap
livello: medio

Dopo ogni `modello.train()` rimetti in `eval()` le BatchNorm del corpo.

```python
import torch
from torchvision import models

modello = models.resnet18(weights=None).requires_grad_(False)
x = torch.randn(4, 3, 32, 32)
prima = modello.bn1.running_mean.clone()
modello.eval()
modello(x)
print(torch.equal(prima, modello.bn1.running_mean))
modello.train()
modello(x)
print(torch.equal(prima, modello.bn1.running_mean))
```

```uscita
True
False
```

## Estrarre i vettori di caratteristiche {#tl-estrai-feature}
sintassi: modello.fc = nn.Identity()
cosa: Sostituendo la testa con `Identity` il modello restituisce il vettore prima della classificazione (512 valori per ResNet18): puoi darlo a un altro classificatore o confrontarlo tra immagini.
cerca: feature extraction embedding immagine Identity vettore caratteristiche similarità ricerca immagini 512
livello: medio

```python
import torch
from torch import nn
from torchvision import models

modello = models.resnet18(weights=None)
modello.fc = nn.Identity()
modello.eval()
with torch.inference_mode():
    print(modello(torch.randn(4, 3, 64, 64)).shape)
```

```uscita
torch.Size([4, 512])
```

## Dare un lr più basso al corpo preaddestrato {#tl-gruppi-lr}
sintassi: torch.optim.AdamW([{'params': corpo, 'lr': 1e-5}, {'params': testa, 'lr': 1e-3}])
cosa: Nel fine-tuning il corpo preaddestrato si ritocca con un `lr` piccolo e la testa nuova con uno più grande: si passano all’ottimizzatore due gruppi di parametri.
cerca: fine-tuning param_groups lr differenziato learning rate testa corpo AdamW gruppi parametri
livello: medio

```python
import torch
from torch import nn
from torchvision import models

modello = models.resnet18(weights=None)
modello.fc = nn.Linear(512, 5)
testa = list(modello.fc.parameters())
ids = {id(p) for p in testa}
corpo = [p for p in modello.parameters() if id(p) not in ids]
ott = torch.optim.AdamW([{'params': corpo, 'lr': 1e-5}, {'params': testa, 'lr': 1e-3}])
print([g['lr'] for g in ott.param_groups])
```

```uscita
[1e-05, 0.001]
```

## Sbloccare gli ultimi blocchi {#tl-sblocca}
sintassi: modello.layer4.requires_grad_(True)
cosa: Dopo aver addestrato la testa puoi riattivare i gradienti degli ultimi blocchi, che hanno caratteristiche più specifiche, e continuare con `lr` basso.
cerca: sbloccare unfreeze layer4 fine tuning ultimi strati requires_grad_ scongelare blocchi graduale
livello: medio

Più dati hai, più strati conviene sbloccare.

```python
from torch import nn
from torchvision import models

modello = models.resnet18(weights=None).requires_grad_(False)
modello.fc = nn.Linear(512, 5)
modello.layer4.requires_grad_(True)
attivi = {n.split('.')[0] for n, p in modello.named_parameters() if p.requires_grad}
print(sorted(attivi))
```

```uscita
['fc', 'layer4']
```

## Preparare le immagini come il modello vuole {#tl-trasformazioni-pesi}
sintassi: pesi.transforms()
cosa: Ogni enum di pesi conosce la preparazione usata nell’addestramento (ridimensionamento, ritaglio, media e deviazione): `transforms()` la restituisce già pronta.
cerca: weights transforms preprocessing resize crop normalize mean std imagenet 224 preparare immagini
livello: medio

Si legge senza scaricare nulla: i pesi veri servono solo al modello.

```python
from torchvision import models

t = models.ResNet18_Weights.DEFAULT.transforms()
print(t.resize_size, t.crop_size)
print(t.mean, t.std)
```

```uscita
[256] [224]
[0.485, 0.456, 0.406] [0.229, 0.224, 0.225]
```

## Cambiare la testa di altri modelli {#tl-altri-modelli}
sintassi: modello.classifier[-1] = nn.Linear(modello.classifier[-1].in_features, n)
cosa: Nei modelli leggeri (MobileNet, EfficientNet) l’ultimo strato sta in `classifier[-1]`; in ResNet è `fc`. `models.list_models()` elenca tutto ciò che c’è.
cerca: mobilenet_v3_small efficientnet_b0 classifier list_models testa altri modelli leggeri head
livello: medio

```python
from torch import nn
from torchvision import models

print(len(models.list_models()) > 50)
for costruttore in (models.mobilenet_v3_small, models.efficientnet_b0):
    modello = costruttore(weights=None)
    modello.classifier[-1] = nn.Linear(modello.classifier[-1].in_features, 5)
    print(type(modello).__name__, modello.classifier[-1].out_features)
```

```uscita
True
MobileNetV3 5
EfficientNet 5
```
