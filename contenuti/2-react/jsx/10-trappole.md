---
argomento: trappole
titolo: Errori comuni
intro: Gli errori e gli avvisi più frequenti nel JSX, con il messaggio che compare e la forma giusta.
---

## «Objects are not valid as a React child» {#oggetto-figlio}
sintassi: {oggetto.campo}   non   {oggetto}
cosa: Tra le graffe puoi mettere testi, numeri ed elementi, ma non un oggetto: scrivi il campo che vuoi mostrare, oppure `JSON.stringify` per un controllo veloce.
cerca: objects are not valid react child errore oggetto render crash stringify contatto
livello: base
prova: esegui
vedi: jsx.valori-non-disegnati

Lo stesso errore arriva con un array di oggetti: in quel caso serve un `map`.

```jsx
export default function Scheda() {
  const contatto = { nome: 'Anna Bianchi', citta: 'Roma' }
  // Sbagliato: <p>{contatto}</p>
  return <p>{contatto.nome}, {contatto.citta}</p>
}
```

## Mostrare una data {#data-figlio}
sintassi: {data.toLocaleDateString('it-IT')}
cosa: Anche `Date` è un oggetto e non si può scrivere direttamente: convertila in testo con `toLocaleDateString`, `toLocaleString` o `Intl.DateTimeFormat`.
cerca: date oggetto figlio errore data formattare toLocaleDateString intl italiano invalid
concetto: data.formatta
livello: base
prova: esegui

Il formato dipende dalla lingua scelta, non dal computer, se la indichi come qui.

```jsx
export default function Scadenza() {
  const data = new Date(2026, 11, 31)
  // Sbagliato: <p>{data}</p>
  return <p>Scade il {data.toLocaleDateString('it-IT')}</p>
}
```

```uscita
<p>Scade il 31/12/2026</p>
```

## «Functions are not valid as a React child» {#funzione-figlio}
sintassi: <Componente />   {funzione()}
cosa: Una funzione tra le graffe non si disegna: se è un componente scrivila come tag, se è una funzione normale chiamala con le parentesi.
cerca: functions not valid child componente senza tag chiamare funzione errore parentesi
livello: base
prova: esegui

L’errore compare spesso quando scrivi `{Titolo}` al posto di `<Titolo />`.

```jsx
const Titolo = () => <h1>Rubrica</h1>
function ora() { return '10:30' }

export default function Pagina() {
  // Sbagliato: {Titolo} e {ora}
  return <div><Titolo /><p>{ora()}</p></div>
}
```

## Mettere la key sull’elemento più esterno {#key-posto-sbagliato}
sintassi: elenco.map((x) => <li key={x.id}>…</li>)
cosa: La `key` va sull’elemento più esterno restituito dal `map`: se la metti su un figlio, React continua a lamentare «Each child in a list should have a unique key».
cerca: unique key warning each child list sul figlio elemento esterno map avviso
livello: medio
prova: esegui
vedi: react.lista-key

Quando l’elemento più esterno è un frammento, scrivi `<Fragment key={…}>`.

```jsx
const contatti = [{ id: 1, nome: 'Anna' }, { id: 2, nome: 'Marco' }]

export default function Elenco() {
  // Sbagliato: <li><b key={c.id}>…</b></li>
  return (
    <ul>
      {contatti.map((c) => <li key={c.id}><b>{c.nome}</b></li>)}
    </ul>
  )
}
```

## Errore «Cannot read properties of undefined» {#map-undefined}
sintassi: (elenco ?? []).map(…)
cosa: Succede quando i dati non sono ancora arrivati e l’elenco è `undefined` o `null`. Dai un valore di riserva con `?? []` o un valore predefinito nei parametri.
cerca: reading map errore dati non caricati fetch array vuoto riserva null
livello: base
prova: esegui

Un valore predefinito nei parametri (`voci = []`) copre `undefined` ma non `null`.

```jsx
export default function Elenco({ voci }) {
  const lista = voci ?? []
  return <ul>{lista.map((v) => <li key={v}>{v}</li>)}</ul>
}
```

