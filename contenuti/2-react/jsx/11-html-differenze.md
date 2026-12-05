---
argomento: html-differenze
titolo: Da HTML a JSX: i nomi che cambiano
intro: Gli attributi e i comportamenti che in JSX si scrivono o funzionano diversamente da HTML.
---

## Scrivere gli eventi in camelCase {#evento-camelcase}
sintassi: onClick={funzione}   non   onclick="funzione()"
cosa: Gli eventi si scrivono in camelCase (`onClick`, `onChange`, `onSubmit`) e ricevono una funzione tra graffe, non un testo con il codice.
cerca: onclick evento gestore handler html inline stringa minuscolo camel
livello: base
prova: esegui
vedi: react.evento-click

Con `onclick="..."` o con il nome minuscolo React avvisa e il gestore non parte.

```jsx
export default function Salva() {
  function salva() {
    console.log('Salvato')
  }
  return <button onClick={salva}>Salva</button>
}
```

```uscita
<button>Salva</button>
```

## Il testo di una textarea è la prop value {#textarea-value}
sintassi: <textarea defaultValue="testo" />
cosa: In HTML il testo sta tra i tag; in JSX una `textarea` usa `defaultValue` (non controllata) o `value` con `onChange` (controllata). Metterlo tra i tag funziona male.
cerca: textarea figli children contenuto iniziale value defaultValue area di testo
livello: base
prova: esegui

React emette comunque il testo iniziale dentro il tag nel markup.

```jsx
export default function Appunti() {
  return <textarea name="appunti" rows={3} defaultValue="Chiamare Anna" />
}
```

```uscita
<textarea name="appunti" rows="3">Chiamare Anna</textarea>
```

## Scegliere l’opzione di una select con value {#select-value}
sintassi: <select defaultValue="b">   non   <option selected>
cosa: In JSX non si usa `selected` su `option`: l’opzione scelta si indica con `value` o `defaultValue` sulla `select`.
cerca: select option selected preselezionata menu a tendina valore iniziale defaultValue
livello: base
prova: esegui
vedi: react.form-select

Per una selezione multipla passa un array: `defaultValue={['a', 'b']}` con `multiple`.

```jsx
export default function Gruppo() {
  return (
    <select name="gruppo" defaultValue="amici">
      <option value="famiglia">Famiglia</option>
      <option value="amici">Amici</option>
      <option value="lavoro">Lavoro</option>
    </select>
  )
}
```

```uscita
<select name="gruppo"><option value="famiglia">Famiglia</option><option value="amici" selected="">Amici</option><option value="lavoro">Lavoro</option></select>
```

## Una casella spuntata all’inizio {#checkbox-default}
sintassi: <input type="checkbox" defaultChecked />
cosa: `defaultChecked` spunta la casella all’inizio e lascia libero l’utente; `checked` la blocca allo stato e richiede `onChange`.
cerca: checkbox checked defaultChecked spuntata radio selezionata input controllato
livello: base
prova: esegui
vedi: react.form-checkbox

Come per il testo: `defaultChecked` non controllata, `checked` controllata.

```jsx
export default function Consenso() {
  return (
    <label>
      <input type="checkbox" name="newsletter" defaultChecked /> Newsletter
    </label>
  )
}
```

## Unire le celle con colSpan e rowSpan {#colspan}
sintassi: <td colSpan={2}>   <td rowSpan={2}>
cosa: Gli attributi `colspan` e `rowspan` delle tabelle diventano `colSpan` e `rowSpan` e vogliono un numero tra graffe.
cerca: colspan rowspan tabella celle unite td th table span
livello: medio
prova: esegui

Anche `cellPadding` e `cellSpacing` sono in camelCase, ma conviene usare il CSS.

```jsx
export default function Riepilogo() {
  return (
    <table>
      <tbody>
        <tr><th colSpan={2}>Famiglia</th></tr>
        <tr><td>Anna Bianchi</td><td>333 000 0101</td></tr>
      </tbody>
    </table>
  )
}
```

