---
argomento: attention-transformer
titolo: Attention e Transformer
intro: Attenzione scalata, MultiheadAttention, maschere, posizioni e blocchi TransformerEncoder.
---

## Calcolare l’attenzione a mano {#att-manuale}
sintassi: softmax(Q @ K.T / sqrt(d)) @ V
cosa: Ogni posizione confronta la sua «domanda» Q con le «chiavi» K di tutte le altre, ottiene pesi che sommano 1 con softmax e fa la media pesata dei «valori» V.
cerca: attention attenzione scaled dot product query key value softmax pesi formula manuale
concetto: ia.attenzione
livello: medio

La divisione per `sqrt(d)` evita punteggi troppo grandi, che renderebbero la softmax quasi un massimo secco.

```python
import math
import torch

torch.manual_seed(0)
q, k, v = torch.randn(3, 1, 4, 8)
punteggi = q @ k.transpose(-2, -1) / math.sqrt(q.shape[-1])
pesi = torch.softmax(punteggi, dim=-1)
uscita = pesi @ v
print(pesi.shape, uscita.shape)
print(pesi.sum(dim=-1).round().flatten().tolist())
```

```uscita
torch.Size([1, 4, 4]) torch.Size([1, 4, 8])
[1.0, 1.0, 1.0, 1.0]
```

## Calcolare l’attenzione con la funzione pronta {#att-sdpa}
sintassi: F.scaled_dot_product_attention(q, k, v, attn_mask=None, is_causal=False)
cosa: Calcola l’attenzione in un colpo solo, in modo ottimizzato; con `is_causal=True` ogni posizione guarda solo se stessa e le precedenti.
cerca: scaled_dot_product_attention sdpa flash attention causale is_causal funzionale veloce
livello: medio

Il risultato coincide con la formula a mano.

```python
import math
import torch
from torch.nn import functional as F

torch.manual_seed(0)
q, k, v = torch.randn(3, 1, 4, 8)
a = F.scaled_dot_product_attention(q, k, v, is_causal=True)
punti = q @ k.transpose(-2, -1) / math.sqrt(8)
futuro = torch.triu(torch.ones(4, 4, dtype=torch.bool), diagonal=1)
b = torch.softmax(punti.masked_fill(futuro, float('-inf')), dim=-1) @ v
print(torch.allclose(a, b, atol=1e-6))
```

```uscita
True
```

## Usare MultiheadAttention {#att-multihead}
sintassi: nn.MultiheadAttention(embed_dim, num_heads, batch_first=True)
cosa: Divide il vettore in più «teste» che guardano relazioni diverse e le ricombina. Si chiama con `(query, key, value)` e restituisce uscita e pesi medi.
cerca: MultiheadAttention multi head self attention nn.MultiheadAttention num_heads embed_dim batch_first query key value
concetto: ia.attenzione-multitesta
livello: medio

`embed_dim` deve essere divisibile per `num_heads`. Senza `batch_first=True` l’ingresso ha forma `(tempo, lotto, dim)`.

```python
import torch
from torch import nn

mha = nn.MultiheadAttention(embed_dim=16, num_heads=4, batch_first=True)
x = torch.randn(2, 5, 16)
uscita, pesi = mha(x, x, x)
print(uscita.shape, pesi.shape)
```

```uscita
torch.Size([2, 5, 16]) torch.Size([2, 5, 5])
```

## Vedere i pesi di ogni testa {#att-pesi-teste}
sintassi: mha(q, k, v, average_attn_weights=False)
cosa: Per default i pesi delle teste sono mediati; con `average_attn_weights=False` ottieni un tensore `(lotto, teste, query, chiavi)` da ispezionare o disegnare.
cerca: pesi attenzione teste heatmap visualizzare need_weights average_attn_weights interpretabilità
livello: avanzato

Con `need_weights=False` la funzione è più veloce ma non restituisce i pesi.

```python
import torch
from torch import nn

mha = nn.MultiheadAttention(16, 4, batch_first=True)
x = torch.randn(2, 5, 16)
_, pesi = mha(x, x, x, average_attn_weights=False)
print(pesi.shape)
print(pesi[0, 0].sum(dim=-1).round().tolist())
```

```uscita
torch.Size([2, 4, 5, 5])
[1.0, 1.0, 1.0, 1.0, 1.0]
```

## Attenzione tra due sequenze {#att-incrociata}
sintassi: mha(query, memoria, memoria)
cosa: Nell’attenzione incrociata la domanda viene da una sequenza e chiavi e valori da un’altra (per esempio il testo tradotto che guarda il testo originale).
cerca: cross attention incrociata encoder decoder memoria query diversa lunghezze traduzione
livello: avanzato

Le lunghezze possono essere diverse: i pesi sono `(lotto, query, chiavi)`.

