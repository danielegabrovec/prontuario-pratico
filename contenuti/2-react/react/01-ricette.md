---
argomento: ricette
titolo: Ricette pronte
intro: I componenti React più cercati, ognuno completo e pronto da incollare.
---

## Contatore con più pulsanti {#ricetta-contatore}
tipo: ricetta
cosa: Un contatore che sale, scende e si azzera: il primo componente con stato che si scrive.
cerca: counter useState incrementare decrementare reset click numero
livello: base
vedi: react.stato-crea, react.stato-funzionale

### 1. Dichiarare lo stato
cosa: `useState` restituisce il valore corrente e la funzione che lo cambia.

```jsx
const [n, setN] = useState(0)
```

### 2. Cambiare il valore dal gestore
cosa: Quando il nuovo valore dipende dal vecchio, passa a `setN` una funzione.

```jsx
<button onClick={() => setN((prima) => prima + 1)}>+1</button>
```

### Completo

```jsx
import { useState } from 'react'

export default function Contatore() {
  const [n, setN] = useState(0)
  return (
    <>
      <p>Chiamate: {n}</p>
      <button onClick={() => setN((prima) => prima + 1)}>+1</button>
      <button onClick={() => setN((prima) => prima - 1)} disabled={n === 0}>-1</button>
      <button onClick={() => setN(0)}>Azzera</button>
    </>
  )
}
```

## Elenco di contatti con ricerca {#ricetta-ricerca}
tipo: ricetta
cosa: Una lista che si restringe mentre scrivi nella casella di ricerca.
cerca: search filter filtrare input lista rubrica trovare
livello: base
vedi: react.stato-derivato

### 1. Tenere il testo nello stato
cosa: Il campo è controllato: il testo vive nello stato e l’elenco si calcola da lui.

```jsx
const [testo, setTesto] = useState('')
```

### 2. Filtrare durante il disegno
cosa: L’elenco filtrato non è uno stato: si ricalcola a ogni disegno.

```jsx
const trovati = contatti.filter((c) =>
  c.nome.toLowerCase().includes(testo.toLowerCase()),
)
```

### Completo

```jsx
import { useState } from 'react'

const contatti = [
  { id: 1, nome: 'Anna Bianchi', citta: 'Roma' },
  { id: 2, nome: 'Marco Conti', citta: 'Milano' },
  { id: 3, nome: 'Giulia Amato', citta: 'Torino' },
]

export default function Rubrica() {
  const [testo, setTesto] = useState('')
  const trovati = contatti.filter((c) =>
    c.nome.toLowerCase().includes(testo.toLowerCase()),
  )
  return (
    <>
      <input value={testo} onChange={(e) => setTesto(e.target.value)} placeholder="Cerca" />
      <ul>
        {trovati.map((c) => <li key={c.id}>{c.nome} ({c.citta})</li>)}
      </ul>
      {trovati.length === 0 && <p>Nessun contatto.</p>}
    </>
  )
}
```

## Modulo controllato completo {#ricetta-form-contatto}
tipo: ricetta
cosa: Un modulo con testo, email, select e casella: un solo stato per tutti i campi, controllo e invio.
cerca: form controlled input select checkbox validazione submit più campi
livello: medio
vedi: react.form-un-solo-stato, react.form-invio-validato

### 1. Un oggetto per tutti i campi
cosa: Ogni campo ha un `name` uguale alla chiave nello stato.

```jsx
const vuoto = { nome: '', email: '', gruppo: 'Amici', preferito: false }
const [campi, setCampi] = useState(vuoto)
```

### 2. Un solo gestore per tutti
cosa: `name` dice quale chiave cambiare; la casella usa `checked`, gli altri `value`.

```jsx
function cambia(e) {
  const { name, type, value, checked } = e.target
  setCampi({ ...campi, [name]: type === 'checkbox' ? checked : value })
}
```

### 3. Controllare e inviare
cosa: Il messaggio d’errore si ricava dai campi; `preventDefault` evita il ricaricamento della pagina.

```jsx
let errore = ''
if (!campi.nome.trim()) errore = 'Il nome è obbligatorio'
else if (!campi.email.includes('@')) errore = 'Email non valida'
```

