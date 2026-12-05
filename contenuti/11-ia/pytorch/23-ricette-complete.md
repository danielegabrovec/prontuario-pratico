---
argomento: ricette-complete
titolo: Ricette complete di addestramento
intro: Regressione con più ingressi, addestramento con validazione, inferenza su dati nuovi, matrice di confusione e classificazione di sequenze.
---

## Addestrare una regressione con più ingressi {#ricetta-regressione-multipla}
tipo: ricetta
cosa: Predice un numero da tre caratteristiche con scale diverse: standardizza con le statistiche dell’addestramento, addestra a mini-lotti, misura R² sulla validazione e torna ai coefficienti originali.
cerca: regressione lineare multipla standardizzare R2 coefficienti validazione mini-batch esempio completo
livello: medio
vedi: pytorch.addestra-ciclo, pytorch.trasf-standardizza, pytorch.dati-dataloader, pytorch.ricetta-minimi-quadrati

### 1. Creare i dati
cosa: Tre caratteristiche con medie e scale molto diverse; il bersaglio è una combinazione lineare con un po’ di rumore.

```python
vere = torch.tensor([2.0, -3.0, 0.5])
x = torch.randn(300, 3) * torch.tensor([1.0, 5.0, 10.0]) + torch.tensor([0.0, 3.0, -2.0])
y = (x @ vere + 4 + 0.1 * torch.randn(300)).unsqueeze(1)
```

### 2. Dividere e standardizzare
cosa: Media e deviazione si calcolano solo sull’addestramento e si applicano a tutti: così la validazione non «sbircia».

```python
ordine = torch.randperm(300)
ia, iv = ordine[:240], ordine[240:]
media, dev = x[ia].mean(dim=0), x[ia].std(dim=0)
xs = (x - media) / dev
```

### 3. Addestrare a mini-lotti
cosa: Un solo strato `Linear(3, 1)`, perdita MSE e `Adam`; un `DataLoader` mescola i dati a ogni epoca.

```python
caricatore = DataLoader(TensorDataset(xs[ia], y[ia]), batch_size=32, shuffle=True)
modello = nn.Linear(3, 1)
ott = torch.optim.Adam(modello.parameters(), lr=0.1)
for epoca in range(100):
    for xb, yb in caricatore:
        ott.zero_grad()
        nn.functional.mse_loss(modello(xb), yb).backward()
        ott.step()
```

### 4. Misurare con R² e tornare alla scala originale
cosa: R² vale 1 se il modello spiega tutta la varianza. I coefficienti si riportano alle unità originali dividendo per la deviazione e correggendo il bias.

```python
with torch.no_grad():
    prev = modello(xs[iv])
r2 = 1 - ((prev - y[iv]) ** 2).sum() / ((y[iv] - y[iv].mean()) ** 2).sum()
w = modello.weight.detach().squeeze() / dev
b = modello.bias.item() - (w * media).sum().item()
```

### Completo

```python
import torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset

torch.manual_seed(0)
vere = torch.tensor([2.0, -3.0, 0.5])
x = torch.randn(300, 3) * torch.tensor([1.0, 5.0, 10.0]) + torch.tensor([0.0, 3.0, -2.0])
y = (x @ vere + 4 + 0.1 * torch.randn(300)).unsqueeze(1)

ordine = torch.randperm(300)
ia, iv = ordine[:240], ordine[240:]
media, dev = x[ia].mean(dim=0), x[ia].std(dim=0)
xs = (x - media) / dev

caricatore = DataLoader(TensorDataset(xs[ia], y[ia]), batch_size=32, shuffle=True)
modello = nn.Linear(3, 1)
ott = torch.optim.Adam(modello.parameters(), lr=0.1)
for epoca in range(100):
    for xb, yb in caricatore:
        ott.zero_grad()
        nn.functional.mse_loss(modello(xb), yb).backward()
        ott.step()

modello.eval()
with torch.no_grad():
    prev = modello(xs[iv])
r2 = 1 - ((prev - y[iv]) ** 2).sum() / ((y[iv] - y[iv].mean()) ** 2).sum()

w = modello.weight.detach().squeeze() / dev
b = modello.bias.item() - (w * media).sum().item()
print('R2', round(r2.item(), 3))
print('coefficienti', [round(v, 1) for v in w.tolist()], 'bias', round(b, 1))
```

```uscita
R2 1.0
coefficienti [2.0, -3.0, 0.5] bias 4.0
```

## Addestrare con validazione e arresto anticipato {#ricetta-validazione-early-stopping}
tipo: ricetta
cosa: Con pochi esempi il modello impara a memoria: controlli la perdita di validazione, riduci il learning rate se ristagna, ti fermi in tempo e ripristini i pesi migliori.
cerca: validazione early stopping scheduler ReduceLROnPlateau overfitting pesi migliori test finale training loop
livello: medio
vedi: pytorch.reg-early-stopping-pesi, pytorch.reg-scheduler-plateau, pytorch.addestra-early-stopping

