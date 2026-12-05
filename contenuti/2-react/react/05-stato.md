---
argomento: stato
titolo: Stato
intro: Dati che cambiano nel tempo e fanno ridisegnare il componente: useState e le sue regole.
---

## Creare una variabile di stato {#stato-crea}
sintassi: const [valore, setValore] = useState(iniziale)
cosa: `useState` conserva un valore tra un disegno e l’altro e restituisce anche la funzione per cambiarlo.
cerca: useState hook variabile stato iniziale coppia array destrutturazione
concetto: web.stato
livello: base
vedi: react.stato-cambia

Il valore iniziale conta solo al primo disegno.

```jsx
import { useState } from 'react'

export default function Contatore() {
  const [n, setN] = useState(0)
  return <button onClick={() => setN(n + 1)}>Premuto {n} volte</button>
}
```

## Cambiare lo stato con un nuovo valore {#stato-cambia}
sintassi: setValore(nuovoValore)
cosa: Chiamare la funzione di stato sostituisce il valore e chiede a React di ridisegnare il componente.
cerca: setState set aggiornare cambiare valore ridisegnare render setter
concetto: web.aggiorna-stato
livello: base

Se il nuovo valore è uguale al vecchio, React salta il nuovo disegno.

```jsx
import { useState } from 'react'

export default function Gruppo() {
  const [gruppo, setGruppo] = useState('Amici')
  return (
    <>
      <button onClick={() => setGruppo('Famiglia')}>Famiglia</button>
      <button onClick={() => setGruppo('Lavoro')}>Lavoro</button>
      <p>Gruppo: {gruppo}</p>
    </>
  )
}
```

## Calcolare il nuovo stato dal precedente {#stato-funzionale}
sintassi: setValore((prima) => nuovo)
cosa: Quando il nuovo valore dipende dal vecchio, passa una funzione: React le consegna sempre il valore più recente.
cerca: aggiornamento funzionale updater prev precedente incrementare callback stale
livello: base
vedi: react.stato-batch

```jsx
import { useState } from 'react'

export default function Contatore() {
  const [n, setN] = useState(0)
  return (
    <button onClick={() => setN((prima) => prima + 1)}>
      Premuto {n} volte
    </button>
  )
}
```

## Più aggiornamenti nello stesso gestore {#stato-batch}
cosa: React raggruppa gli aggiornamenti di un gestore. Con `setA(a + 1)` ripetuto sale di uno solo; con la funzione sale di tanti quanti sono.
cerca: batching raggruppare tre volte incremento doppio setState stesso evento
livello: medio
vedi: react.stato-funzionale

```jsx
import { useState } from 'react'

export default function Doppio() {
  const [a, setA] = useState(0)
  const [b, setB] = useState(0)
  function premi() {
    setA(a + 1)
    setA(a + 1) // a sale di 1
    setB((prima) => prima + 1)
    setB((prima) => prima + 1) // b sale di 2
  }
  return <button onClick={premi}>a = {a}, b = {b}</button>
}
```

## Lo stato è una fotografia del disegno {#stato-fotografia}
cosa: Dopo `setN` la variabile `n` non cambia nel gestore in corso: il nuovo valore arriva al disegno successivo.
cerca: stato vecchio console.log valore prima asincrono snapshot non aggiornato
livello: medio

Se ti serve il valore nuovo subito, calcolalo in una variabile e usalo due volte.

```jsx
import { useState } from 'react'

export default function Foto() {
  const [n, setN] = useState(0)
  function premi() {
    const nuovo = n + 1
    setN(nuovo)
    console.log(n, nuovo) // 0 1 al primo clic
  }
  return <button onClick={premi}>{n}</button>
}
```

## Calcolare lo stato iniziale una volta sola {#stato-iniziale-pigro}
sintassi: useState(() => calcolo())
cosa: Passa a `useState` una funzione senza chiamarla: React la esegue solo al primo disegno e non a ogni disegno.
cerca: lazy initial inizializzatore pigro costoso funzione iniziale calcolo pesante
livello: medio

