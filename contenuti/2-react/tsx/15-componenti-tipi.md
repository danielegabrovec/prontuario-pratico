---
argomento: componenti-tipi
titolo: Componenti: avvio, memo, lazy e pattern tipizzati
intro: Dal createRoot ai componenti composti, ai HOC e alle mappe di componenti, con i tipi di React 19.
---

## Avviare l’app con createRoot e i tipi {#comp-create-root}
sintassi: createRoot(document.getElementById('root')!)
cosa: `getElementById` restituisce `HTMLElement | null`: per `createRoot` serve un elemento vero. Usa `!` se sei certo che esista, oppure controlla e lancia un errore chiaro.
cerca: createRoot getElementById null non null assertion main.tsx root punto ingresso avvio react-dom
concetto: web.avvio-app
livello: base
prova: compila
vedi: react.crea-root

Un controllo esplicito dà un messaggio più utile del crash generico.

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

const radice = document.getElementById('root')
if (!radice) throw new Error('Elemento #root mancante in index.html')

createRoot(radice).render(
  <StrictMode>
    <h1>Rubrica</h1>
  </StrictMode>,
)
```

## Dare un tipo a un componente con memo {#comp-memo}
sintassi: const Scheda = memo(function Scheda(props: Props) { … })
cosa: `memo` conserva i tipi della funzione: le props si dichiarano nella funzione interna. Dai un nome alla funzione, così compare negli strumenti per sviluppatori.
cerca: memo tipo props componente memoizzato React.memo nome funzione devtools ridisegni
concetto: web.memorizza-componente
livello: base
prova: esegui
vedi: react.memo-componente

Con una funzione freccia anonima il componente appare come `Anonymous`.

```tsx
import { memo } from 'react'

type Props = { nome: string }

const Scheda = memo(function Scheda({ nome }: Props) {
  return <p>{nome}</p>
})

export default function App() {
  return <Scheda nome="Anna Bianchi" />
}
```

## memo con un componente generico {#comp-memo-generico}
sintassi: const Elenco = memo(ElencoBase) as typeof ElencoBase
cosa: `memo` perde il generico del componente: il risultato accetta un tipo qualsiasi. Rimetti la firma originale con `as typeof ComponenteBase`.
cerca: memo generico componente perde tipo as typeof T generics cast elenco
livello: medio
prova: esegui

Il cast è sicuro perché `memo` non cambia le props.

```tsx
import { memo } from 'react'

function ElencoBase<T extends string>({ voci }: { voci: T[] }) {
  return <ul>{voci.map((v) => <li key={v}>{v}</li>)}</ul>
}
const Elenco = memo(ElencoBase) as typeof ElencoBase

export default function App() {
  return <Elenco voci={['Anna', 'Marco']} />
}
```

## Tipi di lazy e import dinamico {#comp-lazy}
sintassi: const Grafico = lazy(() => import('./Grafico'))
cosa: `lazy` richiede una funzione che restituisce `import(…)` di un modulo con export `default` e deduce da lì le props. Il componente va dentro un `Suspense`.
cerca: lazy import dinamico Suspense componente caricamento pigro tipo default export code splitting
concetto: web.carica-pigro
livello: base
prova: compila
vedi: react.lazy-componente

Se il componente è esportato con nome, restituisci `{ default: modulo.Grafico }`.

```tsx prepara
// file: Grafico.tsx
export default function Grafico() {
  return <p>Grafico</p>
}
```

```tsx prepara
// file: Mappa.tsx
export function Mappa() {
  return <p>Mappa</p>
}
```

```tsx
import { lazy, Suspense } from 'react'

const Grafico = lazy(() => import('./Grafico'))
const Mappa = lazy(() => import('./Mappa').then((m) => ({ default: m.Mappa })))

export default function Pagina() {
  return (
    <Suspense fallback={<p>Caricamento…</p>}>
      <Grafico />
      <Mappa />
    </Suspense>
  )
}
```

## Una mappa da tipo a componente {#comp-mappa-tipi}
sintassi: const componenti: Record<Tipo, ComponentType<Props>> = { … }
cosa: Per scegliere il componente da un campo dei dati usa un `Record` da tipo a `ComponentType`: se un tipo manca TypeScript lo segnala, e al posto di uno `switch` hai una tabella.
cerca: record ComponentType mappa tipo componente scegliere dinamico lookup tabella render varianti
livello: medio
prova: esegui
vedi: react.componente-dinamico

Tutti i componenti della mappa devono accettare le stesse props.

```tsx
import type { ComponentType } from 'react'

