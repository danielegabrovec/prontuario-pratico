---
argomento: form
titolo: Moduli e campi
intro: Campi controllati dallo stato, validazione, invio e campi non controllati.
---

## Campo di testo controllato {#form-testo}
sintassi: <input value={testo} onChange={(e) => setTesto(e.target.value)} />
cosa: Il campo mostra sempre `value`, che viene dallo stato; `onChange` aggiorna lo stato a ogni carattere.
cerca: controlled input value onChange stato campo testo digitare
concetto: web.input-controllato
livello: base
vedi: react.form-non-controllato

Senza `onChange` il campo diventa di sola lettura e React avvisa nella console.

```jsx
import { useState } from 'react'

export default function Nome() {
  const [nome, setNome] = useState('')
  return (
    <>
      <input value={nome} onChange={(e) => setNome(e.target.value)} />
      <p>Ciao, {nome || 'sconosciuto'}</p>
    </>
  )
}
```

## Area di testo {#form-textarea}
sintassi: <textarea value={testo} onChange={…} />
cosa: In React `textarea` si controlla con `value` come un input: il testo non va scritto fra i tag.
cerca: textarea multilinea testo lungo note value controllato
livello: base

```jsx
import { useState } from 'react'

export default function Nota() {
  const [nota, setNota] = useState('')
  return (
    <>
      <textarea value={nota} onChange={(e) => setNota(e.target.value)} rows={3} />
      <p>{nota.length} caratteri</p>
    </>
  )
}
```

## Menu a tendina con select {#form-select}
sintassi: <select value={scelta} onChange={…}>
cosa: Il valore scelto si mette in `value` sul `select`, non con `selected` sulle `option`.
cerca: select option tendina menu scelta dropdown value selected
livello: base

Se le `option` non hanno `value`, vale il loro testo.

```jsx
import { useState } from 'react'

export default function Gruppo() {
  const [gruppo, setGruppo] = useState('Amici')
  return (
    <select value={gruppo} onChange={(e) => setGruppo(e.target.value)}>
      <option>Famiglia</option>
      <option>Amici</option>
      <option>Lavoro</option>
    </select>
  )
}
```

## Casella di controllo {#form-checkbox}
sintassi: <input type="checkbox" checked={vero} onChange={…} />
cosa: Una casella usa `checked` al posto di `value`, e nel gestore leggi `e.target.checked`.
cerca: checkbox casella spunta checked booleano selezionare vero falso
livello: base

```jsx
import { useState } from 'react'

export default function Preferito() {
  const [preferito, setPreferito] = useState(false)
  return (
    <label>
      <input type="checkbox" checked={preferito} onChange={(e) => setPreferito(e.target.checked)} />
      Preferito
    </label>
  )
}
```

## Pulsanti radio {#form-radio}
sintassi: <input type="radio" checked={scelta === x} onChange={…} />
cosa: Ogni radio è `checked` solo se la scelta nello stato è la sua; tutti condividono lo stesso `name`.
cerca: radio gruppo scelta singola opzione esclusiva name checked
livello: base

```jsx
import { useState } from 'react'

export default function Gruppi() {
  const [gruppo, setGruppo] = useState('Amici')
  return (
    <div>
      {['Famiglia', 'Amici', 'Lavoro'].map((g) => (
        <label key={g}>
          <input type="radio" name="gruppo" checked={gruppo === g} onChange={() => setGruppo(g)} /> {g}
        </label>
      ))}
    </div>
  )
}
```

## Un solo stato per più campi {#form-un-solo-stato}
sintassi: setCampi({ ...campi, [e.target.name]: e.target.value })
cosa: Tieni tutti i campi in un oggetto e usa `name` come chiave: un solo gestore serve ogni campo.
cerca: più campi oggetto name chiave computata un gestore stato unico modulo
livello: base
vedi: react.stato-oggetto

Le parentesi quadre `[e.target.name]` usano il valore di `name` come nome della chiave.

```jsx
import { useState } from 'react'

export default function Modulo() {
  const [campi, setCampi] = useState({ nome: '', email: '' })
  const cambia = (e) => setCampi({ ...campi, [e.target.name]: e.target.value })
  return (
    <>
      <input name="nome" value={campi.nome} onChange={cambia} />
      <input name="email" value={campi.email} onChange={cambia} />
      <p>{campi.nome} {campi.email}</p>
    </>
  )
}
```

## Controllare un campo mentre si scrive {#form-valida-live}
cosa: L’errore non è uno stato: si ricava dal valore a ogni disegno, così sparisce da solo quando il campo è corretto.
cerca: validazione tempo reale errore messaggio email derivato controllo live aria-invalid
livello: base

```jsx
import { useState } from 'react'

export default function Email() {
  const [email, setEmail] = useState('')
  const errore = email && !email.includes('@') ? 'Manca la chiocciola' : ''
  return (
    <>
      <input value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={Boolean(errore)} />
      {errore && <small role="alert">{errore}</small>}
    </>
  )
}
```

