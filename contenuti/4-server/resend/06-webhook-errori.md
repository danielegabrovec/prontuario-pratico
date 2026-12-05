---
argomento: webhook-errori
titolo: Webhook, errori e limiti
intro: Sapere se un’email è stata consegnata, è rimbalzata o è stata segnalata come spam, e gestire gli errori e i limiti di invio.
---

## Registrare un webhook {#registra-webhook}
sintassi: resend.webhooks.create({ endpoint, events })
cosa: Dice a Resend a quale indirizzo mandare gli eventi e quali; la risposta contiene il `signing_secret` per verificare le richieste.
cerca: webhooks.create endpoint events registrare webhook signing_secret eventi email dashboard
concetto: servizio.webhook
livello: base
vedi: resend.verifica-webhook, resend.evento-consegna

Il `signing_secret` si legge anche nella pagina del webhook in Dashboard: mettilo nell’ambiente, non nel codice. L’indirizzo deve essere raggiungibile da Internet.

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

const { data, error } = await resend.webhooks.create({
  endpoint: 'https://example.com/api/resend',
  events: ['email.delivered', 'email.bounced', 'email.complained'],
})
console.log(error?.message, data?.id)
```

## Evento di consegna riuscita {#evento-consegna}
sintassi: { type: 'email.delivered', data }
cosa: `email.delivered` conferma che il server del destinatario ha accettato l’email; `data` contiene l’id, il mittente, i destinatari e l’oggetto.
cerca: email.delivered evento consegnata payload json webhook email_id to subject
livello: base
prova: sintassi
vedi: resend.evento-rimbalzo, resend.gestisci-eventi

Consegnata non vuol dire letta: l’email può comunque finire nella cartella spam del destinatario.

```json
{
  "type": "email.delivered",
  "created_at": "2027-01-15T09:00:05.000Z",
  "data": {
    "email_id": "56761188-7520-42d8-8898-ff6bc0eeef97",
    "from": "Rubrica <ciao@send.example.com>",
    "to": ["anna@example.com"],
    "subject": "Benvenuta nella rubrica",
    "created_at": "2027-01-15T09:00:00.000Z"
  }
}
```

## Evento di rimbalzo {#evento-rimbalzo}
sintassi: { type: 'email.bounced', data: { bounce } }
cosa: `email.bounced` indica che l’email non è stata consegnata: `bounce.type` distingue il rimbalzo permanente (indirizzo inesistente) da quello temporaneo.
cerca: email.bounced bounce rimbalzo permanent transient indirizzo inesistente casella piena payload
livello: base
prova: sintassi
vedi: resend.evento-consegna, resend.gestisci-eventi

Dopo un rimbalzo permanente non scrivere più a quell’indirizzo: continuare danneggia la reputazione del dominio.

```json
{
  "type": "email.bounced",
  "created_at": "2027-01-15T09:00:07.000Z",
  "data": {
    "email_id": "56761188-7520-42d8-8898-ff6bc0eeef97",
    "from": "Rubrica <ciao@send.example.com>",
    "to": ["inesistente@example.com"],
    "subject": "Benvenuta nella rubrica",
    "bounce": { "type": "Permanent", "subType": "General", "message": "Indirizzo inesistente" }
  }
}
```

## Verificare la firma di un webhook {#verifica-webhook}
sintassi: resend.webhooks.verify({ payload, headers, webhookSecret })
cosa: Controlla la firma delle intestazioni `svix-*` con il segreto del webhook e restituisce l’evento tipizzato; se non torna lancia un errore.
cerca: webhooks.verify svix signature firma webhookSecret svix-id svix-timestamp sicurezza autenticità
concetto: servizio.webhook
livello: base
vedi: resend.registra-webhook, resend.gestisci-eventi, next.route-corpo-grezzo

Passa il corpo come testo (`request.text()`), non già trasformato in JSON, altrimenti la firma non corrisponde.

```ts
import { Resend } from 'resend'
const resend = new Resend(process.env.RESEND_API_KEY)
export async function POST(request: Request) {
  const h = request.headers
  try {
    const evento = resend.webhooks.verify({
      payload: await request.text(),
      headers: { id: h.get('svix-id')!, timestamp: h.get('svix-timestamp')!, signature: h.get('svix-signature')! },
      webhookSecret: process.env.RESEND_WEBHOOK_SECRET!,
    })
    return Response.json({ ricevuto: evento.type })
  } catch {
    return new Response('Firma non valida', { status: 400 })
  }
}
```

## Reagire a consegne, rimbalzi e segnalazioni {#gestisci-eventi}
sintassi: if (evento.type === 'email.bounced') …
cosa: Dopo `verify`, il tipo dell’evento restringe `data`: un rimbalzo o una segnalazione di spam mettono l’indirizzo in una lista da non contattare più.
cerca: email.complained email.bounced email.delivered gestire eventi lista soppressione spam segnalazione
livello: base
vedi: resend.verifica-webhook, resend.evento-rimbalzo

Una segnalazione di spam (`email.complained`) pesa più di un rimbalzo: togli subito quella persona da ogni invio.

```ts
import type { WebhookEventPayload } from 'resend'

