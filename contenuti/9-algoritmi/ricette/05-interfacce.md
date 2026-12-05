---
argomento: interfacce
titolo: Interfacce
intro: I pezzi di interfaccia che servono in ogni applicazione, completi e accessibili: in React ricerca, moduli, tabelle, pagine, annulla e tema; in HTML e JavaScript finestre modali, schede, menu, notifiche, validazione e suggerimenti.
---

## React: lista con ricerca e filtro per gruppo {#ui-react-ricerca-filtro}
tipo: ricetta
cosa: Una rubrica che si restringe mentre scrivi, con filtro per gruppo, casella «solo preferiti», conteggio dei risultati e messaggio quando non resta niente.
cerca: filtrare search select checkbox accenti normalize stato derivato elenco vuoto contatore risultati
livello: base
vedi: react.ricetta-ricerca, react.stato-derivato, dom.ricetta-filtro-lista

L’elenco filtrato non va nello stato: si ricalcola a ogni disegno dai filtri. Con migliaia di righe, passa il testo a `useDeferredValue` così la casella resta reattiva mentre l’elenco si aggiorna.

### 1. Un pezzo di stato per ogni filtro
cosa: Testo, gruppo e casella sono indipendenti; i valori iniziali arrivano dalle props.

```jsx
const [testo, setTesto] = useState(testoIniziale)
const [gruppo, setGruppo] = useState(gruppoIniziale)
const [soloPreferiti, setSoloPreferiti] = useState(soloPreferitiIniziale)
```

### 2. Cercare senza badare ad accenti e maiuscole
cosa: `normalize('NFD')` separa le lettere dagli accenti, che poi l’espressione regolare toglie.

```jsx
const normalizza = (testo) => testo.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
```

### 3. Calcolare l’elenco durante il disegno
cosa: Tutti i filtri in un solo `filter`: un contatto resta se supera ogni condizione.

```jsx
const trovati = contatti.filter((c) =>
  (gruppo === 'Tutti' || c.gruppo === gruppo) &&
  (!soloPreferiti || c.preferito) &&
  normalizza(`${c.nome} ${c.citta ?? ''}`).includes(cercato))
```

### 4. Mostrare il conteggio e il caso vuoto
cosa: `role="status"` fa leggere il numero ai lettori di schermo; senza risultati si offre il modo di azzerare i filtri.

```jsx
<p role="status">{trovati.length} di {contatti.length}</p>
```

### Completo

```jsx
import { useState } from 'react'

const CONTATTI = [
  { id: 1, nome: 'Anna Bianchi', citta: 'Roma', gruppo: 'Famiglia', preferito: true },
  { id: 2, nome: 'Marco Conti', citta: 'Milano', gruppo: 'Lavoro', preferito: false },
  { id: 3, nome: 'Giulia Amato', citta: 'Torino', gruppo: 'Amici', preferito: true },
  { id: 4, nome: 'Luca Ferri', citta: 'Milano', gruppo: 'Lavoro', preferito: false },
  { id: 5, nome: 'Sara Bruni', citta: null, gruppo: 'Amici', preferito: false },
  { id: 6, nome: 'Paolo Galli', citta: 'Napoli', gruppo: 'Famiglia', preferito: true },
  { id: 7, nome: 'Elena Costa', citta: 'Bologna', gruppo: 'Amici', preferito: false },
]
const GRUPPI = ['Tutti', ...new Set(CONTATTI.map((c) => c.gruppo))]

const normalizza = (testo) => testo.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export function Rubrica({ contatti, testoIniziale = '', gruppoIniziale = 'Tutti', soloPreferitiIniziale = false }) {
  const [testo, setTesto] = useState(testoIniziale)
  const [gruppo, setGruppo] = useState(gruppoIniziale)
  const [soloPreferiti, setSoloPreferiti] = useState(soloPreferitiIniziale)

  const cercato = normalizza(testo.trim())
  const trovati = contatti.filter((c) =>
    (gruppo === 'Tutti' || c.gruppo === gruppo) &&
    (!soloPreferiti || c.preferito) &&
    normalizza(`${c.nome} ${c.citta ?? ''}`).includes(cercato))

  function azzera() {
    setTesto('')
    setGruppo('Tutti')
    setSoloPreferiti(false)
  }

  return (
    <section>
      <input type="search" value={testo} onChange={(e) => setTesto(e.target.value)} placeholder="Nome o città" aria-label="Cerca" />
      <select value={gruppo} onChange={(e) => setGruppo(e.target.value)} aria-label="Gruppo">
        {GRUPPI.map((g) => <option key={g}>{g}</option>)}
      </select>
      <label>
        <input type="checkbox" checked={soloPreferiti} onChange={(e) => setSoloPreferiti(e.target.checked)} />
        Solo preferiti
      </label>
      <p role="status">{trovati.length} di {contatti.length}</p>
      {trovati.length > 0 ? (
        <ul>
          {trovati.map((c) => <li key={c.id}>{c.nome}{c.citta && ` (${c.citta})`}</li>)}
        </ul>
      ) : (
        <p>Nessun contatto. <button type="button" onClick={azzera}>Azzera i filtri</button></p>
      )}
    </section>
  )
}

export default function Esempio() {
  return <Rubrica contatti={CONTATTI} testoIniziale="mi" gruppoIniziale="Lavoro" />
}
```

```uscita
<section><input type="search" placeholder="Nome o città" aria-label="Cerca" value="mi"/><select aria-label="Gruppo"><option>Tutti</option><option>Famiglia</option><option selected="">Lavoro</option><option>Amici</option></select><label><input type="checkbox"/>Solo preferiti</label><p role="status">2 di 7</p><ul><li>Marco Conti (Milano)</li><li>Luca Ferri (Milano)</li></ul></section>
```

## React: modulo con validazione accessibile {#ui-react-form-validazione}
tipo: ricetta
cosa: Un modulo di contatto con regole per ogni campo, errori mostrati dopo che il campo è stato toccato, collegati al campo per i lettori di schermo, e invio solo con dati validi.
cerca: form validazione errori campo toccato onBlur aria-invalid aria-describedby useId submit noValidate
livello: medio
vedi: react.form-un-solo-stato, react.form-errore-accessibile, react.ricetta-form-contatto

Non disabilitare il pulsante finché il modulo non è valido: chi non vede gli errori non capisce perché non funziona. Lascialo attivo e, all’invio, mostra tutti i messaggi.

### 1. Una regola per campo
cosa: Ogni regola riceve il valore e restituisce il messaggio d’errore, oppure una stringa vuota.

```jsx
const REGOLE = {
  nome: (v) => (!v.trim() ? 'Il nome è obbligatorio' : v.trim().length < 2 ? 'Almeno 2 lettere' : ''),
  email: (v) => (!v ? 'L’email è obbligatoria' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Email non valida' : ''),
}
```

### 2. Calcolare gli errori dai valori
cosa: Gli errori non sono stato: si ricavano dai valori a ogni disegno.

```jsx
const errori = valida(valori)
const valido = Object.keys(errori).length === 0
```

### 3. Mostrarli solo dopo il primo passaggio
cosa: Un campo «toccato» (uscito con `onBlur`) mostra i suoi errori; prima non si disturba chi sta ancora scrivendo.

```jsx
const tocca = (e) => setToccati({ ...toccati, [e.target.name]: true })
```

### 4. Collegare l’errore al campo
cosa: `useId` dà un id unico; `aria-invalid` e `aria-describedby` fanno leggere il messaggio insieme al campo.

```jsx
<input id={id} aria-invalid={visibile && errore ? true : undefined} aria-describedby={visibile && errore ? `${id}-errore` : undefined} />
{visibile && errore && <span id={`${id}-errore`}>{errore}</span>}
```

### 5. Inviare
cosa: All’invio tutti i campi diventano toccati, così compaiono tutti gli errori rimasti.

```jsx
function invia(e) {
  e.preventDefault()
  setToccati({ nome: true, email: true, telefono: true })
  if (valido) onSalva(valori)
}
```

### Completo