## Controllare i campi all’invio {#form-invio-validato}
sintassi: if (!valido) { setErrore(…); return }
cosa: Nel gestore di `onSubmit` controlla i dati: se mancano, mostra l’errore ed esci prima di salvare.
cerca: validazione submit errore obbligatorio campo vuoto controllo prima invio
livello: base

```jsx
import { useState } from 'react'
export default function Modulo() {
  const [nome, setNome] = useState('')
  const [errore, setErrore] = useState('')
  const invia = (e) => {
    e.preventDefault()
    setErrore(nome.trim() ? '' : 'Scrivi il nome')
  }
  return (
    <form onSubmit={invia}>
      <input value={nome} onChange={(e) => setNome(e.target.value)} />
      <p>{errore}</p>
    </form>
  )
}
```

## Disattivare Invia finché il modulo non è valido {#form-disabilita}
sintassi: <button disabled={!valido}>
cosa: Calcola `valido` dai campi a ogni disegno e passalo a `disabled`: il pulsante si riattiva da solo.
cerca: disabled pulsante invia valido campi obbligatori attivare disattivare
livello: base

```jsx
import { useState } from 'react'

export default function Contatto() {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const valido = nome.trim() !== '' && email.includes('@')
  return (
    <form>
      <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome" />
      <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
      <button disabled={!valido}>Salva</button>
    </form>
  )
}
```

## Svuotare il modulo dopo l’invio {#form-svuota}
cosa: Dopo aver usato i dati rimetti lo stato dei campi al valore iniziale: i campi controllati si svuotano da soli.
cerca: reset svuotare pulire campo dopo invio aggiungere elenco clear
livello: base

```jsx
import { useState } from 'react'

export default function Aggiungi() {
  const [nome, setNome] = useState('')
  function invia(e) {
    e.preventDefault()
    setNome('') // qui userai nome, poi il campo torna vuoto
  }
  return (
    <form onSubmit={invia}>
      <input value={nome} onChange={(e) => setNome(e.target.value)} />
      <button>Aggiungi</button>
    </form>
  )
}
```

## Campo non controllato con un ref {#form-non-controllato}
sintassi: <input ref={campo} />  ·  campo.current.value
cosa: Senza `value` il campo tiene il testo da solo: lo leggi solo quando serve, con un ref, ad esempio all’invio.
cerca: uncontrolled ref current value input DOM leggere senza stato
livello: base
vedi: react.ref-dom

Va bene per moduli semplici; per validare mentre scrivi serve un campo controllato.

```jsx
import { useRef } from 'react'

export default function Ricerca() {
  const campo = useRef(null)
  function cerca(e) {
    e.preventDefault()
    console.log('Cerco', campo.current.value)
  }
  return (
    <form onSubmit={cerca}>
      <input ref={campo} />
      <button>Cerca</button>
    </form>
  )
}
```

## Leggere tutti i campi con FormData {#form-formdata}
sintassi: new FormData(e.currentTarget)
cosa: `FormData` raccoglie tutti i campi con un `name` in un colpo; `Object.fromEntries` li trasforma in un oggetto.
cerca: FormData fromEntries campi name modulo oggetto raccogliere non controllati
livello: base

Le caselle non spuntate non compaiono in `FormData`.

```jsx
export default function Modulo() {
  function invia(e) {
    e.preventDefault()
    const dati = Object.fromEntries(new FormData(e.currentTarget))
    console.log(dati) // { nome: '…', email: '…' }
  }
  return (
    <form onSubmit={invia}>
      <input name="nome" />
      <input name="email" type="email" />
      <button>Salva</button>
    </form>
  )
}
```

## Dare un valore iniziale con defaultValue {#form-default-value}
sintassi: <input defaultValue="Anna" />  ·  defaultChecked
cosa: `defaultValue` e `defaultChecked` riempiono il campo una volta sola; poi l’utente lo cambia liberamente.
cerca: defaultValue defaultChecked valore iniziale precompilato modifica uncontrolled reset
livello: medio

Se `defaultValue` cambia dopo il primo disegno, il campo non lo segue.

```jsx
export default function Scheda() {
  return (
    <form>
      <input name="nome" defaultValue="Anna Bianchi" />
      <input name="citta" defaultValue="Roma" />
      <label><input type="checkbox" name="preferito" defaultChecked /> Preferito</label>
      <button type="reset">Ripristina</button>
    </form>
  )
}
```

## Collegare etichetta e campo con useId {#form-etichetta-id}
sintassi: const id = useId()  ·  <label htmlFor={id}>
cosa: `useId` crea un identificatore unico e stabile: usalo per `htmlFor` e `id`, anche se il componente compare più volte.
cerca: useId label htmlFor id etichetta accessibilità collegare univoco
livello: base
vedi: react.hook-useid

