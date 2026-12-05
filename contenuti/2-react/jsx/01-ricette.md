---
argomento: ricette
titolo: Ricette pronte
intro: Pezzi di interfaccia completi in cui la sintassi JSX fa il lavoro: schede, tabelle, menu, icone e pulsanti.
---

## Scheda contatto con valori, condizioni ed elenco {#ricetta-scheda-contatto}
tipo: ricetta
cosa: Una scheda che mostra i dati di un contatto: valori con le graffe, classe condizionale, riserva per l’email mancante ed elenco dei gruppi.
cerca: scheda card profilo contatto rubrica mostrare dati oggetto destrutturare
livello: base
prova: esegui
vedi: jsx.espressione-graffe, jsx.fallback-or, jsx.filtra-map

### 1. Tenere i dati in una costante
cosa: I dati sono un oggetto; il componente li destruttura prima del `return`, così il JSX resta leggibile.

```jsx
const { nome, citta, telefono, email, gruppi, preferito } = contatto
```

### 2. Scrivere i valori con le graffe
cosa: Ogni dato entra nel markup con `{…}`; un’espressione può anche combinare più dati.

```jsx
<h2>{nome} {preferito && '★'}</h2>
```

### 3. Cambiare la classe in base a un dato
cosa: Un ternario sceglie tra due testi di classe.

```jsx
<article className={preferito ? 'scheda preferita' : 'scheda'}>
```

### 4. Dare una riserva a un dato che manca
cosa: `??` scrive un testo alternativo solo quando il valore è `null` o `undefined`.

```jsx
<p>{email ?? 'Email non indicata'}</p>
```

### 5. Disegnare l’elenco dei gruppi
cosa: La lista compare solo se ci sono gruppi; ogni gruppo ha una `key`.

```jsx
{gruppi.length > 0 && <ul>{gruppi.map((g) => <li key={g}>{g}</li>)}</ul>}
```

### Completo

```jsx
const contatto = {
  nome: 'Anna Bianchi',
  citta: 'Roma',
  telefono: '333 000 0101',
  email: null,
  gruppi: ['Famiglia', 'Amici'],
  preferito: true,
}

export default function SchedaContatto() {
  const { nome, citta, telefono, email, gruppi, preferito } = contatto
  return (
    <article className={preferito ? 'scheda preferita' : 'scheda'}>
      <h2>{nome} {preferito && '★'}</h2>
      <p>{citta}</p>
      <p>Tel. {telefono}</p>
      <p>{email ?? 'Email non indicata'}</p>
      {gruppi.length > 0 && (
        <ul>
          {gruppi.map((g) => <li key={g}>{g}</li>)}
        </ul>
      )}
    </article>
  )
}
```

## Tabella con righe alternate e messaggio se vuota {#ricetta-tabella-righe}
tipo: ricetta
cosa: Una tabella di contatti con intestazione, righe a colori alterni con `style` e un messaggio quando non ci sono dati.
cerca: tabella table righe alternate zebra striped dati elenco vuoto colonne
livello: base
prova: esegui
vedi: jsx.righe-tabella, jsx.elenco-vuoto, jsx.map-indice

### 1. Uscire subito se non ci sono dati
cosa: Con un `return` anticipato mostri il messaggio e salti il resto del JSX.

```jsx
if (contatti.length === 0) return <p>Nessun contatto.</p>
```

### 2. Fissare l’intestazione fuori dal ciclo
cosa: `thead` sta fuori dal `map`: si disegna una volta sola.

```jsx
<thead><tr><th>Nome</th><th>Città</th></tr></thead>
```

### 3. Alternare i colori con l’indice
cosa: Il secondo parametro del `map` è l’indice: il resto della divisione per 2 distingue righe pari e dispari.

```jsx
<tr key={c.id} style={{ background: i % 2 === 0 ? '#f4f4f4' : 'white' }}>
```

### Completo

