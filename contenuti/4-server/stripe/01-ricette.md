---
argomento: ricette
titolo: Ricette pronte
intro: I compiti più cercati con Stripe, ognuno completo: Checkout, abbonamenti, portale clienti, webhook, rimborsi e catalogo.
---

## Incassare un pagamento con Checkout in Next.js {#ricetta-checkout-next}
tipo: ricetta
cosa: Un route handler che riceve il prodotto scelto, ricalcola il prezzo sul server e restituisce l’indirizzo della pagina di pagamento di Stripe.
cerca: checkout next.js pagamento una tantum acquisto carrello route handler pagare
concetto: servizio.pagamento
livello: base
vedi: stripe.sessione-pagamento, stripe.reindirizza-checkout, stripe.webhook-checkout-completato

### 1. Tenere i prezzi sul server
cosa: Il browser manda solo un codice prodotto; l’id del prezzo di Stripe sta in una mappa che il client non può alterare.

```ts
const prezzi: Record<string, string> = { corso: 'price_corso_1Abc', guida: 'price_guida_1Abc' }
```

### 2. Creare la sessione
cosa: `mode: 'payment'` per un acquisto singolo; `client_reference_id` lega la sessione al tuo ordine.

```ts
const sessione = await stripe.checkout.sessions.create({ mode: 'payment', line_items, success_url, cancel_url })
```

### 3. Restituire l’indirizzo
cosa: Il browser riceve `url` e vi porta il cliente con `window.location.href`.

```ts
return Response.json({ url: sessione.url })
```

### Completo

```ts
// app/api/checkout/route.ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
const sito = process.env.NEXT_PUBLIC_SITO ?? 'http://localhost:3000'

const prezzi: Record<string, string> = {
  corso: 'price_corso_1Abc',
  guida: 'price_guida_1Abc',
}

export async function POST(request: Request) {
  const { prodotto, ordine } = (await request.json()) as { prodotto?: string; ordine?: string }
  const prezzo = prodotto ? prezzi[prodotto] : undefined
  if (!prezzo) return Response.json({ errore: 'Prodotto sconosciuto' }, { status: 400 })

  const sessione = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: [{ price: prezzo, quantity: 1 }],
    client_reference_id: ordine,
    success_url: `${sito}/grazie?sessione={CHECKOUT_SESSION_ID}`,
    cancel_url: `${sito}/carrello`,
  })
  return Response.json({ url: sessione.url })
}
```

## Attivare un abbonamento mensile con Checkout {#ricetta-abbonamento}
tipo: ricetta
cosa: Trova o crea il cliente Stripe per un’email, poi apre Checkout in modalità abbonamento con 14 giorni di prova.
cerca: abbonamento mensile subscription checkout prova gratuita customer email piano ricorrente
concetto: servizio.abbonamento
livello: medio
vedi: stripe.sessione-abbonamento, stripe.prova-gratuita, stripe.cerca-cliente-email

### 1. Riusare il cliente
cosa: Cerca per email prima di creare: eviti più clienti Stripe per la stessa persona.

```ts
const trovati = await stripe.customers.list({ email, limit: 1 })
const cliente = trovati.data[0] ?? (await stripe.customers.create({ email }))
```

### 2. Aprire la sessione
cosa: Con `customer` Checkout collega l’abbonamento al cliente; `subscription_data` imposta la prova.

```ts
subscription_data: { trial_period_days: 14 }
```

### Completo

```ts
// app/api/abbonati/route.ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
const sito = process.env.NEXT_PUBLIC_SITO ?? 'http://localhost:3000'

async function trovaOCreaCliente(email: string) {
  const trovati = await stripe.customers.list({ email, limit: 1 })
  return trovati.data[0] ?? (await stripe.customers.create({ email }))
}

export async function POST(request: Request) {
  const { email } = (await request.json()) as { email?: string }
  if (!email) return Response.json({ errore: 'Email mancante' }, { status: 400 })

  const cliente = await trovaOCreaCliente(email)
  const sessione = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer: cliente.id,
    line_items: [{ price: 'price_mensile_1Abc', quantity: 1 }],
    subscription_data: { trial_period_days: 14 },
    success_url: `${sito}/benvenuto`,
    cancel_url: `${sito}/prezzi`,
  })
  return Response.json({ url: sessione.url })
}
```

## Far gestire l’abbonamento dal portale clienti {#ricetta-portale}
tipo: ricetta
cosa: Un endpoint che crea il link al portale clienti di Stripe e vi reindirizza: carta, fatture e disdetta si gestiscono lì.
cerca: customer portal portale clienti billing portal gestire abbonamento fatture disdetta link
concetto: servizio.abbonamento
livello: base
vedi: stripe.portale-clienti, stripe.cancella-fine-periodo

### 1. Trovare il cliente Stripe dell’utente
cosa: Nel codice vero l’id `cus_…` sta nella tabella degli utenti; qui è una mappa di esempio.

```ts
const clientiStripe = new Map([['anna@example.com', 'cus_Abc123']])
```

