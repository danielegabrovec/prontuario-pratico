---
argomento: inviare
titolo: Inviare email
intro: emails.send in tutte le sue forme: destinatari, testo e HTML, allegati, invii in blocco o programmati, intestazioni e tag.
---

## Inviare un’email in HTML {#invia-html}
sintassi: resend.emails.send({ from, to, subject, html })
cosa: Invia un’email con il corpo in HTML; la risposta contiene l’id del messaggio o un errore, mai un’eccezione.
cerca: emails.send inviare email html oggetto subject from to messaggio spedire
concetto: servizio.email
livello: base
vedi: resend.data-error, resend.invia-testo, resend.mittente

`to` può essere una stringa o un array. Il mittente deve appartenere a un dominio verificato.

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

const { data, error } = await resend.emails.send({
  from: 'Rubrica <ciao@example.com>',
  to: 'anna@example.com',
  subject: 'Benvenuta nella rubrica',
  html: '<p>Ciao <strong>Anna</strong>, il tuo account è pronto.</p>',
})
console.log(data?.id, error?.message)
```

## Aggiungere la versione in testo semplice {#invia-testo}
sintassi: { html, text }
cosa: Con `text` accanto a `html` invii entrambe le parti: i client senza HTML e i filtri antispam trovano un contenuto leggibile.
cerca: text plain testo semplice alternativa multipart deliverability spam accessibilità
livello: base
vedi: resend.invia-html, resend.buone-pratiche

Solo `text` è valido: l’email arriva senza formattazione. Se usi un modello React, Resend ricava il testo da solo.

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

await resend.emails.send({
  from: 'Rubrica <ciao@example.com>',
  to: 'marco@example.com',
  subject: 'Il tuo codice',
  html: '<p>Il tuo codice è <strong>482913</strong>.</p>',
  text: 'Il tuo codice è 482913.',
})
```

## Scrivere a più destinatari {#piu-destinatari}
sintassi: to: ['a@example.com', 'b@example.com']
cosa: Un array in `to` manda un solo messaggio a tutti, che vedono gli indirizzi degli altri; `to` accetta fino a 50 indirizzi.
cerca: to array più destinatari lista indirizzi multipli privacy invio gruppo
livello: base
vedi: resend.cc-bcc, resend.batch

Per scrivere a persone che non devono conoscersi, non mettere gli indirizzi nello stesso `to`: usa `bcc` o l’invio in blocco.

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

await resend.emails.send({
  from: 'Rubrica <ciao@example.com>',
  to: ['giulia@example.com', 'luca@example.com'],
  subject: 'Cena di famiglia',
  text: 'Sabato alle 20, portate il dolce.',
})
```

## Copia conoscenza e nascosta {#cc-bcc}
sintassi: { cc, bcc }
cosa: `cc` mette in copia visibile, `bcc` in copia nascosta: i destinatari in `bcc` non compaiono agli altri.
cerca: cc bcc copia conoscenza nascosta carbon copy blind destinatari ccn
livello: base
vedi: resend.piu-destinatari

Chi è in `bcc` riceve la stessa email ma il suo indirizzo resta nascosto agli altri; accetta un indirizzo o un array.

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

await resend.emails.send({
  from: 'Rubrica <ciao@example.com>',
  to: 'sara@example.com',
  cc: 'paolo@example.com',
  bcc: ['archivio@example.com'],
  subject: 'Preventivo',
  text: 'In allegato trovi il riepilogo.',
})
```

## Indicare a chi si risponde {#rispondi-a}
sintassi: replyTo: 'indirizzo@dominio'
cosa: Se il cliente preme «Rispondi», la risposta va a `replyTo` invece che al mittente: utile quando `from` è un indirizzo che nessuno legge.
cerca: replyTo reply-to rispondi risposta indirizzo di risposta noreply assistenza
livello: base
vedi: resend.invia-html

Accetta anche un array di indirizzi. Nell’SDK la proprietà si scrive `replyTo`, in camelCase.

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

