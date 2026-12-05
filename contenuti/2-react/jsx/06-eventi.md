---
argomento: eventi
titolo: Eventi nel JSX
intro: Come si collegano i gestori agli elementi: inline o a parte, eventi meno comuni e il gestore di un componente.
---

## Scrivere il gestore dentro il JSX o a parte {#gestore-inline-nominato}
sintassi: onClick={() => …}   onClick={nomeFunzione}
cosa: Una funzione freccia inline va bene per una riga; se il gestore ha più istruzioni o serve in più punti, scrivilo come funzione con un nome e passalo senza parentesi.
cerca: inline arrow handler funzione nominata gestore leggibilità onClick dichiarare
concetto: web.evento-click
livello: base
prova: esegui
vedi: react.evento-passa-non-chiama

Il nome del gestore comincia per convenzione con un verbo: `salva`, `elimina`, `scegli`.

```jsx
export default function Azioni() {
  function salva() {
    console.log('Salvato')
  }
  return (
    <>
      <button onClick={salva}>Salva</button>
      <button onClick={() => console.log('Eliminato')}>Elimina</button>
    </>
  )
}
```

## Passare insieme l’evento e un valore {#evento-e-argomento}
sintassi: onClick={(e) => gestore(e, valore)}
cosa: Una freccia inline riceve l’evento da React e lo gira alla tua funzione insieme ai dati dell’elemento corrente.
cerca: evento argomento extra parametro id event e map passare insieme secondo argomento
livello: base
prova: esegui
vedi: react.evento-argomento

Gli argomenti li scegli tu: l’evento non arriva da solo se non lo nomini.

```jsx
export default function Elenco() {
  function elimina(e, id) {
    console.log('Elimino', id, 'con', e.type)
  }
  return (
    <ul>
      {[1, 2].map((id) => (
        <li key={id}>Contatto {id} <button onClick={(e) => elimina(e, id)}>Elimina</button></li>
      ))}
    </ul>
  )
}
```

## Una funzione che crea il gestore {#gestore-curry}
sintassi: const scegli = (valore) => () => …
cosa: Una funzione che restituisce un’altra funzione permette di scrivere `onClick={scegli('Lavoro')}`: la prima chiamata avviene nel disegno, la seconda al clic.
cerca: curry funzione che restituisce funzione gestore factory closure currying handler
livello: medio
prova: esegui

È equivalente a `onClick={() => setGruppo('Lavoro')}`, ma più corto se i pulsanti sono tanti.

```jsx
import { useState } from 'react'

export default function Gruppi() {
  const [gruppo, setGruppo] = useState('Amici')
  const scegli = (nome) => () => setGruppo(nome)
  return (
    <>
      <button onClick={scegli('Famiglia')}>Famiglia</button>
      <button onClick={scegli('Lavoro')}>Lavoro</button>
      <p>{gruppo}</p>
    </>
  )
}
```

## Un gestore asincrono {#gestore-async}
sintassi: async function invia(e) { e.preventDefault(); await … }
cosa: Un gestore può essere `async`. Chiama `preventDefault()` prima del primo `await`: dopo, il browser ha già eseguito l’azione predefinita.
cerca: async await gestore submit preventDefault attesa promessa evento asincrono
livello: medio
prova: esegui

Dopo un `await` anche `e.currentTarget` vale `null`: leggilo prima.

```jsx
import { useState } from 'react'

export default function Invio() {
  const [esito, setEsito] = useState('')
  async function invia(e) {
    e.preventDefault()
    await new Promise((fine) => setTimeout(fine, 100))
    setEsito('Inviato')
  }
  return <form onSubmit={invia}><button>Invia</button><p>{esito}</p></form>
}
```

## Reagire al doppio clic {#doppio-clic}
sintassi: onDoubleClick={gestore}
cosa: `onDoubleClick` scatta con due clic ravvicinati: tipico per passare da un testo a un campo da modificare.
cerca: doppio clic double click modifica inline rinomina testo modificabile dblclick
livello: base
prova: esegui

Il doppio clic non si usa con il tocco: offri sempre anche un pulsante «Modifica».

```jsx
import { useState } from 'react'

export default function Nome() {
  const [modifica, setModifica] = useState(false)
  return modifica
    ? <input defaultValue="Anna Bianchi" onBlur={() => setModifica(false)} autoFocus />
    : <span onDoubleClick={() => setModifica(true)}>Anna Bianchi</span>
}
```

## Intercettare il clic destro {#clic-destro}
sintassi: onContextMenu={(e) => e.preventDefault()}
cosa: `onContextMenu` scatta con il tasto destro; con `preventDefault()` il menu del browser non si apre e puoi mostrare il tuo.
cerca: tasto destro context menu menu contestuale clientX clientY right click personalizzato
livello: medio
prova: esegui

`clientX` e `clientY` dicono dove mostrare il menu.

