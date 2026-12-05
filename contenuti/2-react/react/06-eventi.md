---
argomento: eventi
titolo: Eventi
intro: Reagire a clic, digitazione, invio di moduli, tastiera e mouse.
---

## Reagire a un clic {#evento-click}
sintassi: <button onClick={gestore}>
cosa: `onClick` riceve una funzione che React chiama quando l’utente preme l’elemento.
cerca: click onClick pulsante gestore handler evento premere
concetto: web.evento-click
livello: base
vedi: react.evento-passa-non-chiama

I nomi degli eventi si scrivono in camelCase: `onClick`, non `onclick`.

```jsx
import { useState } from 'react'

export default function Saluto() {
  const [messaggio, setMessaggio] = useState('')
  function saluta() {
    setMessaggio('Ciao, Anna!')
  }
  return (
    <>
      <button onClick={saluta}>Saluta</button>
      <p>{messaggio}</p>
    </>
  )
}
```

## Passare la funzione, non chiamarla {#evento-passa-non-chiama}
sintassi: onClick={salva}   non   onClick={salva()}
cosa: Scrivi il nome della funzione senza parentesi, oppure una funzione freccia che la chiama: con le parentesi parte subito, durante il disegno.
cerca: parentesi chiamata immediata too many re-renders errore setN gestore
livello: base

Con `onClick={setN(1)}` lo stato cambia a ogni disegno e React si ferma con l’errore «Too many re-renders».

```jsx
export default function Pulsante() {
  function salva() {
    console.log('Salvato')
  }
  return (
    <>
      <button onClick={salva}>Passo la funzione</button>
      <button onClick={() => salva()}>Una funzione che la chiama</button>
    </>
  )
}
```

## Passare un argomento al gestore {#evento-argomento}
sintassi: onClick={() => gestore(valore)}
cosa: Dentro un `map`, una funzione freccia ricorda il valore dell’elemento e lo passa al gestore.
cerca: argomento parametro map id elemento freccia callback elenco clic
livello: base

```jsx
import { useState } from 'react'

const nomi = ['Anna', 'Marco', 'Giulia']

export default function Elenco() {
  const [scelto, setScelto] = useState('')
  return (
    <>
      {nomi.map((n) => <button key={n} onClick={() => setScelto(n)}>{n}</button>)}
      <p>Scelto: {scelto}</p>
    </>
  )
}
```

## Reagire alla digitazione {#evento-change}
sintassi: <input onChange={(e) => … e.target.value}>
cosa: In React `onChange` scatta a ogni carattere digitato, non solo quando il campo perde il focus; il testo sta in `e.target.value`.
cerca: onChange input digitazione e.target.value tastiera testo campo
concetto: web.evento-input
livello: base
vedi: react.form-testo

```jsx
import { useState } from 'react'

export default function Campo() {
  const [testo, setTesto] = useState('')
  return (
    <>
      <input onChange={(e) => setTesto(e.target.value)} />
      <p>Hai scritto: {testo}</p>
    </>
  )
}
```

## Reagire all’invio di un modulo {#evento-submit}
sintassi: <form onSubmit={(e) => { e.preventDefault() … }}>
cosa: `onSubmit` scatta con il pulsante e con Invio; chiama `e.preventDefault()` per non ricaricare la pagina.
cerca: submit form invio preventDefault ricarica pagina modulo enter
concetto: web.invio-form
livello: base

```jsx
import { useState } from 'react'

export default function Modulo() {
  const [nome, setNome] = useState('')
  function invia(e) {
    e.preventDefault()
    console.log('Invio', nome)
  }
  return (
    <form onSubmit={invia}>
      <input value={nome} onChange={(e) => setNome(e.target.value)} />
      <button>Invia</button>
    </form>
  )
}
```

## Fermare il comportamento predefinito {#evento-prevent-default}
sintassi: e.preventDefault()
cosa: Impedisce al browser di fare ciò che farebbe da solo: seguire un collegamento, inviare un modulo, aprire un menu.
cerca: preventDefault link href bloccare comportamento browser annullare default
livello: base

Non ferma la propagazione dell’evento: per quella serve `stopPropagation`.

```jsx
export default function Collegamento() {
  function apri(e) {
    e.preventDefault()
    console.log('Non cambio pagina')
  }
  return <a href="/contatti" onClick={apri}>Contatti</a>
}
```

## L’oggetto evento di React {#evento-sintetico}
sintassi: (e) => e.type  ·  e.nativeEvent
cosa: Il gestore riceve un evento di React che ha la stessa forma di quello del browser, uguale in tutti i browser; l’originale è in `e.nativeEvent`.
cerca: SyntheticEvent evento sintetico nativeEvent type oggetto e parametro
livello: medio

Dalla versione 17 non serve più `e.persist()`: puoi leggere l’evento anche dopo un `await`.

```jsx
import { useState } from 'react'

export default function Evento() {
  const [tipo, setTipo] = useState('')
  return (
    <button onClick={(e) => setTipo(`${e.type} con ${e.nativeEvent.constructor.name}`)}>
      {tipo || 'Premi'}
    </button>
  )
}
```

## Distinguere target e currentTarget {#evento-target}
sintassi: e.target  ·  e.currentTarget
cosa: `target` è l’elemento colpito davvero dal clic, `currentTarget` è quello a cui hai attaccato il gestore.
cerca: target currentTarget bersaglio figlio propagazione elemento cliccato
livello: medio

Dopo un `await` `currentTarget` vale `null`: leggilo prima.