```jsx
import { useId, useState } from 'react'

const REGOLE = {
  nome: (v) => (!v.trim() ? 'Il nome è obbligatorio' : v.trim().length < 2 ? 'Almeno 2 lettere' : ''),
  email: (v) => (!v ? 'L’email è obbligatoria' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Email non valida' : ''),
  telefono: (v) => (v && !/^[\d ]{9,13}$/.test(v) ? 'Solo cifre e spazi, da 9 a 13' : ''),
}
const VUOTO = { nome: '', email: '', telefono: '' }
const CAMPI = [['nome', 'Nome', 'text'], ['email', 'Email', 'email'], ['telefono', 'Telefono', 'tel']]

const valida = (valori) => Object.fromEntries(
  Object.entries(REGOLE).map(([campo, regola]) => [campo, regola(valori[campo])]).filter(([, errore]) => errore),
)

function Campo({ nome, etichetta, tipo, valore, errore, visibile, onChange, onBlur }) {
  const id = useId()
  const mostra = Boolean(visibile && errore)
  return (
    <p>
      <label htmlFor={id}>{etichetta}</label>
      <input id={id} name={nome} type={tipo} value={valore} onChange={onChange} onBlur={onBlur}
        aria-invalid={mostra || undefined} aria-describedby={mostra ? `${id}-errore` : undefined} />
      {mostra && <span id={`${id}-errore`}>{errore}</span>}
    </p>
  )
}

export function ModuloContatto({ iniziale = {}, onSalva }) {
  const [valori, setValori] = useState({ ...VUOTO, ...iniziale })
  const [toccati, setToccati] = useState(() =>
    Object.fromEntries(Object.entries(iniziale).map(([campo, v]) => [campo, v !== ''])))
  const [salvato, setSalvato] = useState(false)
  const errori = valida(valori)
  const valido = Object.keys(errori).length === 0

  const cambia = (e) => setValori({ ...valori, [e.target.name]: e.target.value })
  const tocca = (e) => setToccati({ ...toccati, [e.target.name]: true })

  function invia(e) {
    e.preventDefault()
    setToccati({ nome: true, email: true, telefono: true })
    if (!valido) return
    onSalva(valori)
    setSalvato(true)
    setValori(VUOTO)
    setToccati({})
  }

  return (
    <form onSubmit={invia} noValidate>
      {CAMPI.map(([nome, etichetta, tipo]) => (
        <Campo key={nome} nome={nome} etichetta={etichetta} tipo={tipo} valore={valori[nome]}
          errore={errori[nome]} visibile={toccati[nome]} onChange={cambia} onBlur={tocca} />
      ))}
      <button type="submit">Salva</button>
      {salvato && <p role="status">Contatto salvato</p>}
    </form>
  )
}

export default function Esempio() {
  return (
    <ModuloContatto
      iniziale={{ nome: 'Anna', email: 'anna@', telefono: '333' }}
      onSalva={(valori) => console.log('Da salvare:', valori)}
    />
  )
}
```

```uscita
<form noValidate=""><p><label for="_R_5_">Nome</label><input id="_R_5_" type="text" name="nome" value="Anna"/></p><p><label for="_R_9_">Email</label><input id="_R_9_" type="email" aria-invalid="true" aria-describedby="_R_9_-errore" name="email" value="anna@"/><span id="_R_9_-errore">Email non valida</span></p><p><label for="_R_d_">Telefono</label><input id="_R_d_" type="tel" aria-invalid="true" aria-describedby="_R_d_-errore" name="telefono" value="333"/><span id="_R_d_-errore">Solo cifre e spazi, da 9 a 13</span></p><button type="submit">Salva</button></form>
```

## React: tabella ordinabile {#ui-react-tabella-ordinabile}
tipo: ricetta
cosa: Una tabella che si ordina cliccando le intestazioni: alterna crescente e decrescente, confronta i testi all’italiana, lascia in fondo le celle vuote e lo comunica con `aria-sort`.
cerca: sort ordinare colonna intestazione aria-sort Intl.Collator crescente decrescente valori vuoti
livello: base
vedi: react.ricetta-tabella-ordinata, react.stato-array-ordina, html.tabella-ordinabile

`Intl.Collator('it')` mette «Élena» vicino a «Elena» e, con `numeric: true`, «via 10» dopo «via 9». `sort` va fatto su una copia (`[...righe]`): l’array delle props non si modifica mai.

### 1. Tenere nello stato colonna e verso
cosa: Serve solo un oggetto `{ chiave, verso }`; la tabella ordinata si calcola a ogni disegno.

```jsx
const [ordine, setOrdine] = useState({ chiave: 'nome', verso: 'asc' })
const ordinate = ordina(righe, ordine)
```

### 2. Alternare il verso sulla stessa colonna
cosa: Clic sulla colonna già attiva: si inverte; clic su un’altra: si parte da crescente.

```jsx
setOrdine((prima) => ({ chiave, verso: prima.chiave === chiave && prima.verso === 'asc' ? 'desc' : 'asc' }))
```

### 3. Confrontare testi, numeri e vuoti
cosa: I vuoti vanno in fondo in tutti e due i versi; i numeri si sottraggono, i testi passano dal `Collator`.

```jsx
if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1
return segno * (typeof x === 'number' ? x - y : confrontaTesti(x, y))
```

### 4. Rendere l’ordine accessibile
cosa: Il pulsante dentro `th` si usa anche da tastiera; `aria-sort` dice ai lettori di schermo come è ordinata la colonna.

```jsx
<th scope="col" aria-sort={attiva ? (ordine.verso === 'asc' ? 'ascending' : 'descending') : 'none'}>
  <button type="button" onClick={() => cambiaOrdine(c.chiave)}>{c.titolo}</button>
</th>
```

### Completo

```jsx
import { useState } from 'react'

const COLONNE = [
  { chiave: 'nome', titolo: 'Nome' },
  { chiave: 'citta', titolo: 'Città' },
  { chiave: 'minuti', titolo: 'Minuti', numero: true },
]
const RIGHE = [
  { id: 1, nome: 'Anna', citta: 'Roma', minuti: 19 },
  { id: 2, nome: 'Marco', citta: 'Milano', minuti: 22 },
  { id: 3, nome: 'Giulia', citta: 'Torino', minuti: 25 },
  { id: 5, nome: 'Sara', citta: null, minuti: 0 },
  { id: 7, nome: 'Elena', citta: 'Bologna', minuti: null },
]
const confrontaTesti = new Intl.Collator('it', { sensitivity: 'base', numeric: true }).compare

function ordina(righe, { chiave, verso }) {
  const segno = verso === 'asc' ? 1 : -1
  return [...righe].sort((a, b) => {
    const x = a[chiave], y = b[chiave]
    if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1
    return segno * (typeof x === 'number' ? x - y : confrontaTesti(x, y))
  })
}

export function TabellaContatti({ righe, ordineIniziale = { chiave: 'nome', verso: 'asc' } }) {
  const [ordine, setOrdine] = useState(ordineIniziale)
  const ordinate = ordina(righe, ordine)

  function cambiaOrdine(chiave) {
    setOrdine((prima) => ({ chiave, verso: prima.chiave === chiave && prima.verso === 'asc' ? 'desc' : 'asc' }))
  }

  return (
    <table>
      <thead>
        <tr>
          {COLONNE.map((c) => {
            const attiva = ordine.chiave === c.chiave
            const freccia = attiva ? (ordine.verso === 'asc' ? ' ▲' : ' ▼') : ''
            return (
              <th key={c.chiave} scope="col" aria-sort={attiva ? (ordine.verso === 'asc' ? 'ascending' : 'descending') : 'none'}>
                <button type="button" onClick={() => cambiaOrdine(c.chiave)}>{c.titolo + freccia}</button>
              </th>
            )
          })}
        </tr>
      </thead>
      <tbody>
        {ordinate.map((r) => (
          <tr key={r.id}>
            {COLONNE.map((c) => <td key={c.chiave}>{r[c.chiave] ?? '–'}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function Esempio() {
  return <TabellaContatti righe={RIGHE} ordineIniziale={{ chiave: 'minuti', verso: 'desc' }} />
}
```

```uscita
<table><thead><tr><th scope="col" aria-sort="none"><button type="button">Nome</button></th><th scope="col" aria-sort="none"><button type="button">Città</button></th><th scope="col" aria-sort="descending"><button type="button">Minuti ▼</button></th></tr></thead><tbody><tr><td>Giulia</td><td>Torino</td><td>25</td></tr><tr><td>Marco</td><td>Milano</td><td>22</td></tr><tr><td>Anna</td><td>Roma</td><td>19</td></tr><tr><td>Sara</td><td>–</td><td>0</td></tr><tr><td>Elena</td><td>Bologna</td><td>–</td></tr></tbody></table>
```

## React: paginazione lato client {#ui-react-paginazione}
tipo: ricetta
cosa: Un elenco diviso in pagine: pulsanti precedente e successiva, numeri con i puntini quando sono tanti, scelta di quanti per pagina e «11–15 di 23».
cerca: paginazione pagine slice precedente successiva aria-current puntini per pagina navigazione
livello: base
vedi: react.ricetta-paginazione, react.stato-derivato, js.dividi-pagine

