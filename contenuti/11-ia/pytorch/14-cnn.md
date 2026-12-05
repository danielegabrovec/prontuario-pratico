---
argomento: cnn
titolo: Reti convoluzionali per immagini
intro: Conv2d, pooling, normalizzazione, calcolo delle forme e una rete completa per immagini piccole.
---

## Applicare una convoluzione 2D {#cnn-conv2d}
sintassi: nn.Conv2d(canali_ingresso, canali_uscita, kernel_size)
cosa: Fa scorrere su un’immagine tanti piccoli filtri appresi; l’ingresso ha forma `(lotto, canali, altezza, larghezza)`.
cerca: Conv2d convoluzione filtro kernel canali immagine NCHW feature map
concetto: ia.convoluzione
livello: base

Un’immagine singola va portata a 4 dimensioni con `unsqueeze(0)`.

```python
import torch
from torch import nn

immagini = torch.randn(8, 3, 32, 32)
conv = nn.Conv2d(in_channels=3, out_channels=16, kernel_size=3)
print(conv(immagini).shape)
```

```uscita
torch.Size([8, 16, 30, 30])
```

## Calcolare la forma dell’uscita {#cnn-forma-uscita}
sintassi: uscita = (ingresso + 2 * padding - kernel) // stride + 1
cosa: Per ogni lato la convoluzione produce `(L + 2p - k) // s + 1` posizioni: serve per dimensionare lo strato `Linear` che segue.
cerca: formula dimensione output convoluzione calcolo forme shape mismatch dimensioni feature map
livello: base

La formula vale anche per il pooling, con `k` pari alla finestra.

```python
import torch
from torch import nn


def uscita(L, k, p=0, s=1):
    return (L + 2 * p - k) // s + 1


conv = nn.Conv2d(1, 4, kernel_size=5, stride=2, padding=1)
vera = conv(torch.zeros(1, 1, 28, 28)).shape[-1]
print(vera, uscita(28, 5, p=1, s=2))
```

```uscita
13 13
```

## Impostare padding e stride {#cnn-padding-stride}
sintassi: nn.Conv2d(i, o, 3, stride=2, padding=1) · padding='same'
cosa: `padding` aggiunge bordi di zeri; `stride` salta posizioni e riduce la dimensione. Con `padding='same'` (e stride 1) l’uscita ha la stessa dimensione dell’ingresso.
cerca: padding same valid stride passo bordo zero padding dilation dimensione conservare
livello: base

`padding='same'` non è ammesso con `stride` maggiore di 1.

```python
import torch
from torch import nn

x = torch.zeros(1, 1, 10, 10)
print(nn.Conv2d(1, 1, 3)(x).shape[-1])
print(nn.Conv2d(1, 1, 3, padding=1)(x).shape[-1])
print(nn.Conv2d(1, 1, 3, padding='same')(x).shape[-1])
print(nn.Conv2d(1, 1, 3, stride=2, padding=1)(x).shape[-1])
```

```uscita
8
10
10
5
```

## Ridurre l’immagine con il max pooling {#cnn-pooling}
sintassi: nn.MaxPool2d(kernel_size, stride=None)
cosa: Divide l’immagine in finestre e tiene il valore massimo di ciascuna; con finestra 2 dimezza altezza e larghezza. Non ha parametri da addestrare.
cerca: MaxPool2d AvgPool2d pooling sottocampionamento downsampling finestra massimo media
concetto: ia.pooling
livello: base

`AvgPool2d` calcola invece la media di ogni finestra.

```python
import torch
from torch import nn

x = torch.tensor([[1.0, 2.0, 5.0, 0.0],
                  [3.0, 4.0, 1.0, 1.0],
                  [0.0, 0.0, 2.0, 2.0],
                  [1.0, 0.0, 2.0, 8.0]]).view(1, 1, 4, 4)
print(nn.MaxPool2d(2)(x).squeeze().tolist())
print(nn.AvgPool2d(2)(x).squeeze().tolist())
```

```uscita
[[4.0, 5.0], [1.0, 8.0]]
[[2.5, 1.75], [0.25, 3.5]]
```

## Fissare la dimensione con il pooling adattivo {#cnn-adaptive-pool}
sintassi: nn.AdaptiveAvgPool2d((altezza, larghezza))
cosa: Porta l’uscita a una dimensione fissa qualunque sia quella dell’ingresso: la rete accetta immagini di misure diverse e `Linear` riceve sempre lo stesso numero di valori.
cerca: AdaptiveAvgPool2d AdaptiveMaxPool2d global average pooling dimensione variabile output_size fissa
livello: medio

Con `(1, 1)` è il «global average pooling»: un valore per canale.

```python
import torch
from torch import nn

gap = nn.AdaptiveAvgPool2d((1, 1))
for lato in (16, 40):
    mappe = torch.randn(2, 8, lato, lato)
    print(gap(mappe).flatten(1).shape)
```

```uscita
torch.Size([2, 8])
torch.Size([2, 8])
```

