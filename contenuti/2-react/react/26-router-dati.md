---
argomento: router-dati
titolo: React Router: dati, azioni ed errori
intro: Il router a dati di React Router 7: action e Form, fetcher, errori di rotta, caricamenti differiti, rotte pigre e prove senza browser.
---

## Provare le rotte senza browser {#rr-memory-router}
sintassi: createMemoryRouter(rotte, { initialEntries: ['/'] })
cosa: `createMemoryRouter` tiene la cronologia in memoria: lo usi nei test, e anche in uno script per controllare loader e navigazione senza aprire una pagina.
cerca: createMemoryRouter test router memoria navigate state loaderData prova rotte senza browser
livello: medio
prova: esegui
vedi: react.test-router

```js
import { createMemoryRouter } from 'react-router'

const router = createMemoryRouter([
  { path: '/', loader: () => 'elenco' },
  { path: '/contatti/:id', loader: ({ params }) => `contatto ${params.id}` },
])
await router.navigate('/contatti/2')
console.log(router.state.location.pathname)
console.log(Object.values(router.state.loaderData))
```

```uscita
/contatti/2
[ 'contatto 2' ]
```

## Salvare con un’action e il componente Form {#rr-action-form}
sintassi: { path, action }  ·  <Form method="post">
cosa: Un `Form` di React Router invia i dati alla `action` della rotta senza ricaricare la pagina; finita l’azione il router ricarica da solo i loader.
cerca: action Form method post request formData salvare invio data mode mutazione
livello: base

```jsx
import { Form, createBrowserRouter } from 'react-router'

async function salva({ request }) {
  const dati = await request.formData()
  await fetch('/api/contatti', { method: 'POST', body: dati })
  return null
}

const Nuovo = () => <Form method="post"><input name="nome" /><button>Salva</button></Form>

export const router = createBrowserRouter([{ path: '/nuovo', action: salva, element: <Nuovo /> }])
```

## Reindirizzare dopo un’action con redirect {#rr-redirect}
sintassi: return redirect('/percorso')
cosa: Una `action` o un `loader` restituisce `redirect` per mandare l’utente altrove: tipico dopo il salvataggio di un modulo, per tornare all’elenco.
cerca: redirect action loader reindirizza dopo salvataggio login navigate risposta 302 react router
concetto: web.reindirizza
livello: base
prova: esegui
vedi: react.router-navigate-componente

```js
import { createMemoryRouter, redirect } from 'react-router'

const router = createMemoryRouter([
  { path: '/', loader: () => 'rubrica' },
  { path: '/nuovo', action: async () => redirect('/') },
])
const modulo = new FormData()
modulo.set('nome', 'Giulia Amato')
await router.navigate('/nuovo', { formMethod: 'post', formData: modulo })
console.log(router.state.location.pathname)
```

```uscita
/
```

## Errori di validazione con useActionData {#rr-action-errori}
sintassi: const errori = useActionData()
cosa: Se l’`action` restituisce un oggetto invece di un `redirect`, il componente lo legge con `useActionData`: perfetto per mostrare gli errori accanto ai campi.
cerca: useActionData validazione errori form action risultato messaggio campo react router
livello: base

```jsx
import { Form, useActionData } from 'react-router'

export const azione = async ({ request }) =>
  (await request.formData()).get('nome') ? null : { nome: 'Scrivi il nome.' }

export default function Nuovo() {
  const errori = useActionData()
  return (
    <Form method="post">
      <input name="nome" aria-invalid={Boolean(errori?.nome)} />
      {errori?.nome && <p role="alert">{errori.nome}</p>}
      <button>Salva</button>
    </Form>
  )
}
```

## Sapere se il router lavora con useNavigation {#rr-navigation}
sintassi: const { state } = useNavigation()
cosa: `useNavigation` dice se il router è `idle`, sta caricando (`loading`) o sta inviando un form (`submitting`): ti serve per una barra di avanzamento o per disattivare il pulsante.
cerca: useNavigation state loading submitting idle pending spinner navigazione in corso react router
livello: base

```jsx
import { Form, useNavigation } from 'react-router'

export default function Invia() {
  const navigazione = useNavigation()
  const inCorso = navigazione.state === 'submitting'
  return (
    <Form method="post">
      <input name="nome" />
      <button disabled={inCorso}>{inCorso ? 'Salvo…' : 'Salva'}</button>
    </Form>
  )
}
```