La pagina corrente si limita durante il disegno (`Math.min(pagina, totale)`): se l’elenco si accorcia per un filtro, non resti su una pagina che non esiste più, e non serve nessun effetto.

### 1. Ritagliare la pagina
cosa: `slice` prende gli elementi fra il primo della pagina e il primo della successiva.

```jsx
const totale = Math.max(1, Math.ceil(elementi.length / perPagina))
const attuale = Math.min(pagina, totale)
const visibili = elementi.slice((attuale - 1) * perPagina, attuale * perPagina)
```

### 2. Scegliere quali numeri mostrare
cosa: Prima, ultima e le vicine a quella corrente; i buchi diventano un solo `…`.

```jsx
function pagineVisibili(attuale, totale, vicine = 1) {
  const pagine = []
  for (let p = 1; p <= totale; p++) {
    if (p === 1 || p === totale || Math.abs(p - attuale) <= vicine) pagine.push(p)
    else if (pagine.at(-1) !== '…') pagine.push('…')
  }
  return pagine
}
```

### 3. Indicare la pagina corrente
cosa: `aria-current="page"` segna il numero attivo; i pulsanti ai bordi si disabilitano.

```jsx
<button type="button" aria-current={p === attuale ? 'page' : undefined} onClick={() => setPagina(p)}>{p}</button>
```

### 4. Tornare alla prima pagina se cambia la dimensione
cosa: Cambiando quanti per pagina, la pagina 4 potrebbe non esistere più: si riparte dalla prima nello stesso gestore.

```jsx
onChange={(e) => { setPerPagina(Number(e.target.value)); setPagina(1) }}
```

### Completo

```jsx
import { useState } from 'react'

function pagineVisibili(attuale, totale, vicine = 1) {
  const pagine = []
  for (let p = 1; p <= totale; p++) {
    if (p === 1 || p === totale || Math.abs(p - attuale) <= vicine) pagine.push(p)
    else if (pagine.at(-1) !== '…') pagine.push('…')
  }
  return pagine
}

export function Paginata({ elementi, perPaginaIniziale = 10, paginaIniziale = 1 }) {
  const [perPagina, setPerPagina] = useState(perPaginaIniziale)
  const [pagina, setPagina] = useState(paginaIniziale)
  const totale = Math.max(1, Math.ceil(elementi.length / perPagina))
  const attuale = Math.min(pagina, totale)
  const inizio = (attuale - 1) * perPagina
  const visibili = elementi.slice(inizio, inizio + perPagina)

  if (!elementi.length) return <p>Nessun elemento.</p>
  return (
    <section>
      <ul>
        {visibili.map((e) => <li key={e}>{e}</li>)}
      </ul>
      <nav aria-label="Pagine">
        <button type="button" onClick={() => setPagina(attuale - 1)} disabled={attuale === 1}>‹ Precedente</button>
        {pagineVisibili(attuale, totale).map((p, i) =>
          p === '…'
            ? <span key={`salto-${i}`}>…</span>
            : <button key={p} type="button" aria-current={p === attuale ? 'page' : undefined} onClick={() => setPagina(p)}>{p}</button>,
        )}
        <button type="button" onClick={() => setPagina(attuale + 1)} disabled={attuale === totale}>Successiva ›</button>
      </nav>
      <label>
        Per pagina{' '}
        <select value={perPagina} onChange={(e) => { setPerPagina(Number(e.target.value)); setPagina(1) }}>
          {[3, 5, 10].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
      <p>{`${inizio + 1}–${Math.min(inizio + perPagina, elementi.length)} di ${elementi.length}`}</p>
    </section>
  )
}

const CHIAMATE = Array.from({ length: 23 }, (_, i) => `Chiamata ${i + 1}`)

export default function Esempio() {
  return <Paginata elementi={CHIAMATE} perPaginaIniziale={3} paginaIniziale={4} />
}
```

```uscita
<section><ul><li>Chiamata 10</li><li>Chiamata 11</li><li>Chiamata 12</li></ul><nav aria-label="Pagine"><button type="button">‹ Precedente</button><button type="button">1</button><span>…</span><button type="button">3</button><button type="button" aria-current="page">4</button><button type="button">5</button><span>…</span><button type="button">8</button><button type="button">Successiva ›</button></nav><label>Per pagina <select><option value="3" selected="">3</option><option value="5">5</option><option value="10">10</option></select></label><p>10–12 di 23</p></section>
```

## React: annulla e ripeti con useReducer {#ui-react-undo-redo}
tipo: ricetta
cosa: Una cronologia di annulla e ripeti aggiunta a qualsiasi reducer senza toccarlo: passato, presente e futuro, limite di passi, scorciatoie Ctrl+Z e Ctrl+Maiusc+Z.
cerca: undo redo cronologia history useReducer reducer avvolto ctrl+z passato futuro immutabile
livello: avanzato
vedi: react.reducer-base, react.reducer-funzione, react.effetto-scorciatoia

Funziona perché lo stato non viene mai modificato sul posto: ogni versione è un oggetto a sé e tenerne 50 costa poco, dato che le parti non cambiate sono condivise.

### 1. Separare la cronologia dai dati
cosa: Lo stato diventa `{ passato, presente, futuro }`; il reducer dei contatti lavora solo su `presente`.

```jsx
const iniziale = (presente) => ({ passato: [], presente, futuro: [] })
```

### 2. Avvolgere un reducer qualsiasi
cosa: `conCronologia` riceve un reducer e ne restituisce un altro che conosce anche `annulla` e `ripeti`.

```jsx
export function conCronologia(reducer, limite = 50) {
  return function (stato, azione) {
    const nuovo = reducer(stato.presente, azione)
    if (nuovo === stato.presente) return stato
    return { passato: [...stato.passato, stato.presente].slice(-limite), presente: nuovo, futuro: [] }
  }
}
```

### 3. Annullare e ripetere
cosa: Annulla sposta il presente nel futuro e riprende l’ultimo del passato; ripeti fa il contrario.

```jsx
if (azione.tipo === 'annulla') {
  if (!passato.length) return stato
  return { passato: passato.slice(0, -1), presente: passato.at(-1), futuro: [presente, ...futuro] }
}
```

### 4. Collegare le scorciatoie
cosa: Un effetto ascolta la tastiera sulla finestra; `invia` di `useReducer` non cambia mai, quindi le dipendenze restano vuote.

```jsx
useEffect(() => {
  function tasti(e) {
    if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z') return
    e.preventDefault()
    invia({ tipo: e.shiftKey ? 'ripeti' : 'annulla' })
  }
  window.addEventListener('keydown', tasti)
  return () => window.removeEventListener('keydown', tasti)
}, [])
```

### Completo

```jsx
import { useEffect, useReducer, useState } from 'react'

function contatti(stato, azione) {
  switch (azione.tipo) {
    case 'aggiungi': return [...stato, azione.contatto]
    case 'rinomina': return stato.map((c) => (c.id === azione.id ? { ...c, nome: azione.nome } : c))
    case 'elimina': return stato.filter((c) => c.id !== azione.id)
    default: return stato
  }
}

export function conCronologia(reducer, limite = 50) {
  return function (stato, azione) {
    const { passato, presente, futuro } = stato
    if (azione.tipo === 'annulla') {
      if (!passato.length) return stato
      return { passato: passato.slice(0, -1), presente: passato.at(-1), futuro: [presente, ...futuro] }
    }
    if (azione.tipo === 'ripeti') {
      if (!futuro.length) return stato
      return { passato: [...passato, presente], presente: futuro[0], futuro: futuro.slice(1) }
    }
    const nuovo = reducer(presente, azione)
    if (nuovo === presente) return stato
    return { passato: [...passato, presente].slice(-limite), presente: nuovo, futuro: [] }
  }
}

const cronologia = conCronologia(contatti)
const iniziale = (presente) => ({ passato: [], presente, futuro: [] })

export function Rubrica({ statoIniziale }) {
  const [stato, invia] = useReducer(cronologia, statoIniziale)
  const [nome, setNome] = useState('')

  useEffect(() => {
    function tasti(e) {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z') return
      e.preventDefault()
      invia({ tipo: e.shiftKey ? 'ripeti' : 'annulla' })
    }
    window.addEventListener('keydown', tasti)
    return () => window.removeEventListener('keydown', tasti)
  }, [])

  function aggiungi(e) {
    e.preventDefault()
    if (!nome.trim()) return
    invia({ tipo: 'aggiungi', contatto: { id: Date.now(), nome: nome.trim() } })
    setNome('')
  }

  return (
    <section>
      <button type="button" onClick={() => invia({ tipo: 'annulla' })} disabled={!stato.passato.length}>
        Annulla ({stato.passato.length})
      </button>
      <button type="button" onClick={() => invia({ tipo: 'ripeti' })} disabled={!stato.futuro.length}>
        Ripeti ({stato.futuro.length})
      </button>
      <ul>
        {stato.presente.map((c) => (
          <li key={c.id}>
            {c.nome} <button type="button" onClick={() => invia({ tipo: 'elimina', id: c.id })}>Elimina</button>
          </li>
        ))}
      </ul>
      <form onSubmit={aggiungi}>
        <input value={nome} onChange={(e) => setNome(e.target.value)} aria-label="Nuovo contatto" />
        <button type="submit">Aggiungi</button>
      </form>
    </section>
  )
}

// La cronologia è una funzione pura: si prova anche senza disegnare niente
const dopoLeModifiche = [
  { tipo: 'aggiungi', contatto: { id: 3, nome: 'Giulia' } },
  { tipo: 'rinomina', id: 2, nome: 'Marco C.' },
  { tipo: 'elimina', id: 1 },
  { tipo: 'annulla' },
  { tipo: 'annulla' },
  { tipo: 'ripeti' },
].reduce(cronologia, iniziale([{ id: 1, nome: 'Anna' }, { id: 2, nome: 'Marco' }]))

export default function Esempio() {
  return <Rubrica statoIniziale={dopoLeModifiche} />
}
```