### Completo

```jsx
import { useState } from 'react'

const vuoto = { nome: '', email: '', gruppo: 'Amici', preferito: false }

export default function ModuloContatto() {
  const [campi, setCampi] = useState(vuoto)
  const [salvato, setSalvato] = useState(null)

  function cambia(e) {
    const { name, type, value, checked } = e.target
    setCampi({ ...campi, [name]: type === 'checkbox' ? checked : value })
  }

  let errore = ''
  if (!campi.nome.trim()) errore = 'Il nome è obbligatorio'
  else if (!campi.email.includes('@')) errore = 'Email non valida'

  function invia(e) {
    e.preventDefault()
    if (errore) return
    setSalvato(campi)
    setCampi(vuoto)
  }

  return (
    <form onSubmit={invia}>
      <input name="nome" value={campi.nome} onChange={cambia} placeholder="Nome" />
      <input name="email" type="email" value={campi.email} onChange={cambia} placeholder="Email" />
      <select name="gruppo" value={campi.gruppo} onChange={cambia}>
        <option>Famiglia</option>
        <option>Amici</option>
        <option>Lavoro</option>
      </select>
      <label>
        <input name="preferito" type="checkbox" checked={campi.preferito} onChange={cambia} /> Preferito
      </label>
      {errore && <p role="alert">{errore}</p>}
      <button disabled={Boolean(errore)}>Salva</button>
      {salvato && <p>Salvato: {salvato.nome} ({salvato.gruppo})</p>}
    </form>
  )
}
```

## Mostrare un elenco caricato da un’API {#ricetta-carica-dati}
tipo: ricetta
cosa: Scarica un elenco al montaggio, mostra «Carico…» e un messaggio se la richiesta fallisce.
cerca: fetch useEffect loading errore API caricamento json async
concetto: web.richiesta-dati
livello: medio
vedi: react.effetto-richiesta, react.effetto-race

### 1. Tre stati: carico, pronto, errore
cosa: Un solo testo di stato evita combinazioni impossibili come «carico» e «errore» insieme.

```jsx
const [contatti, setContatti] = useState([])
const [stato, setStato] = useState('carico')
```

### 2. Richiesta nell’effetto, con pulizia
cosa: La variabile `annullato` ignora la risposta se il componente è sparito nel frattempo.

```jsx
useEffect(() => {
  let annullato = false
  // … fetch, poi if (!annullato) setContatti(dati)
  return () => { annullato = true }
}, [])
```

### Completo

```jsx
import { useEffect, useState } from 'react'

export default function ElencoContatti() {
  const [contatti, setContatti] = useState([])
  const [stato, setStato] = useState('carico')

  useEffect(() => {
    let annullato = false
    async function carica() {
      try {
        const risposta = await fetch('/api/contatti')
        if (!risposta.ok) throw new Error(`Errore ${risposta.status}`)
        const dati = await risposta.json()
        if (!annullato) {
          setContatti(dati)
          setStato('pronto')
        }
      } catch {
        if (!annullato) setStato('errore')
      }
    }
    carica()
    return () => { annullato = true }
  }, [])

  if (stato === 'carico') return <p>Carico…</p>
  if (stato === 'errore') return <p role="alert">Non riesco a caricare i contatti.</p>
  return <ul>{contatti.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
}
```

## Tema chiaro e scuro con il contesto {#ricetta-tema-contesto}
tipo: ricetta
cosa: Il tema vive in un contesto: qualunque componente lo legge e lo cambia senza passare props.
cerca: dark mode theme createContext useContext Provider scuro chiaro
concetto: web.contesto
livello: medio
vedi: react.contesto-crea, react.contesto-stato

### 1. Creare il contesto
cosa: Il valore predefinito serve ai componenti fuori da ogni Provider.

```jsx
const TemaContesto = createContext({ scuro: false, cambia: () => {} })
```

### 2. Fornire il valore in alto
cosa: In React 19 il contesto stesso è il Provider: `<TemaContesto value={…}>`.

```jsx
<TemaContesto value={{ scuro, cambia: () => setScuro(!scuro) }}>
  <Pagina />
</TemaContesto>
```

### Completo