### 2. Creare la sessione del portale
cosa: `return_url` è la pagina a cui il cliente torna con il pulsante «indietro» del portale.

```ts
const portale = await stripe.billingPortal.sessions.create({ customer, return_url })
```

### Completo

```ts
// app/api/portale/route.ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
const sito = process.env.NEXT_PUBLIC_SITO ?? 'http://localhost:3000'
const clientiStripe = new Map([['anna@example.com', 'cus_Abc123']])

export async function POST(request: Request) {
  const { email } = (await request.json()) as { email?: string }
  const customer = email ? clientiStripe.get(email) : undefined
  if (!customer) return Response.json({ errore: 'Nessun abbonamento' }, { status: 404 })

  const portale = await stripe.billingPortal.sessions.create({
    customer,
    return_url: `${sito}/account`,
  })
  return Response.redirect(portale.url, 303)
}
```

## Segnare l’ordine pagato con un webhook {#ricetta-webhook-ordine}
tipo: ricetta
cosa: Un endpoint che verifica la firma di Stripe, ignora gli eventi già visti e marca l’ordine come pagato quando Checkout si chiude.
cerca: webhook ordine pagato checkout.session.completed firma constructEvent idempotenza evasione
concetto: servizio.webhook
livello: medio
vedi: stripe.verifica-firma, stripe.webhook-checkout-completato, stripe.evento-doppio, next.ricetta-webhook

### 1. Verificare la firma
cosa: Leggi il corpo come testo e passalo con l’intestazione `stripe-signature` a `constructEvent`.

```ts
const evento = stripe.webhooks.constructEvent(corpo, firma, segreto)
```

### 2. Saltare i doppioni
cosa: Stripe può ripetere un evento: ricorda gli `evt_…` già elaborati.

```ts
if (visti.has(evento.id)) return new Response(null, { status: 200 })
```

### 3. Segnare l’ordine
cosa: Con `payment_status` uguale a `paid` l’ordine collegato da `client_reference_id` passa a pagato.

```ts
ordini.set(sessione.client_reference_id, 'pagato')
```

### Completo

```ts
// app/api/webhook/route.ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
const ordini = new Map<string, string>()
const visti = new Set<string>()

export async function POST(request: Request) {
  const firma = request.headers.get('stripe-signature')
  if (!firma) return new Response('Firma mancante', { status: 400 })

  let evento: Stripe.Event
  try {
    evento = stripe.webhooks.constructEvent(await request.text(), firma, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return new Response('Firma non valida', { status: 400 })
  }
  if (visti.has(evento.id)) return new Response(null, { status: 200 })
  visti.add(evento.id)

  if (evento.type === 'checkout.session.completed' || evento.type === 'checkout.session.async_payment_succeeded') {
    const sessione = evento.data.object
    if (sessione.payment_status === 'paid' && sessione.client_reference_id) {
      ordini.set(sessione.client_reference_id, 'pagato')
      console.log(`Ordine ${sessione.client_reference_id} pagato: ${sessione.amount_total} centesimi`)
    }
  }
  return new Response(null, { status: 200 })
}
```

## Rimborsare un ordine {#ricetta-rimborso}
tipo: ricetta
cosa: Trova il pagamento di un ordine e lo rimborsa per intero o in parte, senza rischio di rimborsarlo due volte se la richiesta si ripete.
cerca: rimborso refund ordine restituire soldi parziale idempotency payment_intent reso
concetto: servizio.pagamento
livello: medio
vedi: stripe.rimborso, stripe.idempotency-key, stripe.errore-stripe

### 1. Collegare ordine e pagamento
cosa: Salva il `payment_intent` quando l’ordine risulta pagato: serve per rimborsare.

```ts
const pagamenti = new Map([['ordine-1042', 'pi_3Abc']])
```

### 2. Rimborsare con chiave di idempotenza
cosa: La chiave nasce dall’ordine e dall’importo: una richiesta ripetuta non crea un secondo rimborso.

```ts
await stripe.refunds.create({ payment_intent, amount }, { idempotencyKey: `rimborso-${ordine}-${amount}` })
```

### Completo

```ts
// app/api/rimborso/route.ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
const pagamenti = new Map([['ordine-1042', 'pi_3Abc']])

export async function POST(request: Request) {
  const { ordine, importo } = (await request.json()) as { ordine?: string; importo?: number }
  const pagamento = ordine ? pagamenti.get(ordine) : undefined
  if (!ordine || !pagamento) return Response.json({ errore: 'Ordine non trovato' }, { status: 404 })

  try {
    const rimborso = await stripe.refunds.create(
      { payment_intent: pagamento, amount: importo, reason: 'requested_by_customer' },
      { idempotencyKey: `rimborso-${ordine}-${importo ?? 'totale'}` },
    )
    return Response.json({ stato: rimborso.status, importo: rimborso.amount })
  } catch (errore) {
    if (errore instanceof Stripe.errors.StripeError) {
      return Response.json({ errore: errore.message }, { status: 400 })
    }
    throw errore
  }
}
```

