---
argomento: ricette
titolo: Ricette pronte
intro: I compiti più comuni di un’app Next.js, ognuno completo in un solo file.
---

## Pagina con dati dal server {#ricetta-pagina-dati}
tipo: ricetta
cosa: Una pagina che legge un elenco da un’API nel Server Component e lo mostra, con il caricamento in streaming.
cerca: pagina elenco fetch api server component dati lista suspense
livello: base
vedi: next.fetch-server, next.suspense-parte

La lettura sta in un componente a parte, avvolto da `Suspense`: funziona sia nel modello classico sia con Cache Components.

### 1. Funzione di lettura
cosa: Una funzione `async` fa la richiesta e controlla `ok`, così un errore del servizio finisce in `error.tsx`.

```tsx
async function leggiContatti(): Promise<Contatto[]> {
  const risposta = await fetch('https://example.com/api/contatti')
  if (!risposta.ok) throw new Error(`Errore ${risposta.status}`)
  return risposta.json()
}
```

### 2. Componente che mostra i dati
cosa: Un Server Component `async` attende la funzione e disegna la lista; non servono stato né effetti.

```tsx
async function ElencoContatti() {
  const contatti = await leggiContatti()
  return <ul>{contatti.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
}
```

### 3. Pagina con Suspense
cosa: La pagina mostra subito il titolo e un testo di attesa; l’elenco arriva appena i dati sono pronti.

```tsx
<Suspense fallback={<p>Carico i contatti…</p>}>
  <ElencoContatti />
</Suspense>
```

### Completo

```tsx
// app/contatti/page.tsx
import { Suspense } from 'react'

type Contatto = { id: number; nome: string; cognome: string; citta: string }

async function leggiContatti(): Promise<Contatto[]> {
  const risposta = await fetch('https://example.com/api/contatti')
  if (!risposta.ok) throw new Error(`Errore ${risposta.status}`)
  return risposta.json()
}

async function ElencoContatti() {
  const contatti = await leggiContatti()
  return (
    <ul>
      {contatti.map((c) => (
        <li key={c.id}>{c.nome} {c.cognome} · {c.citta}</li>
      ))}
    </ul>
  )
}

export default function PaginaContatti() {
  return (
    <main>
      <h1>Contatti</h1>
      <Suspense fallback={<p>Carico i contatti…</p>}>
        <ElencoContatti />
      </Suspense>
    </main>
  )
}
```

## Pagina dinamica con [id] e pagina non trovata {#ricetta-pagina-id}
tipo: ricetta
cosa: Una pagina di dettaglio che legge l’id dall’indirizzo, cerca il contatto e mostra la 404 se non esiste.
cerca: dettaglio pagina id params dinamica notfound 404 scheda contatto
livello: base
vedi: next.segmento-dinamico, next.not-found-fn

### 1. Cartella con segmento dinamico
cosa: La cartella `[id]` dà alla pagina il parametro `id`: `/contatti/2` lo riceve come stringa `'2'`.

```text
app/contatti/[id]/page.tsx
```

### 2. Attendere params e cercare il dato
cosa: Dalla 16 `params` è una Promise: si attende e l’id va convertito in numero.

```tsx
const { id } = await params
const contatto = await leggiContatto(Number(id))
```

### 3. Mostrare la 404
cosa: Se il contatto non c’è, `notFound()` interrompe il rendering e mostra `not-found.tsx` con stato 404.

```tsx
if (!contatto) notFound()
```

### Completo

```tsx
// app/contatti/[id]/page.tsx
import Link from 'next/link'
import { notFound } from 'next/navigation'

type Contatto = { id: number; nome: string; email: string; citta: string }

const contatti: Contatto[] = [
  { id: 1, nome: 'Anna Bianchi', email: 'anna@example.com', citta: 'Roma' },
  { id: 2, nome: 'Marco Conti', email: 'marco@example.com', citta: 'Milano' },
]

async function leggiContatto(id: number): Promise<Contatto | undefined> {
  return contatti.find((c) => c.id === id)
}

export default async function PaginaContatto({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const contatto = await leggiContatto(Number(id))
  if (!contatto) notFound()
  return (
    <main>
      <h1>{contatto.nome}</h1>
      <p>{contatto.email} · {contatto.citta}</p>
      <Link href='/contatti'>Tutti i contatti</Link>
    </main>
  )
}
```

## Form con Server Action {#ricetta-form-azione}
tipo: ricetta
cosa: Un form che aggiunge un contatto con una Server Action, valida i campi e aggiorna l’elenco senza ricaricare la pagina.
cerca: form server action aggiungere contatto formdata revalidatepath submit
livello: base
vedi: next.azione-form, next.azione-revalidate-path

I dati stanno in un array in memoria per tenere l’esempio in un file solo: in un’app vera usa un database.

### 1. L’azione
cosa: Una funzione `async` con `'use server'` legge i campi, li controlla e salva il nuovo contatto.

