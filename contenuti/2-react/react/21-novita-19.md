---
argomento: novita-19
titolo: Novità di React 19 e 19.2
intro: Metadati nel componente, risorse, Activity, transizioni asincrone, ViewTransition e le API cambiate o rimosse.
---

## Titolo della pagina dentro il componente {#meta-title}
sintassi: <title>Titolo della pagina</title>
cosa: In React 19 un `<title>` scritto in qualsiasi componente viene portato da React nell’`<head>` del documento: il titolo cambia con la pagina mostrata.
cerca: title head documento metadati document.title intestazione pagina hoisting
concetto: web.metadati
livello: base
prova: esegui

Dai a `<title>` un solo testo: con più pezzi usa un template literal.

```jsx
export default function Contatto({ nome = 'Anna Bianchi' }) {
  return (
    <article>
      <title>{`Rubrica – ${nome}`}</title>
      <h1>{nome}</h1>
    </article>
  )
}
```

## Descrizione e meta tag per componente {#meta-meta}
sintassi: <meta name="description" content="…" />
cosa: Anche `<meta>` si scrive dove serve, nel componente della pagina: React lo sposta nell’`<head>` senza librerie come react-helmet.
cerca: meta description robots og social seo head helmet metadati componente
livello: base
prova: esegui
vedi: react.meta-title, next.metadata-base

```jsx
export default function Gruppo({ nome = 'Famiglia', quanti = 3 }) {
  return (
    <section>
      <title>{nome}</title>
      <meta name="description" content={`${quanti} contatti nel gruppo ${nome}`} />
      <h1>{nome}</h1>
    </section>
  )
}
```

## Link canonico e icone dal componente {#meta-link}
sintassi: <link rel="canonical" href="…" />
cosa: Il tag `<link>` normale, senza `precedence`, viene portato nell’`<head>` come `<meta>` e `<title>`: va bene per canonical, icone e feed.
cerca: link canonical icon feed rss alternate head tag componente
livello: medio
prova: esegui

```jsx
export default function Articolo({ id = 7 }) {
  return (
    <article>
      <link rel="canonical" href={`https://example.com/articoli/${id}`} />
      <link rel="alternate" type="application/rss+xml" href="/feed.xml" />
      <h1>Articolo {id}</h1>
    </article>
  )
}
```

## Foglio di stile caricato dal componente {#stylesheet-precedence}
sintassi: <link rel="stylesheet" href="…" precedence="default" />
cosa: Con `precedence` React tiene il foglio di stile nell’ordine giusto, lo carica una volta sola anche se più componenti lo usano e aspetta che sia pronto prima di mostrare il contenuto.
cerca: stylesheet css precedence link caricamento ordine suspense foglio stile duplicato
livello: medio
prova: esegui

Senza l’attributo `precedence` il tag resta un `<link>` qualsiasi, senza queste garanzie.

```jsx
export default function Grafico() {
  return (
    <section>
      <link rel="stylesheet" href="/grafico.css" precedence="default" />
      <h2>Contatti per gruppo</h2>
    </section>
  )
}
```

## Stile scritto nel componente con precedence {#style-precedence}
sintassi: <style href="nome" precedence="default">{css}</style>
cosa: Un `<style>` con `href` e `precedence` finisce nell’`<head>` una volta sola, anche se il componente è usato cento volte; `href` fa da identificatore.
cerca: style tag css in linea precedence href duplicati head componente stile
livello: avanzato
prova: esegui

```jsx
export default function Etichetta({ testo = 'Famiglia' }) {
  return (
    <>
      <style href="etichetta" precedence="default">
        {'.etichetta { background: #eef; padding: 2px 6px }'}
      </style>
      <span className="etichetta">{testo}</span>
    </>
  )
}
```

## Script asincrono senza duplicati {#script-async}
sintassi: <script async src="…" />
cosa: Uno `<script async>` scritto in un componente viene caricato una sola volta, anche se compare in più punti: non serve più un effetto per aggiungere lo script.
cerca: script async src caricare script esterno mappa widget analytics duplicato componente
livello: medio
prova: esegui

```jsx
export default function Mappa({ via = 'Via Roma 1' }) {
  return (
    <div>
      <script async src="https://example.com/mappa.js" />
      <p>{via}</p>
    </div>
  )
}
```

## Anticipare il caricamento di un file con preload {#risorse-preload}
sintassi: preload(url, { as: 'image' })
cosa: `preload` di `react-dom` dice al browser di scaricare subito un file che userai poco dopo, come un’immagine, un font o uno script.
cerca: preload risorse react-dom immagine font prefetch caricamento anticipato lcp
livello: medio
prova: esegui

Si chiama durante il disegno o in un gestore di evento, non in un effetto.

```jsx
import { preload } from 'react-dom'

