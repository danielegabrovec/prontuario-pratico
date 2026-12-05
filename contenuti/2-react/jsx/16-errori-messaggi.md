---
argomento: errori-messaggi
titolo: Messaggi di errore e avvisi
intro: I messaggi più frequenti del compilatore e di React, con il motivo e la correzione. Gli esempi mostrano la forma corretta; il messaggio dell’errore sta nella nota.
---

## Errore «Adjacent JSX elements must be wrapped» {#err-adiacenti}
sintassi: return <>  <h1 />  <p />  </>
cosa: Un `return` può restituire un solo elemento: due fratelli vanno avvolti in un contenitore o in un frammento `<>…</>`. L’esempio è la forma corretta.
cerca: adjacent jsx elements must be wrapped enclosing tag errore due elementi
livello: base
prova: esegui
vedi: jsx.radice-unica

Senza il frammento il compilatore dice «Adjacent JSX elements must be wrapped in an enclosing tag». Il frammento non aggiunge tag alla pagina.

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

## Errore «JSX element has no closing tag» {#err-tag-aperto}
sintassi: <div>…</div>   <br />
cosa: Un tag aperto e mai chiuso blocca la compilazione. Chiudilo, oppure scrivilo con la barra se non ha figli (`<br />`, `<img />`). L’esempio è la forma corretta.
cerca: no corresponding closing tag unterminated jsx contents tag non chiuso errore compilazione
livello: base
prova: esegui
vedi: jsx.tag-chiusi

Con `<br>` senza barra TypeScript segnala «JSX element has no corresponding closing tag» per `br`. I tag vuoti di HTML (`br`, `img`, `input`) non si possono lasciare aperti.

```jsx
export default function Riga() {
  return (
    <p>
      Anna<br />
      Bianchi
    </p>
  )
}
```

## Errore «Expected closing tag to match» {#err-chiusura-diversa}
sintassi: <p>…</p>   non   <p>…</div>
cosa: Il tag di chiusura deve avere lo stesso nome di quello di apertura: di solito c’è un tag aperto in più o in meno. L’esempio è la forma corretta.
cerca: expected corresponding jsx closing tag for errore chiusura diversa tag
livello: base
prova: esegui
vedi: jsx.tag-chiusi

Scrivendo `<p>Anna Bianchi</div>` l’errore è «Expected corresponding JSX closing tag for `p`». L’editor evidenzia il primo tag che non trova la sua chiusura.

```jsx
export default function Scheda() {
  return (
    <div>
      <p>Anna Bianchi</p>
    </div>
  )
}
```

## Un commento HTML dentro il JSX {#err-commento-html}
sintassi: {/* commento */}   non   <!-- commento -->
cosa: I commenti `<!-- -->` di HTML non esistono in JSX e fanno fallire la compilazione. Usa le graffe con `/* */`. L’esempio è la forma corretta.
cerca: commento html <!-- --> jsx errore syntax unexpected token commentare markup
livello: base
prova: esegui
vedi: jsx.commento

Con `<!-- elenco -->` il compilatore segnala un carattere `!` non atteso: il testo `<!` viene letto come l’inizio di un tag.

```jsx
export default function Pagina() {
  return (
    <div>
      {/* elenco */}
      <p>Visibile</p>
    </div>
  )
}
```

## Lo 0 che compare al posto dell’elenco {#err-zero}
sintassi: {elenco.length > 0 && <Elenco />}
cosa: Con `{elenco.length && …}` un elenco vuoto stampa `0`, perché lo zero è un numero che React disegna. Confronta in modo esplicito con `> 0`.
cerca: zero stampato and length numero comparso 0 pagina condizione falsy elenco vuoto
livello: base
prova: esegui
vedi: react.cond-zero

Il ternario `elenco.length ? … : null` ha lo stesso difetto.

```jsx
export default function Risultati() {
  const elenco = []
  return (
    <div>
      {elenco.length && <ul><li>Anna</li></ul>}
      {elenco.length > 0 && <ul><li>Anna</li></ul>}
    </div>
  )
}
```

```uscita
<div>0</div>
```

## Errore «Property class does not exist» {#err-class}
sintassi: className="…"   non   class="…"
cosa: Con il controllo dei tipi `class` è un errore, e React avverte «Invalid DOM property `class`. Did you mean `className`?». Scrivi `className`.
cerca: invalid dom property class did you mean className errore attributo tipi
livello: base
prova: esegui
atteso: errore
vedi: jsx.classname

Succede copiando HTML: guarda anche `for`, che diventa `htmlFor`.

```jsx
export default function Nota() {
  return <p class="nota">Chiama Anna</p>
}
```

## Avviso «React does not recognize the prop» {#err-prop-sconosciuta}
sintassi: data-nome-attributo   oppure   nomeAttributoDom
cosa: Un attributo scritto con un nome che il DOM non conosce (per esempio camelCase inventato) provoca l’avviso. Per dati tuoi usa `data-`; per attributi veri usa il nome corretto.
cerca: react does not recognize prop on a dom element avviso camelCase
livello: medio
prova: esegui
atteso: errore
vedi: jsx.attributo-sconosciuto

