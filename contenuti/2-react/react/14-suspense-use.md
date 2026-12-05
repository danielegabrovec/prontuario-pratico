---
argomento: suspense-use
titolo: Suspense e use
intro: Mostrare un’attesa mentre qualcosa non è pronto e leggere promesse e contesti con use.
---

## Mostrare un’attesa con Suspense {#suspense-base}
sintassi: <Suspense fallback={<Attesa />}>…</Suspense>
cosa: Se un figlio non è pronto (dati con `use`, componente `lazy`), `Suspense` mostra il `fallback` al suo posto e il resto della pagina resta visibile.
cerca: Suspense fallback attesa caricamento skeleton sospeso loading boundary
concetto: web.caricamento
livello: medio
vedi: react.lazy-componente, react.use-promessa

Il fallback sostituisce solo il contenuto dentro il `Suspense`, non l’intera pagina.

```jsx
import { Suspense, use } from 'react'

const promessa = fetch('/api/contatti').then((r) => r.json())

const Elenco = () => <ul>{use(promessa).map((c) => <li key={c.id}>{c.nome}</li>)}</ul>

export default function App() {
  return (
    <>
      <h1>Rubrica</h1>
      <Suspense fallback={<p>Carico…</p>}><Elenco /></Suspense>
    </>
  )
}
```

## Annidare più confini di Suspense {#suspense-annidati}
sintassi: <Suspense fallback={A}><Parte1 /><Suspense fallback={B}>…
cosa: Ogni `Suspense` ha il suo fallback: le parti pronte compaiono subito e quelle lente si riempiono dopo, senza bloccare le altre.
cerca: Suspense annidati nested boundary fallback più livelli parti indipendenti
livello: medio

Un confine per ogni parte che può attendere: più confini, meno attese visibili tutte insieme.

```jsx prepara
const cache = new Map()

function leggi(url) {
  if (!cache.has(url)) cache.set(url, fetch(url).then((r) => r.json()))
  return cache.get(url)
}
```

```jsx
import { Suspense, use } from 'react'

const Profilo = () => <h2>{use(leggi('/api/profilo')).nome}</h2>
const Messaggi = () => <p>{use(leggi('/api/messaggi')).length} messaggi</p>

export default function Pagina() {
  return (
    <Suspense fallback={<p>Carico la pagina…</p>}>
      <Profilo />
      <Suspense fallback={<p>Carico i messaggi…</p>}><Messaggi /></Suspense>
    </Suspense>
  )
}
```

## Ripartire dal fallback cambiando la key {#suspense-chiave}
sintassi: <Suspense key={id} fallback={…}>
cosa: Con una `key` che cambia, il confine si ricrea e mostra di nuovo il fallback: utile quando ogni contatto deve avere la sua attesa.
cerca: Suspense key reset fallback ricreare confine cambio pagina id
livello: avanzato
vedi: react.stato-key-azzera, react.transizione-sospesa

```jsx prepara
const cache = new Map()

function leggi(url) {
  if (!cache.has(url)) cache.set(url, fetch(url).then((r) => r.json()))
  return cache.get(url)
}
```

```jsx
import { Suspense, use } from 'react'

const Dettaglio = ({ id }) => <p>{use(leggi(`/api/contatti/${id}`)).nome}</p>

export default function Scheda({ id = 1 }) {
  return (
    <Suspense key={id} fallback={<p>Carico il contatto…</p>}>
      <Dettaglio id={id} />
    </Suspense>
  )
}
```

## Tenere il vecchio risultato con useDeferredValue {#suspense-differito}
sintassi: const differito = useDeferredValue(testo)
cosa: Passa al componente che sospende il valore differito: finché i nuovi dati arrivano resta visibile il risultato di prima, senza fallback.
cerca: Suspense useDeferredValue ricerca risultato vecchio fallback evitare lampeggio
livello: avanzato
vedi: react.valore-differito

```jsx prepara
const cache = new Map()

function leggi(url) {
  if (!cache.has(url)) cache.set(url, fetch(url).then((r) => r.json()))
  return cache.get(url)
}
```

```jsx
import { Suspense, use, useDeferredValue, useState } from 'react'

const Risultati = ({ testo }) => <p>{use(leggi(`/api/cerca?q=${testo}`)).length} trovati</p>

export default function Ricerca() {
  const [testo, setTesto] = useState('')
  const differito = useDeferredValue(testo)
  return (
    <>
      <input value={testo} onChange={(e) => setTesto(e.target.value)} />
      <Suspense fallback={<p>Cerco…</p>}><Risultati testo={differito} /></Suspense>
    </>
  )
}
```

## Usare uno scheletro come fallback {#suspense-scheletro}
sintassi: <Suspense fallback={<Scheletro />}>
cosa: Un fallback che ha le dimensioni del contenuto finale evita che la pagina «salti» quando i dati arrivano.
cerca: scheletro skeleton placeholder fallback layout shift salto altezza
livello: medio

Segna lo scheletro con `aria-busy="true"` per le tecnologie assistive.

```jsx
import { Suspense, use } from 'react'

const promessa = fetch('/api/contatti').then((r) => r.json())

const Scheletro = () => <div aria-busy="true" style={{ height: 120, background: '#eee' }} />
const Elenco = () => <ul>{use(promessa).map((c) => <li key={c.id}>{c.nome}</li>)}</ul>

export default function App() {
  return <Suspense fallback={<Scheletro />}><Elenco /></Suspense>
}
```

## Leggere una promessa con use {#use-promessa}
sintassi: const valore = use(promessa)
cosa: `use(promessa)` restituisce il valore quando la promessa è risolta; finché non lo è, sospende il componente e il `Suspense` più vicino mostra il fallback.
cerca: use promise React 19 promessa leggere valore sospende hook async
livello: medio
vedi: react.use-promessa-stabile, react.use-try

