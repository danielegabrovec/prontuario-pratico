---
argomento: server-idratazione
titolo: Rendering sul server e idratazione
intro: Disegnare i componenti in HTML con react-dom/server, streaming, prerender e gli errori di idratazione più comuni.
---

## Disegnare un componente in HTML con renderToString {#ss-render-string}
sintassi: renderToString(<Componente />)
cosa: `renderToString` di `react-dom/server` trasforma un componente in una stringa HTML, come fa un server prima di mandare la pagina. Gli effetti non vengono eseguiti.
cerca: renderToString react-dom/server ssr html stringa server side rendering componente node
livello: medio
prova: esegui

```jsx
import { renderToString } from 'react-dom/server'

const Saluto = ({ nome }) => <p>Ciao {nome}</p>

console.log(renderToString(<Saluto nome="Anna" />))
```

```uscita
<p>Ciao <!-- -->Anna</p>
```

## HTML pulito con renderToStaticMarkup {#ss-static-markup}
sintassi: renderToStaticMarkup(<Componente />)
cosa: Come `renderToString`, ma senza i commenti `<!-- -->` che servono all’idratazione: va bene per email e pagine che non avranno mai JavaScript lato client.
cerca: renderToStaticMarkup html statico email newsletter senza idratazione commenti marker
livello: medio
prova: esegui

Non usarlo per una pagina che poi verrà idratata con `hydrateRoot`.

```jsx
import { renderToStaticMarkup } from 'react-dom/server'

const Saluto = ({ nome }) => <p>Ciao {nome}</p>

console.log(renderToStaticMarkup(<Saluto nome="Anna" />))
```

```uscita
<p>Ciao Anna</p>
```

## Mandare l’HTML a pezzi con renderToPipeableStream {#ss-pipeable-stream}
sintassi: renderToPipeableStream(<App />, { onAllReady() { pipe(risposta) } })
cosa: In Node il disegno diventa un flusso: con `onShellReady` mandi subito la parte pronta e i confini di `Suspense` arrivano dopo; con `onAllReady` aspetti tutto, utile per crawler ed email.
cerca: renderToPipeableStream streaming ssr Suspense onShellReady onAllReady node stream pipe
livello: avanzato
prova: esegui

```jsx
import { Writable } from 'node:stream'
import { renderToPipeableStream } from 'react-dom/server'

let html = ''
const uscita = new Writable({
  write(pezzo, codifica, avanti) { html += pezzo; avanti() },
  final(avanti) { console.log(html); avanti() },
})
const { pipe } = renderToPipeableStream(<p>Rubrica</p>, { onAllReady: () => pipe(uscita) })
```

```uscita
<p>Rubrica</p>
```

## Preparare una pagina statica con prerender {#ss-prerender}
sintassi: const { prelude } = await prerender(<App />)
cosa: `prerender` di `react-dom/static` aspetta che tutti i dati siano pronti e restituisce l’HTML completo come flusso: serve per generare pagine statiche alla build.
cerca: prerender react-dom/static ssg pagina statica build html completo dati pronti
livello: avanzato
prova: esegui

```jsx
import { prerender } from 'react-dom/static'

const { prelude } = await prerender(<h1>Rubrica</h1>)
console.log(await new Response(prelude).text())
```

```uscita
<h1>Rubrica</h1>
```

## Errore di idratazione: il testo non coincide {#ss-mismatch}
sintassi: Hydration failed because the server rendered text didn’t match the client
cosa: Il primo disegno nel browser deve produrre lo stesso HTML del server. Orari, numeri casuali e `window` nel disegno lo rompono: metti il valore variabile in uno stato impostato da un effetto.
cerca: hydration failed mismatch Date.now Math.random testo diverso server client errore idratazione useEffect
livello: medio
prova: esegui
vedi: react.hydrate-root

```jsx
import { useEffect, useState } from 'react'

export default function Ora() {
  const [ora, setOra] = useState(null)
  useEffect(() => { setOra(new Date().toLocaleTimeString('it-IT')) }, [])
  return <p>{ora ?? 'Caricamento…'}</p>
}
```

## Tollerare una differenza di idratazione {#ss-suppress}
sintassi: <time suppressHydrationWarning>…</time>
cosa: L’attributo spegne l’avviso di idratazione per quel solo elemento, un livello di profondità: va bene per un orario che per forza differisce. Non usarlo per nascondere errori veri.
cerca: suppressHydrationWarning avviso idratazione orario data locale differenza server client time
livello: avanzato
prova: esegui

```jsx
export default function Aggiornato() {
  return (
    <p>
      Aggiornato alle{' '}
      <time suppressHydrationWarning>{new Date().toLocaleTimeString('it-IT')}</time>
    </p>
  )
}
```

## Sapere se il codice gira nel browser {#ss-is-client}
sintassi: useSyncExternalStore(() => () => {}, () => true, () => false)
cosa: Restituisce `false` sul server e durante l’idratazione, poi `true` nel browser, senza un disegno in più con effetto. Va bene per mostrare un componente che usa API del browser.
cerca: useIsClient montato browser solo client ssr hydration useSyncExternalStore getServerSnapshot window
livello: avanzato
prova: esegui

```jsx
import { useSyncExternalStore } from 'react'

const useIsClient = () => useSyncExternalStore(() => () => {}, () => true, () => false)

export default function Schermo() {
  return <p>{useIsClient() ? `Larghezza ${window.innerWidth}` : 'Sul server'}</p>
}
```

## Errore «window is not defined» {#ss-window-assente}
sintassi: typeof window !== 'undefined'
cosa: Sul server `window`, `document` e `localStorage` non esistono. Usali solo in effetti e gestori, che partono nel browser, oppure controlla `typeof window` prima di leggerli.
cerca: window is not defined document localStorage ssr server errore typeof window next
livello: base
prova: esegui

```jsx
import { useEffect, useState } from 'react'

export default function Tema() {
  const [tema, setTema] = useState('chiaro')
  useEffect(() => { setTema(localStorage.getItem('tema') ?? 'chiaro') }, [])
  return <p>Tema: {tema}</p>
}
```