## Creare un prodotto con prezzo mensile e annuale {#ricetta-catalogo}
tipo: ricetta
cosa: Uno script che crea un prodotto e due prezzi ricorrenti, mensile e annuale, e stampa gli id da usare in Checkout.
cerca: catalogo prodotto prezzo mensile annuale piano listino script setup price id
livello: medio
vedi: stripe.crea-prodotto, stripe.crea-prezzo-ricorrente

### 1. Creare il prodotto
cosa: Il prodotto è il «cosa vendi»; i prezzi sono «a quanto e ogni quanto».

```ts
const prodotto = await stripe.products.create({ name: 'Abbonamento Famiglia' })
```

### 2. Aggiungere i prezzi
cosa: Importi in centesimi; `interval` sceglie mese o anno.

```ts
await stripe.prices.create({ product: prodotto.id, currency: 'eur', unit_amount: 900, recurring: { interval: 'month' } })
```

### Completo

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const prodotto = await stripe.products.create({
  name: 'Abbonamento Famiglia',
  metadata: { gruppo: 'Famiglia' },
})

const piani = [
  { nome: 'mensile', importo: 900, intervallo: 'month' },
  { nome: 'annuale', importo: 9000, intervallo: 'year' },
] as const

for (const piano of piani) {
  const prezzo = await stripe.prices.create({
    product: prodotto.id,
    currency: 'eur',
    unit_amount: piano.importo,
    nickname: piano.nome,
    recurring: { interval: piano.intervallo },
  })
  console.log(`${piano.nome}: ${prezzo.id}`)
}
```

## Pagare con un modulo personalizzato {#ricetta-intent}
tipo: ricetta
cosa: Il server calcola l’importo dell’ordine, crea il Payment Intent e consegna al browser solo il `client_secret` per Stripe Elements.
cerca: payment intent elements client_secret modulo personalizzato pagamento incorporato importo server
concetto: servizio.pagamento
livello: medio
vedi: stripe.crea-intent, stripe.client-secret, stripe.importo-centesimi

### 1. Calcolare l’importo sul server
cosa: Somma le righe dell’ordine in centesimi dai dati che possiedi tu, non da quelli del browser.

```ts
const totale = righe.reduce((somma, riga) => somma + riga.centesimi * riga.quantita, 0)
```

### 2. Creare l’intento e restituire il secret
cosa: Con `metadata` il webhook `payment_intent.succeeded` ritrova l’ordine.

```ts
return Response.json({ clientSecret: intent.client_secret })
```

### Completo

```ts
// app/api/intent/route.ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const ordini: Record<string, { centesimi: number; quantita: number }[]> = {
  'ordine-1042': [{ centesimi: 2500, quantita: 2 }, { centesimi: 490, quantita: 1 }],
}

export async function POST(request: Request) {
  const { ordine } = (await request.json()) as { ordine?: string }
  const righe = ordine ? ordini[ordine] : undefined
  if (!ordine || !righe) return Response.json({ errore: 'Ordine non trovato' }, { status: 404 })

  const totale = righe.reduce((somma, riga) => somma + riga.centesimi * riga.quantita, 0)
  const intent = await stripe.paymentIntents.create({
    amount: totale,
    currency: 'eur',
    automatic_payment_methods: { enabled: true },
    metadata: { ordine },
  })
  return Response.json({ clientSecret: intent.client_secret })
}
```

## Disdire un abbonamento a fine periodo {#ricetta-disdetta}
tipo: ricetta
cosa: Un endpoint che programma la fine dell’abbonamento alla scadenza già pagata e restituisce la data fino a cui il cliente ha accesso.
cerca: disdetta cancellare abbonamento fine periodo cancel_at_period_end data scadenza accesso
concetto: servizio.abbonamento
livello: medio
vedi: stripe.cancella-fine-periodo, stripe.riattiva-abbonamento, stripe.leggi-abbonamento

### 1. Programmare la cancellazione
cosa: `cancel_at_period_end: true` non interrompe nulla subito: l’abbonamento si ferma al prossimo rinnovo.

```ts
const abbonamento = await stripe.subscriptions.update(id, { cancel_at_period_end: true })
```

### 2. Leggere la data di fine
cosa: La fine del periodo corrente sta sulla riga dell’abbonamento, come timestamp in secondi.

```ts
const fine = new Date(abbonamento.items.data[0].current_period_end * 1000)
```

### Completo

```ts
// app/api/disdetta/route.ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(request: Request) {
  const { abbonamento: id } = (await request.json()) as { abbonamento?: string }
  if (!id) return Response.json({ errore: 'Abbonamento mancante' }, { status: 400 })

  const abbonamento = await stripe.subscriptions.update(id, { cancel_at_period_end: true })
  const fine = new Date(abbonamento.items.data[0].current_period_end * 1000)
  return Response.json({
    stato: abbonamento.status,
    accessoFinoAl: fine.toISOString().slice(0, 10),
  })
}
```
