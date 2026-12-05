---
argomento: errori-comuni
titolo: Errori comuni e come risolverli
intro: I messaggi di React che compaiono più spesso, la causa tipica e la correzione.
---

## Il contatore resta fermo dentro setInterval {#er-closure-vecchia}
sintassi: setN((precedente) => precedente + 1)
cosa: Una funzione creata in un disegno vede i valori di quel disegno: dentro un effetto con `[]` il valore di `n` resta sempre quello iniziale. Usa la forma funzionale di `setState`.
cerca: stale closure setInterval valore vecchio contatore fermo effetto dipendenze n sempre zero
livello: base
prova: esegui
vedi: react.stato-funzionale, react.effetto-timer

Scrivere `setN(n + 1)` qui darebbe sempre 1, perché `n` vale 0 nel disegno in cui è nato l’effetto.

```jsx
import { useEffect, useState } from 'react'

export default function Conta() {
  const [n, setN] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setN((precedente) => precedente + 1), 1000)
    return () => clearInterval(id)
  }, [])
  return <p>{n} secondi</p>
}
```

## L’effetto si ripete all’infinito {#er-ciclo-effetto}
sintassi: useEffect(() => { setX(…) }, [dipendenze])
cosa: Un effetto senza array di dipendenze parte a ogni disegno: se dentro cambia lo stato, il disegno riparte e l’effetto con lui. Aggiungi le dipendenze, o meglio calcola il valore nel disegno.
cerca: ciclo infinito useEffect setState loop render dipendenze mancanti Maximum update depth exceeded
livello: base
prova: esegui
vedi: react.effetto-quando-no

```jsx
import { useEffect, useState } from 'react'

export default function Saluto({ nome = 'Anna' }) {
  const [saluto, setSaluto] = useState('')
  useEffect(() => {
    setSaluto(`Ciao ${nome}`)
  }, [nome])
  return <p>{saluto}</p>
}
```

## Errore «Too many re-renders» {#er-troppi-disegni}
sintassi: onClick={() => setN(n + 1)}  non  onClick={setN(n + 1)}
cosa: Chiamare `setN` direttamente nel JSX o nel corpo del componente cambia lo stato durante il disegno e fa ripartire il disegno all’infinito. Passa una funzione che lo chiama.
cerca: Too many re-renders Maximum update depth onClick setState render loop errore
livello: base
prova: esegui
vedi: react.evento-passa-non-chiama

```jsx
import { useState } from 'react'

export default function Contatore() {
  const [n, setN] = useState(0)
  return <button onClick={() => setN(n + 1)}>{n}</button>
}
```

## Errore «Invalid hook call» {#er-hook-non-valido}
sintassi: npm ls react
cosa: Succede se chiami un hook fuori da un componente o da un hook, in una funzione normale, in una classe, o se nel progetto ci sono due copie di React. `npm ls react` mostra i doppioni.
cerca: Invalid hook call hooks function component due copie react npm
livello: base
prova: fermo
vedi: react.hook-regole

Se vedi due versioni di `react`, allinea le dipendenze e reinstalla.

```bash
npm ls react react-dom
```

## «Changing an uncontrolled input to be controlled» {#er-controllato-non}
sintassi: useState('')  non  useState()
cosa: Un campo con `value` indefinito è non controllato; quando il valore diventa una stringa passa a controllato e React avvisa. Dai sempre uno stato iniziale come `''`.
cerca: uncontrolled controlled input warning value undefined useState vuoto defaultValue avviso campo
livello: base
prova: esegui
vedi: react.form-valore-mancante

```jsx
import { useState } from 'react'

export default function Nome() {
  const [nome, setNome] = useState('')
  return <input value={nome} onChange={(e) => setNome(e.target.value)} aria-label="Nome" />
}
```

## «Cannot update a component while rendering» {#er-aggiorna-durante-render}
sintassi: useEffect(() => { onCalcolato(valore) }, [valore])
cosa: Un figlio non può cambiare lo stato del padre mentre viene disegnato. Sposta la chiamata in un effetto o in un gestore, oppure calcola il dato direttamente nel padre.
cerca: Cannot update component while rendering different setState figlio padre callback
livello: medio
prova: esegui

```jsx
import { useEffect, useState } from 'react'

function Calcolo({ n, onCalcolato }) {
  useEffect(() => { onCalcolato(n * 2) }, [n, onCalcolato])
  return null
}

export default function Padre() {
  const [doppio, setDoppio] = useState(0)
  return <><Calcolo n={4} onCalcolato={setDoppio} /><p>{doppio}</p></>
}
```

## memo non funziona perché le props cambiano {#er-memo-inline}
sintassi: oggetti e funzioni nuovi a ogni disegno
cosa: `memo` confronta le props con `===`: un oggetto o una funzione scritti nel componente sono nuovi a ogni disegno e il confronto fallisce. Stabilizzali con `useMemo` e `useCallback`, o col compilatore.
cerca: memo inutile props nuove oggetto inline funzione riferimento useMemo useCallback ridisegno continuo
livello: medio
prova: esegui
vedi: react.memo-componente

```jsx
import { memo, useMemo } from 'react'

function Riga({ stile }) {
  return <li style={stile}>Anna Bianchi</li>
}
const RigaMemo = memo(Riga)

export default function Elenco() {
  const stile = useMemo(() => ({ color: 'darkblue' }), [])
  return <ul><RigaMemo stile={stile} /></ul>
}
```

