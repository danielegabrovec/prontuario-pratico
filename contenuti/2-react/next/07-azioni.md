---
argomento: azioni
titolo: Server Action e form
intro: Modificare i dati dal server con i form: azioni, stato, rivalidazione e redirect.
---

## Inviare un form a una Server Action {#azione-form}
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

## Mostrare lo stato dell’azione con useActionState {#use-action-state}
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

## Aggiornare l’interfaccia prima del server {#use-optimistic}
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

## Mostrare un errore per ogni campo {#azione-errori-campo}
sintassi: return { errori: { campo: 'messaggio' } }
cosa: L’azione restituisce un oggetto con un messaggio per campo: il form mostra l’errore accanto all’input giusto, al posto di un solo messaggio generico.
cerca: errori campo validazione fieldErrors messaggi per campo form useActionState oggetto errori
livello: base
vedi: next.azione-valida, next.use-action-state

```ts
// app/azioni.ts
'use server'

export type Stato = { errori: { nome?: string; email?: string } }

export async function creaContatto(_precedente: Stato, formData: FormData): Promise<Stato> {
  const nome = String(formData.get('nome') ?? '').trim()
  const email = String(formData.get('email') ?? '')
  const errori: Stato['errori'] = {}
  if (nome.length < 2) errori.nome = 'Almeno due caratteri'
  if (!email.includes('@')) errori.email = 'Email non valida'
  return { errori }
}
```

## Non perdere i campi dopo un errore {#azione-mantieni-valori}
sintassi: <input defaultValue={stato.nome} />
cosa: Dopo ogni azione React 19 svuota i campi non controllati. Se l’azione restituisce i valori inviati, li rimetti nei campi con `defaultValue`.
cerca: reset form campi svuotati dopo invio defaultValue useActionState mantenere valori errore
livello: medio
vedi: next.use-action-state

Il comportamento è voluto per i casi di successo; per gli errori restituisci i dati nello stato.

```tsx
// app/FormContatto.tsx
'use client'

import { useActionState } from 'react'
type Stato = { nome: string; errore: string }

export default function FormContatto({ salva }: { salva: (p: Stato, d: FormData) => Promise<Stato> }) {
  const [stato, azione] = useActionState(salva, { nome: '', errore: '' })
  return (
    <form action={azione}>
      <input name='nome' defaultValue={stato.nome} />
      <p>{stato.errore}</p>
    </form>
  )
}
```

## Aggiornare la pagina dall’azione con refresh {#azione-refresh}
sintassi: refresh()
cosa: Dentro una Server Action ricarica la rotta corrente dal server, senza toccare le cache dei dati: serve per valori che non sono in cache, come un contatore o un orologio.
cerca: refresh next/cache azione ricarica pagina corrente router.refresh server action aggiornare
livello: medio
da: Next.js 16
vedi: next.router-refresh

Per dati in cache usa `updateTag` o `revalidatePath`: `refresh` non li invalida.

```ts
// app/azioni.ts
'use server'

import { refresh } from 'next/cache'

export async function aggiornaConteggio() {
  console.log('Ricalcolo il conteggio')
  refresh()
}
```

## Ricevere un file in un’azione {#azione-upload}
sintassi: formData.get('campo') instanceof File
cosa: Un `<input type='file'>` in un form con Server Action arriva come `File` dentro `FormData`: controlla tipo e dimensione e salva con un nome tuo.
cerca: upload file immagine caricamento azione formdata File arrayBuffer salvataggio foto
concetto: rete.carica-file
livello: medio
vedi: next.route-formdata

Il corpo è limitato a 1 MB: per file più grandi alza `bodySizeLimit` o carica direttamente su uno storage esterno. Non usare `foto.name` come nome del file su disco.

```ts
// app/azioni.ts
'use server'

import { randomUUID } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import path from 'node:path'

export async function caricaFoto(formData: FormData) {
  const foto = formData.get('foto')
  if (!(foto instanceof File) || foto.size === 0) return
  const percorso = path.join(process.cwd(), 'caricati', `${randomUUID()}.jpg`)
  await writeFile(percorso, Buffer.from(await foto.arrayBuffer()))
}
```