## Altri attributi che cambiano nome {#attributi-rinominati}
sintassi: srcSet  crossOrigin  autoPlay  playsInline  encType  charSet
cosa: Molti attributi HTML di più parole si scrivono in camelCase: `srcset` → `srcSet`, `crossorigin` → `crossOrigin`, `autoplay` → `autoPlay`, `enctype` → `encType`.
cerca: srcset crossorigin autoplay playsinline enctype charset maxlength nomi attributi tabella
livello: medio
prova: esegui
vedi: jsx.attributi-camelcase

Con `maxlength` o `autoplay` minuscoli React stampa un avviso.

```jsx
export default function Media() {
  return (
    <>
      <img src="a.jpg" srcSet="a.jpg 1x, a2.jpg 2x" alt="Anna" crossOrigin="anonymous" />
      <video src="v.mp4" autoPlay muted playsInline />
      <form encType="multipart/form-data" />
    </>
  )
}
```

## Aprire un menu con popover e popoverTarget {#popover}
sintassi: <button popoverTarget="id">   <div id="id" popover>
cosa: L’API popover di HTML funziona in JSX con `popover` e `popoverTarget` (camelCase, React 19): il browser apre e chiude il riquadro senza stato.
cerca: popover popovertarget menu riquadro tooltip apri chiudi html nativo
livello: medio
prova: esegui
da: React 19

Il riquadro resta nascosto finché il pulsante non lo apre.

```jsx
export default function Aiuto() {
  return (
    <>
      <button popoverTarget="aiuto">Aiuto</button>
      <div id="aiuto" popover="auto">Premi Esc per chiudere</div>
    </>
  )
}
```

## Rendere un blocco non interattivo con inert {#inert}
sintassi: <div inert>
cosa: `inert` è un attributo booleano: il blocco non riceve clic né focus e viene ignorato dai lettori di schermo. In React 19 si scrive come `disabled`.
cerca: inert non cliccabile bloccare sfondo modale focus trap booleano disattivare
livello: avanzato
prova: esegui
da: React 19

Con React 18 `inert` non era riconosciuto come booleano e andava scritto come testo vuoto.

```jsx
export default function Pagina() {
  const modaleAperta = true
  return (
    <>
      <main inert={modaleAperta}>Contenuto di sfondo</main>
      <dialog open>Conferma</dialog>
    </>
  )
}
```

```uscita
<main inert="">Contenuto di sfondo</main><dialog open="">Conferma</dialog>
```

## Scegliere la tastiera del telefono {#input-mode}
sintassi: <input inputMode="numeric" enterKeyHint="send">
cosa: `inputMode` sceglie la tastiera su telefono (numerica, email, ricerca) e `enterKeyHint` cambia l’etichetta del tasto invio; entrambi in camelCase.
cerca: inputmode tastiera mobile numerica enterkeyhint tel email telefono tasto invio
livello: base
prova: esegui

`type="number"` aggiunge frecce e regole di formato: per i codici conviene `inputMode`.

```jsx
export default function Telefono() {
  return <input name="telefono" inputMode="tel" enterKeyHint="next" autoComplete="tel" />
}
```

## Dare priorità a un’immagine con fetchPriority {#fetch-priority}
sintassi: <img fetchPriority="high" loading="lazy" decoding="async">
cosa: `fetchPriority` (camelCase) dice al browser quale immagine scaricare per prima: `high` per quella in cima alla pagina, `low` per le altre.
cerca: fetchpriority loading lazy decoding async immagine lcp prestazioni caricamento
livello: avanzato
prova: esegui

Nel disegno sul server (SSR) `high` fa aggiungere a React 19 anche un `<link rel="preload">` per l’immagine.

```jsx
export default function Copertina() {
  return <img src="/anna.jpg" alt="Anna Bianchi" width={400} height={300} fetchPriority="high" />
}
```

## onChange scatta a ogni tasto {#onchange-ogni-tasto}
sintassi: onChange={(e) => e.target.value}
cosa: In HTML `change` scatta quando il campo perde il focus; in React `onChange` scatta a ogni modifica, come l’evento `input`. Per l’uscita dal campo usa `onBlur`.
cerca: onchange input evento digitazione blur differenza html ogni carattere tasto
livello: medio
prova: esegui
vedi: react.evento-change

