---
argomento: composizione
titolo: Composizione
intro: Costruire interfacce combinando componenti: layout, componenti composti, funzioni come figli e componenti che ne avvolgono altri.
---

## Un layout riusabile con children {#layout-children}
sintassi: function Pagina({ titolo, children }) {}
cosa: Un componente che fissa la struttura (titolo, piè di pagina) e lascia i `children` per il contenuto: così ogni pagina cambia solo la parte centrale.
cerca: layout pagina struttura cornice wrapper intestazione piè children template
livello: base
prova: esegui
vedi: react.componenti-children

Per più aree libere passa elementi in props con nome, oltre a `children`.

```jsx
function Pagina({ titolo, children }) {
  return (
    <main>
      <h1>{titolo}</h1>
      {children}
      <footer>Rubrica 2026</footer>
    </main>
  )
}

export default function App() {
  return <Pagina titolo="Contatti"><p>Otto persone</p></Pagina>
}
```

## Componenti composti con il punto {#componenti-composti}
sintassi: Scheda.Titolo = function Titolo() {}
cosa: Attacca i pezzi alla funzione principale (`Scheda.Titolo`, `Scheda.Corpo`): chi la usa scrive `<Scheda.Titolo>` e capisce subito quali parti esistono.
cerca: compound components sottocomponenti punto proprietà funzione famiglia scheda titolo corpo
livello: medio
prova: esegui
vedi: jsx.tag-con-punto

I pezzi si importano insieme alla funzione principale, con un solo `import`.

```jsx
function Scheda({ children }) {
  return <article>{children}</article>
}
Scheda.Titolo = ({ children }) => <h3>{children}</h3>
Scheda.Corpo = ({ children }) => <p>{children}</p>

export default function App() {
  return (
    <Scheda>
      <Scheda.Titolo>Anna Bianchi</Scheda.Titolo>
      <Scheda.Corpo>Roma</Scheda.Corpo>
    </Scheda>
  )
}
```

## Passare una funzione come figlio {#children-funzione}
sintassi: <Orologio>{(ora) => <p>{ora}</p>}</Orologio>
cosa: Se `children` è una funzione, il componente la chiama con i suoi dati e disegna il risultato: chi usa il componente decide l’aspetto, il componente fornisce i dati.
cerca: render prop children come funzione inversione controllo dati funzione figlio
livello: avanzato
prova: esegui
vedi: react.props-render

Oggi molti di questi casi si risolvono meglio con un hook personale.

```jsx
function Orologio({ children }) {
  const ora = '10:30'
  return <div>{children(ora)}</div>
}

export default function App() {
  return <Orologio>{(ora) => <p>Sono le {ora}</p>}</Orologio>
}
```

## Far scegliere il tag con una prop {#prop-come}
sintassi: function Testo({ come: Tag = 'p', …resto })
cosa: Il componente accetta una prop (qui `come`) con il nome del tag da usare: la rinomini in destrutturazione con l’iniziale maiuscola e la scrivi come tag.
cerca: polimorfico as prop come tag dinamico rinominare destrutturazione componente flessibile
livello: medio
prova: esegui
vedi: jsx.tag-variabile

La rinomina `come: Tag` serve solo perché un tag di JSX con la minuscola sarebbe un elemento HTML.

```jsx
function Testo({ come: Tag = 'p', ...resto }) {
  return <Tag {...resto} />
}

export default function App() {
  return (
    <>
      <Testo>Paragrafo</Testo>
      <Testo come="h2">Titolo</Testo>
    </>
  )
}
```

## Aggiungere props ai figli con cloneElement {#clone-element}
sintassi: cloneElement(elemento, nuoveProps)
cosa: `cloneElement` copia un elemento aggiungendo o cambiando props; con `Children.map` lo applichi a tutti i figli. React lo sconsiglia: spesso un contesto o una prop esplicita è più chiaro.
cerca: cloneElement Children map aggiungere props ai figli iniettare legacy copiare elemento
livello: avanzato
prova: esegui
vedi: react.props-children

Funziona solo con figli diretti: i figli dentro un altro tag non vengono toccati.

```jsx
import { Children, cloneElement } from 'react'

function Gruppo({ children }) {
  return <div>{Children.map(children, (f) => cloneElement(f, { attivo: true }))}</div>
}

function Voce({ testo, attivo = false }) {
  return <p>{testo} {attivo && '(attivo)'}</p>
}

export default function App() {
  return <Gruppo><Voce testo="Anna" /><Voce testo="Marco" /></Gruppo>
}
```

## Avvolgere un componente con un altro {#hoc}
sintassi: const Nuovo = conFunzione(Componente)
cosa: Una funzione riceve un componente e ne restituisce uno nuovo che aggiunge qualcosa (un contenitore, dati, un controllo). È il vecchio schema degli «higher-order component».
cerca: hoc higher order component wrapper avvolgere funzione che restituisce componente decorator
livello: avanzato
prova: esegui

Nel codice nuovo si preferiscono hook e composizione con `children`.

```jsx
function conSaluto(Componente) {
  return function ConSaluto(props) {
    return <section><h2>Ciao!</h2><Componente {...props} /></section>
  }
}

const Scheda = ({ nome }) => <p>{nome}</p>
const SchedaConSaluto = conSaluto(Scheda)

export default function App() {
  return <SchedaConSaluto nome="Anna Bianchi" />
}
```

## Specializzare un componente generico {#specializza}
sintassi: const Specifico = (props) => <Generico variante="…" {...props} />
cosa: Per le varianti ricorrenti crea un componente piccolo che richiama quello generico con alcune props già fissate e gira le altre con lo spread.
cerca: variante specializzare wrapper pulsante primario pericolo props fisse riuso composizione
livello: medio
prova: esegui

È meglio di un componente con dieci flag: ogni variante ha il suo nome.

```jsx
function Pulsante({ variante = 'normale', ...resto }) {
  return <button className={`pulsante ${variante}`} {...resto} />
}

const PulsantePericolo = (props) => <Pulsante variante="pericolo" {...props} />

export default function App() {
  return <PulsantePericolo>Elimina contatto</PulsantePericolo>
}
```
