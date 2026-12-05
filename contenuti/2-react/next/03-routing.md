---
argomento: routing
titolo: Rotte e cartelle
intro: Come le cartelle di app diventano indirizzi: pagine, segmenti dinamici, layout e gruppi.
---

## Creare una pagina {#pagina}
sintassi: app/percorso/page.tsx
cosa: Una cartella dentro `app` con un file `page.tsx` diventa un indirizzo: `app/chi-siamo/page.tsx` risponde a `/chi-siamo`.
cerca: route rotta nuova pagina url cartella page.tsx
concetto: web.routing
livello: base

Senza `page.tsx` la cartella non è raggiungibile, anche se contiene altri file.

```tsx
// app/chi-siamo/page.tsx
export default function ChiSiamo() {
  return <h1>Chi siamo</h1>
}
```

## Creare rotte annidate {#rotte-annidate}
sintassi: app/a/b/page.tsx
cosa: Ogni livello di cartella è un segmento dell’indirizzo: `app/rubrica/preferiti/page.tsx` risponde a `/rubrica/preferiti`.
cerca: nested annidate sottopagina segmenti percorso profondo
concetto: web.routing
livello: base

```tsx
// app/rubrica/preferiti/page.tsx
export default function Preferiti() {
  return <h1>Contatti preferiti</h1>
}
```

## Creare una rotta con parametro [id] {#segmento-dinamico}
sintassi: app/contatti/[id]/page.tsx
cosa: Una cartella tra parentesi quadre cattura una parte dell’indirizzo: `/contatti/7` passa `id: '7'` a `params`.
cerca: dynamic route parametro id slug params dinamica
concetto: web.rotta-parametro
livello: base
vedi: next.params-async

Dalla 16 `params` è una Promise: va attesa con `await`, anche in un componente asincrono semplice.

```tsx
// app/contatti/[id]/page.tsx
export default async function Contatto({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <h1>Contatto numero {id}</h1>
}
```

## Catturare tutti i segmenti con [...percorso] {#catch-all}
sintassi: app/documenti/[...percorso]/page.tsx
cosa: Cattura tutti i segmenti rimasti in un array: `/documenti/a/b/c` dà `percorso: ['a', 'b', 'c']`.
cerca: catch-all spread array segmenti wildcard percorso variabile
livello: base

Non corrisponde a `/documenti` da solo: per quello serve la versione opzionale.

```tsx
// app/documenti/[...percorso]/page.tsx
type Props = { params: Promise<{ percorso: string[] }> }

export default async function Documento({ params }: Props) {
  const { percorso } = await params
  return <p>{percorso.join(' > ')}</p>
}
```

## Catturare anche zero segmenti con [[...]] {#catch-all-opzionale}
sintassi: app/documenti/[[...percorso]]/page.tsx
cosa: Con le doppie parentesi il catch-all accetta anche zero segmenti: `/documenti` funziona e `percorso` è `undefined`.
cerca: optional catch-all doppie parentesi radice opzionale
livello: medio

```tsx
// app/documenti/[[...percorso]]/page.tsx
type Props = { params: Promise<{ percorso?: string[] }> }

export default async function Documenti({ params }: Props) {
  const { percorso = [] } = await params
  return <p>Livelli: {percorso.length}</p>
}
```

## Condividere un layout tra più pagine {#layout-annidato}
sintassi: app/rubrica/layout.tsx
cosa: Un `layout.tsx` avvolge tutte le pagine della sua cartella e di quelle sotto; non si ridisegna quando navighi fra le pagine figlie.
cerca: layout annidato nested children shell sidebar condiviso
livello: base

```tsx
// app/rubrica/layout.tsx
import type { ReactNode } from 'react'

export default function LayoutRubrica({ children }: { children: ReactNode }) {
  return (
    <section>
      <h2>La mia rubrica</h2>
      {children}
    </section>
  )
}
```

## Raggruppare le pagine con (nome) {#gruppi-rotte}
sintassi: app/(nome-gruppo)/pagina/page.tsx
cosa: Una cartella tra parentesi tonde organizza i file senza comparire nell’indirizzo, e permette layout diversi per gruppi di pagine.
cerca: route groups parentesi tonde organizzare layout separati marketing
livello: medio
prova: fermo

Con due gruppi hai due layout radice distinti: ognuno deve però contenere `html` e `body`.

```text
app/
├─ (sito)/
│  ├─ layout.tsx
│  └─ contatti/page.tsx      -> /contatti
└─ (admin)/
   ├─ layout.tsx
   └─ utenti/page.tsx        -> /utenti
```

