---
argomento: avvio
titolo: Tensori
intro: Python con TensorFlow. L’esempio non richiede un acceleratore.
---

## Ridurre un tensore per colonne {#esempio}
sintassi: tf.reduce_mean(valori, axis=0)
cosa: Calcola una media per ogni colonna di una matrice numerica.
cerca: TensorFlow Ridurre un tensore per colonne Tensori
livello: base

Ottieni [2.0, 4.0]. Con axis=1 il calcolo avviene invece riga per riga.

```python
import tensorflow as tf

x = tf.constant([[1., 2.], [3., 6.]])
print(tf.reduce_mean(x, axis=0).numpy().tolist())
```
