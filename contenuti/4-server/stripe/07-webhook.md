---
argomento: webhook
titolo: Webhook
intro: Ricevere gli eventi di Stripe: corpo grezzo, verifica della firma, tipi di evento, risposte rapide e idempotenza.
---

## Leggere il corpo grezzo della richiesta {#corpo-grezzo}
sintassi: const corpo = await request.text()
cosa: La firma di Stripe copre i byte esatti del corpo: leggilo come testo, senza passare da `request.json()`, che cambierebbe gli spazi.
cerca: raw body corpo grezzo text json firma webhook route handler byte
concetto: servizio.webhook
livello: base
vedi: stripe.verifica-firma, stripe.webhook-express, next.route-corpo-grezzo

Se rileggi il corpo dopo averlo già consumato ottieni un errore: leggilo una volta sola e passa la stringa a `constructEvent`.

```ts
// app/api/webhook/route.ts
export async function POST(request: Request) {
  const corpo = await request.text()
  console.log(`Ricevuti ${corpo.length} caratteri`)
  return new Response(null, { status: 200 })
}
```

## Verificare la firma di un webhook {#verifica-firma}
sintassi: stripe.webhooks.constructEvent(corpo, firma, segreto)
cosa: Controlla l’intestazione `stripe-signature` con il segreto `whsec_…` e restituisce l’evento; se la firma non torna lancia un errore.
cerca: constructEvent stripe-signature whsec firma verifica webhook sicurezza autenticità evento
concetto: servizio.webhook
livello: base
vedi: stripe.corpo-grezzo, stripe.prova-firma-locale, stripe.risposta-rapida, node.hmac

Senza questa verifica chiunque può fingere di essere Stripe e segnare un ordine come pagato. Il segreto è per endpoint: quello della CLI è diverso da quello della Dashboard.

```ts
import Stripe from 'stripe'
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(request: Request) {
  const firma = request.headers.get('stripe-signature')
  if (!firma) return new Response('Firma mancante', { status: 400 })
  try {
    const evento = stripe.webhooks.constructEvent(await request.text(), firma, process.env.STRIPE_WEBHOOK_SECRET!)
    console.log(evento.type)
  } catch {
    return new Response('Firma non valida', { status: 400 })
  }
  return new Response(null, { status: 200 })
}
```

## Webhook con Express {#webhook-express}
sintassi: app.post('/webhook', express.raw({ type: 'application/json' }), gestore)
cosa: In Express il corpo grezzo si ottiene con `express.raw` sulla sola rotta del webhook: `req.body` diventa un Buffer da dare a `constructEvent`.
cerca: express raw body parser buffer webhook middleware json firma rotta
livello: medio
vedi: stripe.verifica-firma

Se registri `express.json()` prima, il corpo è già stato trasformato e la verifica fallisce sempre: metti la rotta del webhook prima.

```ts
import express from 'express'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
const app = express()

app.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  try {
    const evento = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature']!, process.env.STRIPE_WEBHOOK_SECRET!)
    res.json({ ricevuto: evento.type })
  } catch {
    res.status(400).send('Firma non valida')
  }
})
```

## Gestire i tipi di evento {#tipi-evento}
sintassi: switch (evento.type) { case 'checkout.session.completed': … }
cosa: L’evento è un’unione discriminata: dentro ogni `case`, TypeScript sa già che tipo di oggetto trovi in `evento.data.object`.
cerca: event type switch narrowing checkout.session.completed invoice.paid customer.subscription tipi evento gestore
livello: base
vedi: stripe.webhook-checkout-completato, stripe.webhook-invoice-paid, stripe.webhook-abbonamento-aggiornato

Gestisci solo gli eventi che ti servono e rispondi 200 anche agli altri: un 4xx fa ritentare Stripe inutilmente.

```ts
import Stripe from 'stripe'

function gestisci(evento: Stripe.Event): string {
  switch (evento.type) {
    case 'checkout.session.completed': return `ordine ${evento.data.object.client_reference_id}`
    case 'invoice.paid': return `fattura ${evento.data.object.id}`
    case 'customer.subscription.updated': return `abbonamento ${evento.data.object.status}`
    case 'customer.subscription.deleted': return `finito ${evento.data.object.id}`
    default: return 'ignorato'
  }
}
```

## Com’è fatto un evento {#evento-json}
sintassi: { id, type, data: { object } }
cosa: Ogni evento ha un `id` (`evt_…`), un `type` e, in `data.object`, la risorsa che è cambiata (sessione, fattura, abbonamento).
cerca: event json payload struttura evento esempio evt_ data object livemode created
livello: base
prova: sintassi
vedi: stripe.tipi-evento

`livemode` distingue gli eventi reali da quelli di prova. `previous_attributes` compare solo negli aggiornamenti e mostra i valori di prima.

```json
{
  "id": "evt_1Abc",
  "type": "checkout.session.completed",
  "livemode": false,
  "data": {
    "object": {
      "id": "cs_test_1Abc",
      "payment_status": "paid",
      "amount_total": 4900,
      "currency": "eur",
      "client_reference_id": "ordine-1042"
    }
  }
}
```

## Segnare un ordine pagato {#webhook-checkout-completato}
sintassi: case 'checkout.session.completed'
cosa: Quando Checkout finisce, leggi `client_reference_id` per trovare l’ordine e `payment_status` per sapere se i soldi sono arrivati.
cerca: checkout.session.completed ordine pagato payment_status paid client_reference_id evasione
concetto: servizio.pagamento
livello: base
vedi: stripe.metadata-ordine, stripe.evento-doppio