## Normalizzare i canali con BatchNorm2d {#cnn-batchnorm2d}
sintassi: nn.BatchNorm2d(num_canali)
cosa: Normalizza ogni canale con media e varianza del lotto, poi le riscala con due parametri appresi. In `eval()` usa invece le statistiche accumulate durante l’addestramento.
cerca: BatchNorm2d batch norm normalizzazione canali running_mean running_var momentum eval train
concetto: ia.normalizza-lotto
livello: medio

Si mette di solito tra `Conv2d` e `ReLU`; il `bias` della convoluzione allora è inutile (`bias=False`).

```python
import torch
from torch import nn

torch.manual_seed(0)
bn = nn.BatchNorm2d(3)
x = torch.randn(16, 3, 8, 8) * 5 + 10
y = bn(x)
print(abs(y.mean().item()) < 1e-4, round(y.std().item(), 2))
print(bn.running_mean.shape, bn.num_batches_tracked.item())
```

```uscita
True 1.0
torch.Size([3]) 1
```

## Passare dalle mappe allo strato lineare {#cnn-flatten}
sintassi: nn.Flatten() · tensore.flatten(1)
cosa: `Flatten` mette in fila canali, altezza e larghezza di ogni esempio (lasciando intatta la dimensione del lotto): il risultato è l’ingresso di `nn.Linear`.
cerca: Flatten appiattire view reshape Linear mat1 mat2 shapes cannot be multiplied in_features
livello: base

Il numero di ingressi di `Linear` è `canali * altezza * larghezza` dell’ultima mappa.

```python
import torch
from torch import nn

mappe = torch.randn(5, 4, 3, 3)
piatte = nn.Flatten()(mappe)
print(piatte.shape)
print(nn.Linear(4 * 3 * 3, 10)(piatte).shape)
```

```uscita
torch.Size([5, 36])
torch.Size([5, 10])
```

## Seguire le forme dentro una rete {#cnn-forma-rete}
sintassi: for strato in rete: x = strato(x); print(x.shape)
cosa: Per scoprire quanti ingressi vuole il primo `Linear`, fai passare un’immagine finta e stampa la forma dopo ogni strato.
cerca: shape tracing dimensioni strati Sequential debug forme in_features calcolare dimensione flatten
livello: medio

```python
import torch
from torch import nn

rete = nn.Sequential(
    nn.Conv2d(1, 8, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Conv2d(8, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Flatten(),
)
x = torch.zeros(1, 1, 28, 28)
for strato in rete:
    x = strato(x)
    print(type(strato).__name__, tuple(x.shape))
```

```uscita
Conv2d (1, 8, 28, 28)
ReLU (1, 8, 28, 28)
MaxPool2d (1, 8, 14, 14)
Conv2d (1, 16, 14, 14)
ReLU (1, 16, 14, 14)
MaxPool2d (1, 16, 7, 7)
Flatten (1, 784)
```

## Addestrare una CNN su immagini sintetiche {#cnn-addestra-sintetiche}
sintassi: nn.Sequential(Conv2d, ReLU, MaxPool2d, Flatten, Linear)
cosa: Una rete minima distingue immagini 8x8 con una riga orizzontale (classe 0) da quelle con una colonna verticale (classe 1), disegnate in posizione casuale con un po’ di rumore.
cerca: CNN addestramento immagini sintetiche classificazione esempio completo righe colonne rumore
livello: medio

I dati sono generati nel codice: nessun dataset da scaricare.

```python
import torch
from torch import nn
torch.manual_seed(0)
y = torch.randint(0, 2, (64,))
p = torch.randint(0, 8, (64, 1, 1))
r, c = torch.arange(8).view(1, 8, 1), torch.arange(8).view(1, 1, 8)
x = torch.where(y.view(-1, 1, 1) == 0, r == p, c == p).float().unsqueeze(1)
x += 0.1 * torch.randn_like(x)
rete = nn.Sequential(nn.Conv2d(1, 4, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Flatten(), nn.Linear(64, 2))
ott = torch.optim.Adam(rete.parameters(), lr=0.01)
for _ in range(40):
    ott.zero_grad()
    nn.functional.cross_entropy(rete(x), y).backward()
    ott.step()
print((rete(x).argmax(1) == y).float().mean().item() > 0.9)
```

```uscita
True
```

## Applicare un filtro scelto a mano {#cnn-filtro-manuale}
sintassi: torch.nn.functional.conv2d(immagine, kernel, padding=0)
cosa: `F.conv2d` applica un kernel che dai tu, senza strato da addestrare: per esempio per trovare i bordi verticali.
cerca: conv2d functional kernel sobel bordi edge detection filtro manuale pesi fissi
livello: medio

Il kernel ha forma `(canali_uscita, canali_ingresso, k, k)`. Non viene ribaltato: è una correlazione, come in `nn.Conv2d`.