```jsx
import { createContext, useContext, useState } from 'react'

const TemaContesto = createContext({ scuro: false, cambia: () => {} })

function Pulsante() {
  const { scuro, cambia } = useContext(TemaContesto)
  return <button onClick={cambia}>{scuro ? 'Passa al chiaro' : 'Passa allo scuro'}</button>
}

function Pagina() {
  const { scuro } = useContext(TemaContesto)
  return (
    <div style={{ background: scuro ? '#222' : '#fff', color: scuro ? '#fff' : '#000' }}>
      <p>Rubrica</p>
      <Pulsante />
    </div>
  )
}

export default function App() {
  const [scuro, setScuro] = useState(false)
  return (
    <TemaContesto value={{ scuro, cambia: () => setScuro(!scuro) }}>
      <Pagina />
    </TemaContesto>
  )
}
```

## Mostrare e nascondere un blocco {#ricetta-mostra-nascondi}
tipo: ricetta
cosa: Un pulsante che apre e chiude un blocco di testo, con l’attributo di accessibilità aggiornato.
cerca: toggle show hide aperto chiuso dettagli espandi collassa
concetto: web.condizionale
livello: base

### 1. Un booleano nello stato
cosa: `aperto` dice se il blocco c’è; il pulsante lo inverte.

```jsx
const [aperto, setAperto] = useState(false)
```

### 2. Disegnare il blocco solo se aperto
cosa: `&&` non disegna niente quando la condizione è falsa.

```jsx
{aperto && <p>Anna Bianchi, Roma</p>}
```

### Completo

```jsx
import { useState } from 'react'

export default function Dettagli() {
  const [aperto, setAperto] = useState(false)
  return (
    <>
      <button onClick={() => setAperto(!aperto)} aria-expanded={aperto}>
        {aperto ? 'Nascondi' : 'Mostra'} i dettagli
      </button>
      {aperto && <p>Anna Bianchi, Roma, 333 000 0101</p>}
    </>
  )
}
```

## Schede con contenuto diverso {#ricetta-schede}
tipo: ricetta
cosa: Una fila di pulsanti sceglie quale gruppo di contatti mostrare sotto.
cerca: tabs tab scheda gruppi pannello selezione attiva
livello: base

### 1. Ricordare la scheda attiva
cosa: Serve solo il nome della scheda: il contenuto si ricava da lui.

```jsx
const [attiva, setAttiva] = useState('Famiglia')
```

### 2. Leggere il contenuto dalla scheda
cosa: Un oggetto che associa il nome ai contatti evita una catena di `if`.

```jsx
<ul>{contatti[attiva].map((n) => <li key={n}>{n}</li>)}</ul>
```

### Completo

```jsx
import { useState } from 'react'

const contatti = {
  Famiglia: ['Anna', 'Paolo'],
  Amici: ['Giulia', 'Sara', 'Elena'],
  Lavoro: ['Marco', 'Luca'],
}

export default function Gruppi() {
  const [attiva, setAttiva] = useState('Famiglia')
  return (
    <>
      <div role="tablist">
        {Object.keys(contatti).map((nome) => (
          <button key={nome} role="tab" aria-selected={nome === attiva} onClick={() => setAttiva(nome)}>
            {nome}
          </button>
        ))}
      </div>
      <ul>{contatti[attiva].map((n) => <li key={n}>{n}</li>)}</ul>
    </>
  )
}
```

## Elenco con aggiunta ed eliminazione {#ricetta-elenco-crud}
tipo: ricetta
cosa: Una lista a cui si aggiungono nomi da un modulo e da cui si tolgono con un pulsante.
cerca: add remove delete push filter todo lista aggiungere eliminare
livello: base
vedi: react.stato-array-aggiungi, react.stato-array-rimuovi

### 1. Aggiungere senza mutare
cosa: Crea un array nuovo con lo spread invece di usare `push`.

```jsx
setContatti([...contatti, { id: Date.now(), nome: testo.trim() }])
```

### 2. Eliminare con filter
cosa: `filter` restituisce un array nuovo senza l’elemento da togliere.

```jsx
setContatti(contatti.filter((c) => c.id !== id))
```

### Completo

