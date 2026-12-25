---
argomento: avvio
titolo: Associazione di eventi
intro: File TypeScript in un’applicazione Angular. Importa il componente nel genitore e inserisci il tag app-conta.
---

## Aggiornare un contatore nel template {#esempio}
sintassi: (click)="numero = numero + 1"
cosa: Collega il clic sul pulsante a un campo del componente.
cerca: Angular Aggiornare un contatore nel template Associazione di eventi
livello: base
prova: doc
concetto: gui.pulsante

Il testo passa da 0 a 1 al primo clic. Il nome dell’evento va fra parentesi tonde.

```ts
import { Component } from '@angular/core'

@Component({
  selector: 'app-conta',
  standalone: true,
  template: '<button (click)="numero = numero + 1">{{ numero }}</button>'
})
export class Conta { numero = 0 }
```
