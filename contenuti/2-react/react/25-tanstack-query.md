---
argomento: tanstack-query
titolo: TanStack Query
intro: Cache dei dati del server: stati, ricaricamenti, paginazione, mutazioni, aggiornamenti ottimistici e uso della cache dal codice.
---

## Impostare le opzioni predefinite {#rq-opzioni-default}
sintassi: new QueryClient({ defaultOptions: { queries: { … } } })
cosa: Le opzioni che metti in `defaultOptions` valgono per tutte le query dell’app, salvo quelle che le ridefiniscono: un solo punto per `staleTime`, `retry` e simili.
cerca: QueryClient defaultOptions staleTime retry configurazione globale predefinite TanStack Query
livello: medio
prova: esegui
vedi: react.dati-query-stale

```js
import { QueryClient } from '@tanstack/react-query'

const client = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
})
console.log(client.getDefaultOptions().queries)
```

```uscita
{ staleTime: 60000, retry: 1 }
```

## Distinguere isPending, isFetching e isLoading {#rq-stati}
sintassi: const { isPending, isFetching, isLoading, isError } = useQuery(…)
cosa: `isPending` è vero finché non c’è nessun dato; `isFetching` è vero a ogni richiesta, anche in background; `isLoading` vale `isPending && isFetching`: il primo caricamento.
cerca: isPending isFetching isLoading status fetchStatus stati query caricamento differenza v5
livello: base

Mostra lo scheletro con `isPending`, un piccolo indicatore con `isFetching`.

```jsx
import { useQuery } from '@tanstack/react-query'

export default function Gruppi() {
  const { data, isPending, isFetching, isError } = useQuery({
    queryKey: ['gruppi'],
    queryFn: () => fetch('/api/gruppi').then((r) => r.json()),
  })
  if (isPending) return <p>Carico…</p>
  if (isError) return <p role="alert">Errore</p>
  return <ul aria-busy={isFetching}>{data.map((g) => <li key={g}>{g}</li>)}</ul>
}
```

## Controllare i tentativi con retry {#rq-retry}
sintassi: { retry: 3, retryDelay: (tentativo) => … }
cosa: Se `queryFn` lancia un errore, la libreria riprova da sola, di norma 3 volte nel browser. Con `retry` e `retryDelay` scegli quante volte e con quale pausa.
cerca: retry retryDelay tentativi errore rete ripetere richiesta backoff query fallita
livello: medio
prova: esegui

```js
import { QueryClient } from '@tanstack/react-query'

const client = new QueryClient()
let tentativi = 0
const dati = await client.fetchQuery({
  queryKey: ['instabile'],
  queryFn: async () => {
    tentativi += 1
    if (tentativi < 3) throw new Error('rete')
    return 'ok'
  },
  retry: 3,
  retryDelay: 10,
})
console.log(dati, tentativi)
```

```uscita
ok 3
```

## Trasformare i dati con select {#rq-select}
sintassi: useQuery({ …, select: (dati) => risultato })
cosa: `select` modifica i dati prima di darli al componente, senza cambiare la cache: il componente si ridisegna solo se il risultato trasformato cambia.
cerca: select trasformare dati derivati filtro mappa useQuery cache sottoinsieme proiezione
livello: medio

```jsx
import { useQuery } from '@tanstack/react-query'

export default function Nomi() {
  const { data: nomi = [] } = useQuery({
    queryKey: ['contatti'],
    queryFn: () => fetch('/api/contatti').then((r) => r.json()),
    select: (contatti) => contatti.map((c) => c.nome),
  })
  return <p>{nomi.join(', ')}</p>
}
```

## Partire da dati già noti con initialData {#rq-initial-data}
sintassi: useQuery({ …, initialData: valore })
cosa: `initialData` riempie la cache al primo disegno: niente attesa, ma i dati contano come freschi secondo `staleTime`. Per un semplice segnaposto usa `placeholderData`.
cerca: initialData placeholderData dati iniziali cache subito senza caricamento useQuery
livello: medio

