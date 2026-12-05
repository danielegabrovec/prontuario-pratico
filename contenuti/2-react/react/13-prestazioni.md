---
argomento: prestazioni
titolo: Prestazioni
intro: Evitare disegni inutili, caricare solo ciò che serve e tenere reattiva l’interfaccia.
---

## Saltare il disegno se le props non cambiano {#memo-componente}
sintassi: const Riga = memo(function Riga(props) { … })
cosa: `memo` ricorda l’ultimo risultato di un componente e lo riusa se le props sono uguali, anche quando il genitore si ridisegna.
cerca: memo React.memo ridisegno inutile re-render props uguali ottimizzare
concetto: web.memorizza-componente
livello: medio
prova: esegui
vedi: react.memo-confronto, react.usecallback-memo

Serve quando un componente è lento da disegnare e il genitore si aggiorna spesso: prima misura, poi ottimizza.

```jsx
import { memo, useState } from 'react'

function Riga({ nome }) {
  console.log('Disegno', nome)
  return <li>{nome}</li>
}
const RigaMemo = memo(Riga)

export default function Rubrica() {
  const [n, setN] = useState(0)
  return <ul><button onClick={() => setN(n + 1)}>{n}</button><RigaMemo nome="Anna Bianchi" /></ul>
}
```

## Confrontare le props a modo tuo con memo {#memo-confronto}
sintassi: memo(Componente, (prima, dopo) => uguali)
cosa: Il secondo argomento di `memo` decide quando le props sono «uguali»: restituisci `true` per saltare il disegno.
cerca: memo areEqual confronto personalizzato props profondo comparatore
livello: avanzato
prova: esegui

Un confronto costoso può costare più del disegno che vuole evitare: usalo con cautela.

```jsx
import { memo } from 'react'

function Scheda({ contatto }) {
  return <p>{contatto.nome}</p>
}
const SchedaMemo = memo(Scheda, (prima, dopo) => prima.contatto.id === dopo.contatto.id)

export default function App() {
  return <SchedaMemo contatto={{ id: 1, nome: 'Anna Bianchi' }} />
}
```

## Non ricalcolare un valore costoso con useMemo {#usememo-calcolo}
sintassi: const valore = useMemo(() => calcola(a), [a])
cosa: `useMemo` conserva il risultato di un calcolo e lo rifà solo quando cambiano le dipendenze.
cerca: useMemo memoizzare calcolo costoso filtro cache dipendenze ricalcolare
concetto: web.memorizza-valore
livello: medio
prova: esegui
vedi: react.stato-derivato

Metti un `console.time` attorno al calcolo: se dura meno di un millisecondo, il `useMemo` non serve.

```jsx
import { useMemo, useState } from 'react'

const contatti = ['Anna Bianchi', 'Marco Conti', 'Giulia Amato']

export default function Cerca() {
  const [testo, setTesto] = useState('')
  const trovati = useMemo(() => contatti.filter((c) => c.includes(testo)), [testo])
  return (
    <>
      <input value={testo} onChange={(e) => setTesto(e.target.value)} />
      <p>{trovati.length} trovati</p>
    </>
  )
}
```

## Tenere stabile un oggetto con useMemo {#usememo-riferimento}
sintassi: const opzioni = useMemo(() => ({ a, b }), [a, b])
cosa: Un oggetto creato nel disegno è nuovo a ogni volta: con `useMemo` resta lo stesso finché i valori non cambiano, e un effetto che lo usa non riparte.
cerca: useMemo oggetto riferimento stabile dipendenza effetto identità nuova
livello: medio
prova: esegui
vedi: react.effetto-dipendenze-oggetti

```jsx
import { useEffect, useMemo } from 'react'

export default function Carica({ gruppo = 'Amici' }) {
  const opzioni = useMemo(() => ({ gruppo, ordine: 'nome' }), [gruppo])
  useEffect(() => {
    console.log('Carico con', opzioni)
  }, [opzioni])
  return <p>{gruppo}</p>
}
```

## Tenere stabile una funzione con useCallback {#usecallback-memo}
sintassi: const funzione = useCallback((x) => { … }, [dipendenze])
cosa: `useCallback` restituisce la stessa funzione finché le dipendenze non cambiano: serve a un figlio in `memo` o a un effetto, altrimenti non cambia nulla.
cerca: useCallback funzione stabile memo callback prop riferimento handler
concetto: web.memorizza-funzione
livello: medio
prova: esegui

Senza `memo` sul figlio, `useCallback` aggiunge lavoro e non toglie nulla.

```jsx
import { memo, useCallback, useState } from 'react'

function Riga({ nome, alClic }) {
  return <li onClick={() => alClic(nome)}>{nome}</li>
}
const RigaMemo = memo(Riga)

export default function Elenco() {
  const [scelto, setScelto] = useState('')
  const scegli = useCallback((nome) => setScelto(nome), [])
  return <ul><li>Scelto: {scelto}</li><RigaMemo nome="Anna Bianchi" alClic={scegli} /></ul>
}
```

