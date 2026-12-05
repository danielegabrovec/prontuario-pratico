---
argomento: props
titolo: Props
intro: Passare dati e funzioni da un componente al suo figlio.
---

## Passare un dato a un componente {#props-passa}
sintassi: <Componente nome="valore" />
cosa: Gli attributi del tag arrivano al componente come oggetto `props`: il genitore decide, il figlio legge.
cerca: props proprietà attributi parametri passare dati figlio genitore
concetto: web.proprieta
livello: base
vedi: react.props-destruttura

```jsx
function Scheda(props) {
  return <p>{props.nome}, {props.citta}</p>
}

export default function App() {
  return <Scheda nome="Anna" citta="Roma" />
}
```

## Passare numeri, booleani e oggetti {#props-graffe}
sintassi: <Componente eta={34} attivo={true} indirizzo={{ via: 'Via Roma' }} />
cosa: Il testo fra virgolette resta testo; per tutto il resto serve una espressione fra graffe.
cerca: graffe numero booleano oggetto array tipo stringa espressione doppie
livello: base

Con `eta="34"` il figlio riceve la stringa `'34'`, non il numero.

```jsx
function Scheda({ nome, eta, preferito, indirizzo }) {
  return <p>{nome}, {eta} anni, {indirizzo.via} {preferito && '(preferito)'}</p>
}

export default function App() {
  return <Scheda nome="Anna" eta={34} preferito={true} indirizzo={{ via: 'Via Roma' }} />
}
```

## Destrutturare le props nell’intestazione {#props-destruttura}
sintassi: function Scheda({ nome, citta }) {}
cosa: Le graffe nei parametri estraggono subito le props che servono, senza scrivere `props.` ogni volta.
cerca: destructuring destrutturazione parametri oggetto props.nome sintassi
livello: base

Una prop non elencata esiste ancora in `props`, ma non hai una variabile per usarla.

```jsx
function Scheda({ nome, citta }) {
  return <p>{nome}, {citta}</p>
}

export default function App() {
  return <Scheda nome="Marco" citta="Milano" />
}
```

## Valore predefinito di una prop {#props-predefinito}
sintassi: function Scheda({ citta = 'Sconosciuta' }) {}
cosa: Il valore dopo `=` si usa quando la prop manca o vale `undefined`.
cerca: default predefinito valore iniziale opzionale mancante undefined
livello: base

`null` non è `undefined`: con `citta={null}` il valore predefinito non scatta.

```jsx
function Scheda({ nome, citta = 'Sconosciuta' }) {
  return <p>{nome}: {citta}</p>
}

export default function App() {
  return <Scheda nome="Sara" />
}
```

## Prop booleana senza valore {#props-booleana}
sintassi: <Componente preferito />
cosa: Scrivere solo il nome della prop equivale a `preferito={true}`.
cerca: boolean true attributo senza valore flag disabled abbreviazione
livello: base

Per passare `false` devi scriverlo: `preferito={false}`, oppure non scrivere la prop.

```jsx
function Scheda({ nome, preferito = false }) {
  return <p>{nome} {preferito && '(preferito)'}</p>
}

export default function App() {
  return <Scheda nome="Anna" preferito />
}
```

## Passare un intero oggetto con lo spread {#props-spread}
sintassi: <Componente {...oggetto} />
cosa: Ogni chiave dell’oggetto diventa una prop: comodo quando i dati arrivano già con i nomi giusti.
cerca: spread operatore tre punti oggetto props tutte attributi
livello: base

Se due chiavi si ripetono vince l’ultima scritta.

```jsx
function Scheda({ nome, citta }) {
  return <p>{nome}, {citta}</p>
}

export default function App() {
  const contatto = { nome: 'Giulia', citta: 'Torino' }
  return <Scheda {...contatto} />
}
```

## Inoltrare al tag le props che non conosci {#props-resto}
sintassi: function Pulsante({ etichetta, ...resto }) {}
cosa: `...resto` raccoglie le props non nominate: puoi passarle a un elemento DOM con lo spread.
cerca: rest resto props inoltrare wrapper type disabled aria passare attributi
livello: medio

Così il tuo componente accetta `type`, `disabled`, `aria-label` senza elencarli.

```jsx
function Pulsante({ etichetta, ...resto }) {
  return <button {...resto}>{etichetta}</button>
}

export default function App() {
  return <Pulsante etichetta="Salva" type="submit" disabled />
}
```

## Lavorare sui figli con Children {#props-children}
sintassi: Children.map(children, funzione)
cosa: `Children` conta, trasforma e converte in array i `children`, anche se sono un solo elemento o un testo.
cerca: Children map count toArray figli iterare children wrapper
livello: avanzato
vedi: react.componenti-children

Evita di ispezionare i figli: spesso una prop esplicita è più chiara.

