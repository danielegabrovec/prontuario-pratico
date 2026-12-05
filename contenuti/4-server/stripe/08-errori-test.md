---
argomento: errori-test
titolo: Errori, carte di prova e ritentativi
intro: Riconoscere gli errori dell’SDK, provare i pagamenti con le carte di test e ripetere le richieste senza duplicarle.
---

## Catturare un errore di Stripe {#errore-stripe}
sintassi: errore instanceof Stripe.errors.StripeError
cosa: Ogni chiamata fallita lancia un `StripeError` con `type`, `code`, `message` e `requestId`: controllalo con `instanceof` prima di leggerli.
cerca: StripeError catch try errore eccezione requestId code message errors
livello: base
vedi: stripe.tipi-errore, stripe.errore-carta

Salva `requestId` nei log: è il numero da dare al supporto di Stripe per ritrovare la richiesta.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

try {
  await stripe.paymentIntents.create({ amount: 100, currency: 'eur' })
} catch (errore) {
  if (!(errore instanceof Stripe.errors.StripeError)) throw errore
  console.log(errore.type, errore.code, errore.requestId)
}
```

## Gestire una carta rifiutata {#errore-carta}
sintassi: errore instanceof Stripe.errors.StripeCardError
cosa: `StripeCardError` indica una carta non accettata: `code` e `decline_code` dicono perché, e `message` si può mostrare al cliente.
cerca: card_declined decline_code StripeCardError carta rifiutata fondi insufficienti scaduta
livello: base
vedi: stripe.errore-stripe, stripe.carte-prova

Mostra al cliente il `message` di Stripe, già pensato per lui; i dettagli tecnici tienili per i log.

```ts
import Stripe from 'stripe'

function messaggioPerIlCliente(errore: unknown): string {
  if (errore instanceof Stripe.errors.StripeCardError) {
    return `Pagamento non riuscito: ${errore.message} (${errore.decline_code})`
  }
  return 'Qualcosa è andato storto, riprova più tardi.'
}

const rifiuto = new Stripe.errors.StripeCardError({ message: 'La carta è stata rifiutata.', decline_code: 'generic_decline' })
console.log(messaggioPerIlCliente(rifiuto))
```

```uscita
Pagamento non riuscito: La carta è stata rifiutata. (generic_decline)
```

## Distinguere i tipi di errore {#tipi-errore}
sintassi: errore.type
cosa: Il campo `type` dà il nome della classe: carta rifiutata, richiesta non valida, chiave sbagliata, troppe richieste, rete o errore interno.
cerca: type StripeInvalidRequestError StripeAuthenticationError StripeRateLimitError StripeConnectionError StripeAPIError
livello: medio
prova: esegui
vedi: stripe.errore-stripe, stripe.rate-limit-ritenta

Solo rete, limite di richieste ed errori interni (`StripeConnectionError`, `StripeRateLimitError`, `StripeAPIError`) valgono un nuovo tentativo; gli altri indicano un errore tuo.

```ts
import Stripe from 'stripe'

function conviene(errore: Stripe.errors.StripeError): boolean {
  return ['StripeConnectionError', 'StripeRateLimitError', 'StripeAPIError'].includes(errore.type)
}

console.log(conviene(new Stripe.errors.StripeRateLimitError()))
console.log(conviene(new Stripe.errors.StripeInvalidRequestError()))
```

```uscita
true
false
```

## Carte di prova {#carte-prova}
sintassi: 4242 4242 4242 4242
cosa: In modalità test usa questi numeri con una scadenza futura e un CVC qualsiasi: ognuno simula un esito diverso.
cerca: carte test 4242 numeri prova rifiutata 3d secure autenticazione fondi insufficienti sandbox
livello: base
prova: esegui
vedi: stripe.errore-carta, stripe.chiavi-test

Le carte vere non funzionano in modalità test, e queste non funzionano in modalità reale. Altri numeri sono nella pagina «Testing» della documentazione.

```ts
const carteDiProva = {
  riuscita: '4242 4242 4242 4242',
  rifiutata: '4000 0000 0000 0002',
  conAutenticazione: '4000 0025 0000 3155',
  fondiInsufficienti: '4000 0000 0000 9995',
}

for (const [caso, numero] of Object.entries(carteDiProva)) console.log(caso, numero)
```

```uscita
riuscita 4242 4242 4242 4242
rifiutata 4000 0000 0000 0002
conAutenticazione 4000 0025 0000 3155
fondiInsufficienti 4000 0000 0000 9995
```

## Chiave di idempotenza {#idempotency-key}
sintassi: stripe.paymentIntents.create(parametri, { idempotencyKey })
cosa: Con la stessa chiave, una richiesta ripetuta restituisce il risultato della prima invece di crearne una seconda: niente addebiti doppi.
cerca: idempotencyKey idempotency chiave idempotenza doppio addebito richiesta ripetuta retry sicuro
livello: medio
vedi: stripe.retry-rete, stripe.evento-doppio, http.metodi-idempotenti

Costruisci la chiave dall’ordine (`ordine-1042`), non a caso: così un secondo clic sullo stesso ordine ritrova il primo pagamento. Le chiavi valgono 24 ore.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const intent = await stripe.paymentIntents.create(
  { amount: 4990, currency: 'eur', automatic_payment_methods: { enabled: true } },
  { idempotencyKey: 'ordine-1042' },
)
console.log(intent.id)
```

## Ritentativi automatici e timeout {#retry-rete}
sintassi: new Stripe(chiave, { maxNetworkRetries, timeout })
cosa: L’SDK ripete da solo le richieste fallite per problemi di rete, in sicurezza grazie alla chiave di idempotenza che aggiunge.
cerca: maxNetworkRetries timeout ritentativi automatici rete connessione lenta retry configurazione
livello: medio
vedi: stripe.idempotency-key, stripe.rate-limit-ritenta

Il predefinito è 1 ritentativo e 80 secondi di attesa. `timeout` è in millisecondi e vale per ogni singola richiesta.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  maxNetworkRetries: 3,
  timeout: 20_000,
})
console.log(stripe.getMaxNetworkRetries())
```

## Ritentare dopo un limite di richieste {#rate-limit-ritenta}
sintassi: errore instanceof Stripe.errors.StripeRateLimitError
cosa: Se invii troppe richieste ricevi `StripeRateLimitError`: aspetta e riprova, raddoppiando l’attesa a ogni tentativo.
cerca: rate limit 429 backoff esponenziale troppe richieste retry attesa StripeRateLimitError
livello: avanzato
prova: esegui
vedi: stripe.tipi-errore, stripe.retry-rete, http.retry-after

Se succede spesso, il problema è il numero di chiamate: raggruppa le letture o usa i webhook al posto del polling.

```ts
import Stripe from 'stripe'

async function conRitentativi<T>(operazione: () => Promise<T>): Promise<T> {
  for (let n = 1; ; n++) {
    try {
      return await operazione()
    } catch (errore) {
      if (!(errore instanceof Stripe.errors.StripeRateLimitError) || n === 3) throw errore
      await new Promise((ok) => setTimeout(ok, 10 * 2 ** n))
    }
  }
}
let chiamate = 0
console.log(await conRitentativi(async () => (++chiamate < 3 ? Promise.reject(new Stripe.errors.StripeRateLimitError()) : chiamate)))
```

```uscita
3
```