## Attivare React Compiler nel progetto {#compiler-attiva}
sintassi: babel({ presets: [reactCompilerPreset()] })
cosa: React Compiler aggiunge da solo la memoizzazione ai componenti che rispettano le regole di React, quindi scrivi meno `memo`, `useMemo` e `useCallback`.
cerca: React Compiler babel-plugin-react-compiler memoizzazione automatica vite config rolldown
livello: avanzato

Installa con `npm install -D @rolldown/plugin-babel @babel/core babel-plugin-react-compiler`. Fino a `@vitejs/plugin-react` 5 si scriveva invece `react({ babel: { plugins: ['babel-plugin-react-compiler'] } })`.

```js
import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
})
```

## Escludere un componente da React Compiler {#compiler-escludi}
sintassi: 'use no memo'
cosa: La direttiva `'use no memo'` come prima riga di una funzione dice al compilatore di non toccarla: utile se un componente si comporta male dopo l’ottimizzazione.
cerca: use no memo direttiva compiler escludere opt-out disattivare componente
livello: avanzato
prova: esegui
vedi: react.compiler-attiva

Non rimuovere i `memo` già presenti finché non hai provato il progetto con il compilatore acceso.

```jsx
export default function Grafico({ punti = [1, 2, 3] }) {
  'use no memo'
  return <p>{punti.join(', ')}</p>
}
```

## Caricare un componente solo quando serve {#lazy-componente}
sintassi: const Pagina = lazy(() => import('./Pagina'))
cosa: `lazy` scarica il file di un componente solo al primo disegno: il resto dell’app parte prima. Va dentro un `Suspense` che mostra l’attesa.
cerca: lazy React.lazy code splitting import dinamico bundle Suspense divisione
concetto: web.carica-pigro
livello: medio
vedi: react.suspense-base

Il componente caricato deve essere esportato come `default`. Dichiara `lazy` fuori dai componenti, mai dentro.

```jsx prepara
// file: pagine/Impostazioni.jsx
export default function Impostazioni() {
  return <h2>Impostazioni</h2>
}
```

```jsx
import { lazy, Suspense } from 'react'

const Impostazioni = lazy(() => import('./pagine/Impostazioni'))

export default function App() {
  return (
    <Suspense fallback={<p>Carico…</p>}>
      <Impostazioni />
    </Suspense>
  )
}
```

## Caricare una libreria pesante al clic {#import-dinamico}
sintassi: const modulo = await import('./file.js')
cosa: `import()` restituisce una promessa del modulo: caricalo nel gestore dell’evento e il suo codice non pesa sul primo caricamento.
cerca: import dinamico dynamic import code splitting libreria pesante clic caricare al bisogno
livello: medio

```js prepara
// file: pdf.js
export function creaPdf(nome) {
  console.log(`Creo ${nome}.pdf`)
}
```

```jsx
export default function Esporta() {
  async function alClic() {
    const { creaPdf } = await import('./pdf.js')
    creaPdf('rubrica')
  }
  return <button onClick={alClic}>Esporta in PDF</button>
}
```

## Non usare indice o Math.random come key {#key-stabili}
sintassi: elementi.map((e) => <li key={e.id}>…</li>)
cosa: Una `key` presa dall’id dei dati lascia a React il compito di spostare le righe invece di ricrearle: costa meno e stato e campi restano al loro posto.
cerca: key stabile indice index Math.random ricreare riordinare performance righe lente
livello: base
prova: esegui
vedi: react.lista-key

Con l’indice come `key`, dopo un riordino lo stato di una riga passa a un’altra; con `Math.random()` ogni riga viene ricreata a ogni disegno.

```jsx
import { useState } from 'react'

export default function Rubrica() {
  const [contatti, setContatti] = useState([
    { id: 1, nome: 'Anna Bianchi' },
    { id: 2, nome: 'Marco Conti' },
  ])
  // key = id: resta uguale anche dopo un riordino
  return (
    <>
      <ul>{contatti.map((c) => <li key={c.id}><input defaultValue={c.nome} /></li>)}</ul>
      <button onClick={() => setContatti(contatti.toReversed())}>Inverti</button>
    </>
  )
}
```

## Disegnare solo le righe visibili di una lista {#liste-virtuali}
sintassi: useVirtualizer({ count, getScrollElement, estimateSize })
cosa: Con migliaia di righe la virtualizzazione disegna solo quelle nella finestra visibile; librerie come `@tanstack/react-virtual` fanno il calcolo.
cerca: virtualizzazione lista lunga react-virtual windowing react-window scroll migliaia righe
livello: avanzato

Prima di aggiungere una libreria prova la paginazione: spesso è più semplice e più accessibile.

