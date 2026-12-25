---
argomento: avvio
titolo: Campioni audio
intro: Console del browser. Esempio con OfflineAudioContext senza altoparlanti.
---

## Calcolare la durata di un buffer {#esempio}
sintassi: buffer.duration
cosa: Crea un buffer mono silenzioso e ricava la durata dal numero di campioni.
cerca: Web Audio Calcolare la durata di un buffer Campioni audio
livello: base

Ottieni 0.5 secondi perché 24.000 campioni a 48.000 Hz occupano mezzo secondo.

```js
const ctx = new OfflineAudioContext(1, 24000, 48000)
const buffer = ctx.createBuffer(1, 24000, 48000)
console.log(buffer.duration)
```
