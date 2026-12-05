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

## Rotte annidate {#rotte-annidate}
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

## Segmento dinamico {#segmento-dinamico}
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

## Catch-all con [...percorso] {#catch-all}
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

## Catch-all opzionale {#catch-all-opzionale}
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

## Layout condiviso {#layout-annidato}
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

## Gruppi di rotte {#gruppi-rotte}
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

## Cartelle private {#cartelle-private}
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

## Rotte parallele con gli slot {#rotte-parallele}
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

## Rotte intercettate {#rotte-intercettate}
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

## Redirect nel file di configurazione {#redirect-config}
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

## Rewrite nel file di configurazione {#rewrite-config}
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