const daNonContattare = new Set<string>()

function gestisci(evento: WebhookEventPayload): void {
  if (evento.type === 'email.bounced' || evento.type === 'email.complained') {
    for (const indirizzo of evento.data.to) daNonContattare.add(indirizzo)
  } else if (evento.type === 'email.delivered') {
    console.log(`Consegnata: ${evento.data.subject}`)
  }
}
```

## Capire il nome dell’errore {#errori-invio}
sintassi: error.name
cosa: Ogni errore dell’API ha un `name` stabile (`validation_error`, `missing_api_key`, `daily_quota_exceeded`…): decidi in base a quello, non al testo del messaggio.
cerca: error name validation_error invalid_api_key quota exceeded monthly daily invalid_from_address ErrorResponse
livello: base
prova: esegui
vedi: resend.data-error, resend.rate-limit

`monthly_quota_exceeded` e `daily_quota_exceeded` dipendono dal piano: ritentare non serve, devi aspettare o cambiare piano. Una chiave sbagliata può dare anche `validation_error` con il messaggio «API key is invalid»: guarda pure `statusCode`.

```ts
import type { ErrorResponse } from 'resend'

function spiega(errore: ErrorResponse): string {
  switch (errore.name) {
    case 'invalid_api_key': return 'chiave API non valida'
    case 'validation_error': return `richiesta non valida: ${errore.message}`
    case 'monthly_quota_exceeded':
    case 'daily_quota_exceeded': return 'limite di invii raggiunto'
    case 'rate_limit_exceeded': return 'troppe richieste, riprova tra poco'
    default: return `errore ${errore.name}`
  }
}

console.log(spiega({ name: 'daily_quota_exceeded', message: 'Limite giornaliero', statusCode: 429 }))
```

```uscita
limite di invii raggiunto
```

## Rispettare il limite di richieste {#rate-limit}
sintassi: risposta.headers['retry-after']
cosa: Se superi il numero di richieste al secondo ricevi `rate_limit_exceeded` (429): l’intestazione `retry-after` dice quanti secondi aspettare.
cerca: rate limit 429 retry-after ratelimit-remaining troppe richieste attesa limite al secondo
livello: avanzato
vedi: resend.errori-invio, resend.batch, http.retry-after

Per molti destinatari usa l’invio in blocco: una richiesta sola conta come una per il limite, anche se contiene fino a 100 email.

```ts
import { Resend, type CreateEmailOptions } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

async function inviaConAttesa(email: CreateEmailOptions) {
  const risposta = await resend.emails.send(email)
  if (risposta.error?.name !== 'rate_limit_exceeded') return risposta
  const secondi = Number(risposta.headers?.['retry-after'] ?? 1)
  await new Promise((ok) => setTimeout(ok, secondi * 1000))
  return resend.emails.send(email)
}
```
