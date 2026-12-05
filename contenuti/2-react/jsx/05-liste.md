---
argomento: liste
titolo: Elenchi e key
intro: Disegnare array di dati: filtrare, ordinare, annidare, righe di tabella, separatori e regole per le key.
---

## Filtrare prima di disegnare {#filtra-map}
sintassi: elenco.filter((x) => …).map((x) => <li key={x.id} />)
cosa: `filter` scarta gli elementi che non servono e `map` disegna gli altri: i due metodi si concatenano dentro le graffe.
cerca: filter map concatenare filtro solo alcuni elementi condizione lista
concetto: lista.filtra
livello: base
prova: esegui
vedi: react.lista-map

Se il filtro è lungo, calcola la lista in una variabile sopra il `return`.

```jsx
const contatti = [
  { id: 1, nome: 'Anna Bianchi', gruppo: 'Famiglia' },
  { id: 2, nome: 'Marco Conti', gruppo: 'Lavoro' },
  { id: 3, nome: 'Giulia Amato', gruppo: 'Famiglia' },
]

export default function Famiglia() {
  const familiari = contatti.filter((c) => c.gruppo === 'Famiglia')
  return <ul>{familiari.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
}
```

## Mostrare un messaggio se l’elenco è vuoto {#elenco-vuoto}
sintassi: if (elenco.length === 0) return <p>…</p>
cosa: Un `map` su un array vuoto non disegna niente: controlla prima la lunghezza e mostra un messaggio chiaro.
cerca: vuoto empty state nessun risultato lunghezza zero messaggio array vuoto
livello: base
prova: esegui

Controlla la lunghezza e non scrivere `{elenco.length && …}`: con zero stamperebbe `0`.

```jsx
export default function Preferiti({ preferiti = [] }) {
  if (preferiti.length === 0) return <p>Nessun preferito</p>
  return <ul>{preferiti.map((nome) => <li key={nome}>{nome}</li>)}</ul>
}
```

```uscita
<p>Nessun preferito</p>
```

## Disegnare le righe di una tabella {#righe-tabella}
sintassi: <tbody>{righe.map((r) => <tr key={r.id}>…</tr>)}</tbody>
cosa: Il `map` va dentro `tbody`, e la `key` sta sul `tr`: l’intestazione (`thead`) resta fuori dal ciclo e si scrive una volta sola.
cerca: table tr td tbody thead righe colonne tabella dati griglia
livello: base
prova: esegui

Lasciare `tr` direttamente dentro `table` funziona nel browser ma React avvisa.

```jsx
const contatti = [
  { id: 1, nome: 'Anna Bianchi', telefono: '333 000 0101' },
  { id: 2, nome: 'Marco Conti', telefono: '333 000 0102' },
]

export default function Tabella() {
  return (
    <table>
      <thead><tr><th>Nome</th><th>Telefono</th></tr></thead>
      <tbody>
        {contatti.map((c) => <tr key={c.id}><td>{c.nome}</td><td>{c.telefono}</td></tr>)}
      </tbody>
    </table>
  )
}
```

## Annidare due elenchi {#map-annidato}
sintassi: gruppi.map((g) => … g.membri.map((m) => …))
cosa: Un `map` dentro un altro disegna gruppi con i loro elementi. Ogni livello ha la sua `key`, unica tra i fratelli di quel livello.
cerca: annidato nested map gruppi sezioni sottoelenco due livelli albero
livello: base
prova: esegui

Le key di due elenchi diversi possono ripetersi: contano solo dentro lo stesso elenco.

```jsx
const gruppi = [
  { nome: 'Famiglia', membri: ['Anna Bianchi', 'Giulia Amato'] },
  { nome: 'Lavoro', membri: ['Marco Conti'] },
]

export default function Rubrica() {
  return gruppi.map((g) => (
    <section key={g.nome}>
      <h3>{g.nome}</h3>
      <ul>{g.membri.map((m) => <li key={m}>{m}</li>)}</ul>
    </section>
  ))
}
```

## Ordinare una copia prima di disegnare {#ordina-copia}
sintassi: elenco.toSorted(confronto)   [...elenco].sort(confronto)
cosa: `sort` cambia l’array originale: durante il disegno non va usato su props o stato. `toSorted` (o una copia con lo spread) lascia intatti i dati.
cerca: sort toSorted ordinare alfabetico copia mutazione localeCompare lista ordinata
concetto: lista.ordina
livello: medio
prova: esegui
vedi: react.stato-array-ordina

`localeCompare` ordina correttamente le lettere accentate.

```jsx
const nomi = ['Marco', 'Anna', 'Giulia']

export default function Ordinati() {
  const ordinati = nomi.toSorted((a, b) => a.localeCompare(b))
  return <ol>{ordinati.map((n) => <li key={n}>{n}</li>)}</ol>
}
```

```uscita
<ol><li>Anna</li><li>Giulia</li><li>Marco</li></ol>
```

