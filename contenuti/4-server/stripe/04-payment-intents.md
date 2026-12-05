---
argomento: payment-intents
titolo: Payment Intent
intro: Il pagamento «fatto in casa»: creare l’intento sul server, passare il client_secret al browser e seguirne gli stati.
---

## Creare un Payment Intent {#crea-intent}
sintassi: stripe.paymentIntents.create({ amount, currency, automatic_payment_methods })
cosa: Registra su Stripe l’intenzione di incassare un importo; il pagamento vero avviene poi nel browser, con Stripe.js.
cerca: paymentIntents create pagamento intento importo amount currency elements carta
concetto: servizio.pagamento
livello: base
vedi: stripe.importo-centesimi, stripe.client-secret, stripe.stati-intent

`automatic_payment_methods` lascia scegliere a Stripe i metodi attivi nella tua Dashboard. Per un pagamento con pagina già pronta, Checkout è più semplice.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const intent = await stripe.paymentIntents.create({
  amount: 4990,
  currency: 'eur',
  automatic_payment_methods: { enabled: true },
})
console.log(intent.id, intent.status)
```

## Importi in centesimi {#importo-centesimi}
sintassi: Math.round(euro * 100)
cosa: Stripe vuole interi nella più piccola unità della valuta: 49,90 euro sono 4990. Convertili sul server, arrotondando.
cerca: centesimi euro amount intero arrotondare virgola mobile decimali conversione
livello: base
prova: esegui
vedi: stripe.crea-intent

Moltiplicare senza arrotondare può dare 1004.9999999999999. Per alcune valute (yen) l’unità è già intera: nessuna moltiplicazione.

```ts
function euroInCentesimi(euro: number): number {
  return Math.round(euro * 100)
}

console.log(euroInCentesimi(49.9))
console.log(euroInCentesimi(10.05))
```

```uscita
4990
1005
```

## Mandare il client_secret al browser {#client-secret}
sintassi: Response.json({ clientSecret: intent.client_secret })
cosa: Il browser conferma il pagamento con il `client_secret` dell’intento: è l’unico dato dell’intento che il server gli consegna.
cerca: client_secret clientSecret browser elements route handler stripe.js confirmPayment
livello: base
vedi: stripe.crea-intent, stripe.collega-cliente-intent

Nel browser lo passi a Stripe Elements e chiami `stripe.confirmPayment` di Stripe.js: i dati della carta non toccano mai il tuo server. Non registrare il secret nei log.

```ts
// app/api/intent/route.ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST() {
  const intent = await stripe.paymentIntents.create({
    amount: 4990,
    currency: 'eur',
    automatic_payment_methods: { enabled: true },
  })
  return Response.json({ clientSecret: intent.client_secret })
}
```

## Recuperare un Payment Intent {#recupera-intent}
sintassi: stripe.paymentIntents.retrieve(id)
cosa: Rilegge un intento per conoscerne lo stato attuale: serve quando il cliente torna sul sito dopo un pagamento con reindirizzamento.
cerca: retrieve intento stato leggere payment_intent id verificare pagato
livello: base
vedi: stripe.stati-intent

La fonte affidabile dell’esito resta il webhook `payment_intent.succeeded`; la lettura diretta serve a mostrare un messaggio al cliente.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const intent = await stripe.paymentIntents.retrieve('pi_3Abc')
console.log(intent.status, intent.amount, intent.currency)
```

## Stati di un Payment Intent {#stati-intent}
sintassi: intent.status
cosa: Lo stato racconta a che punto è il pagamento: da `requires_payment_method` fino a `succeeded` o `canceled`.
cerca: status stato requires_action requires_payment_method succeeded processing canceled
livello: base
prova: esegui
vedi: stripe.recupera-intent

Stripe può aggiungere nuovi stati in futuro: tieni sempre un caso predefinito. Per un incasso manuale esiste anche `requires_capture`.

```ts
import Stripe from 'stripe'

function descrivi(stato: Stripe.PaymentIntent.Status): string {
  switch (stato) {
    case 'succeeded': return 'pagato'
    case 'processing': return 'in elaborazione'
    case 'requires_action': return 'serve un’azione (es. 3D Secure)'
    case 'requires_payment_method': return 'manca il metodo di pagamento'
    case 'canceled': return 'annullato'
    default: return `stato ${stato}`
  }
}
console.log(descrivi('requires_action'))
```