```jsx
import { useQuery } from '@tanstack/react-query'

export default function Gruppi() {
  const { data } = useQuery({
    queryKey: ['gruppi'],
    queryFn: () => fetch('/api/gruppi').then((r) => r.json()),
    initialData: ['Famiglia', 'Amici', 'Lavoro'],
    staleTime: 60_000,
  })
  return <p>{data.length} gruppi</p>
}
```

## Paginare tenendo la pagina precedente {#rq-paginazione}
sintassi: placeholderData: keepPreviousData
cosa: Mentre arriva la pagina nuova la tabella resta quella vecchia, senza tornare allo scheletro; `isPlaceholderData` ti dice che i dati mostrati non sono ancora quelli giusti.
cerca: paginazione keepPreviousData placeholderData pagina precedente isPlaceholderData pager useQuery
livello: medio
vedi: react.ricetta-paginazione

```jsx
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'

export default function Pagine() {
  const [pagina, setPagina] = useState(1)
  const { data, isPlaceholderData } = useQuery({
    queryKey: ['contatti', { pagina }],
    queryFn: () => fetch(`/api/contatti?pagina=${pagina}`).then((r) => r.json()),
    placeholderData: keepPreviousData,
  })
  return <button disabled={isPlaceholderData} onClick={() => setPagina(pagina + 1)}>Avanti ({data?.length})</button>
}
```

## Caricare altro con useInfiniteQuery {#rq-infinito}
sintassi: useInfiniteQuery({ queryFn, initialPageParam, getNextPageParam })
cosa: Per gli elenchi che crescono: `getNextPageParam` calcola il parametro della pagina dopo, `fetchNextPage` la carica e `data.pages` contiene tutte le pagine già arrivate.
cerca: useInfiniteQuery infinite scroll carica altro fetchNextPage hasNextPage getNextPageParam pages
livello: medio

```jsx
import { useInfiniteQuery } from '@tanstack/react-query'
export default function Elenco() {
  const { data, fetchNextPage, hasNextPage } = useInfiniteQuery({
    queryKey: ['contatti'],
    queryFn: ({ pageParam }) => fetch(`/api/contatti?pagina=${pageParam}`).then((r) => r.json()),
    initialPageParam: 1,
    getNextPageParam: (ultima, tutte) => (ultima.length ? tutte.length + 1 : undefined),
  })
  return (
    <ul>
      {data?.pages.flat().map((c) => <li key={c.id}>{c.nome}</li>)}
      {hasNextPage && <li><button onClick={() => fetchNextPage()}>Carica altro</button></li>}
    </ul>
  )
}
```

## Aggiornare l’elenco dopo una modifica {#rq-mutazione-invalida}
sintassi: onSuccess: () => client.invalidateQueries({ queryKey })
cosa: Dopo una `useMutation` riuscita, `invalidateQueries` segna come vecchie le query con quella chiave: quelle visibili si ricaricano da sole e l’elenco si aggiorna.
cerca: useMutation invalidateQueries onSuccess ricarica elenco dopo modifica elimina aggiorna cache
livello: base
vedi: react.dati-mutazione

```jsx
import { useMutation, useQueryClient } from '@tanstack/react-query'

export default function Elimina({ id }) {
  const client = useQueryClient()
  const elimina = useMutation({
    mutationFn: () => fetch(`/api/contatti/${id}`, { method: 'DELETE' }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['contatti'] }),
  })
  return <button disabled={elimina.isPending} onClick={() => elimina.mutate()}>Elimina</button>
}
```

## Mostrare subito il risultato di una mutazione {#rq-ottimistico-variabili}
sintassi: const { mutate, isPending, variables } = useMutation(…)
cosa: Il modo più semplice di aggiornare in modo ottimistico: mentre la mutazione è in corso disegni `variables` come riga provvisoria, senza toccare la cache.
cerca: ottimistico optimistic update variables isPending mutation interfaccia immediata riga provvisoria
livello: avanzato

