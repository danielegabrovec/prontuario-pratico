---
argomento: routing
titolo: Routing con React Router
intro: Più pagine in una sola app con React Router 7: rotte, collegamenti, parametri, rotte annidate e loader.
---

## Installare React Router {#router-installa}
sintassi: npm install react-router
cosa: Dalla versione 7 tutto sta nel pacchetto `react-router`: componenti, hook e `createBrowserRouter`; `react-router-dom` esiste solo per compatibilità.
cerca: react-router install npm react-router-dom versione 7 pacchetto routing
livello: base
prova: fermo

```bash
npm install react-router
```

## Collegare l’app all’indirizzo del browser {#router-browser}
sintassi: <BrowserRouter><App /></BrowserRouter>
cosa: `BrowserRouter` fa leggere a React gli indirizzi della barra del browser e li tiene aggiornati senza ricaricare la pagina.
cerca: BrowserRouter react-router wrapper main.jsx history indirizzo browser avvio
livello: base

Mettilo una volta sola, attorno a tutta l’app.

```jsx prepara
// file: App.jsx
export default function App() {
  return <h1>Rubrica</h1>
}
```

```jsx
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
)
```

## Abbinare un indirizzo a una pagina {#router-rotte}
sintassi: <Routes><Route path="/info" element={<Info />} /></Routes>
cosa: `Routes` sceglie la prima `Route` il cui `path` corrisponde all’indirizzo e disegna il suo `element`.
cerca: Routes Route path element rotte pagina indirizzo react-router abbinare
concetto: web.routing
livello: base
vedi: react.router-404

```jsx
import { Route, Routes } from 'react-router'

const Contatti = () => <p>Elenco dei contatti</p>
const Info = () => <p>Informazioni</p>

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Contatti />} />
      <Route path="/info" element={<Info />} />
    </Routes>
  )
}
```

## Definire le rotte con createBrowserRouter {#router-crea-browser}
sintassi: createBrowserRouter([{ path, element }])
cosa: Il router «a dati» descrive le rotte con un array di oggetti e si passa a `RouterProvider`: è la forma che supporta loader e azioni.
cerca: createBrowserRouter RouterProvider data router oggetti rotte react-router dom loader
livello: medio
vedi: react.router-loader

In React Router 7 `RouterProvider` per il browser si importa da `react-router/dom`.

```jsx
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'

const router = createBrowserRouter([
  { path: '/', element: <p>Contatti</p> },
  { path: '/info', element: <p>Info</p> },
])

createRoot(document.getElementById('root')).render(<RouterProvider router={router} />)
```

## Collegare due pagine con Link {#router-link}
sintassi: <Link to="/percorso">Testo</Link>
cosa: `Link` cambia pagina senza ricaricare l’app: usalo al posto di `<a href>` per i collegamenti interni.
cerca: Link to collegamento a href interno navigazione react-router senza ricaricare
concetto: web.link
livello: base

Per i siti esterni usa un normale elemento `a`.

```jsx
import { Link } from 'react-router'

export default function Menu() {
  return (
    <nav>
      <Link to="/">Contatti</Link>
      <Link to="/contatti/3">Marco Conti</Link>
    </nav>
  )
}
```

## Evidenziare il collegamento della pagina aperta {#router-navlink}
sintassi: <NavLink to="/" end className={({ isActive }) => …}>
cosa: `NavLink` sa se punta alla pagina attuale: aggiunge da solo la classe `active` e `aria-current`, oppure ti passa `isActive` per decidere tu.
cerca: NavLink isActive classe attiva menu evidenziare pagina corrente aria-current end
livello: base

Con `to="/"` aggiungi `end`, altrimenti risulta attivo su ogni pagina.

```jsx
import { NavLink } from 'react-router'

export default function Menu() {
  return (
    <nav>
      <NavLink to="/" end className={({ isActive }) => (isActive ? 'attiva' : undefined)}>
        Contatti
      </NavLink>
      <NavLink to="/info">Info</NavLink>
    </nav>
  )
}
```

## Leggere un parametro dall’indirizzo {#router-params}
sintassi: const { id } = useParams()
cosa: `useParams` restituisce i valori dei segmenti dinamici del `path` (`:id`): sono sempre testo.
cerca: useParams parametro id indirizzo segmento dinamico :id rotta dettaglio react-router
concetto: web.rotta-parametro
livello: base

