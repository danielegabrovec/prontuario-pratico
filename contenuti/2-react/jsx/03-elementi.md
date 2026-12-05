---
argomento: elementi
titolo: Elementi e attributi
intro: Come si scrivono gli attributi dei tag in JSX: nomi diversi da HTML, booleani, spread, SVG e HTML grezzo.
---

## Assegnare una classe CSS {#classname}
sintassi: <p className="nota">
cosa: L’attributo HTML `class` in JSX si chiama `className`, perché `class` è una parola riservata di JavaScript.
cerca: class attributo css classe nome riservata invalid dom property
livello: base
prova: esegui
vedi: jsx.attributi-camelcase

Il valore è una stringa; per classi che dipendono dallo stato guarda le voci sullo stile.

```jsx
export default function Nota() {
  return <p className="nota evidenziata">Chiama Anna entro venerdì</p>
}
```

```uscita
<p class="nota evidenziata">Chiama Anna entro venerdì</p>
```

## Collegare un’etichetta a un campo {#html-for}
sintassi: <label htmlFor="id"> … <input id="id" />
cosa: L’attributo HTML `for` si scrive `htmlFor`: l’etichetta e il campo con lo stesso `id` si collegano e il clic sul testo mette il cursore nel campo.
cerca: for label etichetta id input collegare accessibilità htmlfor
livello: base
prova: esegui
vedi: react.form-etichetta-id

Se `id` serve in più copie dello stesso componente, generalo con `useId`.

```jsx
export default function Campo() {
  return (
    <>
      <label htmlFor="nome">Nome</label>
      <input id="nome" name="nome" />
    </>
  )
}
```

## Scrivere gli attributi in camelCase {#attributi-camelcase}
sintassi: tabIndex  maxLength  readOnly  autoComplete
cosa: Gli attributi composti da più parole si scrivono in camelCase: `tabindex` diventa `tabIndex`, `maxlength` diventa `maxLength`, `readonly` diventa `readOnly`.
cerca: camel case tabindex maxlength readonly autocomplete autofocus spellcheck minuscolo unknown prop
livello: base
prova: esegui

Il browser non distingue le maiuscole, ma React e TypeScript sì: con `maxlength` ricevi un avviso.

```jsx
export default function Ricerca() {
  return (
    <input
      tabIndex={0}
      maxLength={20}
      readOnly
      autoComplete="off"
      spellCheck={false}
    />
  )
}
```

## Attributi aria e data con il trattino {#aria-data}
sintassi: aria-label="…"  data-id="…"
cosa: Gli attributi `aria-*` e `data-*` restano scritti con il trattino, in minuscolo, come in HTML.
cerca: aria label data attribute trattino accessibilità testid dataset hyphen
livello: base
prova: esegui

Per leggere un `data-` dal gestore di un evento usa `e.currentTarget.dataset`.

```jsx
export default function Chiudi() {
  return <button aria-label="Chiudi la scheda" data-id="3">×</button>
}
```

```uscita
<button aria-label="Chiudi la scheda" data-id="3">×</button>
```

## Disegnare un’icona SVG {#svg-attributi}
sintassi: <svg viewBox="…"><path strokeWidth="2" /></svg>
cosa: Gli attributi SVG con il trattino si scrivono in camelCase: `stroke-width` diventa `strokeWidth`, `fill-rule` diventa `fillRule`. `viewBox` resta com’è.
cerca: svg icona stroke fill path linecap trattino camel icon vettoriale xlink
livello: base
prova: esegui

Gli SVG si possono scrivere direttamente nel componente e colorare con `currentColor`.

```jsx
export default function Meno() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none">
      <path d="M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
```

## Attributi booleani {#attributo-booleano}
sintassi: <button disabled />   disabled={condizione}
cosa: Scrivere solo il nome equivale a `true`. Per attivarlo in base a una condizione, passa un booleano tra graffe.
cerca: disabled checked required readonly hidden true false booleano senza valore
livello: base
prova: esegui
vedi: react.props-booleana

`disabled="false"` è una stringa non vuota, quindi conta come vero: usa le graffe.

```jsx
export default function Invio() {
  const pronto = false
  return (
    <>
      <input required />
      <button disabled={!pronto}>Invia</button>
    </>
  )
}
```

## Quando un attributo sparisce {#attributo-omesso}
sintassi: attributo={undefined}   attributo={false}
cosa: Con `undefined`, `null` o `false` un attributo normale non viene scritto. Gli attributi `aria-*` e `data-*` invece scrivono il testo `"false"`.
cerca: undefined null false attributo omesso aria-expanded data rimuovere valore vuoto
livello: medio
prova: esegui

Per togliere un attributo `aria-` passa `undefined`, non `false`.

```jsx
export default function Attributi() {
  return <p title={undefined} hidden={false} aria-expanded={false} data-attivo={false}>Testo</p>
}
```

