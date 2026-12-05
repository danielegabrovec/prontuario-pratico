---
argomento: azioni
titolo: Azioni e form (React 19)
intro: Le action nei form, useActionState, useFormStatus e useOptimistic per gestire invio, attesa ed errori.
---

## Inviare un form con una funzione asincrona {#azione-async}
sintassi: <form action={async (dati) => { … }}>
cosa: In React 19 `action` accetta anche una funzione `async`: React la esegue in una transizione e tiene l’interfaccia reattiva mentre attende.
cerca: form action async funzione asincrona invio fetch FormData React 19 transizione
concetto: web.azione-form
livello: medio
prova: esegui
vedi: react.form-action, react.azione-pulsante-attesa

```jsx
export default function Iscrizione() {
  async function iscrivi(dati) {
    const risposta = await fetch('/api/iscrizioni', { method: 'POST', body: dati })
    console.log(risposta.status)
  }
  return (
    <form action={iscrivi}>
      <input name="email" type="email" required />
      <button>Iscriviti</button>
    </form>
  )
}
```

## Tenere il risultato di un invio con useActionState {#azione-stato}
sintassi: const [stato, azione, inCorso] = useActionState(funzione, iniziale)
cosa: `useActionState` collega un form a una funzione: ti restituisce l’ultimo risultato, l’azione da passare a `action` e se l’invio è in corso.
cerca: useActionState form risultato esito pending azione stato React 19 useFormState
livello: medio
prova: esegui

La funzione riceve prima lo stato precedente e poi i dati del form.

```jsx
import { useActionState } from 'react'

const salva = async (prima, dati) => (dati.get('nome') ? `Salvato: ${dati.get('nome')}` : 'Scrivi il nome.')

export default function Modulo() {
  const [esito, azione, inCorso] = useActionState(salva, '')
  return (
    <form action={azione}>
      <input name="nome" aria-label="Nome" />
      <button disabled={inCorso}>{inCorso ? 'Salvo…' : 'Salva'}</button>
      <p role="status">{esito}</p>
    </form>
  )
}
```

## Partire dallo stato precedente nell’azione {#azione-stato-precedente}
sintassi: useActionState((prima, dati) => nuovo, iniziale)
cosa: Il primo argomento dell’azione è lo stato di prima: così un form può accumulare un risultato, come un totale, a ogni invio.
cerca: useActionState stato precedente accumulare totale contatore form invii
livello: medio
prova: esegui

```jsx
import { useActionState } from 'react'

const aggiungi = async (totale, dati) => totale + Number(dati.get('quanto'))

export default function Somma() {
  const [totale, azione] = useActionState(aggiungi, 0)
  return (
    <form action={azione}>
      <input name="quanto" type="number" defaultValue={1} />
      <button>Aggiungi</button> Totale: {totale}
    </form>
  )
}
```

## Disattivare il pulsante durante l’invio {#azione-pulsante-attesa}
sintassi: const { pending } = useFormStatus()
cosa: `useFormStatus` dice se il form che contiene il componente sta inviando: lo usi in un pulsante per disattivarlo e mostrare l’attesa.
cerca: useFormStatus pending invio in corso disabilita pulsante react-dom attesa
livello: medio
prova: esegui

Deve essere chiamato in un componente figlio del form, non in quello che disegna il `form`.

```jsx
import { useFormStatus } from 'react-dom'

function Invia() {
  const { pending } = useFormStatus()
  return <button disabled={pending}>{pending ? 'Invio…' : 'Invia'}</button>
}

export default function Modulo() {
  async function invia() {
    await new Promise((r) => setTimeout(r, 500))
  }
  return <form action={invia}><input name="nome" /><Invia /></form>
}
```

## Leggere i dati mentre il form sta inviando {#azione-dati-invio}
sintassi: const { pending, data } = useFormStatus()
cosa: Oltre a `pending`, `useFormStatus` restituisce `data`: il `FormData` in corso di invio, utile per mostrare subito ciò che stai mandando.
cerca: useFormStatus data FormData invio in corso anteprima messaggio inviato
livello: medio
prova: esegui

```jsx
import { useFormStatus } from 'react-dom'

function Stato() {
  const { pending, data } = useFormStatus()
  return pending ? <p>Invio di {String(data.get('nome'))}…</p> : null
}

export default function Modulo() {
  const invia = async () => { await new Promise((r) => setTimeout(r, 500)) }
  return <form action={invia}><input name="nome" /><button>Invia</button><Stato /></form>
}
```

## Dare a un pulsante un’azione diversa {#azione-pulsante-formaction}
sintassi: <button formAction={funzione}>
cosa: Un pulsante con `formAction` usa la sua funzione al posto di quella del form: due pulsanti, per esempio «Salva bozza» e «Invia», nello stesso form.
cerca: formAction pulsante più azioni salva bozza invia due pulsanti submit
livello: medio
prova: esegui

```jsx
export default function Messaggio() {
  const salva = (dati) => console.log('Bozza', dati.get('testo'))
  const invia = (dati) => console.log('Invio', dati.get('testo'))
  return (
    <form action={invia}>
      <textarea name="testo" />
      <button formAction={salva}>Salva bozza</button>
      <button>Invia</button>
    </form>
  )
}
```

