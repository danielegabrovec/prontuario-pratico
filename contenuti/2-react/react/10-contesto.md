---
argomento: contesto
titolo: Contesto
intro: Condividere un valore con tutti i componenti sotto di un altro, senza passarlo di props in props.
---

## Creare un contesto {#contesto-crea}
sintassi: const Nome = createContext(valorePredefinito)
cosa: `createContext` crea il canale su cui viaggia un valore; il componente che lo fornisce e quelli che lo leggono lo importano.
cerca: createContext contesto canale condividere dati globali tema utente
concetto: web.contesto
livello: base
vedi: react.contesto-provider

Di solito il contesto sta in un file suo, ad esempio `src/contesti/tema.js`.

```jsx
import { createContext } from 'react'

export const TemaContesto = createContext('chiaro')
```

## Fornire un valore ai componenti sotto {#contesto-provider}
sintassi: <Contesto value={valore}>…</Contesto>
cosa: In React 19 il contesto stesso fa da Provider: ogni componente dentro riceve il `value` indicato.
cerca: Provider value fornire contesto React 19 Contesto.Provider albero sotto
livello: base
da: React 19
vedi: react.contesto-vecchio

```jsx
import { createContext } from 'react'

const TemaContesto = createContext('chiaro')

export default function App() {
  return (
    <TemaContesto value="scuro">
      <p>Qui dentro il tema è scuro</p>
    </TemaContesto>
  )
}
```

## Leggere un contesto con useContext {#contesto-usa}
sintassi: const valore = useContext(Contesto)
cosa: `useContext` restituisce il valore del Provider più vicino sopra il componente; se il valore cambia, il componente si ridisegna.
cerca: useContext leggere valore consumare hook contesto Provider vicino
livello: base

```jsx
import { createContext, useContext } from 'react'

const TemaContesto = createContext('chiaro')

function Etichetta() {
  const tema = useContext(TemaContesto)
  return <p>Tema: {tema}</p>
}

export default function App() {
  return <TemaContesto value="scuro"><Etichetta /></TemaContesto>
}
```

## Valore predefinito del contesto {#contesto-predefinito}
sintassi: createContext(predefinito)
cosa: Il valore dato a `createContext` si usa quando sopra il componente non c’è nessun Provider.
cerca: default valore predefinito senza Provider fuori albero iniziale contesto
livello: base

Non è lo stato iniziale: non cambia mai da solo.

```jsx
import { createContext, useContext } from 'react'

const LinguaContesto = createContext('it')

function Saluto() {
  return <p>Lingua: {useContext(LinguaContesto)}</p>
}

export default function App() {
  return <Saluto /> // nessun Provider: vale 'it'
}
```

## Un contesto che porta uno stato {#contesto-stato}
sintassi: <Contesto value={{ dato, funzione }}>
cosa: Lo stato sta nel componente che fa da Provider; nel valore metti sia il dato sia la funzione per cambiarlo.
cerca: contesto stato useState dati funzioni azioni provider condividere modificare
livello: base
vedi: react.contesto-memo

```jsx
import { createContext, useContext, useState } from 'react'

const Conteggio = createContext({ n: 0, aumenta: () => {} })

function Pulsante() {
  const { n, aumenta } = useContext(Conteggio)
  return <button onClick={aumenta}>Premuto {n} volte</button>
}

export default function App() {
  const [n, setN] = useState(0)
  return <Conteggio value={{ n, aumenta: () => setN(n + 1) }}><Pulsante /></Conteggio>
}
```

## Un hook personale per il contesto {#contesto-hook}
sintassi: function useTema() { return useContext(TemaContesto) }
cosa: Un hook `useTema` nasconde `useContext` e può avvisare, con un errore chiaro, se manca il Provider.
cerca: custom hook useTema errore Provider mancante wrapper contesto incapsulare
livello: base

Così gli altri file non importano il contesto, solo l’hook.

```jsx
import { createContext, useContext } from 'react'

const TemaContesto = createContext(null)

export function useTema() {
  const tema = useContext(TemaContesto)
  if (tema === null) throw new Error('Manca il Provider del tema')
  return tema
}

export const ProviderTema = ({ children }) => <TemaContesto value="scuro">{children}</TemaContesto>
```

## Cambiare il valore per una sola parte {#contesto-annidato}
cosa: Un Provider dentro un altro vince sul più esterno: la parte interna vede il valore nuovo, il resto quello vecchio.
cerca: annidato nested override sovrascrivere Provider sottoalbero valore locale
livello: medio

```jsx
import { createContext, useContext } from 'react'

const Tema = createContext('chiaro')

function Etichetta() { return <p>{useContext(Tema)}</p> }

export default function App() {
  return (
    <Tema value="chiaro">
      <Etichetta />
      <Tema value="scuro"><Etichetta /></Tema>
    </Tema>
  )
}
```

## Usare più contesti insieme {#contesto-multiplo}
cosa: Ogni informazione ha il suo contesto: tema, lingua e utente non vanno mescolati in un solo grande valore.
cerca: più contesti multipli annidare tema lingua utente separare responsabilità
livello: medio

Contesti separati ridisegnano solo chi li usa davvero.

```jsx
import { createContext, useContext } from 'react'

const Tema = createContext('chiaro')
const Lingua = createContext('it')

function Info() { return <p>{useContext(Tema)} / {useContext(Lingua)}</p> }

export default function App() {
  return <Tema value="scuro"><Lingua value="en"><Info /></Lingua></Tema>
}
```