```python
import torch
from torch import nn

mha = nn.MultiheadAttention(16, 4, batch_first=True)
domande = torch.randn(2, 3, 16)
memoria = torch.randn(2, 7, 16)
uscita, pesi = mha(domande, memoria, memoria)
print(uscita.shape, pesi.shape)
```

```uscita
torch.Size([2, 3, 16]) torch.Size([2, 3, 7])
```

## Ignorare il padding con key_padding_mask {#att-maschera-padding}
sintassi: mha(x, x, x, key_padding_mask=maschera)
cosa: La maschera ha forma `(lotto, lunghezza)` con `True` dove c’è riempimento: quelle posizioni ricevono peso zero.
cerca: key_padding_mask padding mask attenzione ignorare pad True esclude lunghezza variabile src_key_padding_mask
concetto: ia.maschera-padding
livello: medio

Attenzione al verso: qui `True` significa «da ignorare», al contrario di una maschera di posti validi.

```python
import torch
from torch import nn

mha = nn.MultiheadAttention(8, 2, batch_first=True)
x = torch.randn(2, 4, 8)
pad = torch.tensor([[False, False, False, False], [False, False, True, True]])
_, pesi = mha(x, x, x, key_padding_mask=pad)
print(pesi[1, :, 2:].sum().item(), pesi[1].sum(dim=-1).round().tolist())
```

```uscita
0.0 [1.0, 1.0, 1.0, 1.0]
```

## Impedire di guardare il futuro {#att-maschera-causale}
sintassi: nn.Transformer.generate_square_subsequent_mask(lunghezza)
cosa: Crea la maschera triangolare per i modelli che generano testo: la posizione `i` può guardare solo le posizioni fino a `i`. Si passa come `attn_mask`.
cerca: maschera causale causal mask subsequent triangolare autoregressivo attn_mask tgt_mask generazione futuro
livello: medio

La maschera contiene `0` dove si può guardare e `-inf` dove no.

```python
import torch
from torch import nn

maschera = nn.Transformer.generate_square_subsequent_mask(4)
print(maschera.isinf().int().tolist())
mha = nn.MultiheadAttention(8, 2, batch_first=True)
x = torch.randn(1, 4, 8)
_, pesi = mha(x, x, x, attn_mask=maschera)
print(pesi[0].triu(diagonal=1).sum().item())
```

```uscita
[[0, 1, 1, 1], [0, 0, 1, 1], [0, 0, 0, 1], [0, 0, 0, 0]]
0.0
```

## Codificare le posizioni con seni e coseni {#att-posizioni-sinusoidali}
sintassi: pe[:, 0::2] = sin(pos * freq); pe[:, 1::2] = cos(pos * freq)
cosa: L’attenzione non conosce l’ordine delle parole: si somma agli embedding una matrice fissa di seni e coseni a frequenze diverse che identifica ogni posizione.
cerca: positional encoding posizione sinusoidale seno coseno ordine parole transformer embedding posizionale
livello: medio

```python
import math
import torch


def posizioni(lunghezza, d):
    pos = torch.arange(lunghezza).unsqueeze(1)
    freq = torch.exp(torch.arange(0, d, 2) * (-math.log(10000.0) / d))
    pe = torch.zeros(lunghezza, d)
    pe[:, 0::2] = torch.sin(pos * freq)
    pe[:, 1::2] = torch.cos(pos * freq)
    return pe


pe = posizioni(50, 16)
print(pe.shape, pe[0, :4].tolist())
```

```uscita
torch.Size([50, 16]) [0.0, 1.0, 0.0, 1.0]
```

## Imparare le posizioni con un Embedding {#att-posizioni-apprese}
sintassi: x = embedding_parole(ids) + embedding_posizioni(torch.arange(L))
cosa: In alternativa ai seni, un secondo `Embedding` associa a ogni posizione un vettore appreso; si somma a quello delle parole.
cerca: positional embedding posizioni apprese learned position arange somma embedding lunghezza massima
livello: medio

La lunghezza massima è fissata da `num_embeddings` dell’embedding delle posizioni.

```python
import torch
from torch import nn

parole = nn.Embedding(50, 16)
posti = nn.Embedding(100, 16)
ids = torch.randint(0, 50, (2, 7))
x = parole(ids) + posti(torch.arange(ids.shape[1]))
print(x.shape)
```

```uscita
torch.Size([2, 7, 16])
```

## Creare un blocco TransformerEncoderLayer {#att-encoder-layer}
sintassi: nn.TransformerEncoderLayer(d_model, nhead, dim_feedforward, dropout, batch_first=True)
cosa: Un blocco completo: auto-attenzione, rete feed-forward a due strati, normalizzazioni e connessioni residue. Forma di ingresso e uscita uguali.
cerca: TransformerEncoderLayer d_model nhead dim_feedforward blocco encoder self attention feed forward residuo
concetto: ia.blocco-transformer
livello: medio

