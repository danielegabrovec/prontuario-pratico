---
catalogo: resend
titolo: Resend
descrizione: Inviare email da codice con l’SDK ufficiale: invii singoli e in blocco, allegati, modelli React, dominio verificato, webhook ed errori.
---

## Scheda

| Voce | Valore |
|---|---|
| Linguaggio delle voci | TypeScript (server: route handler, Node) |
| Pacchetto | `npm install resend` |
| Chiave | variabile d’ambiente `RESEND_API_KEY` (`re_…`), mai nel browser |
| Chiamata principale | `resend.emails.send` |
| Risposta | oggetto `{ data, error }`: le chiamate non lanciano eccezioni |
| Modelli | React Email (`@react-email/components`) con la proprietà `react` |
| Versione collaudata | `resend` 6.42 |
| Come sono provate | controllo dei tipi con l’SDK vero, senza chiamate alla rete |

## Fonti

- [Documentazione di Resend](https://resend.com/docs)
- [Riferimento API](https://resend.com/docs/api-reference/introduction)
- [Inviare email con Node.js](https://resend.com/docs/send-with-nodejs)
- [Domini](https://resend.com/docs/dashboard/domains/introduction)
- [Webhook](https://resend.com/docs/dashboard/webhooks/introduction)
- [React Email](https://react.email/docs/introduction)
- [SDK per Node](https://github.com/resend/resend-node)