```tsx
async function aggiungi(formData: FormData) {
  'use server'
  const nome = String(formData.get('nome') ?? '').trim()
  contatti.push({ id: contatti.length + 1, nome })
}
```

### 2. Aggiornare la pagina
cosa: `revalidatePath` invalida la cache della rotta: l’elenco ricaricato contiene il nuovo contatto.

```tsx
revalidatePath('/rubrica')
```

### 3. Il form
cosa: `action={aggiungi}` collega il form all’azione; il form funziona anche senza JavaScript nel browser.

```tsx
<form action={aggiungi}>
  <input name='nome' required />
  <button type='submit'>Aggiungi</button>
</form>
```

### Completo

```tsx
// app/rubrica/page.tsx
import { revalidatePath } from 'next/cache'

const contatti: { id: number; nome: string; email: string }[] = [
  { id: 1, nome: 'Anna Bianchi', email: 'anna@example.com' },
]

export default function Rubrica() {
  async function aggiungi(formData: FormData) {
    'use server'
    const nome = String(formData.get('nome') ?? '').trim()
    const email = String(formData.get('email') ?? '').trim()
    if (!nome || !email.includes('@')) return
    contatti.push({ id: contatti.length + 1, nome, email })
    revalidatePath('/rubrica')
  }

  return (
    <main>
      <h1>Rubrica</h1>
      <ul>
        {contatti.map((c) => (
          <li key={c.id}>{c.nome} ({c.email})</li>
        ))}
      </ul>
      <form action={aggiungi}>
        <input name='nome' placeholder='Nome' required />
        <input name='email' type='email' placeholder='Email' required />
        <button type='submit'>Aggiungi</button>
      </form>
    </main>
  )
}
```

## API JSON con GET e POST {#ricetta-api-json}
tipo: ricetta
cosa: Un endpoint `/api/contatti` che elenca i contatti (con filtro per città) e ne crea di nuovi, con i codici di stato giusti.
cerca: api rest json endpoint route.ts get post filtro 201 400 contatti
livello: base
vedi: next.route-get, next.route-post

### 1. File e dati
cosa: Il file `route.ts` sta nella cartella che dà l’indirizzo; i dati d’esempio stanno in un array.

```ts
// app/api/contatti/route.ts
const contatti: Contatto[] = [{ id: 1, nome: 'Anna Bianchi', citta: 'Roma' }]
```

### 2. GET con filtro
cosa: La query string si legge dall’URL della richiesta: senza parametro si restituisce tutto l’elenco.

```ts
const citta = new URL(richiesta.url).searchParams.get('citta')
return Response.json(citta ? contatti.filter((c) => c.citta === citta) : contatti)
```

### 3. POST con validazione
cosa: Il corpo JSON si valida prima dell’uso: dati mancanti o illeggibili rispondono 400, un inserimento riuscito 201.

```ts
if (!dati.nome || !dati.citta) {
  return Response.json({ errore: 'Servono nome e citta' }, { status: 400 })
}
```

### Completo

```ts
// app/api/contatti/route.ts
type Contatto = { id: number; nome: string; citta: string }

const contatti: Contatto[] = [
  { id: 1, nome: 'Anna Bianchi', citta: 'Roma' },
  { id: 2, nome: 'Marco Conti', citta: 'Milano' },
  { id: 3, nome: 'Davide Marini', citta: 'Roma' },
]

export async function GET(richiesta: Request) {
  const citta = new URL(richiesta.url).searchParams.get('citta')
  const risultato = citta ? contatti.filter((c) => c.citta === citta) : contatti
  return Response.json(risultato)
}

export async function POST(richiesta: Request) {
  let dati: Partial<Contatto>
  try {
    dati = await richiesta.json()
  } catch {
    return Response.json({ errore: 'JSON non valido' }, { status: 400 })
  }
  if (!dati.nome || !dati.citta) {
    return Response.json({ errore: 'Servono nome e citta' }, { status: 400 })
  }
  const nuovo: Contatto = { id: contatti.length + 1, nome: dati.nome, citta: dati.citta }
  contatti.push(nuovo)
  return Response.json(nuovo, { status: 201 })
}
```

## Layout con menu di navigazione {#ricetta-layout-menu}
tipo: ricetta
cosa: Un layout radice con barra di menu, contenuto e piè di pagina condivisi da tutte le pagine, e la voce attiva evidenziata.
cerca: layout menu navbar navigazione header footer link attivo struttura sito
livello: base
vedi: next.layout-radice, next.link-attivo

### 1. Elenco delle voci
cosa: Le voci stanno in un array: aggiungere una pagina al menu vuol dire aggiungere una riga.

```tsx
const voci = [
  { href: '/', testo: 'Home' },
  { href: '/contatti', testo: 'Contatti' },
]
```

### 2. Il layout
cosa: `layout.tsx` contiene `html`, `body`, il menu e `children`: il contenuto cambia, menu e piè di pagina restano.