```python
import torch
from torch.nn import functional as F

img = torch.zeros(1, 1, 4, 4)
img[..., 2:] = 1.0
sobel = torch.tensor([[-1.0, 0.0, 1.0]] * 3).view(1, 1, 3, 3)
print(F.conv2d(img, sobel).squeeze().tolist())
```

```uscita
[[3.0, 3.0], [3.0, 3.0]]
```

## Ingrandire le mappe con la convoluzione trasposta {#cnn-conv-trasposta}
sintassi: nn.ConvTranspose2d(i, o, kernel_size, stride=2) · nn.Upsample(scale_factor=2)
cosa: `ConvTranspose2d` fa l’operazione inversa della convoluzione per aumentare la risoluzione con filtri appresi; `Upsample` ingrandisce senza parametri (interpolazione).
cerca: ConvTranspose2d deconvoluzione upsampling Upsample interpolate autoencoder segmentazione ingrandire
livello: avanzato

```python
import torch
from torch import nn

x = torch.randn(1, 8, 7, 7)
su = nn.ConvTranspose2d(8, 4, kernel_size=2, stride=2)
print(su(x).shape)
print(nn.Upsample(scale_factor=2, mode='nearest')(x).shape)
```

```uscita
torch.Size([1, 4, 14, 14])
torch.Size([1, 8, 14, 14])
```

## Contare i parametri di una convoluzione {#cnn-parametri}
sintassi: parametri = uscita * ingresso * k * k + uscita
cosa: Una `Conv2d` ha `canali_uscita * canali_ingresso * k * k` pesi più un bias per canale in uscita: non dipendono dalla dimensione dell’immagine.
cerca: numero parametri conv2d pesi conteggio dimensione modello numel confronto linear
livello: base

Per questo le CNN hanno molti meno parametri di un `Linear` sulla stessa immagine.

```python
from torch import nn

conv = nn.Conv2d(3, 16, kernel_size=3)
print(sum(p.numel() for p in conv.parameters()), 16 * 3 * 3 * 3 + 16)
linear = nn.Linear(3 * 32 * 32, 16)
print(sum(p.numel() for p in linear.parameters()))
```

```uscita
448 448
49168
```

## Usare convoluzioni 1x1 e per canale {#cnn-1x1-gruppi}
sintassi: nn.Conv2d(i, o, 1) · nn.Conv2d(c, c, 3, groups=c)
cosa: Con `kernel_size=1` si mescolano i canali senza guardare i vicini; con `groups=c` ogni canale ha il suo filtro («depthwise»), con molti meno parametri.
cerca: conv 1x1 pointwise depthwise groups separabile mobilenet riduzione canali parametri
livello: avanzato

Depthwise seguita da 1x1 è la convoluzione «separabile» delle reti leggere.

```python
from torch import nn

normale = nn.Conv2d(32, 32, 3)
depth = nn.Conv2d(32, 32, 3, groups=32)
punto = nn.Conv2d(32, 64, 1)
conta = lambda m: sum(p.numel() for p in m.parameters())
print(conta(normale), conta(depth), conta(punto))
```

```uscita
9248 320 2112
```

## Convolvere sequenze con Conv1d {#cnn-conv1d}
sintassi: nn.Conv1d(canali_ingresso, canali_uscita, kernel_size)
cosa: Come `Conv2d` ma su una sola dimensione: segnali, audio, serie temporali. L’ingresso ha forma `(lotto, canali, lunghezza)`.
cerca: Conv1d convoluzione 1D serie temporali segnale audio sequenza testo kernel lunghezza
livello: medio

```python
import torch
from torch import nn

segnale = torch.randn(4, 2, 100)
conv = nn.Conv1d(2, 8, kernel_size=5, padding=2)
print(conv(segnale).shape)
print(nn.MaxPool1d(4)(conv(segnale)).shape)
```

```uscita
torch.Size([4, 8, 100])
torch.Size([4, 8, 25])
```

## Scrivere un blocco residuo (skip connection) {#cnn-blocco-residuo}
sintassi: return torch.relu(x + self.corpo(x))
cosa: Somma l’ingresso all’uscita dei filtri: il gradiente passa anche dalla scorciatoia e le reti profonde si addestrano meglio. È il mattone delle ResNet.
cerca: residual block skip connection ResNet scorciatoia somma identità connessione residua
livello: medio
vedi: pytorch.cnn-1x1-gruppi, pytorch.cnn-batchnorm2d

Ingresso e uscita devono avere la stessa forma; se cambiano i canali, la scorciatoia vuole una convoluzione 1x1.

```python
import torch
from torch import nn


class Residuo(nn.Module):
    def __init__(self, c):
        super().__init__()
        self.conv1 = nn.Conv2d(c, c, 3, padding=1)
        self.conv2 = nn.Conv2d(c, c, 3, padding=1)

    def forward(self, x):
        return torch.relu(x + self.conv2(torch.relu(self.conv1(x))))


print(Residuo(8)(torch.randn(2, 8, 16, 16)).shape)
```

```uscita
torch.Size([2, 8, 16, 16])
```