```jsx
import { useState } from 'react'

export default function Riquadro() {
  const [diretto, setDiretto] = useState(null)
  return (
    <div onClick={(e) => setDiretto(e.target === e.currentTarget)}>
      <button>Premi il pulsante</button>
      <p>Clic diretto sul riquadro: {String(diretto)}</p>
    </div>
  )
}
```

## Fermare la propagazione di un evento {#evento-stop-propagation}
sintassi: e.stopPropagation()
cosa: Un clic sul pulsante sale anche ai genitori: `stopPropagation` lo ferma, così il gestore del genitore non parte.
cerca: stopPropagation bubbling propagazione bolla genitore pulsante riga annidato
livello: medio

```jsx
import { useState } from 'react'

export default function Riga() {
  const [log, setLog] = useState('')
  return (
    <div onClick={() => setLog('riga')}>
      Anna{' '}
      <button onClick={(e) => { e.stopPropagation(); setLog('elimina') }}>Elimina</button>
      <p>Ultimo clic: {log}</p>
    </div>
  )
}
```

## Intercettare un evento prima del figlio {#evento-cattura}
sintassi: onClickCapture={gestore}
cosa: Con il suffisso `Capture` il gestore parte in discesa, prima di quelli dell’elemento colpito: ordine cattura, bersaglio, bolla.
cerca: capture cattura fase discesa onClickCapture ordine eventi bubbling
livello: avanzato

```jsx
export default function Ordine() {
  return (
    <div
      onClickCapture={() => console.log('1 cattura')}
      onClick={() => console.log('3 bolla')}
    >
      <button onClick={() => console.log('2 bersaglio')}>Premi</button>
    </div>
  )
}
```

## Leggere i tasti premuti {#evento-tastiera}
sintassi: onKeyDown={(e) => e.key === 'Enter'}
cosa: `e.key` dà il nome del tasto («Enter», «Escape», «a»); `e.ctrlKey` e `e.shiftKey` dicono i modificatori.
cerca: keydown tastiera tasto Enter Escape key shortcut keyboard onKeyUp
concetto: web.evento-tastiera
livello: base

Per l’Invio in un campo spesso serve solo un `form` con `onSubmit`.

```jsx
import { useState } from 'react'

export default function Ricerca() {
  const [testo, setTesto] = useState('')
  function tasto(e) {
    if (e.key === 'Enter') console.log('Cerco', testo)
    if (e.key === 'Escape') setTesto('')
  }
  return <input value={testo} onChange={(e) => setTesto(e.target.value)} onKeyDown={tasto} />
}
```

## Passaggio del mouse sopra un elemento {#evento-mouse}
sintassi: onMouseEnter={…} onMouseLeave={…}
cosa: `onMouseEnter` e `onMouseLeave` segnalano l’ingresso e l’uscita del puntatore, senza salire dai figli.
cerca: hover mouse passaggio puntatore enter leave over onMouseOver
livello: base

Per effetti puramente visivi usa il CSS `:hover`, più semplice.

```jsx
import { useState } from 'react'

export default function Passaggio() {
  const [sopra, setSopra] = useState(false)
  return (
    <p onMouseEnter={() => setSopra(true)} onMouseLeave={() => setSopra(false)}>
      {sopra ? 'Sei sopra Anna Bianchi' : 'Passa il mouse'}
    </p>
  )
}
```

## Entrare e uscire da un campo {#evento-focus-blur}
sintassi: onFocus={…} onBlur={…}
cosa: `onFocus` scatta quando il campo riceve il cursore, `onBlur` quando lo perde; in React salgono ai genitori, come `focusin` e `focusout`.
cerca: focus blur campo cursore perde attivo aiuto validazione focusin
livello: base

`onBlur` è il momento classico per controllare un campo.

```jsx
import { useState } from 'react'

export default function Campo() {
  const [attivo, setAttivo] = useState(false)
  return (
    <>
      <input onFocus={() => setAttivo(true)} onBlur={() => setAttivo(false)} />
      {attivo && <small>Scrivi il nome del contatto</small>}
    </>
  )
}
```

## Un solo gestore per più pulsanti {#evento-dataset}
sintassi: data-nome="…"  ·  e.currentTarget.dataset.nome
cosa: Metti un attributo `data-` su ogni elemento e leggilo dal gestore con `e.currentTarget.dataset`.
cerca: data attribute dataset gestore comune pulsanti più elementi un solo handler
livello: medio

```jsx
import { useState } from 'react'

export default function Gruppi() {
  const [gruppo, setGruppo] = useState('')
  const scegli = (e) => setGruppo(e.currentTarget.dataset.gruppo)
  return (
    <>
      <button data-gruppo="Amici" onClick={scegli}>Amici</button>
      <button data-gruppo="Lavoro" onClick={scegli}>Lavoro</button>
      <p>{gruppo}</p>
    </>
  )
}
```

## Seguire lo scorrimento {#evento-scroll}
sintassi: onScroll={(e) => e.currentTarget.scrollTop}
cosa: `onScroll` si attiva mentre un contenitore con barre viene scorso; `scrollTop` dice quanto è sceso.
cerca: scroll scorrimento scrollTop barra contenitore overflow posizione
livello: medio

L’evento scatta di continuo: evita lavori pesanti nel gestore.

```jsx
import { useState } from 'react'

export default function Scorri() {
  const [pos, setPos] = useState(0)
  return (
    <div style={{ height: 60, overflow: 'auto' }} onScroll={(e) => setPos(e.currentTarget.scrollTop)}>
      <p style={{ height: 200 }}>Scorrimento: {pos} px</p>
    </div>
  )
}
```