await resend.emails.send({
  from: 'Rubrica <noreply@example.com>',
  to: 'elena@example.com',
  replyTo: 'assistenza@example.com',
  subject: 'Abbiamo ricevuto la tua richiesta',
  text: 'Ti risponderemo entro un giorno lavorativo.',
})
```

## Allegare un file dal disco {#allegato-contenuto}
sintassi: attachments: [{ filename, content }]
cosa: `content` accetta un Buffer: leggi il file e Resend lo codifica da solo; `filename` è il nome che vedrà il destinatario.
cerca: attachments allegato file pdf buffer content filename allegare readFile
livello: base
vedi: resend.allegato-url, resend.batch

Il totale degli allegati non può superare 40 MB. Nell’invio in blocco gli allegati non sono supportati.

```ts
import { readFileSync } from 'node:fs'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

await resend.emails.send({
  from: 'Rubrica <ciao@example.com>',
  to: 'davide@example.com',
  subject: 'La tua fattura',
  text: 'La fattura è in allegato.',
  attachments: [{ filename: 'fattura.pdf', content: readFileSync('fattura.pdf') }],
})
```

## Allegare un file da un indirizzo web {#allegato-url}
sintassi: attachments: [{ filename, path }]
cosa: Con `path` indichi l’indirizzo pubblico di un file: Resend lo scarica al momento dell’invio.
cerca: attachments path url allegato remoto link file scaricare filename
livello: medio
vedi: resend.allegato-contenuto

Il file deve essere raggiungibile da Internet senza accesso: per file privati leggili tu e usa `content`.

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

await resend.emails.send({
  from: 'Rubrica <ciao@example.com>',
  to: 'anna@example.com',
  subject: 'Il programma del corso',
  text: 'Trovi il programma in allegato.',
  attachments: [{ filename: 'programma.pdf', path: 'https://example.com/programma.pdf' }],
})
```

## Gestire il risultato { data, error } {#data-error}
sintassi: const { data, error } = await resend.emails.send(…)
cosa: L’SDK non lancia eccezioni per gli errori dell’API: controlla `error` e, se manca, usa `data`. I tipi garantiscono che sia uno dei due.
cerca: error data risposta gestione errore try catch name message statusCode risultato
livello: base
vedi: resend.errori-invio, resend.rate-limit

`error.name` dice di che errore si tratta (`validation_error`, `missing_api_key`…) e `statusCode` il codice HTTP. Un `try/catch` prende solo i guasti di rete.

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

const { data, error } = await resend.emails.send({
  from: 'Rubrica <ciao@example.com>',
  to: 'luca@example.com',
  subject: 'Prova',
  text: 'Ciao Luca.',
})
if (error) console.error(error.name, error.statusCode, error.message)
else console.log(`Inviata: ${data.id}`)
```

## Inviare molte email con una sola richiesta {#batch}
sintassi: resend.batch.send([email1, email2, …])
cosa: Spedisce fino a 100 email diverse in una chiamata: ognuna ha i suoi destinatari e il suo contenuto.
cerca: batch.send invio massivo in blocco bulk più email newsletter personalizzate
livello: base
vedi: resend.piu-destinatari, resend.data-error

Gli allegati non sono ammessi nel batch, e ogni `to` accetta al massimo 50 indirizzi. Il risultato è `data.data`, un array di id nello stesso ordine delle email.

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)
const contatti = ['elena@example.com', 'paolo@example.com']

const { data, error } = await resend.batch.send(
  contatti.map((to) => ({ from: 'Rubrica <ciao@example.com>', to, subject: 'Novità', text: 'Ecco le novità del mese.' })),
)
console.log(error ?? data.data.map((email) => email.id))
```

## Programmare un invio {#programma-invio}
sintassi: { scheduledAt: '2027-01-15T09:00:00Z' }
cosa: Con `scheduledAt` l’email parte all’ora indicata, in formato ISO 8601; la risposta dà subito l’id con cui puoi modificarla.
cerca: scheduledAt programmare invio futuro schedule ora data differito pianificare
livello: base
vedi: resend.annulla-invio, resend.batch

Resend accetta invii programmati fino a 30 giorni nel futuro. Scrivi l’ora in UTC (`Z`) per non sbagliare fuso; accetta anche espressioni come «in 1 hour».

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