```tsx
<body>
  <nav>{voci.map((v) => <Link key={v.href} href={v.href}>{v.testo}</Link>)}</nav>
  <main>{children}</main>
</body>
```

### 3. Evidenziare la voce attiva
cosa: `usePathname` richiede un Client Component: crealo a parte e usalo al posto di `Link` nel layout.

```tsx
'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function VoceMenu({ href, testo }: { href: string; testo: string }) {
  return <Link href={href} aria-current={usePathname() === href ? 'page' : undefined}>{testo}</Link>
}
```

### Completo

```tsx
// app/layout.tsx
import Link from 'next/link'
import type { ReactNode } from 'react'

const voci = [
  { href: '/', testo: 'Home' },
  { href: '/contatti', testo: 'Contatti' },
  { href: '/gruppi', testo: 'Gruppi' },
]

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang='it'>
      <body>
        <nav>
          {voci.map((v) => (
            <Link key={v.href} href={v.href}>{v.testo}</Link>
          ))}
        </nav>
        <main>{children}</main>
        <footer>Rubrica</footer>
      </body>
    </html>
  )
}
```

## Una 404 per tutto il sito e per una sezione {#ricetta-404}
tipo: ricetta
cosa: Una pagina non trovata con il tuo stile, mostrata per gli indirizzi inesistenti e quando una pagina chiama `notFound()`.
cerca: 404 not-found pagina non trovata errore personalizzata indirizzo inesistente
livello: base
vedi: next.not-found-tsx

### 1. Il file not-found
cosa: Metti `not-found.tsx` in `app/`: Next.js lo usa per ogni indirizzo che non corrisponde a una rotta.

```text
app/not-found.tsx
```

### 2. Attivarla da una pagina
cosa: Dentro una pagina dinamica chiama `notFound()` quando il dato manca: ottieni la stessa pagina con stato HTTP 404.

```tsx
if (!contatto) notFound()
```

### 3. Una 404 per una sola sezione
cosa: Un `not-found.tsx` dentro `app/contatti/` vale solo per le chiamate a `notFound()` fatte in quella sezione.

```text
app/contatti/not-found.tsx
```

### Completo

```tsx
// app/not-found.tsx
import Link from 'next/link'

export default function NonTrovata() {
  return (
    <main>
      <h1>404 · Pagina non trovata</h1>
      <p>L’indirizzo che hai aperto non esiste o è stato spostato.</p>
      <Link href='/'>Torna alla home</Link>
    </main>
  )
}
```

## Login con redirect alla pagina richiesta {#ricetta-login-redirect}
tipo: ricetta
cosa: Un form di accesso che imposta il cookie di sessione e porta l’utente alla pagina da cui era partito, controllando l’indirizzo di ritorno.
cerca: login accesso cookie sessione redirect ritorno da parametro server action sicurezza
livello: medio
vedi: next.azione-redirect, next.azione-cookie

Le credenziali del codice sono di prova: in un’app vera confronta con un database e conserva solo hash delle password.

### 1. Leggere la destinazione
cosa: L’indirizzo di ritorno arriva come parametro `da`; si accetta solo un percorso interno, per evitare reindirizzamenti verso altri siti.

```tsx
function destinazioneSicura(da: string | undefined): string {
  return da && da.startsWith('/') && !da.startsWith('//') ? da : '/dashboard'
}
```

### 2. L’azione di accesso
cosa: Se le credenziali sono sbagliate torna al form con un messaggio; se sono giuste scrive il cookie e fa `redirect`.

```tsx
archivio.set('sessione', 'anna', { httpOnly: true, path: '/' })
redirect(destinazione)
```

### 3. Il form
cosa: Un campo nascosto porta `da` dentro l’azione, così non si perde nel passaggio dal browser al server.

```tsx
<input type='hidden' name='da' value={da ?? ''} />
```

### Completo

```tsx
// app/login/page.tsx
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

type Props = { searchParams: Promise<{ da?: string; errore?: string }> }

function destinazioneSicura(da: string | undefined): string {
  return da && da.startsWith('/') && !da.startsWith('//') ? da : '/dashboard'
}

export default async function Login({ searchParams }: Props) {
  const { da, errore } = await searchParams

  async function accedi(formData: FormData) {
    'use server'
    const destinazione = destinazioneSicura(String(formData.get('da') ?? ''))
    if (formData.get('utente') !== 'anna' || formData.get('password') !== 'prova123') {
      redirect(`/login?errore=1&da=${encodeURIComponent(destinazione)}`)
    }
    const archivio = await cookies()
    archivio.set('sessione', 'anna', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
    })
    redirect(destinazione)
  }

  return (
    <form action={accedi}>
      <h1>Accedi</h1>
      {errore && <p role='alert'>Credenziali non valide</p>}
      <input type='hidden' name='da' value={da ?? ''} />
      <input name='utente' placeholder='Utente' />
      <input name='password' type='password' placeholder='Password' />
      <button type='submit'>Entra</button>
    </form>
  )
}
```

