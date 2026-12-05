---
argomento: errori-messaggi
titolo: Messaggi di errore di TypeScript nei componenti
intro: Gli errori di tipo più frequenti nel codice React, con il messaggio, la causa e la correzione. Gli esempi sbagliati falliscono apposta.
---

## Errore «Cannot find namespace JSX» {#err-namespace-jsx}
sintassi: React.JSX.Element   oppure   import type { JSX } from 'react'
cosa: Con i tipi di React 19 il namespace globale `JSX` non esiste più. Importa `JSX` da `react` oppure scrivi `React.JSX.Element`.
cerca: cannot find namespace JSX errore JSX.Element globale react 19 migrazione tipo ritorno
livello: base
prova: compila
atteso: errore
da: React 19
vedi: tsx.utility-react-node

Il vecchio codice con `JSX.Element` va aggiornato in tutti i file.

```tsx
export default function Titolo(): JSX.Element {
  return <h1>Rubrica</h1>
}
```

## Errore «value does not exist on EventTarget» {#err-target-value}
sintassi: e.currentTarget.value   oppure   (e.target as HTMLInputElement).value
cosa: In un evento generico `e.target` è un `EventTarget`, senza `value`. Nei gestori di React usa `e.currentTarget` o il tipo `ChangeEvent<HTMLInputElement>`, dove `target.value` esiste.
cerca: property value does not exist EventTarget e.target errore tipo input evento currentTarget
livello: base
prova: compila
atteso: errore
vedi: tsx.evento-target-tipo

Succede quando il gestore è scritto fuori dal JSX con il parametro `Event` nativo.

```tsx
export default function Campo() {
  const cambia = (e: Event) => console.log(e.target.value)
  return <input onChange={cambia} />
}
```

## Errore «Parameter e implicitly has an any type» {#err-e-any}
sintassi: const cambia = (e: ChangeEvent<HTMLInputElement>) => { … }
cosa: Un gestore scritto fuori dal JSX non riceve il tipo dall’attributo: con `strict` il parametro senza tipo è un errore. Annotalo con il tipo dell’evento.
cerca: parameter implicitly has an any type TS7006 gestore evento noImplicitAny
livello: base
prova: compila
atteso: errore
vedi: tsx.evento-handler-tipo

Dentro il JSX il tipo si deduce: l’errore compare solo con funzioni dichiarate a parte.

```tsx
export default function Campo() {
  const cambia = (e) => console.log(e.target.value)
  return <input onChange={cambia} />
}
```

## Errore con useState([]): tipo never {#err-array-never}
sintassi: useState<Contatto[]>([])
cosa: Con un array vuoto e senza tipo, TypeScript deduce `never[]`: ogni `setContatti` dà errore perché nessun valore è assegnabile a `never`. Dichiara il tipo con il generico.
cerca: useState array vuoto never errore not assignable never stato lista
livello: base
prova: compila
atteso: errore
vedi: tsx.stato-array-vuoto

Messaggio: `Type '{ nome: string; }' is not assignable to type 'never'`.

```tsx
import { useState } from 'react'

export default function Rubrica() {
  const [contatti, setContatti] = useState([])
  return <button onClick={() => setContatti([{ nome: 'Anna' }])}>{contatti.length}</button>
}
```

## Errore: setter chiamato con il tipo sbagliato {#err-setstate-tipo}
sintassi: setConteggio(Number(testo))
cosa: Il setter accetta solo il tipo dello stato: passare una `string` a un `useState(0)` è un errore. Converti il valore prima di salvarlo.
cerca: SetStateAction not assignable string number setter errore useState tipo sbagliato conversione
livello: base
prova: compila
atteso: errore
vedi: tsx.stato-errore-tipo

Messaggio: `Argument of type 'string' is not assignable to parameter of type 'SetStateAction<number>'`.