### 1. Tre insiemi di dati
cosa: Addestramento (piccolo, per vedere l’overfitting), validazione (per decidere quando fermarsi) e test (usato una sola volta alla fine).

```python
x = torch.randn(260, 20)
y = (x[:, 0] + x[:, 1] + 0.8 * torch.randn(260) > 0).long()
xa, ya, xv, yv, xt, yt = x[:60], y[:60], x[60:160], y[60:160], x[160:], y[160:]
```

### 2. Una funzione per valutare
cosa: Mette il modello in `eval()`, calcola senza gradienti e lo rimette in `train()`; restituisce perdita e accuratezza.

```python
def valuta(xs, ys):
    modello.eval()
    with torch.no_grad():
        logit = modello(xs)
    modello.train()
    return nn.functional.cross_entropy(logit, ys).item(), (logit.argmax(1) == ys).float().mean().item()
```

### 3. Il ciclo con arresto anticipato
cosa: A ogni epoca si guarda la perdita di validazione: se migliora si copiano i pesi, altrimenti si conta l’attesa. Lo scheduler riceve la stessa perdita.

```python
if perdita_v < migliore - 1e-4:
    migliore, attesa, pesi = perdita_v, 0, copy.deepcopy(modello.state_dict())
else:
    attesa += 1
```

### 4. Ripristinare e provare sul test
cosa: Alla fine si caricano i pesi dell’epoca migliore, non quelli dell’ultima, e si misura l’accuratezza sul test.

```python
modello.load_state_dict(pesi)
_, accuratezza = valuta(xt, yt)
```

### Completo

```python
import copy
import torch
from torch import nn

torch.manual_seed(0)
x = torch.randn(260, 20)
y = (x[:, 0] + x[:, 1] + 0.8 * torch.randn(260) > 0).long()
xa, ya, xv, yv, xt, yt = x[:60], y[:60], x[60:160], y[60:160], x[160:], y[160:]

modello = nn.Sequential(nn.Linear(20, 64), nn.ReLU(), nn.Linear(64, 2))
ott = torch.optim.Adam(modello.parameters(), lr=0.01)
scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(ott, factor=0.5, patience=5)


def valuta(xs, ys):
    modello.eval()
    with torch.no_grad():
        logit = modello(xs)
    modello.train()
    return nn.functional.cross_entropy(logit, ys).item(), (logit.argmax(1) == ys).float().mean().item()


migliore, attesa, pesi, migliore_epoca = float('inf'), 0, None, 0
for epoca in range(300):
    ott.zero_grad()
    nn.functional.cross_entropy(modello(xa), ya).backward()
    ott.step()
    perdita_v, _ = valuta(xv, yv)
    scheduler.step(perdita_v)
    if perdita_v < migliore - 1e-4:
        migliore, attesa, pesi, migliore_epoca = perdita_v, 0, copy.deepcopy(modello.state_dict()), epoca
    else:
        attesa += 1
    if attesa >= 15:
        break

modello.load_state_dict(pesi)
_, accuratezza = valuta(xt, yt)
print('fermato prima della fine:', epoca < 299, '| migliore prima dello stop:', migliore_epoca < epoca)
print('accuratezza sul test:', round(accuratezza, 2))
```

```uscita
fermato prima della fine: True | migliore prima dello stop: True
accuratezza sul test: 0.71
```

## Prevedere su dati nuovi da un modello salvato {#ricetta-inferenza-nuovi-dati}
tipo: ricetta
cosa: Salvi pesi, statistiche e nomi delle classi in un file; poi ricostruisci il modello, standardizzi i dati nuovi allo stesso modo e leggi classe e probabilità.
cerca: inferenza predizione dati nuovi caricare checkpoint modello salvato softmax standardizzazione produzione
livello: medio
vedi: pytorch.salva-checkpoint, pytorch.salva-carica-pesi, pytorch.ricetta-prevedi

### 1. Addestrare e salvare tutto ciò che serve
cosa: Oltre ai pesi si salvano media e deviazione usate per standardizzare e i nomi delle classi: senza, in produzione non si possono riprodurre gli stessi ingressi.

```python
torch.save({'modello': modello.state_dict(), 'media': media, 'dev': dev, 'classi': classi}, 'classificatore.pt')
```

### 2. Ricostruire il modello
cosa: Si crea la stessa architettura, si carica lo `state_dict` con `weights_only=True` e si passa in `eval()`.

