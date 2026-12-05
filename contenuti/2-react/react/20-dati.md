---
argomento: dati
titolo: Caricare e salvare dati
intro: Richieste dal componente con caricamento, errore e annullamento, una cache semplice e le librerie TanStack Query e SWR.
---

## Caricare dati con stato di attesa ed errore {#dati-fetch-stati}
sintassi: useEffect(() => { fetch(url, { signal }) … return () => controllo.abort() }, [])
cosa: Il modello completo di una richiesta in un componente: tre esiti (attesa, errore, dati) e annullamento nella pulizia dell’effetto.
cerca: fetch useEffect caricamento errore dati stato AbortController richiesta componente pattern
concetto: web.richiesta-dati
livello: base
prova: esegui
vedi: react.effetto-abort, react.dati-controlla-ok

Se `errore` e `dati` sono entrambi `null`, la richiesta è ancora in corso.

```jsx
import { useEffect, useState } from 'react'
export default function Contatti() {
  const [stato, setStato] = useState({ dati: null, errore: null })
  useEffect(() => {
    const controllo = new AbortController()
    fetch('/api/contatti', { signal: controllo.signal })
      .then((r) => r.json())
      .then((dati) => setStato({ dati, errore: null }))
      .catch((e) => e.name !== 'AbortError' && setStato({ dati: null, errore: e.message }))
    return () => controllo.abort()
  }, [])
  if (stato.errore) return <p role="alert">{stato.errore}</p>
  if (!stato.dati) return <p>Carico…</p>
  return <ul>{stato.dati.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
}
```

## Controllare che la risposta sia riuscita {#dati-controlla-ok}
sintassi: if (!risposta.ok) throw new Error(…)
cosa: `fetch` rifiuta la promessa solo se manca la rete: per un 404 o un 500 devi controllare `risposta.ok` e lanciare tu l’errore.
cerca: fetch ok status 404 500 errore http risposta controllo throw response.ok
livello: base
prova: esegui

```jsx
export async function leggi(url) {
  const risposta = await fetch(url)
  if (!risposta.ok) throw new Error(`Errore ${risposta.status}`)
  return risposta.json()
}

// Prova con un indirizzo finto: nessuna rete
const finta = { ok: false, status: 404 }
console.log(finta.ok ? 'ok' : `Errore ${finta.status}`)
```

```uscita
Errore 404
```

## Costruire l’indirizzo con i parametri di ricerca {#dati-parametri}
sintassi: new URLSearchParams({ chiave: valore })
cosa: `URLSearchParams` codifica da solo spazi e caratteri speciali: evita di incollare il testo dell’utente dentro l’indirizzo.
cerca: URLSearchParams query string encodeURIComponent parametri indirizzo ricerca fetch codificare
livello: medio
prova: esegui

```jsx
const parametri = new URLSearchParams({ q: 'Anna Bianchi', gruppo: 'Amici' })

console.log(`/api/contatti?${parametri}`)
```

```uscita
/api/contatti?q=Anna+Bianchi&gruppo=Amici
```

## Ricaricare i dati con un pulsante {#dati-ricarica}
sintassi: useEffect(…, [versione])  ·  setVersione(versione + 1)
cosa: Metti un numero fra le dipendenze dell’effetto: incrementarlo dal pulsante fa ripartire la richiesta, dopo aver annullato la precedente.
cerca: ricarica refresh aggiorna dati pulsante rifare richiesta contatore dipendenza effetto
livello: medio
prova: esegui

```jsx
import { useEffect, useState } from 'react'

export default function Contatti() {
  const [n, setN] = useState(0)
  const [lista, setLista] = useState([])
  useEffect(() => {
    const controllo = new AbortController()
    fetch('/api/contatti', { signal: controllo.signal })
      .then((r) => r.json())
      .then(setLista)
      .catch((e) => e.name !== 'AbortError' && console.error(e))
    return () => controllo.abort()
  }, [n])
  return <button onClick={() => setN(n + 1)}>Ricarica ({lista.length})</button>
}
```