Non applica da solo né le posizioni né le maschere: le ricevi in `forward`.

```python
import torch
from torch import nn

strato = nn.TransformerEncoderLayer(d_model=16, nhead=4, dim_feedforward=32, batch_first=True)
x = torch.randn(2, 5, 16)
print(strato(x).shape)
print(sum(p.numel() for p in strato.parameters()))
```

```uscita
torch.Size([2, 5, 16])
2224
```

## Impilare blocchi con TransformerEncoder {#att-encoder}
sintassi: nn.TransformerEncoder(strato, num_layers)(x, src_key_padding_mask=pad)
cosa: Ripete il blocco `num_layers` volte (con pesi indipendenti, copiati dal modello di partenza). Accetta la maschera del padding in `src_key_padding_mask`.
cerca: TransformerEncoder num_layers src_key_padding_mask pila blocchi encoder modello transformer
livello: medio

```python
import torch
from torch import nn

strato = nn.TransformerEncoderLayer(16, 4, 32, batch_first=True)
encoder = nn.TransformerEncoder(strato, num_layers=3)
x = torch.randn(2, 6, 16)
pad = torch.tensor([[False] * 6, [False] * 4 + [True] * 2])
print(encoder(x, src_key_padding_mask=pad).shape, len(encoder.layers))
```

```uscita
torch.Size([2, 6, 16]) 3
```

## Scegliere pre-norm e attivazione GELU {#att-pre-norm}
sintassi: nn.TransformerEncoderLayer(…, activation='gelu', norm_first=True)
cosa: `norm_first=True` normalizza prima dell’attenzione (pre-LN): addestra più stabile i modelli profondi. `activation` accetta `'relu'`, `'gelu'` o una funzione.
cerca: norm_first pre-LN pre-norm gelu activation stabilità enable_nested_tensor warning transformer profondo
livello: avanzato

Con `norm_first=True` passa anche `enable_nested_tensor=False` a `TransformerEncoder`, altrimenti compare un avviso.

```python
import torch
from torch import nn

strato = nn.TransformerEncoderLayer(16, 4, 32, activation='gelu', norm_first=True, batch_first=True)
encoder = nn.TransformerEncoder(strato, 2, enable_nested_tensor=False)
print(strato.norm_first, encoder(torch.randn(1, 3, 16)).shape)
```

```uscita
True torch.Size([1, 3, 16])
```

## Usare un decoder con memoria e maschera {#att-decoder}
sintassi: nn.TransformerDecoder(strato, n)(tgt, memoria, tgt_mask=maschera)
cosa: Il decoder guarda con auto-attenzione mascherata ciò che ha già prodotto (`tgt`) e con attenzione incrociata l’uscita dell’encoder (`memoria`).
cerca: TransformerDecoder TransformerDecoderLayer memory tgt_mask decoder traduzione sequence to sequence seq2seq
livello: avanzato

```python
import torch
from torch import nn

strato = nn.TransformerDecoderLayer(16, 4, 32, batch_first=True)
decoder = nn.TransformerDecoder(strato, num_layers=2)
memoria = torch.randn(2, 6, 16)
tgt = torch.randn(2, 3, 16)
maschera = nn.Transformer.generate_square_subsequent_mask(3)
print(decoder(tgt, memoria, tgt_mask=maschera).shape)
```

```uscita
torch.Size([2, 3, 16])
```

## Classificare frasi con un encoder {#att-classifica}
sintassi: logit = testa(encoder(embedding(x)).mean(dim=1))
cosa: Si passa la frase nell’embedding e nell’encoder, si fa la media sulle posizioni e un `Linear` dà un punteggio per classe.
cerca: classificazione testo transformer encoder mean pooling embedding addestramento esempio completo frasi giocattolo
livello: medio

Gli indici 1–4 sono parole «positive» e «negative» nascoste in una frase di parole neutre.

```python
import torch
from torch import nn
torch.manual_seed(0)
y = torch.randint(0, 2, (80,))
x = torch.randint(5, 10, (80, 6))
x[torch.arange(80), torch.randint(0, 6, (80,))] = torch.where(y == 1, 1, 3) + torch.randint(0, 2, (80,))
corpo = nn.Sequential(nn.Embedding(10, 16), nn.TransformerEncoder(nn.TransformerEncoderLayer(16, 2, 32, 0.0, batch_first=True), 1))
testa = nn.Linear(16, 2)
ott = torch.optim.Adam([*corpo.parameters(), *testa.parameters()], lr=0.01)
for _ in range(20):
    ott.zero_grad()
    logit = testa(corpo(x).mean(dim=1))
    nn.functional.cross_entropy(logit, y).backward()
    ott.step()
print((logit.argmax(1) == y).float().mean().item() > 0.9)
```

```uscita
True
```