Con `useState(creaElenco())` il calcolo si ripete a ogni disegno, anche se il risultato viene ignorato.

```jsx
import { useState } from 'react'

function creaElenco() {
  return Array.from({ length: 1000 }, (_, i) => `Contatto ${i + 1}`)
}

export default function Elenco() {
  const [nomi, setNomi] = useState(creaElenco)
  return <button onClick={() => setNomi([])}>{nomi.length} contatti</button>
}
```

## Alternare un valore vero o falso {#stato-booleano}
sintassi: setAperto((prima) => !prima)
cosa: Per un interruttore inverti il valore precedente: con la forma funzionale non sbagli anche con clic ravvicinati.
cerca: toggle booleano true false negazione interruttore on off
livello: base

```jsx
import { useState } from 'react'

export default function Interruttore() {
  const [acceso, setAcceso] = useState(false)
  return (
    <button onClick={() => setAcceso((prima) => !prima)}>
      {acceso ? 'Acceso' : 'Spento'}
    </button>
  )
}
```

## Aggiornare un oggetto senza mutarlo {#stato-oggetto}
sintassi: setOggetto({ ...oggetto, campo: nuovo })
cosa: Crea una copia con lo spread e cambia solo il campo desiderato; l’oggetto vecchio resta intatto.
cerca: oggetto spread immutabile copia mutare campo proprietà object assign
livello: base
vedi: react.stato-oggetto-annidato

Scrivere `contatto.citta = 'Milano'` modifica l’oggetto ma React non se ne accorge e non ridisegna.

```jsx
import { useState } from 'react'

export default function Scheda() {
  const [contatto, setContatto] = useState({ nome: 'Anna', citta: 'Roma' })
  return (
    <>
      <p>{contatto.nome}, {contatto.citta}</p>
      <button onClick={() => setContatto({ ...contatto, citta: 'Milano' })}>Trasferisci</button>
    </>
  )
}
```

## Aggiornare un oggetto annidato {#stato-oggetto-annidato}
cosa: Ogni livello attraversato va copiato: lo spread copia solo il primo, quindi serve uno spread per ogni livello.
cerca: nested annidato profondo copia spread livelli oggetto dentro oggetto
livello: medio

Se l’annidamento si complica, appiattisci lo stato in più variabili.

```jsx
import { useState } from 'react'

export default function Indirizzo() {
  const [c, setC] = useState({ nome: 'Anna', indirizzo: { via: 'Via Roma', civico: 1 } })
  function cambiaVia() {
    setC({ ...c, indirizzo: { ...c.indirizzo, via: 'Via Milano' } })
  }
  return <button onClick={cambiaVia}>{c.indirizzo.via} {c.indirizzo.civico}</button>
}
```

## Aggiungere un elemento a un array {#stato-array-aggiungi}
sintassi: setElenco([...elenco, nuovo])
cosa: Non usare `push`: costruisci un array nuovo con lo spread, aggiungendo in fondo o all’inizio.
cerca: array aggiungere push spread append prepend inserire elemento immutabile
livello: base

Per mettere il nuovo elemento all’inizio scrivi `[nuovo, ...elenco]`.

```jsx
import { useState } from 'react'

export default function Elenco() {
  const [nomi, setNomi] = useState(['Anna', 'Marco'])
  return (
    <>
      <ul>{nomi.map((n) => <li key={n}>{n}</li>)}</ul>
      <button onClick={() => setNomi([...nomi, 'Giulia'])}>Aggiungi Giulia</button>
    </>
  )
}
```

## Togliere un elemento da un array {#stato-array-rimuovi}
sintassi: setElenco(elenco.filter((x) => x.id !== id))
cosa: `filter` restituisce un array nuovo senza gli elementi che non superano il test: non usare `splice`.
cerca: array rimuovere eliminare filter splice delete togliere immutabile
livello: base

