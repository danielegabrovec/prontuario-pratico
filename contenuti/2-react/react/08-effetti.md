---
argomento: effetti
titolo: Effetti
intro: useEffect per collegare un componente a ciò che sta fuori da React, e i casi in cui non serve.
---

## Eseguire codice dopo il disegno {#effetto-base}
sintassi: useEffect(() => { … }, [dipendenze])
cosa: `useEffect` esegue la funzione dopo che React ha aggiornato la pagina e la ripete quando cambiano le dipendenze.
cerca: useEffect hook effetto collaterale side effect dopo render montaggio
concetto: web.effetto
livello: base
vedi: react.effetto-dipendenze

Non serve per calcolare ciò che mostri: serve per parlare con il mondo fuori da React.

```jsx
import { useEffect, useState } from 'react'

export default function Saluto() {
  const [nome, setNome] = useState('Anna')
  useEffect(() => {
    console.log('Ora il nome è', nome)
  }, [nome])
  return <input value={nome} onChange={(e) => setNome(e.target.value)} />
}
```

## Quando riparte un effetto: le dipendenze {#effetto-dipendenze}
sintassi: useEffect(fn)  ·  useEffect(fn, [])  ·  useEffect(fn, [a, b])
cosa: Senza elenco l’effetto riparte a ogni disegno; con `[]` una volta sola; con `[a, b]` quando uno dei due cambia.
cerca: dipendenze array deps eslint exhaustive-deps ripetere rieseguire
livello: base

Metti nell’elenco tutto ciò che l’effetto legge e che viene dal componente.

```jsx
import { useEffect } from 'react'

export default function Dipendenze({ a = 1, b = 2 }) {
  useEffect(() => console.log('a ogni disegno'))
  useEffect(() => console.log('una volta sola'), [])
  useEffect(() => console.log('se cambia a o b', a, b), [a, b])
  return <p>{a} {b}</p>
}
```

## Eseguire un effetto solo al montaggio {#effetto-montaggio}
sintassi: useEffect(() => { … }, [])
cosa: Con l’elenco vuoto l’effetto parte quando il componente compare; la funzione restituita parte quando sparisce.
cerca: mount unmount montaggio smontaggio componentDidMount una volta sola
livello: base
vedi: react.effetto-strict

```jsx
import { useEffect } from 'react'

export default function Benvenuto() {
  useEffect(() => {
    console.log('Il componente è apparso')
    return () => console.log('Il componente è sparito')
  }, [])
  return <p>Benvenuta, Anna</p>
}
```

## Ripulire un effetto {#effetto-pulizia}
sintassi: useEffect(() => { … return () => pulizia }, [dip])
cosa: La funzione restituita annulla ciò che l’effetto ha avviato; parte prima del prossimo effetto e allo smontaggio.
cerca: cleanup pulizia teardown annullare disiscrivere restituire funzione return
concetto: web.pulizia-effetto
livello: base

Ogni avvio ha un annullamento speculare: timer, ascolto, connessione.

```jsx
import { useEffect } from 'react'

export default function Stanza({ stanza = 'Amici' }) {
  useEffect(() => {
    console.log('Collego', stanza)
    return () => console.log('Scollego', stanza)
  }, [stanza])
  return <p>Stanza: {stanza}</p>
}
```

## Avviare un timer e fermarlo {#effetto-timer}
sintassi: const id = setInterval(…, ms); return () => clearInterval(id)
cosa: Il timer parte nell’effetto e si ferma nella pulizia: senza, ogni disegno ne lascerebbe uno attivo in più.
cerca: setInterval clearInterval timer orologio secondi intervallo ticchettio
concetto: web.timer
livello: base

Con `setN((prima) => prima + 1)` l’effetto non ha bisogno di `n` fra le dipendenze.

```jsx
import { useEffect, useState } from 'react'

export default function Secondi() {
  const [n, setN] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setN((prima) => prima + 1), 1000)
    return () => clearInterval(id)
  }, [])
  return <p>Passati {n} secondi</p>
}
```

## Ascoltare un evento della finestra {#effetto-evento-finestra}
sintassi: window.addEventListener('resize', funzione)
cosa: Gli eventi di `window` e `document` non sono nel JSX: li colleghi nell’effetto e li scolleghi nella pulizia.
cerca: resize addEventListener removeEventListener window document scroll ascoltatore larghezza
livello: base

Passa a `removeEventListener` la stessa funzione che hai passato ad `addEventListener`.

```jsx
import { useEffect, useState } from 'react'

export default function Larghezza() {
  const [larghezza, setLarghezza] = useState(0)
  useEffect(() => {
    const misura = () => setLarghezza(window.innerWidth)
    misura()
    window.addEventListener('resize', misura)
    return () => window.removeEventListener('resize', misura)
  }, [])
  return <p>Finestra larga {larghezza} px</p>
}
```

