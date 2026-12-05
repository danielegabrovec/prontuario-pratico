---
argomento: errori
titolo: Errori e error boundary
intro: Proteggere l’interfaccia da errori di disegno e gestire quelli che un error boundary non vede.
---

## Proteggere l’interfaccia con un error boundary {#errori-boundary-classe}
sintassi: static getDerivedStateFromError(errore) { return { errore } }
cosa: Un error boundary è una classe che cattura gli errori lanciati durante il disegno dei figli e mostra un’interfaccia alternativa al posto della pagina bianca.
cerca: error boundary getDerivedStateFromError classe errore disegno schermo bianco crash
concetto: web.errore-protetto
livello: medio
prova: esegui
vedi: react.errori-diagnostica, react.errori-libreria

È l’unico caso in cui serve ancora una classe: non esiste un hook equivalente.

```jsx
import { Component } from 'react'

class Protezione extends Component {
  state = { errore: null }
  static getDerivedStateFromError(errore) {
    return { errore }
  }
  render() {
    return this.state.errore ? <p role="alert">Qualcosa non va.</p> : this.props.children
  }
}

export default function App() {
  return <Protezione><p>Tutto bene</p></Protezione>
}
```

## Registrare l’errore con componentDidCatch {#errori-diagnostica}
sintassi: componentDidCatch(errore, info) { … }
cosa: `componentDidCatch` riceve l’errore e `info.componentStack`: è il posto dove mandare il rapporto a un servizio di log.
cerca: componentDidCatch componentStack log errore segnalare Sentry rapporto diagnosi
livello: medio
vedi: react.errori-boundary-classe

`getDerivedStateFromError` aggiorna lo stato; `componentDidCatch` serve solo per gli effetti collaterali come il log.

```jsx
import { Component } from 'react'

export class Protezione extends Component {
  state = { errore: null }
  static getDerivedStateFromError(errore) {
    return { errore }
  }
  componentDidCatch(errore, info) {
    console.error('Errore catturato', errore.message, info.componentStack)
  }
  render() {
    return this.state.errore ? <p role="alert">Errore</p> : this.props.children
  }
}
```

## Offrire un pulsante per riprovare {#errori-ripristina}
sintassi: this.setState({ errore: null })
cosa: Rimettere a `null` l’errore nello stato fa disegnare di nuovo i figli: il pulsante «Riprova» dà all’utente un modo per uscire dal blocco.
cerca: reset riprova ripristina error boundary ritentare pulsante stato errore null
livello: medio
vedi: react.errori-boundary-classe

Se l’errore dipende dai dati, cambia anche i dati prima di riprovare, o l’errore ricomparirà.

```jsx
import { Component } from 'react'

export class Protezione extends Component {
  state = { errore: null }
  static getDerivedStateFromError(errore) {
    return { errore }
  }
  render() {
    if (!this.state.errore) return this.props.children
    return <button onClick={() => this.setState({ errore: null })}>Riprova</button>
  }
}
```

## Isolare le parti della pagina con più confini {#errori-confini-multipli}
sintassi: <Protezione><Parte /></Protezione> ripetuto
cosa: Un confine per ogni parte indipendente: se le statistiche si rompono, l’elenco dei contatti resta utilizzabile.
cerca: più error boundary granularità isolare errore parti pagina widget confini
livello: medio
prova: esegui
vedi: react.errori-boundary-classe

```jsx prepara
import { Component } from 'react'

class Protezione extends Component {
  state = { errore: null }
  static getDerivedStateFromError(errore) {
    return { errore }
  }
  render() {
    return this.state.errore ? <p role="alert">Parte non disponibile</p> : this.props.children
  }
}
```

```jsx
export default function Pagina() {
  return (
    <>
      <Protezione><p>Elenco dei contatti</p></Protezione>
      <Protezione><p>Statistiche</p></Protezione>
    </>
  )
}
```

## Usare react-error-boundary {#errori-libreria}
sintassi: <ErrorBoundary FallbackComponent={Errore} onReset={…}>
cosa: La libreria `react-error-boundary` offre un componente già pronto, con fallback, pulsante di ripristino e hook `useErrorBoundary`, senza scrivere la classe.
cerca: react-error-boundary ErrorBoundary FallbackComponent resetErrorBoundary useErrorBoundary libreria
livello: medio

Installa con `npm install react-error-boundary`. L’hook `useErrorBoundary` permette di mandare al confine anche un errore asincrono.