## Proteggere un’area con proxy.ts {#ricetta-area-protetta}
tipo: ricetta
cosa: Un proxy che manda al login chi non ha il cookie di sessione, ricordando la pagina richiesta, solo per le rotte riservate.
cerca: proxy middleware protezione area riservata login redirect matcher sessione cookie
livello: medio
vedi: next.proxy-protezione, next.ricetta-login-redirect

Il proxy fa solo un controllo veloce: verifica la sessione anche nei dati e nelle Server Action.

### 1. Il matcher
cosa: Il proxy gira solo sulle rotte elencate: le pagine pubbliche e i file statici non lo attraversano.

```ts
export const config = { matcher: ['/dashboard/:path*', '/rubrica/:path*'] }
```

### 2. Controllare il cookie
cosa: Se c’è la sessione la richiesta prosegue con `NextResponse.next()`.

```ts
const sessione = richiesta.cookies.get('sessione')?.value
if (sessione) return NextResponse.next()
```

### 3. Redirect con ritorno
cosa: Senza sessione il proxy reindirizza a `/login` e aggiunge `da`, che la pagina di accesso usa per tornare indietro.

```ts
const login = new URL('/login', richiesta.url)
login.searchParams.set('da', richiesta.nextUrl.pathname + richiesta.nextUrl.search)
return NextResponse.redirect(login)
```

### Completo

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server'

export function proxy(richiesta: NextRequest) {
  const sessione = richiesta.cookies.get('sessione')?.value
  if (sessione) return NextResponse.next()

  const login = new URL('/login', richiesta.url)
  login.searchParams.set('da', richiesta.nextUrl.pathname + richiesta.nextUrl.search)
  return NextResponse.redirect(login)
}

export const config = {
  matcher: ['/dashboard/:path*', '/rubrica/:path*'],
}
```

## Ricerca con parametri nell’indirizzo {#ricetta-ricerca-url}
tipo: ricetta
cosa: Un campo di ricerca che mette il testo nell’URL e filtra l’elenco sul server: la pagina si può condividere e funziona col tasto indietro.
cerca: ricerca filtro searchparams query url form get cerca nome lista
livello: base
vedi: next.searchparams-async, next.form-ricerca

### 1. Il form di ricerca
cosa: `Form` di `next/form` invia il campo come parametro `q` senza ricaricare tutta la pagina.

```tsx
<Form action='/rubrica'>
  <input name='q' defaultValue={q} />
  <button type='submit'>Cerca</button>
</Form>
```

### 2. Leggere il parametro
cosa: Nella pagina `searchParams` è una Promise: si attende e si dà un valore di riserva.

```tsx
const { q = '' } = await searchParams
```

### 3. Filtrare l’elenco
cosa: Il confronto ignora maiuscole e minuscole; senza testo l’elenco resta intero.

```tsx
const trovati = contatti.filter((c) => c.toLowerCase().includes(q.toLowerCase()))
```

### Completo

```tsx
// app/rubrica/page.tsx
import Form from 'next/form'

const contatti = ['Anna Bianchi', 'Marco Conti', 'Giulia Amato', 'Luca Ferri', 'Sara Bruni']

type Props = { searchParams: Promise<{ q?: string }> }

export default async function Rubrica({ searchParams }: Props) {
  const { q = '' } = await searchParams
  const trovati = contatti.filter((c) => c.toLowerCase().includes(q.toLowerCase()))

  return (
    <main>
      <Form action='/rubrica'>
        <input name='q' defaultValue={q} placeholder='Cerca un nome' />
        <button type='submit'>Cerca</button>
      </Form>
      <p>{trovati.length} risultati</p>
      <ul>
        {trovati.map((nome) => (
          <li key={nome}>{nome}</li>
        ))}
      </ul>
    </main>
  )
}
```

## Elenco con paginazione {#ricetta-paginazione}
tipo: ricetta
cosa: Un elenco diviso in pagine, con il numero di pagina nell’indirizzo e i collegamenti Precedente e Successiva.
cerca: paginazione pagine pagina successiva precedente searchparams slice elenco lungo
livello: medio
vedi: next.searchparams-async

### 1. Leggere la pagina
cosa: Il numero arriva da `searchParams` come testo: si converte e si tiene dentro i limiti, per gestire valori sbagliati.

```tsx
const corrente = Math.min(Math.max(Number(pagina) || 1, 1), totalePagine)
```

### 2. Tagliare l’elenco
cosa: `slice` prende solo gli elementi della pagina corrente.

```tsx
const inizio = (corrente - 1) * perPagina
const visibili = nomi.slice(inizio, inizio + perPagina)
```

### 3. I collegamenti
cosa: Si mostrano solo se esiste una pagina prima o dopo: sono normali `Link` con il parametro `pagina`.

```tsx
{corrente > 1 && <Link href={`/rubrica?pagina=${corrente - 1}`}>Precedente</Link>}
```

### Completo

```tsx
// app/rubrica/page.tsx
import Link from 'next/link'

