---
argomento: children
titolo: Tipi dei children
intro: Dichiarare che cosa può stare tra apertura e chiusura di un componente: ReactNode, un elemento, un testo, una funzione.
---

## Accettare qualsiasi contenuto con ReactNode {#children-reactnode}
sintassi: children: ReactNode
cosa: `ReactNode` è tutto ciò che React sa disegnare: elementi, testi, numeri, array, `null`, `false`. È il tipo giusto per i `children` quasi sempre.
cerca: ReactNode children tipo figli contenuto qualsiasi wrapper contenitore riquadro
livello: base
prova: esegui
vedi: react.componenti-children

Devi dichiarare `children` tra le props: nei tipi di React 18 e 19 non è più incluso per impostazione predefinita.

```tsx
import type { ReactNode } from 'react'

type Props = { titolo: string; children: ReactNode }

function Riquadro({ titolo, children }: Props) {
  return <section><h3>{titolo}</h3>{children}</section>
}

export default function App() {
  return <Riquadro titolo="Note"><p>Chiamare Anna</p></Riquadro>
}
```

## Aggiungere children con PropsWithChildren {#children-propswithchildren}
sintassi: PropsWithChildren<{ titolo: string }>
cosa: `PropsWithChildren<P>` aggiunge alle tue props il campo `children?: ReactNode`: una scorciatoia per non scriverlo ogni volta.
cerca: PropsWithChildren children opzionale scorciatoia props generico utility tipo
livello: base
prova: esegui

Il campo aggiunto è facoltativo: se `children` deve essere obbligatorio, scrivilo a mano.

```tsx
import type { PropsWithChildren } from 'react'

type Props = PropsWithChildren<{ titolo: string }>

function Scheda({ titolo, children }: Props) {
  return <article><h3>{titolo}</h3>{children}</article>
}

export default function App() {
  return <Scheda titolo="Anna Bianchi">Roma</Scheda>
}
```

## Accettare solo un testo come children {#children-stringa}
sintassi: children: string
cosa: Con `children: string` il tag accetta solo testo semplice. Un elemento al suo posto (`<b>…</b>`) è un errore di tipo, utile per etichette che non devono avere markup.
cerca: children string solo testo etichetta pulsante restringere stringa figlio testuale
livello: medio
prova: esegui

Per testo e numeri insieme usa `string | number`.

```tsx
function Bottone({ children }: { children: string }) {
  return <button aria-label={children}>{children.toUpperCase()}</button>
}

export default function App() {
  return <Bottone>Salva</Bottone>
}
```

## Accettare un solo elemento come children {#children-elemento}
sintassi: children: ReactElement
cosa: `ReactElement` ammette un solo elemento JSX: niente testo, niente array di due elementi. Serve quando il componente deve avvolgere esattamente un figlio.
cerca: ReactElement un solo figlio elemento singolo children wrapper cornice restringere
livello: medio
prova: esegui
vedi: tsx.utility-react-node

Un testo scritto tra i tag è un errore: il tipo `string` non è un elemento.

```tsx
import type { ReactElement } from 'react'

function Cornice({ children }: { children: ReactElement }) {
  return <div className="cornice">{children}</div>
}

export default function App() {
  return <Cornice><img src="/foto/anna.jpg" alt="Anna" /></Cornice>
}
```

## Children come funzione {#children-funzione}
sintassi: children: (dato: string) => ReactNode
cosa: Se `children` è una funzione, tipizzala come una prop qualsiasi: chi usa il componente vede il tipo del parametro che riceve.
cerca: render prop children funzione tipo parametro freccia ReactNode inversione
livello: avanzato
prova: esegui
vedi: jsx.children-funzione

Il parametro `ora` della funzione passata è dedotto da TypeScript, senza annotarlo.

```tsx
import type { ReactNode } from 'react'

type Props = { children: (ora: string) => ReactNode }

function Orologio({ children }: Props) {
  return <div>{children('10:30')}</div>
}

export default function App() {
  return <Orologio>{(ora) => <p>Sono le {ora}</p>}</Orologio>
}
```

## Più aree di contenuto con props ReactNode {#children-slot}
sintassi: titolo: ReactNode; azioni?: ReactNode
cosa: Per un componente con più zone libere, oltre a `children` dichiara props di tipo `ReactNode`: chi lo usa passa elementi JSX interi.
cerca: slot area header footer ReactNode pannello layout props elementi composizione
livello: medio
prova: esegui
vedi: react.props-slot

Le zone facoltative hanno il punto interrogativo: se mancano, `{azioni}` non scrive niente.

```tsx
import type { ReactNode } from 'react'

type Props = { titolo: ReactNode; azioni?: ReactNode; children: ReactNode }

function Pannello({ titolo, azioni, children }: Props) {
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

## Children facoltativi con contenuto predefinito {#children-opzionale}
sintassi: children?: ReactNode  …  children ?? 'testo'
cosa: Con `children?: ReactNode` il tag si può usare vuoto; con `??` mostri un contenuto di riserva quando non c’è niente.
cerca: children opzionale facoltativo default contenuto predefinito riserva vuoto pulsante
livello: base
prova: esegui

`children = 'Salva'` nella destrutturazione fa lo stesso, con meno codice.

```tsx
import type { ReactNode } from 'react'

function Pulsante({ children }: { children?: ReactNode }) {
  return <button>{children ?? 'Salva'}</button>
}

export default function App() {
  return <><Pulsante /><Pulsante>Annulla</Pulsante></>
}
```

## Errore: children non dichiarato {#children-non-dichiarato}
sintassi: type Props = { nome: string }   <Scheda>testo</Scheda>
cosa: Se le props non includono `children`, scrivere contenuto tra i tag è un errore di tipo: aggiungi `children: ReactNode` alle props.
cerca: errore children does not exist IntrinsicAttributes figli non previsti TS2322
livello: base
prova: compila
atteso: errore

Messaggio: `Type '{ children: string; nome: string; }' is not assignable to type 'IntrinsicAttributes & Props'`.

```tsx
type Props = { nome: string }

function Scheda({ nome }: Props) {
  return <p>{nome}</p>
}

export default function App() {
  return <Scheda nome="Anna">Testo in più</Scheda>
}
```