Se ti serve un numero, converti con `Number(id)`.

```jsx
import { useParams } from 'react-router'

// <Route path="/contatti/:id" element={<Dettaglio />} />
export default function Dettaglio() {
  const { id } = useParams()
  return <p>Contatto numero {id}</p>
}
```

## Leggere più parametri insieme {#router-params-piu}
sintassi: path="/gruppi/:gruppo/contatti/:id"
cosa: Un `path` può avere più segmenti dinamici: `useParams` li restituisce tutti nello stesso oggetto, con il nome che hai scelto.
cerca: più parametri useParams gruppo id path multipli segmenti dinamici rotta
livello: medio

```jsx
import { useParams } from 'react-router'

// <Route path="/gruppi/:gruppo/contatti/:id" element={<Scheda />} />
export default function Scheda() {
  const { gruppo, id } = useParams()
  return <p>{gruppo}: contatto {id}</p>
}
```

## Cambiare pagina dal codice {#router-navigate}
sintassi: const vaiA = useNavigate(); vaiA('/percorso')
cosa: `useNavigate` restituisce una funzione per cambiare pagina dopo un’azione, per esempio un salvataggio; `vaiA(-1)` torna indietro.
cerca: useNavigate navigate redirect dopo salvataggio cambiare pagina codice indietro replace
concetto: web.naviga-codice
livello: base

Con `{ replace: true }` la pagina nuova prende il posto di quella attuale nella cronologia.

```jsx
import { useNavigate } from 'react-router'

export default function Salva() {
  const vaiA = useNavigate()
  function salva() {
    // …salvataggio…
    vaiA('/', { replace: true })
  }
  return <button onClick={salva}>Salva</button>
}
```

## Reindirizzare con il componente Navigate {#router-navigate-componente}
sintassi: <Navigate to="/percorso" replace />
cosa: `Navigate` manda subito a un’altra pagina quando viene disegnato: va bene per vecchi indirizzi o per chi non ha il permesso.
cerca: Navigate redirect reindirizzare vecchio indirizzo componente replace rotta
concetto: web.reindirizza
livello: medio
vedi: react.router-protette, react.router-navigate

Per le azioni dell’utente, come un clic, usa `useNavigate`.

```jsx
import { Navigate } from 'react-router'

export default function VecchiaRubrica() {
  return <Navigate to="/contatti" replace />
}
```

## Leggere e scrivere i parametri di ricerca {#router-search-params}
sintassi: const [parametri, setParametri] = useSearchParams()
cosa: `useSearchParams` legge e cambia la parte dopo il punto interrogativo (`?gruppo=Amici`): filtri e ordinamenti restano nell’indirizzo.
cerca: useSearchParams query string filtro ricerca parametri indirizzo ? get set
concetto: rete.parametri-query
livello: medio

Un filtro nell’indirizzo si può condividere e sopravvive al ricaricamento.

```jsx
import { useSearchParams } from 'react-router'

export default function Filtro() {
  const [parametri, setParametri] = useSearchParams()
  const gruppo = parametri.get('gruppo') ?? 'Tutti'
  return (
    <button onClick={() => setParametri({ gruppo: 'Amici' })}>
      Gruppo: {gruppo}
    </button>
  )
}
```

## Condividere una cornice fra più pagine {#router-annidate}
sintassi: <Route element={<Cornice />}>…</Route>  +  <Outlet />
cosa: Una rotta senza `path` fa da cornice per le rotte che contiene: `Outlet` è il punto dove compare la pagina scelta.
cerca: Outlet layout rotte annidate cornice nested routes intestazione comune
livello: medio

```jsx
import { Outlet, Route, Routes } from 'react-router'

const Cornice = () => <main><h1>Rubrica</h1><Outlet /></main>

export default function App() {
  return (
    <Routes>
      <Route element={<Cornice />}>
        <Route path="/" element={<p>Elenco</p>} />
        <Route path="/info" element={<p>Info</p>} />
      </Route>
    </Routes>
  )
}
```

## Mostrare una pagina predefinita con index {#router-indice}
sintassi: <Route index element={…} />
cosa: La rotta `index` si disegna dentro `Outlet` quando l’indirizzo è quello del genitore: per esempio «Scegli un contatto» su `/contatti`.
cerca: index route rotta predefinita Outlet genitore annidata pagina iniziale
livello: medio