## Escludere una cartella dalle rotte con _ {#cartelle-private}
sintassi: app/_componenti/
cosa: Una cartella che inizia con il trattino basso è esclusa dal routing: ci metti componenti e funzioni accanto alle pagine che le usano.
cerca: private folder underscore colocation componenti vicini escluse
livello: medio
prova: fermo

Anche un file senza `page.tsx` o `route.ts` non è mai pubblico: la cartella privata serve a chiarirlo.

```text
app/rubrica/
├─ _componenti/
│  └─ SchedaContatto.tsx
└─ page.tsx
```

## Mostrare più pagine insieme con gli slot {#rotte-parallele}
sintassi: app/@nome/page.tsx
cosa: Una cartella `@statistiche` è uno slot: il layout lo riceve come proprietà con lo stesso nome e lo mostra accanto a `children`.
cerca: parallel routes slot @ dashboard più viste stessa pagina
livello: avanzato

Dalla 16 ogni slot richiede un `default.tsx` (può restituire `null`), altrimenti la build fallisce.

```tsx
// app/dashboard/layout.tsx
import type { ReactNode } from 'react'

type Props = { children: ReactNode; statistiche: ReactNode }

export default function Layout({ children, statistiche }: Props) {
  return (
    <div>
      <main>{children}</main>
      <aside>{statistiche}</aside>
    </div>
  )
}
```

## Intercettare una rotta con (.) {#rotte-intercettate}
sintassi: app/@modale/(.)foto/[id]/page.tsx
cosa: Le cartelle `(.)`, `(..)` e `(...)` intercettano un indirizzo durante la navigazione interna, per esempio per mostrarlo in una finestra modale.
cerca: intercepting routes modale overlay (.) (..) navigazione soft
livello: avanzato
prova: fermo

All’aggiornamento della pagina o con un collegamento diretto si vede invece la pagina vera `/foto/[id]`.

```text
app/
├─ @modale/
│  ├─ default.tsx
│  └─ (.)foto/[id]/page.tsx   -> modale sopra la lista
├─ foto/[id]/page.tsx         -> pagina intera
└─ layout.tsx
```

## Generare i tipi di PageProps {#typegen}
sintassi: next typegen
cosa: Crea i tipi globali `PageProps`, `LayoutProps` e `RouteContext`, che descrivono `params` e `searchParams` di ogni rotta del progetto.
cerca: typegen tipi pageprops layoutprops routecontext params generati
livello: medio
prova: fermo
da: Next.js 15.5

Dopo il comando scrivi `PageProps<'/blog/[slug]'>` senza dichiarare il tipo a mano. Anche `next dev` e `next build` rigenerano i tipi.

```bash
npx next typegen
```

## Reindirizzare un indirizzo da next.config {#redirect-config}
sintassi: async redirects() { return [{ source, destination, permanent }] }
cosa: Reindirizza un vecchio indirizzo a uno nuovo prima che la pagina sia renderizzata; `permanent: true` risponde con 308.
cerca: redirects next.config vecchio url 301 308 spostare indirizzo
concetto: web.reindirizza
livello: medio

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: '/vecchia-rubrica', destination: '/rubrica', permanent: true }]
  },
}

export default nextConfig
```

## Riscrivere un indirizzo da next.config {#rewrite-config}
sintassi: async rewrites() { return [{ source, destination }] }
cosa: Mostra il contenuto di un altro indirizzo senza cambiare l’URL nel browser: utile per alias e per inoltrare a un servizio esterno.
cerca: rewrites proxy alias url nascosto api esterna destination
livello: medio

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: '/amici/:id', destination: '/contatti/:id' }]
  },
}

export default nextConfig
```

## Usare più parametri dinamici in un indirizzo {#segmenti-multipli}
sintassi: app/negozio/[categoria]/[id]/page.tsx
cosa: Ogni cartella tra parentesi quadre cattura il suo pezzo: `/negozio/libri/42` passa `categoria: 'libri'` e `id: '42'`.
cerca: dynamic segments multipli annidati due parametri slug id categoria
livello: base
vedi: next.segmento-dinamico

Tutti i parametri arrivano nello stesso oggetto `params`, che va atteso con `await`.

```tsx
// app/negozio/[categoria]/[id]/page.tsx
type Props = { params: Promise<{ categoria: string; id: string }> }

export default async function Prodotto({ params }: Props) {
  const { categoria, id } = await params
  return <h1>{categoria}, numero {id}</h1>
}
```

## Layout che si ricrea a ogni navigazione {#template-tsx}
sintassi: app/rubrica/template.tsx
cosa: Un `template.tsx` avvolge le pagine come un layout, ma riparte da zero a ogni navigazione: stato dei Client Component ed effetti si azzerano.
cerca: template remount reset stato effetto animazione ingresso navigazione key
livello: medio
vedi: next.layout-annidato