```jsx
import { useState } from 'react'

export default function Elenco() {
  const [contatti, setContatti] = useState([{ id: 1, nome: 'Anna' }, { id: 2, nome: 'Marco' }])
  const elimina = (id) => setContatti(contatti.filter((c) => c.id !== id))
  return (
    <ul>
      {contatti.map((c) => <li key={c.id}>{c.nome} <button onClick={() => elimina(c.id)}>x</button></li>)}
    </ul>
  )
}
```

## Modificare un elemento di un array {#stato-array-modifica}
sintassi: setElenco(elenco.map((x) => x.id === id ? { ...x, campo } : x))
cosa: `map` restituisce un array nuovo in cui solo l’elemento scelto è sostituito da una copia modificata.
cerca: array aggiornare elemento map indice id cambiare campo oggetto lista
livello: base

```jsx
import { useState } from 'react'

export default function Preferiti() {
  const [contatti, setContatti] = useState([{ id: 1, nome: 'Anna', preferito: false }])
  const cambia = (id) =>
    setContatti(contatti.map((c) => (c.id === id ? { ...c, preferito: !c.preferito } : c)))
  return (
    <ul>
      {contatti.map((c) => (
        <li key={c.id}>{c.nome} <button onClick={() => cambia(c.id)}>{c.preferito ? 'Sì' : 'No'}</button></li>
      ))}
    </ul>
  )
}
```

## Inserire un elemento in una posizione {#stato-array-inserisci}
sintassi: [...elenco.slice(0, i), nuovo, ...elenco.slice(i)]
cosa: Spezza l’array nel punto scelto con `slice` e riunisci le due parti con il nuovo elemento in mezzo.
cerca: insert inserire posizione slice indice metà splice array
livello: medio

```jsx
import { useState } from 'react'

export default function Elenco() {
  const [nomi, setNomi] = useState(['Anna', 'Marco', 'Luca'])
  function inserisci() {
    setNomi([...nomi.slice(0, 1), 'Giulia', ...nomi.slice(1)])
  }
  return (
    <>
      <p>{nomi.join(', ')}</p>
      <button onClick={inserisci}>Inserisci al secondo posto</button>
    </>
  )
}
```

## Ordinare un array nello stato {#stato-array-ordina}
sintassi: setElenco([...elenco].sort(confronto))
cosa: `sort` modifica l’array su cui lavora: ordina una copia, oppure calcola l’ordine durante il disegno.
cerca: sort ordinare array copia reverse localeCompare mutazione ordinamento
livello: medio

Meglio ancora: tieni nello stato solo il criterio e ordina la lista durante il disegno.

```jsx
import { useState } from 'react'

export default function Elenco() {
  const [nomi, setNomi] = useState(['Marco', 'Anna', 'Giulia'])
  const ordina = () => setNomi([...nomi].sort((a, b) => a.localeCompare(b)))
  return (
    <>
      <p>{nomi.join(', ')}</p>
      <button onClick={ordina}>Ordina A-Z</button>
    </>
  )
}
```

## Calcolare un valore dallo stato senza salvarlo {#stato-derivato}
cosa: Un dato che si ricava da altri (totale, elenco filtrato, conteggio) non ha bisogno di uno stato: calcolalo nel disegno.
cerca: derived stato derivato calcolare ridondante duplicato totale filtro sincronizzare
concetto: web.stato-derivato
livello: base
vedi: react.effetto-quando-no

Salvare anche il risultato obbliga a tenerlo allineato, e prima o poi si disallinea.

```jsx
import { useState } from 'react'

export default function Totale() {
  const [quanti, setQuanti] = useState(2)
  const totale = 10 * quanti
  return (
    <>
      <input type="number" value={quanti} onChange={(e) => setQuanti(Number(e.target.value))} />
      <p>Totale: {totale} euro</p>
    </>
  )
}
```