```jsx
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
export default function Nomi() {
  const client = useQueryClient()
  const { data = [] } = useQuery({ queryKey: ['nomi'], queryFn: () => fetch('/api/nomi').then((r) => r.json()) })
  const { mutate, isPending, variables } = useMutation({
    mutationFn: (/** @type {string} */ nome) => fetch('/api/nomi', { method: 'POST', body: nome }),
    onSettled: () => client.invalidateQueries({ queryKey: ['nomi'] }),
  })
  return (
    <ul>
      {data.map((n) => <li key={n}>{n}</li>)}
      {isPending ? <li style={{ opacity: 0.5 }}>{variables}</li> : <button onClick={() => mutate('Giulia')}>Aggiungi</button>}
    </ul>
  )
}
```

## Aggiornamento ottimistico con ritorno indietro {#rq-ottimistico-cache}
sintassi: onMutate → setQueryData · onError → ripristina · onSettled → invalida
cosa: Scrivi subito il risultato atteso nella cache; se la richiesta fallisce rimetti i dati di prima, e alla fine ricarichi dal server per essere sicuro.
cerca: onMutate onError onSettled rollback optimistic setQueryData cancelQueries ripristina cache mutazione
livello: avanzato

```jsx
import { useMutation, useQueryClient } from '@tanstack/react-query'
export function useAggiungi() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (/** @type {string} */ nome) => fetch('/api/contatti', { method: 'POST', body: nome }),
    onMutate: async (nome) => {
      await client.cancelQueries({ queryKey: ['contatti'] })
      const prima = client.getQueryData(['contatti'])
      client.setQueryData(['contatti'], (vecchi) => [].concat(vecchi ?? [], nome))
      return { prima }
    },
    onError: (errore, nome, contesto) => client.setQueryData(['contatti'], contesto.prima),
    onSettled: () => client.invalidateQueries({ queryKey: ['contatti'] }),
  })
}
```

## Leggere e scrivere la cache dal codice {#rq-cache-leggi-scrivi}
sintassi: client.setQueryData(chiave, valore | funzione)  ·  client.getQueryData(chiave)
cosa: Puoi leggere e modificare la cache senza fare richieste: `setQueryData` accetta il valore o una funzione che riceve quello vecchio.
cerca: setQueryData getQueryData cache leggere scrivere aggiornare manualmente QueryClient funzione updater
livello: medio
prova: esegui

```js
import { QueryClient } from '@tanstack/react-query'

const client = new QueryClient()
client.setQueryData(['contatti'], ['Anna', 'Marco'])
client.setQueryData(['contatti'], (vecchi) => [...vecchi, 'Giulia'])
console.log(client.getQueryData(['contatti']))
```

```uscita
[ 'Anna', 'Marco', 'Giulia' ]
```

## Invalidare tutte le query con lo stesso prefisso {#rq-invalida-prefisso}
sintassi: client.invalidateQueries({ queryKey: ['contatti'] })
cosa: La chiave funziona da prefisso: invalidare `['contatti']` segna come vecchie anche `['contatti', 1]` e `['contatti', { pagina: 2 }]`, ma non le query con altre chiavi.
cerca: invalidateQueries prefisso chiave gerarchia match parziale exact stale invalidata cache
livello: medio
prova: esegui

```js
import { QueryClient } from '@tanstack/react-query'

const client = new QueryClient()
client.setQueryData(['contatti', 1], 'Anna')
client.setQueryData(['gruppi'], ['Famiglia'])
await client.invalidateQueries({ queryKey: ['contatti'] })
console.log(client.getQueryState(['contatti', 1]).isInvalidated)
console.log(client.getQueryState(['gruppi']).isInvalidated)
```

```uscita
true
false
```

## Caricare i dati in anticipo con prefetchQuery {#rq-prefetch}
sintassi: await client.prefetchQuery({ queryKey, queryFn })
cosa: `prefetchQuery` scarica un dato e lo mette in cache senza restituirlo né lanciare errori: quando il componente userà la stessa chiave, i dati saranno già lì.
cerca: prefetchQuery precarica anticipo cache loader dati prima router queryClient
livello: medio
prova: esegui

