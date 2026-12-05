---
argomento: clienti-prodotti
titolo: Clienti, prodotti e prezzi
intro: Creare e leggere clienti, prodotti e prezzi, e scorrere gli elenchi lunghi.
---

## Creare un cliente {#crea-cliente}
sintassi: stripe.customers.create({ name, email, metadata })
cosa: Registra un cliente su Stripe: i suoi pagamenti, abbonamenti e ricevute restano collegati a un solo id `cus_…`.
cerca: customers create nuovo cliente anagrafica cus_ registrare email nome
livello: base
vedi: stripe.leggi-cliente, stripe.aggiorna-cliente, stripe.sessione-abbonamento

Salva l’id `cus_…` nella tua tabella degli utenti: ti serve per il portale clienti e per ritrovare gli abbonamenti.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const cliente = await stripe.customers.create({
  name: 'Anna Bianchi',
  email: 'anna@example.com',
  metadata: { utente: '17' },
})
console.log(cliente.id)
```

## Leggere un cliente {#leggi-cliente}
sintassi: stripe.customers.retrieve(id)
cosa: Restituisce il cliente, oppure un oggetto con `deleted: true` se è stato cancellato: controllalo prima di leggere i campi.
cerca: customers retrieve leggere cliente deleted cancellato DeletedCustomer
livello: base
vedi: stripe.crea-cliente

Il tipo di ritorno è `Customer | DeletedCustomer`: senza il controllo di `deleted`, TypeScript non ti lascia leggere `email`.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const cliente = await stripe.customers.retrieve('cus_Abc123')
if (cliente.deleted) {
  console.log('Cliente cancellato')
} else {
  console.log(cliente.name, cliente.email)
}
```

## Aggiornare un cliente {#aggiorna-cliente}
sintassi: stripe.customers.update(id, { campo: valore })
cosa: Cambia solo i campi che passi: nome, email, metadata, indirizzo. Gli altri restano come sono.
cerca: customers update modificare cliente cambiare email nome metadata aggiornare
livello: base
vedi: stripe.crea-cliente

Per togliere una chiave di `metadata` impostala a stringa vuota.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const cliente = await stripe.customers.update('cus_Abc123', {
  email: 'anna.bianchi@example.com',
  metadata: { piano: 'famiglia' },
})
console.log(cliente.email)
```

## Cercare un cliente per email {#cerca-cliente-email}
sintassi: stripe.customers.list({ email, limit })
cosa: Filtra l’elenco dei clienti per indirizzo email: serve a non creare doppioni quando un utente torna.
cerca: customers list email filtro cercare doppioni esistente search query
livello: base
vedi: stripe.crea-cliente

L’email non è unica su Stripe: possono esistere più clienti con lo stesso indirizzo. Per ricerche complesse c’è `customers.search` con una query testuale.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const trovati = await stripe.customers.list({ email: 'marco@example.com', limit: 1 })
const cliente = trovati.data[0]
console.log(cliente ? cliente.id : 'non esiste ancora')
```

## Creare un prodotto con il suo prezzo {#crea-prodotto}
sintassi: stripe.products.create({ name, default_price_data })
cosa: Crea il prodotto e, nella stessa chiamata, un prezzo predefinito: l’id del prezzo serve poi a Checkout.
cerca: products create prodotto default_price_data catalogo listino nuovo articolo
livello: base
vedi: stripe.crea-prezzo-ricorrente, stripe.sessione-pagamento

Il prezzo si legge poi da `prodotto.default_price`; un prezzo, una volta creato, non si modifica: se cambia l’importo, ne crei uno nuovo.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const prodotto = await stripe.products.create({
  name: 'Corso base',
  default_price_data: { currency: 'eur', unit_amount: 4900 },
})
console.log(prodotto.id, prodotto.default_price)
```

## Creare un prezzo ricorrente {#crea-prezzo-ricorrente}
sintassi: stripe.prices.create({ product, unit_amount, currency, recurring: { interval } })
cosa: Un prezzo con `recurring` si rinnova ogni mese o anno: è quello che serve per gli abbonamenti.
cerca: prices create recurring interval month year abbonamento mensile annuale piano
concetto: servizio.abbonamento
livello: base
vedi: stripe.crea-prodotto, stripe.sessione-abbonamento, stripe.crea-abbonamento

`interval` vale `day`, `week`, `month` o `year`; con `interval_count: 3` ottieni un rinnovo ogni tre mesi.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const prezzo = await stripe.prices.create({
  product: 'prod_Abc123',
  unit_amount: 1500,
  currency: 'eur',
  recurring: { interval: 'month' },
})
console.log(prezzo.id, prezzo.recurring?.interval)
```

## Archiviare un prodotto {#archivia-prodotto}
sintassi: stripe.products.update(id, { active: false })
cosa: Un prodotto con prezzi non si cancella: lo si archivia, così sparisce dai nuovi acquisti ma resta nelle fatture vecchie.
cerca: archive archiviare disattivare active false eliminare prodotto prezzo nascondere
livello: medio
vedi: stripe.crea-prodotto

Lo stesso vale per i prezzi: `prices.update(id, { active: false })`. Gli abbonamenti già attivi continuano a rinnovarsi.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const prodotto = await stripe.products.update('prod_Abc123', { active: false })
console.log(prodotto.active)
```

## Scorrere un elenco a pagine {#paginazione-manuale}
sintassi: stripe.customers.list({ limit, starting_after })
cosa: Ogni elenco restituisce al massimo 100 elementi: `has_more` dice se ce ne sono altri, `starting_after` riparte dall’ultimo letto.
cerca: pagination paginazione starting_after has_more limit cursore pagina successiva
livello: medio
vedi: stripe.auto-paginazione

Se non ti serve controllare le pagine, usa la paginazione automatica: è più breve.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

let ultimo: string | undefined
let pagina
do {
  pagina = await stripe.customers.list({ limit: 100, starting_after: ultimo })
  for (const cliente of pagina.data) console.log(cliente.email)
  ultimo = pagina.data.at(-1)?.id
} while (pagina.has_more)
```

## Paginazione automatica con for await {#auto-paginazione}
sintassi: for await (const elemento of stripe.customers.list({ limit }))
cosa: Gli elenchi si possono scorrere con `for await`: l’SDK chiede da solo le pagine successive.
cerca: autoPagingEach autoPagingToArray auto pagination for await tutti i clienti iterare
livello: medio
vedi: stripe.paginazione-manuale

Con `autoPagingToArray({ limit })` ottieni un array, ma ricorda il tetto: su account grandi non caricare tutto in memoria.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

let conteggio = 0
for await (const cliente of stripe.customers.list({ limit: 100 })) {
  conteggio += 1
  console.log(cliente.email)
}
console.log(`Clienti letti: ${conteggio}`)
```
