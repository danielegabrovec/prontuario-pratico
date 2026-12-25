---
argomento: avvio
titolo: Regressione
intro: Python con scikit-learn installato.
---

## Stimare un valore con una retta {#esempio}
sintassi: LinearRegression().fit(X, y)
cosa: Adatta una retta a tre coppie di dati sintetici e calcola una previsione.
cerca: scikit-learn Stimare un valore con una retta Regressione
livello: base

Il modello restituisce 7.0. La doppia parentesi indica una matrice con una riga e una variabile.

```python
from sklearn.linear_model import LinearRegression

modello = LinearRegression().fit([[0], [1], [2]], [1, 3, 5])
print(round(modello.predict([[3]])[0], 2))
```