```jsx
import { Outlet, Route, Routes } from 'react-router'

const Contatti = () => <section><h2>Contatti</h2><Outlet /></section>
const Dettaglio = () => <p>Dettaglio</p>

export default function App() {
  return (
    <Routes>
      <Route path="/contatti" element={<Contatti />}>
        <Route index element={<p>Scegli un contatto</p>} />
        <Route path=":id" element={<Dettaglio />} />
      </Route>
    </Routes>
  )
}
```

## Mostrare una pagina per gli indirizzi sconosciuti {#router-404}
sintassi: <Route path="*" element={<NonTrovata />} />
cosa: Il `path` con l’asterisco corrisponde a qualsiasi indirizzo: mettilo alla fine e diventa la pagina «non trovata».
cerca: 404 not found asterisco catch-all pagina non trovata path star rotta sconosciuta
concetto: web.pagina-non-trovata
livello: base

```jsx
import { Link, Route, Routes } from 'react-router'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<p>Contatti</p>} />
      <Route path="*" element={<p>Pagina non trovata. <Link to="/">Torna alla rubrica</Link></p>} />
    </Routes>
  )
}
```

## Caricare i dati prima di disegnare la pagina {#router-loader}
sintassi: { path, loader: funzione, element }  ·  useLoaderData()
cosa: Un `loader` è una funzione asincrona che il router esegue prima di mostrare la rotta: il componente legge il risultato con `useLoaderData`.
cerca: loader useLoaderData data router caricamento dati rotta params fetch createBrowserRouter
livello: avanzato

Serve il router «a dati» (`createBrowserRouter`): con `BrowserRouter` i loader non funzionano.

```jsx
import { createBrowserRouter, useLoaderData } from 'react-router'

async function caricaContatto({ params }) {
  const r = await fetch(`/api/contatti/${params.id}`)
  return r.json()
}

function Dettaglio() {
  const contatto = useLoaderData()
  return <p>{contatto.nome}</p>
}

export const router = createBrowserRouter([
  { path: '/contatti/:id', loader: caricaContatto, element: <Dettaglio /> },
])
```

## Conoscere l’indirizzo attuale con useLocation {#router-location}
sintassi: const { pathname, search, state } = useLocation()
cosa: `useLocation` restituisce l’indirizzo corrente: il percorso (`pathname`), la parte dopo `?` (`search`) e lo `state` passato dalla navigazione.
cerca: useLocation pathname search hash indirizzo attuale percorso corrente location
livello: base

```jsx
import { useLocation } from 'react-router'

export default function Percorso() {
  const { pathname, search } = useLocation()
  return <p>Sei in {pathname}{search}</p>
}
```

## Passare dati a un’altra pagina con lo state {#router-state}
sintassi: vaiA('/nuovo', { state: { … } })
cosa: Con l’opzione `state` porti un piccolo dato alla pagina di destinazione, che lo legge in `useLocation().state`, senza metterlo nell’indirizzo.
cerca: navigate state location state passare dati pagina successiva cronologia valore
livello: avanzato

Lo `state` si perde se l’utente apre l’indirizzo in una scheda nuova: non metterci dati indispensabili.

```jsx
import { useLocation, useNavigate } from 'react-router'

export function Lista() {
  const vaiA = useNavigate()
  return <button onClick={() => vaiA('/nuovo', { state: { gruppo: 'Amici' } })}>Nuovo amico</button>
}

export function Nuovo() {
  const { state } = useLocation()
  return <p>Gruppo: {state?.gruppo ?? 'Nessuno'}</p>
}
```

## Proteggere un gruppo di pagine {#router-protette}
sintassi: if (!utente) return <Navigate to="/accedi" replace />
cosa: Una rotta di layout controlla l’accesso: se manca l’utente reindirizza, altrimenti disegna `Outlet` con le pagine protette.
cerca: rotte protette autenticazione login accesso privato layout Navigate Outlet permessi
livello: avanzato
vedi: react.router-navigate-componente, react.router-annidate

Usala come `<Route element={<AreaPrivata utente={utente} />}>` attorno alle rotte private. Il controllo vero dei permessi resta sul server.

```jsx
import { Navigate, Outlet } from 'react-router'

export default function AreaPrivata({ utente }) {
  if (!utente) return <Navigate to="/accedi" replace />
  return <Outlet />
}
```
