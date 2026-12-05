---
argomento: hook-personali
titolo: Hook e hook personali
intro: Le regole degli hook, come estrarre la logica in un hook tuo e alcuni hook pronti da copiare.
---

## Le regole degli hook {#hook-regole}
sintassi: const [valore, setValore] = useState(iniziale)  // sempre in cima
cosa: Chiama gli hook solo al livello più alto di un componente o di un altro hook, mai dentro `if`, cicli, funzioni annidate o dopo un `return`.
cerca: rules-of-hooks regole ordine invalid-hook-call rendered more hooks if ciclo
livello: base
prova: esegui
vedi: react.hook-lista

React riconosce gli hook dall’ordine delle chiamate: l’ordine deve essere uguale a ogni disegno.

```jsx
import { useState } from 'react'

export default function Scheda({ id = 1 }) {
  // Prima tutti gli hook, sempre nello stesso ordine
  const [aperta, setAperta] = useState(false)
  // Sbagliato: if (id) { const [x, setX] = useState(0) }
  if (!id) return null
  return <button onClick={() => setAperta(!aperta)}>{aperta ? 'Aperta' : 'Chiusa'}</button>
}
```

## Usare lo stato per ogni elemento di una lista {#hook-lista}
sintassi: function Riga() { const [x, setX] = useState() }
cosa: Non puoi chiamare un hook dentro `map`: sposta la riga in un componente, e ogni riga avrà il suo stato.
cerca: hook dentro map ciclo lista stato per riga componente figlio
livello: medio
prova: esegui
vedi: react.hook-regole, react.stato-istanze

```jsx
import { useState } from 'react'

function Riga({ nome }) {
  const [scelto, setScelto] = useState(false)
  return <li onClick={() => setScelto(!scelto)}>{scelto ? '[x]' : '[ ]'} {nome}</li>
}

export default function Elenco() {
  const nomi = ['Anna Bianchi', 'Marco Conti']
  // Sbagliato: chiamare useState dentro nomi.map(...)
  return <ul>{nomi.map((n) => <Riga key={n} nome={n} />)}</ul>
}
```

## Estrarre la logica in un hook personale {#hook-estrai}
sintassi: function useNome(parametri) { … return valori }
cosa: Un hook personale è una funzione che comincia con `use` e chiama altri hook: sposti lì la logica e la riusi in più componenti.
cerca: custom hook personalizzato estrarre logica riusare use prefisso
concetto: web.hook-personale
livello: base
prova: esegui

Il prefisso `use` fa riconoscere l’hook agli strumenti di controllo: non toglierlo.

```jsx
import { useState } from 'react'

function useInterruttore(iniziale = false) {
  const [acceso, setAcceso] = useState(iniziale)
  return { acceso, cambia: () => setAcceso((a) => !a) }
}

export default function Luce() {
  const { acceso, cambia } = useInterruttore()
  return <button onClick={cambia}>{acceso ? 'Accesa' : 'Spenta'}</button>
}
```

## Restituire un oggetto da un hook {#hook-ritorno}
sintassi: return { valore, azione }  ·  return [valore, azione]
cosa: Un oggetto si legge dal nome dei campi e ne puoi prendere solo alcuni; un array, come quello di `useState`, lascia scegliere i nomi ma conta l’ordine.
cerca: hook restituisce array oggetto destrutturare ritorno nomi valori
livello: medio
prova: esegui

In TypeScript un array con tipi diversi va dichiarato come tupla; con l’oggetto il problema non c’è.

```jsx
import { useState } from 'react'

function useConteggio(iniziale = 0) {
  const [n, setN] = useState(iniziale)
  return { n, piu: () => setN((x) => x + 1), zero: () => setN(0) }
}

export default function Pulsanti() {
  const { n, piu, zero } = useConteggio()
  return <p><button onClick={piu}>{n}</button> <button onClick={zero}>Azzera</button></p>
}
```

## Ogni uso di un hook ha il suo stato {#hook-stato-separato}
cosa: Due componenti che chiamano lo stesso hook non condividono lo stato: ognuno ne ha una copia. Per condividerlo servono il contesto o uno store.
cerca: hook condividere stato copia indipendente due componenti stesso hook
livello: medio
prova: esegui
vedi: react.stato-solleva, react.contesto-crea

```jsx
import { useState } from 'react'

function useConteggio() {
  const [n, setN] = useState(0)
  return { n, piu: () => setN((x) => x + 1) }
}

function Pulsante({ nome }) {
  const { n, piu } = useConteggio()
  return <button onClick={piu}>{nome} {n}</button>
}

export default function App() {
  return <><Pulsante nome="A" /><Pulsante nome="B" /></>
}
```