export default function Galleria() {
  preload('/foto/copertina.jpg', { as: 'image' })
  return <img src="/foto/copertina.jpg" alt="Copertina" width="300" height="200" />
}
```

## Caricare e applicare subito un foglio di stile {#risorse-preinit}
sintassi: preinit(url, { as: 'style' })
cosa: `preinit` scarica la risorsa e la applica subito; `preload` invece si limita a scaricarla. Per uno script o un foglio di stile che userai di sicuro è la scelta giusta.
cerca: preinit script style risorsa anticipare react-dom applicare subito inizializzare
livello: avanzato
prova: esegui
vedi: react.risorse-preload

```jsx
import { preinit } from 'react-dom'

export default function Calendario() {
  preinit('/calendario.css', { as: 'style' })
  preinit('/calendario.js', { as: 'script' })
  return <p>Calendario degli appuntamenti</p>
}
```

## Aprire in anticipo la connessione a un altro sito {#risorse-preconnect}
sintassi: preconnect(url)  ·  prefetchDNS(url)
cosa: `preconnect` apre la connessione a un server che userai presto; `prefetchDNS` risolve solo il nome del dominio, più leggero.
cerca: preconnect prefetchDNS dns tls connessione server api font cdn react-dom
livello: avanzato
prova: esegui

```jsx
import { prefetchDNS, preconnect } from 'react-dom'

export default function Rubrica() {
  preconnect('https://api.example.com')
  prefetchDNS('https://cdn.example.com')
  return <p>Rubrica</p>
}
```

## Anticipare un modulo JavaScript {#risorse-preload-modulo}
sintassi: preloadModule(url, { as: 'script' })  ·  preinitModule(url, { as: 'script' })
cosa: Come `preload` e `preinit`, ma per i moduli ES: li scarichi (e con `preinitModule` li esegui) prima che qualcuno faccia l’`import`.
cerca: preloadModule preinitModule modulo esm import anticipato script react-dom
livello: avanzato
prova: compila

```jsx
import { preloadModule } from 'react-dom'

export default function Editor() {
  preloadModule('/moduli/editor.js', { as: 'script' })
  return <p>Editor di testo</p>
}
```

## Nascondere una parte tenendo lo stato {#activity-base}
sintassi: <Activity mode="visible" | "hidden">…</Activity>
cosa: `Activity` con `mode="hidden"` nasconde i figli senza smontarli: lo stato resta, gli effetti si fermano e il disegno ha priorità bassa.
cerca: Activity hidden visible nascondere stato conservato schede tab offscreen react 19.2
livello: medio
da: React 19.2
prova: esegui
vedi: react.activity-effetti

```jsx
import { Activity, useState } from 'react'
function Nota() {
  const [testo, setTesto] = useState('')
  return <input value={testo} onChange={(e) => setTesto(e.target.value)} aria-label="Nota" />
}