## Reagire a una scorciatoia da tastiera {#effetto-scorciatoia}
sintassi: document.addEventListener('keydown', gestore)
cosa: Per un tasto valido in tutta la pagina ascolta `keydown` su `document` nell’effetto e togli l’ascolto nella pulizia.
cerca: scorciatoia shortcut keydown tastiera globale document Escape combinazione
livello: medio

```jsx
import { useEffect, useState } from 'react'

export default function Pannello() {
  const [aperto, setAperto] = useState(true)
  useEffect(() => {
    const premuto = (e) => { if (e.key === 'Escape') setAperto(false) }
    document.addEventListener('keydown', premuto)
    return () => document.removeEventListener('keydown', premuto)
  }, [])
  return aperto ? <p>Premi Esc per chiudere</p> : <p>Chiuso</p>
}
```

## Aggiornare il titolo della pagina {#effetto-titolo}
sintassi: document.title = testo
cosa: Il titolo della scheda del browser è fuori da React: si aggiorna in un effetto che dipende dal testo.
cerca: document.title titolo pagina scheda browser tab nome
concetto: web.metadati
livello: base
vedi: react.meta-title

```jsx
import { useEffect, useState } from 'react'

export default function Scheda() {
  const [nome, setNome] = useState('Anna')
  useEffect(() => {
    document.title = `${nome} - Rubrica`
  }, [nome])
  return <input value={nome} onChange={(e) => setNome(e.target.value)} />
}
```

## Collegarsi a un sistema esterno {#effetto-sistema-esterno}
cosa: Connessioni, socket, mappe e librerie non React si aprono nell’effetto e si chiudono nella pulizia, con le stesse dipendenze.
cerca: websocket connessione libreria esterna sync sincronizzare connect disconnect socket
livello: medio

Un effetto descrive un solo collegamento: più collegamenti, più effetti.

```jsx
import { useEffect } from 'react'

function collega(stanza) {
  console.log('Connesso a', stanza)
  return { chiudi: () => console.log('Chiuso', stanza) }
}

export default function Chat({ stanza = 'Amici' }) {
  useEffect(() => {
    const connessione = collega(stanza)
    return () => connessione.chiudi()
  }, [stanza])
  return <p>Stanza: {stanza}</p>
}
```

## Caricare dati in un effetto {#effetto-richiesta}
sintassi: useEffect(() => { fetch(url).then(…) }, [])
cosa: Una richiesta al montaggio: finché i dati non arrivano lo stato è `null` e il componente mostra l’attesa.
cerca: fetch richiesta dati API caricare loading json then montaggio
concetto: web.richiesta-dati
livello: base
vedi: react.effetto-race, react.dati-fetch-stati

Questa versione non gestisce gli errori né le risposte arrivate in ritardo.

```jsx
import { useEffect, useState } from 'react'

export default function Contatti() {
  const [contatti, setContatti] = useState(null)
  useEffect(() => {
    fetch('/api/contatti').then((r) => r.json()).then(setContatti)
  }, [])
  if (!contatti) return <p>Carico…</p>
  return <ul>{contatti.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
}
```

## Ignorare le risposte arrivate in ritardo {#effetto-race}
sintassi: let ignora = false; return () => { ignora = true }
cosa: Se l’id cambia mentre una richiesta è in corso, la risposta vecchia può arrivare dopo la nuova: la pulizia la scarta.
cerca: race condition risposta vecchia ignore flag richieste sovrapposte stale
livello: medio

```jsx
import { useEffect, useState } from 'react'

export default function Dettaglio({ id = 1 }) {
  const [contatto, setContatto] = useState(null)
  useEffect(() => {
    let ignora = false
    fetch(`/api/contatti/${id}`)
      .then((r) => r.json())
      .then((dati) => { if (!ignora) setContatto(dati) })
    return () => { ignora = true }
  }, [id])
  return <p>{contatto ? contatto.nome : 'Carico…'}</p>
}
```

## Annullare una richiesta con AbortController {#effetto-abort}
sintassi: fetch(url, { signal }); controllo.abort()
cosa: `abort` interrompe davvero la richiesta nella pulizia: risparmia rete e rende impossibile la risposta in ritardo.
cerca: AbortController abort signal annullare fetch interrompere AbortError cancellare
livello: base

La richiesta annullata fallisce con `AbortError`: non è un errore vero.