## Conservare i dati già caricati in una cache {#dati-cache}
sintassi: const cache = new Map()
cosa: Una `Map` fuori dal componente ricorda le risposte per indirizzo: tornando su una pagina già vista i dati compaiono subito.
cerca: cache Map memoria risposta già caricata evitare richiesta ripetuta modulo
concetto: web.cache-dati
livello: medio
prova: esegui
vedi: react.dati-cache-scadenza

Dopo una modifica ricordati di togliere la voce con `cache.delete(url)`.

```jsx
const cache = new Map()

export async function leggiConCache(url) {
  if (cache.has(url)) return cache.get(url)
  const risposta = await fetch(url)
  const dati = await risposta.json()
  cache.set(url, dati)
  return dati
}
```

## Far scadere la cache dopo un po’ {#dati-cache-scadenza}
sintassi: Date.now() - voce.quando < DURATA
cosa: Salva insieme ai dati il momento del caricamento e usali solo se è passato meno di una certa durata: così non restano vecchi per sempre.
cerca: cache scadenza ttl durata Date.now dati vecchi invalidare tempo stale
livello: avanzato
prova: esegui

```jsx
const cache = new Map()
const DURATA = 30_000

export async function leggi(url) {
  const voce = cache.get(url)
  if (voce && Date.now() - voce.quando < DURATA) return voce.dati
  const dati = await (await fetch(url)).json()
  cache.set(url, { dati, quando: Date.now() })
  return dati
}
```

## Inviare dati al server con POST {#dati-post}
sintassi: fetch(url, { method: 'POST', headers, body: JSON.stringify(dati) })
cosa: Per salvare un contatto manda un POST con il corpo in JSON e l’intestazione `Content-Type`, poi controlla la risposta.
cerca: POST fetch JSON body headers Content-Type salvare creare invio dati server
livello: base
prova: esegui
vedi: react.dati-controlla-ok

```jsx
export async function aggiungi(contatto) {
  const risposta = await fetch('/api/contatti', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(contatto),
  })
  if (!risposta.ok) throw new Error(`Errore ${risposta.status}`)
  return risposta.json()
}
```

## Preparare TanStack Query {#dati-query-prepara}
sintassi: <QueryClientProvider client={client}>
cosa: TanStack Query gestisce cache, caricamento, errori e ricaricamenti al posto tuo: crea un `QueryClient` e metti il provider attorno all’app.
cerca: TanStack Query react-query QueryClient QueryClientProvider installare cache dati libreria
livello: base

Installa con `npm install @tanstack/react-query`. Crea il `QueryClient` fuori dai componenti.

```jsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const client = new QueryClient()

export default function Radice({ children }) {
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}
```

## Leggere dati con useQuery {#dati-query}
sintassi: useQuery({ queryKey: [...], queryFn: funzione })
cosa: `useQuery` esegue `queryFn`, la mette in cache sotto `queryKey` e restituisce `data`, `isPending` ed `error`.
cerca: useQuery queryKey queryFn isPending error data TanStack Query leggere dati cache
livello: medio

`queryFn` deve lanciare un errore se la risposta non è riuscita: `fetch` non lo fa da solo.

```jsx
import { useQuery } from '@tanstack/react-query'

export default function Contatti() {
  const { data, isPending, error } = useQuery({
    queryKey: ['contatti'],
    queryFn: () => fetch('/api/contatti').then((r) => r.json()),
  })
  if (isPending) return <p>Carico…</p>
  if (error) return <p role="alert">{error.message}</p>
  return <ul>{data.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
}
```

## Mettere i parametri nella chiave della query {#dati-query-chiave}
sintassi: queryKey: ['contatti', id]
cosa: Tutto ciò che la richiesta usa va nella `queryKey`: quando `id` cambia la chiave cambia e la libreria carica, o riprende dalla cache, il dato giusto.
cerca: queryKey parametri id chiave cache dettaglio dipendenze TanStack Query array
livello: medio

