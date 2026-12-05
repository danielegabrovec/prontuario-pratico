---
argomento: rendering
titolo: Rendering e cache delle rotte
intro: Pagine statiche e dinamiche, streaming, generateStaticParams, rivalidazione e Cache Components.
---

## Leggere la tabella delle rotte di next build {#render-tabella}
cosa: Alla fine di `next build` ogni rotta ha un simbolo: `○` statica, `●` generata da `generateStaticParams`, `ƒ` dinamica, `◐` guscio statico con parti dinamiche.
cerca: build output simboli static ssg dynamic partial prerender rotte tabella
livello: base
prova: fermo

Il simbolo `◐` esiste solo con `cacheComponents` attivo. Una pagina che non usa funzioni di richiesta è `○`.

```text
Route (app)
┌ ○ /
├ ● /contatti/[id]
├ ƒ /dashboard
└ ◐ /prodotti
```

## Che cosa rende dinamica una pagina {#render-dinamico-cause}
cosa: Nel modello classico una pagina diventa dinamica quando usa `cookies()`, `headers()`, `searchParams`, `connection()` o un `fetch` con `cache: 'no-store'`.
cerca: dinamica statica cause cookies headers searchParams no-store Dynamic server usage ssr
livello: medio
prova: fermo

Con `cacheComponents` il modello cambia: queste letture restano valide, ma vanno dentro un `Suspense` e la parte statica viene comunque prerenderizzata.

```text
Pagina statica   -> nessuna funzione di richiesta, fetch con cache
Pagina dinamica  -> cookies() · headers() · await searchParams
                    connection() · fetch(url, { cache: 'no-store' })
                    export const dynamic = 'force-dynamic'
```

## Forzare il rendering a ogni richiesta {#force-dynamic}
sintassi: export const dynamic = 'force-dynamic'
cosa: Costringe la pagina a essere disegnata a ogni richiesta, anche se non usa funzioni dinamiche: tutti i `fetch` diventano senza cache.
cerca: force-dynamic dynamic route segment config ssr ogni richiesta no cache forzare
livello: base

Con `cacheComponents: true` non è ammessa: in quel modello le opzioni `dynamic`, `revalidate` e `fetchCache` non esistono più.

```tsx
// app/orologio/page.tsx
export const dynamic = 'force-dynamic'

export default function Orologio() {
  return <p>Ora del server: {new Date().toLocaleTimeString('it-IT')}</p>
}
```

## Generare le pagine dinamiche alla build {#static-params}
sintassi: export async function generateStaticParams()
cosa: Restituisce l’elenco dei valori del segmento dinamico: Next.js crea quelle pagine in HTML già alla build, e non a ogni richiesta.
cerca: generateStaticParams ssg prerender percorsi build pagine statiche dinamiche elenco
livello: medio

Gli id restituiti devono essere stringhe, perché i segmenti dell’indirizzo lo sono.

```tsx
// app/contatti/[id]/page.tsx
export async function generateStaticParams() {
  const contatti = [{ id: 1 }, { id: 2 }, { id: 3 }]
  return contatti.map((c) => ({ id: String(c.id) }))
}

export default async function Contatto({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <h1>Contatto {id}</h1>
}
```

## Rifiutare i percorsi non generati {#dynamic-params}
sintassi: export const dynamicParams = false
cosa: Con `false` un indirizzo non restituito da `generateStaticParams` risponde 404, invece di essere generato alla prima visita.
cerca: dynamicParams 404 percorsi sconosciuti fallback static params blocking
livello: avanzato

L’opzione non esiste con `cacheComponents`: lì i percorsi mancanti vengono gestiti al momento della richiesta.

```tsx
// app/contatti/[id]/page.tsx
export const dynamicParams = false

export function generateStaticParams() {
  return [{ id: '1' }, { id: '2' }]
}

export default async function Contatto({ params }: { params: Promise<{ id: string }> }) {
  return <h1>Contatto {(await params).id}</h1>
}
```

## Rigenerare la pagina ogni N secondi {#revalidate-segmento}
sintassi: export const revalidate = secondi
cosa: La pagina è statica ma viene rifatta in background al massimo ogni `revalidate` secondi (ISR): la prima visita dopo la scadenza vede ancora la vecchia.
cerca: revalidate isr incremental static regeneration secondi pagina segmento aggiornare
livello: base

Il valore deve essere una costante scritta nel file, non un calcolo. Non vale con `cacheComponents`: usa `use cache` con `cacheLife`.

```tsx
// app/classifica/page.tsx
export const revalidate = 3600

export default function Classifica() {
  return <p>Classifica aggiornata al massimo ogni ora.</p>
}
```

