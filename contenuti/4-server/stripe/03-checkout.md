---
argomento: checkout
titolo: Stripe Checkout
intro: La pagina di pagamento ospitata da Stripe: creare la sessione, reindirizzare il cliente e leggere l’esito.
---

## Creare una sessione di pagamento {#sessione-pagamento}
sintassi: stripe.checkout.sessions.create({ mode: 'payment', line_items, success_url, cancel_url })
cosa: Crea la pagina di pagamento ospitata da Stripe per un acquisto singolo: la risposta contiene l’indirizzo a cui mandare il cliente.
cerca: checkout session create pagamento una tantum line_items price success_url cancel_url acquisto
concetto: servizio.pagamento
livello: base
vedi: stripe.reindirizza-checkout, stripe.prezzo-al-volo, stripe.sessione-abbonamento

Il campo `price` è l’id di un prezzo creato nella Dashboard o da codice (`price_…`). Gli importi non li scrivi qui: li decide il prezzo.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const sessione = await stripe.checkout.sessions.create({
  mode: 'payment',
  line_items: [{ price: 'price_1Abc', quantity: 1 }],
  success_url: 'https://example.com/grazie',
  cancel_url: 'https://example.com/carrello',
})
console.log(sessione.id, sessione.url)
```

## Pagare un importo senza creare il prodotto {#prezzo-al-volo}
sintassi: line_items: [{ price_data: { currency, unit_amount, product_data }, quantity }]
cosa: Con `price_data` descrivi il prezzo dentro la richiesta, senza crearlo prima: utile per importi calcolati dal server.
cerca: price_data product_data unit_amount importo dinamico centesimi riga inline custom
livello: medio
vedi: stripe.sessione-pagamento

`unit_amount` è in centesimi: 2500 sono 25,00 euro. Non fidarti mai di un importo arrivato dal browser; ricalcolalo sul server.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const prezzo = { currency: 'eur', unit_amount: 2500, product_data: { name: 'Lezione di prova' } }

const sessione = await stripe.checkout.sessions.create({
  mode: 'payment',
  line_items: [{ price_data: prezzo, quantity: 2 }],
  success_url: 'https://example.com/grazie',
  cancel_url: 'https://example.com/carrello',
})
console.log(sessione.amount_total)
```

## Sessione per un abbonamento {#sessione-abbonamento}
sintassi: stripe.checkout.sessions.create({ mode: 'subscription', line_items })
cosa: Con `mode: 'subscription'` serve almeno un prezzo ricorrente: Checkout raccoglie la carta e crea l’abbonamento dopo il pagamento.
cerca: subscription mensile ricorrente recurring checkout mode abbonarsi piano
concetto: servizio.abbonamento
livello: base
vedi: stripe.sessione-pagamento, stripe.prova-gratuita, stripe.crea-prezzo-ricorrente

Solo prezzi `one_time` in modalità `subscription`, o un prezzo ricorrente in modalità `payment`, danno un errore di richiesta non valida.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const sessione = await stripe.checkout.sessions.create({
  mode: 'subscription',
  line_items: [{ price: 'price_mensile_1Abc', quantity: 1 }],
  success_url: 'https://example.com/benvenuto',
  cancel_url: 'https://example.com/prezzi',
})
console.log(sessione.mode)
```

## Mandare il cliente a Checkout {#reindirizza-checkout}
sintassi: Response.redirect(sessione.url, 303)
cosa: Dopo aver creato la sessione, rispondi con un redirect 303 verso `sessione.url`: il browser passa alla pagina di Stripe.
cerca: redirect 303 url checkout route handler form post next reindirizzare
livello: base
vedi: stripe.sessione-pagamento, stripe.successo-con-id

Il 303 trasforma la POST del form in una GET sulla pagina di Stripe. `url` può essere `null` se la sessione non è ospitata da Stripe: controllalo.

```ts
// app/api/checkout/route.ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST() {
  const sessione = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: [{ price: 'price_1Abc', quantity: 1 }],
    success_url: 'https://example.com/grazie',
    cancel_url: 'https://example.com/carrello',
  })
  if (!sessione.url) return Response.json({ errore: 'Sessione senza url' }, { status: 500 })
  return Response.redirect(sessione.url, 303)
}
```

## Ritrovare la sessione dopo il pagamento {#successo-con-id}
sintassi: success_url: 'https://…/grazie?sessione={CHECKOUT_SESSION_ID}'
cosa: Stripe sostituisce `{CHECKOUT_SESSION_ID}` con l’id vero: la pagina di ringraziamento può chiedere la sessione e mostrare l’esito.
cerca: CHECKOUT_SESSION_ID segnaposto success_url ritorno grazie pagina conferma
livello: base
vedi: stripe.recupera-sessione

Le parentesi graffe vanno scritte così, senza codificarle. La pagina di ringraziamento non è una prova sufficiente per marcare l’ordine pagato: usa il webhook.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const sessione = await stripe.checkout.sessions.create({
  mode: 'payment',
  line_items: [{ price: 'price_1Abc', quantity: 1 }],
  success_url: 'https://example.com/grazie?sessione={CHECKOUT_SESSION_ID}',
  cancel_url: 'https://example.com/carrello',
})
console.log(sessione.success_url)
```