```uscita
<section><button type="button">Annulla (2)</button><button type="button">Ripeti (1)</button><ul><li>Anna <button type="button">Elimina</button></li><li>Marco C. <button type="button">Elimina</button></li><li>Giulia <button type="button">Elimina</button></li></ul><form><input aria-label="Nuovo contatto" value=""/><button type="submit">Aggiungi</button></form></section>
```

## React: tema chiaro, scuro o automatico {#ui-react-tema-scuro}
tipo: ricetta
cosa: Un tema scelto dall’utente (chiaro, scuro o come il sistema) condiviso con un contesto, ricordato in `localStorage` e applicato con variabili CSS.
cerca: dark mode tema scuro contesto prefers-color-scheme matchMedia useSyncExternalStore color-scheme variabili css
livello: medio
vedi: react.contesto-hook, react.hook-media-query, react.effetto-store-esterno, dom.ricetta-tema-scuro

Il tema si applica dopo il caricamento di React: per evitare un lampo bianco, metti anche un piccolo script in `<head>` che legge `localStorage` e imposta `data-tema` prima che la pagina compaia.

### 1. Seguire il tema del sistema
cosa: `useSyncExternalStore` legge la media query e ridisegna quando cambia; sul server il terzo argomento dà un valore fisso.

```jsx
function iscriviti(avvisa) {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', avvisa)
  return () => media.removeEventListener('change', avvisa)
}
const scuroDiSistema = useSyncExternalStore(iscriviti, () => window.matchMedia(QUERY).matches, () => false)
```

### 2. Combinare scelta e sistema
cosa: Con `auto` comanda il sistema, altrimenti la scelta dell’utente.

```jsx
const tema = scelta === 'auto' ? (scuroDiSistema ? 'scuro' : 'chiaro') : scelta
```

### 3. Applicarlo alla pagina e ricordarlo
cosa: Un effetto mette `data-tema` e `color-scheme` sull’elemento radice; un altro salva la scelta.

```jsx
useEffect(() => {
  document.documentElement.dataset.tema = tema
  document.documentElement.style.colorScheme = tema === 'scuro' ? 'dark' : 'light'
}, [tema])
```

### 4. Condividerlo con un contesto
cosa: Un hook `useTema` legge il contesto e avvisa se manca il fornitore.

```jsx
export function useTema() {
  const valore = useContext(Tema)
  if (!valore) throw new Error('useTema va usato dentro <FornitoreTema>')
  return valore
}
```

### 5. Scrivere i colori come variabili
cosa: Il CSS cambia solo i valori delle variabili: i componenti usano `var(--sfondo)` e non sanno quale tema c’è.

```css
:root { --sfondo: #fff; --testo: #1a1a1a; }
[data-tema=scuro] { --sfondo: #121212; --testo: #eee; }
body { background: var(--sfondo); color: var(--testo); }
```

### Completo