## Salvare un valore nel browser: useLocalStorage {#hook-localstorage}
sintassi: const [valore, setValore] = useLocalStorage(chiave, iniziale)
cosa: Un hook che si usa come `useState` ma legge il valore da `localStorage` all’avvio e lo riscrive a ogni cambiamento.
cerca: useLocalStorage localStorage salvare persistente browser JSON chiave hook
concetto: web.salva-locale
livello: base
vedi: react.stato-iniziale-pigro

Il valore passa da `JSON.stringify`, quindi puoi salvare anche oggetti e array.

```jsx
import { useEffect, useState } from 'react'

export function useLocalStorage(chiave, iniziale) {
  const [valore, setValore] = useState(() => {
    const salvato = localStorage.getItem(chiave)
    return salvato === null ? iniziale : JSON.parse(salvato)
  })
  useEffect(() => {
    localStorage.setItem(chiave, JSON.stringify(valore))
  }, [chiave, valore])
  return [valore, setValore]
}
```

## Caricare dati con annullamento: useFetch {#hook-fetch}
sintassi: const { dati, errore } = useFetch(url)
cosa: Un hook che scarica un indirizzo, ricarica se cambia `url` e annulla la richiesta in corso nella pulizia dell’effetto.
cerca: useFetch fetch AbortController hook richiesta dati url annullare
concetto: web.richiesta-dati
livello: base
vedi: react.effetto-abort, react.dati-fetch-stati

Se `dati` e `errore` sono entrambi `null`, la richiesta è ancora in corso.

```jsx
import { useEffect, useState } from 'react'

export function useFetch(url) {
  const [stato, setStato] = useState({ dati: null, errore: null })
  useEffect(() => {
    const controllo = new AbortController()
    fetch(url, { signal: controllo.signal })
      .then((r) => r.json())
      .then((dati) => setStato({ dati, errore: null }))
      .catch((errore) => errore.name !== 'AbortError' && setStato({ dati: null, errore }))
    return () => controllo.abort()
  }, [url])
  return stato
}
```

## Ritardare un valore: useDebounce {#hook-debounce}
sintassi: const ritardato = useDebounce(valore, ritardo)
cosa: Restituisce il valore solo dopo che è rimasto fermo per `ritardo` millisecondi: utile per non cercare a ogni tasto premuto.
cerca: debounce useDebounce ritardo ricerca digitazione timeout attesa
livello: base

Usa il valore ritardato per la richiesta e quello normale per la casella di testo.

```jsx
import { useEffect, useState } from 'react'

export function useDebounce(valore, ritardo = 300) {
  const [ritardato, setRitardato] = useState(valore)
  useEffect(() => {
    const id = setTimeout(() => setRitardato(valore), ritardo)
    return () => clearTimeout(id)
  }, [valore, ritardo])
  return ritardato
}
```

## Sapere se una media query è vera: useMediaQuery {#hook-media-query}
sintassi: const stretto = useMediaQuery('(max-width: 600px)')
cosa: Un hook che segue `window.matchMedia` e ridisegna il componente quando la media query diventa vera o falsa.
cerca: media query matchMedia responsive schermo largo stretto dark mode hook
concetto: web.media-query
livello: medio
vedi: react.effetto-store-esterno

Il terzo argomento è il valore usato nel disegno sul server, dove `window` non esiste.

```jsx
import { useCallback, useSyncExternalStore } from 'react'

export function useMediaQuery(query) {
  const iscrivi = useCallback((avvisa) => {
    const lista = window.matchMedia(query)
    lista.addEventListener('change', avvisa)
    return () => lista.removeEventListener('change', avvisa)
  }, [query])
  return useSyncExternalStore(iscrivi, () => window.matchMedia(query).matches, () => false)
}
```

## Ricordare il valore del disegno precedente {#hook-precedente}
sintassi: const prima = usePrecedente(valore)
cosa: Un ref aggiornato in un effetto conserva il valore dell’ultimo disegno: leggendolo durante il disegno ottieni quello di prima.
cerca: usePrevious usePrecedente valore precedente ref confronto prima
livello: medio
prova: esegui
vedi: react.ref-no-render

```jsx
import { useEffect, useRef, useState } from 'react'

function usePrecedente(valore) {
  const ref = useRef(undefined)
  useEffect(() => {
    ref.current = valore
  }, [valore])
  return ref.current
}

export default function Variazione() {
  const [n, setN] = useState(0)
  const prima = usePrecedente(n)
  return <button onClick={() => setN(n + 1)}>Ora {n}, prima {prima}</button>
}
```

## Eseguire una funzione a intervalli: useIntervallo {#hook-intervallo}
sintassi: useIntervallo(funzione, ms)
cosa: Il timer parte una volta sola per ogni `ms`, ma chiama sempre la versione più recente di `funzione`, che il ref tiene aggiornata.
cerca: useInterval setInterval hook timer callback recente stale closure
livello: medio
vedi: react.effetto-timer, react.effetto-evento

Con React 19.2 puoi ottenere lo stesso risultato con `useEffectEvent`.

