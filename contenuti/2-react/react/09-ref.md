---
argomento: ref
titolo: Ref
intro: useRef per toccare gli elementi della pagina e per conservare valori che non ridisegnano.
---

## Prendere un elemento della pagina con un ref {#ref-dom}
sintassi: const campo = useRef(null)  ·  <input ref={campo} />
cosa: `useRef` crea un contenitore; assegnato all’attributo `ref`, React ci mette l’elemento DOM in `campo.current`.
cerca: useRef DOM elemento nodo current riferimento ref attributo querySelector
concetto: web.ref-elemento
livello: base
vedi: react.ref-focus

Prima del primo disegno `current` vale `null`: usalo nei gestori e negli effetti.

```jsx
import { useRef } from 'react'

export default function Campo() {
  const campo = useRef(null)
  return (
    <>
      <input ref={campo} />
      <button onClick={() => console.log(campo.current.value)}>Leggi</button>
    </>
  )
}
```

## Spostare il cursore in un campo {#ref-focus}
sintassi: campo.current.focus()
cosa: Il metodo `focus()` appartiene all’elemento DOM, quindi si chiama dal ref: tipico dopo un clic o un errore.
cerca: focus cursore campo input metodo DOM select scegliere testo
livello: base

Per selezionare tutto il testo del campo usa `campo.current.select()`.

```jsx
import { useRef } from 'react'

export default function Cerca() {
  const campo = useRef(null)
  return (
    <>
      <input ref={campo} placeholder="Nome" />
      <button onClick={() => campo.current.focus()}>Vai al campo</button>
    </>
  )
}
```

## Conservare un valore senza ridisegnare {#ref-valore}
sintassi: const conteggio = useRef(0)  ·  conteggio.current += 1
cosa: Un ref conserva un valore tra un disegno e l’altro, ma cambiarlo non ridisegna il componente.
cerca: useRef valore mutabile contatore silenzioso istanza variabile persistente senza render
livello: medio

Se il valore va mostrato nella pagina, deve stare nello stato.

```jsx
import { useRef } from 'react'

export default function Clic() {
  const conteggio = useRef(0)
  function premi() {
    conteggio.current += 1
    console.log('Clic:', conteggio.current)
  }
  return <button onClick={premi}>Premi e guarda la console</button>
}
```

## Cambiare un ref non aggiorna la pagina {#ref-no-render}
cosa: Il testo con `ref.current` resta quello di prima finché qualcos’altro non fa ridisegnare il componente.
cerca: ref non aggiorna render current valore vecchio ridisegnare trappola stato
livello: medio

Mostrare `ref.current` nel disegno dà valori vecchi: leggi e scrivi il ref nei gestori e negli effetti.

```jsx
import { useRef, useState } from 'react'

export default function Clic() {
  const [, ridisegna] = useState(0)
  const clic = useRef(0)
  return (
    <>
      <button onClick={() => { clic.current += 1 }}>Conta</button>
      <button onClick={() => ridisegna((n) => n + 1)}>Mostra</button>
      <p>Clic contati: {clic.current}</p>
    </>
  )
}
```

## Conservare l’id di un timer {#ref-timer}
sintassi: timer.current = setTimeout(…)  ·  clearTimeout(timer.current)
cosa: L’identificatore di un timer serve per annullarlo ma non per disegnare: tienilo in un ref, non nello stato.
cerca: setTimeout clearTimeout id timer annullare allarme ref interval fermare
livello: medio

```jsx
import { useRef, useState } from 'react'

export default function Allarme() {
  const timer = useRef(null)
  const [stato, setStato] = useState('fermo')
  function avvia() {
    timer.current = setTimeout(() => setStato('suonato'), 2000)
    setStato('in attesa')
  }
  function annulla() {
    clearTimeout(timer.current)
    setStato('fermo')
  }
  return <><button onClick={avvia}>Avvia</button><button onClick={annulla}>Annulla</button> {stato}</>
}
```

## Misurare un elemento {#ref-misura}
sintassi: elemento.current.getBoundingClientRect()
cosa: Con un ref leggi dimensioni e posizione reali di un elemento, ad esempio al clic o in un effetto.
cerca: misurare dimensioni larghezza altezza getBoundingClientRect offsetHeight posizione
livello: medio
vedi: react.effetto-layout

```jsx
import { useRef, useState } from 'react'

export default function Riquadro() {
  const riquadro = useRef(null)
  const [larghezza, setLarghezza] = useState(0)
  const misura = () => setLarghezza(riquadro.current.getBoundingClientRect().width)
  return (
    <>
      <div ref={riquadro} style={{ width: '50%' }}>Riquadro</div>
      <button onClick={misura}>Misura</button>
      <p>{larghezza} px</p>
    </>
  )
}
```

## Scorrere fino a un elemento {#ref-scorri}
sintassi: elemento.current.scrollIntoView({ behavior: 'smooth' })
cosa: `scrollIntoView` porta l’elemento nella parte visibile della pagina, con scorrimento morbido se lo chiedi.
cerca: scrollIntoView scorrere vai a ancora posizione smooth fondo cima
livello: base

