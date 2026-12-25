---
argomento: avvio
titolo: Forme vettoriali
intro: Documento HTML, dentro body. Non sono necessarie librerie.
---

## Centrare un cerchio nel riquadro {#esempio}
sintassi: <circle cx="50" cy="50" r="32" />
cosa: Disegna una circonferenza piena in un sistema di coordinate ridimensionabile.
cerca: SVG Centrare un cerchio nel riquadro Forme vettoriali
livello: base

Il centro coincide con quello della vista. Cambia width per ridimensionare l’immagine senza cambiare il raggio nelle coordinate interne.

```html
<svg viewBox="0 0 100 100" width="160" role="img" aria-label="Cerchio blu">
  <circle cx="50" cy="50" r="32" fill="#1560a0" />
</svg>
```
