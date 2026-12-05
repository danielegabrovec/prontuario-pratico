---
argomento: componenti
titolo: Componenti nel JSX
intro: Forme diverse di scrivere e usare un componente: funzione freccia, ritorni insoliti, props speciali e ricorsione.
---

## Scrivere un componente con una funzione freccia {#componente-freccia}
sintassi: const Saluto = ({ nome }) => <p>…</p>
cosa: Un componente può essere una funzione freccia assegnata a una costante con l’iniziale maiuscola. Per il resto è identico a `function Saluto() {}`.
cerca: arrow function componente freccia const export default costante espressione
concetto: web.componente
livello: base
prova: esegui
vedi: react.componente-crea

Se il corpo ha graffe, serve il `return` esplicito: senza `return` il componente restituisce `undefined`.

```jsx
const Saluto = ({ nome = 'Anna' }) => <p>Ciao {nome}</p>

export default Saluto
```

## Che cosa può restituire un componente {#componente-restituisce}
sintassi: return 'testo'  ·  return [<li />]  ·  return null
cosa: Un componente può restituire un elemento, un testo, un numero, un array di elementi con `key`, o `null`. Non ti obbliga ad avere un tag come radice.
cerca: return valore stringa array numero null restituire testo componente senza tag
livello: medio
prova: esegui

Con un array, ogni elemento vuole la sua `key`, come in un `map`.

```jsx
function Etichetta() {
  return 'Contatti'
}

export default function Pagina() {
  return <h2><Etichetta /></h2>
}
```

```uscita
<h2>Contatti</h2>
```

## Leggere un attributo con il trattino {#props-trattino}
sintassi: <Scheda data-id="3" />  ·  props['data-id']
cosa: I nomi con il trattino non sono identificatori validi: dentro il componente li leggi con le parentesi quadre, `props['data-id']`, o li giri con `...resto`.
cerca: data attribute componente trattino props quadre aria hyphen resto inoltrare
livello: medio
prova: esegui

Con la destrutturazione non puoi nominarli: `{ data-id }` non è valido.

```jsx
function Scheda(props) {
  return <p>{props['data-id']}: {props.nome}</p>
}

export default function App() {
  return <Scheda data-id="3" nome="Anna Bianchi" />
}
```

## Un contenuto predefinito per children {#children-predefinito}
sintassi: function Pulsante({ children = 'Salva' }) {}
cosa: `children` si destruttura come ogni prop e può avere un valore predefinito: usato quando il tag è scritto senza contenuto.
cerca: children default valore predefinito testo pulsante etichetta vuoto
livello: base
prova: esegui
vedi: react.componenti-children

Con `<Pulsante></Pulsante>` il contenuto è `undefined`, quindi scatta il valore predefinito.

```jsx
function Pulsante({ children = 'Salva' }) {
  return <button>{children}</button>
}

export default function App() {
  return (
    <>
      <Pulsante />
      <Pulsante>Annulla</Pulsante>
    </>
  )
}
```

```uscita
<button>Salva</button><button>Annulla</button>
```

## Aggiungere attributi solo in certi casi {#spread-condizionale}
sintassi: <button {...(condizione && { disabled: true })} />
cosa: Lo spread di `false` non aggiunge niente: con `condizione && { … }` gli attributi extra compaiono solo quando la condizione è vera.
cerca: spread condizionale attributi opzionali oggetto condizione false aggiungere props
livello: avanzato
prova: esegui

Per un solo attributo usa direttamente `disabled={condizione}`.

```jsx
export default function Invio({ inCorso = true }) {
  return (
    <button {...(inCorso && { disabled: true, 'aria-busy': true })}>
      Invia
    </button>
  )
}
```

## Non chiamare un componente come una funzione {#componente-non-funzione}
sintassi: <Contatore />   non   {Contatore()}
cosa: Scrivi sempre il componente come tag: così React lo gestisce con il suo stato. Chiamato a mano, i suoi hook finiscono nel componente genitore e l’ordine degli hook può cambiare.
cerca: chiamare componente funzione invalid hook call rendering manuale parentesi tag
livello: medio
prova: esegui

Funziona senza hook, ma smetti di avere un componente a sé: niente stato proprio e niente aggiornamenti separati.

```jsx
import { useState } from 'react'

function Contatore() {
  const [n] = useState(0)
  return <p>Valore {n}</p>
}

export default function Pagina() {
  return <Contatore />
}
```

## Destrutturare una prop che è un oggetto {#props-annidate}
sintassi: function Scheda({ contatto: { nome, citta } }) {}
cosa: La destrutturazione può scendere dentro una prop oggetto e dare un valore predefinito ai campi, tutto nell’intestazione della funzione.
cerca: destrutturazione annidata prop oggetto nested destructuring default campi
livello: medio
prova: esegui

Se la prop `contatto` manca, il codice dà errore: in quel caso destruttura dentro il corpo.

```jsx
function Scheda({ contatto: { nome, citta = 'n.d.' } }) {
  return <p>{nome}, {citta}</p>
}

export default function App() {
  return <Scheda contatto={{ nome: 'Marco Conti' }} />
}
```

## Un componente che disegna se stesso {#componente-ricorsivo}
sintassi: function Nodo({ nodo }) { … <Nodo nodo={figlio} /> }
cosa: Per dati ad albero (cartelle, commenti, gruppi) un componente si richiama per ogni figlio. Serve una condizione che ferma la discesa.
cerca: ricorsivo albero annidato ricorsione cartelle commenti gerarchia livelli
livello: avanzato
prova: esegui

La condizione di arresto è qui `figli.length > 0`.

```jsx
const rubrica = { nome: 'Rubrica', figli: [{ nome: 'Famiglia', figli: [] }, { nome: 'Lavoro', figli: [] }] }

function Nodo({ nodo }) {
  const figli = nodo.figli.map((f) => <Nodo key={f.nome} nodo={f} />)
  return (
    <li>
      {nodo.nome}
      {figli.length > 0 && <ul>{figli}</ul>}
    </li>
  )
}

export default function Albero() {
  return <ul><Nodo nodo={rubrica} /></ul>
}
```
