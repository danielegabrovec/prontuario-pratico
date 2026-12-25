---
argomento: avvio
titolo: Stato reattivo
intro: Componente Contatore.svelte in un progetto Svelte 5.
---

## Incrementare con onclick {#esempio}
sintassi: let numero = $state(0)
cosa: Usa lo stato locale del componente per aggiornare il testo del pulsante.
cerca: Svelte Incrementare con onclick Stato reattivo
livello: base
prova: doc
concetto: gui.pulsante

Premi tre volte per vedere «Totale: 3». La sintassi usa le rune di Svelte 5.

```html
<script>
  let numero = $state(0)
</script>

<button onclick={() => numero++}>Totale: {numero}</button>
```