```jsx
import { useState } from 'react'

export default function Elenco() {
  const [contatti, setContatti] = useState([
    { id: 1, nome: 'Anna' },
    { id: 2, nome: 'Marco' },
  ])
  const [testo, setTesto] = useState('')

  function aggiungi(e) {
    e.preventDefault()
    if (!testo.trim()) return
    setContatti([...contatti, { id: Date.now(), nome: testo.trim() }])
    setTesto('')
  }

  return (
    <>
      <form onSubmit={aggiungi}>
        <input value={testo} onChange={(e) => setTesto(e.target.value)} />
        <button>Aggiungi</button>
      </form>
      <ul>
        {contatti.map((c) => (
          <li key={c.id}>
            {c.nome} <button onClick={() => setContatti(contatti.filter((x) => x.id !== c.id))}>Elimina</button>
          </li>
        ))}
      </ul>
    </>
  )
}
```

## Preferiti con filtro {#ricetta-preferiti}
tipo: ricetta
cosa: Una stella per segnare i preferiti e una casella che mostra solo quelli.
cerca: favorites stella toggle filtro map aggiornare elemento
livello: medio
vedi: react.stato-array-modifica

### 1. Cambiare un solo elemento
cosa: `map` restituisce lo stesso array con una copia modificata solo per l’id scelto.

```jsx
setContatti(contatti.map((c) => (c.id === id ? { ...c, preferito: !c.preferito } : c)))
```

### 2. Filtrare per la casella
cosa: Il filtro è un calcolo del disegno, non un secondo stato.

```jsx
const visibili = soloPreferiti ? contatti.filter((c) => c.preferito) : contatti
```

### Completo

```jsx
import { useState } from 'react'

const iniziali = [
  { id: 1, nome: 'Anna Bianchi', preferito: true },
  { id: 2, nome: 'Marco Conti', preferito: false },
  { id: 3, nome: 'Giulia Amato', preferito: true },
]

export default function Preferiti() {
  const [contatti, setContatti] = useState(iniziali)
  const [soloPreferiti, setSoloPreferiti] = useState(false)
  const visibili = soloPreferiti ? contatti.filter((c) => c.preferito) : contatti

  function cambia(id) {
    setContatti(contatti.map((c) => (c.id === id ? { ...c, preferito: !c.preferito } : c)))
  }

  return (
    <>
      <label>
        <input type="checkbox" checked={soloPreferiti} onChange={(e) => setSoloPreferiti(e.target.checked)} /> Solo preferiti
      </label>
      <ul>
        {visibili.map((c) => (
          <li key={c.id}>
            <button onClick={() => cambia(c.id)}>{c.preferito ? '★' : '☆'}</button> {c.nome}
          </li>
        ))}
      </ul>
    </>
  )
}
```

## Cronometro con avvio e pausa {#ricetta-cronometro}
tipo: ricetta
cosa: Un timer che conta i secondi con `setInterval` e si ferma senza lasciare timer attivi.
cerca: timer stopwatch setInterval clearInterval secondi pausa avvia
livello: medio
vedi: react.effetto-timer

### 1. L’effetto dipende da «attivo»
cosa: Quando `attivo` diventa falso, React esegue la pulizia e il timer si ferma.

```jsx
useEffect(() => {
  if (!attivo) return
  const id = setInterval(() => setSecondi((s) => s + 1), 1000)
  return () => clearInterval(id)
}, [attivo])
```

### Completo

```jsx
import { useEffect, useState } from 'react'

export default function Cronometro() {
  const [secondi, setSecondi] = useState(0)
  const [attivo, setAttivo] = useState(false)

  useEffect(() => {
    if (!attivo) return
    const id = setInterval(() => setSecondi((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [attivo])

  return (
    <>
      <p>{secondi} s</p>
      <button onClick={() => setAttivo(!attivo)}>{attivo ? 'Ferma' : 'Avvia'}</button>
      <button onClick={() => { setAttivo(false); setSecondi(0) }}>Azzera</button>
    </>
  )
}
```

## Campo con focus automatico {#ricetta-focus}
tipo: ricetta
cosa: Il cursore entra nella casella appena il componente compare, e torna lì dopo uno svuotamento.
cerca: autofocus ref focus cursore input useRef DOM
livello: base
vedi: react.ref-focus