## Scorrere le voci di un oggetto {#oggetto-entries}
sintassi: Object.entries(oggetto).map(([chiave, valore]) => …)
cosa: `Object.entries` trasforma l’oggetto in un array di coppie `[chiave, valore]`, che il `map` può disegnare. La chiave dell’oggetto è una `key` già pronta.
cerca: object entries chiavi valori oggetto dizionario scorrere coppie keys values
concetto: mappa.scorri
livello: base
prova: esegui

L’ordine delle voci è quello di inserimento (le chiavi numeriche vengono prima).

```jsx
const scheda = { Nome: 'Anna Bianchi', Città: 'Roma', Telefono: '333 000 0101' }

export default function Dettagli() {
  return (
    <ul>
      {Object.entries(scheda).map(([voce, valore]) => (
        <li key={voce}>{voce}: {valore}</li>
      ))}
    </ul>
  )
}
```

## Ripetere un elemento un numero di volte {#ripeti-n}
sintassi: Array.from({ length: n }, (_, i) => <… key={i} />)
cosa: Per disegnare `n` elementi senza un array di dati crea un array di lunghezza `n` con `Array.from`. Qui l’indice come `key` va bene: la lista non cambia ordine.
cerca: ripetere n volte stelle voto ciclo for array from length range
concetto: ciclo.per
livello: medio
prova: esegui

`new Array(5).map(…)` non funziona: le posizioni vuote vengono saltate.

```jsx
export default function Stelle({ voto = 3 }) {
  return (
    <p>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i}>{i < voto ? '★' : '☆'}</span>
      ))}
    </p>
  )
}
```

```uscita
<p><span>★</span><span>★</span><span>★</span><span>☆</span><span>☆</span></p>
```

## Mettere un separatore tra gli elementi {#separatore}
sintassi: {i > 0 && ', '}
cosa: Dentro un `Fragment` con `key` scrivi il separatore solo quando l’indice è maggiore di zero: niente virgola dopo l’ultimo elemento.
cerca: separatore virgola join tra elementi fragment indice lista inline
livello: medio
prova: esegui

Con soli testi usa `nomi.join(', ')`; il frammento serve quando gli elementi sono JSX.

```jsx
import { Fragment } from 'react'

export default function Virgole() {
  const nomi = ['Anna', 'Marco', 'Giulia']
  return (
    <p>
      {nomi.map((n, i) => (
        <Fragment key={n}>
          {i > 0 && ', '}
          <strong>{n}</strong>
        </Fragment>
      ))}
    </p>
  )
}
```

```uscita
<p><strong>Anna</strong>, <strong>Marco</strong>, <strong>Giulia</strong></p>
```

## Costruire una key da più campi {#key-composta}
sintassi: key={`${r.gruppo}-${r.id}`}
cosa: Se l’id da solo non è unico (due gruppi con lo stesso numero), combina più campi in un testo: la `key` deve essere diversa per ogni fratello.
cerca: key duplicate composta unica due campi template encountered two children same key
livello: medio
prova: esegui
vedi: react.lista-key

Mai `key={Math.random()}`: cambierebbe a ogni disegno e React rimonterebbe tutto.

```jsx
const righe = [
  { gruppo: 'Famiglia', id: 1, nome: 'Anna' },
  { gruppo: 'Lavoro', id: 1, nome: 'Marco' },
]

export default function Elenco() {
  return (
    <ul>
      {righe.map((r) => <li key={`${r.gruppo}-${r.id}`}>{r.nome}</li>)}
    </ul>
  )
}
```

## Creare l’id quando nasce il dato {#id-alla-creazione}
sintassi: { id: crypto.randomUUID(), … }
cosa: L’identificatore si genera una volta, quando aggiungi l’elemento ai dati, e poi resta lo stesso: generarlo dentro il `map` darebbe una `key` nuova a ogni disegno.
cerca: randomUUID id nuovo elemento aggiungere key stabile uuid generare identificatore
livello: medio
prova: esegui

Anche un contatore progressivo va bene, se tutti gli elementi nascono nello stesso punto.

```jsx
import { useState } from 'react'

export default function Nomi() {
  const [nomi, setNomi] = useState([{ id: 'a1', testo: 'Anna' }])
  const aggiungi = () => setNomi([...nomi, { id: crypto.randomUUID(), testo: 'Nuovo' }])
  return (
    <>
      <button onClick={aggiungi}>Aggiungi</button>
      <ul>{nomi.map((n) => <li key={n.id}>{n.testo}</li>)}</ul>
    </>
  )
}
```

## Usare l’indice nel map {#map-indice}
sintassi: elenco.map((elemento, indice) => …)
cosa: Il secondo parametro del `map` è la posizione, da zero: serve per numerare, per trattare la prima riga in modo diverso o per le righe alterne.
cerca: indice index posizione numerare prima riga alterne pari dispari map secondo parametro
concetto: ciclo.per-indice
livello: base
prova: esegui

