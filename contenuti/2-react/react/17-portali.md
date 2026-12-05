---
argomento: portali
titolo: Portali, modali e focus
intro: Disegnare un elemento fuori dal suo genitore nella pagina: modali, tooltip e il lavoro sul focus.
---

## Disegnare un elemento in un altro punto {#portale-base}
sintassi: createPortal(figli, nodoDom)
cosa: `createPortal` disegna i figli dentro un altro elemento del DOM, per esempio `document.body`, ma li lascia nell’albero React del componente.
cerca: createPortal portale portal react-dom body fuori genitore overlay
concetto: web.portale
livello: medio
vedi: react.portale-eventi, react.portale-modale

Serve quando un contenitore con `overflow: hidden` o `z-index` taglierebbe l’elemento.

```jsx
import { createPortal } from 'react-dom'

export default function Avviso({ children }) {
  return createPortal(<p role="status">{children}</p>, document.body)
}
```

## Disegnare in un contenitore dedicato {#portale-contenitore}
sintassi: createPortal(figli, document.getElementById('modali'))
cosa: Per tenere ordinati modali e avvisi crea nella pagina un `div` apposito accanto a quello dell’app e usalo come destinazione dei portali.
cerca: portale contenitore div modali index.html getElementById destinazione root
livello: medio

Il contenitore deve esistere prima del disegno: aggiungilo a `index.html`.

```jsx
import { createPortal } from 'react-dom'

// In index.html: <div id="modali"></div> accanto a <div id="root"></div>
export function Notifica({ testo }) {
  const destinazione = document.getElementById('modali')
  return destinazione && createPortal(<p role="status">{testo}</p>, destinazione)
}
```

## Creare una finestra modale {#portale-modale}
sintassi: if (!aperta) return null; return createPortal(…, document.body)
cosa: Una modale è un portale con uno sfondo e un riquadro: `aperta` decide se esiste, `chiudi` arriva dal genitore.
cerca: modale modal dialog finestra sovrapposta popup overlay portale aprire chiudere
livello: medio
vedi: react.ricetta-dialogo

```jsx
import { createPortal } from 'react-dom'

export function Modale({ aperta, chiudi, children }) {
  if (!aperta) return null
  return createPortal(
    <div role="dialog" aria-modal="true" className="modale">
      {children}
      <button onClick={chiudi}>Chiudi</button>
    </div>,
    document.body,
  )
}
```

## Rendere accessibile una modale {#portale-modale-accessibile}
sintassi: role="dialog" aria-modal="true" aria-labelledby={id}
cosa: Il ruolo `dialog` e `aria-modal` dicono alle tecnologie assistive che il resto è inattivo; `aria-labelledby` collega il titolo al riquadro.
cerca: accessibilità aria-modal aria-labelledby role dialog lettore schermo modale titolo
livello: medio
vedi: react.hook-useid

```jsx
import { useId } from 'react'
import { createPortal } from 'react-dom'

export function Modale({ titolo, children }) {
  const idTitolo = useId()
  return createPortal(
    <div role="dialog" aria-modal="true" aria-labelledby={idTitolo}>
      <h2 id={idTitolo}>{titolo}</h2>
      {children}
    </div>,
    document.body,
  )
}
```

## Chiudere la modale con Esc o un clic fuori {#portale-chiusura}
sintassi: onClick={chiudi}  ·  e.key === 'Escape'
cosa: Esc si ascolta su `document` in un effetto; il clic sullo sfondo chiude, ma quello sul riquadro deve fermare la propagazione.
cerca: chiudere modale Escape Esc clic sfondo backdrop stopPropagation tastiera
livello: medio
vedi: react.effetto-scorciatoia

```jsx
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
export function Modale({ chiudi, children }) {
  useEffect(() => {
    const premuto = (e) => e.key === 'Escape' && chiudi()
    document.addEventListener('keydown', premuto)
    return () => document.removeEventListener('keydown', premuto)
  }, [chiudi])
  return createPortal(
    <div className="sfondo" onClick={chiudi}>
      <div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>,
    document.body,
  )
}
```

## Spostare il focus nella modale e riportarlo {#portale-focus}
sintassi: document.activeElement  ·  elemento.focus()
cosa: All’apertura memorizza l’elemento che aveva il focus e, nella pulizia dell’effetto, restituiscigli il focus: chi usa la tastiera non perde il punto.
cerca: focus modale activeElement restituire focus tastiera autoFocus accessibilità chiusura
livello: avanzato
vedi: react.ref-focus

`autoFocus` su un campo della modale sposta il focus all’apertura.

```jsx
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
export function Modale({ chiudi }) {
  useEffect(() => {
    const prima = document.activeElement
    return () => prima.focus()
  }, [])
  return createPortal(
    <div role="dialog" aria-modal="true">
      <input autoFocus aria-label="Nome" />
      <button onClick={chiudi}>Chiudi</button>
    </div>,
    document.body,
  )
}
```

## Rendere inerte il resto della pagina {#portale-inerte}
sintassi: <main inert={aperta}>
cosa: L’attributo `inert` toglie focus e clic a un’intera parte della pagina: con una modale aperta evita che Tab esca dalla finestra.
cerca: inert attributo focus trap bloccare pagina sotto modale tab sfondo inattivo
livello: avanzato
prova: esegui
da: React 19

Con l’elemento `dialog` aperto con `showModal()` il browser lo fa già da solo.

```jsx
import { useState } from 'react'

export default function Pagina() {
  const [aperta, setAperta] = useState(false)
  return (
    <>
      <main inert={aperta}>
        <button onClick={() => setAperta(true)}>Apri</button>
      </main>
      {aperta && <dialog open><button onClick={() => setAperta(false)}>Chiudi</button></dialog>}
    </>
  )
}
```

## Mostrare un suggerimento fuori dal contenitore {#portale-tooltip}
sintassi: elemento.getBoundingClientRect()
cosa: Un tooltip disegnato nel `body` non viene tagliato dai genitori: misura l’elemento con `getBoundingClientRect` e posiziona il suggerimento con `position: fixed`.
cerca: tooltip suggerimento popover getBoundingClientRect position fixed hover portale
livello: avanzato
vedi: react.ref-misura

```jsx
import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
export function ConSuggerimento({ testo, children }) {
  const rif = useRef(null)
  const [pos, setPos] = useState(null)
  return (
    <span ref={rif} onMouseEnter={() => setPos(rif.current.getBoundingClientRect())} onMouseLeave={() => setPos(null)}>
      {children}
      {pos && createPortal(<div role="tooltip" style={{ position: 'fixed', top: pos.bottom, left: pos.left }}>{testo}</div>, document.body)}
    </span>
  )
}
```

## Capire dove risalgono gli eventi di un portale {#portale-eventi}
sintassi: onClick sul genitore del portale
cosa: Un evento del portale risale ai genitori React, non a quelli del DOM: un `onClick` sul genitore scatta anche per i clic dentro il portale.
cerca: portale evento bubbling propagazione genitore albero React DOM stopPropagation sorpresa
livello: avanzato

Se non lo vuoi, ferma la propagazione nel portale con `e.stopPropagation()`.

```jsx
import { createPortal } from 'react-dom'

export default function Scheda() {
  return (
    <div onClick={() => console.log('Il clic risale fino alla scheda')}>
      {createPortal(<button>Nel body</button>, document.body)}
    </div>
  )
}
```