```python
ck = torch.load('classificatore.pt', weights_only=True)
nuovo = nn.Sequential(nn.Linear(2, 16), nn.ReLU(), nn.Linear(16, 3))
nuovo.load_state_dict(ck['modello'])
nuovo.eval()
```

### 3. Standardizzare e prevedere
cosa: I punti nuovi si standardizzano con le statistiche salvate; `softmax` trasforma i punteggi in probabilità.

```python
with torch.inference_mode():
    prob = torch.softmax(nuovo((punti - ck['media']) / ck['dev']), dim=1)
```

### Completo

```python
import torch
from torch import nn

torch.manual_seed(0)
classi = ['bassa', 'media', 'alta']
centri = torch.tensor([[10.0, 100.0], [20.0, 100.0], [15.0, 140.0]])
y = torch.randint(0, 3, (180,))
x = centri[y] + torch.randn(180, 2) * torch.tensor([1.5, 5.0])
media, dev = x.mean(dim=0), x.std(dim=0)

modello = nn.Sequential(nn.Linear(2, 16), nn.ReLU(), nn.Linear(16, 3))
ott = torch.optim.Adam(modello.parameters(), lr=0.05)
for _ in range(100):
    ott.zero_grad()
    nn.functional.cross_entropy(modello((x - media) / dev), y).backward()
    ott.step()
torch.save({'modello': modello.state_dict(), 'media': media, 'dev': dev, 'classi': classi}, 'classificatore.pt')

# --- in un altro programma ---
ck = torch.load('classificatore.pt', weights_only=True)
nuovo = nn.Sequential(nn.Linear(2, 16), nn.ReLU(), nn.Linear(16, 3))
nuovo.load_state_dict(ck['modello'])
nuovo.eval()

punti = torch.tensor([[10.5, 98.0], [19.0, 103.0], [15.5, 138.0]])
with torch.inference_mode():
    prob = torch.softmax(nuovo((punti - ck['media']) / ck['dev']), dim=1)
for punto, p in zip(punti.tolist(), prob):
    print(punto, ck['classi'][p.argmax()], p.max().item() > 0.9)
```

```uscita
[10.5, 98.0] bassa True
[19.0, 103.0] media True
[15.5, 138.0] alta True
```

## Classificare più classi e leggere la confusione {#ricetta-multiclasse-confusione}
tipo: ricetta
cosa: Tre gruppi di punti parzialmente sovrapposti: un `Dataset` proprio, un `DataLoader`, addestramento con cross-entropy e poi matrice di confusione con precisione e richiamo di ogni classe.
cerca: matrice confusione confusion matrix multiclasse precisione richiamo bincount Dataset DataLoader
livello: medio
vedi: pytorch.dati-dataset-proprio, pytorch.addestra-precisione-richiamo, pytorch.perdita-cross-entropy

### 1. Un Dataset che genera i punti
cosa: Ogni oggetto crea i suoi dati con un generatore dedicato: addestramento e test hanno semi diversi ma ripetibili.

```python
class Punti(Dataset):
    def __init__(self, n, seme):
        g = torch.Generator().manual_seed(seme)
        self.y = torch.randint(0, 3, (n,), generator=g)
        self.x = CENTRI[self.y] + 0.9 * torch.randn(n, 2, generator=g)

    def __len__(self):
        return len(self.y)

    def __getitem__(self, i):
        return self.x[i], self.y[i]
```

### 2. Addestrare
cosa: Rete con uno strato nascosto; l’uscita ha 3 punteggi (uno per classe), senza `softmax`.

```python
for epoca in range(30):
    for xb, yb in caricatore:
        ott.zero_grad()
        nn.functional.cross_entropy(modello(xb), yb).backward()
        ott.step()
```

### 3. Costruire la matrice di confusione
cosa: Riga = classe vera, colonna = classe prevista. `bincount` conta le coppie in un colpo solo, numerandole come `vera * 3 + prevista`.

```python
confusione = torch.bincount(test.y * 3 + prev, minlength=9).view(3, 3)
richiamo = confusione.diag() / confusione.sum(dim=1)
precisione = confusione.diag() / confusione.sum(dim=0)
```

### Completo