export default function Pagina() {
  const [aperta, setAperta] = useState(true)
  return (
    <>
      <button onClick={() => setAperta(!aperta)}>Alterna</button>
      <Activity mode={aperta ? 'visible' : 'hidden'}><Nota /></Activity>
    </>
  )
}
```

## Gli effetti di una Activity nascosta {#activity-effetti}
sintassi: <Activity mode="hidden"> → pulizia degli effetti
cosa: Quando una `Activity` passa a `hidden` React esegue la pulizia di tutti gli effetti dei figli; quando torna `visible` li riavvia. Timer e ascoltatori non restano attivi.
cerca: Activity effetti pulizia cleanup hidden useEffect riavvio timer listener ciclo di vita
livello: medio
prova: esegui

Gli effetti di montaggio ripartono: scrivili sempre con la pulizia.

```jsx
import { Activity, useEffect } from 'react'

function Orologio() {
  useEffect(() => {
    const id = setInterval(() => console.log('tic'), 1000)
    return () => clearInterval(id)
  }, [])
  return <p>Orologio</p>
}

export default function Pannello({ visibile = false }) {
  return <Activity mode={visibile ? 'visible' : 'hidden'}><Orologio /></Activity>
}
```

## Preparare in anticipo una parte della pagina {#activity-prepara}
sintassi: <Activity mode="hidden">…</Activity> al primo disegno
cosa: Una `Activity` nascosta fin dall’inizio viene disegnata a bassa priorità: quando la mostri è già pronta e i suoi dati sono già caricati.
cerca: Activity prerender precaricare nascosto schermata successiva pronta priorità bassa
livello: avanzato
prova: esegui

```jsx
import { Activity, Suspense } from 'react'

function Dettaglio() {
  return <p>Dettaglio del contatto</p>
}

export default function Pagina({ aperto = false }) {
  return (
    <Suspense fallback={<p>Carico…</p>}>
      <Activity mode={aperto ? 'visible' : 'hidden'}>
        <Dettaglio />
      </Activity>
    </Suspense>
  )
}
```

## Una transizione che aspetta una funzione asincrona {#transizione-async}
sintassi: startTransition(async () => { await …; startTransition(() => setX(…)) })
cosa: `startTransition` accetta una funzione `async`: lo stato `isPending` resta vero fino alla fine, ma ogni `setState` dopo un `await` va avvolto in un nuovo `startTransition`.
cerca: startTransition async await pending isPending useTransition asincrona setState dopo await
livello: medio
prova: esegui

```jsx
import { startTransition, useState } from 'react'

export default function Salva() {
  const [esito, setEsito] = useState('')
  function salva() {
    startTransition(async () => {
      await new Promise((resolve) => setTimeout(resolve, 300))
      startTransition(() => setEsito('Salvato'))
    })
  }
  return <button onClick={salva}>Salva {esito}</button>
}
```

## Svuotare il modulo da codice con requestFormReset {#form-reset-richiesto}
sintassi: requestFormReset(form)
cosa: Dopo un’azione React svuota i campi non controllati da solo; `requestFormReset` chiede lo stesso reset da codice. Va chiamato dentro una transizione o un’azione.
cerca: requestFormReset reset form svuota campi react-dom azione invio programmatico
livello: avanzato
prova: compila

```jsx
import { startTransition } from 'react'
import { requestFormReset } from 'react-dom'

export default function Nota() {
  const svuota = (e) => startTransition(() => requestFormReset(e.currentTarget.form))
  return (
    <form>
      <textarea name="testo" aria-label="Nota" />
      <button type="button" onClick={svuota}>Salva e svuota</button>
    </form>
  )
}
```

## Valore iniziale di useDeferredValue {#deferred-iniziale}
sintassi: useDeferredValue(valore, valoreIniziale)
cosa: Il secondo argomento è ciò che il componente usa al primo disegno; il valore vero arriva subito dopo, in un disegno a bassa priorità.
cerca: useDeferredValue initialValue iniziale primo disegno differito react 19 ricerca
livello: avanzato
prova: esegui

```jsx
import { useDeferredValue } from 'react'

function Risultati({ testo }) {
  const differito = useDeferredValue(testo, '')
  return <p>Cerco «{differito}»</p>
}