## Non copiare una prop nello stato {#stato-no-copia-prop}
cosa: `useState(prop)` salva solo il valore del primo disegno: se la prop cambia, la copia resta vecchia. Leggi la prop direttamente.
cerca: prop copia stato duplicato sincronizzazione valore iniziale obsoleto
livello: medio
vedi: react.stato-key-azzera

La copia ha senso solo se la prop è un valore iniziale: chiamala `nomeIniziale`.

```jsx
function Titolo({ nome }) {
  // Sbagliato: const [copia] = useState(nome) resta sempre il primo nome
  return <h2>{nome.toUpperCase()}</h2>
}

export default function App() {
  return <Titolo nome="Anna" />
}
```

## Sollevare lo stato nel genitore {#stato-solleva}
cosa: Quando due componenti devono vedere lo stesso dato, spostalo nel genitore comune e passa valore e funzione con le props.
cerca: lifting state up sollevare genitore comune fratelli condividere dato props
concetto: web.solleva-stato
livello: base
vedi: react.props-funzione

```jsx
import { useState } from 'react'

function Campo({ testo, alCambio }) {
  return <input value={testo} onChange={(e) => alCambio(e.target.value)} />
}

export default function App() {
  const [testo, setTesto] = useState('')
  return (
    <>
      <Campo testo={testo} alCambio={setTesto} />
      <p>Anteprima: {testo}</p>
    </>
  )
}
```

## Salvare l’id scelto, non l’oggetto {#stato-id-selezione}
cosa: Per ricordare quale elemento è selezionato tieni nello stato il suo id e ricava l’oggetto dall’elenco: così non diventa mai obsoleto.
cerca: selezione id selezionato find elemento corrente copia oggetto elenco dettaglio
livello: medio

Se salvi l’oggetto intero, dopo una modifica dell’elenco la selezione mostra ancora i dati vecchi.

```jsx
import { useState } from 'react'

const contatti = [{ id: 1, nome: 'Anna' }, { id: 2, nome: 'Marco' }]

export default function Dettaglio() {
  const [idScelto, setIdScelto] = useState(1)
  const scelto = contatti.find((c) => c.id === idScelto)
  return (
    <>
      {contatti.map((c) => <button key={c.id} onClick={() => setIdScelto(c.id)}>{c.nome}</button>)}
      <p>Scelto: {scelto.nome}</p>
    </>
  )
}
```

## Azzerare lo stato con una key diversa {#stato-key-azzera}
sintassi: <Modulo key={contatto.id} />
cosa: Cambiando la `key` React butta via il componente e ne crea uno nuovo, con lo stato iniziale.
cerca: reset key rimontare azzerare stato cambio contatto modulo ricominciare
livello: medio

È il modo più semplice per far ricominciare un modulo quando cambia il contatto mostrato.

```jsx
import { useState } from 'react'
function Modulo() {
  const [testo, setTesto] = useState('')
  return <input value={testo} onChange={(e) => setTesto(e.target.value)} />
}

export default function App() {
  const [id, setId] = useState(1)
  return (
    <>
      <button onClick={() => setId(id + 1)}>Contatto {id}</button>
      <Modulo key={id} />
    </>
  )
}
```

## Ogni copia del componente ha il suo stato {#stato-istanze}
cosa: Lo stato appartiene a un punto dell’albero, non alla funzione: due `<Contatore />` hanno due numeri indipendenti.
cerca: istanze indipendente stato locale stesso componente due volte isolato
livello: base

```jsx
import { useState } from 'react'

function Contatore() {
  const [n, setN] = useState(0)
  return <button onClick={() => setN(n + 1)}>{n}</button>
}

export default function App() {
  return (
    <>
      <Contatore />
      <Contatore />
    </>
  )
}
```