```uscita
serve un’azione (es. 3D Secure)
```

## Collegare un intento a cliente e ordine {#collega-cliente-intent}
sintassi: stripe.paymentIntents.create({ customer, metadata, receipt_email, description })
cosa: Associa il pagamento a un cliente Stripe e al tuo ordine, e dice dove mandare la ricevuta.
cerca: customer metadata receipt_email description ricevuta ordine collegare cliente
livello: medio
vedi: stripe.crea-intent, stripe.crea-cliente

`metadata` ti torna indietro intatto nel webhook: mettici l’id dell’ordine, non l’intero carrello.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const intent = await stripe.paymentIntents.create({
  amount: 4990,
  currency: 'eur',
  customer: 'cus_Abc123',
  receipt_email: 'marco@example.com',
  description: 'Ordine 1042',
  metadata: { ordine: '1042' },
})
console.log(intent.metadata)
```

## Annullare un Payment Intent {#annulla-intent}
sintassi: stripe.paymentIntents.cancel(id)
cosa: Chiude un intento non ancora pagato (per esempio se il cliente svuota il carrello); un intento già riuscito non si annulla, si rimborsa.
cerca: cancel annullare intento carrello abbandonato canceled
livello: medio
vedi: stripe.stati-intent, stripe.rimborso

Si annulla negli stati `requires_…` (in rari casi anche in `processing`); un intento `succeeded` non si annulla, si rimborsa.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const intent = await stripe.paymentIntents.cancel('pi_3Abc', {
  cancellation_reason: 'abandoned',
})
console.log(intent.status)
```

## Autorizzare ora e incassare dopo {#cattura-dopo}
sintassi: capture_method: 'manual' · stripe.paymentIntents.capture(id)
cosa: Con `capture_method: 'manual'` la carta viene solo autorizzata: l’incasso parte quando chiami `capture`, di solito entro 7 giorni.
cerca: capture manuale autorizzazione preautorizzazione hold incassare dopo requires_capture
livello: avanzato
vedi: stripe.crea-intent

Utile per prenotazioni o merce da verificare: se non catturi in tempo, l’autorizzazione scade e i soldi tornano al cliente.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const intent = await stripe.paymentIntents.create({
  amount: 12000,
  currency: 'eur',
  capture_method: 'manual',
  automatic_payment_methods: { enabled: true },
})
const incassato = await stripe.paymentIntents.capture(intent.id)
console.log(incassato.status)
```

## Rimborsare un pagamento {#rimborso}
sintassi: stripe.refunds.create({ payment_intent, amount })
cosa: Restituisce i soldi al cliente: senza `amount` il rimborso è totale, con `amount` (in centesimi) è parziale.
cerca: refund rimborso restituire soldi parziale totale reso annullare pagamento riuscito
concetto: servizio.pagamento
livello: base
vedi: stripe.annulla-intent, stripe.crea-intent

I rimborsi sono definitivi e il cliente li vede dopo alcuni giorni. Per più rimborsi parziali la somma non può superare l’importo pagato.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const rimborso = await stripe.refunds.create({
  payment_intent: 'pi_3Abc',
  amount: 1000,
  reason: 'requested_by_customer',
})
console.log(rimborso.status, rimborso.amount)
```

## Elencare i pagamenti recenti {#elenca-intent}
sintassi: stripe.paymentIntents.list({ limit, created: { gte } })
cosa: Restituisce gli intenti in ordine dal più recente; con `created` li limiti a un intervallo di date (timestamp Unix in secondi).
cerca: list elenco pagamenti recenti created gte limit filtro data cronologia
livello: medio
vedi: stripe.paginazione-manuale, stripe.auto-paginazione

Il timestamp è in secondi, non in millisecondi: dividi `Date.now()` per mille.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const ieri = Math.floor(Date.now() / 1000) - 86400
const elenco = await stripe.paymentIntents.list({ limit: 5, created: { gte: ieri } })
for (const intent of elenco.data) console.log(intent.id, intent.amount)
```