```jsx
export default function Scheda() {
  function menu(e) {
    e.preventDefault()
    console.log('Menu in', e.clientX, e.clientY)
  }
  return <p onContextMenu={menu}>Anna Bianchi (tasto destro)</p>
}
```

## Trascinare un elemento {#trascina}
sintassi: draggable  onDragStart  onDragOver  onDrop
cosa: Per il trascinamento servono `draggable` sull’origine, `onDragOver` con `preventDefault()` sulla destinazione (altrimenti non accetta) e `onDrop` per leggere il dato.
cerca: drag drop trascinamento dataTransfer dragover draggable lasciare spostare
livello: avanzato
prova: esegui

Il dato passa da `e.dataTransfer`, che accetta solo testo.

```jsx
export default function Cestino() {
  const lascia = (e) => console.log('Lasciato', e.dataTransfer.getData('text/plain'))
  return (
    <>
      <p draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', 'Anna')}>
        Trascina Anna
      </p>
      <div onDragOver={(e) => e.preventDefault()} onDrop={lascia}>
        Lascia qui
      </div>
    </>
  )
}
```

## Controllare il testo incollato {#incolla}
sintassi: onPaste={(e) => e.clipboardData.getData('text')}
cosa: `onPaste` dà accesso al testo degli appunti prima che finisca nel campo: puoi pulirlo, per esempio tenere solo le cifre.
cerca: paste incolla clipboard appunti clipboardData getData pulire telefono
livello: medio
prova: esegui

Con `preventDefault()` blocchi l’incolla normale e scrivi tu il valore.

```jsx
export default function Telefono() {
  function incolla(e) {
    e.preventDefault()
    const testo = e.clipboardData.getData('text')
    e.currentTarget.value = testo.replace(/\D/g, '')
  }
  return <input onPaste={incolla} placeholder="Solo cifre" />
}
```

## Sostituire un’immagine che non si carica {#immagine-errore}
sintassi: <img onError={…} onLoad={…} />
cosa: `onError` scatta se l’immagine non si carica: cambia `src` con una immagine di riserva. Controlla di non rimettere la stessa, o il ciclo non finisce più.
cerca: img onError fallback immagine rotta non si carica placeholder onLoad avatar
livello: medio
prova: esegui

`onLoad` scatta a caricamento finito: serve per togliere uno scheletro di attesa.

```jsx
export default function Foto() {
  return (
    <img
      src="/foto/non-esiste.jpg"
      alt="Anna Bianchi"
      onError={(e) => {
        if (!e.currentTarget.src.endsWith('vuoto.png')) e.currentTarget.src = '/foto/vuoto.png'
      }}
    />
  )
}
```

## Sapere quando un details si apre {#details-toggle}
sintassi: <details onToggle={(e) => e.currentTarget.open}>
cosa: L’elemento `details` segnala l’apertura e la chiusura con `onToggle`; lo stato aperto è nella proprietà `open`.
cerca: details summary toggle aperto chiuso fisarmonica accordion open evento nativo
livello: medio
prova: esegui

`details` è già una fisarmonica pronta, senza stato: usa `onToggle` solo se ti serve saperlo.

```jsx
import { useState } from 'react'

export default function Dettagli() {
  const [aperto, setAperto] = useState(false)
  return (
    <details onToggle={(e) => setAperto(e.currentTarget.open)}>
      <summary>Indirizzo</summary>
      <p>Via Roma 1, Torino</p>
      <p>{aperto ? 'Aperto' : 'Chiuso'}</p>
    </details>
  )
}
```

## Ascoltare tutti i campi dal modulo {#cambio-sul-form}
sintassi: <form onChange={(e) => e.target.name}>
cosa: Gli eventi salgono ai genitori: un solo `onChange` sul `form` intercetta la modifica di ogni campo, e `e.target` dice quale.
cerca: onChange form bubbling delegazione un solo gestore tutti i campi name target
livello: medio
prova: esegui
vedi: react.form-un-solo-stato

Utile per salvare una bozza; per tenere ogni campo nello stato resta meglio il pattern con `name`.

```jsx
export default function Modulo() {
  function cambia(e) {
    console.log(e.target.name, '=', e.target.value)
  }
  return (
    <form onChange={cambia}>
      <input name="nome" defaultValue="Anna" />
      <input name="citta" defaultValue="Roma" />
    </form>
  )
}
```

## Perché onClick su un componente non fa niente {#onclick-componente}
sintassi: function Pulsante({ onClick }) { return <button onClick={onClick} /> }
cosa: Su un tuo componente `onClick` è una prop come le altre: funziona solo se il componente la passa a un elemento del DOM.
cerca: onClick componente non funziona prop inoltrare gestore wrapper custom button
livello: base
prova: esegui
vedi: react.props-funzione

Con `...resto` puoi inoltrare al tag tutti i gestori senza elencarli.

```jsx
function Pulsante({ etichetta, onClick }) {
  return <button onClick={onClick}>{etichetta}</button>
}

export default function App() {
  return <Pulsante etichetta="Salva" onClick={() => console.log('Salvato')} />
}
```
