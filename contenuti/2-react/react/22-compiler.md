---
argomento: compiler
titolo: React Compiler
intro: Che cosa fa il compilatore, come provarlo, quali regole rispettare e come capire perché salta un componente.
---

## Vedere come il compilatore riscrive un componente {#compiler-output}
sintassi: transformSync(codice, { plugins: [compilatore] })
cosa: Il compilatore è un plugin di Babel: riceve il componente e restituisce codice che memorizza da solo i valori che non cambiano, con una cache creata da `_c(n)`.
cerca: react compiler babel plugin transformSync output memoizzazione automatica cache _c compiler-runtime
livello: medio
prova: esegui
vedi: react.compiler-attiva

Serve solo a capire cosa succede: in un progetto vero lo esegue Vite.

```js
import { transformSync } from '@babel/core'
import compilatore from 'babel-plugin-react-compiler'

const sorgente = 'export default function Saluto({ nome }) { return <p>Ciao {nome}</p> }'
const { code } = transformSync(sorgente, {
  filename: 'Saluto.jsx',
  configFile: false,
  plugins: [compilatore],
  parserOpts: { plugins: ['jsx'] },
})
console.log(code.split('\n')[0])
console.log(code.includes('_c('))
```

```uscita
import { c as _c } from "react/compiler-runtime";
true
```

## Capire perché il compilatore salta un componente {#compiler-logger}
sintassi: plugins: [[compilatore, { logger }]]
cosa: L’opzione `logger.logEvent` riceve un evento per ogni funzione: `CompileSuccess` se l’ha ottimizzata, `CompileError` se ha trovato codice che non rispetta le regole di React.
cerca: compiler logger logEvent CompileError CompileSuccess salta componente diagnosi opt-out motivo
livello: medio
prova: esegui

Un componente scartato continua a funzionare, solo senza ottimizzazione.

```js
import { transformSync } from '@babel/core'
import compilatore from 'babel-plugin-react-compiler'

const sorgente = `export function Buono({ x }) { return <p>{x}</p> }
export function ConRef({ x }) {
  const r = useRef(0)
  r.current = x
  return <p>{r.current}</p>
}`
const eventi = new Set()
const logger = { logEvent: (file, ev) => eventi.add(`${ev.kind} riga ${ev.fnLoc.start.line}`) }
transformSync(sorgente, { filename: 'P.jsx', configFile: false, parserOpts: { plugins: ['jsx'] },
  plugins: [[compilatore, { logger }]] })
console.log([...eventi].join('\n'))
```

```uscita
CompileSuccess riga 1
CompileError riga 2
```

## Fermare la build se il compilatore salta {#compiler-panic}
sintassi: { panicThreshold: 'all_errors' }
cosa: Con `panicThreshold: 'all_errors'` il compilatore lancia un errore invece di saltare in silenzio: nella CI scopri subito il codice che rompe le regole.
cerca: panicThreshold all_errors critical_errors none build fallisce compiler errore ci regole
livello: avanzato
prova: esegui
vedi: react.compiler-logger

```js
import { transformSync } from '@babel/core'
import compilatore from 'babel-plugin-react-compiler'

const sorgente = `export function ConRef({ x }) {
  const r = useRef(0)
  r.current = x
  return <p>{r.current}</p>
}`
try {
  transformSync(sorgente, { filename: 'P.jsx', configFile: false, parserOpts: { plugins: ['jsx'] },
    plugins: [[compilatore, { panicThreshold: 'all_errors' }]] })
} catch (errore) {
  console.log(errore.message.includes('Cannot access refs during render'))
}
```

```uscita
true
```

## Ottimizzare solo i componenti che scegli {#compiler-annotation}
sintassi: { compilationMode: 'annotation' }  ·  'use memo'
cosa: Con `compilationMode: 'annotation'` il compilatore tocca solo le funzioni che iniziano con `'use memo'`: utile per introdurlo a poco a poco in un progetto esistente.
cerca: compilationMode annotation use memo adozione graduale compiler opt-in incrementale
livello: avanzato
prova: esegui
vedi: react.compiler-escludi

```js
import { transformSync } from '@babel/core'
import compilatore from 'babel-plugin-react-compiler'

const sorgente = `export function A() { 'use memo'; return <p>A</p> }
export function B() { return <p>B</p> }`
const { code } = transformSync(sorgente, {
  filename: 'P.jsx', configFile: false, parserOpts: { plugins: ['jsx'] },
  plugins: [[compilatore, { compilationMode: 'annotation' }]],
})
console.log(code.match(/_c\(/g).length)
```

