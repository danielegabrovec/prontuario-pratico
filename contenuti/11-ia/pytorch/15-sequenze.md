---
argomento: sequenze
titolo: Sequenze, testi e reti ricorrenti
intro: Embedding, padding, RNN, LSTM, GRU e classificazione di testi giocattolo.
---

## Trasformare indici in vettori con Embedding {#seq-embedding}
sintassi: nn.Embedding(num_embeddings, embedding_dim, padding_idx=None)
cosa: Una tabella di vettori appresi: dato un indice intero restituisce la sua riga. È il primo strato per parole, caratteri e categorie.
cerca: Embedding nn.Embedding vettore parola indice token tabella padding_idx categorie
concetto: ia.embedding
livello: base

Con `padding_idx` la riga di quell’indice resta a zero e non si addestra.

```python
import torch
from torch import nn

emb = nn.Embedding(num_embeddings=10, embedding_dim=4, padding_idx=0)
ids = torch.tensor([[3, 5, 0], [1, 2, 2]])
print(emb(ids).shape)
print(emb.weight[0].tolist())
```

```uscita
torch.Size([2, 3, 4])
[0.0, 0.0, 0.0, 0.0]
```

## Costruire un vocabolario e codificare le frasi {#seq-vocabolario}
sintassi: vocabolario.setdefault(parola, len(vocabolario))
cosa: Assegna un numero a ogni parola vista; riserva `0` al riempimento e `1` alle parole sconosciute, e trasforma ogni frase in una lista di indici.
cerca: vocabolario vocabulary tokenizzare codifica token id unknown unk parole indici testo
livello: base

```python
frasi = ['il gatto dorme', 'il cane corre veloce', 'il gatto corre']
vocabolario = {'<pad>': 0, '<sconosciuta>': 1}
for frase in frasi:
    for parola in frase.split():
        vocabolario.setdefault(parola, len(vocabolario))


def codifica(frase):
    return [vocabolario.get(p, 1) for p in frase.split()]


print(len(vocabolario))
print(codifica('il gatto corre veloce lontano'))
```

```uscita
8
[2, 3, 6, 7, 1]
```

## Partire da embedding già addestrati {#seq-embedding-pronti}
sintassi: nn.Embedding.from_pretrained(tensore, freeze=True)
cosa: Crea un `Embedding` a partire da una matrice che hai già (per esempio vettori di parole scaricati); con `freeze=True` non viene più addestrato.
cerca: from_pretrained embedding preaddestrato word2vec glove congelare vettori freeze matrice
livello: medio

La matrice deve avere una riga per ogni indice del tuo vocabolario.

```python
import torch
from torch import nn

pesi = torch.tensor([[0.0, 0.0], [1.0, 2.0], [3.0, 4.0]])
emb = nn.Embedding.from_pretrained(pesi, freeze=True, padding_idx=0)
print(emb(torch.tensor([2, 1])).tolist())
print(emb.weight.requires_grad)
```

```uscita
[[3.0, 4.0], [1.0, 2.0]]
False
```

## Rendere uguali le lunghezze con il padding {#seq-padding}
sintassi: pad_sequence(lista, batch_first=True, padding_value=0)
cosa: Mette in un solo tensore frasi di lunghezza diversa riempiendo le più corte con un valore. Tieni da parte le lunghezze vere.
cerca: pad_sequence padding riempire lunghezza variabile batch collate sequenze tensori diversi
concetto: ia.padding
livello: base

Senza `batch_first=True` il tensore ha forma `(lunghezza, lotto)`.

```python
import torch
from torch.nn.utils.rnn import pad_sequence

frasi = [torch.tensor([4, 7, 2]), torch.tensor([5]), torch.tensor([6, 1])]
lotto = pad_sequence(frasi, batch_first=True, padding_value=0)
lunghezze = torch.tensor([len(f) for f in frasi])
print(lotto.tolist())
print(lunghezze.tolist())
```

```uscita
[[4, 7, 2], [5, 0, 0], [6, 1, 0]]
[3, 1, 2]
```

## Ignorare il padding con una maschera {#seq-maschera-padding}
sintassi: maschera = (ids != indice_padding).unsqueeze(-1)
cosa: Una maschera booleana segna i posti veri della frase: serve per fare medie o massimi senza contare il riempimento.
cerca: maschera mask padding media ignorare pad lunghezza mean pooling frasi
livello: medio