Per reagire solo a fine digitazione unisci `onBlur` oppure un ritardo.

```jsx
export default function Nome() {
  return (
    <input
      onChange={(e) => console.log('digitato:', e.target.value)}
      onBlur={(e) => console.log('finito:', e.target.value)}
    />
  )
}
```

## Racchiudere un campo nella sua etichetta {#label-avvolge}
sintassi: <label>Nome <input /></label>
cosa: Se il campo sta dentro la `label` non servono `htmlFor` e `id`: il collegamento è implicito e funziona anche con più copie del componente.
cerca: label input annidato htmlFor id senza collegare etichetta accessibilità wrapper
livello: base
prova: esegui
vedi: jsx.html-for

È la forma più semplice quando l’etichetta e il campo stanno vicini.

```jsx
export default function Campo({ etichetta }) {
  return (
    <label>
      {etichetta}
      <input name="campo" />
    </label>
  )
}
```

## Usare attributi data- personalizzati {#attributo-sconosciuto}
sintassi: <div data-ruolo="admin">
cosa: Per attributi tuoi usa `data-` seguito da un nome in minuscolo: React li scrive così come sono. Un nome in camelCase non riconosciuto genera un avviso.
cerca: attributo personalizzato custom data dataset sconosciuto unknown prop warning dom
livello: medio
prova: esegui
vedi: jsx.aria-data

Si leggono da JavaScript con `elemento.dataset.ruolo`.

```jsx
export default function Utente() {
  return <li data-ruolo="admin" data-id={7}>Anna Bianchi</li>
}
```

```uscita
<li data-ruolo="admin" data-id="7">Anna Bianchi</li>
```

## Più nomi di evento che cambiano {#eventi-nomi}
sintassi: onDoubleClick  onMouseEnter  onKeyDown  onFocus
cosa: Gli eventi sono `on` più il nome con l’iniziale maiuscola: `dblclick` diventa `onDoubleClick`, `mouseenter` diventa `onMouseEnter`, `keydown` diventa `onKeyDown`.
cerca: dblclick mouseenter keydown keyup mouseleave eventi nomi tabella conversione
livello: base
prova: esegui

`onFocus` e `onBlur` in React si propagano, a differenza di `focus` e `blur` del DOM.

```jsx
export default function Riga() {
  return (
    <li
      onDoubleClick={() => console.log('modifica')}
      onMouseEnter={() => console.log('sopra')}
      onKeyDown={(e) => console.log(e.key)}
      tabIndex={0}
    >
      Anna Bianchi
    </li>
  )
}
```

## Aggiungere uno stile con il tag style {#tag-style}
sintassi: <style>{`regole`}</style>
cosa: Dentro `<style>` il CSS va in una stringa tra graffe e backtick: scritto come testo semplice le graffe del CSS verrebbero lette come JSX.
cerca: style tag css testo graffe template literal foglio stile inline stringa incorporato
livello: avanzato
prova: esegui

Per progetti veri usa un file CSS importato o un CSS Module.

```jsx
export default function Evidenzia() {
  return (
    <>
      <style>{`.nota { color: crimson; font-weight: bold; }`}</style>
      <p className="nota">Scadenza domani</p>
    </>
  )
}
```

## Passare un attributo senza valore a un componente {#attributo-senza-valore}
sintassi: <Scheda compatta />
cosa: Un attributo scritto senza valore vale `true`: `<Scheda compatta />` equivale a `compatta={true}`. Vale per i tuoi componenti, non solo per il DOM.
cerca: prop senza valore true booleana attributo nome da solo componente default
livello: base
prova: esegui
vedi: react.props-booleana

Per `false` scrivi `compatta={false}` oppure togli l’attributo.

```jsx
function Scheda({ nome, compatta = false }) {
  return <p className={compatta ? 'piccola' : ''}>{nome}</p>
}

export default function Elenco() {
  return (
    <>
      <Scheda nome="Anna Bianchi" compatta />
      <Scheda nome="Marco Conti" />
    </>
  )
}
```

```uscita
<p class="piccola">Anna Bianchi</p><p class="">Marco Conti</p>
```