```uscita
<p aria-expanded="false" data-attivo="false">Testo</p>
```

## Passare più attributi insieme con lo spread {#attributi-spread}
sintassi: <input {...oggetto} />
cosa: Lo spread riversa tutte le chiavi di un oggetto come attributi del tag; se un attributo si ripete vince quello scritto dopo.
cerca: spread oggetto attributi tutti insieme tre punti sovrascrivere ordine input
livello: base
prova: esegui
vedi: react.props-spread

Metti lo spread prima degli attributi che vuoi poter cambiare.

```jsx
const campoEmail = { type: 'email', placeholder: 'Email', required: true }

export default function Moduli() {
  return (
    <>
      <input {...campoEmail} />
      <input {...campoEmail} placeholder="Email di lavoro" />
    </>
  )
}
```

## Inserire HTML già pronto {#html-grezzo}
sintassi: <div dangerouslySetInnerHTML={{ __html: testoHtml }} />
cosa: Scrive un testo HTML come codice vero e non come testo. Il nome ricorda il rischio: con testi dell’utente permette di iniettare script.
cerca: innerHTML dangerouslySetInnerHTML html grezzo xss sanitize markdown inserire codice
livello: avanzato
prova: esegui

Usalo solo con HTML che hai scritto tu o che hai ripulito con un sanificatore.

```jsx
const scheda = '<b>Anna Bianchi</b> · Roma'

export default function Riga() {
  return <p dangerouslySetInnerHTML={{ __html: scheda }} />
}
```

```uscita
<p><b>Anna Bianchi</b> · Roma</p>
```

## Mostrare un’immagine {#immagine}
sintassi: <img src={percorso} alt="descrizione" />
cosa: `src` può essere una stringa fissa o una variabile tra graffe; `alt` descrive l’immagine a chi non la vede e va sempre scritto.
cerca: img alt src foto immagine percorso lazy loading width height descrizione
livello: base
prova: esegui

Con un `alt` vuoto (`alt=""`) dici che l’immagine è solo decorativa.

```jsx
const foto = '/foto/anna.jpg'

export default function Avatar() {
  return <img src={foto} alt="Anna Bianchi" width={80} height={80} loading="lazy" />
}
```

## Scrivere un collegamento {#collegamento}
sintassi: <a href={indirizzo} target="_blank" rel="noreferrer">
cosa: `href` accetta anche un valore calcolato; con `target="_blank"` aggiungi `rel="noreferrer"` per non dare alla pagina aperta il controllo della tua.
cerca: link a href target blank rel noreferrer noopener mailto email collegamento
livello: base
prova: esegui

Con il router usa il suo componente `Link` al posto di `<a>` per non ricaricare la pagina.

```jsx
export default function Scrivi() {
  const email = 'anna@example.com'
  return (
    <a href={`mailto:${email}`} target="_blank" rel="noreferrer">
      Scrivi ad Anna
    </a>
  )
}
```

## Passare un numero a un attributo {#attributo-numero}
sintassi: rows={4}  tabIndex={0}
cosa: Gli attributi numerici (`rows`, `cols`, `tabIndex`, `width`, `maxLength`) vogliono un numero tra graffe: con le virgolette TypeScript segnala un errore.
cerca: numero attributo graffe stringa rows cols width height number type string
livello: base
prova: esegui

L’HTML finale è identico: cambia solo il tipo che controlla l’editor.

```jsx
export default function Note() {
  return <textarea rows={4} cols={30} maxLength={200} defaultValue="Chiamare Marco" />
}
```

## Rendere modificabile un elemento {#content-editable}
sintassi: <p contentEditable suppressContentEditableWarning>
cosa: `contentEditable` fa scrivere direttamente dentro l’elemento. React avvisa quando l’elemento ha dei figli: `suppressContentEditableWarning` toglie l’avviso.
cerca: contenteditable modificabile editor testo inline suppress warning scrivere nel paragrafo
livello: avanzato
prova: esegui

Il testo scritto dall’utente non passa da React: leggilo con `onInput` e `e.currentTarget.textContent`.

```jsx
export default function Appunto() {
  return (
    <p contentEditable suppressContentEditableWarning>
      Scrivi qui il tuo appunto
    </p>
  )
}
```

## Mettere il cursore in un campo all’apertura {#autofocus-campo}
sintassi: <input autoFocus />
cosa: `autoFocus` (con la F maiuscola) dà il focus al campo quando il componente compare, per esempio in una ricerca o in una finestra di dialogo.
cerca: autofocus focus automatico cursore campo apertura input auto focus maiuscola
livello: base
prova: esegui
vedi: react.ref-focus

React chiama `focus()` al montaggio: usalo con parsimonia, perché sposta il focus anche chi usa lo screen reader. Per spostarlo dopo un clic serve un ref.

```jsx
export default function Cerca() {
  return <input autoFocus placeholder="Cerca un contatto" aria-label="Cerca" />
}
```