## Annidare i tag in modo valido {#nesting-dom}
sintassi: <div><p>…</p></div>   non   <p><div>…</div></p>
cosa: Alcuni tag non possono stare dentro altri: un `div` in un `p`, un `a` in un `a`, un `tr` fuori da `tbody`. React avvisa con «validateDOMNesting» o con un errore di idratazione.
cerca: validateDOMNesting hydration error div dentro p nesting html non valido tag annidati
livello: medio
prova: esegui

Se il contenuto è solo in linea, `span` è ammesso dentro `p`.

```jsx
export default function Scheda() {
  // Sbagliato: <p>Anna Bianchi<div>Roma</div></p>
  return (
    <div>
      <p>Anna Bianchi</p>
      <div>Roma</div>
    </div>
  )
}
```

## Apostrofi e virgolette nel testo {#apostrofo-lint}
sintassi: &apos;   &quot;   ’
cosa: Il linter (`react/no-unescaped-entities`) segnala `'`, `"`, `>` e `}` scritti nel testo JSX. Scrivi l’entità, il carattere tipografico ’ oppure una stringa tra graffe.
cerca: no-unescaped-entities eslint apostrofo virgolette entità apos quot lint errore testo
livello: base
prova: esegui

In italiano l’apostrofo è frequente: il carattere ’ è la scelta più semplice.

```jsx
export default function Indirizzo() {
  return (
    <>
      <p>L&apos;indirizzo di Anna</p>
      <p>L’indirizzo di Anna</p>
      <p>{"L'indirizzo di Anna"}</p>
    </>
  )
}
```

## Un campo con value senza onChange {#value-senza-onchange}
sintassi: defaultValue="…"   oppure   value="…" readOnly
cosa: Con `value` e senza `onChange`, il campo resta bloccato e React avvisa in console. Usa `defaultValue` per un valore modificabile, oppure `readOnly` se deve restare fisso.
cerca: value prop without onChange handler read-only campo bloccato avviso input controllato
livello: base
prova: esegui
vedi: react.form-default-value

`readOnly` lascia il campo selezionabile e lo invia con il modulo, `disabled` no.

```jsx
export default function Campi() {
  // Sbagliato: <input value="Anna" />
  return (
    <>
      <input defaultValue="Anna" />
      <input value="Marco" readOnly />
    </>
  )
}
```

## Niente abbreviazione per le props {#attributo-abbreviato-no}
sintassi: nome={nome}   o   {...{ nome }}
cosa: In JSX non esiste la forma corta degli oggetti (`{ nome }`) per gli attributi: devi scrivere `nome={nome}`. Con lo spread di un oggetto puoi accorciare.
cerca: shorthand abbreviazione props stesso nome variabile attributo sintassi non valida spread
livello: base
prova: esegui

Lo spread `{...{ nome, citta }}` è valido ma meno leggibile.

```jsx
function Scheda({ nome, citta }) {
  return <p>{nome}, {citta}</p>
}

export default function App() {
  const nome = 'Anna'
  const citta = 'Roma'
  // Sbagliato: <Scheda {nome} {citta} />
  return <Scheda nome={nome} citta={citta} />
}
```

## Il pulsante dentro un modulo invia il modulo {#button-type}
sintassi: <button type="button">
cosa: In un `form` un `<button>` senza `type` vale `submit`: anche «Annulla» invia il modulo. Per i pulsanti che non devono inviare scrivi `type="button"`.
cerca: button type submit form invia da solo annulla pagina ricarica pulsante modulo
livello: base
prova: esegui

È una regola di HTML, ma in React si nota di più perché il gestore `onSubmit` parte inatteso.

```jsx
export default function Modulo() {
  function invia(e) {
    e.preventDefault()
    console.log('Inviato')
  }
  return (
    <form onSubmit={invia}>
      <input aria-label="Nome" defaultValue="Anna" />
      <button type="button" onClick={() => console.log('Annullato')}>Annulla</button>
      <button type="submit">Invia</button>
    </form>
  )
}
```