Passa la promessa come prop o creala una volta sola: non crearla a ogni disegno.

```jsx
import { Suspense, use, useState } from 'react'

const carica = () => fetch('/api/contatti').then((r) => r.json())

function Elenco({ promessa }) {
  const lista = use(promessa)
  return <p>{lista.length} contatti</p>
}

export default function Gruppi() {
  const [promessa] = useState(carica)
  return <Suspense fallback={<p>Carico…</p>}><Elenco promessa={promessa} /></Suspense>
}
```

## Tenere stabile la promessa con una cache {#use-promessa-stabile}
sintassi: function leggi(url) { …cache.get(url) }
cosa: Una promessa nuova a ogni disegno fa ripartire l’attesa all’infinito: una piccola `Map` restituisce sempre la stessa promessa per lo stesso indirizzo.
cerca: cache promessa stabile Map use nuova ogni render loop infinito fetch memoria
livello: avanzato
vedi: react.use-promessa

Per un’app vera usa una libreria con cache (TanStack Query, SWR) o il caricamento del framework.

```jsx
const cache = new Map()

export function leggi(url) {
  if (!cache.has(url)) {
    cache.set(url, fetch(url).then((r) => r.json()))
  }
  return cache.get(url)
}
```

## Leggere una promessa e un contesto con use {#use-cosa-legge}
sintassi: use(promessa)  ·  use(Contesto)
cosa: `use` accetta una promessa o un contesto: nel secondo caso fa quello che fa `useContext`, ma con meno limiti sul punto in cui lo chiami.
cerca: use promessa contesto useContext differenza hook leggere risorsa
livello: avanzato
vedi: react.contesto-use

```jsx
import { createContext, use } from 'react'

const Lingua = createContext('it')
const dati = Promise.resolve({ nome: 'Anna Bianchi' })

export function Saluto() {
  const lingua = use(Lingua)
  const contatto = use(dati)
  return <p>{lingua}: {contatto.nome}</p>
}
```

## Chiamare use dentro un if {#use-condizionale}
sintassi: if (condizione) { const valore = use(risorsa) }
cosa: A differenza degli altri hook, `use` può stare dopo un `return` anticipato, dentro un `if` o un ciclo.
cerca: use condizionale if ciclo return anticipato regole hook eccezione
livello: medio
vedi: react.hook-regole, react.contesto-use

```jsx
import { use } from 'react'

export function Dettaglio({ promessa, mostra }) {
  if (!mostra) return null
  const contatto = use(promessa)
  return <p>{contatto.nome}</p>
}
```

## Gestire l’errore di una promessa con use {#use-try}
sintassi: use(promessa.catch(() => valore))
cosa: `use` non funziona dentro `try`/`catch`: se la promessa viene rifiutata l’errore sale al più vicino error boundary, oppure la gestisci prima con `.catch`.
cerca: use try catch promessa rifiutata errore reject error boundary gestire
livello: avanzato
vedi: react.errori-boundary-classe

Chiama `.catch` quando crei la promessa, fuori dal componente: se lo fai nel componente ne crei una nuova a ogni disegno.

```jsx
import { use } from 'react'

const sicura = fetch('/api/contatti')
  .then((r) => r.json())
  .catch(() => [])

export default function Elenco() {
  const lista = use(sicura)
  return <p>{lista.length} contatti</p>
}
```

## Aggiornare i dati senza far riapparire il fallback {#transizione-sospesa}
sintassi: startTransition(() => setPromessa(carica(…)))
cosa: Se cambi la promessa dentro `startTransition`, React tiene la schermata vecchia finché la nuova non è pronta, invece di tornare al fallback.
cerca: startTransition Suspense transizione fallback evitare nuova promessa aggiornare dati
livello: avanzato
vedi: react.transizione-lista, react.suspense-base

```jsx
import { Suspense, startTransition, use, useState } from 'react'

const carica = (gruppo) => fetch(`/api/contatti?gruppo=${gruppo}`).then((r) => r.json())
const Elenco = ({ promessa }) => <p>{use(promessa).length} contatti</p>

export default function Gruppi() {
  const [promessa, setPromessa] = useState(() => carica('Amici'))
  const scegli = (gruppo) => startTransition(() => setPromessa(carica(gruppo)))
  return (
    <>
      <button onClick={() => scegli('Lavoro')}>Lavoro</button>
      <Suspense fallback={<p>Carico…</p>}><Elenco promessa={promessa} /></Suspense>
    </>
  )
}
```

## Segnalare che l’aggiornamento è in corso {#transizione-in-corso}
sintassi: const [inCorso, avvia] = useTransition()
cosa: Con `useTransition` ottieni anche `inCorso`: finché è vero mostri un indicatore leggero (testo attenuato, un cerchio) e non il fallback intero.
cerca: useTransition isPending indicatore attesa opacità aggiornamento in corso Suspense
livello: avanzato
vedi: react.transizione-sospesa

```jsx
import { Suspense, use, useState, useTransition } from 'react'

const carica = (gruppo) => fetch(`/api/contatti?gruppo=${gruppo}`).then((r) => r.json())
const Elenco = ({ promessa }) => <p>{use(promessa).length} contatti</p>

export default function Gruppi() {
  const [promessa, setPromessa] = useState(() => carica('Amici'))
  const [inCorso, avvia] = useTransition()
  return (
    <div style={{ opacity: inCorso ? 0.5 : 1 }}>
      <button onClick={() => avvia(() => setPromessa(carica('Lavoro')))}>Lavoro</button>
      <Suspense fallback={<p>Carico…</p>}><Elenco promessa={promessa} /></Suspense>
    </div>
  )
}
```