```jsx
import { Children } from 'react'

function Elenco({ children }) {
  return (
    <ul>
      {Children.map(children, (figlio) => <li>{figlio}</li>)}
      <li>Totale: {Children.count(children)}</li>
    </ul>
  )
}

export default function App() {
  return <Elenco><b>Anna</b><b>Marco</b></Elenco>
}
```

## Passare una funzione al figlio {#props-funzione}
sintassi: <Scheda alElimina={funzione} />
cosa: Il figlio non può cambiare i dati del genitore: riceve una funzione e la chiama quando serve.
cerca: callback funzione prop evento figlio genitore comunicare handler onElimina
livello: base
vedi: react.stato-solleva

Per convenzione le props con funzioni cominciano con `on` (`onElimina`) o con un nome italiano come `alElimina`.

```jsx
function Scheda({ nome, alElimina }) {
  return <li>{nome} <button onClick={() => alElimina(nome)}>Elimina</button></li>
}

export default function Elenco() {
  return <ul><Scheda nome="Anna" alElimina={(n) => console.log('Elimino', n)} /></ul>
}
```

## Le props sono di sola lettura {#props-sola-lettura}
cosa: Un componente non deve modificare le sue props: se serve un valore diverso, calcolane uno nuovo.
cerca: immutabili readonly mutare props modificare oggetto errore copia
livello: base

Scrivere `contatto.nome = 'ANNA'` cambia l’oggetto del genitore e dà risultati imprevedibili.

```jsx
export default function Scheda({ contatto = { nome: 'Anna' } }) {
  // Sbagliato: contatto.nome = contatto.nome.toUpperCase()
  const maiuscolo = contatto.nome.toUpperCase()
  return <p>{maiuscolo}</p>
}
```

## Passare un componente come prop {#props-componente}
sintassi: <Voce Icona={IconaPosta} />
cosa: Un componente è un valore: passalo con un nome maiuscolo e usalo come tag dentro il figlio.
cerca: componente come prop icona dinamico tag maiuscola passare funzione
livello: medio
vedi: react.componente-dinamico, react.props-slot, tsx.props-componente

```jsx
function IconaPosta() {
  return <span>@</span>
}

function Voce({ Icona, testo }) {
  return <p><Icona /> {testo}</p>
}

export default function App() {
  return <Voce Icona={IconaPosta} testo="Email" />
}
```

## Passare un elemento JSX in uno spazio fisso {#props-slot}
sintassi: <Pannello titolo={<h2>…</h2>} />
cosa: Per un componente con più aree, passa elementi JSX in props diverse (come «slot») oltre ai `children`.
cerca: slot area header footer pannello layout elemento jsx prop composizione
livello: medio

```jsx
function Pannello({ titolo, azioni, children }) {
  return <section><header>{titolo}{azioni}</header>{children}</section>
}

export default function App() {
  return (
    <Pannello titolo={<h2>Contatti</h2>} azioni={<button>Nuovo</button>}>
      <p>Otto contatti</p>
    </Pannello>
  )
}
```

## Delegare il disegno con una funzione {#props-render}
sintassi: <Elenco voce={(dato) => <Riga />} />
cosa: Il figlio decide quando e quante volte disegnare, il genitore decide come: passa una funzione che restituisce JSX.
cerca: render prop funzione come figlio personalizzare riga lista generica inversione
livello: avanzato

```jsx
function Elenco({ dati, voce }) {
  return <ul>{dati.map((d) => <li key={d}>{voce(d)}</li>)}</ul>
}

export default function App() {
  return <Elenco dati={['Anna', 'Marco']} voce={(nome) => <b>{nome}</b>} />
}
```

## La key non arriva al componente {#props-key-no}
cosa: `key` serve solo a React: dentro il componente non esiste in `props`. Se ti serve l’identificatore, passalo con un altro nome.
cerca: key non prop undefined id riga warning ref speciale
livello: medio
vedi: react.lista-key

```jsx
function Riga({ id, nome }) {
  return <li data-id={id}>{nome}</li>
}

export default function Elenco() {
  return <ul><Riga key={1} id={1} nome="Anna" /></ul>
}
```

## Sostituire defaultProps e propTypes {#props-default-props-rimosso}
cosa: In React 19 i componenti funzione ignorano `defaultProps` e `propTypes`: usa i valori predefiniti nella destrutturazione e TypeScript.
cerca: defaultProps propTypes rimosso deprecato React 19 migrazione prop-types
livello: medio
da: React 19

Il valore predefinito nei parametri funziona con ogni versione.

```jsx
function Scheda({ nome, citta = 'Sconosciuta' }) {
  return <p>{nome}: {citta}</p>
}

// Scheda.defaultProps = { citta: 'Sconosciuta' }   non più valido in React 19
export default function App() {
  return <Scheda nome="Luca" />
}
```
