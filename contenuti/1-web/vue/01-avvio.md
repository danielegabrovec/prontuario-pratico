---
argomento: avvio
titolo: Reattività ed eventi
intro: File Contatore.vue in un progetto Vue 3, importato nella pagina principale.
---

## Aggiornare un ref al clic {#esempio}
sintassi: @click="numero++"
cosa: Incrementa un valore reattivo dal modello di un componente.
cerca: Vue Aggiornare un ref al clic Reattività ed eventi
livello: base
prova: doc
concetto: gui.pulsante

Dopo due clic compare 2. Nello script si usa numero.value, nel template Vue espone il valore del ref.

```html
<script setup>
import { ref } from 'vue'
const numero = ref(0)
</script>

<template>
  <button @click="numero++">Totale: {{ numero }}</button>
</template>
```