```jsx
import { useEffect, useRef } from 'react'

export function useIntervallo(funzione, ms) {
  const recente = useRef(funzione)
  useEffect(() => {
    recente.current = funzione
  })
  useEffect(() => {
    const id = setInterval(() => recente.current(), ms)
    return () => clearInterval(id)
  }, [ms])
}
```

## Creare uno store esterno minimo {#hook-store-crea}
sintassi: { leggi, iscrivi, incrementa }
cosa: Uno store esterno è un oggetto con la lettura del valore e un modo per iscriversi ai cambiamenti: è ciò che `useSyncExternalStore` si aspetta.
cerca: store esterno subscribe snapshot ascoltatori Set stato globale senza libreria
livello: avanzato
vedi: react.hook-store-usa

`iscrivi` riceve una funzione da chiamare a ogni cambio e restituisce quella che annulla l’iscrizione.

```jsx
let conto = 0
const ascoltatori = new Set()

export const store = {
  leggi: () => conto,
  iscrivi(f) {
    ascoltatori.add(f)
    return () => ascoltatori.delete(f)
  },
  incrementa() {
    conto += 1
    ascoltatori.forEach((f) => f())
  },
}
```

## Leggere uno store con useSyncExternalStore {#hook-store-usa}
sintassi: useSyncExternalStore(iscrivi, leggi, leggiServer)
cosa: Passa a `useSyncExternalStore` le funzioni dello store: il componente si ridisegna a ogni cambio, in tutti i componenti che lo usano.
cerca: useSyncExternalStore store globale condiviso snapshot subscribe leggere
livello: medio
prova: esegui
vedi: react.hook-store-crea

Lo snapshot deve essere lo stesso valore finché i dati non cambiano: restituire ogni volta un oggetto nuovo causa un ciclo infinito.

```jsx prepara
let conto = 0
const ascoltatori = new Set()

const store = {
  leggi: () => conto,
  iscrivi(f) {
    ascoltatori.add(f)
    return () => ascoltatori.delete(f)
  },
  incrementa() {
    conto += 1
    ascoltatori.forEach((f) => f())
  },
}
```

```jsx
import { useSyncExternalStore } from 'react'

export default function Globale() {
  const n = useSyncExternalStore(store.iscrivi, store.leggi, store.leggi)
  return <button onClick={store.incrementa}>Clic: {n}</button>
}
```

## Generare un id unico e stabile con useId {#hook-useid}
sintassi: const id = useId()
cosa: `useId` dà lo stesso id sul server e nel browser, e un id diverso a ogni copia del componente: serve per `id` e per gli attributi `aria-*`.
cerca: useId id univoco aria-labelledby SSR idratazione hydration mismatch Math.random contatore
livello: base
prova: esegui
vedi: react.form-etichetta-id, react.hook-useid-piu

Con `Math.random()` o un contatore server e browser genererebbero id diversi e React segnala un errore di idratazione.

```jsx
import { useId } from 'react'

export default function Sezione({ titolo = 'Contatti' }) {
  const id = useId()
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>{titolo}</h2>
      <p>Anna Bianchi, Marco Conti</p>
    </section>
  )
}
```

## Ricavare più identificatori da un solo useId {#hook-useid-piu}
sintassi: `${id}-nome`  ·  `${id}-email`
cosa: Chiama `useId` una volta e aggiungi un suffisso per ogni campo del modulo; non chiamarlo una volta per campo.
cerca: useId suffisso più campi modulo prefisso id multipli aria-describedby
livello: medio
prova: esegui

Non usare `useId` per le `key` di una lista: le chiavi devono venire dai dati.

```jsx
import { useId } from 'react'

export default function Iscrizione() {
  const id = useId()
  return (
    <form>
      <label htmlFor={`${id}-nome`}>Nome</label>
      <input id={`${id}-nome`} aria-describedby={`${id}-aiuto`} />
      <p id={`${id}-aiuto`}>Il nome e il cognome, come sul documento.</p>
    </form>
  )
}
```

## Etichettare un hook negli strumenti di sviluppo {#hook-debug-value}
sintassi: useDebugValue(valore, formatta?)
cosa: `useDebugValue` mostra un valore accanto al tuo hook personale nel pannello Components di React Developer Tools: non cambia il comportamento del codice.
cerca: useDebugValue devtools etichetta hook personale debug react developer tools ispezionare valore
livello: avanzato
prova: esegui
vedi: react.hook-estrai, react.contesto-nome-devtools

Serve solo per hook condivisi tra molti progetti: in un’app normale non vale la pena.

```jsx
import { useDebugValue, useState } from 'react'

function useConnesso() {
  const [connesso] = useState(true)
  useDebugValue(connesso ? 'Connesso' : 'Offline')
  return connesso
}

export default function Stato() {
  return <p>{useConnesso() ? 'Online' : 'Offline'}</p>
}
```