type Voce = { tipo: 'testo' | 'titolo'; contenuto: string }
type Props = { contenuto: string }

const Testo = ({ contenuto }: Props) => <p>{contenuto}</p>
const Titolo = ({ contenuto }: Props) => <h2>{contenuto}</h2>
const componenti: Record<Voce['tipo'], ComponentType<Props>> = { testo: Testo, titolo: Titolo }

export default function Pagina() {
  const voci: Voce[] = [{ tipo: 'titolo', contenuto: 'Contatti' }, { tipo: 'testo', contenuto: 'Otto persone' }]
  return <>{voci.map((v) => { const C = componenti[v.tipo]; return <C key={v.contenuto} contenuto={v.contenuto} /> })}</>
}
```

## Un HOC con i tipi {#comp-hoc-tipi}
sintassi: function conTitolo<P extends object>(Comp: ComponentType<P>): ComponentType<P>
cosa: Un componente di ordine superiore riceve un componente e ne restituisce un altro con le stesse props. Il generico `P extends object` mantiene i tipi di chi lo usa.
cerca: HOC higher order component generico ComponentType P extends object avvolgere componente tipi
livello: avanzato
prova: esegui
vedi: jsx.hoc

Oggi i hook coprono quasi sempre gli stessi casi con meno tipi.

```tsx
import type { ComponentType } from 'react'

function conCornice<P extends object>(Componente: ComponentType<P>): ComponentType<P> {
  return function ConCornice(props: P) {
    return <section style={{ border: '1px solid gray' }}><Componente {...props} /></section>
  }
}

const Scheda = ({ nome }: { nome: string }) => <p>{nome}</p>
const SchedaConCornice = conCornice(Scheda)

export default function App() {
  return <SchedaConCornice nome="Anna Bianchi" />
}
```

## Componenti composti con Object.assign {#comp-composto}
sintassi: export const Scheda = Object.assign(SchedaBase, { Titolo, Corpo })
cosa: `Object.assign` aggiunge i sottocomponenti alla funzione e TypeScript deduce il tipo unito: `Scheda.Titolo` esiste e il suo tipo è controllato.
cerca: componenti composti compound Object.assign sottocomponenti Scheda.Titolo punto tipo namespace
livello: medio
prova: esegui
vedi: jsx.componenti-composti

Più leggibile di una `interface` con proprietà statiche scritte a mano.

```tsx
import type { ReactNode } from 'react'

const Titolo = ({ children }: { children: ReactNode }) => <h3>{children}</h3>
const Corpo = ({ children }: { children: ReactNode }) => <p>{children}</p>
const SchedaBase = ({ children }: { children: ReactNode }) => <article>{children}</article>
const Scheda = Object.assign(SchedaBase, { Titolo, Corpo })

export default function App() {
  return <Scheda><Scheda.Titolo>Anna Bianchi</Scheda.Titolo><Scheda.Corpo>Roma</Scheda.Corpo></Scheda>
}
```

## Tipizzare cloneElement e i figli {#comp-clone}
sintassi: cloneElement(figlio, { attivo: true })
cosa: `Children.map` e `cloneElement` ricevono elementi di tipo generico: usa `isValidElement<Props>` per dire a TypeScript quali props ha il figlio. È una tecnica fragile: preferisci il contesto.
cerca: cloneElement Children.map isValidElement tipo figli aggiungere props clonare elemento generico
livello: medio
prova: esegui
vedi: jsx.clone-element

Funziona solo con figli diretti, non con elementi dentro altri componenti.

```tsx
import { Children, cloneElement, isValidElement, type ReactNode } from 'react'

type VoceProps = { attiva?: boolean; testo: string }
const Voce = ({ attiva, testo }: VoceProps) => <li>{attiva ? '▶ ' : ''}{testo}</li>