export default function Cerca() {
  return <Risultati testo="Anna" />
}
```

## Animare le modifiche con ViewTransition {#view-transition}
sintassi: <ViewTransition>…</ViewTransition>
cosa: `ViewTransition` avvolge ciò che cambia dentro un `startTransition`: React usa le View Transitions del browser per animare l’ingresso, l’uscita e lo spostamento.
cerca: ViewTransition animazione transizione view transitions api cambio pagina startTransition css
livello: avanzato
prova: compila

Funziona solo con aggiornamenti dentro una transizione; per l’aspetto si usano i pseudo-elementi `::view-transition-*` in CSS.

```jsx
import { ViewTransition, startTransition, useState } from 'react'

export default function Scheda() {
  const [aperta, setAperta] = useState(false)
  return (
    <>
      <button onClick={() => startTransition(() => setAperta(!aperta))}>Alterna</button>
      <ViewTransition>{aperta ? <p>Dettaglio</p> : <p>Riepilogo</p>}</ViewTransition>
    </>
  )
}
```

## Etichettare la transizione con addTransitionType {#transizione-tipo}
sintassi: addTransitionType('nome')
cosa: Dentro un `startTransition` `addTransitionType` etichetta il cambiamento: le `ViewTransition` ricevono l’etichetta e possono scegliere un’animazione diversa, per esempio avanti e indietro.
cerca: addTransitionType tipo transizione animazione avanti indietro ViewTransition classe
livello: avanzato
prova: compila

```jsx
import { ViewTransition, addTransitionType, startTransition, useState } from 'react'

export default function Pagine() {
  const [pagina, setPagina] = useState(1)
  const vai = (n) => startTransition(() => {
    addTransitionType(n > pagina ? 'avanti' : 'indietro')
    setPagina(n)
  })
  return (
    <ViewTransition enter={{ avanti: 'da-destra', default: 'none' }}>
      <button onClick={() => vai(pagina + 1)}>Pagina {pagina}</button>
    </ViewTransition>
  )
}
```

## Pulizia di un ref con funzione {#ref-pulizia}
sintassi: ref={(nodo) => { …; return () => … }}
cosa: Da React 19 una funzione passata a `ref` può restituire una funzione di pulizia, chiamata quando l’elemento sparisce, come in un effetto. Prima riceveva `null`.
cerca: ref callback cleanup pulizia ResizeObserver IntersectionObserver osservatore nodo smontaggio
livello: medio
prova: esegui
vedi: react.ref-callback

Se restituisci una funzione, React non chiama più il ref con `null`.

```jsx
export default function Misura() {
  const aggancia = (nodo) => {
    const osservatore = new ResizeObserver(() => console.log(nodo.offsetWidth))
    osservatore.observe(nodo)
    return () => osservatore.disconnect()
  }
  return <div ref={aggancia}>Contenuto</div>
}
```

## Il vecchio forwardRef {#forwardref-vecchio}
sintassi: forwardRef((props, ref) => …)
cosa: `forwardRef` serviva per passare un ref a un componente; in React 19 `ref` è una prop normale, quindi non serve più e verrà deprecato. Il codice esistente continua a funzionare.
cerca: forwardRef deprecato legacy ref prop migrazione react 18 componente inoltra
livello: medio
prova: esegui
vedi: react.ref-come-prop

```jsx
import { forwardRef } from 'react'

const Campo = forwardRef(function Campo(props, ref) {
  return <input ref={ref} {...props} />
})

export default function Modulo() {
  return <Campo aria-label="Nome" />
}
```

## API rimosse in React 19 e le sostitute {#rimosse-19}
sintassi: ReactDOM.render → createRoot · propTypes → TypeScript
cosa: React 19 ha tolto `ReactDOM.render`, `hydrate`, `unmountComponentAtNode`, `findDOMNode`, `propTypes`, `defaultProps` nelle funzioni e le ref di testo (`ref="nome"`).
cerca: rimosso removed ReactDOM.render hydrate findDOMNode propTypes defaultProps string refs migrazione
livello: medio
prova: compila
vedi: react.aggiorna-react, react.props-default-props-rimosso

```jsx
import { createRoot, hydrateRoot } from 'react-dom/client'

