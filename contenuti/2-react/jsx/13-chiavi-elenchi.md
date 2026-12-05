---
argomento: chiavi-elenchi
titolo: Chiavi e casi particolari degli elenchi
intro: Le regole della key, gli avvisi che compaiono e i modi di disegnare insiemi, mappe e dati annidati.
---

## Avviso «Each child … should have a unique key» {#key-mancante}
sintassi: nomi.map((n) => <li key={n}>…</li>)
cosa: Ogni elemento restituito da un `map` ha bisogno di una `key` diversa dai fratelli: senza, React stampa l’avviso in console e non sa riconoscere gli elementi tra un disegno e l’altro.
cerca: unique key prop warning each child list missing chiave mancante avviso
livello: base
prova: esegui
atteso: errore
vedi: react.lista-key

Aggiungi `key={…}` all’elemento più esterno del `map`.

```jsx
export default function Elenco() {
  const nomi = ['Anna', 'Marco']
  return <ul>{nomi.map((n) => <li>{n}</li>)}</ul>
}
```

## La key deve essere unica solo tra fratelli {#key-fratelli}
sintassi: <li key={…}> dentro due elenchi diversi
cosa: La `key` si confronta solo con gli elementi dello stesso elenco: due elenchi separati possono usare gli stessi valori senza problemi.
cerca: key unica globale fratelli due elenchi stessi id scope chiave ambito
livello: medio
prova: esegui
vedi: jsx.map-annidato

Non serve prefissare gli id se i due `map` stanno in elementi diversi.

```jsx
const amici = [{ id: 1, nome: 'Anna' }, { id: 2, nome: 'Marco' }]
const lavoro = [{ id: 1, nome: 'Giulia' }, { id: 2, nome: 'Luca' }]

export default function Gruppi() {
  return (
    <>
      <ul>{amici.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
      <ul>{lavoro.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
    </>
  )
}
```

## Coppie dt e dd con Fragment e key {#fragment-key}
sintassi: <Fragment key={…}><dt>…</dt><dd>…</dd></Fragment>
cosa: Quando ogni elemento dell’elenco produce più tag senza un contenitore (come `dt` e `dd`), usa `<Fragment key>`: la forma corta `<>` non accetta la key.
cerca: fragment key dt dd dl lista descrizione frammento con chiave importare Fragment
livello: medio
prova: esegui
vedi: react.frammento-key

`Fragment` si importa da `react`.

```jsx
import { Fragment } from 'react'

const rubrica = [
  { id: 1, nome: 'Anna', telefono: '333 000 0101' },
  { id: 2, nome: 'Marco', telefono: '333 000 0102' },
]
export default function Rubrica() {
  return (
    <dl>
      {rubrica.map((c) => (
        <Fragment key={c.id}><dt>{c.nome}</dt><dd>{c.telefono}</dd></Fragment>
      ))}
    </dl>
  )
}
```

## Disegnare gli elementi di un Set {#elenco-set}
sintassi: [...insieme].map(…)   Array.from(insieme, …)
cosa: Un `Set` non ha `map`: trasformalo in array con lo spread o con `Array.from` e poi disegna. Gli elementi di un Set sono già unici, quindi vanno bene come key.
cerca: set insieme map iterare spread array from valori unici elenco disegnare
livello: medio
prova: esegui
vedi: react.stato-set-map

Con `Array.from(insieme, funzione)` trasformi e converti in un solo passo.

```jsx
export default function Etichette() {
  const gruppi = new Set(['Famiglia', 'Amici', 'Famiglia'])
  return (
    <ul>
      {[...gruppi].map((g) => <li key={g}>{g}</li>)}
    </ul>
  )
}
```

```uscita
<ul><li>Famiglia</li><li>Amici</li></ul>
```

## Disegnare le voci di una Map {#elenco-map}
sintassi: [...mappa].map(([chiave, valore]) => …)
cosa: Una `Map` si scorre con lo spread, che produce coppie `[chiave, valore]`: le destrutturi nei parametri e usi la chiave come `key`.
cerca: map mappa dizionario coppie chiave valore entries iterare disegnare destrutturare
livello: medio
prova: esegui
vedi: jsx.oggetto-entries