### 1. Un ref per la casella
cosa: `useRef` crea un contenitore; `ref={campo}` lo riempie con l’elemento DOM.

```jsx
const campo = useRef(null)
<input ref={campo} />
```

### 2. Il focus dopo il disegno
cosa: Nell’effetto il ref è già pieno e si può chiamare `focus()`.

```jsx
useEffect(() => { campo.current.focus() }, [])
```

### Completo

```jsx
import { useEffect, useRef, useState } from 'react'

export default function Ricerca() {
  const campo = useRef(null)
  const [testo, setTesto] = useState('')

  useEffect(() => { campo.current.focus() }, [])

  function svuota() {
    setTesto('')
    campo.current.focus()
  }

  return (
    <>
      <input ref={campo} value={testo} onChange={(e) => setTesto(e.target.value)} placeholder="Cerca un contatto" />
      <button onClick={svuota}>Svuota</button>
    </>
  )
}
```

## Salvare un testo nel browser {#ricetta-memoria-locale}
tipo: ricetta
cosa: Un blocco appunti che ricorda il testo anche dopo aver chiuso la pagina, con `localStorage`.
cerca: localStorage persistenza salvare browser appunti JSON getItem setItem
concetto: web.salva-locale
livello: medio

### 1. Leggere il valore salvato all’avvio
cosa: Passa una funzione a `useState`: viene eseguita una volta sola, non a ogni disegno.

```jsx
const [nota, setNota] = useState(() => leggi('nota', ''))
```

### 2. Scrivere a ogni cambiamento
cosa: L’effetto riscrive il valore ogni volta che `nota` cambia.

```jsx
useEffect(() => {
  localStorage.setItem('nota', JSON.stringify(nota))
}, [nota])
```

### Completo

```jsx
import { useEffect, useState } from 'react'

function leggi(chiave, iniziale) {
  if (typeof localStorage === 'undefined') return iniziale
  const salvato = localStorage.getItem(chiave)
  return salvato ? JSON.parse(salvato) : iniziale
}

export default function Appunti() {
  const [nota, setNota] = useState(() => leggi('nota', ''))

  useEffect(() => {
    localStorage.setItem('nota', JSON.stringify(nota))
  }, [nota])

  return <textarea value={nota} onChange={(e) => setNota(e.target.value)} rows={4} />
}
```

## Fisarmonica con una sezione aperta {#ricetta-fisarmonica}
tipo: ricetta
cosa: Una serie di sezioni di cui è aperta una sola alla volta; un secondo clic la richiude.
cerca: accordion collassabile sezioni apri chiudi indice
livello: base

### 1. Ricordare l’indice aperto
cosa: Con `null` nessuna sezione è aperta.

```jsx
const [aperta, setAperta] = useState(null)
```

### 2. Aprire o chiudere
cosa: Se la sezione cliccata è già aperta, torna a `null`; altrimenti diventa quella.

```jsx
onClick={() => setAperta(aperta === i ? null : i)}
```

### Completo

```jsx
import { useState } from 'react'

const sezioni = [
  { titolo: 'Famiglia', testo: 'Anna, Paolo' },
  { titolo: 'Amici', testo: 'Giulia, Sara, Elena' },
  { titolo: 'Lavoro', testo: 'Marco, Luca' },
]

export default function Fisarmonica() {
  const [aperta, setAperta] = useState(null)
  return (
    <div>
      {sezioni.map((s, i) => (
        <section key={s.titolo}>
          <button onClick={() => setAperta(aperta === i ? null : i)}>{s.titolo}</button>
          {aperta === i && <p>{s.testo}</p>}
        </section>
      ))}
    </div>
  )
}
```

## Finestra di conferma con dialog {#ricetta-dialogo}
tipo: ricetta
cosa: Una finestra modale con l’elemento nativo `dialog`, aperta e chiusa tramite un ref.
cerca: modal dialog popup conferma showModal close ref
livello: medio
vedi: react.ref-dom

### 1. Il ref sull’elemento dialog
cosa: Il metodo `showModal` esiste solo sul nodo DOM, quindi serve un ref.

```jsx
const dialogo = useRef(null)
<dialog ref={dialogo}>…</dialog>
```