// ReactDOM.render(<App />, nodo)        →  createRoot(nodo).render(<App />)
// ReactDOM.hydrate(<App />, nodo)       →  hydrateRoot(nodo, <App />)
// unmountComponentAtNode(nodo)          →  radice.unmount()
const nodo = document.getElementById('radice')
const radice = createRoot(nodo)
radice.render(<p>Rubrica</p>)
radice.unmount()
console.log(typeof hydrateRoot)
```

## Memorizzare una lettura per richiesta con cache {#cache-react}
sintassi: const leggi = cache(funzione)
cosa: Nei Server Component `cache` ricorda il risultato di una funzione per gli stessi argomenti nello stesso disegno: più componenti leggono il dato, la richiesta parte una sola volta.
cerca: cache react server components deduplicare richiesta memoizzare fetch stesso argomento
livello: avanzato
prova: compila
vedi: next.react-cache

```jsx
import { cache } from 'react'

const leggiContatto = cache(async (id) => {
  const risposta = await fetch(`/api/contatti/${id}`)
  return risposta.json()
})

export async function Titolo({ id }) {
  const contatto = await leggiContatto(id)
  return <h1>{contatto.nome}</h1>
}
```

## Tracciare i componenti con captureOwnerStack {#owner-stack}
sintassi: captureOwnerStack()
cosa: Restituisce, solo in sviluppo, la catena dei componenti che hanno creato quello in disegno: utile da mettere nei log degli errori.
cerca: captureOwnerStack stack componenti errore debug onCaughtError log sviluppo traccia
livello: avanzato
prova: compila

```jsx
import { captureOwnerStack } from 'react'
import { createRoot } from 'react-dom/client'

const radice = createRoot(document.getElementById('radice'), {
  onCaughtError(errore) {
    console.error(errore, captureOwnerStack())
  },
})
radice.render(<p>Rubrica</p>)
```

## Aggiornare subito la pagina con flushSync {#flushsync}
sintassi: flushSync(() => setX(valore))
cosa: `flushSync` costringe React a disegnare subito: serve quando devi leggere il DOM aggiornato nella riga dopo, per esempio per scorrere fino all’ultimo elemento.
cerca: flushSync react-dom aggiornamento sincrono dom scroll ultimo elemento batch
livello: medio
prova: compila

È un’uscita di emergenza: riduce le prestazioni, usala solo quando serve davvero.

```jsx
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'

export default function Messaggi() {
  const [righe, setRighe] = useState(['Ciao'])
  const fine = useRef(null)
  function invia() {
    flushSync(() => setRighe([...righe, 'Nuovo']))
    fine.current.scrollIntoView()
  }
  return <><ul>{righe.map((r, i) => <li key={i}>{r}</li>)}</ul><div ref={fine} /><button onClick={invia}>Invia</button></>
}
```

## Regole per useEffectEvent {#effect-event-regole}
sintassi: const alClic = useEffectEvent(() => …)
cosa: Una funzione creata con `useEffectEvent` si chiama solo dentro un effetto (o un’altra Effect Event) e non va messa tra le dipendenze: legge sempre i valori più recenti.
cerca: useEffectEvent regole dipendenze effetto lint non passare figli valori recenti
livello: medio
prova: esegui
vedi: react.effetto-evento

```jsx
import { useEffect, useEffectEvent } from 'react'

export default function Collegamento({ stanza = 'amici', tema = 'chiaro' }) {
  const connesso = useEffectEvent(() => console.log(`Connesso a ${stanza} (${tema})`))
  useEffect(() => {
    connesso()
  }, [stanza])
  return <p>{stanza}</p>
}
```