## Inviare senza cambiare pagina con useFetcher {#rr-fetcher}
sintassi: const fetcher = useFetcher()  ·  <fetcher.Form method="post">
cosa: `useFetcher` esegue un’`action` o un `loader` senza navigare: va bene per un cuore «preferito», un pulsante «elimina» o un campo che si salva da solo.
cerca: useFetcher fetcher.Form submit senza navigazione preferito elimina inline action react router
livello: medio

```jsx
import { useFetcher } from 'react-router'

export default function Preferito({ contatto }) {
  const fetcher = useFetcher()
  const preferito = fetcher.formData ? fetcher.formData.get('preferito') === 'si' : contatto.preferito
  return (
    <fetcher.Form method="post" action={`/contatti/${contatto.id}/preferito`}>
      <button name="preferito" value={preferito ? 'no' : 'si'}>{preferito ? '★' : '☆'}</button>
    </fetcher.Form>
  )
}
```

## Inviare un modulo dal codice con useSubmit {#rr-submit}
sintassi: const invia = useSubmit()  ·  invia(dati, { method: 'post' })
cosa: `useSubmit` fa partire un invio come se il form fosse stato inviato: per esempio un filtro che reagisce a ogni cambio, o un invio con dati costruiti a mano.
cerca: useSubmit invio codice programmatico form onChange filtro auto submit react router
livello: medio

```jsx
import { Form, useSubmit } from 'react-router'

export default function Filtro() {
  const invia = useSubmit()
  return (
    <Form method="get" onChange={(e) => invia(e.currentTarget)}>
      <select name="gruppo" aria-label="Gruppo">
        <option value="">Tutti</option>
        <option>Famiglia</option>
        <option>Amici</option>
      </select>
    </Form>
  )
}
```

## Gestire gli errori di una rotta {#rr-errore-rotta}
sintassi: { path, element, errorElement }  ·  useRouteError()
cosa: Se un loader, un’action o il disegno lanciano un errore, il router mostra l’`errorElement` della rotta più vicina al posto della pagina; `useRouteError` ne restituisce l’errore.
cerca: errorElement useRouteError errore rotta error boundary react router pagina errore ErrorBoundary
livello: medio

```jsx
import { createBrowserRouter, useRouteError } from 'react-router'

function Errore() {
  const errore = useRouteError()
  return <p role="alert">Qualcosa è andato storto: {errore instanceof Error ? errore.message : 'errore'}</p>
}

export const router = createBrowserRouter([
  { path: '/', element: <p>Rubrica</p>, errorElement: <Errore /> },
])
```

## Lanciare un 404 da un loader {#rr-risposta-404}
sintassi: throw data('Non trovato', { status: 404 })  ·  isRouteErrorResponse(errore)
cosa: `data` crea una risposta con stato HTTP; se la lanci, il router mostra l’`errorElement` e `isRouteErrorResponse` distingue gli errori di questo tipo dai bug.
cerca: data status 404 throw loader isRouteErrorResponse non trovato risposta errore react router
livello: medio
prova: esegui

```js
import { createMemoryRouter, data, isRouteErrorResponse } from 'react-router'

const router = createMemoryRouter([{
  path: '/contatti/:id',
  loader: ({ params }) => { if (params.id !== '1') throw data('Non trovato', { status: 404 }); return 'Anna' },
}])
await router.navigate('/contatti/9')
const [errore] = Object.values(router.state.errors)
console.log(isRouteErrorResponse(errore), errore.status, errore.data)
```

```uscita
true 404 Non trovato
```

## Mostrare subito la pagina e i dati lenti dopo {#rr-differito}
sintassi: return { lenti: promessa }  ·  <Await resolve={promessa}>
cosa: Un loader può restituire una promessa non attesa: la pagina si apre subito e `Await` dentro un `Suspense` mostra il pezzo lento quando arriva.
cerca: Await Suspense loader promessa differito streaming defer dati lenti react router useAsyncValue
livello: avanzato