```uscita
1
```

## Usare il compilatore con React 17 o 18 {#compiler-target}
sintassi: { target: '18' }  ·  npm install react-compiler-runtime
cosa: Il compilatore funziona anche con React 17 e 18: imposta `target` alla tua versione e installa `react-compiler-runtime`, che fornisce al posto di React la funzione `c` della cache.
cerca: compiler target react 18 react 17 react-compiler-runtime versione vecchia compatibilità
livello: avanzato
prova: esegui

```js
import { transformSync } from '@babel/core'
import compilatore from 'babel-plugin-react-compiler'

const sorgente = 'export function A({ x }) { return <p>{x}</p> }'
const { code } = transformSync(sorgente, {
  filename: 'A.jsx', configFile: false, parserOpts: { plugins: ['jsx'] },
  plugins: [[compilatore, { target: '18' }]],
})
console.log(code.split('\n')[0])
```

```uscita
import { c as _c } from "react-compiler-runtime";
```

## Segnalare le violazioni con ESLint {#compiler-eslint}
sintassi: reactHooks.configs.flat.recommended
cosa: `eslint-plugin-react-hooks` include le regole del compilatore: ti avvisa in editor quando un componente viola le regole di React, prima ancora di compilare.
cerca: eslint plugin react-hooks recommended regole compiler lint editor violazioni rules of hooks
livello: medio
prova: doc

Installa con `npm install -D eslint-plugin-react-hooks`. Le regole del compilatore sono nella configurazione `recommended`.

```js
import reactHooks from 'eslint-plugin-react-hooks'
import { defineConfig } from 'eslint/config'

export default defineConfig([
  reactHooks.configs.flat.recommended,
])
```

## Scrivere componenti che il compilatore ottimizza {#compiler-regole}
sintassi: render puro: stesse props e stato → stesso JSX
cosa: Il compilatore assume che il disegno sia puro: non modificare props, stato o variabili esterne e non leggere `ref.current` mentre disegni. Gli effetti e i gestori sono liberi.
cerca: compiler regole react componenti puri mutazione props ref render side effect
livello: base
prova: compila

```jsx
export default function Elenco({ nomi }) {
  // da evitare: nomi.sort() cambia la prop ricevuta
  const ordinati = [...nomi].sort() // corretto: lavori su una copia
  const conto = ordinati.length
  function alClic() {
    console.log('Clic', conto) // ok: i gestori possono avere effetti
  }
  return <ul onClick={alClic}>{ordinati.map((n) => <li key={n}>{n}</li>)}</ul>
}
```

## Togliere memo, useMemo e useCallback {#compiler-memo-meno}
sintassi: nessun memo manuale nel codice nuovo
cosa: Con il compilatore acceso non scrivi più `memo`, `useMemo` e `useCallback` per le prestazioni. Lasciali nel codice esistente e dove un valore stabile serve davvero a un effetto.
cerca: compiler useMemo useCallback memo rimuovere codice vecchio stabilità riferimento dipendenze effetto
livello: medio
prova: esegui
vedi: react.usememo-calcolo

```jsx
// Senza compilatore
// const ordinati = useMemo(() => [...nomi].sort(), [nomi])
// const alClic = useCallback(() => onScelto(ordinati[0]), [ordinati, onScelto])

// Con il compilatore: codice normale, la memoizzazione la aggiunge lui
export default function Primo({ nomi = ['Marco', 'Anna'], onScelto = (nome) => console.log(nome) }) {
  const ordinati = [...nomi].sort()
  const alClic = () => onScelto(ordinati[0])
  return <button onClick={alClic}>{ordinati[0]}</button>
}
```

## Provare l’app con e senza compilatore {#compiler-confronto}
sintassi: 'use no memo' per un test mirato
cosa: Se dopo l’attivazione un componente si comporta in modo strano, aggiungi `'use no memo'` in cima e confronta: se il difetto sparisce, il codice dipende da un effetto collaterale nel disegno.
cerca: compiler debug bug use no memo confrontare disattivare problema comportamento strano diagnosi
livello: avanzato
prova: esegui
vedi: react.compiler-escludi

```jsx
let chiamate = 0

export default function Contatore() {
  'use no memo'
  chiamate += 1 // scrive una variabile esterna durante il disegno: da correggere
  return <p>Disegno numero {chiamate}</p>
}
```