```jsx
const contatti = [
  { id: 1, nome: 'Anna Bianchi', citta: 'Roma' },
  { id: 2, nome: 'Marco Conti', citta: 'Milano' },
  { id: 3, nome: 'Giulia Amato', citta: 'Torino' },
]

export default function Tabella() {
  if (contatti.length === 0) return <p>Nessun contatto.</p>
  return (
    <table>
      <caption>Rubrica</caption>
      <thead>
        <tr><th>Nome</th><th>Città</th></tr>
      </thead>
      <tbody>
        {contatti.map((c, i) => (
          <tr key={c.id} style={{ background: i % 2 === 0 ? '#f4f4f4' : 'white' }}>
            <td>{c.nome}</td>
            <td>{c.citta}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
```

## Menu di navigazione con la voce attiva {#ricetta-menu-attivo}
tipo: ricetta
cosa: Un menu generato da un elenco di voci: quella scelta ha la classe `attiva` e l’attributo `aria-current` per i lettori di schermo.
cerca: menu nav navigazione voce attiva corrente link aria-current tab barra
livello: medio
prova: esegui
vedi: jsx.classi-unire, jsx.aria-data, react.stato-crea

### 1. Elencare le voci in un array
cosa: Ogni voce ha un `id` stabile da usare come `key` e come ancora.

```jsx
const voci = [{ id: 'contatti', testo: 'Contatti' }, { id: 'gruppi', testo: 'Gruppi' }]
```

### 2. Ricordare la voce scelta
cosa: Lo stato contiene l’`id` della voce attiva.

```jsx
const [attiva, setAttiva] = useState('contatti')
```

### 3. Marcare la voce attiva
cosa: Lo stesso confronto decide la classe e `aria-current`; con `undefined` l’attributo sparisce.

```jsx
className={v.id === attiva ? 'voce attiva' : 'voce'}
aria-current={v.id === attiva ? 'page' : undefined}
```

### Completo

```jsx
import { useState } from 'react'

const voci = [
  { id: 'contatti', testo: 'Contatti' },
  { id: 'gruppi', testo: 'Gruppi' },
  { id: 'impostazioni', testo: 'Impostazioni' },
]

export default function Menu() {
  const [attiva, setAttiva] = useState('contatti')
  return (
    <nav aria-label="Principale">
      <ul>
        {voci.map((v) => (
          <li key={v.id}>
            <a
              href={`#${v.id}`}
              className={v.id === attiva ? 'voce attiva' : 'voce'}
              aria-current={v.id === attiva ? 'page' : undefined}
              onClick={() => setAttiva(v.id)}
            >
              {v.testo}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
```

## Icona SVG con misura e colore dalle props {#ricetta-icona-svg}
tipo: ricetta
cosa: Un componente che disegna più icone SVG: il nome sceglie il tracciato, misura e colore arrivano dalle props.
cerca: icona svg icon path viewBox colore dimensione currentColor componente grafica
livello: medio
prova: esegui
vedi: jsx.svg-attributi

### 1. Raccogliere i tracciati
cosa: Un oggetto associa il nome dell’icona al suo tracciato `d`.

```jsx
const percorsi = { piu: 'M12 5v14M5 12h14', chiudi: 'M6 6l12 12M18 6L6 18' }
```

### 2. Disegnare lo SVG
cosa: Gli attributi con il trattino diventano camelCase; `currentColor` fa ereditare il colore del testo.

```jsx
<svg viewBox="0 0 24 24" width={misura} height={misura} stroke={colore} strokeWidth="2">
  <path d={percorsi[nome]} />
</svg>
```

### Completo

```jsx
const percorsi = {
  piu: 'M12 5v14M5 12h14',
  meno: 'M5 12h14',
  chiudi: 'M6 6l12 12M18 6L6 18',
}

function Icona({ nome, misura = 24, colore = 'currentColor' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={misura}
      height={misura}
      fill="none"
      stroke={colore}
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d={percorsi[nome]} />
    </svg>
  )
}