const { data } = await resend.emails.send({
  from: 'Rubrica <ciao@example.com>',
  to: 'sara@example.com',
  subject: 'Promemoria appuntamento',
  text: 'Ti aspettiamo domani alle 9.',
  scheduledAt: '2027-01-15T09:00:00Z',
})
console.log(data?.id)
```

## Annullare o spostare un invio programmato {#annulla-invio}
sintassi: resend.emails.cancel(id) · resend.emails.update({ id, scheduledAt })
cosa: Finché l’email non è partita, `cancel` la ferma e `update` ne cambia l’orario.
cerca: cancel annullare update spostare invio programmato scheduled modificare orario
livello: medio
vedi: resend.programma-invio

Dopo l’invio non si torna indietro: le due chiamate restituiscono un errore se l’email è già partita.

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

const spostata = await resend.emails.update({ id: 'email_Abc123', scheduledAt: '2027-01-16T09:00:00Z' })
const annullata = await resend.emails.cancel('email_Def456')
console.log(spostata.error?.message, annullata.data?.id)
```

## Aggiungere intestazioni personalizzate {#intestazioni}
sintassi: headers: { 'Nome-Intestazione': 'valore' }
cosa: `headers` aggiunge intestazioni all’email: la più utile è `List-Unsubscribe`, che mostra il pulsante «annulla iscrizione» nel client.
cerca: headers intestazioni List-Unsubscribe X-Entity-Ref-ID unsubscribe personalizzate mime
livello: avanzato
vedi: resend.buone-pratiche, resend.tag-email

Per le email in massa l’intestazione `List-Unsubscribe` è ormai richiesta dai grandi provider.

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

await resend.emails.send({
  from: 'Rubrica <ciao@example.com>',
  to: 'giulia@example.com',
  subject: 'Le novità del mese',
  text: 'Ecco le novità.',
  headers: { 'List-Unsubscribe': '<https://example.com/disiscrivi?u=giulia>' },
})
```

## Etichettare le email con i tag {#tag-email}
sintassi: tags: [{ name, value }]
cosa: I tag sono coppie nome-valore che ti ritornano negli eventi dei webhook: servono a ritrovare a quale ordine o campagna appartiene un’email.
cerca: tags etichette metadata categoria campagna ordine tracciare webhook name value
livello: medio
vedi: resend.evento-consegna

Nome e valore ammettono solo lettere ASCII, numeri, trattino e trattino basso: niente spazi né accenti.

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

await resend.emails.send({
  from: 'Rubrica <ciao@example.com>',
  to: 'marco@example.com',
  subject: 'Ordine 1042 confermato',
  text: 'Grazie per l’ordine.',
  tags: [{ name: 'ordine', value: '1042' }, { name: 'tipo', value: 'conferma' }],
})
```

## Evitare invii doppi con la chiave di idempotenza {#idempotenza}
sintassi: resend.emails.send(email, { idempotencyKey })
cosa: Se ripeti la richiesta con la stessa chiave, Resend non invia una seconda email: utile quando un clic o un retry può arrivare due volte.
cerca: idempotencyKey idempotency Idempotency-Key doppio invio duplicato retry sicuro
livello: avanzato
vedi: resend.data-error

Costruisci la chiave da qualcosa di stabile (`conferma-ordine/1042`), non da un numero casuale. Le chiavi hanno una durata limitata, di 24 ore.

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

await resend.emails.send(
  { from: 'Rubrica <ciao@example.com>', to: 'anna@example.com', subject: 'Ordine 1042', text: 'Confermato.' },
  { idempotencyKey: 'conferma-ordine/1042' },
)
```

## Leggere lo stato di un’email inviata {#stato-email}
sintassi: resend.emails.get(id)
cosa: Restituisce l’email già inviata con `last_event`, l’ultimo evento di consegna: `delivered`, `bounced`, `scheduled` e così via.
cerca: emails.get stato email last_event delivered bounced consegna verificare id
livello: base
vedi: resend.evento-consegna, resend.data-error

Per seguire molte email conviene ricevere i webhook invece di interrogare l’API una per una.

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

const { data, error } = await resend.emails.get('email_Abc123')
if (error) console.error(error.message)
else console.log(data.subject, data.last_event)
```
