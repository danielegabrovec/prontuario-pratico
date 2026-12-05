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

## Capire che cosa rende dinamica una pagina {#render-dinamico-cause}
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

## Inviare più parti della pagina in parallelo {#streaming-parallelo}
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

## Usare valori casuali o orari a ogni richiesta {#connection-casuale}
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

## Vedere le bozze con Draft Mode {#draft-mode}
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

## Usare useSearchParams in una pagina statica {#search-params-suspense}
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

## Generare i percorsi di segmenti annidati {#static-params-annidati}
sintassi: generateStaticParams({ params: { categoria } })
cosa: Il segmento figlio riceve i `params` del genitore e restituisce i propri valori: così generi tutte le combinazioni `categoria/id` senza elencarle a mano.
cerca: generateStaticParams annidato nested parent params più segmenti dinamici combinazioni
livello: medio
vedi: next.static-params

In questa funzione `params` si legge direttamente, senza `await`, e contiene solo i parametri dei segmenti superiori.

```tsx
// app/[categoria]/[id]/page.tsx
export async function generateStaticParams({ params }: { params: { categoria: string } }) {
  return [{ id: `${params.categoria}-1` }, { id: `${params.categoria}-2` }]
}

export default async function Voce({ params }: { params: Promise<{ categoria: string; id: string }> }) {
  const { categoria, id } = await params
  return <h1>{categoria}: {id}</h1>
}
```

## Errore: dati di richiesta fuori da Suspense {#errore-dati-richiesta}
sintassi: <Suspense> intorno a cookies(), headers(), params
cosa: Con Cache Components la build segnala «runtime data during prerendering» se `cookies()`, `headers()`, `params` o `searchParams` vengono letti fuori da un `Suspense`: avvolgi il componente.
cerca: runtime data prerendering cookies headers suspense errore build cacheComponents blocking route fix
livello: base
vedi: next.streaming-parallelo

L’alternativa, per una pagina che deve per forza aspettare il dato, è dichiarare `export const instant = false` nella pagina.

```tsx
// app/dashboard/page.tsx
import { cookies } from 'next/headers'
import { Suspense } from 'react'

async function Benvenuto() {
  const nome = (await cookies()).get('nome')?.value ?? 'ospite'
  return <p>Ciao, {nome}</p>
}

export default function Dashboard() {
  return <Suspense fallback={<p>Carico…</p>}><Benvenuto /></Suspense>
}
```

## Errore: dati non in cache durante il prerendering {#errore-dati-non-cache}
sintassi: 'use cache' oppure <Suspense>
cosa: Con Cache Components un `fetch`, una query o un `connection()` fuori da `use cache` e da `Suspense` fermano la build: metti il dato in cache, se è condivisibile, o in `Suspense`.
cerca: uncached data prerendering fetch database errore build cacheComponents use cache suspense dynamic
livello: medio
vedi: next.use-cache

Se il dato cambia a ogni richiesta (un orario, un valore per utente) la strada giusta è `Suspense`, non la cache.

```tsx
// app/gruppi/page.tsx
import { cacheLife } from 'next/cache'

async function leggiGruppi() {
  'use cache'
  cacheLife('hours')
  const risposta = await fetch('https://example.com/api/gruppi')
  return (await risposta.json()) as string[]
}

export default async function Gruppi() {
  return <p>{(await leggiGruppi()).join(', ')}</p>
}
```

## Verificare che la navigazione sia istantanea {#instant-navigation}
sintassi: export const instant = true
cosa: Nel segmento che la esporta, Next.js controlla in sviluppo che l’arrivo sulla pagina non aspetti dati: se qualcosa blocca, l’overlay indica che cosa avvolgere in `Suspense`.
cerca: instant navigation istantanea prefetch validazione cacheComponents blocking route navigazione lenta
livello: avanzato
da: Next.js 16.3

Funziona solo con `cacheComponents` e non in un Client Component. `instant = false` dichiara che quel segmento può bloccare.

```tsx
// app/prodotti/page.tsx
export const instant = true

export default function Prodotti() {
  return <h1>Prodotti</h1>
}
```

## Conservare lo stato fra le pagine con Activity {#activity-stato}
sintassi: cacheComponents: true (Activity automatica)
cosa: Con Cache Components le pagine lasciate non vengono smontate ma nascoste con `display: none`: stato dei componenti e contenuto dei campi tornano uguali al ritorno, per le ultime 3 rotte.
cerca: activity preservare stato navigazione back campi form display none bfcache
livello: avanzato
da: Next.js 16

Per azzerare un pezzo di stato quando si esce, fallo nella funzione di pulizia di un `useLayoutEffect`.

```tsx
// app/Opzioni.tsx
'use client'

import { useLayoutEffect, useState } from 'react'

export default function Opzioni() {
  const [aperto, setAperto] = useState(false)
  useLayoutEffect(() => () => setAperto(false), [])
  return (
    <div>
      <button onClick={() => setAperto(!aperto)}>Opzioni</button>
      {aperto && <p>Modifica profilo</p>}
    </div>
  )
}
```

## Limitare la durata di una richiesta {#max-duration}
sintassi: export const maxDuration = secondi
cosa: Indica il tempo massimo, in secondi, per il codice del server di quella rotta: la piattaforma lo usa come limite per pagine, route handler e Server Action.
cerca: maxDuration timeout secondi limite esecuzione serverless funzione lunga vercel
livello: medio

Messo su una pagina vale anche per le Server Action che usa. Per lavori più lunghi usa una coda o un job in background.

```ts
// app/api/report/route.ts
export const maxDuration = 30

export async function GET() {
  return Response.json({ stato: 'pronto' })
}
```
