---
argomento: avvio
titolo: Installare, chiavi e client
intro: Installare l’SDK, tenere la chiave segreta sul server, creare il client e usare la modalità test.
---

## Installare l’SDK di Stripe {#installa}
sintassi: npm install stripe
cosa: Aggiunge il pacchetto ufficiale per parlare con l’API di Stripe da Node e TypeScript; i tipi sono già inclusi.
cerca: npm pacchetto sdk dipendenza node setup stripe-node
livello: base
prova: fermo
vedi: stripe.chiave-ambiente, stripe.crea-client

Si importa con `import Stripe from 'stripe'`. Per mostrare il modulo di pagamento nel browser serve in più `@stripe/stripe-js`, ma solo se non usi Checkout.

```bash
npm install stripe
```

## Mettere la chiave segreta nell’ambiente {#chiave-ambiente}
sintassi: STRIPE_SECRET_KEY=sk_test_…
cosa: La chiave segreta sta in una variabile d’ambiente del server, in un file `.env.local` fuori da Git: nel codice si legge con `process.env`.
cerca: secret key chiave segreta env dotenv sk_test sicurezza gitignore variabile
concetto: servizio.chiave-api
livello: base
prova: fermo
vedi: stripe.crea-client, stripe.chiavi-test, node.env-leggi

La chiave si copia dalla Dashboard di Stripe, sezione sviluppatori. In Next.js le variabili senza prefisso `NEXT_PUBLIC_` non arrivano mai al browser: tienila così.

```bash
# .env.local
STRIPE_SECRET_KEY=sk_test_la_tua_chiave
STRIPE_WEBHOOK_SECRET=whsec_il_tuo_segreto
```

## Creare il client Stripe {#crea-client}
sintassi: new Stripe(chiaveSegreta)
cosa: Crea l’oggetto con cui fai tutte le chiamate; senza altre opzioni usa la versione dell’API fissata dal pacchetto.
cerca: client istanza costruttore inizializzare new Stripe apiKey
livello: base
vedi: stripe.chiave-ambiente, stripe.versione-api, stripe.client-condiviso

Il punto esclamativo dice a TypeScript che la variabile esiste: se manca, la prima chiamata fallisce con un errore di autenticazione.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
console.log(typeof stripe.checkout.sessions.create)
```

## Fissare la versione dell’API {#versione-api}
sintassi: new Stripe(chiave, { apiVersion })
cosa: Ogni versione del pacchetto parla con una versione precisa dell’API; puoi scriverla in modo esplicito per vederla nel codice.
cerca: apiVersion versione api upgrade changelog compatibilità
livello: medio
vedi: stripe.crea-client

L’opzione accetta solo la versione del pacchetto installato: se aggiorni `stripe`, cambia anche questa stringa. Il valore corrente è anche in `Stripe.API_VERSION`.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: Stripe.API_VERSION,
})
console.log(Stripe.API_VERSION)
```

## Riconoscere la modalità test dalla chiave {#chiavi-test}
sintassi: chiave.startsWith('sk_test_')
cosa: Le chiavi di prova cominciano con `sk_test_` (segrete) e `pk_test_` (pubbliche); quelle reali con `sk_live_` e `pk_live_`.
cerca: test mode live sk_ pk_ prefisso modalità prova produzione chiave pubblica publishable
livello: base
prova: esegui
vedi: stripe.chiave-ambiente

La chiave pubblica `pk_` serve solo al browser per Stripe.js e si può mostrare; la segreta `sk_` mai. In modalità test nessun pagamento è reale.

```ts
function tipoDiChiave(chiave: string): string {
  if (chiave.startsWith('sk_test_')) return 'segreta di prova'
  if (chiave.startsWith('sk_live_')) return 'segreta reale'
  if (chiave.startsWith('pk_test_')) return 'pubblica di prova'
  if (chiave.startsWith('pk_live_')) return 'pubblica reale'
  return 'sconosciuta'
}

console.log(tipoDiChiave('sk_test_esempio'))
console.log(tipoDiChiave('pk_live_esempio'))
```

```uscita
segreta di prova
pubblica reale
```

## Un solo client condiviso {#client-condiviso}
sintassi: export const stripe = new Stripe(chiave)
cosa: Un file `lib/stripe.ts` crea il client una volta sola, controlla che la chiave esista e lo esporta a tutte le route.
cerca: singleton lib modulo condiviso import riuso chiave mancante errore avvio
livello: base
vedi: stripe.crea-client, stripe.chiave-ambiente

Importa questo file solo da codice che gira sul server (route handler, azioni del server), mai da un componente client: la chiave finirebbe nel bundle del browser.

```ts
// lib/stripe.ts
import Stripe from 'stripe'

const chiave = process.env.STRIPE_SECRET_KEY
if (!chiave) throw new Error('Manca STRIPE_SECRET_KEY nell’ambiente')

export const stripe = new Stripe(chiave)
```
