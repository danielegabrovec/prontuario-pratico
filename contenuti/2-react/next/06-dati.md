---
argomento: dati
titolo: Leggere e mettere in cache i dati
intro: fetch e database nei Server Component, params asincroni, cache, tag e rivalidazione.
---

## Leggere dati con fetch in un Server Component {#fetch-server}
sintassi: const risposta = await fetch(url)
cosa: Un Server Component `async` può attendere `fetch` direttamente nel corpo: niente `useEffect`, niente stato di caricamento a mano.
cerca: fetch async await api dati server component caricare json
concetto: web.richiesta-dati
livello: base
vedi: next.use-cache, next.suspense-parte

Con `cacheComponents` attivo metti la lettura in un componente avvolto da `Suspense`, altrimenti la build segnala un percorso bloccante.

```tsx
// app/contatti/page.tsx
type Contatto = { id: number; nome: string }

export default async function Contatti() {
  const risposta = await fetch('https://example.com/api/contatti')
  const contatti: Contatto[] = await risposta.json()
  return <ul>{contatti.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
}
```

## Interrogare il database dal componente {#db-diretto}
sintassi: db.prepare(sql).all()
cosa: Un Server Component gira solo sul server, quindi può aprire il database e lanciare una query senza passare da un’API.
cerca: database sql query diretto sqlite prisma drizzle pg orm accesso
concetto: dbcodice.interroga
livello: base

Qui si usa il modulo `node:sqlite` di Node; con `pg`, Prisma o Drizzle il metodo è identico. Non esportare mai la connessione a un Client Component.

```tsx
// app/contatti/page.tsx
import { DatabaseSync } from 'node:sqlite'

type Riga = { id: number; nome: string }

export default function Contatti() {
  const db = new DatabaseSync('rubrica.db')
  const righe = db.prepare('SELECT id, nome FROM contatti ORDER BY nome').all() as Riga[]
  return <ul>{righe.map((r) => <li key={r.id}>{r.nome}</li>)}</ul>
}
```

## Fare più richieste in parallelo {#dati-parallelo}
sintassi: await Promise.all([a(), b()])
cosa: Due `await` di seguito si aspettano a vicenda (richieste a cascata): con `Promise.all` partono insieme e il tempo totale è il più lungo.
cerca: promise.all parallelo waterfall cascata prestazioni richieste insieme
concetto: asincrono.attendi-tutte
livello: base

```tsx
// app/dashboard/page.tsx
async function contatti() { return ['Anna', 'Marco'] }
async function gruppi() { return ['Famiglia', 'Lavoro'] }

export default async function Dashboard() {
  const [elencoContatti, elencoGruppi] = await Promise.all([contatti(), gruppi()])
  return <p>{elencoContatti.length} contatti in {elencoGruppi.length} gruppi</p>
}
```

## Leggere i parametri della rotta nella pagina {#params-async}
sintassi: const { id } = await params
cosa: Dalla 16 `params` è sempre una Promise: va attesa; l’accesso diretto come `params.id`, ancora tollerato nella 15, è stato rimosso.
cerca: params promise await awaited breaking change async segmento dinamico 15 16
concetto: web.rotta-parametro
livello: base

Il tipo giusto è `Promise<{ id: string }>`. Per migrare codice vecchio esiste il codemod `next-async-request-api`.

```tsx
// app/contatti/[id]/page.tsx
type Props = { params: Promise<{ id: string }> }

export default async function Contatto({ params }: Props) {
  const { id } = await params
  return <h1>Contatto {id}</h1>
}
```

## Leggere i parametri di ricerca nella pagina {#searchparams-async}
sintassi: const { q } = await searchParams
cosa: Nella pagina la query string arriva come Promise in `searchParams`: ogni valore è una stringa, un array di stringhe o `undefined`.
cerca: searchparams query string filtro ricerca promise pagina q
concetto: rete.parametri-query
livello: base

Leggere `searchParams` rende la pagina dinamica: viene calcolata a ogni richiesta.

```tsx
// app/contatti/page.tsx
type Props = { searchParams: Promise<{ q?: string }> }

export default async function Contatti({ searchParams }: Props) {
  const { q = '' } = await searchParams
  return <p>Ricerca: {q || 'tutti i contatti'}</p>
}
```

## Dati sempre aggiornati senza cache {#fetch-no-store}
sintassi: fetch(url, { cache: 'no-store' })
cosa: Chiede il dato fresco a ogni richiesta; dalla 15 è anche il comportamento predefinito, ma scriverlo rende chiara l’intenzione.
cerca: no-store cache fetch dinamico sempre fresco disabilitare
livello: base

Fino alla 14 `fetch` era in cache per impostazione predefinita: leggi con attenzione i vecchi tutorial.

```tsx
// app/prezzi/page.tsx
export default async function Prezzi() {
  const risposta = await fetch('https://example.com/api/prezzi', { cache: 'no-store' })
  const prezzi: number[] = await risposta.json()
  return <p>Ultimo prezzo: {prezzi.at(-1)}</p>
}
```

## Mettere in cache una richiesta fetch {#fetch-force-cache}
sintassi: fetch(url, { cache: 'force-cache' })
cosa: Salva la risposta nella cache dei dati di Next.js e la riusa finché non la rivalidi: ideale per contenuti che cambiano di rado.
cerca: force-cache cache dati statico memorizzare fetch classico
livello: medio

Vale nel modello classico. Con `cacheComponents: true` sostituiscilo con `use cache`.

```tsx
// app/paesi/page.tsx
export default async function Paesi() {
  const risposta = await fetch('https://example.com/api/paesi', { cache: 'force-cache' })
  const paesi: string[] = await risposta.json()
  return <p>{paesi.length} paesi</p>
}
```