## Usare più pulsanti con azioni diverse {#azione-form-action-pulsante}
sintassi: <button formAction={azione}>
cosa: L’attributo `formAction` su un pulsante sostituisce l’azione del form: un solo form, due comportamenti, per esempio «Salva bozza» e «Pubblica».
cerca: formAction button più azioni stesso form salva pubblica bozza submit diversi
livello: medio

Entrambe le azioni ricevono lo stesso `FormData`, con i campi del form.

```tsx
// app/Bozza.tsx
type Azione = (dati: FormData) => Promise<void>

export default function Bozza({ salva, pubblica }: { salva: Azione; pubblica: Azione }) {
  return (
    <form>
      <textarea name='testo' />
      <button formAction={salva}>Salva bozza</button>
      <button formAction={pubblica}>Pubblica</button>
    </form>
  )
}
```

## Rivalidare un intero layout {#azione-revalidate-layout}
sintassi: revalidatePath(percorso, 'layout' | 'page')
cosa: Il secondo argomento sceglie l’ampiezza: `'page'` invalida solo quella pagina, `'layout'` anche tutte le pagine sotto di essa; `'/'` con `'layout'` svuota il sito.
cerca: revalidatePath layout page type intero sito pattern dinamico invalidare tutto cache
livello: medio
vedi: next.azione-revalidate-path

Con un percorso dinamico scrivi il modello, `'/contatti/[id]'`, e passa `'page'`.

```ts
// app/azioni.ts
'use server'

import { revalidatePath } from 'next/cache'

export async function ricaricaTutto() {
  revalidatePath('/contatti/[id]', 'page')
  revalidatePath('/', 'layout')
}
```

## Leggere più valori con lo stesso nome {#formdata-getall}
sintassi: formData.getAll('campo')
cosa: `get` restituisce solo il primo valore; per checkbox con lo stesso `name` o un `select multiple` usa `getAll`, che restituisce un array.
cerca: getAll formdata checkbox multiple select array valori ripetuti gruppi
livello: base
vedi: next.formdata-leggi

I valori sono `FormDataEntryValue`: converti con `String` prima di usarli.

```ts
// app/azioni.ts
'use server'

export async function salvaGruppi(formData: FormData) {
  const gruppi = formData.getAll('gruppo').map(String)
  console.log('Gruppi scelti:', gruppi.join(', '))
}
```

## Esportare solo funzioni async da use server {#use-server-solo-async}
sintassi: export async function nome() {}
cosa: In un file con `'use server'` ogni esportazione deve essere una funzione `async`: costanti, funzioni sincrone e oggetti causano un errore di build. Mettili in un altro file.
cerca: use server only async functions exported errore costante export file azioni
livello: base
vedi: next.use-server-file

Le dichiarazioni di tipo si possono esportare, perché spariscono alla compilazione.

```ts
// app/azioni.ts
'use server'

export type Esito = { ok: boolean }

export async function salva(): Promise<Esito> {
  return { ok: true }
}
// export const LIMITE = 10   <- errore: non è una funzione async
```

## Gestire un’azione sconosciuta dopo un deploy {#azione-sconosciuta}
sintassi: unstable_isUnrecognizedActionError(errore)
cosa: Un browser con la pagina vecchia chiama un’azione che il nuovo deploy non conosce: il test riconosce l’errore, così puoi chiedere di ricaricare la pagina.
cerca: unrecognized action failed to find server action deploy skew versione errore ricarica
livello: medio

Il nome ha il prefisso `unstable_`: l’API può cambiare in una versione futura.

```tsx
// app/Salva.tsx
'use client'

import { unstable_isUnrecognizedActionError as eSconosciuta } from 'next/navigation'

export default function Salva({ azione }: { azione: () => Promise<void> }) {
  async function alClic() {
    try {
      await azione()
    } catch (errore) {
      if (eSconosciuta(errore)) window.alert('Ricarica la pagina e riprova')
    }
  }
  return <button onClick={alClic}>Salva</button>
}
```