Serve per animazioni di ingresso o per registrare una visita a ogni pagina. Il layout normale resta invece montato.

```tsx
// app/rubrica/template.tsx
import type { ReactNode } from 'react'

export default function Template({ children }: { children: ReactNode }) {
  return <div className='entrata'>{children}</div>
}
```

## Tipizzare un layout con LayoutProps {#layoutprops}
sintassi: LayoutProps<'/dashboard'>
cosa: Tipo globale generato da `next typegen`: dà a `children`, `params` e agli slot `@nome` il tipo giusto, senza dichiararlo a mano.
cerca: layoutprops tipi layout slot params children typegen generato
livello: medio
prova: doc
vedi: next.typegen, next.pageprops

Il tipo esiste dopo `next dev`, `next build` o `next typegen`. Le cartelle dei gruppi `(nome)` non compaiono nel valore tra le parentesi angolari.

```tsx
// app/dashboard/layout.tsx
export default function Layout(props: LayoutProps<'/dashboard'>) {
  return (
    <section>
      {props.children}
      <aside>{props.statistiche}</aside>
    </section>
  )
}
```

## Tipizzare una pagina con PageProps {#pageprops}
sintassi: PageProps<'/blog/[slug]'>
cosa: Tipo globale generato da `next typegen`: `params` e `searchParams` della rotta sono già tipizzati e vanno attesi con `await`.
cerca: pageprops tipi params searchparams typegen props pagina promise generato
livello: base
prova: doc
vedi: next.typegen, next.layoutprops

Senza generazione i tipi mancano e l’editor segnala `Cannot find name 'PageProps'`. Lancia `npx next typegen` una volta.

```tsx
// app/blog/[slug]/page.tsx
export default async function Articolo(props: PageProps<'/blog/[slug]'>) {
  const { slug } = await props.params
  const { lingua } = await props.searchParams
  return <h1>{slug} ({typeof lingua === 'string' ? lingua : 'it'})</h1>
}
```

## Aggiungere default.tsx a ogni slot {#default-slot}
sintassi: app/dashboard/@statistiche/default.tsx
cosa: Il `default.tsx` è ciò che lo slot mostra quando l’indirizzo non corrisponde a nessuna sua pagina, per esempio dopo un ricaricamento.
cerca: default.tsx slot parallel routes fallback null build error missing default
livello: medio
vedi: next.rotte-parallele

Dalla 16 la build fallisce se uno slot non ha il file. Può restituire `null`, oppure chiamare `notFound()` per una 404.

```tsx
// app/dashboard/@statistiche/default.tsx
export default function Default() {
  return null
}
```

## Scegliere lo slot in base al ruolo {#slot-condizionale}
sintassi: {condizione ? slotA : slotB}
cosa: Il layout riceve gli slot come proprietà e ne mostra uno solo: la stessa rotta presenta due pannelli diversi a seconda del ruolo letto dal cookie.
cerca: slot condizionale ruolo admin utente parallel routes dashboard cookie
livello: medio
vedi: next.rotte-parallele, next.cookies-lettura

Ogni slot ha le sue pagine, il suo `loading.tsx` e il suo `error.tsx`: un guasto in uno non rompe l’altro.

```tsx
// app/dashboard/layout.tsx
import { cookies } from 'next/headers'
import type { ReactNode } from 'react'

type Props = { children: ReactNode; admin: ReactNode; utente: ReactNode }

export default async function Layout({ children, admin, utente }: Props) {
  const ruolo = (await cookies()).get('ruolo')?.value
  return (
    <>
      {children}
      {ruolo === 'admin' ? admin : utente}
    </>
  )
}
```

## Chiudere una modale con router.back {#modale-intercettata}
sintassi: router.back() in un Client Component
cosa: Il componente della modale intercettata si disegna sopra la lista e si chiude tornando indietro: l’indirizzo torna quello di prima.
cerca: modal modale intercettata intercepting overlay chiudi back dialog galleria foto
livello: avanzato
vedi: next.rotte-intercettate

La stessa pagina aperta con un collegamento diretto mostra invece la versione intera, fuori dallo slot.

```tsx
// app/@modale/(.)foto/[id]/Modale.tsx
'use client'

import { useRouter } from 'next/navigation'
import type { ReactNode } from 'react'

export default function Modale({ children }: { children: ReactNode }) {
  const router = useRouter()
  return (
    <div role='dialog' aria-modal='true'>
      <button onClick={() => router.back()}>Chiudi</button>
      {children}
    </div>
  )
}
```
