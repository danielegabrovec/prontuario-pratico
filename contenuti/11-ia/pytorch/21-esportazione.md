---
argomento: esportazione
titolo: Esportare un modello
intro: torch.export, TorchScript (storico), ONNX e altri formati per usare il modello fuori dal codice di addestramento.
---

## Esportare un modello con torch.export {#espo-export}
sintassi: torch.export.export(modello, (esempio,))
cosa: Cattura il modello come grafo di operazioni ATen partendo da un ingresso di esempio. Restituisce un `ExportedProgram`, da riusare con `.module()` come un normale modulo.
cerca: torch.export ExportedProgram esportare modello grafo aten export programma deploy
concetto: ia.esporta-modello
livello: medio

Esporta il modello in `eval()`: dropout e batch norm devono essere già in modalità di uso.

```python
import torch
from torch import nn

modello = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 2)).eval()
x = torch.randn(3, 4)
esportato = torch.export.export(modello, (x,))
print(type(esportato).__name__)
print(torch.allclose(esportato.module()(x), modello(x)))
```

```uscita
ExportedProgram
True
```

## Vedere le operazioni del grafo esportato {#espo-grafo}
sintassi: esportato.graph.nodes
cosa: Il grafo è una lista di nodi: quelli con `op == 'call_function'` sono le operazioni vere, con il loro nome ATen. Utile per capire cosa è stato catturato.
cerca: graph nodes call_function aten ispezionare grafo esportato operazioni ExportedProgram graph_module
livello: avanzato

`esportato.graph_signature` elenca invece ingressi, uscite e parametri.

```python
import torch
from torch import nn

modello = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 2)).eval()
esportato = torch.export.export(modello, (torch.randn(3, 4),))
for nodo in esportato.graph.nodes:
    if nodo.op == 'call_function':
        print(nodo.target)
print(list(esportato.state_dict))
```

```uscita
aten.linear.default
aten.relu.default
aten.linear.default
['0.weight', '0.bias', '2.weight', '2.bias']
```

## Accettare lotti di dimensione diversa {#espo-forme-dinamiche}
sintassi: torch.export.export(modello, (x,), dynamic_shapes=({0: Dim('lotto')},))
cosa: Di default le forme dell’esempio sono fisse: un lotto di 10 dà errore se hai esportato con 3. Con `Dim` dichiari quali dimensioni possono variare.
cerca: dynamic_shapes Dim forme dinamiche dimensione variabile lotto Guard failed export batch size
livello: avanzato

`dynamic_shapes` ha un elemento per ogni argomento posizionale (o un dizionario con i loro nomi).

```python
import torch
from torch import nn
from torch.export import Dim

modello = nn.Sequential(nn.Linear(4, 2)).eval()
x, y = torch.randn(3, 4), torch.randn(10, 4)
statico = torch.export.export(modello, (x,))
dinamico = torch.export.export(modello, (x,), dynamic_shapes=({0: Dim('lotto', min=1, max=64)},))
try:
    statico.module()(y)
except AssertionError:
    print('lotto fisso a 3')
print(dinamico.module()(y).shape)
```

```uscita
lotto fisso a 3
torch.Size([10, 2])
```

## Salvare e ricaricare un modello esportato {#espo-salva-carica}
sintassi: torch.export.save(esportato, 'modello.pt2') · torch.export.load('modello.pt2')
cosa: Il file `.pt2` contiene grafo e pesi: si ricarica senza il codice Python della classe del modello.
cerca: torch.export.save torch.export.load pt2 salvare modello esportato caricare senza codice classe
livello: medio

Il modello caricato si usa con `.module()` e non si può più addestrare nel modo consueto: serve per l’inferenza.

```python
import torch
from torch import nn

modello = nn.Linear(4, 2).eval()
x = torch.randn(3, 4)
torch.export.save(torch.export.export(modello, (x,)), 'modello.pt2')
caricato = torch.export.load('modello.pt2')
print(torch.allclose(caricato.module()(x), modello(x)))
```

```uscita
True
```

## Convertire con TorchScript trace {#espo-torchscript-trace}
sintassi: torch.jit.trace(modello, esempio)
cosa: Esegue il modello una volta con l’esempio e registra le operazioni. È il vecchio formato di esportazione: oggi `torch.export` lo sostituisce e `torch.jit` dà un avviso di deprecazione.
cerca: torch.jit.trace TorchScript tracciare modello deprecato jit traced ScriptModule storico
livello: avanzato

Il trace registra un solo percorso: gli `if` e i cicli che dipendono dai dati restano fissati a quello dell’esempio.

