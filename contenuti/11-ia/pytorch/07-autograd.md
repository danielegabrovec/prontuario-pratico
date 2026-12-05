---
argomento: autograd
titolo: Derivate automatiche (autograd)
intro: requires_grad, backward, grad, no_grad e detach: come PyTorch calcola le derivate.
---

## Chiedere il calcolo della derivata {#grad-requires-grad}
sintassi: torch.tensor(dati, requires_grad=True)
cosa: Segna un tensore come variabile da derivare: PyTorch registra le operazioni che lo usano per poterle poi percorrere all’indietro.
cerca: requires_grad autograd gradiente derivata tracciare variabile requires_grad_ parametro
concetto: dati.richiedi-gradiente
livello: base

Solo i tensori decimali possono avere `requires_grad=True`. I parametri di `nn.Module` lo hanno già.

```python
import torch

x = torch.tensor(3.0, requires_grad=True)
y = x ** 2
print(x.requires_grad, y.requires_grad, y.grad_fn is not None)
```

```uscita
True True True
```

## Calcolare la derivata con backward {#grad-backward}
sintassi: risultato.backward()
cosa: Percorre il grafo all’indietro e mette in `x.grad` la derivata del risultato rispetto a `x`. Il risultato deve essere un numero solo.
cerca: backward derivata gradiente grad calcolare retropropagazione backpropagation chain rule
concetto: dati.derivata
livello: base

Qui `y = x² + 2x`, quindi `dy/dx = 2x + 2` e per `x = 3` vale 8.

```python
import torch

x = torch.tensor(3.0, requires_grad=True)
y = x ** 2 + 2 * x
y.backward()
print(x.grad.item())
```

```uscita
8.0
```

## Derivare rispetto a più variabili {#grad-piu-variabili}
sintassi: perdita.backward() → p.grad per ogni parametro
cosa: Una sola chiamata a `backward` riempie `.grad` di tutte le variabili che hanno `requires_grad=True` e contribuiscono al risultato.
cerca: gradiente più variabili parametri w b derivate parziali regressione grad multiple
livello: base

```python
import torch

w = torch.tensor(2.0, requires_grad=True)
b = torch.tensor(1.0, requires_grad=True)
x, voluto = 3.0, 10.0
errore = (w * x + b - voluto) ** 2
errore.backward()
print(w.grad.item(), b.grad.item())
```

```uscita
-18.0 -6.0
```

## Azzerare i gradienti prima di ogni passo {#grad-accumulo}
sintassi: x.grad.zero_() · optimizer.zero_grad()
cosa: Ogni `backward` somma il nuovo gradiente a quello già presente: va azzerato prima di ogni passo di addestramento.
cerca: zero_grad azzerare gradiente accumula accumulation grad zero_ reset ciclo set_to_none
concetto: dati.azzera-gradiente
livello: base

Dimenticare `zero_grad()` è uno degli errori più comuni: la perdita non scende e i passi diventano enormi. Sull’ottimizzatore `zero_grad()` di solito mette i gradienti a `None` invece di azzerarli (`set_to_none=True`).

```python
import torch

x = torch.tensor(1.0, requires_grad=True)
for _ in range(3):
    (2 * x).backward()
print(x.grad.item())
x.grad.zero_()
(2 * x).backward()
print(x.grad.item())
```

```uscita
6.0
2.0
```

## Derivare un risultato che non è un numero solo {#grad-non-scalare}
sintassi: y.backward(gradient=tensore) · y.sum().backward()
cosa: Con un risultato a più elementi `backward()` dà errore; somma prima i valori (`sum`) oppure passa a `gradient` un tensore della stessa forma.
cerca: implicitly scalar outputs backward gradient vettore sum jacobiano
livello: base

```python
import torch

x = torch.tensor([1.0, 2.0, 3.0], requires_grad=True)
y = x ** 2
y.sum().backward()
print(x.grad.tolist())
x.grad = None
y = x ** 2
y.backward(gradient=torch.tensor([1.0, 0.0, 1.0]))
print(x.grad.tolist())
```

```uscita
[2.0, 4.0, 6.0]
[2.0, 0.0, 6.0]
```

## Calcolare un gradiente senza usare .grad {#grad-autograd-grad}
sintassi: torch.autograd.grad(uscita, ingressi)
cosa: Restituisce le derivate come tupla invece di scriverle in `.grad`; con `create_graph=True` si possono derivare ancora.
cerca: torch.autograd.grad derivata seconda hessiana create_graph derivata di ordine superiore
livello: avanzato