```jsx
import { useEffect, useState } from 'react'

export default function Ricerca({ testo = '' }) {
  const [risultati, setRisultati] = useState([])
  useEffect(() => {
    const controllo = new AbortController()
    fetch(`/api/contatti?q=${testo}`, { signal: controllo.signal })
      .then((r) => r.json())
      .then(setRisultati)
      .catch((errore) => { if (errore.name !== 'AbortError') throw errore })
    return () => controllo.abort()
  }, [testo])
  return <p>{risultati.length} risultati</p>
}
```

## Non usare async direttamente nell’effetto {#effetto-async}
sintassi: useEffect(() => { async function carica() {…} carica() }, [])
cosa: La funzione dell’effetto deve restituire una pulizia o niente, non una promessa: dichiara una funzione `async` dentro e chiamala.
cerca: async await promessa effetto warning funzione asincrona restituisce promise
livello: base

```jsx
import { useEffect, useState } from 'react'

export default function Contatti() {
  const [contatti, setContatti] = useState([])
  useEffect(() => {
    async function carica() {
      const risposta = await fetch('/api/contatti')
      setContatti(await risposta.json())
    }
    carica()
  }, [])
  return <p>{contatti.length} contatti</p>
}
```

## Quando non serve un effetto: valori derivati {#effetto-quando-no}
cosa: Se un dato si ricava da props e stato, calcolalo nel disegno: un effetto che aggiorna un altro stato fa un disegno in più.
cerca: derived non serve effetto calcolare render nomeCompleto ridondante sincronizzare stati
livello: base
vedi: react.stato-derivato

```jsx
export default function Nome({ nome = 'Anna', cognome = 'Bianchi' }) {
  // Sbagliato: uno stato nomeCompleto aggiornato da un effetto
  const nomeCompleto = `${nome} ${cognome}`
  return <p>{nomeCompleto}</p>
}
```

## Quando non serve un effetto: reagire a un’azione {#effetto-gestore}
cosa: Se qualcosa succede perché l’utente ha cliccato, fallo nel gestore dell’evento: non ricavarlo da un cambio di stato in un effetto.
cerca: gestore evento invece di effetto POST salvare azione utente clic notifica
livello: base

L’effetto serve per ciò che deve restare allineato mentre il componente è visibile.

```jsx
import { useState } from 'react'

export default function Preferito() {
  const [preferito, setPreferito] = useState(false)
  function cambia() {
    setPreferito(!preferito)
    fetch('/api/preferito', { method: 'POST' })
  }
  return <button onClick={cambia}>{preferito ? 'Sì' : 'No'}</button>
}
```

## Avvisare il genitore nel gestore {#effetto-avvisa-genitore}
cosa: Chiama la funzione del genitore nello stesso gestore che cambia lo stato, non in un effetto che osserva lo stato.
cerca: notificare genitore callback onChange prop effetto doppio render catena
livello: medio

```jsx
import { useState } from 'react'

function Interruttore({ alCambio }) {
  const [acceso, setAcceso] = useState(false)
  function premi() {
    setAcceso(!acceso)
    alCambio(!acceso)
  }
  return <button onClick={premi}>{acceso ? 'Acceso' : 'Spento'}</button>
}

export default function App() {
  return <Interruttore alCambio={(v) => console.log(v)} />
}
```

## Perché l’effetto parte due volte in sviluppo {#effetto-strict}
cosa: Con `StrictMode` React avvia, ripulisce e riavvia ogni effetto per controllare che la pulizia annulli davvero tutto.
cerca: strict mode due volte doppio effetto sviluppo console doppia raddoppia
livello: base
vedi: react.strict-mode

Succede solo in sviluppo. Se due avvii creano guai, manca la pulizia.

```jsx
import { useEffect } from 'react'

export default function Connessione() {
  useEffect(() => {
    console.log('Connetto')
    return () => console.log('Disconnetto')
  }, [])
  return <p>Guarda la console</p>
}
```

## Oggetti e funzioni nelle dipendenze {#effetto-dipendenze-oggetti}
cosa: Un oggetto o una funzione creati nel componente sono nuovi a ogni disegno: l’effetto riparte sempre. Crea l’oggetto dentro l’effetto.
cerca: oggetto funzione dipendenza nuova riparte loop riferimento Maximum update depth exceeded
livello: base

Metti nell’elenco i valori semplici (testo, numero), non l’oggetto che li contiene.

```jsx
import { useEffect } from 'react'

export default function Carica({ gruppo = 'Amici' }) {
  useEffect(() => {
    const opzioni = { gruppo, ordine: 'nome' }
    console.log('Carico', opzioni)
  }, [gruppo])
  return <p>{gruppo}</p>
}
```