const nomi = ['Anna', 'Marco', 'Giulia', 'Luca', 'Sara', 'Paolo', 'Elena', 'Davide']
const perPagina = 3

type Props = { searchParams: Promise<{ pagina?: string }> }

export default async function Rubrica({ searchParams }: Props) {
  const { pagina } = await searchParams
  const totalePagine = Math.ceil(nomi.length / perPagina)
  const corrente = Math.min(Math.max(Number(pagina) || 1, 1), totalePagine)
  const inizio = (corrente - 1) * perPagina
  const visibili = nomi.slice(inizio, inizio + perPagina)

  return (
    <main>
      <ul>
        {visibili.map((nome) => (
          <li key={nome}>{nome}</li>
        ))}
      </ul>
      <nav>
        {corrente > 1 && <Link href={`/rubrica?pagina=${corrente - 1}`}>Precedente</Link>}
        <span> Pagina {corrente} di {totalePagine} </span>
        {corrente < totalePagine && <Link href={`/rubrica?pagina=${corrente + 1}`}>Successiva</Link>}
      </nav>
    </main>
  )
}
```

## Pulsante preferito con aggiornamento immediato {#ricetta-ottimistico}
tipo: ricetta
cosa: Un pulsante che cambia subito aspetto al click e poi si allinea con la risposta del server, senza attese visibili.
cerca: preferito like stella useoptimistic ottimistico server action pulsante istantaneo
livello: avanzato
vedi: next.use-optimistic, next.azione-evento

### 1. L’azione sul server
cosa: In un file `'use server'` una funzione salva il nuovo valore e invalida la lista.

```ts
// app/contatti/azioni.ts
'use server'

import { revalidatePath } from 'next/cache'

export async function impostaPreferito(id: number, valore: boolean) {
  console.log('Preferito', id, valore)
  revalidatePath('/contatti')
}
```

### 2. Il componente client
cosa: `useOptimistic` mostra subito il valore atteso; `useTransition` esegue l’azione senza bloccare l’interfaccia.

```tsx
const [valore, mostra] = useOptimistic(preferito)
const [, avvia] = useTransition()
```

### 3. Usarlo nella pagina
cosa: Il Server Component importa l’azione e la passa come proprietà al componente client.

```tsx
<Preferito id={c.id} preferito={c.preferito} imposta={impostaPreferito} />
```

### Completo

```tsx
// app/contatti/Preferito.tsx
'use client'

import { useOptimistic, useTransition } from 'react'

type Props = {
  id: number
  preferito: boolean
  imposta: (id: number, valore: boolean) => Promise<void>
}

export default function Preferito({ id, preferito, imposta }: Props) {
  const [valore, mostra] = useOptimistic(preferito)
  const [, avvia] = useTransition()

  function cambia() {
    avvia(async () => {
      mostra(!valore)
      await imposta(id, !valore)
    })
  }

  return (
    <button onClick={cambia} aria-pressed={valore}>
      {valore ? 'Preferito' : 'Aggiungi ai preferiti'}
    </button>
  )
}
```

## Caricamento con scheletro {#ricetta-loading}
tipo: ricetta
cosa: Una pagina che mostra subito la struttura con blocchi grigi mentre i dati lenti arrivano in streaming.
cerca: skeleton scheletro loading attesa suspense streaming placeholder dashboard
livello: base
vedi: next.loading, next.suspense-parte

### 1. Lo scheletro
cosa: Un componente semplice con la forma della lista finale: stessa altezza, per evitare salti del layout.

```tsx
function Scheletro() {
  return <ul aria-busy='true'>{[1, 2, 3].map((n) => <li key={n} style={{ height: 20 }} />)}</ul>
}
```

### 2. Il componente lento
cosa: Un Server Component `async` che attende i dati; è la parte che arriva in ritardo.

```tsx
async function UltimeChiamate() {
  await new Promise((fine) => setTimeout(fine, 1500))
  return <ul>…</ul>
}
```

### 3. Suspense nella pagina
cosa: `fallback` mostra lo scheletro finché il componente lento non è pronto; titolo e menu non aspettano.

```tsx
<Suspense fallback={<Scheletro />}>
  <UltimeChiamate />
</Suspense>
```

### Completo

```tsx
// app/dashboard/page.tsx
import { Suspense } from 'react'

function Scheletro() {
  return (
    <ul aria-busy='true'>
      {[1, 2, 3].map((n) => (
        <li key={n} style={{ height: 20, margin: 8, background: '#e5e5e5' }} />
      ))}
    </ul>
  )
}

