---
argomento: sintassi
titolo: Sintassi di base
intro: Le regole di scrittura del JSX: graffe, radice, tag, commenti, spazi e come il codice diventa JavaScript.
---

## Inserire un valore con le graffe {#espressione-graffe}
sintassi: <p>{espressione}</p>
cosa: Le graffe aprono una finestra su JavaScript: il risultato dell’espressione finisce nella pagina.
cerca: curly braces interpolazione variabile valore calcolo mostrare dentro testo
concetto: testo.interpola
livello: base
prova: esegui
vedi: react.props-graffe

Le graffe funzionano sia tra i tag (come testo) sia al posto del valore di un attributo.

```jsx
export default function Saluto() {
  const nome = 'Anna'
  const messaggi = 3
  return <p>Ciao {nome.toUpperCase()}, hai {messaggi + 1} messaggi</p>
}
```

```uscita
<p>Ciao ANNA, hai 4 messaggi</p>
```

## Che cosa entra tra le graffe {#graffe-espressioni}
sintassi: {espressione}   non   {if (…) {…}}
cosa: Tra le graffe va un’espressione, cioè qualcosa che produce un valore. Le istruzioni come `if` e `for` non ci stanno: usa `? :`, `&&` e `map`.
cerca: istruzione espressione statement if for errore syntax unexpected token
livello: base
prova: esegui

Se ti serve un `if` vero, scrivilo sopra il `return` e metti il risultato in una variabile.

```jsx
const nomi = ['Anna', 'Marco']

export default function Elenco() {
  return (
    <ul>
      {nomi.length > 0 ? nomi.map((n) => <li key={n}>{n}</li>) : <li>Vuoto</li>}
    </ul>
  )
}
```

## Restituire un solo elemento radice {#radice-unica}
sintassi: return <div>…</div>   ·   return <>…</>
cosa: Un componente restituisce un solo elemento: se ne hai due fratelli, avvolgili in un contenitore o in un frammento.
cerca: adjacent jsx elements must be wrapped parent radice due elementi errore
livello: base
prova: esegui
vedi: react.frammento

Il frammento `<>…</>` non aggiunge nessun tag alla pagina; un `div` sì.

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

## Chiudere sempre i tag {#tag-chiusi}
sintassi: <br />   <img src={…} />   <input />
cosa: In JSX ogni tag va chiuso: gli elementi vuoti di HTML (`img`, `br`, `input`, `hr`) si scrivono con la barra finale.
cerca: self closing autochiuso br img input hr void elementi vuoti unterminated
livello: base
prova: esegui

La stessa regola vale per i componenti senza figli: `<Scheda />`.

```jsx
export default function Riga() {
  return (
    <p>
      Prima riga<br />
      <input placeholder="Nome" />
      <hr />
    </p>
  )
}
```

## Scrivere un commento in JSX {#commento}
sintassi: {/* commento */}
cosa: Tra i tag un commento si scrive dentro le graffe: un `//` o un `<!-- -->` verrebbero mostrati come testo.
cerca: commentare comment html commento blocco nascondere codice
livello: base
prova: esegui

Fuori dal `return`, nel codice JavaScript normale, valgono i soliti `//` e `/* */`.

```jsx
export default function Pagina() {
  return (
    <div>
      {/* Questo non finisce nella pagina */}
      <p>Visibile</p>
    </div>
  )
}
```

## Commentare dentro un tag {#commento-attributi}
sintassi: <input // commento
cosa: Tra gli attributi di un tag puoi usare i commenti di JavaScript, `//` e `/* */`, senza graffe.
cerca: commento attributo riga tag spento disattivare attributo multilinea
livello: medio
prova: esegui

Comodo per spegnere un attributo senza cancellarlo.

```jsx
export default function Campo() {
  return (
    <input
      type="text"
      // maxLength="10"
      placeholder="Nome" /* resta */
    />
  )
}
```

## Lasciare uno spazio tra due elementi {#spazio-esplicito}
sintassi: {' '}
cosa: Gli spazi e gli a capo ai bordi di una riga vengono tolti: per tenere uno spazio tra due elementi scrivi `{' '}`.
cerca: spazio mancante attaccate parole space whitespace a capo separare
livello: base
prova: esegui

Se due elementi stanno sulla stessa riga, lo spazio che scrivi resta.