Dividi per il numero di posti veri, non per la lunghezza del lotto.

```python
import torch
from torch import nn

emb = nn.Embedding(10, 3, padding_idx=0)
ids = torch.tensor([[4, 7, 2], [5, 0, 0]])
maschera = (ids != 0).unsqueeze(-1)
media = (emb(ids) * maschera).sum(1) / maschera.sum(1)
print(media.shape, maschera.sum(1).flatten().tolist())
```

```uscita
torch.Size([2, 3]) [3, 1]
```

## Elaborare una sequenza con RNN {#seq-rnn}
sintassi: nn.RNN(input_size, hidden_size, num_layers=1, batch_first=False)
cosa: Legge la sequenza un passo alla volta tenendo uno stato nascosto. Restituisce l’uscita di ogni passo e lo stato finale `h_n`.
cerca: RNN rete ricorrente hidden_size batch_first output h_n sequenza tempo stato nascosto
concetto: ia.ricorrente
livello: base

Metti `batch_first=True` per usare ingressi `(lotto, tempo, caratteristiche)`; `h_n` ha invece sempre il lotto in seconda posizione.

```python
import torch
from torch import nn

rnn = nn.RNN(input_size=5, hidden_size=8, batch_first=True)
x = torch.randn(4, 10, 5)
uscite, h_n = rnn(x)
print(uscite.shape, h_n.shape)
```

```uscita
torch.Size([4, 10, 8]) torch.Size([1, 4, 8])
```

## Ricordare più a lungo con LSTM {#seq-lstm}
sintassi: uscite, (h_n, c_n) = nn.LSTM(i, h, num_layers=2, batch_first=True)(x)
cosa: L’LSTM aggiunge allo stato nascosto una «cella di memoria» `c_n` e dei cancelli: regge meglio le sequenze lunghe di una RNN semplice.
cerca: LSTM memoria lunga cella c_n h_n num_layers vanishing gradient sequenze lunghe cancelli
livello: base

`h_n` e `c_n` hanno una riga per ogni strato impilato (`num_layers`).

```python
import torch
from torch import nn

lstm = nn.LSTM(5, 8, num_layers=2, batch_first=True)
uscite, (h_n, c_n) = lstm(torch.randn(4, 10, 5))
print(uscite.shape, h_n.shape, c_n.shape)
```

```uscita
torch.Size([4, 10, 8]) torch.Size([2, 4, 8]) torch.Size([2, 4, 8])
```

## Scegliere tra RNN, GRU e LSTM {#seq-gru}
sintassi: nn.GRU(input_size, hidden_size, batch_first=True)
cosa: La GRU è una via di mezzo: due cancelli invece di tre e nessuna cella separata, quindi meno parametri dell’LSTM e spesso risultati simili.
cerca: GRU gated recurrent unit confronto LSTM RNN parametri cancelli velocità
livello: medio

Con lo stesso `hidden_size` i parametri stanno nel rapporto 1 (RNN) : 3 (GRU) : 4 (LSTM).

```python
from torch import nn

conta = lambda m: sum(p.numel() for p in m.parameters())
for classe in (nn.RNN, nn.GRU, nn.LSTM):
    print(classe.__name__, conta(classe(5, 8)))
```

```uscita
RNN 120
GRU 360
LSTM 480
```

## Leggere la sequenza in due versi {#seq-bidirezionale}
sintassi: nn.LSTM(i, h, bidirectional=True)
cosa: Con `bidirectional=True` una rete legge in avanti e una all’indietro: le uscite hanno `2 * hidden_size` valori e `h_n` ha una riga per direzione.
cerca: bidirectional bidirezionale LSTM avanti indietro concatenare h_n direzione 2*hidden
livello: medio

Per l’ultimo stato concatena le due direzioni: `torch.cat([h_n[-2], h_n[-1]], dim=1)`.

```python
import torch
from torch import nn

lstm = nn.LSTM(5, 8, batch_first=True, bidirectional=True)
uscite, (h_n, _) = lstm(torch.randn(4, 10, 5))
finale = torch.cat([h_n[-2], h_n[-1]], dim=1)
print(uscite.shape, h_n.shape, finale.shape)
```

```uscita
torch.Size([4, 10, 16]) torch.Size([2, 4, 8]) torch.Size([4, 16])
```