## Mostrare gli errori di validazione di un invio {#azione-errori}
sintassi: return { errore: 'messaggio' }
cosa: L’azione controlla i dati (sul server, in un framework) e restituisce l’errore: `useActionState` lo consegna al componente, che lo mostra.
cerca: validazione server errore messaggio useActionState campo obbligatorio alert invio
livello: medio
prova: esegui
vedi: react.form-errore-accessibile

La validazione nel browser migliora l’esperienza, ma quella sul server è l’unica di cui ti puoi fidare.

```jsx
import { useActionState } from 'react'

const convalida = (prima, dati) => ({ errore: dati.get('nome') ? null : 'Scrivi il nome.' })

export default function Iscrizione() {
  const [stato, azione] = useActionState(convalida, { errore: null })
  return (
    <form action={azione}>
      <input name="nome" aria-invalid={Boolean(stato.errore)} />
      {stato.errore && <p role="alert">{stato.errore}</p>}
      <button>Iscriviti</button>
    </form>
  )
}
```

## Non perdere i valori dopo l’invio {#azione-valori-mantenuti}
sintassi: <input name="nome" defaultValue={stato.nome} />
cosa: Dopo un’azione React svuota i campi non controllati: restituisci i valori nello stato e usali come `defaultValue` per tenerli.
cerca: reset form dopo invio svuota campi defaultValue mantenere valori errore
livello: avanzato
prova: esegui
vedi: react.form-default-value

```jsx
import { useActionState } from 'react'

const invia = (prima, dati) => ({ nome: String(dati.get('nome')), email: String(dati.get('email')) })

export default function Contatto() {
  const [stato, azione] = useActionState(invia, { nome: 'Anna', email: 'anna@example.com' })
  return (
    <form action={azione}>
      <input name="nome" defaultValue={stato.nome} />
      <input name="email" defaultValue={stato.email} />
      <button>Salva</button>
    </form>
  )
}
```

## Mostrare subito il risultato atteso {#azione-ottimistica}
sintassi: const [mostrato, anticipa] = useOptimistic(valore)
cosa: `useOptimistic` mostra subito il valore atteso mentre la richiesta è in corso; se fallisce o finisce, torna al valore vero.
cerca: useOptimistic ottimistico aggiornamento anticipato preferito mi piace subito rollback
concetto: web.aggiornamento-ottimistico
livello: avanzato
prova: esegui

Chiama la funzione di anticipo dentro un’azione o una transizione, mai nel disegno.

```jsx
import { useOptimistic, useState } from 'react'

export default function Preferito() {
  const [preferito, setPreferito] = useState(false)
  const [mostrato, anticipa] = useOptimistic(preferito)
  async function cambia() {
    anticipa(!preferito)
    await new Promise((r) => setTimeout(r, 800))
    setPreferito(!preferito)
  }
  return <form action={cambia}><button>{mostrato ? 'Preferito' : 'Aggiungi'}</button></form>
}
```

## Aggiungere alla lista in modo ottimistico {#azione-ottimistica-lista}
sintassi: useOptimistic(lista, (lista, nuovo) => [...lista, nuovo])
cosa: Il secondo argomento di `useOptimistic` calcola la lista da mostrare: il messaggio compare subito e viene confermato quando il salvataggio finisce.
cerca: useOptimistic lista aggiungere messaggio chat reducer ottimistico elemento in attesa
livello: avanzato
prova: esegui

```jsx
import { useOptimistic, useState } from 'react'

export default function Messaggi() {
  const [messaggi, setMessaggi] = useState(['Ciao Anna'])
  const [mostrati, anticipa] = useOptimistic(messaggi, (lista, nuovo) => [...lista, nuovo])
  async function invia(dati) {
    anticipa(dati.get('testo'))
    await new Promise((r) => setTimeout(r, 800))
    setMessaggi((lista) => [...lista, dati.get('testo')])
  }
  return <form action={invia}><ul>{mostrati.map((m) => <li key={m}>{m}</li>)}</ul><input name="testo" /><button>Invia</button></form>
}
```

## Creare un componente con una prop di azione {#azione-prop-componente}
sintassi: <Pulsante azione={async () => { … }} />
cosa: Un componente può accettare una funzione `async` e chiamarla dentro `useTransition`: la sua attesa si segue con `inCorso`, come in un form.
cerca: prop azione componente useTransition async pulsante design system attesa action
livello: avanzato
prova: esegui
vedi: react.transizione-in-corso

```jsx
import { useTransition } from 'react'

function Pulsante({ azione, children }) {
  const [inCorso, avvia] = useTransition()
  return <button disabled={inCorso} onClick={() => avvia(async () => { await azione() })}>{children}</button>
}

export default function App() {
  return <Pulsante azione={async () => console.log('Fatto')}>Esegui</Pulsante>
}
```

## Eseguire l’azione sul server con use server {#azione-server}
sintassi: async function salva(dati) { 'use server' … }
cosa: In un framework con i componenti server, la direttiva `'use server'` fa girare la funzione sul server: il form la chiama come una action qualsiasi.
cerca: use server server action Next.js direttiva funzione server form framework
livello: avanzato
vedi: react.azione-async, next.azione-form

Serve un framework o un bundler che supporti le funzioni server (per esempio Next.js): con Vite semplice non funziona.

```jsx
export default function Iscrizione() {
  async function iscrivi(dati) {
    'use server'
    console.log('Iscritto', dati.get('email'))
  }
  return <form action={iscrivi}><input name="email" /><button>Iscriviti</button></form>
}
```