```js
import { QueryClient } from '@tanstack/react-query'

const client = new QueryClient()
await client.prefetchQuery({
  queryKey: ['contatti', 1],
  queryFn: async () => ({ nome: 'Anna Bianchi' }),
})
console.log(client.getQueryData(['contatti', 1]))
```

```uscita
{ nome: 'Anna Bianchi' }
```

## Usare la cache se c’è, altrimenti caricare {#rq-ensure}
sintassi: client.ensureQueryData({ queryKey, queryFn })
cosa: `ensureQueryData` restituisce subito il dato in cache; solo se manca esegue `queryFn`. È la funzione giusta per i loader del router.
cerca: ensureQueryData cache loader router dato presente altrimenti carica evita richiesta doppia
livello: avanzato
prova: esegui
vedi: react.router-loader

```js
import { QueryClient } from '@tanstack/react-query'

const client = new QueryClient()
let richieste = 0
const leggi = () => client.ensureQueryData({
  queryKey: ['gruppi'],
  queryFn: async () => { richieste += 1; return ['Famiglia'] },
})
await leggi()
await leggi()
console.log(richieste)
```

```uscita
1
```

## Precaricare al passaggio del mouse {#rq-prefetch-mouse}
sintassi: onMouseEnter={() => client.prefetchQuery(…)}
cosa: Appena il puntatore entra in un collegamento parte il caricamento della pagina di destinazione: al clic i dati sono già in cache e la navigazione sembra immediata.
cerca: prefetch hover mouse enter precarica link navigazione veloce staleTime useQueryClient
livello: medio

```jsx
import { useQueryClient } from '@tanstack/react-query'

export default function Voce({ id }) {
  const client = useQueryClient()
  const precarica = () => client.prefetchQuery({
    queryKey: ['contatti', id],
    queryFn: () => fetch(`/api/contatti/${id}`).then((r) => r.json()),
    staleTime: 60_000,
  })
  return <a href={`/contatti/${id}`} onMouseEnter={precarica}>Contatto {id}</a>
}
```

## Riusare chiave e funzione con queryOptions {#rq-queryoptions}
sintassi: const opzioni = (id) => queryOptions({ queryKey, queryFn })
cosa: `queryOptions` raccoglie chiave e funzione in un solo oggetto: lo passi a `useQuery`, `prefetchQuery` o `ensureQueryData` senza ripetere la chiave e con i tipi giusti.
cerca: queryOptions riuso chiave queryFn centralizzare useQuery prefetch opzioni condivise tipi
livello: medio
prova: esegui

```jsx
import { QueryClient, queryOptions, useQuery } from '@tanstack/react-query'

const contattoQuery = (id) => queryOptions({
  queryKey: ['contatti', id],
  queryFn: async () => ({ id, nome: 'Anna Bianchi' }),
})
export const useContatto = (id) => useQuery(contattoQuery(id))

const client = new QueryClient()
console.log(await client.fetchQuery(contattoQuery(1)))
```

```uscita
{ id: 1, nome: 'Anna Bianchi' }
```

## Organizzare le chiavi con una fabbrica {#rq-chiavi-fabbrica}
sintassi: const chiavi = { tutti: ['x'], dettaglio: (id) => [...chiavi.tutti, id] }
cosa: Un oggetto che costruisce le chiavi tiene i nomi in un solo posto e dà una gerarchia: invalidare `chiavi.tutti` colpisce elenchi e dettagli insieme.
cerca: query keys factory chiavi fabbrica organizzare gerarchia invalidazione convenzione
livello: avanzato
prova: esegui

```js
const chiavi = {
  tutti: ['contatti'],
  elenco: (filtri) => [...chiavi.tutti, 'elenco', filtri],
  dettaglio: (id) => [...chiavi.tutti, 'dettaglio', id],
}

console.log(chiavi.elenco({ gruppo: 'Amici' }))
console.log(chiavi.dettaglio(3))
```

```uscita
[ 'contatti', 'elenco', { gruppo: 'Amici' } ]
[ 'contatti', 'dettaglio', 3 ]
```