## Tornare ai valori iniziali {#stato-reset}
sintassi: setCampi(vuoto)
cosa: Tieni il valore iniziale in una costante fuori dal componente e riusalo per partire e per azzerare.
cerca: reset azzera svuota valori iniziali modulo costante ripristinare
livello: base

```jsx
import { useState } from 'react'

const vuoto = { nome: '', email: '' }

export default function Modulo() {
  const [campi, setCampi] = useState(vuoto)
  return (
    <>
      <input value={campi.nome} onChange={(e) => setCampi({ ...campi, nome: e.target.value })} />
      <button onClick={() => setCampi(vuoto)}>Azzera</button>
    </>
  )
}
```

## Cambiare un array sul posto non ridisegna {#stato-mutazione-no}
cosa: Con `push` e poi `setNomi(nomi)` passi lo stesso array: React lo confronta con se stesso, lo trova uguale e non ridisegna.
cerca: mutazione push non aggiorna pagina stesso riferimento Object.is trappola
livello: base

Regola: se cambia il contenuto, devi passare un oggetto o un array nuovo.

```jsx
import { useState } from 'react'

export default function Elenco() {
  const [nomi, setNomi] = useState(['Anna'])
  function aggiungi() {
    // Sbagliato: nomi.push('Luca'); setNomi(nomi)
    setNomi([...nomi, 'Luca'])
  }
  return <button onClick={aggiungi}>{nomi.join(', ')}</button>
}
```

## Tenere un insieme nello stato {#stato-set-map}
sintassi: setScelti(new Set(scelti).add(valore))
cosa: Anche `Set` e `Map` vanno copiati prima di modificarli: crea un nuovo insieme dal vecchio e passalo a React.
cerca: Set Map insieme mappa stato copia new Set collezione unici
livello: avanzato

```jsx
import { useState } from 'react'

export default function Scelta() {
  const [scelti, setScelti] = useState(new Set())
  function cambia(nome) {
    const nuovo = new Set(scelti)
    if (nuovo.has(nome)) nuovo.delete(nome)
    else nuovo.add(nome)
    setScelti(nuovo)
  }
  return <button onClick={() => cambia('Anna')}>Scelti: {scelti.size}</button>
}
```

## Adeguare lo stato quando cambia una prop {#stato-adegua-prop}
cosa: Per azzerare una parte dello stato al cambio di una prop, ricorda la prop precedente e aggiorna lo stato durante il disegno, senza effetto.
cerca: adjust state prop cambia precedente reset render derivare getDerivedStateFromProps
livello: avanzato
vedi: react.stato-key-azzera

Spesso la `key` è più semplice: usa questa tecnica solo se serve conservare il resto dello stato.

```jsx
import { useState } from 'react'

export default function Elenco({ gruppo }) {
  const [precedente, setPrecedente] = useState(gruppo)
  const [scelto, setScelto] = useState(null)
  if (gruppo !== precedente) {
    setPrecedente(gruppo)
    setScelto(null)
  }
  return <button onClick={() => setScelto('Anna')}>Scelto: {scelto ?? 'nessuno'}</button>
}
```

## Cambiare classe e stile in base allo stato {#stato-stile}
sintassi: className={condizione ? 'a' : 'b'}  ·  style={{ … }}
cosa: Lo stato decide classe e stile con un’espressione: a ogni disegno React aggiorna solo gli attributi che sono cambiati.
cerca: className style classe condizionale colore attivo selezionato CSS dinamico
concetto: web.stile-condizionale
livello: base

Con `undefined` l’attributo `className` non viene scritto.

```jsx
import { useState } from 'react'

export default function Interruttore() {
  const [acceso, setAcceso] = useState(false)
  return (
    <button
      onClick={() => setAcceso(!acceso)}
      className={acceso ? 'attivo' : undefined}
      style={{ background: acceso ? 'gold' : 'lightgray' }}
    >
      {acceso ? 'Acceso' : 'Spento'}
    </button>
  )
}
```