## Rendere stabile il valore del Provider {#contesto-memo}
sintassi: const valore = useMemo(() => ({ … }), [dipendenze])
cosa: Un oggetto scritto nel `value` è nuovo a ogni disegno: con `useMemo` i componenti che leggono il contesto non si ridisegnano senza motivo.
cerca: useMemo valore stabile render inutili oggetto nuovo prestazioni Provider consumatori
livello: medio

Con il compilatore di React la memoizzazione manuale spesso non serve.

```jsx
import { createContext, useMemo, useState } from 'react'

const Conteggio = createContext({ n: 0, aumenta: () => {} })

export default function App() {
  const [n, setN] = useState(0)
  const [titolo, setTitolo] = useState('Rubrica')
  const valore = useMemo(() => ({ n, aumenta: () => setN((p) => p + 1) }), [n])
  return (
    <Conteggio value={valore}>
      <input value={titolo} onChange={(e) => setTitolo(e.target.value)} />
    </Conteggio>
  )
}
```

## Separare i dati dalle azioni {#contesto-separato}
cosa: Con un contesto per i dati e uno per le funzioni, chi usa solo le funzioni non si ridisegna quando i dati cambiano.
cerca: contesto dati azioni dispatch separare render inutili split ottimizzare
livello: medio
vedi: react.reducer-contesto

Le funzioni nel contesto delle azioni devono restare identiche: crea l’oggetto con `useMemo` e dipendenze vuote.

```jsx
import { createContext, useMemo, useState } from 'react'

const DatiContesto = createContext([])
const AzioniContesto = createContext({ aggiungi: () => {} })

export default function App() {
  const [nomi, setNomi] = useState(['Anna'])
  const azioni = useMemo(() => ({ aggiungi: (n) => setNomi((p) => [...p, n]) }), [])
  return (
    <AzioniContesto value={azioni}>
      <DatiContesto value={nomi}><p>{nomi.length} contatti</p></DatiContesto>
    </AzioniContesto>
  )
}
```

## Leggere un contesto con use, anche dentro un if {#contesto-use}
sintassi: const valore = use(Contesto)
cosa: `use` legge un contesto come `useContext`, ma si può chiamare dopo un `return` anticipato o dentro una condizione.
cerca: use hook condizionale contesto React 19 dopo return if leggere
livello: medio
da: React 19

`useContext` non può stare dopo un `return` o in un `if`.

```jsx
import { createContext, use } from 'react'

const TemaContesto = createContext('chiaro')

function Etichetta({ mostra = true }) {
  if (!mostra) return null
  const tema = use(TemaContesto)
  return <p>Tema: {tema}</p>
}

export default function App() {
  return <TemaContesto value="scuro"><Etichetta /></TemaContesto>
}
```

## Passare l’elemento già pronto, senza contesto {#contesto-o-props}
cosa: Se un dato attraversa solo pochi livelli, costruisci l’elemento in alto e passalo come prop o `children`: niente contesto.
cerca: prop drilling alternativa composizione children slot evitare contesto passare giù
livello: medio
vedi: react.props-slot

Il contesto serve per dati che molti componenti, a profondità diverse, devono leggere.

```jsx
function Pagina({ barra }) {
  return <div><header>{barra}</header><main>Contenuto</main></div>
}

export default function App() {
  const utente = 'Anna'
  return <Pagina barra={<p>Utente: {utente}</p>} />
}
```

## La vecchia forma Contesto.Provider {#contesto-vecchio}
sintassi: <Contesto.Provider value={valore}>
cosa: Prima di React 19 il Provider era una proprietà del contesto: la forma funziona ancora, ma la nuova è più corta.
cerca: Provider vecchia sintassi deprecato Contesto.Provider migrazione React 18
livello: medio

Nel codice vecchio la incontri ovunque.

```jsx
import { createContext } from 'react'

const TemaContesto = createContext('chiaro')

export default function App() {
  return (
    <TemaContesto.Provider value="scuro">
      <p>Ancora valido</p>
    </TemaContesto.Provider>
  )
}
```

## Dare un nome al contesto negli strumenti {#contesto-nome-devtools}
sintassi: Contesto.displayName = 'Nome'
cosa: Con `displayName` gli strumenti di sviluppo mostrano un nome chiaro al posto di «Context» generico.
cerca: displayName devtools debug nome contesto strumenti sviluppo
livello: medio

```jsx
import { createContext } from 'react'

export const TemaContesto = createContext('chiaro')
TemaContesto.displayName = 'Tema'
```

## Cambiare la lingua con un contesto {#contesto-lingua}
sintassi: const { lingua, cambia } = useContext(Lingua)
cosa: I testi stanno in un dizionario per lingua; il contesto tiene la lingua scelta e la funzione per cambiarla, così ogni componente legge il testo giusto senza props.
cerca: lingua traduzione i18n internazionalizzazione multilingua locale dizionario testi it en cambia lingua
livello: medio
prova: esegui
vedi: react.contesto-stato, react.contesto-hook

Per un’app grande esistono librerie come `react-i18next`; per poche lingue questo schema è sufficiente.

```jsx
import { createContext, useContext, useState } from 'react'

const testi = { it: 'Ciao Anna', en: 'Hello Anna' }
const Lingua = createContext('it')
const Saluto = () => <p>{testi[useContext(Lingua)]}</p>

export default function App() {
  const [lingua, setLingua] = useState('it')
  return (
    <Lingua value={lingua}>
      <Saluto />
      <button onClick={() => setLingua(lingua === 'it' ? 'en' : 'it')}>{lingua}</button>
    </Lingua>
  )
}
```