```jsx
import { useRef } from 'react'

export default function Fondo() {
  const fine = useRef(null)
  return (
    <>
      <button onClick={() => fine.current.scrollIntoView({ behavior: 'smooth' })}>Vai in fondo</button>
      <div style={{ height: 800 }} />
      <p ref={fine}>Fine pagina</p>
    </>
  )
}
```

## Tenere un ref per ogni elemento di un elenco {#ref-lista}
sintassi: ref={(el) => { mappa.set(chiave, el); return () => { mappa.delete(chiave) } }}
cosa: Non puoi chiamare `useRef` dentro `map`: usa una funzione come ref che salva ogni elemento in una `Map`.
cerca: lista di ref map ref multipli elenco callback ref array elementi Map
livello: avanzato
da: React 19

In React 19 la funzione ref può restituire una pulizia, eseguita quando l’elemento sparisce.

```jsx
import { useRef } from 'react'

const nomi = ['Anna', 'Marco', 'Giulia']

export default function Elenco() {
  const righe = useRef(new Map())
  return (
    <>
      <button onClick={() => righe.current.get('Giulia').scrollIntoView()}>Vai a Giulia</button>
      {nomi.map((n) => (
        <p key={n} ref={(el) => { righe.current.set(n, el); return () => { righe.current.delete(n) } }}>{n}</p>
      ))}
    </>
  )
}
```

## Usare una funzione come ref {#ref-callback}
sintassi: ref={(elemento) => { … }}
cosa: Il ref può essere una funzione che React chiama quando l’elemento compare: utile per reagire subito all’arrivo dell’elemento.
cerca: callback ref funzione ref useCallback elemento compare misura mount
livello: avanzato

Avvolgila in `useCallback` per non farla richiamare a ogni disegno.

```jsx
import { useCallback, useState } from 'react'

export default function Altezza() {
  const [altezza, setAltezza] = useState(0)
  const misura = useCallback((el) => {
    if (el) setAltezza(el.offsetHeight)
  }, [])
  return <div ref={misura}>Altezza: {altezza} px</div>
}
```

## Passare un ref a un componente figlio {#ref-come-prop}
sintassi: function Campo({ ref }) { … <input ref={ref} /> }
cosa: In React 19 `ref` è una prop normale dei componenti funzione: il genitore la passa e il figlio la inoltra all’elemento.
cerca: ref prop forwardRef figlio componente passare ref React 19 inoltrare
livello: medio
da: React 19
vedi: tsx.ref-come-prop, react.ref-handle

`forwardRef` non serve più, ma continua a funzionare.

```jsx
import { useRef } from 'react'

function Campo({ ref, etichetta }) {
  return <label>{etichetta} <input ref={ref} /></label>
}

export default function Modulo() {
  const nome = useRef(null)
  return (
    <>
      <Campo ref={nome} etichetta="Nome" />
      <button onClick={() => nome.current.focus()}>Vai al nome</button>
    </>
  )
}
```

## Mostrare al genitore solo alcuni metodi {#ref-handle}
sintassi: useImperativeHandle(ref, () => ({ metodo }))
cosa: Invece di dare al genitore l’intero elemento DOM, esponi solo i metodi che vuoi, con nomi tuoi.
cerca: useImperativeHandle esporre metodi API imperativa ref genitore svuota focalizza
livello: avanzato

Si usa di rado: prima prova con props e stato.

```jsx
import { useImperativeHandle, useRef } from 'react'

function Ricerca({ ref }) {
  const campo = useRef(null)
  useImperativeHandle(ref, () => ({ svuota: () => { campo.current.value = '' } }))
  return <input ref={campo} />
}

export default function App() {
  const ricerca = useRef(null)
  return <><Ricerca ref={ricerca} /><button onClick={() => ricerca.current.svuota()}>Svuota</button></>
}
```

## Comandare un video o un audio {#ref-video}
sintassi: video.current.play()  ·  video.current.pause()
cosa: Gli elementi multimediali hanno metodi che non esistono come props: si chiamano dal ref.
cerca: video audio play pause riproduci media controllare HTMLMediaElement
livello: medio

```jsx
import { useRef } from 'react'

export default function Anteprima() {
  const video = useRef(null)
  return (
    <>
      <video ref={video} src="/anteprima.mp4" />
      <button onClick={() => video.current.play()}>Riproduci</button>
      <button onClick={() => video.current.pause()}>Pausa</button>
    </>
  )
}
```

## Chiudere un menu cliccando fuori {#ref-clic-fuori}
sintassi: elemento.current.contains(e.target)
cosa: Un ascoltatore su `document` controlla con `contains` se il clic è dentro l’elemento; se no, chiude il menu.
cerca: click outside fuori chiudere menu popup contains mousedown dropdown
livello: medio

```jsx
import { useEffect, useRef, useState } from 'react'

export default function Menu() {
  const [aperto, setAperto] = useState(true)
  const menu = useRef(null)
  useEffect(() => {
    const fuori = (e) => { if (!menu.current?.contains(e.target)) setAperto(false) }
    document.addEventListener('mousedown', fuori)
    return () => document.removeEventListener('mousedown', fuori)
  }, [])
  return aperto ? <ul ref={menu}><li>Anna</li></ul> : <p>Chiuso</p>
}
```