Per un oggetto normale usa `Object.entries`.

```jsx
export default function Conteggi() {
  const contatti = new Map([['Famiglia', 3], ['Amici', 4], ['Lavoro', 1]])
  return (
    <ul>
      {[...contatti].map(([gruppo, numero]) => (
        <li key={gruppo}>{gruppo}: {numero}</li>
      ))}
    </ul>
  )
}
```

## Più elementi per ogni dato con flatMap {#flatmap-righe}
sintassi: elenco.flatMap((x) => [<a key=… />, <b key=… />])
cosa: `flatMap` restituisce un array unico anche quando ogni dato produce più elementi: utile per righe doppie di una tabella o per titoli e voci in fila.
cerca: flatmap appiattire più elementi per dato array di array righe titolo
livello: avanzato
prova: esegui

Ogni elemento dell’array finale ha bisogno della sua `key`.

```jsx
const gruppi = [
  { nome: 'Famiglia', persone: ['Anna', 'Giulia'] },
  { nome: 'Lavoro', persone: ['Marco'] },
]

export default function Rubrica() {
  return (
    <ul>
      {gruppi.flatMap((g) => [
        <li key={g.nome}><strong>{g.nome}</strong></li>,
        ...g.persone.map((p) => <li key={g.nome + p}>{p}</li>),
      ])}
    </ul>
  )
}
```

## Togliere i valori vuoti con filter(Boolean) {#filtra-vuoti}
sintassi: elenco.filter(Boolean).map(…)
cosa: `filter(Boolean)` elimina `null`, `undefined`, `0` e testi vuoti da un array prima di disegnarlo. Attenzione: scarta anche lo `0`, se è un valore valido.
cerca: filter boolean null undefined vuoti rimuovere valori falsi array pulire lista
livello: medio
prova: esegui

Se lo `0` conta, filtra con `x != null`.

```jsx
export default function Telefoni() {
  const numeri = ['333 000 0101', null, '', '333 000 0103']
  return (
    <ul>
      {numeri.filter(Boolean).map((n) => <li key={n}>{n}</li>)}
    </ul>
  )
}
```

```uscita
<ul><li>333 000 0101</li><li>333 000 0103</li></ul>
```

## Disegnare in ordine inverso senza modificare {#ordina-senza-mutare}
sintassi: elenco.toReversed()   elenco.toSorted(confronto)
cosa: `toReversed` restituisce l’elenco al contrario come copia: l’originale resta com’è. `reverse` invece lo modifica sul posto e rovina props e stato.
cerca: reverse sort toReversed toSorted copia mutazione ordine inverso non modificare array
concetto: lista.inverti
livello: medio
prova: esegui
vedi: jsx.ordina-copia

Sono disponibili da Node 20 e dai browser recenti.

```jsx
const ultimi = ['Anna', 'Marco', 'Giulia']

export default function Recenti() {
  return (
    <ol>
      {ultimi.toReversed().map((n) => <li key={n}>{n}</li>)}
    </ol>
  )
}
```

```uscita
<ol><li>Giulia</li><li>Marco</li><li>Anna</li></ol>
```

## Un map con le graffe e senza return {#map-senza-return}
sintassi: map((x) => <li>{x}</li>)   non   map((x) => { <li>{x}</li> })
cosa: Una funzione freccia con le graffe ha un corpo e ha bisogno di `return`: senza, restituisce `undefined` e l’elenco resta vuoto. Il controllo dei tipi lo segnala, React no.
cerca: map vuoto niente elenco arrow function graffe return mancante undefined non appare
livello: base
prova: esegui
atteso: errore

Messaggio dei tipi: `Type 'void[]' is not assignable to type 'ReactNode'`. Usa le parentesi tonde per il ritorno implicito, oppure aggiungi `return`.

```jsx
const nomi = ['Anna', 'Marco']

export default function Elenco() {
  // Giusto: nomi.map((n) => <li key={n}>{n}</li>)
  return <ul>{nomi.map((n) => { <li key={n}>{n}</li> })}</ul>
}
```

