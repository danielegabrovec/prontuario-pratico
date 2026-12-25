---
argomento: componenti
titolo: Componenti
intro: Scrivere, usare e comporre componenti: funzioni che restituiscono pezzi di interfaccia.
---

## Scrivere un componente {#componente-crea}
sintassi: function Nome() { return <JSX /> }
cosa: Un componente è una funzione con l’iniziale maiuscola che restituisce JSX.
cerca: function component funzione maiuscola return jsx primo componente
concetto: web.componente
livello: base
vedi: react.componente-usa

Con l’iniziale minuscola React la scambia per un tag HTML.

```jsx
export default function Saluto() {
  return <h1>Ciao dalla rubrica</h1>
}
```

## Usare un componente come un tag {#componente-usa}
sintassi: <NomeComponente />
cosa: Scrivi il nome del componente come un tag: React chiama la funzione e mette il risultato al suo posto.
cerca: usare richiamare tag autochiuso istanza inserire componente
livello: base

Puoi usare lo stesso componente quante volte vuoi: ogni uso è indipendente.

```jsx
function Scheda() {
  return <p>Anna Bianchi</p>
}

export default function App() {
  return (
    <>
      <Scheda />
      <Scheda />
    </>
  )
}
```

## Comporre componenti uno dentro l’altro {#componenti-comporre}
cosa: Un’interfaccia è un albero: pagine fatte di sezioni, sezioni fatte di schede, schede fatte di righe.
cerca: composizione annidare albero gerarchia dividere interfaccia pezzi
livello: base

Spezza un componente quando ha più di un compito o una parte si ripete.

```jsx
function Riga({ nome }) {
  return <li>{nome}</li>
}

function Elenco() {
  return <ul><Riga nome="Anna" /><Riga nome="Marco" /></ul>
}

export default function Rubrica() {
  return <section><h2>Contatti</h2><Elenco /></section>
}
```

## Racchiudere altro contenuto con children {#componenti-children}
sintassi: function Riquadro({ children }) {}
cosa: Quello che scrivi tra apertura e chiusura del tag arriva al componente nella prop `children`.
cerca: children contenitore wrapper slot incapsulare layout figli
livello: base
vedi: react.props-children

```jsx
function Riquadro({ children }) {
  return <div style={{ border: '1px solid gray', padding: 8 }}>{children}</div>
}

export default function App() {
  return (
    <Riquadro>
      <p>Anna Bianchi</p>
    </Riquadro>
  )
}
```

## Restituire più elementi con un frammento {#frammento}
sintassi: <>…</>
cosa: Un componente restituisce un solo elemento: il frammento li raggruppa senza aggiungere un tag alla pagina.
cerca: fragment wrapper elementi adiacenti div inutile raggruppare
livello: base

Il frammento non lascia traccia nell’HTML.

```jsx
export default function Intestazione() {
  return (
    <>
      <h1>Rubrica</h1>
      <p>Otto contatti</p>
    </>
  )
}
```

## Frammento con key dentro un elenco {#frammento-key}
sintassi: <Fragment key={chiave}>…</Fragment>
cosa: Se ogni elemento di un elenco produce due righe, usa `Fragment` con `key`: la forma corta `<>` non accetta attributi.
cerca: Fragment key elenco map coppie dt dd righe multiple
livello: medio

```jsx
import { Fragment } from 'react'

const contatti = [{ id: 1, nome: 'Anna', citta: 'Roma' }]

export default function Dettagli() {
  return (
    <dl>
      {contatti.map((c) => (
        <Fragment key={c.id}>
          <dt>{c.nome}</dt><dd>{c.citta}</dd>
        </Fragment>
      ))}
    </dl>
  )
}
```

## Rendering condizionale con && {#cond-and}
sintassi: {condizione && <Elemento />}
cosa: Se la condizione è vera React disegna l’elemento, altrimenti niente.
cerca: condizionale && corto circuito mostrare nascondere if render
concetto: web.condizionale
livello: base
vedi: react.cond-zero

```jsx
export default function Avviso({ messaggi = [] }) {
  return (
    <>
      <h2>Posta</h2>
      {messaggi.length > 0 && <p>Hai {messaggi.length} messaggi</p>}
    </>
  )
}
```

## Evitare lo zero con l’operatore && {#cond-zero}
sintassi: {n > 0 && <Elemento />}
cosa: Il numero `0` è falso, ma React lo scrive nella pagina: confronta sempre con `> 0` o usa un booleano.
cerca: zero 0 appare errore && numero falso trappola conteggio
livello: base

`{n && <p>…</p>}` con `n = 0` stampa uno `0` a schermo.

```jsx
export default function Conteggio({ n = 0 }) {
  return (
    <>
      {n > 0 && <p>{n} messaggi</p>}
      {Boolean(n) && <p>Bozza</p>}
    </>
  )
}
```

## Rendering condizionale con il ternario {#cond-ternario}
sintassi: {condizione ? <A /> : <B />}
cosa: L’operatore ternario sceglie fra due alternative dentro il JSX.
cerca: ternario if else alternativa scelta condizione operatore ?
concetto: web.condizionale
livello: base

Per tre o più casi calcola prima il risultato in una variabile.

```jsx
export default function Stato({ connesso }) {
  return (
    <p>{connesso ? <strong>Online</strong> : <em>Offline</em>}</p>
  )
}
```

## Uscire subito dal componente {#cond-return-anticipato}
sintassi: if (!dati) return <p>…</p>
cosa: Con un `return` anticipato gestisci il caso speciale in cima e lasci il disegno normale in fondo, più leggibile.
cerca: early return guardia caricamento null dati assenti
livello: base

