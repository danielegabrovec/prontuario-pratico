---
argomento: salvataggio
titolo: Salvare e caricare modelli
intro: state_dict, checkpoint, ripresa dell’addestramento e caricamento sicuro.
---

## Leggere lo state_dict di un modello {#salva-state-dict}
sintassi: modello.state_dict()
cosa: Restituisce un dizionario ordinato che associa a ogni nome di parametro il suo tensore: è ciò che si salva e si carica.
cerca: state_dict chiavi parametri pesi dizionario OrderedDict keys named_parameters
livello: base

Contiene anche i buffer (per esempio le medie di `BatchNorm`), non solo i parametri.

```python
from torch import nn

modello = nn.Sequential(nn.Linear(3, 4), nn.ReLU(), nn.Linear(4, 1))
for nome, tensore in modello.state_dict().items():
    print(nome, tuple(tensore.shape))
```

```uscita
0.weight (4, 3)
0.bias (4,)
2.weight (1, 4)
2.bias (1,)
```

## Salvare i pesi su file {#salva-pesi}
sintassi: torch.save(modello.state_dict(), 'pesi.pt')
cosa: Scrive su disco solo i pesi: è il modo consigliato, perché non dipende dal codice che ha creato il modello.
cerca: torch.save salvare modello pesi file pt pth serializzare esportare weights
concetto: ia.salva-pesi
livello: base

L’estensione è libera: `.pt` e `.pth` sono le più usate.

```python
import os
import torch
from torch import nn

modello = nn.Linear(3, 2)
torch.save(modello.state_dict(), 'pesi.pt')
print(os.path.exists('pesi.pt'), os.path.getsize('pesi.pt') > 0)
```

```uscita
True True
```

## Caricare i pesi in un modello {#salva-carica-pesi}
sintassi: modello.load_state_dict(torch.load('pesi.pt', weights_only=True))
cosa: Crea prima un modello con la stessa struttura, poi copia dentro i pesi letti dal file; le uscite tornano identiche.
cerca: torch.load load_state_dict caricare pesi modello eval ripristinare restore
concetto: ia.carica-pesi
livello: base

Dopo il caricamento chiama `modello.eval()` se devi solo fare previsioni.

```python
import torch
from torch import nn

torch.manual_seed(0)
originale = nn.Linear(3, 2)
torch.save(originale.state_dict(), 'pesi.pt')

nuovo = nn.Linear(3, 2)
nuovo.load_state_dict(torch.load('pesi.pt', weights_only=True))
nuovo.eval()
x = torch.ones(1, 3)
print(torch.equal(originale(x), nuovo(x)))
```

```uscita
True
```

## Caricare solo dati sicuri con weights_only {#salva-weights-only}
sintassi: torch.load(percorso, weights_only=True)
cosa: Con `weights_only=True` il file può contenere solo tensori e tipi semplici: un file con codice nascosto non viene eseguito.
cerca: weights_only pickle sicurezza UnpicklingError caricare file sconosciuto malware allowlist
livello: medio

`torch.load` usa pickle: carica con `weights_only=False` soltanto file di cui ti fidi. Dalla 2.6 il valore predefinito è già `True`.

```python
import pickle
import torch


class Strano:
    pass


torch.save({'oggetto': Strano()}, 'dati.pt')
try:
    torch.load('dati.pt', weights_only=True)
except pickle.UnpicklingError:
    print('rifiutato: contiene una classe')
torch.save({'lr': 0.1, 'pesi': torch.ones(2)}, 'dati.pt')
print(torch.load('dati.pt', weights_only=True))
```

```uscita
rifiutato: contiene una classe
{'lr': 0.1, 'pesi': tensor([1., 1.])}
```

