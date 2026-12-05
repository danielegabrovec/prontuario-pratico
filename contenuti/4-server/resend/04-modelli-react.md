---
argomento: modelli-react
titolo: Modelli di email con React
intro: Scrivere il corpo dell’email come componente React, con la proprietà react e con React Email.
---

## Inviare un componente React come corpo {#react-prop}
sintassi: resend.emails.send({ …, react: <Componente /> })
cosa: Al posto di `html` passi un elemento React: Resend lo trasforma in HTML (e in testo) prima di spedire.
cerca: react prop componente jsx tsx template modello email render react-email
livello: base
vedi: resend.componente-props, resend.email-render

La proprietà `react` richiede nel progetto `@react-email/render` (o `@react-email/components`, che lo include): senza, la chiamata fallisce.

```tsx
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

function Benvenuto({ nome }: { nome: string }) {
  return <p>Ciao {nome}, il tuo account è pronto.</p>
}

await resend.emails.send({
  from: 'Rubrica <ciao@example.com>',
  to: 'anna@example.com',
  subject: 'Benvenuta',
  react: <Benvenuto nome="Anna" />,
})
```

## Un modello con dati e righe {#componente-props}
sintassi: function Conferma({ ordine, righe }: Props) { … }
cosa: Il modello è una funzione con i suoi dati come props: tipizzali e nella chiamata TypeScript ti avvisa se ne manca uno.
cerca: props tipi modello conferma ordine tabella righe componente dati dinamici map
livello: medio
vedi: resend.react-prop

Un’email non è una pagina web: usa tabelle e stili in linea per le parti complesse, perché molti client ignorano il CSS esterno.

```tsx
type Riga = { nome: string; centesimi: number }

function ConfermaOrdine({ ordine, righe }: { ordine: string; righe: Riga[] }) {
  const totale = righe.reduce((somma, riga) => somma + riga.centesimi, 0)
  return (
    <div>
      <h1>Ordine {ordine}</h1>
      <ul>
        {righe.map((riga) => <li key={riga.nome}>{riga.nome}: {(riga.centesimi / 100).toFixed(2)} €</li>)}
      </ul>
      <p>Totale: {(totale / 100).toFixed(2)} €</p>
    </div>
  )
}
console.log(typeof ConfermaOrdine)
```

## Struttura base con React Email {#email-struttura}
sintassi: <Html><Body><Container>…</Container></Body></Html>
cosa: `Html`, `Body`, `Container`, `Text` e `Button` di `@react-email/components` producono HTML compatibile con i principali client di posta.
cerca: react-email components Html Body Container Text Button struttura layout installare
livello: medio
vedi: resend.react-prop, resend.email-anteprima

Si installa con `npm install @react-email/components`. Il `Button` vuole `href` e accetta `style` come oggetto.

```tsx
import { Body, Button, Container, Html, Text } from '@react-email/components'

export function Benvenuto({ nome }: { nome: string }) {
  return (
    <Html lang="it">
      <Body>
        <Container>
          <Text>Ciao {nome}, benvenuto nella rubrica.</Text>
          <Button href="https://example.com/accedi">Apri la rubrica</Button>
        </Container>
      </Body>
    </Html>
  )
}
```

## Titolo, anteprima e separatore {#email-anteprima}
sintassi: <Preview>, <Heading>, <Hr>, <Link>
cosa: `Preview` è la riga di testo che il client mostra accanto all’oggetto; `Heading`, `Hr` e `Link` completano il modello.
cerca: Preview anteprima preheader Heading Hr Link titolo separatore testo accanto oggetto
livello: medio
vedi: resend.email-struttura

`Preview` va subito dopo `Html` o dentro `Head`: se non lo scrivi, il client usa le prime parole del corpo.

```tsx
import { Body, Heading, Hr, Html, Link, Preview, Text } from '@react-email/components'

export function Promemoria({ giorno }: { giorno: string }) {
  return (
    <Html lang="it">
      <Preview>Ti aspettiamo {giorno}</Preview>
      <Body>
        <Heading as="h1">Promemoria appuntamento</Heading>
        <Text>Ti aspettiamo {giorno} alle 9.</Text>
        <Hr />
        <Link href="https://example.com/sposta">Devi spostarlo?</Link>
      </Body>
    </Html>
  )
}
```

## Trasformare il modello in HTML {#email-render}
sintassi: await render(<Componente />, { plainText })
cosa: `render` di `@react-email/render` restituisce l’HTML (o il testo semplice con `plainText: true`): serve per salvarlo, provarlo o passarlo a `html`.
cerca: render html stringa plainText testo react-email render salvare anteprima test
livello: medio
vedi: resend.react-prop, resend.invia-html

Dalla versione 1 di `@react-email/render` la funzione è asincrona: ricordati `await`.

```tsx prepara
// file: Benvenuto.tsx
import { Body, Button, Container, Html, Text } from '@react-email/components'

export function Benvenuto({ nome }: { nome: string }) {
  return (
    <Html lang="it">
      <Body>
        <Container>
          <Text>Ciao {nome}, benvenuto nella rubrica.</Text>
          <Button href="https://example.com/accedi">Apri la rubrica</Button>
        </Container>
      </Body>
    </Html>
  )
}
```

```tsx
import { render } from '@react-email/render'
import { Benvenuto } from './Benvenuto'

const html = await render(<Benvenuto nome="Anna" />)
const testo = await render(<Benvenuto nome="Anna" />, { plainText: true })
console.log(html.length, testo)
```

## Vedere i modelli nel browser mentre li scrivi {#email-anteprima-locale}
sintassi: npx react-email dev
cosa: Avvia un’anteprima locale che legge la cartella dei modelli e si aggiorna a ogni salvataggio, senza spedire email di prova.
cerca: react-email dev anteprima locale preview cartella emails server sviluppo
livello: base
prova: fermo
vedi: resend.email-struttura

Per impostazione predefinita legge la cartella `emails` del progetto: ogni file esporta un componente come modello.

```bash
npx react-email dev
```
