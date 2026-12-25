---
argomento: avvio
titolo: Strati della rete
intro: Keras con un backend configurato e NumPy.
---

## Controllare la dimensione di Dense {#esempio}
sintassi: keras.layers.Dense(units)
cosa: Definisci un livello denso e osserva la forma del suo output prima dell’addestramento.
cerca: Keras Controllare la dimensione di Dense Strati della rete
livello: base

Ottieni (2, 4). La prima dimensione è il numero di esempi e la seconda il numero di unità.

```python
import keras
import numpy as np

livello = keras.layers.Dense(4)
y = livello(np.zeros((2, 3), dtype="float32"))
print(tuple(y.shape))
```