async function UltimeChiamate() {
  await new Promise((fine) => setTimeout(fine, 1500))
  const chiamate = [
    { id: 1, nome: 'Anna Bianchi', minuti: 12 },
    { id: 2, nome: 'Marco Conti', minuti: 4 },
    { id: 3, nome: 'Giulia Amato', minuti: 25 },
  ]
  return (
    <ul>
      {chiamate.map((c) => (
        <li key={c.id}>{c.nome}: {c.minuti} minuti</li>
      ))}
    </ul>
  )
}

export default function Dashboard() {
  return (
    <main>
      <h1>Ultime chiamate</h1>
      <Suspense fallback={<Scheletro />}>
        <UltimeChiamate />
      </Suspense>
    </main>
  )
}
```

## Pagina di errore con pulsante Riprova {#ricetta-errore}
tipo: ricetta
cosa: Una schermata di errore per una sezione, con il codice da cercare nei log e un pulsante per riprovare.
cerca: error.tsx errore riprova reset digest log schermata fallback sezione
livello: base
vedi: next.error-tsx, next.error-digest

### 1. Un errore da catturare
cosa: Qualunque eccezione lanciata dal rendering della pagina, o da un suo figlio, finisce nel confine d’errore.

```tsx
if (!risposta.ok) throw new Error('Servizio contatti non raggiungibile')
```

### 2. Registrare l’errore
cosa: Un effetto scrive il `digest`, il codice con cui ritrovare l’errore nei log del server.

```tsx
useEffect(() => {
  console.error('Errore:', error.digest ?? error.message)
}, [error])
```

### 3. Riprovare
cosa: `reset` cancella l’errore e disegna di nuovo la sezione: se la causa era temporanea, torna il contenuto.

```tsx
<button onClick={() => reset()}>Riprova</button>
```

### Completo

```tsx
// app/contatti/error.tsx
'use client'

import { useEffect } from 'react'

type Props = { error: Error & { digest?: string }; reset: () => void }

export default function Errore({ error, reset }: Props) {
  useEffect(() => {
    console.error('Errore nella pagina contatti:', error.digest ?? error.message)
  }, [error])

  return (
    <main role='alert'>
      <h2>Non riusciamo a caricare i contatti</h2>
      <p>Riprova tra un attimo. Codice: {error.digest ?? 'non disponibile'}</p>
      <button onClick={() => reset()}>Riprova</button>
    </main>
  )
}
```

## Metadati SEO per una pagina dinamica {#ricetta-seo-dinamico}
tipo: ricetta
cosa: Titolo, descrizione, indirizzo canonico e anteprima social calcolati dal contatto, con noindex per quelli inesistenti.
cerca: seo generateMetadata dinamico titolo descrizione canonical opengraph noindex pagina
livello: medio
vedi: next.generate-metadata, next.canonical

### 1. Funzione generateMetadata
cosa: Riceve gli stessi `params` della pagina e restituisce un oggetto `Metadata`; può essere `async`.

```tsx
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
```

### 2. Metadati del contatto
cosa: Titolo e descrizione nascono dai dati; `alternates.canonical` evita contenuti duplicati e `openGraph` guida le anteprime.

```tsx
return {
  title: contatto.nome,
  alternates: { canonical: `/contatti/${id}` },
}
```

### 3. Contatto inesistente
cosa: Per un id sbagliato si chiede ai motori di non indicizzare la pagina, che mostra comunque la 404.

```tsx
if (!contatto) return { title: 'Contatto non trovato', robots: { index: false } }
```

### Completo

```tsx
// app/contatti/[id]/page.tsx
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

type Props = { params: Promise<{ id: string }> }

const contatti: Record<string, { nome: string; citta: string }> = {
  '1': { nome: 'Anna Bianchi', citta: 'Roma' },
  '2': { nome: 'Marco Conti', citta: 'Milano' },
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const contatto = contatti[id]
  if (!contatto) return { title: 'Contatto non trovato', robots: { index: false } }
  return {
    title: contatto.nome,
    description: `Scheda di ${contatto.nome}, ${contatto.citta}.`,
    alternates: { canonical: `/contatti/${id}` },
    openGraph: { title: contatto.nome, type: 'profile' },
  }
}

export default async function Contatto({ params }: Props) {
  const { id } = await params
  const contatto = contatti[id]
  if (!contatto) notFound()
  return <h1>{contatto.nome}</h1>
}
```

## Sitemap e robots.txt {#ricetta-sitemap-robots}
tipo: ricetta
cosa: Una sitemap generata dal codice con le pagine fisse e quelle dei contatti, più il robots.txt che la indica ai motori di ricerca.
cerca: sitemap robots.txt seo indicizzazione pagine dinamiche crawler sitemap.xml
livello: medio
vedi: next.sitemap-ts, next.robots-ts

### 1. Le pagine fisse
cosa: Un array di oggetti con `url` e, se vuoi, frequenza e priorità.

```ts
const pagine: MetadataRoute.Sitemap = [
  { url: base, lastModified: new Date(), priority: 1 },
]
```

### 2. Le pagine dinamiche
cosa: Parti dall’elenco dei contatti e crea un indirizzo per ciascuno: in un’app vera arriva dal database.

```ts
const contatti = idContatti.map((id) => ({ url: `${base}/contatti/${id}` }))
```

### 3. Il file robots.ts
cosa: Un secondo file nella stessa cartella indica ai crawler dove si trova la sitemap.

```ts
// app/robots.ts
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: 'https://rubrica.example.com/sitemap.xml' }
}
```

### Completo

```ts
// app/sitemap.ts
import type { MetadataRoute } from 'next'