Gli hook vanno chiamati prima di ogni `return` anticipato.

```jsx
export default function Dettaglio({ contatto }) {
  if (!contatto) return <p>Seleziona un contatto</p>
  return <h2>{contatto.nome}</h2>
}
```

## Non disegnare niente {#componente-null}
sintassi: return null
cosa: Un componente che restituisce `null` (o `false`) non produce nessun elemento nella pagina.
cerca: null nulla vuoto nascondere componente undefined false
livello: base

Il componente viene comunque eseguito: gli hook e lo stato restano attivi.

```jsx
export default function Banner({ visibile }) {
  if (!visibile) return null
  return <p role="status">Aggiornamento disponibile</p>
}
```

## Disegnare un elenco con map {#lista-map}
sintassi: elenco.map((elemento) => <Voce key={elemento.id} />)
cosa: `map` trasforma un array di dati in un array di elementi, e React li disegna uno dopo l’altro.
cerca: map array render elenco ciclo for ripetere elementi
concetto: web.lista
livello: base
vedi: react.lista-key

```jsx
const nomi = ['Anna', 'Marco', 'Giulia']

export default function Elenco() {
  return (
    <ul>
      {nomi.map((nome) => <li key={nome}>{nome}</li>)}
    </ul>
  )
}
```

## Dare una key stabile a ogni elemento {#lista-key}
sintassi: <li key={contatto.id}>
cosa: React usa la `key` per riconoscere quale elemento è quale: usa un identificatore proprio dei dati, non l’indice.
cerca: key indice id univoco warning riconciliazione Each child list unique key
livello: base
vedi: react.key-stabili, react.props-key-no

Con l’indice come chiave, se l’ordine cambia, lo stato (testo digitato, spunte) resta attaccato alla posizione e non al contatto.

```jsx
const contatti = [{ id: 7, nome: 'Anna' }, { id: 9, nome: 'Marco' }]

export default function Elenco() {
  return (
    <ul>
      {contatti.map((c) => <li key={c.id}>{c.nome}</li>)}
    </ul>
  )
}
```

## Scrivere componenti puri {#componente-puro}
cosa: Con gli stessi props e lo stesso stato un componente deve dare sempre lo stesso risultato, senza cambiare cose fuori da sé.
cerca: puro pure render effetti collaterali mutare variabili globali strict
livello: base
vedi: react.effetto-quando-no

Cambiare una variabile esterna durante il disegno dà numeri sbagliati in `StrictMode`, che disegna due volte.

```jsx
export default function Elenco({ nomi = [] }) {
  // Sbagliato: let conta = 0 fuori dal componente e conta++ qui dentro
  const conta = nomi.length
  return <p>{conta} contatti</p>
}
```

## Non definire un componente dentro un altro {#componente-annidato-no}
cosa: Un componente dichiarato dentro un altro è una funzione nuova a ogni disegno: React lo smonta e rimonta, perdendo stato e focus.
cerca: nested component dichiarare dentro rimonta perde stato focus input
livello: medio

Dichiara sempre i componenti al livello più alto del file e passa i dati con le props.

```jsx
function Riga({ nome }) {
  return <li>{nome}</li>
}

export default function Elenco() {
  return <ul><Riga nome="Anna" /></ul>
}
```

## Scegliere il componente da usare a runtime {#componente-dinamico}
sintassi: const Tipo = mappa[chiave]; <Tipo />
cosa: Un componente è un valore: puoi metterlo in una variabile con l’iniziale maiuscola e usarlo come tag.
cerca: dinamico variabile tipo mappa componente scelta runtime tag polimorfico
livello: medio

La variabile deve cominciare con la maiuscola: `<tipo />` sarebbe un tag HTML.

```jsx
function Anna() { return <p>Scheda di Anna</p> }
function Marco() { return <p>Scheda di Marco</p> }

const schede = { anna: Anna, marco: Marco }

export default function Scelta({ chi = 'anna' }) {
  const Scheda = schede[chi]
  return <Scheda />
}
```

## Passare un elemento JSX come valore {#elemento-valore}
sintassi: const icona = <Icona />
cosa: Un elemento JSX è un normale valore: puoi metterlo in una variabile, in un oggetto o passarlo come prop.
cerca: elemento jsx valore variabile oggetto prop elemento react createElement
livello: medio

```jsx
const stati = {
  ok: <span>Consegnato</span>,
  attesa: <em>In attesa</em>,
}

export default function Messaggio({ stato = 'ok' }) {
  return <p>{stati[stato]}</p>
}
```

## Scrivere un componente con una classe {#classe-componente}
sintassi: class Nome extends Component { state = {…}; render() {…} }
cosa: Un componente a classe estende `Component`, tiene lo stato in `this.state`, lo cambia con `this.setState` e disegna in `render`. Lo trovi nel codice vecchio: in quello nuovo si scrive una funzione.
cerca: class component extends Component this.state setState render classe legacy vecchio constructor
livello: medio
prova: esegui
vedi: react.componente-crea, react.errori-boundary-classe

`setState` unisce l’oggetto indicato allo stato esistente; il setter di `useState` invece lo sostituisce. L’unico caso che richiede ancora una classe è l’error boundary.

```jsx
import { Component } from 'react'

export default class Contatore extends Component {
  state = { n: 0 }

  su = () => this.setState((prima) => ({ n: prima.n + 1 }))

  render() {
    return <button onClick={this.su}>Clic: {this.state.n}</button>
  }
}
```
