---
argomento: ricerca
titolo: Ricerca
---

## Ricerca binaria {#ricerca-binaria}
tipo: algoritmo
cosa: Trova un valore in un elenco ordinato dimezzando ogni volta la parte da guardare.
tempo: O(log n)
spazio: O(1)
cerca: binary search dicotomica bisezione ordinato
concetto: ricerca.binaria
livello: base

Funziona solo se l’elenco è già ordinato.

### Passi

1. Guarda l’elemento a metà.
2. Se è quello cercato, hai **finito**.
3. Se è più grande, ripeti sulla metà sinistra; altrimenti sulla destra.

```js
const cerca = (a, x) => {
  let da = 0, a2 = a.length - 1
  while (da <= a2) {
    const m = (da + a2) >> 1
    if (a[m] === x) return m
    if (a[m] < x) da = m + 1
    else a2 = m - 1
  }
  return -1
}
console.log(cerca([1, 3, 5, 7], 5))
```

```python
def cerca(a, x):
    da, a2 = 0, len(a) - 1
    while da <= a2:
        m = (da + a2) // 2
        if a[m] == x:
            return m
        if a[m] < x:
            da = m + 1
        else:
            a2 = m - 1
    return -1
print(cerca([1, 3, 5, 7], 5))
```

```uscita
2
```