## Saltare il padding con pack_padded_sequence {#seq-pack-padded}
sintassi: pack_padded_sequence(lotto, lunghezze, batch_first=True, enforce_sorted=False)
cosa: Dice alla rete ricorrente dove finiscono davvero le frasi: lo stato finale `h_n` è quello dell’ultimo passo vero e il padding non lo sporca.
cerca: pack_padded_sequence pad_packed_sequence PackedSequence lunghezze variabili enforce_sorted padding RNN
livello: avanzato

Le lunghezze vanno sulla CPU; `pad_packed_sequence` rimette il riempimento a zero.

```python
import torch
from torch import nn
from torch.nn.utils.rnn import pack_padded_sequence, pad_packed_sequence

lotto = torch.randn(3, 5, 2)
lunghezze = torch.tensor([5, 2, 3])
gru = nn.GRU(2, 4, batch_first=True)
pacco = pack_padded_sequence(lotto, lunghezze, batch_first=True, enforce_sorted=False)
pacco_uscite, h_n = gru(pacco)
uscite, lung = pad_packed_sequence(pacco_uscite, batch_first=True)
print(uscite.shape, lung.tolist())
print(torch.allclose(h_n[0, 1], uscite[1, 1]), uscite[1, 2:].abs().sum().item())
```

```uscita
torch.Size([3, 5, 4]) [5, 2, 3]
True 0.0
```

## Classificare frasi con Embedding e LSTM {#seq-classifica-testi}
sintassi: logit = lineare(lstm(embedding(x))[1][0][-1])
cosa: Si passano gli indici delle parole nell’embedding e nell’LSTM, poi lo stato finale dell’ultimo strato entra in un `Linear` che dà un punteggio per classe.
cerca: classificazione testo sentiment LSTM embedding frasi giocattolo parole positive negative addestramento
livello: medio

Qui le parole 1–2 sono «positive» e 3–4 «negative» e stanno in un punto casuale della frase.

```python
import torch
from torch import nn
torch.manual_seed(0)
y = torch.randint(0, 2, (80,))
x = torch.randint(5, 10, (80, 6))
x[torch.arange(80), torch.randint(0, 6, (80,))] = torch.where(y == 1, 1, 3) + torch.randint(0, 2, (80,))
emb, lstm, out = nn.Embedding(10, 8), nn.LSTM(8, 16, batch_first=True), nn.Linear(16, 2)
ott = torch.optim.Adam([*emb.parameters(), *lstm.parameters(), *out.parameters()], lr=0.02)
for _ in range(30):
    ott.zero_grad()
    logit = out(lstm(emb(x))[1][0][-1])
    nn.functional.cross_entropy(logit, y).backward()
    ott.step()
print((logit.argmax(1) == y).float().mean().item() > 0.9)
```

```uscita
True
```

## Sommare gli embedding con EmbeddingBag {#seq-embedding-bag}
sintassi: nn.EmbeddingBag(num, dim, mode='mean')
cosa: Calcola direttamente la media (o somma, o massimo) degli embedding di ogni frase, senza padding: gli indici stanno in una lista unica con gli `offsets` degli inizi.
cerca: EmbeddingBag offsets bag of words media somma testo veloce fastText mode mean
livello: avanzato

```python
import torch
from torch import nn

bag = nn.EmbeddingBag(10, 4, mode='mean')
ids = torch.tensor([1, 2, 3, 4, 5])
offsets = torch.tensor([0, 3])
print(bag(ids, offsets).shape)
```

```uscita
torch.Size([2, 4])
```

## Passare lo stato nascosto tra blocchi {#seq-stato-blocchi}
sintassi: uscite, stato = lstm(blocco, stato); stato = tuple(s.detach() for s in stato)
cosa: Per sequenze molto lunghe le dividi in blocchi e passi lo stato da uno all’altro; il `detach()` taglia il grafo e limita la memoria (backpropagation troncata).
cerca: truncated bptt stato nascosto detach blocchi sequenza lunga hidden state carry memoria
livello: avanzato

Senza `detach()` il grafo cresce a ogni blocco e `backward()` torna fino all’inizio.

```python
import torch
from torch import nn

lstm = nn.LSTM(3, 5, batch_first=True)
stato = None
for blocco in torch.randn(4, 2, 6, 3):
    uscite, stato = lstm(blocco, stato)
    stato = tuple(s.detach() for s in stato)
print(stato[0].requires_grad, uscite.shape)
```

```uscita
False torch.Size([2, 6, 5])
```