## Salvare un checkpoint completo {#salva-checkpoint}
sintassi: torch.save({'epoca': e, 'modello': m.state_dict(), 'ottimizzatore': o.state_dict()}, 'ck.pt')
cosa: Un checkpoint è un dizionario con tutto ciò che serve per riprendere: pesi, stato dell’ottimizzatore ed epoca (a volte anche la perdita).
cerca: checkpoint salvataggio intermedio ottimizzatore epoca resume ripresa training stato
concetto: ia.salva-checkpoint
livello: base

Lo stato di `Adam` contiene le medie mobili dei gradienti: senza non riparte dallo stesso punto.

```python
import torch
from torch import nn

modello = nn.Linear(2, 1)
ott = torch.optim.Adam(modello.parameters(), lr=0.01)
modello(torch.ones(1, 2)).sum().backward()
ott.step()
torch.save({
    'epoca': 3,
    'modello': modello.state_dict(),
    'ottimizzatore': ott.state_dict(),
}, 'ck.pt')
ck = torch.load('ck.pt', weights_only=True)
print(sorted(ck))
print(ck['epoca'], sorted(ck['ottimizzatore']))
```

```uscita
['epoca', 'modello', 'ottimizzatore']
3 ['param_groups', 'state']
```

## Riprendere l’addestramento da un checkpoint {#salva-riprendi}
sintassi: ott.load_state_dict(ck['ottimizzatore']); for epoca in range(ck['epoca'] + 1, totale)
cosa: Ricrea modello e ottimizzatore, carica i loro stati dal checkpoint e riparti dall’epoca successiva a quella salvata.
cerca: resume riprendere addestramento continuare training checkpoint epoca interrotto
concetto: ia.riprendi-addestramento
livello: medio

L’ottimizzatore va creato dopo il modello e con gli stessi parametri, poi si carica il suo stato.

```python
import torch
from torch import nn

modello = nn.Linear(1, 1)
ott = torch.optim.Adam(modello.parameters(), lr=0.1)
torch.save({'epoca': 9, 'm': modello.state_dict(), 'o': ott.state_dict()}, 'ck.pt')

ck = torch.load('ck.pt', weights_only=True)
modello2 = nn.Linear(1, 1)
ott2 = torch.optim.Adam(modello2.parameters(), lr=0.1)
modello2.load_state_dict(ck['m'])
ott2.load_state_dict(ck['o'])
for epoca in range(ck['epoca'] + 1, 13):
    print('epoca', epoca)
```

```uscita
epoca 10
epoca 11
epoca 12
```

## Caricare su un dispositivo diverso {#salva-map-location}
sintassi: torch.load('pesi.pt', map_location=device, weights_only=True)
cosa: `map_location` dice dove mettere i tensori caricati: serve per aprire su un computer senza GPU un file salvato da uno con GPU.
cerca: map_location cpu cuda gpu caricare RuntimeError deserialize CUDA device lambda storage
livello: base

Senza `map_location`, un file salvato da GPU dà errore su una macchina solo CPU.

```python
import torch
from torch import nn

device = 'cuda' if torch.cuda.is_available() else 'cpu'
modello = nn.Linear(2, 2).to(device)
torch.save(modello.state_dict(), 'pesi.pt')

pesi = torch.load('pesi.pt', map_location='cpu', weights_only=True)
print({chiave: t.device.type for chiave, t in pesi.items()})
```

```uscita
{'weight': 'cpu', 'bias': 'cpu'}
```

## Caricare pesi con struttura diversa {#salva-strict}
sintassi: modello.load_state_dict(pesi, strict=False)
cosa: Con `strict=False` le chiavi mancanti o in più non danno errore; il risultato elenca `missing_keys` e `unexpected_keys`.
cerca: strict missing_keys unexpected_keys load_state_dict Error(s) in loading state_dict size mismatch
livello: medio

Le chiavi trovate ma con forma diversa danno comunque errore: `strict=False` non le ignora.