```jsx
export default function Nome() {
  return (
    <p>
      <strong>Anna</strong>{' '}
      <em>Bianchi</em>
    </p>
  )
}
```

```uscita
<p><strong>Anna</strong> <em>Bianchi</em></p>
```

## Come JSX tratta gli a capo nel testo {#spazi-testo}
cosa: Le righe di testo vengono unite con un solo spazio, e le righe vuote spariscono: gli a capo del file non diventano a capo nella pagina.
cerca: whitespace newline riga vuota testo lungo andare a capo br collassa
livello: medio
prova: esegui

Per andare a capo davvero usa `<br />` o due paragrafi.

```jsx
export default function Frase() {
  return (
    <p>
      Prima riga
      seconda riga
    </p>
  )
}
```

```uscita
<p>Prima riga seconda riga</p>
```

## Scrivere simboli con le entità HTML {#entita}
sintassi: &copy;  &nbsp;  &lt;  &amp;
cosa: Le entità HTML con nome e numeriche funzionano nel testo JSX: `&copy;`, `&nbsp;`, `&lt;`, `&#8364;`.
cerca: entity simbolo copyright nbsp amp spazio non divisibile carattere speciale euro
livello: base
prova: esegui

Per un euro o un accento puoi anche scrivere il carattere direttamente: il file è UTF-8.

```jsx
export default function Piede() {
  return <p>&copy; 2026 Rubrica &mdash; Tom &amp; Jerry&nbsp;&#8364;</p>
}
```

## Scrivere graffe e parentesi angolari nel testo {#caratteri-graffe}
sintassi: {'{'}  ·  {'<'}
cosa: Le graffe e il simbolo `<` aprono codice JSX: per mostrarli come testo mettili in una stringa tra graffe.
cerca: graffa letterale escape carattere minore maggiore mostrare codice testo
livello: medio
prova: esegui

Le virgolette doppie nel testo, invece, non danno problemi.

```jsx
export default function Esempio() {
  return <code>{'{'} nome: 'Anna' {'}'} {'<'} 5</code>
}
```

## Costruire un valore di attributo con un template {#template-attributo}
sintassi: attributo={`testo ${valore}`}
cosa: Per mescolare testo fisso e variabili in un attributo usa un template letterale tra graffe.
cerca: backtick template literal className title stringa dinamica concatenare
livello: base
prova: esegui

Con le virgolette semplici, `title="Chiama ${nome}"`, il `${nome}` resta testo.

```jsx
export default function Chiama() {
  const nome = 'Anna'
  const tipo = 'urgente'
  return <button className={`pulsante ${tipo}`} title={`Chiama ${nome}`}>Chiama</button>
}
```

## Virgolette e caratteri speciali negli attributi {#attributo-stringa}
sintassi: title='Disse "ciao"'   title={'…'}
cosa: Un attributo tra virgolette non interpreta le sequenze di escape: `\n` resta barra e lettera. Per apici e virgolette scambia i tipi o usa le graffe.
cerca: escape virgolette attributo stringa backslash apostrofo title accenti
livello: medio
prova: esegui

Le entità (`&quot;`) invece funzionano anche negli attributi.

```jsx
export default function Etichette() {
  return (
    <>
      <p title='Disse "ciao"'>Virgolette scambiate</p>
      <p title={'Dell’anno\nprossimo'}>Con le graffe</p>
    </>
  )
}
```

## Restituire JSX su più righe con le parentesi {#parentesi-return}
sintassi: return (…)
cosa: Se il JSX occupa più righe, mettilo tra parentesi dopo `return`: senza, JavaScript chiude l’istruzione a capo e il componente restituisce `undefined`.
cerca: return undefined a capo asi parentesi multilinea nothing was returned
livello: base
prova: esegui

Con `return <p>…</p>` su una sola riga le parentesi non servono.

```jsx
export default function Scheda() {
  return (
    <section>
      <h2>Anna Bianchi</h2>
      <p>Roma</p>
    </section>
  )
}
```

## Maiuscola o minuscola nel nome del tag {#maiuscola-tag}
sintassi: <div />  ·  <Scheda />
cosa: Un nome con l’iniziale minuscola è un tag HTML; con la maiuscola è un componente o una variabile che hai definito.
cerca: case sensitive componente html nome tag minuscolo maiuscolo unknown tag
livello: base
prova: esegui
vedi: react.componente-crea

`<scheda />` scritta minuscola cerca un elemento HTML `scheda` e non il tuo componente.