```jsx
import { ErrorBoundary } from 'react-error-boundary'

const Rubrica = () => <p>Rubrica</p>

function Errore({ error, resetErrorBoundary }) {
  return <button onClick={resetErrorBoundary}>Riprova: {error.message}</button>
}

export default function App() {
  return (
    <ErrorBoundary FallbackComponent={Errore} onReset={() => console.log('Riprovo')}>
      <Rubrica />
    </ErrorBoundary>
  )
}
```

## Gestire un errore in un gestore di evento {#errori-evento}
sintassi: try { … } catch (errore) { setErrore(…) }
cosa: Un error boundary non vede gli errori dei gestori di evento: usa `try`/`catch` e tieni il messaggio nello stato, poi mostralo.
cerca: try catch gestore evento errore clic fetch non ok messaggio stato alert
concetto: errore.cattura
livello: base
prova: esegui

`fetch` non lancia errori per le risposte 404 o 500: controlla `r.ok`.

```jsx
import { useState } from 'react'

export default function Salva() {
  const [errore, setErrore] = useState(null)
  async function alClic() {
    try {
      const r = await fetch('/api/salva', { method: 'POST' })
      if (!r.ok) throw new Error(`Errore ${r.status}`)
    } catch (e) {
      setErrore(e.message)
    }
  }
  return <><button onClick={alClic}>Salva</button>{errore && <p role="alert">{errore}</p>}</>
}
```

## Mandare un errore asincrono al error boundary {#errori-promessa}
sintassi: setStato(() => { throw errore })
cosa: Lanciare dentro la funzione di `setStato` sposta l’errore nel disegno: così un errore di una promessa arriva all’error boundary più vicino.
cerca: errore asincrono promessa error boundary setState throw catch forzare propagare
livello: avanzato
prova: esegui

È un trucco: per i casi comuni preferisci mostrare l’errore con lo stato.

```jsx
import { useState } from 'react'

export default function Carica() {
  const [, setStato] = useState()
  function carica() {
    fetch('/api/contatti').then((r) => r.json()).catch((errore) => {
      setStato(() => { throw errore })
    })
  }
  return <button onClick={carica}>Carica</button>
}
```

## Errori che un error boundary non intercetta {#errori-non-catturati}
cosa: Il confine non vede gli errori nei gestori di evento, nel codice asincrono (`setTimeout`, promesse), nel disegno sul server e quelli lanciati dal confine stesso.
cerca: error boundary limiti non cattura evento asincrono server timeout errore confine stesso
livello: medio
prova: esegui
vedi: react.errori-evento, react.errori-promessa

Per ognuno di questi casi serve un `try`/`catch` o un `.catch` e uno stato che mostri l’errore.

```jsx
export default function Prova() {
  function alClic() {
    // Questo errore non arriva al boundary: finisce nella console
    throw new Error('Errore nel gestore')
  }
  return <button onClick={alClic}>Clic</button>
}
```

## Combinare Suspense e error boundary {#errori-suspense}
sintassi: <Protezione><Suspense fallback={…}>…</Suspense></Protezione>
cosa: Metti il confine d’errore fuori dal `Suspense`: durante l’attesa vedi il fallback, e se la promessa viene rifiutata compare l’interfaccia di errore.
cerca: Suspense error boundary promessa rifiutata use fallback errore caricamento combinare
livello: avanzato
vedi: react.suspense-base, react.use-try

```jsx prepara
import { Component } from 'react'

class Protezione extends Component {
  state = { errore: null }
  static getDerivedStateFromError(errore) {
    return { errore }
  }
  render() {
    return this.state.errore ? <p role="alert">Caricamento non riuscito</p> : this.props.children
  }
}
```

```jsx
import { Suspense, use } from 'react'

const Elenco = ({ promessa }) => <p>{use(promessa).length} contatti</p>

export default function Pagina({ promessa }) {
  return (
    <Protezione>
      <Suspense fallback={<p>Carico…</p>}><Elenco promessa={promessa} /></Suspense>
    </Protezione>
  )
}
```

## Osservare gli errori da createRoot {#errori-radice}
sintassi: createRoot(elemento, { onCaughtError, onUncaughtError })
cosa: In React 19 `createRoot` accetta funzioni per gli errori catturati da un boundary, quelli non gestiti e quelli recuperabili: un solo punto per il log.
cerca: createRoot onCaughtError onUncaughtError onRecoverableError log errori globali React 19
livello: avanzato
da: React 19

```jsx
import { createRoot } from 'react-dom/client'

const App = () => <p>Rubrica</p>

createRoot(document.getElementById('root'), {
  onCaughtError: (errore, info) => console.warn('Catturato', String(errore), info.componentStack),
  onUncaughtError: (errore) => console.error('Non gestito', String(errore)),
}).render(<App />)
```