```jsx
import { createContext, useContext, useEffect, useState, useSyncExternalStore } from 'react'

const Tema = createContext(null)
const QUERY = '(prefers-color-scheme: dark)'

function iscriviti(avvisa) {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', avvisa)
  return () => media.removeEventListener('change', avvisa)
}
const sistemaScuro = () => window.matchMedia(QUERY).matches
const sulServer = () => false

function sceltaSalvata() {
  if (typeof window === 'undefined') return 'auto'
  try {
    return localStorage.getItem('tema') ?? 'auto'
  } catch {
    return 'auto'
  }
}

export function FornitoreTema({ children, sceltaIniziale }) {
  const [scelta, setScelta] = useState(() => sceltaIniziale ?? sceltaSalvata())
  const scuroDiSistema = useSyncExternalStore(iscriviti, sistemaScuro, sulServer)
  const tema = scelta === 'auto' ? (scuroDiSistema ? 'scuro' : 'chiaro') : scelta

  useEffect(() => {
    document.documentElement.dataset.tema = tema
    document.documentElement.style.colorScheme = tema === 'scuro' ? 'dark' : 'light'
  }, [tema])

  useEffect(() => {
    try {
      localStorage.setItem('tema', scelta)
    } catch {
      // archivio bloccato: il tema vale solo per questa visita
    }
  }, [scelta])

  return <Tema.Provider value={{ scelta, tema, setScelta }}>{children}</Tema.Provider>
}

export function useTema() {
  const valore = useContext(Tema)
  if (!valore) throw new Error('useTema va usato dentro <FornitoreTema>')
  return valore
}

const SCELTE = [['chiaro', 'Chiaro'], ['scuro', 'Scuro'], ['auto', 'Come il sistema']]

function SceltaTema() {
  const { scelta, tema, setScelta } = useTema()
  return (
    <fieldset>
      <legend>{`Tema (ora ${tema})`}</legend>
      {SCELTE.map(([valore, etichetta]) => (
        <label key={valore}>
          <input type="radio" name="tema" value={valore} checked={scelta === valore} onChange={() => setScelta(valore)} />
          {etichetta}
        </label>
      ))}
    </fieldset>
  )
}

const CSS = `:root { --sfondo: #fff; --testo: #1a1a1a; }
[data-tema=scuro] { --sfondo: #121212; --testo: #eee; }
body { background: var(--sfondo); color: var(--testo); }`

export default function App() {
  return (
    <FornitoreTema sceltaIniziale="scuro">
      <style>{CSS}</style>
      <SceltaTema />
    </FornitoreTema>
  )
}
```

```uscita
<style>:root { --sfondo: #fff; --testo: #1a1a1a; }
[data-tema=scuro] { --sfondo: #121212; --testo: #eee; }
body { background: var(--sfondo); color: var(--testo); }</style><fieldset><legend>Tema (ora scuro)</legend><label><input type="radio" name="tema" value="chiaro"/>Chiaro</label><label><input type="radio" name="tema" checked="" value="scuro"/>Scuro</label><label><input type="radio" name="tema" value="auto"/>Come il sistema</label></fieldset>
```

## HTML e JS: finestra modale accessibile {#ui-modale-accessibile}
tipo: ricetta
cosa: Una conferma con `<dialog>`: si apre con `showModal`, blocca il resto della pagina, chiude con Esc o clic sullo sfondo, restituisce la scelta e riporta il fuoco al pulsante di partenza.
cerca: dialog showModal modal conferma popup esc sfondo returnValue fuoco focus backdrop
livello: base
vedi: html.dialog-modale, html.dialog-clic-fuori, dom.ricetta-modale

`showModal` fa da solo le cose difficili: rende inerte il resto della pagina, tiene il fuoco dentro la finestra e chiude con Esc. Con un `<div>` dovresti scriverle tutte a mano.

### 1. Scrivere la finestra
cosa: `aria-labelledby` dà il nome alla finestra; il `form method="dialog"` la chiude e mette il `value` del pulsante in `returnValue`.

```html
<dialog id="conferma" aria-labelledby="conferma-titolo">
  <form method="dialog">
    <h2 id="conferma-titolo">Eliminare il contatto?</h2>
    <button value="annulla" autofocus>Annulla</button>
    <button value="elimina">Elimina</button>
  </form>
</dialog>
```

### 2. Aprire e aspettare la risposta
cosa: Una funzione che restituisce una Promise rende la finestra comoda come `confirm`, ma senza bloccare la pagina.

```js
function chiediConferma(messaggio, origine) {
  testo.textContent = messaggio
  finestra.showModal()
  return new Promise((risolvi) => {
    finestra.addEventListener('close', () => {
      origine?.focus()
      risolvi(finestra.returnValue || 'annulla')
    }, { once: true })
  })
}
```

### 3. Chiudere con un clic sullo sfondo
cosa: Il clic sullo sfondo arriva al `<dialog>` stesso; per questo il contenuto sta in un `form` che riempie la finestra.

```js
finestra.addEventListener('click', (evento) => {
  if (evento.target === finestra) finestra.close('annulla')
})
```

### 4. Riportare il fuoco
cosa: Alla chiusura il fuoco torna al pulsante che ha aperto la finestra: chi usa la tastiera non perde il segno.

```js
origine?.focus()
```

### Completo

```html prepara
<main id="pagina">
  <h1>Rubrica</h1>
  <button type="button" id="elimina-anna" data-nome="Anna Bianchi">Elimina Anna</button>
  <p id="esito" role="status"></p>
</main>
<dialog id="conferma" aria-labelledby="conferma-titolo" aria-describedby="conferma-testo">
  <form method="dialog">
    <h2 id="conferma-titolo">Eliminare il contatto?</h2>
    <p id="conferma-testo"></p>
    <button value="annulla" autofocus>Annulla</button>
    <button value="elimina">Elimina</button>
  </form>
</dialog>
```

```css prepara
dialog { padding: 0; border: none; border-radius: 8px; }
dialog form { padding: 1.5rem; }
dialog::backdrop { background: rgb(0 0 0 / 0.5); }
```

```js
const finestra = document.querySelector('#conferma')
const testo = document.querySelector('#conferma-testo')
const esito = document.querySelector('#esito')
const pulsante = document.querySelector('#elimina-anna')

function chiediConferma(messaggio, origine) {
  testo.textContent = messaggio
  finestra.returnValue = ''
  finestra.showModal()
  return new Promise((risolvi) => {
    finestra.addEventListener('close', () => {
      origine?.focus()
      risolvi(finestra.returnValue || 'annulla')
    }, { once: true })
  })
}

finestra.addEventListener('click', (evento) => {
  if (evento.target === finestra) finestra.close('annulla')
})

pulsante.addEventListener('click', async () => {
  const scelta = await chiediConferma(`${pulsante.dataset.nome} sparirà dalla rubrica.`, pulsante)
  esito.textContent = scelta === 'elimina' ? 'Contatto eliminato' : 'Nessuna modifica'
})

// Prova senza mani: apro, scelgo, controllo stato e fuoco
async function prova(descrizione, scegli) {
  pulsante.click()
  console.log(`${descrizione} - aperta: ${finestra.open}, modale: ${finestra.matches(':modal')}, fuoco su: ${document.activeElement.textContent}`)
  const chiusa = new Promise((fatto) => finestra.addEventListener('close', () => setTimeout(fatto), { once: true }))
  scegli()
  await chiusa
  console.log(`  scelta: ${finestra.returnValue}, esito: ${esito.textContent}, fuoco su: ${document.activeElement.textContent}`)
}

await prova('Pulsante Elimina', () => finestra.querySelector('[value="elimina"]').click())
await prova('Clic sullo sfondo', () => finestra.dispatchEvent(new MouseEvent('click', { bubbles: true })))
await prova('Pulsante Annulla', () => finestra.querySelector('[value="annulla"]').click())
```

```uscita
Pulsante Elimina - aperta: true, modale: true, fuoco su: Annulla
  scelta: elimina, esito: Contatto eliminato, fuoco su: Elimina Anna
Clic sullo sfondo - aperta: true, modale: true, fuoco su: Annulla
  scelta: annulla, esito: Nessuna modifica, fuoco su: Elimina Anna
Pulsante Annulla - aperta: true, modale: true, fuoco su: Annulla
  scelta: annulla, esito: Nessuna modifica, fuoco su: Elimina Anna
```

## HTML e JS: schede accessibili da tastiera {#ui-schede-accessibili}
tipo: ricetta
cosa: Schede con i ruoli ARIA giusti: una sola raggiungibile con Tab, frecce per spostarsi, Home e Fine, pannello collegato e scheda ricordata nell’indirizzo.
cerca: tabs schede tablist tabpanel aria-selected tabindex frecce tastiera roving hash
livello: base
vedi: dom.ricetta-schede, html.tabindex-meno-uno, html.aria-labelledby

Il «tabindex mobile» tiene nel giro del tasto Tab solo la scheda attiva: con Tab si entra nel gruppo e si passa al pannello, con le frecce si cambia scheda.

### 1. Scrivere il markup con i ruoli
cosa: `tablist` contiene i `tab`; ogni scheda punta al suo pannello con `aria-controls`, ogni pannello alla sua scheda con `aria-labelledby`.

```html
<div role="tablist" aria-label="Rubrica">
  <button role="tab" id="tab-contatti" aria-controls="pannello-contatti" aria-selected="true">Contatti</button>
  <button role="tab" id="tab-gruppi" aria-controls="pannello-gruppi" aria-selected="false" tabindex="-1">Gruppi</button>
</div>
<section role="tabpanel" id="pannello-contatti" aria-labelledby="tab-contatti" tabindex="0">…</section>
```

### 2. Selezionare una scheda
cosa: Si aggiornano insieme `aria-selected`, `tabIndex` e `hidden` dei pannelli.

```js
for (const s of schede) {
  const attiva = s === scheda
  s.setAttribute('aria-selected', String(attiva))
  s.tabIndex = attiva ? 0 : -1
  document.getElementById(s.getAttribute('aria-controls')).hidden = !attiva
}
```

### 3. Spostarsi con le frecce
cosa: Le frecce girano in tondo, Home e Fine vanno agli estremi; gli altri tasti restano liberi.

```js
const n = schede.length
const nuova = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[evento.key]
if (nuova === undefined) return
evento.preventDefault()
seleziona(schede[nuova])
```

### 4. Ricordare la scheda nell’indirizzo
cosa: `history.replaceState` aggiorna il `#` senza creare una voce nella cronologia; all’apertura si riparte da lì.

```js
history.replaceState(null, '', `#${scheda.id}`)
```

### Completo

```html prepara
<div class="schede">
  <div role="tablist" aria-label="Rubrica">
    <button type="button" role="tab" id="tab-contatti" aria-controls="pannello-contatti" aria-selected="true">Contatti</button>
    <button type="button" role="tab" id="tab-gruppi" aria-controls="pannello-gruppi" aria-selected="false" tabindex="-1">Gruppi</button>
    <button type="button" role="tab" id="tab-chiamate" aria-controls="pannello-chiamate" aria-selected="false" tabindex="-1">Chiamate</button>
  </div>
  <section role="tabpanel" id="pannello-contatti" aria-labelledby="tab-contatti" tabindex="0">Anna, Marco, Giulia</section>
  <section role="tabpanel" id="pannello-gruppi" aria-labelledby="tab-gruppi" tabindex="0" hidden>Famiglia, Amici, Lavoro</section>
  <section role="tabpanel" id="pannello-chiamate" aria-labelledby="tab-chiamate" tabindex="0" hidden>7 chiamate</section>
</div>
```

```js
function attivaSchede(lista) {
  const schede = [...lista.querySelectorAll('[role="tab"]')]

  function seleziona(scheda, { fuoco = true } = {}) {
    for (const s of schede) {
      const attiva = s === scheda
      s.setAttribute('aria-selected', String(attiva))
      s.tabIndex = attiva ? 0 : -1
      document.getElementById(s.getAttribute('aria-controls')).hidden = !attiva
    }
    if (fuoco) scheda.focus()
    history.replaceState(null, '', `#${scheda.id}`)
  }

  lista.addEventListener('click', (evento) => {
    const scheda = evento.target.closest('[role="tab"]')
    if (scheda) seleziona(scheda)
  })

  lista.addEventListener('keydown', (evento) => {
    const i = schede.indexOf(document.activeElement)
    if (i < 0) return
    const n = schede.length
    const nuova = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[evento.key]
    if (nuova === undefined) return
    evento.preventDefault()
    seleziona(schede[nuova])
  })

  const daIndirizzo = schede.find((s) => `#${s.id}` === location.hash)
  if (daIndirizzo) seleziona(daIndirizzo, { fuoco: false })
}

const lista = document.querySelector('[role="tablist"]')
attivaSchede(lista)

const stato = (azione) => {
  const attiva = lista.querySelector('[aria-selected="true"]')
  const visibile = document.querySelector('[role="tabpanel"]:not([hidden])')
  const fuoco = document.activeElement.matches('[role="tab"]') ? document.activeElement.textContent : '-'
  console.log(`${azione.padEnd(15)} scheda: ${attiva.textContent.padEnd(9)} pannello: ${visibile.textContent.padEnd(23)} fuoco: ${fuoco.padEnd(9)} ${location.hash || '-'}`)
}
const premi = (tasto) => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: tasto, bubbles: true, cancelable: true }))