## Recuperare una sessione {#recupera-sessione}
sintassi: stripe.checkout.sessions.retrieve(id, { expand: ['line_items'] })
cosa: Legge una sessione già creata: `payment_status` dice se il cliente ha pagato e `expand` aggiunge le righe acquistate.
cerca: retrieve sessione payment_status paid expand line_items leggere esito ordine
livello: base
vedi: stripe.successo-con-id, stripe.righe-sessione

`payment_status` vale `paid`, `unpaid` o `no_payment_required`. Con metodi di pagamento lenti (bonifico) una sessione completata può essere ancora `unpaid`.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const sessione = await stripe.checkout.sessions.retrieve('cs_test_1Abc', {
  expand: ['line_items'],
})
console.log(sessione.payment_status, sessione.line_items?.data.length)
```

## Elencare le righe di una sessione {#righe-sessione}
sintassi: stripe.checkout.sessions.listLineItems(id)
cosa: Restituisce i prodotti acquistati in una sessione, con descrizione, quantità e totale di ogni riga.
cerca: line items righe prodotti acquistati descrizione quantità amount_total elenco
livello: medio
vedi: stripe.recupera-sessione

Le righe sono paginate come ogni elenco di Stripe: `limit` ne chiede fino a 100 alla volta.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const righe = await stripe.checkout.sessions.listLineItems('cs_test_1Abc', { limit: 10 })
for (const riga of righe.data) {
  console.log(riga.description, riga.quantity, riga.amount_total)
}
```

## Collegare la sessione al tuo ordine {#metadata-ordine}
sintassi: { client_reference_id: idOrdine, metadata: { ordine: idOrdine } }
cosa: `client_reference_id` e `metadata` portano il tuo id d’ordine dentro la sessione: nel webhook sai quale ordine segnare pagato.
cerca: metadata client_reference_id ordine id riferimento collegare webhook associare
livello: base
vedi: stripe.sessione-pagamento, stripe.webhook-checkout-completato

I valori di `metadata` sono sempre stringhe, fino a 50 chiavi. Non metterci dati sensibili: sono visibili nella Dashboard.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const sessione = await stripe.checkout.sessions.create({
  mode: 'payment',
  line_items: [{ price: 'price_1Abc', quantity: 1 }],
  client_reference_id: 'ordine-1042',
  metadata: { ordine: 'ordine-1042', contatto: 'Anna Bianchi' },
  success_url: 'https://example.com/grazie',
  cancel_url: 'https://example.com/carrello',
})
console.log(sessione.client_reference_id, sessione.metadata)
```

## Precompilare l’email del cliente {#email-cliente}
sintassi: customer_email: 'nome@example.com'
cosa: Riempie il campo email di Checkout con l’indirizzo che già conosci, così il cliente non lo riscrive e la ricevuta arriva lì.
cerca: customer_email precompilare email cliente ricevuta prefill customer collegare
livello: base
vedi: stripe.sessione-pagamento, stripe.crea-cliente

Per un cliente già registrato su Stripe passa invece `customer: 'cus_…'`: i due campi non si usano insieme.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const sessione = await stripe.checkout.sessions.create({
  mode: 'payment',
  line_items: [{ price: 'price_1Abc', quantity: 1 }],
  customer_email: 'anna@example.com',
  success_url: 'https://example.com/grazie',
  cancel_url: 'https://example.com/carrello',
})
console.log(sessione.customer_email)
```