const base = 'https://rubrica.example.com'
const idContatti = [1, 2, 3, 4]

export default function sitemap(): MetadataRoute.Sitemap {
  const pagine: MetadataRoute.Sitemap = [
    { url: base, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/contatti`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.8 },
  ]
  const contatti: MetadataRoute.Sitemap = idContatti.map((id) => ({
    url: `${base}/contatti/${id}`,
    changeFrequency: 'monthly',
    priority: 0.5,
  }))
  return [...pagine, ...contatti]
}
```

## Layout con font e logo ottimizzati {#ricetta-immagini-font}
tipo: ricetta
cosa: Un layout radice con un font di Google servito dal tuo sito e un logo caricato con precaricamento, senza scatti di layout.
cerca: font inter logo immagine layout next/font next/image preload prestazioni lcp
livello: medio
vedi: next.font-google, next.image-preload

### 1. Il font
cosa: `Inter` viene scaricato alla build; `display: 'swap'` mostra subito il testo con un font di riserva.

```tsx
const inter = Inter({ subsets: ['latin'], display: 'swap' })
```

### 2. Applicarlo a tutto il sito
cosa: `inter.className` sul tag `html` rende il font quello predefinito di ogni pagina.

```tsx
<html lang='it' className={inter.className}>
```

### 3. Il logo
cosa: `Image` con `width` e `height` riserva lo spazio; `preload` anticipa il caricamento perché il logo è la prima cosa visibile.

```tsx
<Image src='/logo.svg' alt='Rubrica' width={120} height={32} preload />
```

### Completo

```tsx
// app/layout.tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import Image from 'next/image'
import type { ReactNode } from 'react'

const inter = Inter({ subsets: ['latin'], display: 'swap' })

export const metadata: Metadata = { title: 'Rubrica' }

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang='it' className={inter.className}>
      <body>
        <header>
          <Image src='/logo.svg' alt='Rubrica' width={120} height={32} preload />
        </header>
        {children}
      </body>
    </html>
  )
}
```

## Webhook con verifica della firma {#ricetta-webhook}
tipo: ricetta
cosa: Un endpoint che riceve eventi da un servizio esterno e li accetta solo se la firma HMAC del corpo è corretta.
cerca: webhook firma hmac sha256 verifica sicurezza evento timingsafeequal endpoint pagamenti
livello: avanzato
vedi: next.route-corpo-grezzo, node.crypto-webhook

### 1. Leggere il corpo grezzo
cosa: La firma si calcola sui byte esatti inviati: leggi il testo con `request.text()` prima di analizzarlo come JSON.

```ts
const corpo = await richiesta.text()
```

### 2. Calcolare e confrontare la firma
cosa: Si ricalcola l’HMAC con il segreto condiviso e si confronta con `timingSafeEqual`, per non rivelare nulla con i tempi di risposta.

```ts
const attesa = createHmac('sha256', segreto).update(corpo).digest('hex')
```

### 3. Rispondere
cosa: Con firma errata si risponde 401 e non si fa niente; con firma giusta si elabora l’evento e si risponde 200 in fretta.

```ts
return Response.json({ ricevuto: true })
```

### Completo

```ts
// app/api/webhook/route.ts
import { createHmac, timingSafeEqual } from 'node:crypto'

const segreto = process.env.WEBHOOK_SEGRETO ?? 'segreto-di-prova'

function firmaValida(corpo: string, firma: string | null): boolean {
  if (!firma) return false
  const attesa = Buffer.from(createHmac('sha256', segreto).update(corpo).digest('hex'))
  const ricevuta = Buffer.from(firma)
  return attesa.length === ricevuta.length && timingSafeEqual(attesa, ricevuta)
}

export async function POST(richiesta: Request) {
  const corpo = await richiesta.text()
  if (!firmaValida(corpo, richiesta.headers.get('x-firma'))) {
    return Response.json({ errore: 'Firma non valida' }, { status: 401 })
  }
  const evento = JSON.parse(corpo) as { tipo: string }
  console.log('Evento ricevuto:', evento.tipo)
  return Response.json({ ricevuto: true })
}
```

## Scaricare la rubrica in CSV {#ricetta-csv}
tipo: ricetta
cosa: Un indirizzo che genera un file CSV con i contatti e lo fa scaricare dal browser, con le virgolette dei testi protette.
cerca: csv esporta scarica file download rubrica content-disposition excel route handler
livello: medio
vedi: next.route-download

### 1. Proteggere i testi
cosa: Ogni valore va tra virgolette e le virgolette interne si raddoppiano, altrimenti una virgola nel nome rompe le colonne.

```ts
const cella = (valore: string) => `"${valore.replaceAll('"', '""')}"`
```

### 2. Costruire il testo
cosa: Una riga di intestazioni, poi una riga per contatto: ogni riga si unisce con le virgole, le righe con il ritorno a capo.

```ts
const csv = righe.map((r) => r.map(cella).join(',')).join('\n')
```

### 3. Forzare il download
cosa: `Content-Disposition: attachment` fa salvare la risposta con il nome indicato.

```ts
'Content-Disposition': 'attachment; filename="rubrica.csv"'
```

### Completo

```ts
// app/api/rubrica/route.ts
const contatti = [
  { nome: 'Anna', cognome: 'Bianchi', email: 'anna@example.com' },
  { nome: 'Marco', cognome: 'Conti', email: 'marco@example.com' },
  { nome: 'Giulia', cognome: 'Amato', email: 'giulia@example.com' },
]

const cella = (valore: string) => `"${valore.replaceAll('"', '""')}"`

export async function GET() {
  const righe = [
    ['nome', 'cognome', 'email'],
    ...contatti.map((c) => [c.nome, c.cognome, c.email]),
  ]
  const csv = righe.map((r) => r.map(cella).join(',')).join('\n')
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="rubrica.csv"',
    },
  })
}
```

## Eliminare un contatto da un elenco {#ricetta-elimina}
tipo: ricetta
cosa: Un elenco in cui ogni riga ha il suo pulsante Elimina: un form per riga, con l’id passato all’azione tramite `bind`.
cerca: elimina cancella contatto lista pulsante form bind server action revalidatepath
livello: medio
vedi: next.azione-bind, next.azione-revalidate-path

### 1. L’azione con un argomento
cosa: L’azione riceve l’id del contatto da eliminare; aggiorna i dati e invalida la pagina.

```tsx
async function elimina(id: number) {
  'use server'
  contatti = contatti.filter((c) => c.id !== id)
  revalidatePath('/rubrica')
}
```

### 2. Un form per ogni riga
cosa: `bind(null, c.id)` fissa l’argomento: il form non ha campi nascosti.

```tsx
<form action={elimina.bind(null, c.id)}>
  <button type='submit'>Elimina</button>