stato('All’apertura')
document.querySelector('#tab-gruppi').click()
stato('Clic su Gruppi')
premi('ArrowRight')
stato('Freccia destra')
premi('ArrowRight')
stato('Ancora destra')
premi('End')
stato('Fine')
premi('Home')
stato('Inizio')
console.log('Nel giro del Tab:', [...lista.querySelectorAll('[role="tab"]')].filter((s) => s.tabIndex === 0).map((s) => s.textContent))
```

```uscita
All’apertura    scheda: Contatti  pannello: Anna, Marco, Giulia     fuoco: -         -
Clic su Gruppi  scheda: Gruppi    pannello: Famiglia, Amici, Lavoro fuoco: Gruppi    #tab-gruppi
Freccia destra  scheda: Chiamate  pannello: 7 chiamate              fuoco: Chiamate  #tab-chiamate
Ancora destra   scheda: Contatti  pannello: Anna, Marco, Giulia     fuoco: Contatti  #tab-contatti
Fine            scheda: Chiamate  pannello: 7 chiamate              fuoco: Chiamate  #tab-chiamate
Inizio          scheda: Contatti  pannello: Anna, Marco, Giulia     fuoco: Contatti  #tab-contatti
Nel giro del Tab: ["Contatti"]
```

## HTML e JS: menu a comparsa con l’API popover {#ui-menu-popover}
tipo: ricetta
cosa: Un menu di azioni che si apre da un pulsante con l’attributo `popover`: chiusura con Esc e clic fuori già pronte, più frecce per muoversi fra le voci e fuoco gestito.
cerca: popover popovertarget menu dropdown tendina menuitem toggle aria-expanded frecce
livello: medio
vedi: html.popover, html.aria-expanded, html.popover-js

`popover` mette il menu sopra a tutto il resto (nessun problema di `z-index`), lo chiude con Esc o con un clic fuori e ne chiude uno alla volta. Il JavaScript serve solo per la tastiera e per la scelta.

### 1. Collegare pulsante e menu
cosa: `popovertarget` apre e chiude il menu con un clic, senza JavaScript.

```html
<button type="button" id="apri-menu" popovertarget="menu-azioni" aria-haspopup="menu">Azioni</button>
<div id="menu-azioni" popover role="menu" aria-labelledby="apri-menu">
  <button type="button" role="menuitem" data-azione="modifica">Modifica</button>
</div>
```

### 2. Reagire all’apertura e alla chiusura
cosa: L’evento `toggle` dice in `newState` se il menu si è aperto o chiuso; all’apertura il fuoco va sulla prima voce.

```js
menu.addEventListener('toggle', (evento) => {
  apri.setAttribute('aria-expanded', String(evento.newState === 'open'))
  if (evento.newState === 'open') voci[0].focus()
})
```

### 3. Muoversi con le frecce
cosa: Su e giù girano fra le voci, Home e Fine vanno agli estremi.

```js
const i = voci.indexOf(document.activeElement)
const nuova = { ArrowDown: (i + 1) % voci.length, ArrowUp: (i - 1 + voci.length) % voci.length, Home: 0, End: voci.length - 1 }[evento.key]
```

### 4. Scegliere e chiudere
cosa: Dopo la scelta `hidePopover()` chiude il menu e il fuoco torna al pulsante.

```js
esito.textContent = `Scelto: ${voce.dataset.azione}`
menu.hidePopover()
apri.focus()
```

### Completo

```html prepara
<button type="button" id="apri-menu" popovertarget="menu-azioni" aria-haspopup="menu" aria-expanded="false">Azioni</button>
<div id="menu-azioni" popover role="menu" aria-labelledby="apri-menu">
  <button type="button" role="menuitem" data-azione="modifica">Modifica</button>
  <button type="button" role="menuitem" data-azione="duplica">Duplica</button>
  <button type="button" role="menuitem" data-azione="elimina">Elimina</button>
</div>
<p id="esito" role="status"></p>
```

```css prepara
#menu-azioni { margin: 0; padding: 0.25rem; border: 1px solid #ccc; border-radius: 6px; }
#menu-azioni button { display: block; width: 100%; text-align: left; }
```

```js
const apri = document.querySelector('#apri-menu')
const menu = document.querySelector('#menu-azioni')
const esito = document.querySelector('#esito')
const voci = [...menu.querySelectorAll('[role="menuitem"]')]

menu.addEventListener('toggle', (evento) => {
  apri.setAttribute('aria-expanded', String(evento.newState === 'open'))
  if (evento.newState === 'open') voci[0].focus()
})

menu.addEventListener('keydown', (evento) => {
  const i = voci.indexOf(document.activeElement)
  const n = voci.length
  const nuova = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[evento.key]
  if (nuova === undefined) return
  evento.preventDefault()
  voci[nuova].focus()
})

menu.addEventListener('click', (evento) => {
  const voce = evento.target.closest('[role="menuitem"]')
  if (!voce) return
  esito.textContent = `Scelto: ${voce.dataset.azione}`
  menu.hidePopover()
  apri.focus()
})

// Prova senza mani
const cambio = () => new Promise((fatto) => menu.addEventListener('toggle', () => setTimeout(fatto), { once: true }))
const premi = (tasto) => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: tasto, bubbles: true, cancelable: true }))
const stato = (quando) => console.log(`${quando.padEnd(20)} aperto: ${menu.matches(':popover-open')}, aria-expanded: ${apri.getAttribute('aria-expanded')}, fuoco: ${document.activeElement.textContent}`)

let atteso = cambio()
apri.click()
await atteso
stato('Clic sul pulsante')
premi('ArrowDown')
premi('ArrowDown')
stato('Due frecce giù')
premi('ArrowDown')
stato('Ancora giù')
premi('End')
stato('Fine')
atteso = cambio()
document.activeElement.click()
await atteso
stato('Scelta Elimina')
console.log(esito.textContent)

