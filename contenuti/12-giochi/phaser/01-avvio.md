---
argomento: avvio
titolo: Primitive grafiche
intro: Metodo create di una scena Phaser già avviata.
---

## Aggiungere un rettangolo alla scena {#esempio}
sintassi: this.add.rectangle(x, y, w, h, colore)
cosa: Disegna un rettangolo usando coordinate, dimensioni e colore in esadecimale.
cerca: Phaser Aggiungere un rettangolo alla scena Primitive grafiche
livello: base

Il vertice superiore sinistro è a 100, 80. Senza setOrigin il riferimento è il centro del rettangolo.

```js
const r = this.add.rectangle(100, 80, 60, 20, 0x116699)
r.setOrigin(0, 0)
```