```tsx
import { useState } from 'react'

export default function Quantita() {
  const [n, setN] = useState(0)
  return <input value={n} onChange={(e) => setN(e.target.value)} />
}
```

## Errore: prop facoltativa su una obbligatoria {#err-undefined-prop}
sintassi: nome ?? 'Senza nome'
cosa: Una prop facoltativa ha tipo `string | undefined`: non puoi passarla dove serve una `string`. Dai un valore di riserva o controlla prima che esista.
cerca: string | undefined not assignable type string prop facoltativa obbligatoria errore undefined
livello: base
prova: compila
atteso: errore
vedi: tsx.props-opzionali

Messaggio: `Type 'string | undefined' is not assignable to type 'string'`.

```tsx
function Titolo({ testo }: { testo: string }) {
  return <h1>{testo}</h1>
}

export default function Pagina({ nome }: { nome?: string }) {
  return <Titolo testo={nome} />
}
```

## Errore: find può restituire undefined {#err-find-undefined}
sintassi: contatti.find(…)?.nome
cosa: `find` restituisce `Contatto | undefined`: leggere un campo dà errore «is possibly undefined». Usa `?.`, un valore di riserva o un controllo con `if`.
cerca: find possibly undefined errore TS18048 array find risultato opzionale accesso sicuro tipo
livello: base
prova: compila
atteso: errore
vedi: tsx.ref-null-errore

Lo stesso vale per `querySelector`, `getElementById` e `Map.get`.

```tsx
const contatti = [{ id: 1, nome: 'Anna Bianchi' }]

export default function Scheda({ id }: { id: number }) {
  const contatto = contatti.find((c) => c.id === id)
  return <p>{contatto.nome}</p>
}
```

## Errore: un componente non restituisce JSX {#err-componente-void}
sintassi: return <p>…</p>
cosa: Una funzione senza `return` restituisce `void`: usata come tag dà «cannot be used as a JSX component». Controlla di aver scritto `return`, soprattutto con le graffe.
cerca: cannot be used as JSX component return type void senza return graffe
livello: base
prova: compila
atteso: errore

Con la freccia senza graffe il ritorno è implicito: `() => <p />`.

```tsx
function Saluto() {
  <p>Ciao</p>
}

export default function App() {
  return <Saluto />
}
```

## Errore: oggetto JSX dove serve un testo {#err-jsx-in-stringa}
sintassi: titolo: string   non   titolo={<b>…</b>}
cosa: Se una prop è tipizzata `string`, un elemento JSX non è accettato. Cambia il tipo della prop in `ReactNode` se vuoi permettere markup, altrimenti passa solo testo.
cerca: JSX.Element not assignable string prop errore elemento testo ReactNode titolo markup tipo
livello: base
prova: compila
atteso: errore
vedi: tsx.children-slot

Messaggio: `Type 'Element' is not assignable to type 'string'`.

```tsx
function Scheda({ titolo }: { titolo: string }) {
  return <h2>{titolo}</h2>
}

export default function App() {
  return <Scheda titolo={<b>Contatti</b>} />
}
```

## Errore: props destrutturate senza tipo {#err-props-any}
sintassi: function Scheda({ nome }: { nome: string })
cosa: Con `strict` destrutturare le props senza annotazione dà «Binding element implicitly has an any type». Scrivi un `type` per le props e usalo nell’intestazione.
cerca: binding element implicitly has an any type props destrutturate TS7031
livello: base
prova: compila
atteso: errore
vedi: tsx.props-type

Il tipo delle props è la prima cosa da scrivere in un componente TSX.

```tsx
function Scheda({ nome, citta }) {
  return <p>{nome}, {citta}</p>
}

export default function App() {
  return <Scheda nome="Anna" citta="Roma" />
}
```