export default function App() {
  return (
    <p>
      <Icona nome="piu" /> Aggiungi contatto{' '}
      <Icona nome="chiudi" colore="crimson" misura={16} />
    </p>
  )
}
```

## Pulsante riusabile con varianti {#ricetta-pulsante-varianti}
tipo: ricetta
cosa: Un pulsante con variante, formato grande, icona opzionale e tutti gli altri attributi del tag girati con lo spread.
cerca: bottone button componente varianti primario pericolo props resto classi riusabile
livello: medio
prova: esegui
vedi: jsx.classi-unire, jsx.specializza, react.props-resto, tsx.ricetta-pulsante-tipi

### 1. Costruire le classi
cosa: Una piccola funzione unisce solo le classi vere.

```jsx
const classi = (...nomi) => nomi.filter(Boolean).join(' ')
```

### 2. Accettare le props e girare il resto
cosa: Le props note si destrutturano; `...resto` porta al tag `type`, `disabled`, `onClick` e il resto.

```jsx
function Pulsante({ variante = 'pieno', grande = false, icona = null, children, ...resto }) {
```

### 3. Mostrare l’icona solo se c’è
cosa: `icona &&` scrive lo `span` solo quando la prop è valorizzata.

```jsx
{icona && <span aria-hidden="true">{icona} </span>}
```

### Completo

```jsx
const classi = (...nomi) => nomi.filter(Boolean).join(' ')

function Pulsante({ variante = 'pieno', grande = false, icona = null, children, ...resto }) {
  return (
    <button className={classi('pulsante', variante, grande && 'grande')} {...resto}>
      {icona && <span aria-hidden="true">{icona} </span>}
      {children}
    </button>
  )
}

export default function App() {
  return (
    <>
      <Pulsante>Salva</Pulsante>
      <Pulsante variante="pericolo" icona="×" onClick={() => console.log('Elimino')}>
        Elimina
      </Pulsante>
      <Pulsante grande disabled>Invia</Pulsante>
    </>
  )
}
```

## Convertire un blocco HTML in JSX {#ricetta-html-in-jsx}
tipo: ricetta
cosa: Le sostituzioni da fare per incollare HTML in un componente: `class`, `for`, attributi in camelCase, tag chiusi, `style`, commenti e gestori.
cerca: convertire html jsx incollare migrazione class for tag chiusi
livello: base
prova: esegui
vedi: jsx.classname, jsx.html-for, jsx.tag-chiusi, jsx.style-oggetto

### 1. Rinominare class e for
cosa: `class` diventa `className` e `for` diventa `htmlFor`.

```jsx
<label htmlFor="nome" className="etichetta">Nome</label>
```

### 2. Scrivere gli attributi composti in camelCase
cosa: `maxlength`, `autocomplete`, `tabindex` e simili vogliono le maiuscole; i numeri vanno tra graffe.

```jsx
<input id="nome" maxLength={40} autoComplete="name" />
```

### 3. Chiudere tutti i tag
cosa: `<img>`, `<input>` e `<br>` diventano `<img />`, `<input />` e `<br />`.

```jsx
<p>Grazie<br />a presto</p>
```

### 4. Trasformare style in un oggetto
cosa: Il testo `style="margin-top: 12px"` diventa un oggetto con nomi in camelCase.

```jsx
<p style={{ marginTop: 12 }}>Nota</p>
```

### 5. Convertire commenti e gestori
cosa: `<!-- … -->` diventa `{/* … */}`; `onclick="salva()"` diventa `onClick={salva}`.

```jsx
{/* Dati principali */}
```

### Completo

```jsx
export default function ModuloContatto() {
  function invia(e) {
    e.preventDefault()
    console.log('Inviato')
  }
  return (
    <form className="modulo" onSubmit={invia}>
      {/* Dati principali */}
      <label htmlFor="nome" className="etichetta">Nome</label>
      <input id="nome" name="nome" type="text" maxLength={40} required autoComplete="name" />
      <label htmlFor="note">Note</label>
      <textarea id="note" name="note" rows={3} defaultValue="" />
      <img src="/foto/anna.jpg" alt="Anna Bianchi" width={64} height={64} />
      <p style={{ marginTop: 12, fontSize: 14 }}>I campi con * sono obbligatori<br />Grazie</p>
      <button type="submit">Invia</button>
    </form>
  )
}
```