function Menu({ children }: { children: ReactNode }) {
  return <ul>{Children.map(children, (f, i) => isValidElement<VoceProps>(f) ? cloneElement(f, { attiva: i === 0 }) : f)}</ul>
}

export default function App() {
  return <Menu><Voce testo="Contatti" /><Voce testo="Gruppi" /></Menu>
}
```

## Controllare un figlio con isValidElement {#comp-isvalid}
sintassi: isValidElement(valore)
cosa: `isValidElement` è una guardia di tipo: dopo il controllo TypeScript sa che il valore è un `ReactElement`. Serve per distinguere un elemento da un testo o da un numero.
cerca: isValidElement guardia tipo ReactElement testo numero figlio controllo narrowing children
livello: medio
prova: esegui

Dopo la guardia puoi leggere `figlio.type` e `figlio.props`.

```tsx
import { isValidElement, type ReactNode } from 'react'

function Tipo({ figlio }: { figlio: ReactNode }) {
  if (isValidElement(figlio)) return <p>Elemento: {String(figlio.type)}</p>
  return <p>Altro: {String(figlio)}</p>
}

export default function App() {
  return <><Tipo figlio={<b>Anna</b>} /><Tipo figlio="solo testo" /></>
}
```

## Un componente a classe per l’error boundary {#comp-error-boundary}
sintassi: class Confine extends Component<Props, Stato>
cosa: Gli error boundary sono ancora classi: i due generici di `Component` sono le props e lo stato. `getDerivedStateFromError` deve restituire lo stato (o una parte).
cerca: error boundary classe Component generici props stato getDerivedStateFromError componentDidCatch tipo
concetto: web.errore-protetto
livello: medio
prova: esegui
vedi: react.errori-boundary-classe

La libreria `react-error-boundary` offre la stessa cosa come componente funzione.

```tsx
import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = { children: ReactNode }
type Stato = { fallito: boolean }

class Confine extends Component<Props, Stato> {
  state: Stato = { fallito: false }
  static getDerivedStateFromError(): Stato { return { fallito: true } }
  componentDidCatch(errore: Error, info: ErrorInfo) { console.error(errore, info.componentStack) }
  render() { return this.state.fallito ? <p>Qualcosa non va</p> : this.props.children }
}

export default function App() {
  return <Confine><p>Rubrica</p></Confine>
}
```

## Un componente con una render prop generica {#comp-render-props}
sintassi: { dati: T[]; riga: (voce: T) => ReactNode }
cosa: Una prop funzione con un generico lascia decidere al chiamante come disegnare ogni voce: il tipo `T` passa dai dati alla funzione.
cerca: render prop generico funzione ReactNode riga elenco T voce disegno delegare tipo
livello: medio
prova: esegui
vedi: react.props-render

Il chiamante non deve annotare il parametro: TypeScript lo deduce da `dati`.

```tsx
import type { ReactNode } from 'react'

function Elenco<T>({ dati, riga }: { dati: T[]; riga: (voce: T) => ReactNode }) {
  return <ul>{dati.map((d, i) => <li key={i}>{riga(d)}</li>)}</ul>
}

export default function App() {
  const contatti = [{ nome: 'Anna', citta: 'Roma' }, { nome: 'Marco', citta: 'Milano' }]
  return <Elenco dati={contatti} riga={(c) => <>{c.nome} ({c.citta})</>} />
}
```

## Il vecchio forwardRef con i tipi {#comp-forwardref}
sintassi: forwardRef<HTMLInputElement, Props>((props, ref) => …)
cosa: Con React 19 non serve più: `ref` è una prop. Nei progetti con React 18, `forwardRef` ha due generici: il tipo dell’elemento e quello delle props.
cerca: forwardRef generici elemento props ref react 18 migrazione vecchio tipo displayName
livello: medio
prova: esegui
vedi: tsx.ref-come-prop

Aggiungi `displayName` per vedere un nome negli strumenti per sviluppatori.

```tsx
import { forwardRef } from 'react'

type Props = { etichetta: string }

const Campo = forwardRef<HTMLInputElement, Props>(function Campo({ etichetta }, ref) {
  return <label>{etichetta} <input ref={ref} /></label>
})

export default function App() {
  return <Campo etichetta="Nome" />
}
```