```python
import torch

x = torch.tensor(2.0, requires_grad=True)
y = x ** 3
(prima,) = torch.autograd.grad(y, x, create_graph=True)
(seconda,) = torch.autograd.grad(prima, x)
print(prima.item(), seconda.item())
```

```uscita
12.0 12.0
```

## Disattivare il calcolo dei gradienti {#grad-no-grad}
sintassi: with torch.no_grad(): …
cosa: Dentro il blocco le operazioni non vengono registrate: meno memoria e più velocità per valutare un modello o aggiornare i pesi a mano.
cerca: no_grad inferenza valutazione evaluation senza gradiente risparmiare memoria set_grad_enabled
concetto: dati.senza-gradiente
livello: base
vedi: pytorch.grad-inference-mode, pytorch.addestra-valuta

Si può usare anche come decoratore: `@torch.no_grad()` sopra una funzione.

```python
import torch

w = torch.tensor(2.0, requires_grad=True)
with torch.no_grad():
    y = w * 3
print(y.requires_grad, (w * 3).requires_grad)
```

```uscita
False True
```

## Usare inference_mode per l’inferenza {#grad-inference-mode}
sintassi: with torch.inference_mode(): …
cosa: Come `no_grad` ma più veloce: i tensori creati dentro non potranno mai entrare in un calcolo di gradienti.
cerca: inference_mode inferenza predizione veloce no_grad produzione valutare modello
livello: medio

```python
import torch

x = torch.ones(3)
with torch.inference_mode():
    y = x * 2
print(y.tolist(), y.is_inference())
```

```uscita
[2.0, 2.0, 2.0] True
```

## Staccare un tensore dal grafo {#grad-detach}
sintassi: t.detach()
cosa: Restituisce un tensore che condivide i dati ma non ha più legami col grafo dei gradienti: serve prima di convertire in NumPy o di accumulare risultati.
cerca: detach staccare grafo numpy converte gradiente item stop gradient
concetto: dati.stacca-grafo
livello: base

`.numpy()` su un tensore con `requires_grad=True` dà errore: usa `t.detach().numpy()`.

```python
import torch

x = torch.tensor([1.0, 2.0], requires_grad=True)
y = (x * 2).detach()
print(y.requires_grad, y.numpy().tolist())
z = (x * 2).detach() * x
z.sum().backward()
print(x.grad.tolist())
```

```uscita
False [2.0, 4.0]
[2.0, 4.0]
```

## Capire foglie e grafo {#grad-foglie}
sintassi: t.is_leaf · t.grad_fn
cosa: Le foglie sono i tensori creati da te (non da operazioni): solo loro mantengono `.grad`. Gli altri hanno una `grad_fn` che dice come sono nati.
cerca: is_leaf grad_fn retain_grad grafo foglia None gradient non leaf warning
livello: medio

Per leggere il gradiente di un valore intermedio chiama `retain_grad()` prima di `backward()`.

```python
import torch

x = torch.tensor(2.0, requires_grad=True)
y = x * 3
y.retain_grad()
(y ** 2).backward()
print(x.is_leaf, y.is_leaf, y.grad.item(), x.grad.item())
```

```uscita
True False 12.0 36.0
```

## Chiamare backward due volte {#grad-retain-graph}
sintassi: y.backward(retain_graph=True)
cosa: Dopo `backward` il grafo viene liberato; una seconda chiamata sullo stesso risultato dà errore, a meno che la prima abbia `retain_graph=True`.
cerca: retain_graph second time backward due volte grafo liberato errore
livello: medio

L’errore compare di solito quando riusi un tensore calcolato fuori dal ciclo: ricalcolalo a ogni passo.

```python
import torch

x = torch.tensor(1.0, requires_grad=True)
y = x * x * x
y.backward(retain_graph=True)
y.backward()
print(x.grad.item())
try:
    y.backward()
except RuntimeError:
    print('grafo già liberato')
```

```uscita
6.0
grafo già liberato
```

## Capire l’errore «does not require grad» {#grad-errore-richiede}
sintassi: RuntimeError: element 0 of tensors does not require grad
cosa: `backward` è stato chiamato su un risultato che non dipende da nessun tensore con `requires_grad=True`: i dati sono stati staccati o calcolati dentro `no_grad`.
cerca: does not require grad grad_fn errore backward no_grad detach RuntimeError
livello: medio

```python
import torch

x = torch.tensor(2.0)
y = x * 3
try:
    y.backward()
except RuntimeError:
    print('manca requires_grad')
```

```uscita
manca requires_grad
```
