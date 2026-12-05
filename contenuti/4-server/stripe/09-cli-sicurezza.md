---
argomento: cli-sicurezza
titolo: Stripe CLI e sicurezza
intro: Provare i webhook in locale con la CLI e tenere al sicuro chiavi e dati delle carte.
---

## Collegare la CLI al tuo account {#login-cli}
sintassi: stripe login
cosa: Apre il browser per autorizzare la Stripe CLI sul tuo account di test: da lì puoi inoltrare eventi e simulare pagamenti.
cerca: stripe cli login autenticare terminale installare strumento riga di comando
livello: base
prova: fermo
vedi: stripe.ascolta-cli, stripe.attiva-evento-cli

La CLI si installa a parte (gestore pacchetti del sistema o download dal sito di Stripe). L’autorizzazione dura 90 giorni.

```bash
stripe login
```

## Inoltrare i webhook al tuo computer {#ascolta-cli}
sintassi: stripe listen --forward-to localhost:3000/api/webhook
cosa: La CLI riceve gli eventi del tuo account di test e li gira all’indirizzo locale, già firmati: nessun tunnel pubblico da configurare.
cerca: stripe listen forward-to webhook locale localhost sviluppo tunnel inoltra eventi
concetto: servizio.webhook
livello: base
prova: fermo
vedi: stripe.segreto-locale, stripe.verifica-firma

All’avvio stampa un segreto `whsec_…`: mettilo in `STRIPE_WEBHOOK_SECRET` mentre sviluppi. È diverso da quello dell’endpoint nella Dashboard.

```bash
stripe listen --forward-to localhost:3000/api/webhook
```

## Simulare un evento {#attiva-evento-cli}
sintassi: stripe trigger checkout.session.completed
cosa: Crea nel tuo account di test gli oggetti necessari e fa scattare l’evento indicato: provi il gestore senza fare un acquisto vero.
cerca: stripe trigger simulare evento fixture test invoice.paid payment_intent.succeeded
livello: base
prova: fermo
vedi: stripe.ascolta-cli

I dati creati da `trigger` sono generici: per provare il tuo ordine reale fai un pagamento di prova con una carta 4242.

```bash
stripe trigger checkout.session.completed
```

## Inoltrare solo certi eventi {#eventi-filtrati}
sintassi: stripe listen --events tipo1,tipo2 --forward-to indirizzo
cosa: Con `--events` la CLI inoltra solo i tipi elencati, separati da virgole: il log resta leggibile e il gestore riceve solo ciò che gestisce.
cerca: listen events filtro tipi evento invoice.paid checkout.session.completed log
livello: medio
prova: fermo
vedi: stripe.ascolta-cli, stripe.tipi-evento

Tieni la lista uguale a quella dell’endpoint in produzione: così i test locali somigliano alla realtà.

```bash
stripe listen \
  --events checkout.session.completed,invoice.paid,customer.subscription.updated \
  --forward-to localhost:3000/api/webhook
```

## Leggere il segreto locale senza avviare l’ascolto {#segreto-locale}
sintassi: stripe listen --print-secret
cosa: Stampa il segreto di firma `whsec_…` della CLI e termina: comodo per riempire il file `.env.local` in uno script.
cerca: print-secret whsec segreto firma locale env configurare webhook cli
livello: medio
prova: fermo
vedi: stripe.ascolta-cli, stripe.chiave-ambiente

Il segreto della CLI è lo stesso a ogni avvio di `stripe listen`: serve solo in sviluppo e non va mai in produzione.

```bash
stripe listen --print-secret
```

## Non far passare i dati della carta dal tuo server {#pci-carte}
sintassi: Checkout o Elements: la carta va a Stripe, non a te
cosa: Se numero, scadenza e CVC toccano il tuo server rientri negli obblighi PCI più pesanti: con Checkout ed Elements restano su Stripe.
cerca: pci dss carta numero cvc sicurezza dati sensibili tokenizzazione conformità card
livello: base
prova: esegui
vedi: stripe.sessione-pagamento, stripe.client-secret

Rifiuta e non registrare nei log qualunque campo che somigli a dati di carta: un controllo come questo ti avvisa se per errore il browser li invia.

```ts
const CAMPI_VIETATI = ['number', 'cvc', 'card_number', 'exp_month', 'exp_year']

function controllaCorpo(corpo: Record<string, unknown>): void {
  const trovati = CAMPI_VIETATI.filter((campo) => campo in corpo)
  if (trovati.length > 0) throw new Error(`Dati di carta nel corpo: ${trovati.join(', ')}`)
}

controllaCorpo({ prezzo: 'price_1Abc' })
try {
  controllaCorpo({ prezzo: 'price_1Abc', cvc: '123' })
} catch (errore) {
  console.log((errore as Error).message)
}
```

```uscita
Dati di carta nel corpo: cvc
```

## Una chiave limitata per un solo compito {#chiave-limitata}
sintassi: STRIPE_RESTRICTED_KEY=rk_test_…
cosa: Una restricted key (`rk_…`) permette solo le operazioni scelte nella Dashboard: se un servizio deve solo leggere, dagli una chiave in sola lettura.
cerca: restricted key rk_ chiave limitata permessi sola lettura privilegio minimo rotazione
livello: medio
vedi: stripe.chiave-ambiente

Se una chiave finisce per sbaglio su Git, revocala subito dalla Dashboard e creane un’altra: cancellarla dalla cronologia di Git non la rende di nuovo sicura.

```ts
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_RESTRICTED_KEY!)

const saldo = await stripe.balance.retrieve()
console.log(saldo.available.map((voce) => `${voce.amount} ${voce.currency}`))
```