## Rivalidare la cache ogni N secondi {#fetch-revalidate}
sintassi: fetch(url, { next: { revalidate: secondi } })
cosa: Serve la risposta in cache fino a `revalidate` secondi; alla richiesta successiva la ricarica in background (stale-while-revalidate).
cerca: revalidate secondi tempo isr aggiornare periodico cache next
livello: base

```tsx
// app/meteo/page.tsx
export default async function Meteo() {
  const risposta = await fetch('https://example.com/api/meteo', {
    next: { revalidate: 600 },
  })
  const { gradi } = (await risposta.json()) as { gradi: number }
  return <p>Temperatura: {gradi} °C</p>
}
```

## Dare un tag ai dati in cache {#fetch-tags}
sintassi: fetch(url, { next: { tags: ['nome'] } })
cosa: Il tag etichetta la risposta: poi `revalidateTag` la invalida da una Server Action o da un route handler, senza conoscere le pagine che la usano.
cerca: tags next.tags revalidateTag invalidare etichetta cache on-demand
livello: medio
vedi: next.azione-revalidate-tag

```tsx
// app/contatti/page.tsx
export default async function Contatti() {
  const risposta = await fetch('https://example.com/api/contatti', {
    next: { tags: ['contatti'] },
  })
  const contatti: { id: number }[] = await risposta.json()
  return <p>{contatti.length} contatti</p>
}
```

## Mettere in cache con use cache {#use-cache}
sintassi: 'use cache'
cosa: La direttiva salva il risultato di una funzione o di un componente `async`; gli argomenti fanno parte della chiave della cache.
cerca: use cache direttiva cache components cacheLife funzione componente memorizza
concetto: web.cache-dati
livello: medio
vedi: next.cache-tag, next.cache-components-config

Richiede `cacheComponents: true` in `next.config.ts`. Senza, la build fallisce.

```tsx
// app/contatti/page.tsx
import { cacheLife } from 'next/cache'

async function leggiContatti() {
  'use cache'
  cacheLife('hours')
  const risposta = await fetch('https://example.com/api/contatti')
  return (await risposta.json()) as { id: number; nome: string }[]
}

export default async function Contatti() {
  return <p>{(await leggiContatti()).length} contatti</p>
}
```

## Scegliere la durata della cache {#cache-life}
sintassi: cacheLife('hours') · cacheLife({ stale, revalidate, expire })
cosa: Dentro una funzione con `use cache` fissa la vita dei dati: un profilo (`seconds`, `minutes`, `hours`, `days`, `weeks`, `max`) o tre tempi in secondi.
cerca: cacheLife profili stale revalidate expire durata ttl cache components
livello: medio

`expire` deve essere maggiore di `revalidate`, altrimenti Next.js segnala un errore.

```ts
// app/lib/dati.ts
import { cacheLife } from 'next/cache'

export async function leggiNomi(): Promise<string[]> {
  'use cache'
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 })
  return ['Anna', 'Marco', 'Giulia']
}
```

## Dare un tag a una cache con cacheTag {#cache-tag}
sintassi: cacheTag('nome')
cosa: Dentro una funzione con `use cache` etichetta il risultato: `revalidateTag` o `updateTag` lo invalidano quando i dati cambiano.
cerca: cacheTag tag invalidare use cache etichetta revalidate update
livello: medio
vedi: next.azione-update-tag

```ts
// app/lib/dati.ts
import { cacheLife, cacheTag } from 'next/cache'

export async function leggiGruppi(): Promise<string[]> {
  'use cache'
  cacheLife('days')
  cacheTag('gruppi')
  return ['Famiglia', 'Amici', 'Lavoro']
}
```

## Leggere i cookie nel server {#cookies-lettura}
sintassi: const archivio = await cookies()
cosa: `cookies()` dà accesso ai cookie della richiesta; dalla 16 va attesa con `await` e rende la pagina dinamica.
cerca: cookies next/headers cookie lettura async sessione tema dinamico
concetto: rete.cookie
livello: base

`headers()` funziona allo stesso modo. Con Cache Components il componente che li legge deve stare dentro `Suspense`.

```tsx
// app/Saluto.tsx
import { cookies } from 'next/headers'

export default async function Saluto() {
  const archivio = await cookies()
  const nome = archivio.get('nome')?.value ?? 'ospite'
  return <p>Ciao, {nome}</p>
}
```

## Non ripetere la stessa lettura con cache di React {#react-cache}
sintassi: cache(funzione)
cosa: `cache` di React memorizza il risultato per la durata di una singola richiesta: layout e pagina possono chiamare la stessa funzione e il database viene letto una volta.
cerca: react cache deduplicare memoizzazione richiesta dati condivisi
livello: medio

Non è una cache tra richieste diverse: per quella servono `use cache` o `fetch`.

```ts
// app/lib/contatti.ts
import { cache } from 'react'

export const leggiContatto = cache(async (id: number) => {
  console.log('lettura del contatto', id)
  return { id, nome: 'Anna Bianchi' }
})
```

## Controllare la risposta di fetch {#fetch-errori}
sintassi: if (!risposta.ok) throw new Error(…)
cosa: `fetch` non lancia un errore per i codici 404 o 500: controlla `ok` e lancia tu l’errore, così `error.tsx` può mostrarlo.
cerca: fetch errore status ok 404 500 gestione errori risposta
concetto: rete.stato
livello: base
vedi: next.error-tsx

```tsx
// app/contatti/page.tsx
export default async function Contatti() {
  const risposta = await fetch('https://example.com/api/contatti')
  if (!risposta.ok) throw new Error(`Errore ${risposta.status} dal servizio contatti`)
  const contatti: unknown[] = await risposta.json()
  return <p>{contatti.length} contatti</p>
}
```