## Leggere i valori recenti senza riavviare l’effetto {#effetto-evento}
sintassi: const avvisa = useEffectEvent(() => …)
cosa: `useEffectEvent` crea una funzione che vede sempre props e stato correnti, ma non va nell’elenco delle dipendenze.
cerca: useEffectEvent effect event stale closure ultimo valore non riavviare dipendenza
livello: medio
da: React 19.2

Si chiama solo dentro un effetto, mai durante il disegno.

```jsx
import { useEffect, useEffectEvent } from 'react'

export default function Avviso({ stanza = 'Amici', tema = 'chiaro' }) {
  const mostra = useEffectEvent(() => console.log(`Ping da ${stanza} in tema ${tema}`))
  useEffect(() => {
    const id = setInterval(() => mostra(), 5000)
    return () => clearInterval(id)
  }, [stanza])
  return <p>{stanza}</p>
}
```

## Misurare prima che l’utente veda la pagina {#effetto-layout}
sintassi: useLayoutEffect(() => { … }, [dip])
cosa: Come `useEffect`, ma parte subito dopo il disegno e prima che il browser lo mostri: serve per misurare un elemento senza sfarfallio.
cerca: useLayoutEffect misurare altezza offsetHeight flicker sfarfallio DOM sincrono
livello: medio
vedi: react.ref-misura

```jsx
import { useLayoutEffect, useRef, useState } from 'react'

export default function Misura() {
  const riquadro = useRef(null)
  const [altezza, setAltezza] = useState(0)
  useLayoutEffect(() => {
    setAltezza(riquadro.current.offsetHeight)
  }, [])
  return <div ref={riquadro}><p>Altezza: {altezza} px</p></div>
}
```

## Leggere un dato che vive fuori da React {#effetto-store-esterno}
sintassi: useSyncExternalStore(iscrivi, leggi, leggiServer)
cosa: Per dati esterni che cambiano (connessione, dimensione, store) usa questo hook: tiene il componente allineato anche con i disegni concorrenti.
cerca: useSyncExternalStore store esterno online offline subscribe snapshot navigator.onLine
livello: medio

```jsx
import { useSyncExternalStore } from 'react'

function segui(avvisa) {
  window.addEventListener('online', avvisa)
  window.addEventListener('offline', avvisa)
  return () => {
    window.removeEventListener('online', avvisa)
    window.removeEventListener('offline', avvisa)
  }
}

export default function Rete() {
  const online = useSyncExternalStore(segui, () => navigator.onLine, () => true)
  return <p>{online ? 'Online' : 'Offline'}</p>
}
```

## Dai metodi di una classe a useEffect {#classe-ciclo-vita}
sintassi: componentDidMount · componentDidUpdate · componentWillUnmount → useEffect
cosa: In una classe i tre momenti sono tre metodi; in una funzione serve un solo effetto: il corpo è il montaggio, la funzione restituita è lo smontaggio, le dipendenze sostituiscono l’aggiornamento.
cerca: componentDidMount componentWillUnmount componentDidUpdate ciclo di vita lifecycle classe migrazione hook equivalente
livello: medio
prova: esegui
vedi: react.effetto-pulizia, react.classe-componente

Un effetto raggruppa codice e pulizia che nella classe stavano in metodi lontani tra loro.

```jsx
import { Component, useEffect, useState } from 'react'

class ClasseOrologio extends Component {
  state = { s: 0 }
  componentDidMount() { this.id = setInterval(() => this.setState(({ s }) => ({ s: s + 1 })), 1000) }
  componentWillUnmount() { clearInterval(this.id) }
  render() { return <p>Classe: {this.state.s}</p> }
}
function FunzioneOrologio() {
  const [s, setS] = useState(0)
  useEffect(() => { const id = setInterval(() => setS((x) => x + 1), 1000); return () => clearInterval(id) }, [])
  return <p>Funzione: {s}</p>
}

export default () => <><ClasseOrologio /><FunzioneOrologio /></>
```

## useInsertionEffect per iniettare stili {#effetto-insertion}
sintassi: useInsertionEffect(() => { … }, [dipendenze])
cosa: Parte prima che React modifichi il DOM: serve alle librerie di CSS-in-JS per inserire un tag `<style>` prima che gli altri effetti misurino la pagina. Nel codice normale non serve.
cerca: useInsertionEffect css-in-js styled components emotion inserire stile prima layout effect
livello: avanzato
prova: esegui
vedi: react.effetto-layout

Non può aggiornare lo stato e non ha accesso ai ref: usalo solo per inserire stili.

```jsx
import { useInsertionEffect } from 'react'

export default function Etichetta() {
  useInsertionEffect(() => {
    const stile = document.createElement('style')
    stile.textContent = '.etichetta { color: darkblue }'
    document.head.append(stile)
    return () => stile.remove()
  }, [])
  return <span className="etichetta">Famiglia</span>
}
```
