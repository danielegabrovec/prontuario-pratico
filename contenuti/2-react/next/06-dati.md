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
concetto: rete.query-richiesta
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

## Leggere dati sempre aggiornati senza cache {#fetch-no-store}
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

## Chiamare un’API con un token {#fetch-intestazioni}
sintassi: fetch(url, { headers: { Authorization: … } })
cosa: Nel server il token sta in una variabile d’ambiente senza prefisso `NEXT_PUBLIC_`: non arriva mai al browser e puoi metterlo nelle intestazioni della richiesta.
cerca: fetch headers authorization bearer token api key segreto env intestazioni
concetto: rete.autenticazione
livello: base
vedi: next.process-env

```tsx
// app/contatti/page.tsx
export default async function Contatti() {
  const risposta = await fetch('https://example.com/api/contatti', {
    headers: { Authorization: `Bearer ${process.env.API_TOKEN}` },
  })
  const contatti: unknown[] = await risposta.json()
  return <p>{contatti.length} contatti</p>
}
```

## Limitare il tempo di una richiesta {#fetch-timeout}
sintassi: fetch(url, { signal: AbortSignal.timeout(ms) })
cosa: Annulla la richiesta dopo il tempo indicato e lancia un errore: la pagina può mostrare un contenuto alternativo invece di restare appesa.
cerca: timeout abortsignal annullare richiesta lenta fetch attesa massima try catch
concetto: rete.timeout
livello: medio

```tsx
// app/Meteo.tsx
export default async function Meteo() {
  try {
    const risposta = await fetch('https://example.com/api/meteo', { signal: AbortSignal.timeout(3000) })
    const { gradi } = (await risposta.json()) as { gradi: number }
    return <p>{gradi} °C</p>
  } catch {
    return <p>Meteo non disponibile</p>
  }
}
```

## Riusare la stessa fetch in più componenti {#fetch-dedup}
sintassi: stessa URL e stesse opzioni
cosa: In un rendering le richieste `fetch` GET identiche partono una volta sola: puoi chiamare la stessa funzione in più componenti senza passare i dati come proprietà.
cerca: dedup memoization request deduplicare fetch duplicate più componenti stessa richiesta
livello: medio
vedi: next.react-cache

Per un database o un `fetch` POST la deduplicazione non c’è: usa `cache` di React.

```tsx
// app/gruppi/page.tsx
async function leggiGruppi() {
  const risposta = await fetch('https://example.com/api/gruppi')
  return (await risposta.json()) as string[]
}
async function Titolo() {
  return <h1>{(await leggiGruppi()).length} gruppi</h1>
}
async function Elenco() {
  return <ul>{(await leggiGruppi()).map((n) => <li key={n}>{n}</li>)}</ul>
}
export default function Gruppi() {
  return <><Titolo /><Elenco /></>
}
```

## Avviare una lettura in anticipo {#dati-preload}
sintassi: void funzione() prima di un await
cosa: Chiamando la funzione senza attenderla la richiesta parte subito; la ritrovi pronta quando la attendi dopo altro lavoro, grazie a `cache` di React.
cerca: preload anticipare richiesta waterfall cascata parallelo void cache avvio anticipato
livello: avanzato
vedi: next.dati-parallelo

La funzione deve essere avvolta in `cache`, altrimenti la seconda chiamata ripete la lettura.

```tsx
// app/contatti/[id]/page.tsx
import { cache } from 'react'
import { cookies } from 'next/headers'

const leggiContatto = cache(async (id: string) => ({ id, nome: 'Anna Bianchi' }))

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  void leggiContatto(id)
  const tema = (await cookies()).get('tema')?.value ?? 'chiaro'
  const contatto = await leggiContatto(id)
  return <p className={tema}>{contatto.nome}</p>
}
```

## Gestire richieste che possono fallire {#dati-allsettled}
sintassi: await Promise.allSettled([…])
cosa: Con `allSettled` ogni richiesta ha il suo esito: se una fallisce, la pagina mostra comunque le altre invece di finire in `error.tsx`.
cerca: allsettled promise parziale fallimento parallelo richieste esito fulfilled rejected
livello: medio

```tsx
// app/riepilogo/page.tsx
const leggi = (url: string) => fetch(url).then((r) => r.json() as Promise<unknown[]>)

export default async function Riepilogo() {
  const [contatti, gruppi] = await Promise.allSettled([
    leggi('https://example.com/api/contatti'),
    leggi('https://example.com/api/gruppi'),
  ])
  return (
    <ul>
      <li>Contatti: {contatti.status === 'fulfilled' ? contatti.value.length : 'non disponibili'}</li>
      <li>Gruppi: {gruppi.status === 'fulfilled' ? gruppi.value.length : 'non disponibili'}</li>
    </ul>
  )
}
```

## Leggere un file del progetto nel server {#dati-file-locale}
sintassi: readFile(path.join(process.cwd(), …))
cosa: Un Server Component può leggere file con `node:fs`: parti da `process.cwd()`, che è la radice del progetto e non la cartella del file.
cerca: fs readFile json markdown file locale contenuti cwd path leggere file server
concetto: file.leggi-tutto
livello: base

In produzione su server senza tutto il progetto (standalone, serverless) il file va incluso con `outputFileTracingIncludes`.

```tsx
// app/novita/page.tsx
import { readFile } from 'node:fs/promises'
import path from 'node:path'

export default async function Novita() {
  const file = path.join(process.cwd(), 'contenuti', 'novita.json')
  const novita = JSON.parse(await readFile(file, 'utf8')) as { titolo: string }[]
  return <ul>{novita.map((n) => <li key={n.titolo}>{n.titolo}</li>)}</ul>
}
```

