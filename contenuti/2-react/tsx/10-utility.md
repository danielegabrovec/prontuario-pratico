---
argomento: utility
titolo: Tipi di React utili
intro: I tipi che React e TypeScript mettono a disposizione per i componenti: ReactNode, ComponentRef, CSSProperties, ElementType, FC e altri.
---

## ReactNode, ReactElement e JSX.Element {#utility-react-node}
sintassi: ReactNode ⊃ ReactElement = JSX.Element
cosa: `ReactNode` è tutto ciò che si può disegnare (testi, numeri, `null`, elementi). `ReactElement` e `JSX.Element` sono solo gli elementi creati con il JSX: usa `ReactNode` per props e ritorni.
cerca: ReactNode ReactElement JSX.Element differenza tipo elemento nodo quale usare children
livello: medio
prova: esegui

Con React 19 `JSX` si importa da `react`: il namespace globale è stato tolto.

```tsx
import type { JSX, ReactElement, ReactNode } from 'react'

const testo: ReactNode = 'Ciao'
const vuoto: ReactNode = null
const elemento: ReactElement = <p>Anna</p>
const blocco: JSX.Element = <p>Marco</p>

export default function App() {
  return <>{testo}{vuoto}{elemento}{blocco}</>
}
```

## Il tipo dell’elemento di un tag o di un componente {#utility-component-ref}
sintassi: ComponentRef<'input'>   ComponentRef<typeof Campo>
cosa: `ComponentRef<'input'>` dà il tipo dell’elemento a cui punta un ref (qui `HTMLInputElement`); con un componente dà il tipo che quel componente espone con il suo ref.
cerca: ComponentRef ElementRef tipo ref elemento tag componente useRef senza scrivere HTMLInputElement
livello: avanzato
prova: esegui

È utile quando non ricordi il nome esatto del tipo `HTML…Element`.

```tsx
import { useRef, type ComponentRef } from 'react'

export default function Casella() {
  const input = useRef<ComponentRef<'input'>>(null)
  return <input ref={input} onFocus={() => input.current?.select()} defaultValue="Anna" />
}
```

## Oggetti di stile con CSSProperties {#utility-cssproperties}
sintassi: const stile: CSSProperties = { … }
cosa: `CSSProperties` descrive l’oggetto di `style`: dà il completamento dei nomi e controlla i valori. Per le variabili CSS (`--nome`) serve un cast con `as CSSProperties`.
cerca: CSSProperties style oggetto variabile css custom property cast as stile tipizzato
livello: medio
prova: esegui
vedi: jsx.variabili-css

Un oggetto di stile fuori dal componente conviene dichiararlo con il tipo, per evitare che `'bold'` diventi un semplice `string`.

```tsx
import type { CSSProperties } from 'react'

const normale: CSSProperties = { color: 'crimson', fontWeight: 'bold' }
const barra = { '--avanzamento': '40%', background: '#ccc' } as CSSProperties

export default function Pagina() {
  return <p style={barra}><span style={normale}>Anna</span></p>
}
```

## Accettare un tag o un componente con ElementType {#utility-elementtype}
sintassi: come?: ElementType
cosa: `ElementType` ammette il nome di un tag HTML (`'h2'`) oppure un componente: la prop si destruttura con l’iniziale maiuscola e si usa come tag.
cerca: ElementType tag dinamico prop come as componente o stringa titolo polimorfico
livello: medio
prova: esegui
vedi: tsx.polimorfico

Con `ElementType` semplice le props del tag scelto non sono controllate: per quello serve il generico.

```tsx
import type { ElementType } from 'react'

function Titolo({ come: Tag = 'h2' }: { come?: ElementType }) {
  return <Tag>Contatti</Tag>
}

export default function App() {
  return <><Titolo /><Titolo come="h3" /></>
}
```

## FC o funzione normale {#utility-fc}
sintassi: const Saluto: FC<Props> = (…) => …   function Saluto(props: Props) {}
cosa: `FC<Props>` e una funzione con le props annotate danno lo stesso risultato. Oggi si preferisce la funzione normale: più semplice, e con un generico `FC` non funziona.
cerca: FC FunctionComponent React.FC annotazione componente funzione tipo props confronto
livello: base
prova: esegui

`FC` non aggiunge più `children` da solo (dai tipi di React 18): va dichiarato come ogni altra prop.