```jsx
import { useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
export default function ElencoLungo({ nomi }) {
  const rif = useRef(null)
  const v = useVirtualizer({ count: nomi.length, getScrollElement: () => rif.current, estimateSize: () => 32 })
  return (
    <div ref={rif} style={{ height: 400, overflow: 'auto' }}>
      <div style={{ height: v.getTotalSize(), position: 'relative' }}>
        {v.getVirtualItems().map((r) => (
          <div key={r.key} style={{ position: 'absolute', top: r.start }}>{nomi[r.index]}</div>
        ))}
      </div>
    </div>
  )
}
```

## Segnare un aggiornamento come non urgente {#transizione-lista}
sintassi: const [inCorso, avvia] = useTransition()
cosa: Dentro `avvia(() => …)` i cambi di stato diventano non urgenti: l’interfaccia resta pronta a rispondere e `inCorso` dice se l’aggiornamento è ancora in corso.
cerca: useTransition startTransition isPending aggiornamento non urgente interfaccia fluida
livello: avanzato
prova: esegui
vedi: react.transizione-sospesa

```jsx
import { useState, useTransition } from 'react'

export default function Schede() {
  const [scheda, setScheda] = useState('Elenco')
  const [inCorso, avvia] = useTransition()
  return (
    <>
      {['Elenco', 'Gruppi'].map((nome) => (
        <button key={nome} onClick={() => avvia(() => setScheda(nome))}>{nome}</button>
      ))}
      <p style={{ opacity: inCorso ? 0.5 : 1 }}>Scheda: {scheda}</p>
    </>
  )
}
```

## Rimandare il disegno di un valore pesante {#valore-differito}
sintassi: const calmo = useDeferredValue(valore)
cosa: `useDeferredValue` restituisce il valore di prima finché React non ha tempo di aggiornare: la casella di testo risponde subito e la lista segue.
cerca: useDeferredValue differito ricerca lista pesante digitazione lenta ritardo
livello: avanzato
prova: esegui

Confronta `valore !== calmo` per mostrare che l’aggiornamento è in corso.

```jsx
import { useDeferredValue, useState } from 'react'

const righe = Array.from({ length: 2000 }, (_, i) => `Contatto ${i + 1}`)

export default function Cerca() {
  const [testo, setTesto] = useState('')
  const calmo = useDeferredValue(testo)
  const trovate = righe.filter((r) => r.includes(calmo))
  return (
    <>
      <input value={testo} onChange={(e) => setTesto(e.target.value)} />
      <p>{trovate.length} righe{testo !== calmo && ', aggiorno…'}</p>
    </>
  )
}
```

## Misurare i disegni con Profiler {#profiler-misura}
sintassi: <Profiler id="nome" onRender={funzione}>
cosa: `Profiler` chiama `onRender` a ogni aggiornamento dei figli, con la durata del disegno: serve a capire dove si perde tempo prima di ottimizzare.
cerca: Profiler onRender misurare tempo durata actualDuration DevTools performance
livello: avanzato
prova: esegui

Per un confronto accurato usa la build di sviluppo o la versione di profilazione, non quella di produzione normale.

```jsx
import { Profiler } from 'react'

function misura(id, fase, durata) {
  console.log(`${id} (${fase}): ${durata.toFixed(1)} ms`)
}

export default function App() {
  return (
    <Profiler id="rubrica" onRender={misura}>
      <ul><li>Anna Bianchi</li></ul>
    </Profiler>
  )
}
```

## Tenere lo stato vicino a chi lo usa {#stato-vicino}
sintassi: spostare useState nel componente figlio
cosa: Se solo un figlio usa un valore, tieni lo stato lì: a ogni tasto si ridisegna il figlio e non tutta la pagina.
cerca: colocation stato locale ridisegni sollevare stato prestazioni figlio
livello: medio
prova: esegui
vedi: react.stato-solleva

```jsx
import { useState } from 'react'

function Ricerca() {
  const [testo, setTesto] = useState('')
  return <input value={testo} onChange={(e) => setTesto(e.target.value)} />
}

export default function Pagina() {
  console.log('Disegno la pagina')
  return <><Ricerca /><p>Il resto non si ridisegna a ogni tasto</p></>
}
```

## Evitare ridisegni passando i figli come children {#children-stabili}
sintassi: <Contenitore><Pesante /></Contenitore>
cosa: Un elemento passato come `children` è creato dal genitore: quando il contenitore cambia il suo stato, quell’elemento resta lo stesso e non si ridisegna.
cerca: children elemento ridisegno contenitore stato figli pesanti evitare render
livello: avanzato
prova: esegui
vedi: react.componenti-children

```jsx
import { useState } from 'react'

function Contenitore({ children }) {
  const [n, setN] = useState(0)
  return <div><button onClick={() => setN(n + 1)}>{n}</button>{children}</div>
}

function Pesante() {
  console.log('Disegno Pesante')
  return <p>Elenco lungo</p>
}

export default function App() {
  return <Contenitore><Pesante /></Contenitore>
}
```
