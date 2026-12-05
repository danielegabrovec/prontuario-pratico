---
argomento: abbonamenti
titolo: Abbonamenti e portale clienti
intro: Creare, leggere, cambiare e cancellare abbonamenti; prova gratuita e portale self-service.
---

## Creare un abbonamento da codice {#crea-abbonamento}
sintassi: stripe.subscriptions.create({ customer, items: [{ price }] })
cosa: Attiva un abbonamento per un cliente che ha già un metodo di pagamento salvato; senza carta usa Checkout in modalità abbonamento.
cerca: subscriptions create abbonare cliente price items rinnovo ricorrente payment_behavior
concetto: servizio.abbonamento
livello: medio
vedi: stripe.sessione-abbonamento, stripe.stati-abbonamento, stripe.crea-prezzo-ricorrente

Con `payment_behavior: 'default_incomplete'` l’abbonamento resta `incomplete` finché il primo pagamento non va a buon fine: è il modo più sicuro.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const abbonamento = await stripe.subscriptions.create({
  customer: 'cus_Abc123',
  items: [{ price: 'price_mensile_1Abc' }],
  payment_behavior: 'default_incomplete',
})
console.log(abbonamento.id, abbonamento.status)
```

## Leggere un abbonamento {#leggi-abbonamento}
sintassi: stripe.subscriptions.retrieve(id)
cosa: Restituisce stato, righe e date di un abbonamento; la fine del periodo corrente si legge su ogni riga, in `items.data[0].current_period_end`.
cerca: subscriptions retrieve leggere abbonamento current_period_end rinnovo scadenza items
livello: base
vedi: stripe.stati-abbonamento

Le date sono timestamp Unix in secondi: moltiplica per 1000 per costruire un `Date`.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const abbonamento = await stripe.subscriptions.retrieve('sub_Abc123')
const riga = abbonamento.items.data[0]
console.log(new Date(riga.current_period_end * 1000).toISOString())
```

## Stati di un abbonamento {#stati-abbonamento}
sintassi: abbonamento.status
cosa: `active` e `trialing` danno accesso; `past_due` e `unpaid` indicano pagamenti falliti; `canceled` è finito.
cerca: status stato active trialing past_due unpaid canceled incomplete accesso abbonamento
livello: base
prova: esegui
vedi: stripe.leggi-abbonamento, stripe.webhook-abbonamento-aggiornato

Decidi l’accesso al servizio in una sola funzione e usala ovunque: così un nuovo stato non crea buchi.

```ts
import Stripe from 'stripe'

function haAccesso(stato: Stripe.Subscription.Status): boolean {
  return stato === 'active' || stato === 'trialing'
}

console.log(haAccesso('active'))
console.log(haAccesso('past_due'))
```

```uscita
true
false
```

## Cancellare a fine periodo {#cancella-fine-periodo}
sintassi: stripe.subscriptions.update(id, { cancel_at_period_end: true })
cosa: L’abbonamento resta attivo fino alla scadenza già pagata, poi non si rinnova: è la cancellazione che il cliente si aspetta.
cerca: cancel_at_period_end disdetta annullare rinnovo scadenza disdire abbonamento
livello: base
vedi: stripe.cancella-subito, stripe.riattiva-abbonamento

Lo stato resta `active` e `cancel_at_period_end` diventa `true`: mostralo nell’interfaccia («termina il …»).

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const abbonamento = await stripe.subscriptions.update('sub_Abc123', {
  cancel_at_period_end: true,
})
console.log(abbonamento.status, abbonamento.cancel_at_period_end)
```

## Cancellare subito {#cancella-subito}
sintassi: stripe.subscriptions.cancel(id)
cosa: Chiude l’abbonamento all’istante: lo stato passa a `canceled` e non si rinnova più; non è reversibile.
cerca: subscriptions cancel annullare immediato terminare ora delete stop
livello: medio
vedi: stripe.cancella-fine-periodo

Non rimborsa in automatico il tempo non usato: se serve, crea un rimborso a parte.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const abbonamento = await stripe.subscriptions.cancel('sub_Abc123')
console.log(abbonamento.status)
```

## Riattivare un abbonamento in scadenza {#riattiva-abbonamento}
sintassi: stripe.subscriptions.update(id, { cancel_at_period_end: false })
cosa: Se il cliente ci ripensa prima della fine del periodo, togli la cancellazione programmata e il rinnovo continua.
cerca: riattivare ripristinare annullare disdetta resume cancel_at_period_end false
livello: medio
vedi: stripe.cancella-fine-periodo

Dopo lo stato `canceled` non si torna indietro: serve un nuovo abbonamento.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const abbonamento = await stripe.subscriptions.update('sub_Abc123', {
  cancel_at_period_end: false,
})
console.log(abbonamento.cancel_at_period_end)
```

## Cambiare piano {#cambia-piano}
sintassi: stripe.subscriptions.update(id, { items: [{ id, price }], proration_behavior })
cosa: Sostituisce il prezzo di una riga dell’abbonamento; `proration_behavior` decide se calcolare la differenza sul periodo in corso.
cerca: upgrade downgrade cambiare piano proration calcolo proporzionale prezzo items sostituire
livello: avanzato
vedi: stripe.leggi-abbonamento, stripe.portale-clienti

Serve l’id della riga (`si_…`), non quello del prezzo: leggilo prima da `items.data`.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const attuale = await stripe.subscriptions.retrieve('sub_Abc123')
const abbonamento = await stripe.subscriptions.update('sub_Abc123', {
  items: [{ id: attuale.items.data[0].id, price: 'price_annuale_1Abc' }],
  proration_behavior: 'create_prorations',
})
console.log(abbonamento.items.data[0].price.id)
```

## Aprire il portale clienti {#portale-clienti}
sintassi: stripe.billingPortal.sessions.create({ customer, return_url })
cosa: Crea un link a una pagina di Stripe dove il cliente cambia carta, scarica le fatture e disdice da solo.
cerca: billing portal customer portal portale clienti gestire abbonamento self-service return_url
concetto: servizio.abbonamento
livello: base
vedi: stripe.cancella-fine-periodo, stripe.crea-cliente

Il portale va attivato e configurato una volta nella Dashboard (cosa può fare il cliente). Il link dura poco: creane uno a ogni clic.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const portale = await stripe.billingPortal.sessions.create({
  customer: 'cus_Abc123',
  return_url: 'https://example.com/account',
})
console.log(portale.url)
```

## Offrire una prova gratuita {#prova-gratuita}
sintassi: subscription_data: { trial_period_days: 14 }
cosa: In Checkout la carta viene raccolta subito ma il primo addebito parte dopo i giorni di prova; lo stato iniziale è `trialing`.
cerca: trial prova gratuita free trial trial_period_days giorni prova subscription_data
livello: medio
vedi: stripe.sessione-abbonamento, stripe.stati-abbonamento

Stripe invia l’evento `customer.subscription.trial_will_end` tre giorni prima della fine: usalo per avvisare il cliente.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const sessione = await stripe.checkout.sessions.create({
  mode: 'subscription',
  line_items: [{ price: 'price_mensile_1Abc', quantity: 1 }],
  subscription_data: { trial_period_days: 14 },
  success_url: 'https://example.com/benvenuto',
  cancel_url: 'https://example.com/prezzi',
})
console.log(sessione.url)
```
