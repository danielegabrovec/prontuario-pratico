---
argomento: prove
titolo: Prove di Stripe
---

## Firma di un webhook verificata in locale {#t-webhook-ok}
cosa: Deve passare: eseguito in Node senza rete, con i tipi veri di stripe.
cerca: prova collaudo stripe webhook firma
prova: esegui

```ts
import Stripe from 'stripe'

const stripe = new Stripe('sk_test_prova')
const segreto = 'whsec_prova'
const corpo = JSON.stringify({ id: 'evt_1', object: 'event', type: 'checkout.session.completed', data: { object: {} } })
const firma = stripe.webhooks.generateTestHeaderString({ payload: corpo, secret: segreto })
const evento = stripe.webhooks.constructEvent(corpo, firma, segreto)
console.log(evento.type)
```

```uscita
checkout.session.completed
```
