---
catalogo: stripe
titolo: Stripe
descrizione: Incassare pagamenti e abbonamenti dal server con l’SDK ufficiale: Checkout, Payment Intent, clienti, prezzi, webhook, errori e CLI.
---

## Scheda

| Voce | Valore |
|---|---|
| Linguaggio delle voci | TypeScript (server: route handler, Node) |
| Pacchetto | `npm install stripe` |
| Chiave | variabile d’ambiente `STRIPE_SECRET_KEY` (`sk_test_…`), mai nel browser |
| Importi | interi in centesimi, valuta `'eur'` |
| Chiamata principale | `stripe.checkout.sessions.create` |
| Segreto dei webhook | `STRIPE_WEBHOOK_SECRET` (`whsec_…`) |
| Versione collaudata | `stripe` 23.2 |
| Come sono provate | controllo dei tipi con l’SDK vero, senza chiamate alla rete |

## Fonti

- [Documentazione di Stripe](https://docs.stripe.com/)
- [Riferimento API](https://docs.stripe.com/api)
- [Stripe Checkout](https://docs.stripe.com/payments/checkout)
- [Webhook](https://docs.stripe.com/webhooks)
- [Prove con carte di test](https://docs.stripe.com/testing)
- [Stripe CLI](https://docs.stripe.com/stripe-cli)
- [SDK per Node](https://github.com/stripe/stripe-node)