Non usare `useId` come `key` di un elenco.

```jsx
import { useId } from 'react'

export default function Campo({ etichetta = 'Nome' }) {
  const id = useId()
  return (
    <>
      <label htmlFor={id}>{etichetta}</label>
      <input id={id} />
    </>
  )
}
```

## Campo numerico {#form-numero}
sintassi: Number(e.target.value)
cosa: Anche con `type="number"` il valore del campo è una stringa: convertila con `Number` quando la usi nei calcoli.
cerca: number input numero stringa conversione Number parseInt valueAsNumber età
livello: base

Tieni nello stato la stringa: se salvassi il numero, un campo svuotato diventerebbe `0` e non potresti più cancellarlo.

```jsx
import { useState } from 'react'

export default function Eta() {
  const [eta, setEta] = useState('30')
  return (
    <>
      <input type="number" value={eta} onChange={(e) => setEta(e.target.value)} />
      <p>Tra dieci anni: {Number(eta) + 10}</p>
    </>
  )
}
```

## Scegliere un file {#form-file}
sintassi: <input type="file" onChange={(e) => e.target.files[0]} />
cosa: Il campo file non si controlla con `value`: leggi `e.target.files` nel gestore, che è un elenco di oggetti `File`.
cerca: file upload input file files File carica scegliere nome dimensione
livello: medio

```jsx
import { useState } from 'react'

export default function Allegato() {
  const [nome, setNome] = useState('nessun file')
  return (
    <>
      <input type="file" onChange={(e) => setNome(e.target.files[0]?.name ?? 'nessun file')} />
      <p>{nome}</p>
    </>
  )
}
```

## Dati che possono mancare in un campo controllato {#form-valore-mancante}
sintassi: value={campi.email ?? ''}
cosa: Se `value` passa da `undefined` o `null` a una stringa, React avvisa: dai sempre una stringa, anche vuota.
cerca: undefined null controlled uncontrolled warning changing valore mancante coalescenza
livello: medio

Il caso tipico è un dato dal server con un campo vuoto.

```jsx
import { useState } from 'react'

export default function Contatto() {
  const [campi, setCampi] = useState({ nome: 'Davide', email: null })
  return (
    <input
      value={campi.email ?? ''}
      onChange={(e) => setCampi({ ...campi, email: e.target.value })}
    />
  )
}
```

## Inviare il modulo con una action {#form-action}
sintassi: <form action={funzione}>
cosa: In React 19 `action` accetta una funzione che riceve un `FormData`; React non ricarica la pagina e svuota i campi non controllati.
cerca: action form FormData React 19 invio funzione server action submit
concetto: web.azione-form
livello: medio
da: React 19
vedi: react.form-formdata, react.azione-async

```jsx
export default function Iscrizione() {
  function salva(dati) {
    console.log('Salvo', dati.get('nome'))
  }
  return (
    <form action={salva}>
      <input name="nome" />
      <button>Salva</button>
    </form>
  )
}
```

## Segnalare l’errore anche alle tecnologie assistive {#form-errore-accessibile}
sintassi: aria-invalid={…} aria-describedby={id}
cosa: Collega il messaggio d’errore al campo con `aria-describedby` e segna il campo con `aria-invalid`.
cerca: accessibilità aria-describedby aria-invalid errore screen reader messaggio campo
livello: medio

```jsx
import { useId, useState } from 'react'

export default function Nome() {
  const idErrore = useId()
  const [nome, setNome] = useState('')
  const errore = nome === '' ? 'Obbligatorio' : ''
  return (
    <>
      <input value={nome} onChange={(e) => setNome(e.target.value)} aria-invalid={Boolean(errore)} aria-describedby={idErrore} />
      <small id={idErrore}>{errore}</small>
    </>
  )
}
```

## Scelta multipla con select multiple {#form-select-multiplo}
sintassi: <select multiple value={array} onChange={…}>
cosa: Con `multiple` il `value` della `select` è un array; nel gestore leggi le opzioni scelte con `e.target.selectedOptions` e le converti in un array di testi.
cerca: select multiple selectedOptions più opzioni scelta multipla array value selezione
livello: medio
prova: esegui
vedi: react.form-select, jsx.opzioni-map

Passare un testo invece di un array a una `select multiple` fa comparire un avviso in console.

```jsx
import { useState } from 'react'

export default function Gruppi() {
  const [scelti, setScelti] = useState(['Amici'])
  const cambia = (e) => setScelti(Array.from(e.target.selectedOptions, (o) => o.value))
  return (
    <>
      <select multiple value={scelti} onChange={cambia} aria-label="Gruppi">
        {['Famiglia', 'Amici', 'Lavoro'].map((g) => <option key={g}>{g}</option>)}
      </select>
      <p>{scelti.join(', ')}</p>
    </>
  )
}
```