## Quando l’indice come key va bene {#indice-key-ok}
sintassi: key={indice}
cosa: L’indice è accettabile solo per elenchi che non cambiano mai: non vengono riordinati, filtrati né modificati, e i dati non hanno id.
cerca: indice index key accettabile lista statica fissa quando usare array posizione
livello: medio
prova: esegui
vedi: react.key-stabili

Appena l’elenco può cambiare (ordine, aggiunte, rimozioni) servono id stabili.

```jsx
const giorni = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven']

export default function Intestazione() {
  return (
    <tr>
      {giorni.map((g, i) => <th key={i}>{g}</th>)}
    </tr>
  )
}
```

## Una tabella da un array di array {#righe-matrice}
sintassi: righe.map((riga, i) => <tr>{riga.map(…)}</tr>)
cosa: Per dati a griglia annida due `map`: il primo per le righe, il secondo per le celle. La key di una cella può essere la sua posizione nella riga.
cerca: tabella matrice array di array griglia righe colonne map annidati celle csv
livello: medio
prova: esegui
vedi: jsx.righe-tabella

Se i dati sono oggetti usa il campo come intestazione e mantieni le colonne in un elenco.

```jsx
const dati = [['Anna', 'Roma'], ['Marco', 'Milano']]

export default function Griglia() {
  return (
    <table>
      <tbody>
        {dati.map((riga, r) => (
          <tr key={r}>
            {riga.map((cella, c) => <td key={c}>{cella}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
```

## Alternare lo stile delle righe {#righe-pari-dispari}
sintassi: className={indice % 2 === 0 ? 'pari' : 'dispari'}
cosa: L’indice del `map` dà la posizione: con il resto della divisione per 2 scegli una classe diversa per le righe pari e dispari.
cerca: righe alternate zebra pari dispari modulo indice classe tabella striscia
livello: base
prova: esegui

Per le sole righe di tabella puoi usare il CSS: `tr:nth-child(even)`.

```jsx
const nomi = ['Anna', 'Marco', 'Giulia', 'Luca']

export default function Zebra() {
  return (
    <ul>
      {nomi.map((n, i) => (
        <li key={n} className={i % 2 === 0 ? 'pari' : 'dispari'}>{n}</li>
      ))}
    </ul>
  )
}
```

## Trattare in modo diverso il primo e l’ultimo {#primo-ultimo}
sintassi: indice === 0   indice === elenco.length - 1
cosa: Nel `map` confronta l’indice con `0` e con `length - 1` per aggiungere un separatore, una classe o un testo solo al primo o all’ultimo elemento.
cerca: primo ultimo elemento indice length separatore virgola e prima dell ultimo map
livello: medio
prova: esegui
vedi: jsx.separatore

L’ultimo elemento è quello con indice `lunghezza − 1`.

```jsx
const gruppi = ['Famiglia', 'Amici', 'Lavoro']

export default function Percorso() {
  return (
    <p>
      {gruppi.map((g, i) => (
        <span key={g}>
          {i > 0 && ' › '}
          {i === gruppi.length - 1 ? <strong>{g}</strong> : g}
        </span>
      ))}
    </p>
  )
}
```

## Un componente che restituisce null dentro un map {#map-null}
sintassi: map((x) => (condizione ? <Voce key={…} /> : null))
cosa: Dentro un `map` puoi restituire `null` per saltare un dato: React lo ignora. È utile quando il filtro dipende da una regola complessa.
cerca: map null saltare elemento condizione filtrare dentro map ignorare undefined
livello: base
prova: esegui
vedi: jsx.filtra-map

Se la regola è semplice, `filter` prima del `map` è più leggibile.

```jsx
const contatti = [
  { id: 1, nome: 'Anna Bianchi', attivo: true },
  { id: 2, nome: 'Marco Conti', attivo: false },
]

export default function Attivi() {
  return (
    <ul>
      {contatti.map((c) => (c.attivo ? <li key={c.id}>{c.nome}</li> : null))}
    </ul>
  )
}
```

```uscita
<ul><li>Anna Bianchi</li></ul>
```