```jsx
import { useQuery } from '@tanstack/react-query'

export default function Dettaglio({ id }) {
  const { data } = useQuery({
    queryKey: ['contatti', id],
    queryFn: () => fetch(`/api/contatti/${id}`).then((r) => r.json()),
  })
  return <p>{data?.nome ?? 'Carico…'}</p>
}
```

## Aspettare un valore prima di chiedere i dati {#dati-query-enabled}
sintassi: useQuery({ …, enabled: Boolean(id) })
cosa: Con `enabled: false` la query non parte: serve quando manca un valore, come l’id scelto o il testo da cercare.
cerca: enabled query condizionale dipendente attendere valore TanStack Query non partire disabilitata
livello: avanzato

```jsx
import { useQuery } from '@tanstack/react-query'

export default function Cerca({ testo }) {
  const { data } = useQuery({
    queryKey: ['cerca', testo],
    queryFn: () => fetch(`/api/contatti?q=${encodeURIComponent(testo)}`).then((r) => r.json()),
    enabled: testo.length > 1,
  })
  return <p>{data ? `${data.length} trovati` : 'Scrivi almeno due lettere'}</p>
}
```

## Evitare ricaricamenti inutili con staleTime {#dati-query-stale}
sintassi: useQuery({ …, staleTime: 60_000 })
cosa: `staleTime` dice per quanti millisecondi i dati in cache sono considerati freschi: in quel tempo la libreria non li richiede di nuovo.
cerca: staleTime gcTime refetchOnWindowFocus ricaricare cache fresca TanStack Query durata
livello: avanzato

Il valore predefinito è 0: i dati sono subito da riconfermare quando torni sulla finestra.

```jsx
import { useQuery } from '@tanstack/react-query'

export default function Gruppi() {
  const { data } = useQuery({
    queryKey: ['gruppi'],
    queryFn: () => fetch('/api/gruppi').then((r) => r.json()),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  })
  return <p>{data ? data.length : 0} gruppi</p>
}
```

## Salvare dati con useMutation {#dati-mutazione}
sintassi: useMutation({ mutationFn, onSuccess })
cosa: `useMutation` esegue una scrittura sul server (POST, PUT, DELETE): `mutate(valori)` la avvia, `isPending` e `error` dicono come va, `onSuccess` parte a salvataggio riuscito.
cerca: useMutation mutate mutationFn invalidateQueries onSuccess salvare TanStack Query POST
livello: medio
vedi: react.rq-mutazione-invalida

Con TypeScript scrivi il tipo del parametro di `mutationFn`: è da lì che `mutate` sa che cosa accettare.

```jsx
import { useMutation, useQueryClient } from '@tanstack/react-query'

const salva = (contatto) => fetch('/api/contatti', { method: 'POST', body: JSON.stringify(contatto) })

export default function Nuovo() {
  const client = useQueryClient()
  const aggiungi = useMutation({
    mutationFn: salva,
    onSuccess: () => client.invalidateQueries({ queryKey: ['contatti'] }),
  })
  return <button onClick={() => aggiungi.mutate({ nome: 'Anna Bianchi' })}>Aggiungi</button>
}
```

## Caricare dati con SWR {#dati-swr}
sintassi: const { data, error, isLoading } = useSWR(chiave, funzione)
cosa: SWR è un’alternativa più leggera a TanStack Query: dai una chiave e una funzione di lettura, e ottieni dati, errore e stato di caricamento con cache.
cerca: SWR useSWR stale-while-revalidate libreria cache dati alternativa Vercel fetcher
livello: medio

Installa con `npm install swr`. La chiave, di solito l’indirizzo, viene passata alla funzione di lettura.

```jsx
import useSWR from 'swr'

const leggi = (url) => fetch(url).then((r) => r.json())

export default function Contatti() {
  const { data, error, isLoading } = useSWR('/api/contatti', leggi)
  if (error) return <p role="alert">Errore di caricamento</p>
  if (isLoading) return <p>Carico…</p>
  return <p>{data.length} contatti</p>
}
```