## Leggere le intestazioni nel server {#headers-server}
sintassi: const intestazioni = await headers()
cosa: Dà le intestazioni della richiesta in sola lettura; dalla 16 va attesa con `await` e rende dinamica la pagina.
cerca: headers next/headers user-agent accept-language host referer intestazioni richiesta pagina
concetto: rete.intestazioni
livello: base
vedi: next.cookies-lettura

I nomi sono in minuscolo. Con Cache Components il componente che le legge deve stare dentro `Suspense`.

```tsx
// app/Agente.tsx
import { headers } from 'next/headers'

export default async function Agente() {
  const intestazioni = await headers()
  return <p>Browser: {intestazioni.get('user-agent') ?? 'sconosciuto'}</p>
}
```

## Capire le chiavi della cache e gli argomenti {#use-cache-argomenti}
sintassi: funzione 'use cache' con argomenti serializzabili
cosa: Ogni combinazione di argomenti ha la sua voce nella cache: `leggiPagina('Amici', 1)` e `leggiPagina('Amici', 2)` sono calcolate e conservate separatamente.
cerca: use cache chiave argomenti key serializzabili parametri cache hit miss
livello: medio
vedi: next.use-cache

Gli argomenti devono essere serializzabili: stringhe, numeri, oggetti semplici; non funzioni né istanze di classe.

```ts
// app/lib/dati.ts
import { cacheLife } from 'next/cache'

export async function leggiPagina(gruppo: string, pagina: number) {
  'use cache'
  cacheLife('minutes')
  console.log('calcolo', gruppo, pagina)
  return { gruppo, pagina, nomi: ['Anna', 'Marco'] }
}
```

## Mettere in cache un intero file con use cache {#use-cache-file}
sintassi: 'use cache' in cima al file
cosa: La direttiva in prima riga applica la cache a tutte le funzioni esportate del file: comodo per un modulo di accesso ai dati.
cerca: use cache file modulo intero tutte le funzioni esportate direttiva prima riga
livello: medio
vedi: next.use-cache

Ogni funzione esportata deve essere `async`. Senza `cacheLife` vale il profilo `default`: 5 minuti lato client, 15 prima di rivalidare.

```ts
// app/lib/gruppi.ts
'use cache'

export async function leggiGruppi() {
  return ['Famiglia', 'Amici', 'Lavoro']
}

export async function contaGruppi() {
  return (await leggiGruppi()).length
}
```

## Leggere i cookie fuori dalla cache {#cache-runtime-api}
sintassi: await cookies() fuori, valore come argomento
cosa: Dentro `use cache` non si leggono `cookies()`, `headers()` e `searchParams`: leggili nel componente e passa il valore alla funzione, che lo usa come parte della chiave.
cerca: use cache cookies headers errore runtime api argomento dynamic data inside
livello: medio
vedi: next.use-cache-private

Se non puoi riorganizzare il codice esiste `'use cache: private'`.

```tsx
// app/Saluto.tsx
import { cookies } from 'next/headers'

async function costruisciSaluto(nome: string) {
  'use cache'
  return `Ciao, ${nome}`
}

export default async function Saluto() {
  const nome = (await cookies()).get('nome')?.value ?? 'ospite'
  return <p>{await costruisciSaluto(nome)}</p>
}
```

## Mettere in cache per un solo visitatore {#use-cache-private}
sintassi: 'use cache: private'
cosa: Permette di leggere `cookies()` e `headers()` dentro la funzione in cache; il risultato resta nella memoria del browser di quel visitatore, non in una cache condivisa.
cerca: use cache private cookies headers per utente cache browser stale personale
livello: avanzato
da: Next.js 16

Richiede `cacheComponents: true`. Serve a dati personali già letti in un punto solo e non a contenuti uguali per tutti.

```tsx
// app/lib/consigliati.ts
import { cacheLife } from 'next/cache'
import { cookies } from 'next/headers'

export async function leggiConsigliati() {
  'use cache: private'
  cacheLife({ stale: 60 })
  const tema = (await cookies()).get('tema')?.value ?? 'chiaro'
  return [`Consigliati (${tema})`]
}
```

## Condividere la cache con use cache remote {#use-cache-remote}
sintassi: 'use cache: remote'
cosa: Salva il risultato in un gestore di cache remoto, comune a tutte le istanze: utile contro API con limiti di richieste, dove la cache in memoria si perde a ogni istanza.
cerca: use cache remote cache handler serverless istanze condivisa redis rate limit
livello: avanzato
da: Next.js 16

Ha un costo di infrastruttura e non sopravvive a un nuovo deploy. Il gestore si configura con `cacheHandlers` in `next.config.ts`.

```ts
// app/lib/prezzi.ts
import { cacheLife } from 'next/cache'

export async function leggiPrezzo(codice: string) {
  'use cache: remote'
  cacheLife('hours')
  const risposta = await fetch(`https://example.com/api/prezzi/${codice}`)
  return (await risposta.json()) as { prezzo: number }
}
```

## Cache di una funzione con unstable_cache {#unstable-cache}
sintassi: unstable_cache(funzione, [chiave], { revalidate, tags })
cosa: L’API precedente a `use cache`: memorizza il risultato di una funzione `async` per un tempo e con dei tag. Resta valida senza Cache Components.
cerca: unstable_cache cache funzione database orm tags revalidate vecchia api chiave
livello: avanzato
vedi: next.use-cache

Non funziona dentro `use cache` e non legge `cookies()`. Per i nuovi progetti scegli `use cache`.

```ts
// app/lib/contatti.ts
import { unstable_cache } from 'next/cache'

export const leggiContatti = unstable_cache(
  async () => ['Anna Bianchi', 'Marco Conti'],
  ['contatti'],
  { revalidate: 3600, tags: ['contatti'] },
)
```