## Più richieste in parallelo con useQueries {#rq-usequeries}
sintassi: useQueries({ queries: [{ queryKey, queryFn }, …] })
cosa: Quando il numero di richieste dipende dai dati, per esempio un dettaglio per ogni id, `useQueries` le esegue in parallelo e restituisce un array di risultati.
cerca: useQueries parallelo più richieste array dinamico id dettaglio hook in ciclo
livello: medio

Non puoi chiamare `useQuery` dentro un ciclo: gli hook vanno sempre nello stesso ordine.

```jsx
import { useQueries } from '@tanstack/react-query'

export default function Dettagli({ ids }) {
  const risultati = useQueries({
    queries: ids.map((id) => ({
      queryKey: ['contatti', id],
      queryFn: () => fetch(`/api/contatti/${id}`).then((r) => r.json()),
    })),
  })
  return <p>{risultati.filter((r) => r.isSuccess).length} di {ids.length} caricati</p>
}
```

## Ricaricare a intervalli regolari {#rq-polling}
sintassi: useQuery({ …, refetchInterval: 5000 })
cosa: `refetchInterval` richiede i dati ogni tot millisecondi, anche se nessuno interagisce: va bene per stati che cambiano da soli. Con `false` si ferma.
cerca: refetchInterval polling aggiornamento automatico periodico tempo reale useQuery intervallo
livello: medio

```jsx
import { useQuery } from '@tanstack/react-query'

export default function Stato() {
  const { data } = useQuery({
    queryKey: ['stato-sync'],
    queryFn: () => fetch('/api/sync').then((r) => r.json()),
    refetchInterval: (query) => (query.state.data?.finito ? false : 5000),
  })
  return <p>{data?.finito ? 'Sincronizzato' : 'Sincronizzo…'}</p>
}
```

## Annullare le richieste con il segnale {#rq-signal}
sintassi: queryFn: ({ signal }) => fetch(url, { signal })
cosa: La libreria passa a `queryFn` un `signal`: se lo giri a `fetch`, una richiesta non più necessaria, per esempio dopo un cambio di chiave, viene interrotta.
cerca: signal AbortSignal annulla richiesta queryFn fetch cancellazione ricerca digitazione
livello: medio

```jsx
import { useQuery } from '@tanstack/react-query'

export default function Cerca({ testo }) {
  const { data = [] } = useQuery({
    queryKey: ['cerca', testo],
    queryFn: ({ signal }) => fetch(`/api/contatti?q=${encodeURIComponent(testo)}`, { signal }).then((r) => r.json()),
  })
  return <p>{data.length} risultati</p>
}
```

## Leggere i dati con Suspense {#rq-suspense}
sintassi: const { data } = useSuspenseQuery({ queryKey, queryFn })
cosa: `useSuspenseQuery` sospende il componente finché i dati non arrivano: dentro il componente `data` esiste sempre, e l’attesa la mostra il `Suspense` più vicino.
cerca: useSuspenseQuery suspense fallback data sempre definito attesa componente TanStack
livello: medio
vedi: react.suspense-base

```jsx
import { Suspense } from 'react'
import { useSuspenseQuery } from '@tanstack/react-query'

function Gruppi() {
  const { data } = useSuspenseQuery({
    queryKey: ['gruppi'],
    queryFn: () => fetch('/api/gruppi').then((r) => r.json()),
  })
  return <ul>{data.map((g) => <li key={g}>{g}</li>)}</ul>
}

export default function Pagina() {
  return <Suspense fallback={<p>Carico…</p>}><Gruppi /></Suspense>
}
```

## Mandare gli errori all’error boundary {#rq-errori-boundary}
sintassi: useQuery({ …, throwOnError: true })  ·  <QueryErrorResetBoundary>
cosa: Con `throwOnError` l’errore della query viene lanciato nel disegno e lo prende un error boundary. `QueryErrorResetBoundary` permette di riprovare con un pulsante.
cerca: throwOnError error boundary QueryErrorResetBoundary reset riprova errore query react-error-boundary
livello: medio
vedi: react.errori-libreria

