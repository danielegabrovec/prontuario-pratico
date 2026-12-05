---
argomento: ricette
titolo: Ricette pronte
intro: I compiti più cercati con Resend, ognuno completo: email di benvenuto, conferma d’ordine, invio a un gruppo e promemoria programmati.
---

## Email di benvenuto da una route Next.js {#ricetta-benvenuto}
tipo: ricetta
cosa: Un route handler che riceve nome e indirizzo dal modulo di iscrizione, controlla i dati e invia l’email di benvenuto, restituendo un errore chiaro se Resend rifiuta.
cerca: benvenuto welcome iscrizione registrazione route handler next.js email transazionale modulo
concetto: servizio.email
livello: base
vedi: resend.invia-html, resend.data-error, resend.client-condiviso, next.route-post

Il nome arriva dal browser: dentro l’HTML passa da `escapi`, altrimenti chi lo compila con un tag o un link inserisce markup nella tua email.

### 1. Controllare i dati ricevuti
cosa: Non fidarti del corpo della richiesta: controlla che nome e email esistano prima di spedire.

```ts
if (!nome || !email?.includes('@')) return Response.json({ errore: 'Dati non validi' }, { status: 400 })
```

### 2. Inviare e guardare l’errore
cosa: `emails.send` non lancia eccezioni: se `error` è pieno, rispondi con un 502 e non nascondere il problema.

```ts
const { data, error } = await resend.emails.send({ from, to: email, subject, html, text })
```

### Completo

```ts
// app/api/iscrizione/route.ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)
const MITTENTE = 'Rubrica <ciao@example.com>'

const escapi = (testo: string) => testo.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export async function POST(request: Request) {
  const { nome, email } = (await request.json()) as { nome?: string; email?: string }
  if (!nome || !email?.includes('@')) return Response.json({ errore: 'Dati non validi' }, { status: 400 })

  const { data, error } = await resend.emails.send({
    from: MITTENTE,
    to: email,
    subject: `Benvenuto nella rubrica, ${nome}`,
    html: `<p>Ciao <strong>${escapi(nome)}</strong>, grazie per esserti iscritto.</p>`,
    text: `Ciao ${nome}, grazie per esserti iscritto.`,
  })
  if (error) {
    console.error(error.name, error.message)
    return Response.json({ errore: 'Invio non riuscito' }, { status: 502 })
  }
  return Response.json({ id: data.id }, { status: 201 })
}
```

## Conferma d’ordine con un modello React {#ricetta-conferma-ordine}
tipo: ricetta
cosa: Un componente React descrive l’email di conferma con le righe dell’ordine; la route lo passa a `react` e Resend lo trasforma in HTML e testo.
cerca: conferma ordine ricevuta react email modello componente tsx react-email tabella righe totale
concetto: servizio.email
livello: medio
vedi: resend.react-prop, resend.componente-props, resend.email-struttura

### 1. Scrivere il modello come componente
cosa: Importi in centesimi dentro l’ordine, in euro solo alla stampa: niente arrotondamenti nei calcoli.

```tsx
const euro = (centesimi: number) => `${(centesimi / 100).toFixed(2)} €`
```

### 2. Passarlo a emails.send
cosa: La proprietà `react` sostituisce `html`; ricorda di avere `@react-email/render` nel progetto.

```tsx
await resend.emails.send({ from, to, subject, react: <ConfermaOrdine ordine={ordine} /> })
```

### Completo

```tsx
// app/api/ordine/route.tsx
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

type Riga = { prodotto: string; centesimi: number; quantita: number }
type Ordine = { numero: string; cliente: string; email: string; righe: Riga[] }

const euro = (centesimi: number) => `${(centesimi / 100).toFixed(2)} €`

function ConfermaOrdine({ ordine }: { ordine: Ordine }) {
  const totale = ordine.righe.reduce((somma, riga) => somma + riga.centesimi * riga.quantita, 0)
  return (
    <div style={{ fontFamily: 'sans-serif' }}>
      <h1>Grazie per l’ordine {ordine.numero}</h1>
      <p>Ciao {ordine.cliente}, ecco il riepilogo.</p>
      <table>
        <tbody>
          {ordine.righe.map((riga) => (
            <tr key={riga.prodotto}>
              <td>{riga.quantita} × {riga.prodotto}</td>
              <td>{euro(riga.centesimi * riga.quantita)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p><strong>Totale: {euro(totale)}</strong></p>
    </div>
  )
}

export async function POST(request: Request) {
  const ordine = (await request.json()) as Ordine
  const { data, error } = await resend.emails.send({
    from: 'Rubrica <ordini@example.com>',
    to: ordine.email,
    subject: `Conferma ordine ${ordine.numero}`,
    react: <ConfermaOrdine ordine={ordine} />,
  })
  if (error) return Response.json({ errore: error.message }, { status: 502 })
  return Response.json({ id: data.id })
}
```

