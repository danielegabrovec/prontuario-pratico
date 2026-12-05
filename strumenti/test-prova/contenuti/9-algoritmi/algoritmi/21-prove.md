---
argomento: prove
titolo: Prove delle varianti di un algoritmo
---

## Somma di un elenco {#t-uguali-ok}
tipo: algoritmo
cosa: Deve passare: tutte le varianti stampano la stessa cosa.
cerca: prova collaudo algoritmo varianti
tempo: O(n)
spazio: O(1)

### Passi

1. Parti da zero.
2. Aggiungi ogni numero.

```js
console.log([12, 4, 7].reduce((a, b) => a + b, 0))
```

```python
print(sum([12, 4, 7]))
```

## Varianti discordi {#t-discordi}
tipo: algoritmo
cosa: La variante go stampa una cosa diversa: solo lei deve fallire.
cerca: prova collaudo algoritmo varianti diverse
tempo: O(n)
spazio: O(1)

### Passi

1. Parti da zero.
2. Aggiungi ogni numero.

```js
console.log(23)
```

```python
print(23)
```

```go
import "fmt"

fmt.Println(24)
```