### 2. Aprire e chiudere dai pulsanti
cosa: Il browser gestisce sfondo, tasto Esc e focus.

```jsx
<button onClick={() => dialogo.current.showModal()}>Elimina</button>
```

### Completo

```jsx
import { useRef } from 'react'

export default function Conferma() {
  const dialogo = useRef(null)
  return (
    <>
      <button onClick={() => dialogo.current.showModal()}>Elimina Anna</button>
      <dialog ref={dialogo}>
        <p>Vuoi eliminare Anna Bianchi?</p>
        <button onClick={() => dialogo.current.close()}>Annulla</button>
        <button onClick={() => dialogo.current.close()}>Elimina</button>
      </dialog>
    </>
  )
}
```

## Tabella ordinabile dall’intestazione {#ricetta-tabella-ordinata}
tipo: ricetta
cosa: Un clic sul titolo di una colonna ordina le righe in base a quel campo.
cerca: sort table tabella ordinare colonna localeCompare intestazione
livello: medio
vedi: react.stato-array-ordina

### 1. Ricordare il campo di ordinamento
cosa: Lo stato contiene solo il nome del campo, non le righe ordinate.

```jsx
const [campo, setCampo] = useState('nome')
```

### 2. Ordinare una copia
cosa: `sort` modifica l’array: copialo prima con `[...contatti]`.

```jsx
const ordinati = [...contatti].sort((a, b) => a[campo].localeCompare(b[campo]))
```

### Completo

```jsx
import { useState } from 'react'

const contatti = [
  { id: 1, nome: 'Marco', citta: 'Milano' },
  { id: 2, nome: 'Anna', citta: 'Roma' },
  { id: 3, nome: 'Giulia', citta: 'Torino' },
]

export default function Tabella() {
  const [campo, setCampo] = useState('nome')
  const ordinati = [...contatti].sort((a, b) => a[campo].localeCompare(b[campo]))
  return (
    <table>
      <thead>
        <tr>
          <th><button onClick={() => setCampo('nome')}>Nome</button></th>
          <th><button onClick={() => setCampo('citta')}>Città</button></th>
        </tr>
      </thead>
      <tbody>
        {ordinati.map((c) => <tr key={c.id}><td>{c.nome}</td><td>{c.citta}</td></tr>)}
      </tbody>
    </table>
  )
}
```

## Ricerca che aspetta la fine della digitazione {#ricetta-debounce}
tipo: ricetta
cosa: Aggiorna il testo cercato solo 400 millisecondi dopo l’ultimo tasto, per non cercare a ogni lettera.
cerca: debounce ritardo setTimeout clearTimeout digitazione attesa
livello: medio
vedi: react.effetto-pulizia

### 1. Due stati: il testo e il testo cercato
cosa: Il campo usa `testo`; la ricerca usa `cercato`, che si aggiorna in ritardo.

```jsx
const [testo, setTesto] = useState('')
const [cercato, setCercato] = useState('')
```

### 2. Il timer si annulla a ogni tasto
cosa: La pulizia dell’effetto cancella il timer precedente prima di crearne uno nuovo.

```jsx
useEffect(() => {
  const id = setTimeout(() => setCercato(testo), 400)
  return () => clearTimeout(id)
}, [testo])
```

### Completo

```jsx
import { useEffect, useState } from 'react'

export default function RicercaCalma() {
  const [testo, setTesto] = useState('')
  const [cercato, setCercato] = useState('')

  useEffect(() => {
    const id = setTimeout(() => setCercato(testo), 400)
    return () => clearTimeout(id)
  }, [testo])

  return (
    <>
      <input value={testo} onChange={(e) => setTesto(e.target.value)} />
      <p>Cerco: {cercato || '…'}</p>
    </>
  )
}
```

## Selezione multipla con conteggio {#ricetta-selezione}
tipo: ricetta
cosa: Una serie di caselle: i nomi scelti stanno in un array e il conteggio si calcola da lì.
cerca: checkbox multiple selezionati includes toggle array conteggio
livello: medio

### 1. Aggiungere o togliere dall’array
cosa: Se il nome c’è già lo si toglie con `filter`, altrimenti lo si aggiunge con lo spread.