## Streaming di più parti in parallelo {#streaming-parallelo}
sintassi: più <Suspense> nella stessa pagina
cosa: Ogni `Suspense` è un punto di invio separato: le parti pronte arrivano al browser appena finiscono, senza aspettare le più lente.
cerca: streaming suspense parallelo html progressivo più boundary dashboard lento
concetto: web.caricamento
livello: medio

```tsx
// app/dashboard/page.tsx
import { Suspense } from 'react'

async function Parte({ nome, ms }: { nome: string; ms: number }) {
  await new Promise((fine) => setTimeout(fine, ms))
  return <p>{nome} pronto</p>
}
export default function Dashboard() {
  return (
    <>
      <Suspense fallback={<p>Chiamate…</p>}><Parte nome='Chiamate' ms={300} /></Suspense>
      <Suspense fallback={<p>Gruppi…</p>}><Parte nome='Gruppi' ms={1500} /></Suspense>
    </>
  )
}
```

## Attivare Cache Components {#cache-components-config}
sintassi: cacheComponents: true
cosa: Abilita il nuovo modello: i dati sono dinamici per impostazione predefinita e scegli tu cosa mettere in cache con `use cache`; la pagina diventa un guscio statico più parti in streaming.
cerca: cacheComponents ppr partial prerendering configurazione use cache nuovo modello abilitare
livello: medio
da: Next.js 16

`create-next-app` consigliato (16.5) lo attiva da solo. Rimuove `dynamic`, `revalidate`, `fetchCache` e `dynamicParams`.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
}

export default nextConfig
```

## Mettere in cache un’intera pagina {#pagina-use-cache}
sintassi: 'use cache' nel corpo della pagina
cosa: Con la direttiva dentro il componente la pagina intera diventa parte del guscio statico, con la durata scelta da `cacheLife`.
cerca: use cache pagina intera cacheLife statica componente guscio shell
livello: medio
vedi: next.use-cache

La pagina non può leggere `cookies()` o `searchParams` direttamente: passa i valori letti fuori, come argomenti.

```tsx
// app/chi-siamo/page.tsx
import { cacheLife } from 'next/cache'

export default async function ChiSiamo() {
  'use cache'
  cacheLife('days')
  return <h1>Chi siamo</h1>
}
```

## Valori casuali o orari a ogni richiesta {#connection-casuale}
sintassi: await connection()
cosa: Con Cache Components `Math.random()`, `Date.now()` e `crypto.randomUUID()` non si possono usare nel guscio statico: `connection()` li rimanda alla richiesta.
cerca: connection random date.now uuid prerender richiesta dinamico valore unico suspense
livello: avanzato

Il componente va dentro un `Suspense`.

```tsx
// app/ricevuta/page.tsx
import { connection } from 'next/server'
import { Suspense } from 'react'

async function Numero() {
  await connection()
  return <p>Ricevuta {crypto.randomUUID()}</p>
}
export default function Ricevuta() {
  return <Suspense fallback={<p>Genero…</p>}><Numero /></Suspense>
}
```

## Vietare il rendering dinamico {#dynamic-error}
sintassi: export const dynamic = 'error'
cosa: Fa fallire la build se la pagina usa una funzione dinamica: una garanzia che una pagina resti statica anche dopo future modifiche.
cerca: dynamic error pagina statica garanzia build fallisce controllo sempre statica
livello: avanzato

Vale solo senza `cacheComponents`.

```tsx
// app/privacy/page.tsx
export const dynamic = 'error'

export default function Privacy() {
  return <h1>Informativa sulla privacy</h1>
}
```

## Anteprima delle bozze con Draft Mode {#draft-mode}
sintassi: (await draftMode()).enable()
cosa: Attiva un cookie che fa saltare la cache per quel visitatore: un editor vede i contenuti non pubblicati mentre gli altri vedono la versione online.
cerca: draftMode bozza anteprima cms cookie editor contenuti non pubblicati preview
livello: avanzato

Proteggi l’endpoint con un segreto: chi attiva la modalità vede i contenuti riservati.

```ts
// app/api/bozza/route.ts
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

export async function GET() {
  const bozza = await draftMode()
  bozza.enable()
  redirect('/')
}
```

## useSearchParams in una pagina statica {#search-params-suspense}
sintassi: <Suspense><ComponenteConUseSearchParams /></Suspense>
cosa: Un Client Component che legge `useSearchParams` rende dinamica la pagina che lo contiene: avvolgilo in `Suspense` così il resto resta statico.
cerca: useSearchParams suspense build errore missing suspense boundary pagina statica
livello: medio

Senza il `Suspense` la build segnala «useSearchParams() should be wrapped in a suspense boundary».

```tsx
// app/contatti/Filtro.tsx
'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'

function Ricerca() {
  return <p>Cerchi: {useSearchParams().get('q') ?? 'niente'}</p>
}
export default function Filtro() {
  return <Suspense fallback={<p>…</p>}><Ricerca /></Suspense>
}
```