```jsx
import { Suspense } from 'react'
import { Await, useLoaderData } from 'react-router'
export const loader = () => ({ titolo: 'Rubrica', statistiche: fetch('/api/statistiche').then((r) => r.json()) })

export default function Pagina() {
  const { titolo, statistiche } = useLoaderData()
  return (
    <>
      <h1>{titolo}</h1>
      <Suspense fallback={<p>Carico le statistiche…</p>}>
        <Await resolve={statistiche}>{(s) => <p>{s.totale} contatti</p>}</Await>
      </Suspense>
    </>
  )
}
```

## Caricare una rotta solo quando serve {#rr-lazy}
sintassi: { path, lazy: () => import('./Pagina') }
cosa: La proprietà `lazy` carica il codice di una rotta solo quando l’utente la visita; il modulo esporta `Component`, `loader` e `action` con quei nomi.
cerca: lazy rotta import dinamico code splitting bundle caricamento pigro Component
livello: medio
vedi: react.lazy-componente

```jsx prepara
// file: Impostazioni.jsx
export const Component = () => <h1>Impostazioni</h1>
export const loader = () => null
```

```jsx
import { createBrowserRouter } from 'react-router'

export const router = createBrowserRouter([
  { path: '/', element: <p>Rubrica</p> },
  { path: '/impostazioni', lazy: () => import('./Impostazioni') },
])
```

## Passare dati alle rotte figlie con Outlet {#rr-outlet-context}
sintassi: <Outlet context={valore} />  ·  useOutletContext()
cosa: Il layout passa un valore alle pagine figlie con la prop `context` di `Outlet`; ogni figlia lo legge con `useOutletContext`, senza un contesto di React a parte.
cerca: Outlet context useOutletContext layout figlie passare dati rotte annidate react router
livello: medio
vedi: react.router-annidate

```jsx
import { Outlet, useOutletContext } from 'react-router'

export function Layout() {
  return <><h1>Rubrica</h1><Outlet context={{ utente: 'Anna' }} /></>
}

export function Benvenuto() {
  const { utente } = /** @type {{ utente: string }} */ (useOutletContext())
  return <p>Ciao {utente}</p>
}
```

## Leggere i dati di una rotta genitore {#rr-loader-genitore}
sintassi: useRouteLoaderData('id-rotta')
cosa: Dai un `id` a una rotta: qualsiasi componente sotto di lei, anche nei livelli più bassi, legge i dati del suo loader con `useRouteLoaderData`, senza rifare la richiesta.
cerca: useRouteLoaderData id rotta dati genitore loader condivisi utente sessione react router
livello: avanzato

```jsx
import { createBrowserRouter, useRouteLoaderData } from 'react-router'

function Saluto() {
  const sessione = useRouteLoaderData('radice')
  return <p>Ciao {sessione.utente}</p>
}

export const router = createBrowserRouter([{
  id: 'radice',
  path: '/',
  loader: () => ({ utente: 'Anna Bianchi' }),
  element: <Saluto />,
}])
```

## Avvisare prima di lasciare la pagina {#rr-blocker}
sintassi: const blocco = useBlocker(condizione)
cosa: `useBlocker` ferma la navigazione quando la condizione è vera, per esempio con un modulo non salvato; `blocco.proceed()` lascia andare, `blocco.reset()` annulla.
cerca: useBlocker blocco navigazione modifiche non salvate conferma uscita form sporco react router
livello: medio

```jsx
import { useBlocker } from 'react-router'
import { useState } from 'react'

export default function Bozza() {
  const [testo, setTesto] = useState('')
  const blocco = useBlocker(testo !== '')
  return (
    <>
      <textarea value={testo} onChange={(e) => setTesto(e.target.value)} aria-label="Bozza" />
      {blocco.state === 'blocked' && <button onClick={() => blocco.proceed()}>Esci senza salvare</button>}
    </>
  )
}
```

## Ricordare lo scorrimento con ScrollRestoration {#rr-scroll}
sintassi: <ScrollRestoration />
cosa: Il componente porta la pagina in cima quando vai avanti e ripristina la posizione di scorrimento quando torni indietro. Mettilo una volta nel layout principale.
cerca: ScrollRestoration scroll posizione indietro cima pagina cambio rotta react router layout
livello: base

```jsx
import { Outlet, ScrollRestoration } from 'react-router'

export default function Layout() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
  )
}
```