```jsx
function Scheda() {
  return <p>Anna Bianchi</p>
}

export default function Rubrica() {
  return (
    <section>
      <Scheda />
    </section>
  )
}
```

## Usare un componente con il punto nel nome {#tag-con-punto}
sintassi: <Oggetto.Componente />
cosa: Se più componenti stanno in un oggetto, li usi come tag con la notazione col punto: comodo per le famiglie di componenti.
cerca: namespace punto compound dot notation menu.voce oggetto componenti
livello: medio
prova: esegui

Il nome prima del punto deve avere l’iniziale maiuscola.

```jsx
const Menu = {
  Voce: ({ testo }) => <li>{testo}</li>,
}

export default function Navigazione() {
  return (
    <ul>
      <Menu.Voce testo="Contatti" />
      <Menu.Voce testo="Gruppi" />
    </ul>
  )
}
```

## Scegliere il tag HTML con una variabile {#tag-variabile}
sintassi: const Tag = 'h2'; <Tag>…</Tag>
cosa: Metti il nome del tag in una variabile con l’iniziale maiuscola e usala come tag: serve per titoli di livello variabile o contenitori intercambiabili.
cerca: tag dinamico polimorfico h1 h6 livello stringa as variabile maiuscola
livello: medio
prova: esegui
vedi: react.componente-dinamico

La variabile può contenere una stringa (`'h2'`) o un componente.

```jsx
export default function Titolo({ livello = 2 }) {
  const Tag = livello === 1 ? 'h1' : 'h2'
  return <Tag>Contatti</Tag>
}
```

## Un elemento JSX è un oggetto {#jsx-oggetto}
sintassi: const elemento = <p />   elemento.type  elemento.props
cosa: Il JSX produce un semplice oggetto che descrive cosa disegnare: `type` è il tag, `props` contiene attributi e figli.
cerca: oggetto react element type props children descrizione virtual dom
livello: medio
prova: esegui

Non è un elemento del browser: React lo legge e poi crea la pagina vera.

```jsx
const elemento = <p className="nota">Ciao</p>

console.log(typeof elemento)
console.log(elemento.type)
console.log(elemento.props.className)
console.log(elemento.props.children)
```

```uscita
object
p
nota
Ciao
```

## Come JSX diventa JavaScript {#jsx-compilato}
sintassi: jsx(tipo, { …props, children })
cosa: Il compilatore trasforma ogni tag in una chiamata a `jsx()` del pacchetto `react/jsx-runtime`; gli attributi e i figli diventano un oggetto.
cerca: compilato transpile babel esbuild runtime automatico jsxs trasformazione react-jsx
livello: avanzato
prova: fermo
vedi: jsx.create-element

Con più figli il compilatore usa `jsxs`, per un solo figlio `jsx`: non scrivi mai né l’una né l’altra a mano.

```jsx
// Quello che scrivi
const sorgente = <h1 className="grande">Ciao {nome}</h1>

// Quello che produce il compilatore (runtime automatico)
import { jsxs } from 'react/jsx-runtime'

const risultato = jsxs('h1', { className: 'grande', children: ['Ciao ', nome] })
```

## Il JSX senza JSX: createElement {#create-element}
sintassi: createElement(tipo, props, …figli)
cosa: `createElement` crea lo stesso oggetto che produce il JSX: serve quando non hai un compilatore o costruisci elementi a mano.
cerca: createElement react senza jsx funzione crea elemento vecchio h hyperscript
livello: medio
prova: esegui

Il risultato è identico al JSX: `<p className="nota">Ciao</p>`.

```jsx
import { createElement } from 'react'

const elemento = createElement('p', { className: 'nota' }, 'Ciao')

console.log(elemento.type)
console.log(elemento.props)
```

```uscita
p
{ className: 'nota', children: 'Ciao' }
```

## Non serve più importare React {#import-react-no}
sintassi: import { useState } from 'react'
cosa: Dal 2020 il compilatore aggiunge da solo `jsx()`: nei file con JSX non devi più scrivere `import React from 'react'`.
cerca: import React not defined vecchio errore runtime automatico react-jsx classic
livello: base
prova: esegui

Importa da `react` solo quello che usi davvero, per esempio `useState`.

```jsx
import { useState } from 'react'

export default function Contatore() {
  const [n] = useState(0)
  return <p>Valore: {n}</p>
}
```
