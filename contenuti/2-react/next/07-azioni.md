---
argomento: azioni
titolo: Server Action e form
intro: Modificare i dati dal server con i form: azioni, stato, rivalidazione e redirect.
---

## Form con una Server Action {#azione-form}
sintassi: <form action={funzione}> con 'use server'
cosa: Una funzione `async` con la direttiva `use server` si passa a `action`: all’invio gira sul server e riceve i campi come `FormData`.
cerca: server action form action submit invio use server modulo
concetto: web.azione-form
livello: base

Il form funziona anche senza JavaScript nel browser: è un normale invio HTML.

```tsx
// app/contatti/nuovo/page.tsx
export default function NuovoContatto() {
  async function salva(formData: FormData) {
    'use server'
    console.log('Salvo', String(formData.get('nome') ?? ''))
  }
  return (
    <form action={salva}>
      <input name='nome' required />
      <button type='submit'>Aggiungi</button>
    </form>
  )
}
```

## Leggere i campi di FormData {#formdata-leggi}
sintassi: formData.get('campo') · Object.fromEntries(formData)
cosa: `get` restituisce `string`, `File` o `null`; converti sempre il valore, perché i campi non sono tipizzati.
cerca: formdata get campi input valori checkbox fromEntries leggere form
concetto: web.invio-form
livello: base

Una checkbox spuntata arriva come `'on'`; se non è spuntata il campo manca del tutto.

```ts
// app/azioni.ts
'use server'

export async function aggiungi(formData: FormData) {
  const nome = String(formData.get('nome') ?? '').trim()
  const preferito = formData.get('preferito') === 'on'
  const { email } = Object.fromEntries(formData) as { email?: string }
  console.log(nome, preferito, email)
}
```

## Passare un argomento all’azione con bind {#azione-bind}
sintassi: azione.bind(null, valore)
cosa: `bind` fissa i primi argomenti della funzione: l’azione riceve l’`id` già pronto, senza campi nascosti nel form.
cerca: bind argomento id parametro elimina azione nascosto partial
livello: medio

L’alternativa è un `input type='hidden'` con l’id; `bind` evita di esporlo nel markup.

```tsx
// app/contatti/Elimina.tsx
export default function Elimina({ id }: { id: number }) {
  async function elimina(idContatto: number) {
    'use server'
    console.log('Elimino il contatto', idContatto)
  }
  return (
    <form action={elimina.bind(null, id)}>
      <button type='submit'>Elimina</button>
    </form>
  )
}
```

## Stato e messaggi con useActionState {#use-action-state}
sintassi: const [stato, azione, inCorso] = useActionState(funzione, iniziale)
cosa: Collega un form a un’azione che restituisce un valore: ottieni lo stato (messaggi, errori), l’azione da usare e un indicatore di invio in corso.
cerca: useActionState stato errori messaggio pending form react 19 risultato
livello: medio
vedi: react.azione-stato

L’azione riceve come primo argomento lo stato precedente e come secondo il `FormData`.

```tsx
// app/FormNome.tsx
'use client'
import { useActionState } from 'react'
type Stato = { messaggio: string }
type Props = { salva: (precedente: Stato, dati: FormData) => Promise<Stato> }
export default function FormNome({ salva }: Props) {
  const [stato, azione, inCorso] = useActionState(salva, { messaggio: '' })
  return (
    <form action={azione}>
      <input name='nome' />
      <button disabled={inCorso}>Aggiungi</button>
      <p>{stato.messaggio}</p>
    </form>
  )
}
```

## Bloccare il pulsante mentre l’azione è in corso {#use-form-status}
sintassi: const { pending } = useFormStatus()
cosa: Dentro un componente figlio del form indica se l’invio è in corso, per bloccare il pulsante ed evitare doppi click.
cerca: useFormStatus pending invio attesa pulsante disabilitare react-dom doppio invio
livello: medio
vedi: react.azione-pulsante-attesa

L’hook funziona solo in un componente dentro il `form`, non nel componente che lo disegna.

```tsx
// app/PulsanteInvio.tsx
'use client'

import { useFormStatus } from 'react-dom'

export default function PulsanteInvio() {
  const { pending } = useFormStatus()
  return <button type='submit' disabled={pending}>{pending ? 'Salvo…' : 'Salva'}</button>
}
```

## Validare i dati nell’azione {#azione-valida}
sintassi: return { errore: 'messaggio' }
cosa: La validazione sul server non si salta mai: se i dati non sono validi l’azione restituisce un errore invece di lanciare un’eccezione.
cerca: validazione errori form server zod controllo campi errore atteso
livello: medio

Gli errori attesi si restituiscono come valore; le eccezioni lasciale ai guasti veri, che finiscono in `error.tsx`.

```ts
// app/azioni.ts
'use server'

type Stato = { errore: string | null }

export async function creaContatto(_precedente: Stato, formData: FormData): Promise<Stato> {
  const email = String(formData.get('email') ?? '')
  if (!email.includes('@')) return { errore: 'Email non valida' }
  console.log('Salvo', email)
  return { errore: null }
}
```

## Aggiornare una pagina con revalidatePath {#azione-revalidate-path}
sintassi: revalidatePath(percorso)
cosa: Dopo una modifica invalida la cache del percorso indicato: la visita successiva mostra i dati nuovi.
cerca: revalidatePath invalidare cache dopo modifica aggiornare lista pagina
livello: base

Per un segmento dinamico indica il modello: `revalidatePath('/contatti/[id]', 'page')`.

```ts
// app/azioni.ts
'use server'

import { revalidatePath } from 'next/cache'

export async function aggiungi(formData: FormData) {
  console.log('Salvo', formData.get('nome'))
  revalidatePath('/contatti')
}
```