## Briciole di pane con handle e useMatches {#rr-handle}
sintassi: { path, handle: { titolo } }  ·  useMatches()
cosa: `handle` è un campo libero della rotta: `useMatches` restituisce le rotte attive con il loro `handle`, quindi puoi costruire il percorso di navigazione dai dati.
cerca: handle useMatches breadcrumb briciole pane percorso navigazione titolo rotta react router
livello: medio

```jsx
import { useMatches } from 'react-router'

const titolo = (/** @type {any} */ rotta) => rotta.handle?.titolo

export default function Briciole() {
  const titoli = useMatches().map(titolo).filter(Boolean)
  return <nav aria-label="Percorso">{titoli.join(' › ')}</nav>
}
```

## Ricaricare i loader con useRevalidator {#rr-revalidator}
sintassi: const { revalidate, state } = useRevalidator()
cosa: `revalidate()` rilancia tutti i loader attivi: utile per un pulsante «Aggiorna» o dopo un evento esterno, come un messaggio di un WebSocket.
cerca: useRevalidator revalidate ricarica loader aggiorna dati pulsante websocket react router
livello: medio

```jsx
import { useRevalidator } from 'react-router'

export default function Aggiorna() {
  const { revalidate, state } = useRevalidator()
  return <button disabled={state === 'loading'} onClick={() => revalidate()}>Aggiorna</button>
}
```

## Segmenti opzionali e jolly nel path {#rr-path-speciali}
sintassi: path="/contatti/:id?"  ·  path="/file/*"
cosa: Il punto interrogativo rende opzionale un segmento; l’asterisco prende tutto il resto dell’indirizzo e lo mette in `params['*']`.
cerca: parametro opzionale splat asterisco catch-all path matchPath params segmento react router
livello: medio
prova: esegui

```js
import { matchPath } from 'react-router'

console.log(matchPath('/contatti/:id?', '/contatti')?.params)
console.log(matchPath('/contatti/:id?', '/contatti/3')?.params)
console.log(matchPath({ path: '/file/*' }, '/file/documenti/cv.pdf')?.params['*'])
```

```uscita
{ id: undefined }
{ id: '3' }
documenti/cv.pdf
```

## Costruire un indirizzo con generatePath {#rr-generate-path}
sintassi: generatePath('/contatti/:id', { id: 7 })
cosa: `generatePath` riempie i segmenti dinamici di un percorso con i valori: eviti di concatenare testo a mano e di sbagliare un parametro.
cerca: generatePath percorso parametri link costruire url dinamico segmento react router
livello: base
prova: esegui

```js
import { generatePath } from 'react-router'

console.log(generatePath('/contatti/:id/modifica', { id: 7 }))
```

```uscita
/contatti/7/modifica
```

## Filtrare un elenco con un form GET {#rr-form-get}
sintassi: <Form method="get"> → /pagina?campo=valore
cosa: Un `Form` con `method="get"` non chiama una `action`: porta i campi nell’indirizzo e il `loader` della rotta li legge da `request.url`. Il filtro resta condivisibile.
cerca: form get filtri parametri ricerca url loader searchParams request.url react router ricerca
livello: medio
vedi: react.router-search-params

```jsx
import { Form, useLoaderData } from 'react-router'

export const loader = ({ request }) => ({ q: new URL(request.url).searchParams.get('q') ?? '' })

export default function Ricerca() {
  const { q } = useLoaderData()
  return (
    <Form method="get">
      <input name="q" defaultValue={q} aria-label="Cerca" />
      <button>Cerca</button>
    </Form>
  )
}
```

## Le tre modalità di React Router 7 {#rr-modalita}
sintassi: dichiarativa · dati · framework (routes.ts)
cosa: Con `BrowserRouter` usi `Routes` e gli hook (dichiarativa); con `createBrowserRouter` ottieni loader e action (dati); con `routes.ts` e il plugin per Vite anche il rendering sul server (framework).
cerca: modalità declarative data framework routes.ts react router 7 remix vite plugin differenze
livello: medio
prova: doc

Il file `routes.ts` della modalità framework elenca le rotte con le funzioni `index` e `route`.

```ts
import { type RouteConfig, index, route } from '@react-router/dev/routes'

export default [
  index('./pagine/rubrica.tsx'),
  route('contatti/:id', './pagine/contatto.tsx'),
] satisfies RouteConfig
```