```jsx
setScelti(scelti.includes(nome) ? scelti.filter((n) => n !== nome) : [...scelti, nome])
```

### Completo

```jsx
import { useState } from 'react'

const nomi = ['Anna', 'Marco', 'Giulia', 'Luca']

export default function Selezione() {
  const [scelti, setScelti] = useState([])

  function cambia(nome) {
    setScelti(scelti.includes(nome) ? scelti.filter((n) => n !== nome) : [...scelti, nome])
  }

  return (
    <>
      {nomi.map((n) => (
        <label key={n}>
          <input type="checkbox" checked={scelti.includes(n)} onChange={() => cambia(n)} /> {n}
        </label>
      ))}
      <p>Selezionati: {scelti.length}</p>
    </>
  )
}
```

## Procedura guidata a passi {#ricetta-procedura}
tipo: ricetta
cosa: Un indicatore di passo con Indietro e Avanti, che si disattivano agli estremi.
cerca: wizard stepper passi avanti indietro disabled multi-step
livello: base

### 1. L’indice del passo
cosa: Il passo corrente è un numero; titolo e pulsanti si ricavano da lui.

```jsx
const [passo, setPasso] = useState(0)
```

### Completo

```jsx
import { useState } from 'react'

const passi = ['Nome', 'Contatti', 'Riepilogo']

export default function Procedura() {
  const [passo, setPasso] = useState(0)
  return (
    <>
      <h2>Passo {passo + 1} di {passi.length}: {passi[passo]}</h2>
      <button onClick={() => setPasso(passo - 1)} disabled={passo === 0}>Indietro</button>
      <button onClick={() => setPasso(passo + 1)} disabled={passo === passi.length - 1}>Avanti</button>
    </>
  )
}
```

## Messaggio che sparisce da solo {#ricetta-avviso-temporizzato}
tipo: ricetta
cosa: Un avviso compare dopo un’azione e si nasconde dopo tre secondi.
cerca: toast notifica timeout setTimeout messaggio temporaneo scompare
livello: medio

### 1. Un timer che parte quando l’avviso compare
cosa: L’effetto dipende da `visibile`: parte quando diventa vero e viene pulito se cambia.

```jsx
useEffect(() => {
  if (!visibile) return
  const id = setTimeout(() => setVisibile(false), 3000)
  return () => clearTimeout(id)
}, [visibile])
```

### Completo

```jsx
import { useEffect, useState } from 'react'

export default function Avviso() {
  const [visibile, setVisibile] = useState(false)

  useEffect(() => {
    if (!visibile) return
    const id = setTimeout(() => setVisibile(false), 3000)
    return () => clearTimeout(id)
  }, [visibile])

  return (
    <>
      <button onClick={() => setVisibile(true)}>Salva</button>
      {visibile && <p role="status">Contatto salvato</p>}
    </>
  )
}
```

## Elenco diviso in pagine {#ricetta-paginazione}
tipo: ricetta
cosa: Mostra cinque contatti per pagina con i pulsanti Precedente e Successiva.
cerca: pagination pagine slice paginare precedente successiva
livello: medio

### 1. Ricavare la pagina con slice
cosa: Stato: solo il numero di pagina. Gli elementi visibili si calcolano con `slice`.

```jsx
const visibili = contatti.slice(pagina * perPagina, (pagina + 1) * perPagina)
```

### Completo

```jsx
import { useState } from 'react'

const contatti = Array.from({ length: 23 }, (_, i) => `Contatto ${i + 1}`)
const perPagina = 5

export default function Pagine() {
  const [pagina, setPagina] = useState(0)
  const ultima = Math.ceil(contatti.length / perPagina) - 1
  const visibili = contatti.slice(pagina * perPagina, (pagina + 1) * perPagina)
  return (
    <>
      <ul>{visibili.map((c) => <li key={c}>{c}</li>)}</ul>
      <button onClick={() => setPagina(pagina - 1)} disabled={pagina === 0}>Precedente</button>
      <span> {pagina + 1} / {ultima + 1} </span>
      <button onClick={() => setPagina(pagina + 1)} disabled={pagina === ultima}>Successiva</button>
    </>
  )
}
```