Usalo per mostrare la posizione, non come `key` se l’elenco può cambiare ordine.

```jsx
const nomi = ['Anna', 'Marco', 'Giulia']

export default function Classifica() {
  return (
    <ul>
      {nomi.map((n, i) => (
        <li key={n} className={i === 0 ? 'primo' : undefined}>{i + 1}. {n}</li>
      ))}
    </ul>
  )
}
```

## Mostrare solo i primi elementi {#primi-n}
sintassi: elenco.slice(0, n).map(…)
cosa: `slice` prende una parte dell’array senza modificarlo: ottimo per «primi tre» o per le pagine di un elenco.
cerca: slice limitare primi n pagina taglio anteprima top elenco
concetto: lista.fetta
livello: base
prova: esegui

Per le pagine calcola l’inizio come `(pagina - 1) * dimensione`.

```jsx
const contatti = ['Anna', 'Marco', 'Giulia', 'Luca', 'Sara']

export default function Anteprima() {
  return (
    <ul>
      {contatti.slice(0, 3).map((nome) => <li key={nome}>{nome}</li>)}
      <li>… e altri {contatti.length - 3}</li>
    </ul>
  )
}
```

## Disegnare un componente per ogni elemento {#map-componenti}
sintassi: elenco.map((x) => <Riga key={x.id} {...x} />)
cosa: Il `map` può restituire componenti: la `key` va sul componente, non sull’elemento che sta dentro di lui. Lo spread passa i campi dell’oggetto come props.
cerca: map componente riga props spread key sul componente lista di componenti
concetto: web.lista
livello: base
prova: esegui

La `key` non arriva al componente: se serve l’id dentro, passalo anche come prop.

```jsx
function Riga({ nome, telefono }) {
  return <li>{nome}: {telefono}</li>
}

const contatti = [
  { id: 1, nome: 'Anna Bianchi', telefono: '333 000 0101' },
  { id: 2, nome: 'Marco Conti', telefono: '333 000 0102' },
]

export default function Elenco() {
  return <ul>{contatti.map((c) => <Riga key={c.id} {...c} />)}</ul>
}
```

## Un array di elementi già pronti {#array-jsx}
sintassi: const voci = [<li key="a" />, <li key="b" />]
cosa: Un array di elementi JSX è un figlio valido: React li disegna in ordine. Ogni elemento dell’array vuole una `key`, come nel `map`.
cerca: array elementi jsx variabile lista statica key voci menu costante
livello: medio
prova: esegui

Utile per voci fisse; con dati che cambiano è più chiaro il `map`.

```jsx
const voci = [
  <li key="contatti">Contatti</li>,
  <li key="gruppi">Gruppi</li>,
]

export default function Menu() {
  return <ul>{voci}</ul>
}
```

## Raggruppare i dati e disegnarli {#raggruppa-map}
sintassi: Object.groupBy(elenco, (x) => x.campo)
cosa: `Object.groupBy` divide un array in un oggetto con una chiave per gruppo; `Object.entries` e `map` disegnano i gruppi.
cerca: groupBy raggruppare gruppi categoria sezioni oggetto entries ES2024
concetto: lista.raggruppa
livello: avanzato
da: ES2024
prova: esegui

L’ordine dei gruppi è quello della prima comparsa nei dati.

```jsx
const contatti = [
  { id: 1, nome: 'Anna Bianchi', gruppo: 'Famiglia' },
  { id: 2, nome: 'Marco Conti', gruppo: 'Lavoro' },
  { id: 3, nome: 'Giulia Amato', gruppo: 'Famiglia' },
]

export default function PerGruppo() {
  const gruppi = Object.groupBy(contatti, (c) => c.gruppo)
  return Object.entries(gruppi).map(([gruppo, membri]) => (
    <section key={gruppo}>
      <h3>{gruppo}</h3>
      <p>{membri.map((m) => m.nome).join(', ')}</p>
    </section>
  ))
}
```

## Generare le opzioni di un menu da un array {#opzioni-map}
sintassi: <select>{elenco.map((x) => <option key={x} value={x}>{x}</option>)}</select>
cosa: Le `option` di una `select` si ricavano da un array con `map`: la `key` sta sull’`option` e il valore preselezionato si indica con `defaultValue` sulla `select`.
cerca: select option menu a tendina map array opzioni generare dropdown datalist elenco
livello: base
prova: esegui
vedi: react.form-select

Aggiungere una voce all’array aggiunge anche l’opzione.

```jsx
const gruppi = ['Famiglia', 'Amici', 'Lavoro']

export default function ScegliGruppo() {
  return (
    <select name="gruppo" defaultValue="Amici" aria-label="Gruppo">
      {gruppi.map((g) => (
        <option key={g} value={g}>{g}</option>
      ))}
    </select>
  )
}
```