```jsx
import { QueryErrorResetBoundary, useQuery } from '@tanstack/react-query'
import { ErrorBoundary } from 'react-error-boundary'

const Gruppi = () => {
  const { data } = useQuery({ queryKey: ['gruppi'], queryFn: () => fetch('/api/gruppi').then((r) => r.json()), throwOnError: true })
  return <p>{data?.length}</p>
}
const Riprova = ({ resetErrorBoundary }) => <button onClick={resetErrorBoundary}>Riprova</button>

export default () => (
  <QueryErrorResetBoundary>
    {({ reset }) => <ErrorBoundary onReset={reset} FallbackComponent={Riprova}><Gruppi /></ErrorBoundary>}
  </QueryErrorResetBoundary>
)
```

## Mostrare un indicatore globale di caricamento {#rq-isfetching}
sintassi: const quante = useIsFetching()
cosa: `useIsFetching` conta le query in corso in tutta l’app: serve per una barra di avanzamento in cima alla pagina, senza collegarti alle singole query.
cerca: useIsFetching useIsMutating indicatore globale barra caricamento spinner app query in corso
livello: medio

```jsx
import { useIsFetching, useIsMutating } from '@tanstack/react-query'

export default function Barra() {
  const caricamenti = useIsFetching()
  const salvataggi = useIsMutating()
  return caricamenti + salvataggi > 0 ? <progress aria-label="Operazioni in corso" /> : null
}
```

## Svuotare la cache al logout {#rq-clear}
sintassi: client.clear()
cosa: Quando l’utente esce, `clear` elimina tutte le query e le mutazioni dalla cache: l’utente successivo non vede i dati del precedente.
cerca: clear cache logout svuota rimuovi dati utente sicurezza queryClient removeQueries resetQueries
livello: medio
prova: esegui

```js
import { QueryClient } from '@tanstack/react-query'

const client = new QueryClient()
client.setQueryData(['profilo'], { nome: 'Anna' })
client.clear()
console.log(client.getQueryData(['profilo']))
```

```uscita
undefined
```

## Passare la cache dal server con dehydrate {#rq-dehydrate}
sintassi: dehydrate(client)  ·  <HydrationBoundary state={stato}>
cosa: Sul server precarichi le query e `dehydrate` le trasforma in un oggetto serializzabile; nel browser `HydrationBoundary` lo rimette nella cache e il primo disegno ha già i dati.
cerca: dehydrate HydrationBoundary ssr server cache idratazione prefetch next serializzare
livello: avanzato
prova: esegui

```js
import { QueryClient, dehydrate } from '@tanstack/react-query'

const client = new QueryClient()
await client.prefetchQuery({ queryKey: ['gruppi'], queryFn: async () => ['Famiglia', 'Amici'] })
const stato = dehydrate(client)
console.log(stato.queries[0].queryKey, stato.queries[0].state.data)
```

```uscita
[ 'gruppi' ] [ 'Famiglia', 'Amici' ]
```

## Aprire gli strumenti di sviluppo {#rq-devtools}
sintassi: <ReactQueryDevtools initialIsOpen={false} />
cosa: Il pacchetto `@tanstack/react-query-devtools` mostra tutte le query con stato, chiave, dati e tempi: si aggiunge una volta alla radice e sparisce nella build di produzione.
cerca: devtools ReactQueryDevtools debug ispezionare cache query strumenti sviluppo pannello
livello: medio
prova: doc

Installa con `npm install -D @tanstack/react-query-devtools`.

```jsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

const client = new QueryClient()

export default function Radice({ children }) {
  return (
    <QueryClientProvider client={client}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
```

## Provare un componente che usa TanStack Query {#rq-test}
sintassi: new QueryClient({ defaultOptions: { queries: { retry: false } } })
cosa: In un test crea un `QueryClient` nuovo per ogni test, con `retry: false`: altrimenti un errore simulato viene ritentato tre volte e il test scade.
cerca: test vitest testing library QueryClient wrapper retry false provider provare componente query
livello: medio
vedi: react.test-render

```jsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'

export function disegna(ui) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}
```