## Invalidare i dati con revalidateTag {#azione-revalidate-tag}
sintassi: revalidateTag('tag', 'max')
cosa: Segna come scaduti tutti i dati con quel tag. Dalla 16 il secondo argomento è obbligatorio: con `'max'` si serve il vecchio dato mentre si ricarica.
cerca: revalidateTag tag max stale-while-revalidate invalidare cache 16 profilo
livello: medio
vedi: next.azione-update-tag

Nella 15 bastava `revalidateTag('tag')`: la forma a un solo argomento è deprecata e i tipi non la accettano più. Per vedere subito la modifica fatta dall’utente usa `updateTag`.

```ts
// app/azioni.ts
'use server'

import { revalidateTag } from 'next/cache'

export async function aggiornaGruppi() {
  revalidateTag('gruppi', 'max')
}
```

## Vedere subito le proprie modifiche con updateTag {#azione-update-tag}
sintassi: updateTag('tag')
cosa: Scade subito i dati con quel tag, così la pagina dopo l’azione mostra il valore appena salvato e non una copia vecchia.
cerca: updateTag read-your-writes cache immediata azione tag aggiornamento
livello: medio
da: Next.js 16

Funziona solo dentro una Server Action e solo con dati in cache che hanno un tag (`cacheTag` o `next.tags`).

```ts
// app/azioni.ts
'use server'

import { updateTag } from 'next/cache'

export async function salvaGruppo(formData: FormData) {
  console.log('Salvo il gruppo', formData.get('nome'))
  updateTag('gruppi')
}
```

## Reindirizzare dopo l’azione {#azione-redirect}
sintassi: redirect(percorso)
cosa: Chiama `redirect` alla fine dell’azione per portare l’utente alla pagina del risultato; interrompe l’esecuzione.
cerca: redirect dopo salvataggio login submit conferma azione navigare
concetto: web.reindirizza
livello: base
vedi: next.redirect

Metti `revalidatePath` prima di `redirect`, e `redirect` fuori da qualsiasi `try/catch`.

```ts
// app/azioni.ts
'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function crea(formData: FormData) {
  console.log('Creo', formData.get('nome'))
  revalidatePath('/contatti')
  redirect('/contatti')
}
```

## Scrivere un cookie in un’azione {#azione-cookie}
sintassi: (await cookies()).set(nome, valore, opzioni)
cosa: Le Server Action possono scrivere cookie: per una sessione usa `httpOnly` e `secure`, così JavaScript nel browser non li legge.
cerca: cookies set httpOnly secure sessione login tema scrivere cookie
concetto: rete.cookie
livello: medio

```ts
// app/azioni.ts
'use server'

import { cookies } from 'next/headers'

export async function salvaTema(formData: FormData) {
  const archivio = await cookies()
  archivio.set('tema', String(formData.get('tema')), {
    httpOnly: true, secure: true, path: '/', maxAge: 60 * 60 * 24 * 365,
  })
}
```

## Chiamare un’azione da un evento {#azione-evento}
sintassi: startTransition(() => azione())
cosa: Un’azione si può lanciare anche da un `onClick`: avvolgila in `useTransition` per avere lo stato di attesa e non bloccare l’interfaccia.
cerca: useTransition startTransition onClick azione evento pulsante pending
livello: medio

```tsx
// app/Preferito.tsx
'use client'

import { useTransition } from 'react'

export default function Preferito({ attiva }: { attiva: () => Promise<void> }) {
  const [inCorso, avvia] = useTransition()
  return (
    <button disabled={inCorso} onClick={() => avvia(() => attiva())}>
      {inCorso ? 'Attendi' : 'Aggiungi ai preferiti'}
    </button>
  )
}
```

## Aggiornamento ottimistico {#use-optimistic}
sintassi: const [valore, aggiungiOttimista] = useOptimistic(stato, riduttore)
cosa: Mostra subito il risultato atteso, prima che il server risponda; se l’azione fallisce l’interfaccia torna allo stato reale.
cerca: useOptimistic ottimistico istantaneo ui like lista react 19
concetto: web.aggiornamento-ottimistico
livello: avanzato
vedi: react.azione-ottimistica

```tsx
// app/Preferiti.tsx
'use client'

import { useOptimistic } from 'react'
type Props = { nomi: string[]; aggiungi: (nome: string) => Promise<void> }

export default function Preferiti({ nomi, aggiungi }: Props) {
  const [visibili, mostra] = useOptimistic(nomi, (attuali, nuovo: string) => [...attuali, nuovo])
  async function invia(formData: FormData) {
    const nome = String(formData.get('nome'))
    mostra(nome)
    await aggiungi(nome)
  }
  return <form action={invia}><input name='nome' /><p>{visibili.join(', ')}</p></form>
}
```

## Controllare i permessi dentro l’azione {#azione-sicurezza}
sintassi: if (!sessione) throw new Error('Non autorizzato')
cosa: Ogni azione è un endpoint pubblico: verifica chi è l’utente e che cosa può fare dentro la funzione, mai solo nell’interfaccia.
cerca: sicurezza autorizzazione sessione permessi azione endpoint pubblico cookie
livello: medio

Nascondere il pulsante non protegge niente: chiunque può inviare la richiesta a mano.

```ts
// app/azioni.ts
'use server'

import { cookies } from 'next/headers'

export async function eliminaTutto() {
  const sessione = (await cookies()).get('sessione')?.value
  if (!sessione) throw new Error('Non autorizzato')
  console.log('Elimino i contatti per la sessione', sessione)
}
```