## Errore: una stringa troppo larga per un’unione {#err-stringa-larga}
sintassi: const variante = 'info' as const   oppure   const variante: Variante = 'info'
cosa: Una `string` salvata in una variabile modificabile o in un oggetto viene dedotta come `string`, non come `'info'`: non entra in una prop con valori fissi. Usa `as const` o annota il tipo.
cerca: string not assignable union literal widening as const oggetto prop variante
livello: medio
prova: compila
atteso: errore
vedi: tsx.props-unione

Messaggio: `Type 'string' is not assignable to type 'Variante'`.

```tsx
type Variante = 'info' | 'errore'
const Avviso = ({ variante }: { variante: Variante }) => <p className={variante}>Salvato</p>

export default function App() {
  const impostazioni = { variante: 'info' }
  return <Avviso variante={impostazioni.variante} />
}
```

## Errore: chiamare una prop facoltativa {#err-callback-opzionale}
sintassi: onChiudi?.()
cosa: Una prop funzione facoltativa può essere `undefined`: chiamarla direttamente dà «Cannot invoke an object which is possibly undefined». Usa `onChiudi?.()` o un controllo con `if`.
cerca: cannot invoke object possibly undefined callback facoltativa onChiudi prop funzione opzionale chiamata
livello: base
prova: compila
atteso: errore
vedi: tsx.props-funzione

La sintassi `?.()` chiama la funzione solo se esiste.

```tsx
export default function Finestra({ onChiudi }: { onChiudi?: () => void }) {
  return <button onClick={() => onChiudi()}>Chiudi</button>
}
```

## Errore: la prop non esiste sul componente {#err-prop-inesistente}
sintassi: <Scheda nome="…" />   con   nome nelle props
cosa: Passare una prop non dichiarata dà «Property does not exist on type IntrinsicAttributes & Props». Aggiungila al tipo delle props oppure correggi l’errore di battitura.
cerca: property does not exist IntrinsicAttributes prop inesistente errore battitura componente tipo props
livello: base
prova: compila
atteso: errore
vedi: tsx.props-mancante-errore

L’editor mostra l’errore sulla prop, non sul componente.

```tsx
function Scheda({ nome }: { nome: string }) {
  return <p>{nome}</p>
}

export default function App() {
  return <Scheda nome="Anna Bianchi" citta="Roma" />
}
```

## Errore: un gestore con la firma sbagliata {#err-gestore-firma}
sintassi: onClick={() => elimina(id)}   non   onClick={elimina(id)}
cosa: `onClick={elimina(id)}` chiama la funzione subito e passa il risultato: se restituisce `void` TypeScript lo rifiuta. Passa una funzione che chiama `elimina`.
cerca: onClick chiamata immediata void not assignable MouseEventHandler gestore funzione freccia parametri errore
livello: base
prova: compila
atteso: errore
vedi: react.evento-passa-non-chiama

Messaggio: `Type 'void' is not assignable to type 'MouseEventHandler<HTMLButtonElement>'`.

```tsx
export default function Riga({ id }: { id: number }) {
  const elimina = (n: number) => console.log('elimina', n)
  return <button onClick={elimina(id)}>Elimina</button>
}
```

## Errore: ref di tipo diverso dall’elemento {#err-ref-tipo}
sintassi: useRef<HTMLInputElement>(null)   per   <input ref={…} />
cosa: Il tipo del ref deve coincidere con il tag: un ref a `HTMLDivElement` su un `input` dà un errore di assegnazione. Controlla la tabella dei tipi degli elementi.
cerca: ref type HTMLDivElement HTMLInputElement not assignable RefObject errore tipo elemento sbagliato useRef
livello: medio
prova: compila
atteso: errore
vedi: tsx.ref-tipi-elemento

Messaggio: `Type 'RefObject<HTMLDivElement | null>' is not assignable to type 'Ref<HTMLInputElement>'`.

```tsx
import { useRef } from 'react'

export default function Campo() {
  const riferimento = useRef<HTMLDivElement>(null)
  return <input ref={riferimento} />
}
```