## Errore «Element type is invalid» {#er-import-sbagliato}
sintassi: import Nome from './Nome'  ·  import { Nome } from './Nome'
cosa: L’import non combacia con l’export: un `export default` si importa senza graffe, un `export` con nome si importa con le graffe. Se sbagli, il componente è `undefined`.
cerca: Element type is invalid undefined import export default graffe componente
livello: base
prova: esegui
vedi: react.export-nome-default

```jsx prepara
// file: Saluto.jsx
export function Saluto() {
  return <p>Ciao</p>
}
```

```jsx
import { Saluto } from './Saluto'

export default function App() {
  return <Saluto />
}
```

## Errore «Cannot read properties of null» con ref {#er-ref-nullo}
sintassi: ref.current?.focus()
cosa: `ref.current` è `null` finché l’elemento non è nella pagina, o se è disegnato solo a una condizione. Leggilo in un effetto o in un gestore, quando l’elemento c’è, e usa `?.`.
cerca: ref current null focus useRef elemento condizionale DOM non montato
livello: base
prova: esegui
vedi: react.ref-focus

```jsx
import { useEffect, useRef, useState } from 'react'

export default function Ricerca() {
  const campo = useRef(null)
  const [aperta, setAperta] = useState(false)
  useEffect(() => { if (aperta) campo.current?.focus() }, [aperta])
  return (
    <>
      {aperta && <input ref={campo} aria-label="Cerca" />}
      <button onClick={() => setAperta(true)}>Cerca</button>
    </>
  )
}
```

## Il cursore salta alla fine mentre scrivi {#er-cursore-salta}
sintassi: onChange={(e) => setTesto(e.target.value)}
cosa: Se lo stato di un campo controllato non riceve subito il testo digitato, per un `await` o una trasformazione, React riscrive il valore e il cursore va in fondo. Aggiorna lo stato in modo sincrono.
cerca: cursore salta fine input controllato caret posizione maiuscolo async onChange valore trasformato
livello: medio
prova: esegui

Per mostrare il testo in maiuscolo usa `text-transform: uppercase` e trasformalo solo quando lo salvi.

```jsx
import { useState } from 'react'

export default function Codice() {
  const [testo, setTesto] = useState('')
  return (
    <input value={testo} onChange={(e) => setTesto(e.target.value)}
      style={{ textTransform: 'uppercase' }} aria-label="Codice" />
  )
}
```

## «Encountered two children with the same key» {#er-chiave-duplicata}
sintassi: key={contatto.id}
cosa: Le `key` di un elenco devono essere uniche tra fratelli. Un nome o un cognome si può ripetere: usa un identificatore che appartiene al dato, come l’`id`.
cerca: two children same key chiave duplicata lista map id univoco
livello: base
prova: esegui
vedi: react.lista-key

```jsx
const contatti = [
  { id: 1, nome: 'Anna Bianchi' },
  { id: 2, nome: 'Anna Bianchi' },
]

export default function Elenco() {
  return <ul>{contatti.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
}
```

## Avviso per una prop inoltrata al tag con lo spread {#er-prop-sconosciuta}
sintassi: const { attivo, ...resto } = props  ·  <button {...resto} />
cosa: Se inoltri tutte le props a un tag HTML, quelle che servono solo a te, come `attivo`, finiscono nell’HTML e React avvisa. Separale con il resto e passa al tag solo ciò che gli appartiene.
cerca: unknown prop warning DOM element spread resto attributo non riconosciuto
livello: medio
prova: esegui
vedi: react.props-resto

```jsx
function Pulsante({ attivo, ...resto }) {
  return <button {...resto} data-attivo={attivo}>Salva</button>
}

export default function Pagina() {
  return <Pulsante attivo type="button" />
}
```

## Errore «useNavigate may be used only in a Router» {#er-router-contesto}
sintassi: <BrowserRouter>  ·  <MemoryRouter> nei test
cosa: Gli hook e i componenti di React Router funzionano solo dentro un router. Nell’app avvolgi tutto in `BrowserRouter`; nei test usa `MemoryRouter`.
cerca: useNavigate Router contesto Link fuori router errore MemoryRouter test
livello: base
prova: esegui
vedi: react.test-router

```jsx
import { Link, MemoryRouter } from 'react-router'

export default function App() {
  return (
    <MemoryRouter>
      <Link to="/info">Informazioni</Link>
    </MemoryRouter>
  )
}
```

## «No QueryClient set, use QueryClientProvider» {#er-queryclient-mancante}
sintassi: <QueryClientProvider client={client}>
cosa: Gli hook di TanStack Query cercano il client in un contesto: se manca il provider, anche in un test o in una storia isolata, lanciano questo errore. Mettilo attorno ai componenti.
cerca: No QueryClient set use QueryClientProvider errore useQuery provider mancante test TanStack
livello: base
prova: esegui
vedi: react.dati-query-prepara

```jsx
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'

const client = new QueryClient()

function Gruppi() {
  const { isPending } = useQuery({ queryKey: ['gruppi'], queryFn: async () => ['Famiglia'] })
  return <p>{isPending ? 'Carico…' : 'Pronto'}</p>
}

export default () => <QueryClientProvider client={client}><Gruppi /></QueryClientProvider>
```

## JSX in un file .js con Vite {#er-vite-estensione}
sintassi: Componente.jsx  non  Componente.js
cosa: Vite tratta come JSX solo i file `.jsx` e `.tsx`. Con JSX dentro un `.js` ottieni «Failed to parse source for import analysis»: rinomina il file.
cerca: Failed to parse source import analysis jsx vite estensione rinominare
livello: base
prova: fermo

```bash
mv src/App.js src/App.jsx
```