</form>
```

### Completo

```tsx
// app/rubrica/page.tsx
import { revalidatePath } from 'next/cache'

let contatti = [
  { id: 1, nome: 'Anna Bianchi' },
  { id: 2, nome: 'Marco Conti' },
  { id: 3, nome: 'Giulia Amato' },
]

export default function Rubrica() {
  async function elimina(id: number) {
    'use server'
    contatti = contatti.filter((c) => c.id !== id)
    revalidatePath('/rubrica')
  }

  return (
    <ul>
      {contatti.map((c) => (
        <li key={c.id}>
          {c.nome}
          <form action={elimina.bind(null, c.id)}>
            <button type='submit'>Elimina</button>
          </form>
        </li>
      ))}
    </ul>
  )
}
```

## Sito in più lingue con [lang] {#ricetta-lingua}
tipo: ricetta
cosa: Un segmento `[lang]` serve la stessa pagina in italiano e inglese, con testi da un dizionario e le pagine generate alla build.
cerca: i18n lingue traduzione locale italiano inglese dizionario generatestaticparams internazionalizzazione
livello: medio
vedi: next.static-params, next.proxy-lingua

### 1. Il dizionario
cosa: Un oggetto con i testi di ogni lingua; `as const` rende i codici lingua dei tipi precisi.

```tsx
const dizionari = {
  it: { titolo: 'La mia rubrica' },
  en: { titolo: 'My address book' },
} as const
```

### 2. Le lingue da generare
cosa: `generateStaticParams` elenca i valori di `lang`: Next.js crea le pagine `/it` e `/en` alla build.

```tsx
export function generateStaticParams() {
  return Object.keys(dizionari).map((lang) => ({ lang }))
}
```

### 3. Lingua non supportata
cosa: Un valore sconosciuto, per esempio `/fr`, mostra la 404.

```tsx
if (!(lang in dizionari)) notFound()
```

### Completo

```tsx
// app/[lang]/page.tsx
import { notFound } from 'next/navigation'

const dizionari = {
  it: { titolo: 'La mia rubrica', aggiungi: 'Aggiungi contatto' },
  en: { titolo: 'My address book', aggiungi: 'Add contact' },
} as const

type Lingua = keyof typeof dizionari

export function generateStaticParams() {
  return Object.keys(dizionari).map((lang) => ({ lang }))
}

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!(lang in dizionari)) notFound()
  const testi = dizionari[lang as Lingua]
  return (
    <main>
      <h1>{testi.titolo}</h1>
      <button>{testi.aggiungi}</button>
    </main>
  )
}
```