Il caso tipico è passare a un tag una prop pensata per un componente.

```jsx
export default function Titolo() {
  return <h1 coloreTitolo="rosso">Rubrica</h1>
}
```

## Errore «The style prop expects a mapping» {#err-style-stringa}
sintassi: style={{ color: 'red' }}   non   style="color: red"
cosa: In JSX `style` non accetta un testo CSS ma un oggetto con le proprietà in camelCase. Con una stringa React lancia un errore e il componente non si disegna.
cerca: style prop expects mapping not string errore stile stringa css oggetto invalid
livello: base
prova: esegui
atteso: errore
vedi: jsx.style-oggetto

Copiando HTML è l’errore più frequente dopo `class`.

```jsx
export default function Avviso() {
  return <p style="color: crimson">Scade domani</p>
}
```

## Errore con dangerouslySetInnerHTML e figli insieme {#err-html-e-figli}
sintassi: <div dangerouslySetInnerHTML={{ __html: … }} />
cosa: Un elemento non può avere insieme `dangerouslySetInnerHTML` e dei figli: React lancia «Can only set one of `children` or `props.dangerouslySetInnerHTML`». Scegline uno.
cerca: dangerouslySetInnerHTML children can only set one of errore figli html grezzo insieme
livello: medio
prova: esegui
atteso: errore
vedi: jsx.html-grezzo

Anche il testo scritto tra i tag conta come figlio.

```jsx
export default function Scheda() {
  return (
    <div dangerouslySetInnerHTML={{ __html: '<b>Anna</b>' }}>
      Testo
    </div>
  )
}
```

## Errore «is a self-closing tag» {#err-void-figli}
sintassi: <br />   <img />   <input />
cosa: I tag senza contenuto di HTML (`br`, `hr`, `img`, `input`) non possono avere figli: React lancia «is a self-closing tag and must neither have `children`».
cerca: void element self-closing tag must neither have children errore br img
livello: medio
prova: esegui
atteso: errore
vedi: jsx.tag-chiusi

Il testo di un campo va in `value` o `defaultValue`, non tra i tag.

```jsx
export default function Campo() {
  return (
    <input>
      Nome
    </input>
  )
}
```

## Avviso «Received NaN for the attribute» {#err-nan}
sintassi: width={Number(testo) || 0}
cosa: Passare `NaN` a un attributo numerico produce l’avviso: succede convertendo un testo non numerico. Controlla il valore con `Number.isNaN` o dai un valore di riserva.
cerca: received nan for the attribute avviso numero non valido width parseInt
livello: medio
prova: esegui
atteso: errore

`parseInt('abc')` e `Number('abc')` valgono entrambi `NaN`.

```jsx
export default function Immagine() {
  const larghezza = Number('abc')
  return <img src="/anna.jpg" alt="Anna" width={larghezza} />
}
```

## Un componente async nel client {#err-componente-async}
sintassi: async function Pagina() { await … }
cosa: Un componente con `async` funziona solo come Server Component (Next.js, RSC). Nel client React lancia «A component suspended while responding to synchronous input».
cerca: async component client error suspended synchronous input async await server component
livello: medio
prova: esegui
atteso: errore
vedi: react.azione-server

Nel client carica i dati in un effetto o con `use`.

```jsx
export default async function Contatti() {
  const risposta = await Promise.resolve(['Anna', 'Marco'])
  return <ul>{risposta.map((n) => <li key={n}>{n}</li>)}</ul>
}
```

## Avviso «Expected onClick listener…» {#err-evento-stringa}
sintassi: onClick={funzione}   non   onClick="funzione()"
cosa: Un gestore scritto come testo, alla maniera di HTML, non funziona: React avvisa che si aspetta una funzione. Passa la funzione tra graffe.
cerca: expected onclick listener to be a function stringa gestore html avviso
livello: base
prova: esegui
atteso: errore
vedi: jsx.evento-camelcase

Il testo viene ignorato e il clic non fa niente.

```jsx
export default function Salva() {
  return <button onClick="salva()">Salva</button>
}
```

## Avviso con value e defaultValue insieme {#err-value-default}
sintassi: value={…} onChange={…}   oppure   defaultValue="…"
cosa: Un campo non può essere controllato (`value`) e non controllato (`defaultValue`) nello stesso momento: React avvisa e ignora uno dei due. Scegli una sola forma.
cerca: value defaultValue insieme both props controlled uncontrolled input avviso
livello: medio
prova: esegui
atteso: errore
vedi: react.form-default-value

Con `value` serve anche `onChange`; con `defaultValue` il campo è libero.

```jsx
export default function Nome() {
  return <input value="Anna" defaultValue="Marco" onChange={() => {}} />
}
```