```python
import torch
from torch import nn

modello = nn.Sequential(nn.Linear(4, 2), nn.Tanh()).eval()
x = torch.randn(3, 4)
tracciato = torch.jit.trace(modello, x)
print(torch.allclose(tracciato(x), modello(x)))
```

```uscita
True
```

## Convertire con TorchScript script {#espo-torchscript-script}
sintassi: torch.jit.script(modulo) · torch.jit.save(m, 'm.pt') · torch.jit.load('m.pt')
cosa: `script` compila il codice Python del `forward`, quindi conserva `if` e cicli che dipendono dai dati. Il modello si salva e si ricarica senza la classe originale.
cerca: torch.jit.script TorchScript script controllo flusso if salvare jit.save jit.load modello deprecato
livello: avanzato

Supporta solo un sottoinsieme di Python: per i modelli nuovi preferisci `torch.export`.

```python
import torch
from torch import nn


class Positivo(nn.Module):
    def forward(self, x):
        if x.sum() > 0:
            return x
        return -x


torch.jit.script(Positivo()).save('positivo.pt')
m = torch.jit.load('positivo.pt')
print(m(torch.tensor([-1.0, -2.0])).tolist(), m(torch.tensor([1.0, 2.0])).tolist())
```

```uscita
[1.0, 2.0] [1.0, 2.0]
```

## Esportare in formato ONNX {#espo-onnx}
sintassi: torch.onnx.export(modello, (esempio,), 'modello.onnx', dynamo=True)
cosa: ONNX è un formato aperto letto da molti motori (ONNX Runtime, TensorRT, browser). Servono i pacchetti `onnx` e `onnxscript`.
cerca: ONNX torch.onnx.export onnxscript onnx esportare modello formato aperto interoperabilità runtime
prova: doc
livello: medio

Installa con `pip install onnx onnxscript`. Per indicare una dimensione variabile usa `dynamic_shapes` come in `torch.export`.

```python
import torch
from torch import nn

modello = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 2)).eval()
x = torch.randn(3, 4)
torch.onnx.export(modello, (x,), 'modello.onnx', dynamo=True)
print('esportato')
```

## Usare un file ONNX con ONNX Runtime {#espo-onnxruntime}
sintassi: onnxruntime.InferenceSession('modello.onnx').run(None, {nome: array})
cosa: ONNX Runtime esegue il modello senza PyTorch: gli ingressi sono array NumPy e si associano per nome.
cerca: onnxruntime InferenceSession run inferenza onnx nome ingresso get_inputs numpy senza pytorch
prova: doc
livello: avanzato

`pip install onnxruntime`. I nomi degli ingressi si leggono con `sessione.get_inputs()`.

```python
import numpy as np
import onnxruntime as ort

sessione = ort.InferenceSession('modello.onnx')
nome = sessione.get_inputs()[0].name
risultato = sessione.run(None, {nome: np.random.rand(3, 4).astype('float32')})
print(risultato[0].shape)
```

## Esportare i pesi come array NumPy {#espo-pesi-numpy}
sintassi: {nome: t.numpy() for nome, t in modello.state_dict().items()}
cosa: Per portare i pesi in un altro programma (o linguaggio) li converti in array NumPy e li salvi con `np.savez`: un file di array con nome, leggibile senza PyTorch.
cerca: numpy savez npz pesi esportare state_dict array senza pytorch convertire interoperabilità
livello: medio

```python
import io
import numpy as np
from torch import nn

modello = nn.Sequential(nn.Linear(4, 8), nn.Linear(8, 2))
pesi = {nome: t.numpy() for nome, t in modello.state_dict().items()}
buffer = io.BytesIO()
np.savez(buffer, **pesi)
buffer.seek(0)
letti = np.load(buffer)
print(sorted(letti.files))
print(letti['0.weight'].shape)
```

```uscita
['0.bias', '0.weight', '1.bias', '1.weight']
(8, 4)
```

## Dimezzare il file con la mezza precisione {#espo-mezza-precisione}
sintassi: torch.save(modello.half().state_dict(), 'pesi16.pt')
cosa: Salvare i pesi in `float16` dimezza la dimensione del file. Ricaricandoli in un modello `float32` vengono riconvertiti, con una piccola perdita di precisione.
cerca: half float16 bfloat16 dimensione file ridurre pesi compressione quantizzazione salvare mezza precisione
livello: medio

Per l’inferenza su CPU spesso `bfloat16` è la scelta più sicura.

```python
import os
import torch
from torch import nn

modello = nn.Linear(1000, 1000)
torch.save(modello.state_dict(), 'f32.pt')
torch.save(modello.half().state_dict(), 'f16.pt')
print(round(os.path.getsize('f16.pt') / os.path.getsize('f32.pt'), 1))
```

```uscita
0.5
```
