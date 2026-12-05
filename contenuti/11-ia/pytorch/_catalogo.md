---
catalogo: pytorch
titolo: PyTorch
descrizione: Tensori, derivate automatiche, reti neurali, addestramento e dati con PyTorch e torchvision, in Python.
---

## Scheda

| Voce | Valore |
|---|---|
| Linguaggio | Python 3.13 |
| Versioni collaudate | `torch` 2.15 e `torchvision` 0.29 (build per CPU) |
| Installazione su CPU | `pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu` |
| Installazione con GPU | scegli sistema e build CUDA nel selettore di pytorch.org/get-started/locally: il comando ha `--index-url` con la build giusta. Il libro non ha un argomento CUDA |
| Importare | `import torch`, `from torch import nn`, `from torch.utils.data import DataLoader` |
| Dispositivo | `device = 'cuda' if torch.cuda.is_available() else 'cpu'`, poi `.to(device)` su tensori e modelli; senza GPU resta `'cpu'` |
| Idea di base | il tensore è un array con tipo e forma; `requires_grad=True` registra le operazioni e `backward()` calcola le derivate |
| Prova degli esempi | eseguiti su CPU con dati sintetici e `torch.manual_seed`; niente download di dataset o modelli |

## Fonti

- [Documentazione di PyTorch](https://pytorch.org/docs/stable/index.html)
- [Tensori: torch.Tensor](https://pytorch.org/docs/stable/tensors.html)
- [Modulo torch.nn](https://pytorch.org/docs/stable/nn.html)
- [Funzioni di torch.nn.functional](https://pytorch.org/docs/stable/nn.functional.html)
- [Autograd](https://pytorch.org/docs/stable/autograd.html)
- [torch.utils.data](https://pytorch.org/docs/stable/data.html)
- [Ottimizzatori: torch.optim](https://pytorch.org/docs/stable/optim.html)
- [Riproducibilità](https://pytorch.org/docs/stable/notes/randomness.html)
- [Esportare un modello: torch.export](https://pytorch.org/docs/stable/export.html)
- [Documentazione di torchvision](https://pytorch.org/vision/stable/index.html)
- [Installare PyTorch](https://pytorch.org/get-started/locally/)
- [Tutorial ufficiali](https://pytorch.org/tutorials/)