Con i pagamenti ritardati (bonifico) l’evento arriva con `payment_status: 'unpaid'`: l’ordine si evade solo con `checkout.session.async_payment_succeeded`.

```ts
import Stripe from 'stripe'

const ordini = new Map<string, string>([['ordine-1042', 'in attesa']])

function ordinePagato(evento: Stripe.Event) {
  if (evento.type !== 'checkout.session.completed') return
  const sessione = evento.data.object
  if (sessione.payment_status !== 'paid' || !sessione.client_reference_id) return
  ordini.set(sessione.client_reference_id, 'pagato')
}
```

## Registrare il rinnovo di un abbonamento {#webhook-invoice-paid}
sintassi: case 'invoice.paid'
cosa: Stripe emette `invoice.paid` a ogni addebito riuscito, il primo compreso: è il segnale per prolungare l’accesso del cliente.
cerca: invoice.paid rinnovo fattura pagata abbonamento addebito amount_paid subscription_details
concetto: servizio.abbonamento
livello: medio
vedi: stripe.webhook-abbonamento-aggiornato

L’abbonamento a cui appartiene la fattura sta in `parent.subscription_details.subscription` (un id o l’oggetto, se espanso).

```ts
import Stripe from 'stripe'

function rinnovo(evento: Stripe.Event) {
  if (evento.type !== 'invoice.paid') return
  const fattura = evento.data.object
  const abbonamento = fattura.parent?.subscription_details?.subscription
  const id = typeof abbonamento === 'string' ? abbonamento : abbonamento?.id
  console.log(`Fattura ${fattura.id}: incassati ${fattura.amount_paid} centesimi per ${id}`)
}
```

## Seguire i cambi di un abbonamento {#webhook-abbonamento-aggiornato}
sintassi: case 'customer.subscription.updated' · case 'customer.subscription.deleted'
cosa: `updated` scatta a ogni cambio (piano, stato, cancellazione programmata); `deleted` quando l’abbonamento finisce davvero.
cerca: customer.subscription.updated deleted cambio piano stato sincronizzare accesso cancel_at_period_end
concetto: servizio.abbonamento
livello: medio
vedi: stripe.stati-abbonamento, stripe.webhook-invoice-paid

Copia lo stato nel tuo database a ogni evento: è più robusto che dedurlo da una serie di eventi diversi.

```ts
import Stripe from 'stripe'

const stati = new Map<string, string>()

function aggiornaAbbonamento(evento: Stripe.Event) {
  if (evento.type === 'customer.subscription.updated' || evento.type === 'customer.subscription.deleted') {
    const abbonamento = evento.data.object
    stati.set(abbonamento.id, abbonamento.status)
  }
}
```

## Rispondere 2xx subito {#risposta-rapida}
sintassi: return new Response(null, { status: 200 })
cosa: Stripe aspetta una risposta 2xx in pochi secondi, altrimenti ritenta: verifica la firma, metti l’evento in coda e rispondi subito.
cerca: risposta rapida 200 timeout retry coda queue ritenta lavoro lungo ack
livello: medio
vedi: stripe.verifica-firma, stripe.evento-doppio

Su piattaforme serverless il lavoro avviato dopo la risposta può essere interrotto: salva l’evento (database o coda) prima di rispondere.

```ts
import Stripe from 'stripe'

async function accoda(evento: Stripe.Event): Promise<void> {
  console.log(`In coda ${evento.id} (${evento.type})`)
}

export async function ricevi(evento: Stripe.Event) {
  await accoda(evento)
  return new Response(JSON.stringify({ ricevuto: true }), { status: 200 })
}
```

## Evitare di elaborare due volte lo stesso evento {#evento-doppio}
sintassi: if (visti.has(evento.id)) return
cosa: Stripe può consegnare lo stesso evento più volte: registra gli `evt_…` già visti e salta i doppioni.
cerca: idempotenza idempotency duplicati evento doppio retry evt id deduplica
livello: medio
prova: esegui
vedi: stripe.risposta-rapida, stripe.idempotency-key

Nel codice vero i già visti stanno in una tabella con vincolo di unicità sull’id, non in memoria: il server può riavviarsi.

```ts
const visti = new Set<string>()

function elabora(idEvento: string): string {
  if (visti.has(idEvento)) return 'già elaborato'
  visti.add(idEvento)
  return 'elaborato'
}

console.log(elabora('evt_1Abc'))
console.log(elabora('evt_1Abc'))
```

```uscita
elaborato
già elaborato
```

## Provare la verifica della firma senza rete {#prova-firma-locale}
sintassi: stripe.webhooks.generateTestHeaderString({ payload, secret })
cosa: Genera un’intestazione di firma valida per un corpo di prova: così provi `constructEvent` in un test, senza Stripe.
cerca: generateTestHeaderString test firma finta unit test signature mock constructEvent
concetto: sicurezza.firma-hmac
livello: avanzato
prova: esegui
vedi: stripe.verifica-firma

Un corpo modificato dopo la firma deve fallire: è la prova che il controllo funziona.

```ts
import Stripe from 'stripe'

const stripe = new Stripe('sk_test_esempio')
const segreto = 'whsec_esempio'
const corpo = JSON.stringify({ id: 'evt_1', object: 'event', type: 'invoice.paid' })
const firma = stripe.webhooks.generateTestHeaderString({ payload: corpo, secret: segreto })

console.log(stripe.webhooks.constructEvent(corpo, firma, segreto).type)
try {
  stripe.webhooks.constructEvent(`${corpo} `, firma, segreto)
} catch (errore) {
  console.log(errore instanceof Stripe.errors.StripeSignatureVerificationError)
}
```

```uscita
invoice.paid
true
```