```python
import torch
from torch import nn
from torch.utils.data import DataLoader, Dataset

CENTRI = torch.tensor([[0.0, 0.0], [3.0, 0.0], [1.5, 3.0]])


class Punti(Dataset):
    def __init__(self, n, seme):
        g = torch.Generator().manual_seed(seme)
        self.y = torch.randint(0, 3, (n,), generator=g)
        self.x = CENTRI[self.y] + 0.9 * torch.randn(n, 2, generator=g)

    def __len__(self):
        return len(self.y)

    def __getitem__(self, i):
        return self.x[i], self.y[i]


torch.manual_seed(0)
addestramento, test = Punti(300, 0), Punti(150, 1)
caricatore = DataLoader(addestramento, batch_size=32, shuffle=True)
modello = nn.Sequential(nn.Linear(2, 16), nn.ReLU(), nn.Linear(16, 3))
ott = torch.optim.Adam(modello.parameters(), lr=0.02)
for epoca in range(30):
    for xb, yb in caricatore:
        ott.zero_grad()
        nn.functional.cross_entropy(modello(xb), yb).backward()
        ott.step()

modello.eval()
with torch.no_grad():
    prev = modello(test.x).argmax(dim=1)
confusione = torch.bincount(test.y * 3 + prev, minlength=9).view(3, 3)
richiamo = confusione.diag() / confusione.sum(dim=1)
precisione = confusione.diag() / confusione.sum(dim=0)
print(confusione.sum().item(), (confusione.diag().sum() / confusione.sum()).item() > 0.8)
print('richiamo', [round(v, 2) for v in richiamo.tolist()])
print('precisione', [round(v, 2) for v in precisione.tolist()])
```

```uscita
150 True
richiamo [0.88, 0.93, 0.96]
precisione [0.94, 0.91, 0.91]
```

## Classificare sequenze di lunghezza variabile {#ricetta-sequenze-gru}
tipo: ricetta
cosa: Serie di numeri lunghe da 5 a 12 valori, crescenti o decrescenti: si riempiono, si impacchettano con le lunghezze vere e una GRU ne riassume l’andamento nell’ultimo stato nascosto.
cerca: sequenze lunghezza variabile GRU padding pack_padded_sequence classificazione serie temporali trend rnn
livello: avanzato
vedi: pytorch.seq-pack-padded, pytorch.seq-padding, pytorch.seq-gru

### 1. Generare le sequenze
cosa: Ogni sequenza ha lunghezza casuale e pendenza positiva (classe 1) o negativa (classe 0), più rumore. Sono liste di tensori di lunghezza diversa.

```python
def genera(n):
    classi = torch.randint(0, 2, (n,))
    sequenze = []
    for c in classi:
        lunghezza = int(torch.randint(5, 13, (1,)))
        pendenza = 0.8 if c == 1 else -0.8
        sequenze.append(pendenza * torch.arange(lunghezza) + torch.randn(lunghezza))
    return sequenze, classi
```

### 2. Il modello con padding e impacchettamento
cosa: `pad_sequence` pareggia le lunghezze; `pack_padded_sequence` dice alla GRU dove finiscono davvero, così `h[-1]` è lo stato dell’ultimo passo vero.

```python
lotto = pad_sequence(sequenze, batch_first=True).unsqueeze(-1)
pacco = pack_padded_sequence(lotto, lunghezze, batch_first=True, enforce_sorted=False)
_, h = self.gru(pacco)
```

### 3. Addestrare e misurare su sequenze nuove
cosa: Il ciclo è quello solito, con tutto l’insieme come un solo lotto; l’accuratezza si misura su sequenze mai viste.

```python
for _ in range(60):
    ott.zero_grad()
    nn.functional.cross_entropy(modello(sa), ya).backward()
    ott.step()
```

### Completo

```python
import torch
from torch import nn
from torch.nn.utils.rnn import pack_padded_sequence, pad_sequence


def genera(n):
    classi = torch.randint(0, 2, (n,))
    sequenze = []
    for c in classi:
        lunghezza = int(torch.randint(5, 13, (1,)))
        pendenza = 0.8 if c == 1 else -0.8
        sequenze.append(pendenza * torch.arange(lunghezza) + torch.randn(lunghezza))
    return sequenze, classi


class Classificatore(nn.Module):
    def __init__(self):
        super().__init__()
        self.gru = nn.GRU(1, 16, batch_first=True)
        self.uscita = nn.Linear(16, 2)

    def forward(self, sequenze):
        lunghezze = torch.tensor([len(s) for s in sequenze])
        lotto = pad_sequence(sequenze, batch_first=True).unsqueeze(-1)
        pacco = pack_padded_sequence(lotto, lunghezze, batch_first=True, enforce_sorted=False)
        _, h = self.gru(pacco)
        return self.uscita(h[-1])


torch.manual_seed(0)
sa, ya = genera(200)
st, yt = genera(100)
modello = Classificatore()
ott = torch.optim.Adam(modello.parameters(), lr=0.02)
for _ in range(60):
    ott.zero_grad()
    nn.functional.cross_entropy(modello(sa), ya).backward()
    ott.step()

modello.eval()
with torch.no_grad():
    accuratezza = (modello(st).argmax(dim=1) == yt).float().mean().item()
print('accuratezza sul test:', accuratezza > 0.9)
```

```uscita
accuratezza sul test: True
```