```python
import torch
from torch import nn

piccolo = nn.Sequential(nn.Linear(3, 4))
grande = nn.Sequential(nn.Linear(3, 4), nn.ReLU(), nn.Linear(4, 1))
esito = grande.load_state_dict(piccolo.state_dict(), strict=False)
print(esito.missing_keys)
print(esito.unexpected_keys)
```

```uscita
['2.weight', '2.bias']
[]
```

## Salvare i buffer del modello {#salva-buffer}
sintassi: self.register_buffer('nome', tensore, persistent=True)
cosa: Un buffer è un tensore del modello che non si addestra ma deve essere salvato; con `persistent=False` resta fuori dallo `state_dict`.
cerca: register_buffer buffer persistent running_mean costanti tensore non addestrabile maschera
livello: avanzato

Un tensore assegnato come semplice attributo non finisce nello `state_dict` e non segue `.to(device)`.

```python
import torch
from torch import nn


class Scala(nn.Module):
    def __init__(self):
        super().__init__()
        self.register_buffer('fattore', torch.tensor(10.0))
        self.register_buffer('temporaneo', torch.zeros(1), persistent=False)
        self.peso = nn.Parameter(torch.ones(1))


print(list(Scala().state_dict()))
```

```uscita
['peso', 'fattore']
```

## Salvare l’intero oggetto modello {#salva-modello-intero}
sintassi: torch.save(modello, 'modello.pt') · torch.load('modello.pt', weights_only=False)
cosa: Salva l’oggetto con pickle, classe compresa. È fragile: serve lo stesso codice e lo stesso percorso dei moduli, e il file va fidato.
cerca: salvare modello intero pickle weights_only False Can't get attribute classe model.pt sconsigliato
livello: medio

Preferisci lo `state_dict`: sopravvive a spostamenti e rinomine del codice.

```python
import torch
from torch import nn

modello = nn.Sequential(nn.Linear(2, 3), nn.ReLU())
torch.save(modello, 'modello.pt')
letto = torch.load('modello.pt', weights_only=False)
x = torch.ones(1, 2)
print(type(letto).__name__, torch.equal(modello(x), letto(x)))
```

```uscita
Sequential True
```

## Salvare tensori e dizionari {#salva-tensori}
sintassi: torch.save(oggetto, destinazione)
cosa: `torch.save` salva tensori, liste e dizionari; la destinazione può essere un percorso oppure un buffer in memoria come `io.BytesIO`.
cerca: save tensore dizionario BytesIO memoria buffer serializzare dati embedding precalcolati
concetto: dati.salva-array
livello: base

Utile per conservare embedding o feature già calcolate senza ripetere il calcolo.

```python
import io
import torch

dati = {'x': torch.arange(3.0), 'etichette': [0, 1, 1]}
buffer = io.BytesIO()
torch.save(dati, buffer)
buffer.seek(0)
letti = torch.load(buffer, weights_only=True)
print(letti['x'].tolist(), letti['etichette'])
```

```uscita
[0.0, 1.0, 2.0] [0, 1, 1]
```

## Copiare i pesi in un altro modello {#salva-copia-pesi}
sintassi: copia.load_state_dict(modello.state_dict()) · copy.deepcopy(modello.state_dict())
cosa: Per tenere in memoria i pesi migliori durante l’addestramento serve una copia vera: `state_dict()` da solo restituisce riferimenti ai tensori vivi.
cerca: deepcopy state_dict migliori pesi best model copia clonare modello target network
livello: medio

Senza `deepcopy` i «pesi migliori» cambiano insieme al modello che continua ad addestrarsi.

```python
import copy
import torch
from torch import nn

modello = nn.Linear(1, 1)
riferimento = modello.state_dict()
migliori = copy.deepcopy(modello.state_dict())
with torch.no_grad():
    modello.weight.fill_(5.0)
print(riferimento['weight'].item(), migliori['weight'].item() != 5.0)
modello.load_state_dict(migliori)
print(modello.weight.item() != 5.0)
```

```uscita
5.0 True
True
```