```tsx
import type { FC } from 'react'

type Props = { nome: string }

const Con: FC<Props> = ({ nome }) => <p>Ciao {nome}</p>

function Senza({ nome }: Props) {
  return <p>Ciao {nome}</p>
}

export default function App() {
  return <><Con nome="Anna" /><Senza nome="Marco" /></>
}
```

## Controllare un oggetto con satisfies {#utility-satisfies}
sintassi: const stati = { … } satisfies Record<string, Forma>
cosa: `satisfies` verifica che l’oggetto rispetti una forma, ma conserva i tipi precisi delle chiavi: `keyof typeof stati` vale `'ok' | 'attesa'` e non `string`.
cerca: satisfies Record oggetto configurazione chiavi keyof typeof verifica forma tabella costante
livello: avanzato
prova: esegui
vedi: tsx.props-keyof

Con `const stati: Record<string, …>` perderesti i nomi delle chiavi.

```tsx
const stati = {
  ok: { testo: 'Consegnato', colore: 'green' },
  attesa: { testo: 'In attesa', colore: 'orange' },
} satisfies Record<string, { testo: string; colore: string }>

function Stato({ chi }: { chi: keyof typeof stati }) {
  return <span style={{ color: stati[chi].colore }}>{stati[chi].testo}</span>
}

export default function App() {
  return <Stato chi="attesa" />
}
```

## Le props di un tag con InputHTMLAttributes {#utility-html-attributes}
sintassi: InputHTMLAttributes<HTMLInputElement>
cosa: Ogni famiglia di tag ha il suo tipo di attributi (`ButtonHTMLAttributes`, `AnchorHTMLAttributes`, `HTMLAttributes`…). Sono la forma più vecchia di `ComponentProps<'input'>`.
cerca: HTMLAttributes InputHTMLAttributes ButtonHTMLAttributes attributi tag tipo props vecchio stile
livello: medio
prova: esegui
vedi: tsx.props-componentprops

`ComponentProps<'input'>` comprende anche `ref`, i tipi `…HTMLAttributes` no.

```tsx
import type { InputHTMLAttributes } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement> & { etichetta: string }

function Campo({ etichetta, ...resto }: Props) {
  return <label>{etichetta} <input {...resto} /></label>
}

export default function App() {
  return <Campo etichetta="Nome" placeholder="Anna" maxLength={20} />
}
```

## Annotare il tipo restituito da un componente {#utility-ritorno}
sintassi: function Etichetta(): ReactNode {}
cosa: Di solito il tipo restituito si lascia dedurre. Se lo scrivi, usa `ReactNode`: con `JSX.Element` il `return null` sarebbe un errore.
cerca: tipo di ritorno componente ReactNode JSX.Element annotare return null restituisce
livello: medio
prova: esegui

Un componente che può restituire solo elementi si può annotare con `ReactElement`.

```tsx
import type { ReactNode } from 'react'

function Etichetta({ testo }: { testo: string }): ReactNode {
  return testo === '' ? null : <b>{testo}</b>
}

export default function App() {
  return <p><Etichetta testo="Anna" /><Etichetta testo="" /></p>
}
```

## Ricavare le props dai dati con Pick e Omit {#utility-pick}
sintassi: Pick<Contatto, 'nome' | 'telefono'>   Omit<Contatto, 'id'>
cosa: Se hai già un tipo per il dato, le props di una riga o di un modulo si ricavano con `Pick` (solo alcuni campi) e `Omit` (tutti tranne alcuni): un solo punto da aggiornare.
cerca: Pick Omit Partial utility types derivare props dati contatto campi scelti
livello: medio
prova: esegui
vedi: tsx.stato-oggetto-tipo

Se un campo cambia nome in `Contatto`, gli errori compaiono in tutti i componenti che lo usano.

```tsx
type Contatto = { id: number; nome: string; telefono: string; email: string }

type PropsRiga = Pick<Contatto, 'nome' | 'telefono'>
type Bozza = Omit<Contatto, 'id'>

const Riga = ({ nome, telefono }: PropsRiga) => <li>{nome}: {telefono}</li>
const bozza: Bozza = { nome: 'Anna', telefono: '333 000 0101', email: 'anna@example.com' }

export default function App() {
  return <ul><Riga {...bozza} /></ul>
}
```
