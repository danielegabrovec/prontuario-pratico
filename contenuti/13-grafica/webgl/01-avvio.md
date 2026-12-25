---
argomento: avvio
titolo: Buffer colore
intro: Pagina HTML con un elemento canvas già presente.
---

## Riempire il canvas con un colore {#esempio}
sintassi: gl.clear(gl.COLOR_BUFFER_BIT)
cosa: Imposta il colore di pulizia e applicalo al buffer del canvas.
cerca: WebGL Riempire il canvas con un colore Buffer colore
livello: base

Il canvas assume un colore azzurro. clearColor configura il valore, mentre clear esegue la pulizia.

```js
const gl = document.querySelector("canvas").getContext("webgl")
if (gl) {
  gl.clearColor(0, 0.4, 0.6, 1)
  gl.clear(gl.COLOR_BUFFER_BIT)
} else {
  console.log("WebGL non disponibile")
}
```
