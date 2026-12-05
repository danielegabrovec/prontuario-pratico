---
argomento: con-next-react
titolo: Con Next.js e React
intro: In Next.js la sessione vive nei cookie, così il server la legge: serve il pacchetto @supabase/ssr con un client per il browser e uno per il server.
---

## Installare @supabase/ssr {#ssr-installa}
sintassi: npm install @supabase/supabase-js @supabase/ssr
cosa: Aggiunge il pacchetto che tiene la sessione nei cookie invece che nel `localStorage`, così Server Component e Server Action sanno chi è l’utente.
cerca: ssr pacchetto cookie sessione next.js server side rendering installare createServerClient
livello: base
prova: fermo
vedi: supabase.ssr-browser, supabase.ssr-server

Il pacchetto sostituisce il vecchio `@supabase/auth-helpers-nextjs`, che non si usa più.

```bash
npm install @supabase/supabase-js @supabase/ssr
```

## Il client per il browser {#ssr-browser}
sintassi: createBrowserClient(url, chiavePublishable)
cosa: Per i Client Component: legge e scrive i cookie del browser da solo e restituisce sempre lo stesso client.
cerca: createBrowserClient client component use client browser cookie utils/supabase/client lib
livello: base
vedi: supabase.ssr-server, supabase.client-ambiente

Mettilo in un file, per esempio `lib/supabase/client.ts`, e importalo dai componenti con `'use client'`.

```ts
// lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr'

export function creaClientBrowser() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  )
}
```

## Il client per il server {#ssr-server}
sintassi: createServerClient(url, chiave, { cookies: { getAll, setAll } })
cosa: Per Server Component, Server Action e route handler: ha bisogno di dire come leggere e scrivere i cookie della richiesta.
cerca: createServerClient server component cookies next/headers getAll setAll utils/supabase/server
livello: medio
vedi: supabase.ssr-browser, supabase.ssr-proxy, next.cookies-lettura

In Next 16 `cookies()` è asincrona: serve `await`. Crea un client nuovo a ogni richiesta, mai uno globale. Nei Server Component la scrittura dei cookie fallisce: avvolgi `set` in un `try/catch` e lascia il rinnovo al proxy.

```ts
// lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function creaClientServer() {
  const archivio = await cookies()
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const chiave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  return createServerClient(url, chiave, { cookies: {
    getAll: () => archivio.getAll(),
    setAll: (lista) => { try { lista.forEach(({ name, value, options }) => archivio.set(name, value, options)) } catch {} },
  } })
}
```

## Rinnovare la sessione nel proxy {#ssr-proxy}
tipo: ricetta
cosa: Il token d’accesso scade in fretta: il proxy lo rinnova a ogni richiesta e riscrive i cookie, così le pagine ricevono sempre una sessione valida.
cerca: proxy middleware refresh sessione token scaduto updateSession cookie rinnovare matcher next
livello: medio
vedi: supabase.ssr-server, next.proxy-base

### 1. Creare il client sulla richiesta
cosa: Il client legge i cookie dalla richiesta; quando la libreria rinnova il token, `setAll` li scrive sia nella richiesta sia nella risposta.

```ts
const supabase = createServerClient(url, chiave, { cookies: {
  getAll: () => richiesta.cookies.getAll(),
  setAll: (lista) => { /* aggiorna richiesta e risposta */ },
} })
```

### 2. Chiedere l’utente senza codice in mezzo
cosa: `getUser()` verifica il token e, se serve, lo rinnova: non mettere altro codice tra la creazione del client e questa chiamata, e restituisci sempre la risposta che hai creato.

```ts
await supabase.auth.getUser()
return risposta
```

### Completo

```ts
// proxy.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(richiesta: NextRequest) {
  let risposta = NextResponse.next({ request: richiesta })
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const chiave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  const supabase = createServerClient(url, chiave, { cookies: {
    getAll: () => richiesta.cookies.getAll(),
    setAll: (lista) => {
      lista.forEach(({ name, value }) => richiesta.cookies.set(name, value))
      risposta = NextResponse.next({ request: richiesta })
      lista.forEach(({ name, value, options }) => risposta.cookies.set(name, value, options))
    },
  } })
  await supabase.auth.getUser()
  return risposta
}
```

## Proteggere una pagina sul server {#ssr-pagina-protetta}
sintassi: const { data: { user } } = await supabase.auth.getUser()   poi   redirect('/accesso')
cosa: Un Server Component controlla chi è l’utente prima di disegnare la pagina e, se non è collegato, lo rimanda alla pagina di accesso.
cerca: pagina protetta redirect server component auth getUser accesso privato area riservata next
livello: medio
vedi: supabase.ssr-server, supabase.get-user, supabase.pagina-protetta, next.redirect

Sul server usa `getUser()` (o `getClaims()`), mai `getSession()`: il cookie di sessione si può falsificare e `getSession()` non lo verifica. Il controllo va fatto in ogni pagina o funzione che legge dati privati, non solo nel proxy.

```ts prepara
// file: lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function creaClientServer() {
  const archivio = await cookies()
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const chiave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  return createServerClient(url, chiave, { cookies: {
    getAll: () => archivio.getAll(),
    setAll: (lista) => lista.forEach(({ name, value, options }) => archivio.set(name, value, options)),
  } })
}
```

```tsx
// app/contatti/page.tsx
import { redirect } from 'next/navigation'
import { creaClientServer } from '@/lib/supabase/server'

export default async function PaginaContatti() {
  const supabase = await creaClientServer()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/accesso')

  const { data: contatti } = await supabase.from('contatti').select('id, nome')
  return <ul>{contatti?.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
}
```

## Accedere con una Server Action {#ssr-azione-accesso}
sintassi: 'use server'   poi   await supabase.auth.signInWithPassword(…)   poi   redirect()
cosa: L’accesso si fa sul server: i cookie della sessione vengono scritti nella risposta e poi si passa alla pagina riservata.
cerca: server action login accesso form use server signInWithPassword redirect formData cookie
livello: medio
vedi: supabase.ssr-server, supabase.sign-in-password, next.azione-form

Il form chiama la funzione con `action={accedi}`. In caso di errore restituisci un messaggio invece di fare `redirect`.

```ts prepara
// file: lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function creaClientServer() {
  const archivio = await cookies()
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const chiave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  return createServerClient(url, chiave, { cookies: {
    getAll: () => archivio.getAll(),
    setAll: (lista) => lista.forEach(({ name, value, options }) => archivio.set(name, value, options)),
  } })
}
```

```ts
// app/accesso/azioni.ts
'use server'
import { redirect } from 'next/navigation'
import { creaClientServer } from '@/lib/supabase/server'

export async function accedi(dati: FormData) {
  const supabase = await creaClientServer()
  const { error } = await supabase.auth.signInWithPassword({
    email: String(dati.get('email')),
    password: String(dati.get('password')),
  })
  if (error) redirect('/accesso?errore=1')
  redirect('/contatti')
}
```