## Scrivere a tutto un gruppo con l’invio in blocco {#ricetta-invio-gruppo}
tipo: ricetta
cosa: Manda un’email personalizzata a ogni contatto di un gruppo, a blocchi da 100, e raccoglie gli errori senza fermarsi al primo.
cerca: batch gruppo famiglia amici newsletter invio massivo contatti personalizzato blocchi 100
livello: medio
vedi: resend.batch, resend.data-error, resend.rate-limit

### 1. Dividere in blocchi
cosa: Il batch accetta al massimo 100 email: spezza l’elenco in pezzi da 100.

```ts
for (let i = 0; i < contatti.length; i += 100) blocchi.push(contatti.slice(i, i + 100))
```

### 2. Personalizzare ogni messaggio
cosa: Ogni email ha il suo `to` e un testo con il nome della persona.

```ts
const email = blocco.map((c) => ({ from, to: c.email, subject, text: `Ciao ${c.nome}, …` }))
```

### Completo

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

const famiglia = [
  { nome: 'Giulia', email: 'giulia@example.com' },
  { nome: 'Luca', email: 'luca@example.com' },
  { nome: 'Sara', email: 'sara@example.com' },
]

async function avvisaGruppo(contatti: { nome: string; email: string }[], testo: string) {
  const inviate: string[] = []
  for (let i = 0; i < contatti.length; i += 100) {
    const blocco = contatti.slice(i, i + 100)
    const { data, error } = await resend.batch.send(
      blocco.map((contatto) => ({
        from: 'Rubrica <ciao@example.com>',
        to: contatto.email,
        subject: 'Cena di sabato',
        text: `Ciao ${contatto.nome}, ${testo}`,
      })),
    )
    if (error) console.error(`Blocco ${i / 100 + 1} fallito: ${error.message}`)
    else inviate.push(...data.data.map((email) => email.id))
  }
  return inviate
}

const id = await avvisaGruppo(famiglia, 'sabato alle 20 a casa di Anna.')
console.log(`Email inviate: ${id.length}`)
```

## Promemoria di appuntamento programmato {#ricetta-promemoria}
tipo: ricetta
cosa: Programma l’email di promemoria 24 ore prima dell’appuntamento e conserva l’id: se l’appuntamento salta, annulli l’invio.
cerca: promemoria appuntamento reminder scheduledAt programmato annullare cancel prenotazione 24 ore
livello: medio
vedi: resend.programma-invio, resend.annulla-invio, resend.idempotenza

### 1. Calcolare l’orario di invio
cosa: Sottrai 24 ore dall’appuntamento e trasformalo in stringa ISO 8601 (UTC).

```ts
const invio = new Date(appuntamento.getTime() - 24 * 3600 * 1000).toISOString()
```

### 2. Annullare se serve
cosa: Con l’id salvato, `emails.cancel` ferma l’invio finché non è partito.

```ts
await resend.emails.cancel(idPromemoria)
```

### Completo

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

async function programmaPromemoria(email: string, appuntamento: Date): Promise<string | null> {
  const invio = new Date(appuntamento.getTime() - 24 * 3600 * 1000).toISOString()
  const { data, error } = await resend.emails.send(
    {
      from: 'Rubrica <ciao@example.com>',
      to: email,
      subject: 'Promemoria: appuntamento domani',
      text: `Ti aspettiamo il ${appuntamento.toLocaleDateString('it-IT')}.`,
      scheduledAt: invio,
    },
    { idempotencyKey: `promemoria/${email}/${appuntamento.toISOString()}` },
  )
  if (error) {
    console.error(error.message)
    return null
  }
  return data.id
}

async function annullaPromemoria(id: string) {
  const { error } = await resend.emails.cancel(id)
  console.log(error ? `Non annullabile: ${error.message}` : 'Promemoria annullato')
}

const id = await programmaPromemoria('sara@example.com', new Date('2027-02-10T10:00:00Z'))
if (id) await annullaPromemoria(id)
```