atteso = cambio()
apri.click()
await atteso
atteso = cambio()
apri.click()
await atteso
stato('Aperto e richiuso')
```

```uscita
Clic sul pulsante    aperto: true, aria-expanded: true, fuoco: Modifica
Due frecce giù       aperto: true, aria-expanded: true, fuoco: Elimina
Ancora giù           aperto: true, aria-expanded: true, fuoco: Modifica
Fine                 aperto: true, aria-expanded: true, fuoco: Elimina
Scelta Elimina       aperto: false, aria-expanded: false, fuoco: Azioni
Scelto: elimina
Aperto e richiuso    aperto: false, aria-expanded: false, fuoco: Azioni
```

## HTML e JS: notifiche temporanee {#ui-notifiche-toast}
tipo: ricetta
cosa: Messaggi a comparsa (toast) che spariscono da soli, si fermano quando il mouse o il fuoco ci passano sopra, si chiudono con un pulsante e vengono letti dai lettori di schermo.
cerca: toast snackbar notifica avviso aria-live role status timer pausa hover messaggio temporaneo
livello: base
vedi: html.aria-live, js.set-timeout

La regione `aria-live` deve esistere nella pagina **prima** dei messaggi: un contenitore creato insieme al primo messaggio spesso non viene annunciato.

### 1. Preparare la regione annunciata
cosa: `role="status"` equivale a `aria-live="polite"`: il lettore di schermo legge i messaggi nuovi quando ha finito la frase in corso.

```html
<div id="notifiche" role="status" aria-live="polite"></div>
```

### 2. Creare un messaggio senza innerHTML
cosa: Il testo va in `textContent`: un messaggio che contiene `<` o `&` non può iniettare HTML nella pagina.

```js
const messaggio = document.createElement('span')
messaggio.textContent = testo
toast.append(messaggio, chiudi)
```

### 3. Farlo sparire, con pausa
cosa: Il timer si ferma quando il mouse o il fuoco entrano e riparte con il tempo che restava.

```js
const avvia = () => { inizio = Date.now(); timer = setTimeout(togli, restante) }
const pausa = () => { clearTimeout(timer); restante -= Date.now() - inizio }
toast.addEventListener('mouseenter', pausa)
toast.addEventListener('mouseleave', avvia)
```

### 4. Limitare quanti ne restano
cosa: Oltre il massimo si toglie il più vecchio, così lo schermo non si riempie.

```js
while (contenitore.children.length > massimo) contenitore.firstElementChild.remove()
```

### Completo

```html prepara
<div id="notifiche" role="status" aria-live="polite"></div>
```

```css prepara
#notifiche { position: fixed; bottom: 1rem; right: 1rem; display: grid; gap: 0.5rem; }
.toast { padding: 0.5rem 1rem; border-radius: 6px; background: #333; color: #fff; }
.toast-errore { background: #a00; }
```

```js
function creaNotifiche(contenitore, { durata = 4000, massimo = 3 } = {}) {
  return function notifica(testo, { tipo = 'info', durata: quanto = durata } = {}) {
    const toast = document.createElement('div')
    toast.className = `toast toast-${tipo}`
    const messaggio = document.createElement('span')
    messaggio.textContent = testo
    const chiudi = document.createElement('button')
    chiudi.type = 'button'
    chiudi.textContent = '×'
    chiudi.setAttribute('aria-label', 'Chiudi notifica')
    toast.append(messaggio, chiudi)
    contenitore.append(toast)
    while (contenitore.children.length > massimo) contenitore.firstElementChild.remove()

    let timer, inizio, restante = quanto
    const togli = () => { clearTimeout(timer); toast.remove() }
    const avvia = () => { inizio = Date.now(); timer = setTimeout(togli, restante) }
    const pausa = () => { clearTimeout(timer); restante -= Date.now() - inizio }
    toast.addEventListener('mouseenter', pausa)
    toast.addEventListener('mouseleave', avvia)
    toast.addEventListener('focusin', pausa)
    toast.addEventListener('focusout', avvia)
    chiudi.addEventListener('click', togli)
    avvia()
    return toast
  }
}

const contenitore = document.querySelector('#notifiche')
const notifica = creaNotifiche(contenitore, { durata: 200, massimo: 3 })
const attendi = (ms) => new Promise((fatto) => setTimeout(fatto, ms))
const visibili = () => [...contenitore.querySelectorAll('span')].map((s) => s.textContent).join(' | ') || '(nessuna)'

notifica('Anna aggiunta')
notifica('Marco modificato')
notifica('Giulia eliminata')
notifica('Salvataggio non riuscito', { tipo: 'errore', durata: 400 })
console.log('Subito:', visibili())

contenitore.querySelector('.toast').querySelector('button').click()
console.log('Chiusa la prima:', visibili())

const ferma = notifica('<b>Luca</b> & co. aggiunti')
ferma.dispatchEvent(new MouseEvent('mouseenter'))
await attendi(300)
console.log('Dopo 300 ms:', visibili())
ferma.dispatchEvent(new MouseEvent('mouseleave'))
await attendi(250)
console.log('Dopo altri 250 ms:', visibili())
console.log('HTML iniettato:', contenitore.querySelector('b') !== null)
```

```uscita
Subito: Marco modificato | Giulia eliminata | Salvataggio non riuscito
Chiusa la prima: Giulia eliminata | Salvataggio non riuscito
Dopo 300 ms: Salvataggio non riuscito | <b>Luca</b> & co. aggiunti
Dopo altri 250 ms: (nessuna)
HTML iniettato: false
```

## HTML e JS: validare un modulo con i vincoli HTML {#ui-validazione-nativa}
tipo: ricetta
cosa: Usare `required`, `type`, `pattern` e la Constraint Validation API per controllare un modulo, con messaggi in italiano sotto i campi, regole in più con `setCustomValidity` e fuoco sul primo errore.
cerca: constraint validation validity checkValidity setCustomValidity required pattern novalidate messaggi errore aria-invalid
livello: base
vedi: dom.form-validity, dom.form-custom-validity, html.validazione-pattern, dom.ricetta-validazione-form

Due trappole: `required` accetta un valore fatto di soli spazi, e `minlength`/`maxlength` si controllano solo dopo una modifica fatta dall’utente, non quando il valore arriva da JavaScript. Per queste regole usa `setCustomValidity`.

### 1. Dichiarare le regole nel markup
cosa: `novalidate` spegne i fumetti del browser ma lascia attivi i controlli, che leggi da JavaScript.

```html
<form id="modulo" novalidate>
  <input id="email" name="email" type="email" required aria-describedby="email-errore">
  <span id="email-errore"></span>
</form>
```

### 2. Tradurre lo stato di validità in un messaggio
cosa: `campo.validity` ha un indicatore per ogni tipo di errore; si sceglie il messaggio del primo vero.

```js
const MESSAGGI = { valueMissing: 'Campo obbligatorio', typeMismatch: 'Formato non valido', patternMismatch: 'Usa il formato 333 000 0000' }
function messaggio(campo) {
  if (campo.validity.customError) return campo.validationMessage
  return Object.entries(MESSAGGI).find(([stato]) => campo.validity[stato])?.[1] ?? ''
}
```

### 3. Aggiungere regole proprie
cosa: `setCustomValidity` con un testo rende il campo non valido; con la stringa vuota lo rende di nuovo valido.

```js
nome.setCustomValidity(nome.value.trim().length < 2 ? 'Almeno 2 lettere, spazi esclusi' : '')
```

### 4. Mostrare gli errori e portare il fuoco
cosa: All’invio si controllano tutti i campi; il primo sbagliato riceve il fuoco, così chi usa la tastiera ci arriva subito.

```js
const sbagliati = campi.filter((c) => !mostra(c))
if (sbagliati.length) sbagliati[0].focus()
```

### Completo

```html prepara
<form id="modulo" novalidate>
  <label for="nome">Nome</label>
  <input id="nome" name="nome" required aria-describedby="nome-errore">
  <span id="nome-errore" class="errore"></span>
  <label for="email">Email</label>
  <input id="email" name="email" type="email" required aria-describedby="email-errore">
  <span id="email-errore" class="errore"></span>
  <label for="telefono">Telefono</label>
  <input id="telefono" name="telefono" type="tel" pattern="3\d{2} ?\d{3} ?\d{4}" aria-describedby="telefono-errore">
  <span id="telefono-errore" class="errore"></span>
  <label for="nato">Nato il</label>
  <input id="nato" name="nato" type="date" aria-describedby="nato-errore">
  <span id="nato-errore" class="errore"></span>
  <button>Salva</button>
</form>
```

```js
const modulo = document.querySelector('#modulo')
const MESSAGGI = {
  valueMissing: 'Campo obbligatorio',
  typeMismatch: 'Formato non valido',
  patternMismatch: 'Usa il formato 333 000 0000',
  badInput: 'Valore non riconosciuto',
}

function messaggio(campo) {
  if (campo.validity.customError) return campo.validationMessage
  return Object.entries(MESSAGGI).find(([stato]) => campo.validity[stato])?.[1] ?? ''
}

function regoleInPiu() {
  const { nome, nato } = modulo.elements
  const pulito = nome.value.trim()
  nome.setCustomValidity(pulito && pulito.length < 2 ? 'Almeno 2 lettere' : !pulito && nome.value ? 'Solo spazi non valgono' : '')
  const oggi = new Date().toISOString().slice(0, 10)
  nato.setCustomValidity(nato.value > oggi ? 'La data non può essere nel futuro' : '')
}

function mostra(campo) {
  const testo = messaggio(campo)
  if (testo) campo.setAttribute('aria-invalid', 'true')
  else campo.removeAttribute('aria-invalid')
  document.getElementById(`${campo.id}-errore`).textContent = testo
  return !testo
}

modulo.addEventListener('focusout', (evento) => {
  if (!evento.target.matches('input')) return
  regoleInPiu()
  mostra(evento.target)
})

modulo.addEventListener('submit', (evento) => {
  evento.preventDefault()
  regoleInPiu()
  const campi = [...modulo.elements].filter((el) => el.willValidate && el.matches('input'))
  const sbagliati = campi.filter((c) => !mostra(c))
  if (sbagliati.length) {
    sbagliati[0].focus()
    console.log('Errori:', sbagliati.map((c) => `${c.name} (${messaggio(c)})`).join(', '))
    console.log('Fuoco su:', document.activeElement.id)
    return
  }
  console.log('Inviato:', JSON.stringify(Object.fromEntries(new FormData(modulo))))
})

// Prova: tre tentativi con dati diversi
const tentativi = [
  { nome: '   ', email: '', telefono: '', nato: '' },
  { nome: 'A', email: 'anna@', telefono: '06 1234', nato: '2999-01-01' },
  { nome: 'Anna', email: 'anna@example.com', telefono: '333 000 0101', nato: '1990-05-12' },
]
for (const valori of tentativi) {
  for (const [nome, valore] of Object.entries(valori)) modulo.elements[nome].value = valore
  modulo.requestSubmit()
}
```

```uscita
Errori: nome (Solo spazi non valgono), email (Campo obbligatorio)
Fuoco su: nome
Errori: nome (Almeno 2 lettere), email (Formato non valido), telefono (Usa il formato 333 000 0000), nato (La data non può essere nel futuro)
Fuoco su: nome
Inviato: {"nome":"Anna","email":"anna@example.com","telefono":"333 000 0101","nato":"1990-05-12"}
```

## HTML e JS: casella con suggerimenti accessibile {#ui-autocompletamento}
tipo: ricetta
cosa: Una casella che propone i contatti mentre scrivi: elenco filtrato con ritardo, parte trovata evidenziata, frecce e Invio per scegliere, Esc per chiudere, ruoli ARIA del combobox.
cerca: autocomplete combobox listbox suggerimenti typeahead aria-activedescendant debounce mark tastiera
livello: avanzato
vedi: dom.ricetta-debounce, html.aria-expanded

Con `aria-activedescendant` il fuoco resta sempre nella casella mentre l’opzione evidenziata cambia: puoi continuare a scrivere e il lettore di schermo annuncia comunque l’opzione attiva.

### 1. Dichiarare il combobox
cosa: La casella ha `role="combobox"` e punta all’elenco con `aria-controls`; `aria-expanded` dice se l’elenco è aperto.

```html
<input id="cerca-contatto" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="suggerimenti" autocomplete="off">
<ul id="suggerimenti" role="listbox" hidden></ul>
```

### 2. Filtrare con un piccolo ritardo
cosa: Si aspetta che l’utente smetta di scrivere per 150 ms prima di cercare: utile quando i suggerimenti arrivano da un server.

```js
campo.addEventListener('input', () => {
  clearTimeout(timer)
  timer = setTimeout(() => mostra(campo.value), 150)
})
```

### 3. Evidenziare la parte trovata
cosa: Il nome si divide in tre pezzi e quello centrale va in un `mark`; niente `innerHTML`, quindi niente HTML iniettato.

```js
const inizio = normalizza(nome).indexOf(cercato)
voce.append(nome.slice(0, inizio), Object.assign(document.createElement('mark'), { textContent: nome.slice(inizio, inizio + cercato.length) }), nome.slice(inizio + cercato.length))
```

### 4. Muoversi con le frecce e scegliere con Invio
cosa: L’opzione attiva ha `aria-selected="true"` e il suo id va in `aria-activedescendant` della casella.

```js
function evidenzia(i) {
  attivo = i
  for (const [j, voce] of [...lista.children].entries()) voce.setAttribute('aria-selected', String(j === i))
  campo.setAttribute('aria-activedescendant', `suggerimento-${i}`)
}
```

### 5. Scegliere con il mouse senza perdere il fuoco
cosa: Su `mousedown` si chiama `preventDefault`: la casella non perde il fuoco e l’elenco non si chiude prima del clic.

```js
voce.addEventListener('mousedown', (evento) => {
  evento.preventDefault()
  scegli(i)
})
```

### Completo

```html prepara
<label for="cerca-contatto">Contatto</label>
<input id="cerca-contatto" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="suggerimenti" autocomplete="off">
<ul id="suggerimenti" role="listbox" aria-label="Suggerimenti" hidden></ul>
<p id="scelto" role="status"></p>
```

```js
const CONTATTI = ['Anna Bianchi', 'Marco Conti', 'Giulia Amato', 'Luca Ferri', 'Sara Bruni', 'Paolo Galli', 'Elena Costa', 'Davide Marini']
const campo = document.querySelector('#cerca-contatto')
const lista = document.querySelector('#suggerimenti')
const scelto = document.querySelector('#scelto')
let suggerimenti = [], attivo = -1, timer

const normalizza = (testo) => testo.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

function chiudi() {
  lista.hidden = true
  campo.setAttribute('aria-expanded', 'false')
  campo.removeAttribute('aria-activedescendant')
  attivo = -1
}

function scegli(i) {
  campo.value = suggerimenti[i]
  scelto.textContent = `Scelto: ${suggerimenti[i]}`
  chiudi()
}

function evidenzia(i) {
  attivo = i
  for (const [j, voce] of [...lista.children].entries()) voce.setAttribute('aria-selected', String(j === i))
  campo.setAttribute('aria-activedescendant', `suggerimento-${i}`)
}

function mostra(testo) {
  const cercato = normalizza(testo.trim())
  suggerimenti = cercato ? CONTATTI.filter((n) => normalizza(n).includes(cercato)).slice(0, 5) : []
  lista.replaceChildren(...suggerimenti.map((nome, i) => {
    const voce = document.createElement('li')
    voce.id = `suggerimento-${i}`
    voce.setAttribute('role', 'option')
    voce.setAttribute('aria-selected', 'false')
    const inizio = normalizza(nome).indexOf(cercato)
    const trovato = Object.assign(document.createElement('mark'), { textContent: nome.slice(inizio, inizio + cercato.length) })
    voce.append(nome.slice(0, inizio), trovato, nome.slice(inizio + cercato.length))
    voce.addEventListener('mousedown', (evento) => {
      evento.preventDefault()
      scegli(i)
    })
    return voce
  }))
  if (!suggerimenti.length) return chiudi()
  attivo = -1
  lista.hidden = false
  campo.setAttribute('aria-expanded', 'true')
  campo.removeAttribute('aria-activedescendant')
}

campo.addEventListener('input', () => {
  clearTimeout(timer)
  timer = setTimeout(() => mostra(campo.value), 150)
})

campo.addEventListener('keydown', (evento) => {
  if (evento.key === 'ArrowDown') {
    evento.preventDefault()
    if (lista.hidden) mostra(campo.value)
    else evidenzia((attivo + 1) % suggerimenti.length)
  } else if (evento.key === 'ArrowUp' && !lista.hidden) {
    evento.preventDefault()
    evidenzia(attivo <= 0 ? suggerimenti.length - 1 : attivo - 1)
  } else if (evento.key === 'Enter' && attivo >= 0) {
    evento.preventDefault()
    scegli(attivo)
  } else if (evento.key === 'Escape') chiudi()
})
campo.addEventListener('blur', chiudi)

// Prova senza mani
const attendi = (ms) => new Promise((fatto) => setTimeout(fatto, ms))
const scrivi = async (testo) => { campo.value = testo; campo.dispatchEvent(new Event('input')); await attendi(200) }
const premi = (tasto) => campo.dispatchEvent(new KeyboardEvent('keydown', { key: tasto, bubbles: true, cancelable: true }))
const stato = (quando) => {
  const voci = lista.hidden ? '(chiuso)' : [...lista.children].map((v) => (v.getAttribute('aria-selected') === 'true' ? `[${v.textContent}]` : v.textContent)).join(', ')
  console.log(`${quando.padEnd(14)} expanded=${campo.getAttribute('aria-expanded')} attiva=${campo.getAttribute('aria-activedescendant') ?? '-'} ${voci}`)
}

await scrivi('ar')
stato('Scritto «ar»')
console.log('Prima voce:', lista.firstElementChild.innerHTML)
premi('ArrowDown')
premi('ArrowDown')
stato('Giù due volte')
premi('ArrowUp')
premi('ArrowUp')
stato('Su due volte')
premi('Enter')
stato('Invio')
console.log(scelto.textContent, '- nella casella:', campo.value)
await scrivi('zzz')
stato('Scritto «zzz»')
await scrivi('ELE')
premi('Escape')
stato('Esc')
```

```uscita
Scritto «ar»   expanded=true attiva=- Marco Conti, Sara Bruni, Davide Marini
Prima voce: M<mark>ar</mark>co Conti
Giù due volte  expanded=true attiva=suggerimento-1 Marco Conti, [Sara Bruni], Davide Marini
Su due volte   expanded=true attiva=suggerimento-2 Marco Conti, Sara Bruni, [Davide Marini]
Invio          expanded=false attiva=- (chiuso)
Scelto: Davide Marini - nella casella: Davide Marini
Scritto «zzz»  expanded=false attiva=- (chiuso)
Esc            expanded=false attiva=- (chiuso)
```
