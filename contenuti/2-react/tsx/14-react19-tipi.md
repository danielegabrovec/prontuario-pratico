---
argomento: react19-tipi
titolo: React 19: azioni, use e ref con i tipi
intro: Come si tipizzano useActionState, useOptimistic, useFormStatus, use, le azioni dei form, i componenti server e i ref con pulizia.
---

## Tipizzare useActionState {#azione-stato-tipi}
sintassi: useActionState(azione, statoIniziale)
cosa: L’azione riceve lo stato precedente e i dati del form e restituisce il nuovo stato: il tipo dello stato si deduce dal valore iniziale. Il risultato è la tupla `[stato, azione, inAttesa]`.
cerca: useActionState tipi stato precedente FormData azione form tupla pending react 19 tipizzare
livello: base
prova: esegui
da: React 19
vedi: react.azione-stato

Se lo stato iniziale è `null`, dichiara l’unione: `useActionState<Esito | null, FormData>(…)`.

```tsx
import { useActionState } from 'react'
type Esito = { errore: string | null }
const salva = async (_prima: Esito, dati: FormData): Promise<Esito> =>
  ({ errore: dati.get('nome') ? null : 'Nome obbligatorio' })

export default function Modulo() {
  const [esito, azione, inAttesa] = useActionState(salva, { errore: null })
  return (
    <form action={azione}>
      <input name="nome" /><button disabled={inAttesa}>Salva</button>
      <p>{esito.errore}</p>
    </form>
  )
}
```

## useActionState con un dato che non è FormData {#azione-stato-payload}
sintassi: useActionState<Stato, Dato>(azione, statoIniziale)
cosa: L’azione può ricevere qualsiasi dato: indica il tipo come secondo generico e chiama `azione(dato)` dentro una transizione fuori da un form.
cerca: useActionState payload generico secondo tipo numero azione startTransition fuori dal form contatore
livello: medio
prova: esegui
da: React 19

Fuori da un form la chiamata va avvolta in `startTransition`.

```tsx
import { startTransition, useActionState } from 'react'

export default function Contatore() {
  const [totale, aggiungi] = useActionState<number, number>(
    (prima, passo) => prima + passo,
    0,
  )
  return <button onClick={() => startTransition(() => aggiungi(5))}>{totale}</button>
}
```

## Il pulsante che sa se il form sta inviando {#azione-form-status}
sintassi: const { pending, data } = useFormStatus()
cosa: `useFormStatus` (da `react-dom`) restituisce `pending` e `data` del form che contiene il componente. Va usato in un componente figlio del form, non in quello che lo scrive.
cerca: useFormStatus pending data react-dom form invio pulsante attesa disattivare tipi
livello: base
prova: esegui
da: React 19
vedi: react.azione-pulsante-attesa

`data` è `FormData | null`: vale `null` quando non c’è un invio in corso.

```tsx
import { useFormStatus } from 'react-dom'

function Invia() {
  const { pending } = useFormStatus()
  return <button disabled={pending}>{pending ? 'Invio…' : 'Invia'}</button>
}

export default function Modulo() {
  async function azione(dati: FormData) {
    console.log(dati.get('nome'))
  }
  return <form action={azione}><input name="nome" /><Invia /></form>
}
```

## Tipizzare useOptimistic {#azione-ottimistica-tipi}
sintassi: useOptimistic<Stato, Aggiunta>(stato, (corrente, aggiunta) => nuovo)
cosa: I due generici sono il tipo dello stato e quello del dato che aggiungi. La funzione unisce i due e il risultato appare subito, finché l’azione vera non finisce.
cerca: useOptimistic generici stato ottimistico aggiornamento immediato lista tipi react 19 azione
concetto: web.aggiornamento-ottimistico
livello: medio
prova: esegui
da: React 19
vedi: react.azione-ottimistica-lista

Quando l’azione termina, lo stato vero sostituisce quello ottimistico.

```tsx
import { useOptimistic, useState } from 'react'

export default function Nomi() {
  const [nomi, setNomi] = useState<string[]>(['Anna'])
  const [mostrati, aggiungiSubito] = useOptimistic<string[], string>(nomi, (corrente, nuovo) => [...corrente, nuovo])
  async function azione(dati: FormData) {
    const nome = String(dati.get('nome'))
    aggiungiSubito(nome)
    setNomi((prima) => [...prima, nome])
  }
  return <form action={azione}><input name="nome" /><ul>{mostrati.map((n) => <li key={n}>{n}</li>)}</ul></form>
}
```

## Passare una funzione come action del form {#azione-form-tipo}
sintassi: <form action={(dati: FormData) => void | Promise<void>}>
cosa: `action` di un `form` accetta una funzione che riceve un `FormData` e restituisce `void` o una promessa. Accetta anche un testo, come in HTML (l’indirizzo a cui inviare).
cerca: form action funzione FormData void Promise tipo prop action indirizzo
concetto: web.azione-form
livello: base
prova: esegui
da: React 19
vedi: react.form-action

Il form si svuota da solo dopo l’azione riuscita, se i campi non sono controllati.

```tsx
export default function Contatto() {
  function salva(dati: FormData) {
    const nome = dati.get('nome')
    if (typeof nome === 'string') console.log(nome)
  }
  return (
    <form action={salva}>
      <input name="nome" />
      <button>Salva</button>
    </form>
  )
}
```

## Dare a un pulsante un’altra azione con formAction {#azione-formaction-tipo}
sintassi: <button formAction={azioneAlternativa}>
cosa: `formAction` di un pulsante ha lo stesso tipo di `action` del form: con più pulsanti ognuno può avere la sua funzione, e `FormData` contiene gli stessi campi.
cerca: formAction pulsante azione alternativa più pulsanti form elimina salva
livello: medio
prova: esegui
da: React 19

Senza `formAction` il pulsante usa l’azione del form.

```tsx
export default function Azioni() {
  const salva = (dati: FormData) => console.log('salva', dati.get('nome'))
  const elimina = (dati: FormData) => console.log('elimina', dati.get('nome'))
  return (
    <form action={salva}>
      <input name="nome" />
      <button>Salva</button>
      <button formAction={elimina}>Elimina</button>
    </form>
  )
}
```

## Leggere una promessa con use e i tipi {#azione-use-promessa}
sintassi: const dati = use(promessa)
cosa: `use(Promise<T>)` restituisce `T` già risolto: TypeScript conosce il tipo senza `await`. Il componente va dentro un `Suspense`, e la promessa deve essere stabile (non creata a ogni disegno).
cerca: use promise Promise tipo T risolto suspense leggere promessa tipizzare
livello: medio
prova: compila
da: React 19
vedi: react.use-promessa

Crea la promessa nel genitore o in una cache, non dentro il componente che la legge.

```tsx
import { Suspense, use } from 'react'

type Contatto = { id: number; nome: string }

function Elenco({ promessa }: { promessa: Promise<Contatto[]> }) {
  const contatti = use(promessa)
  return <ul>{contatti.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
}

export default function Pagina({ promessa }: { promessa: Promise<Contatto[]> }) {
  return <Suspense fallback={<p>Caricamento…</p>}><Elenco promessa={promessa} /></Suspense>
}
```

## Leggere un contesto con use {#azione-use-contesto}
sintassi: const tema = use(TemaContesto)
cosa: `use(Contesto)` legge il valore come `useContext`, ma si può chiamare dopo un `if` o un ritorno anticipato. Il tipo è quello del contesto, come con `useContext`.
cerca: use contesto context tipo condizionale if react 19 useContext alternativa lettura
livello: medio
prova: esegui
da: React 19
vedi: react.contesto-use

Per contesti che possono mancare (`T | null`) controlla comunque il valore.

```tsx
import { createContext, use } from 'react'

type Tema = 'chiaro' | 'scuro'
const TemaContesto = createContext<Tema>('chiaro')

function Etichetta({ visibile }: { visibile: boolean }) {
  if (!visibile) return null
  const tema = use(TemaContesto)
  return <p>Tema {tema}</p>
}

export default function App() {
  return <TemaContesto value="scuro"><Etichetta visibile /></TemaContesto>
}
```

## Tipizzare una funzione server con use server {#azione-use-server}
sintassi: async function azione(dati: FormData) { 'use server' … }
cosa: La direttiva `'use server'` marca una funzione che gira solo sul server (Next.js, RSC). Il tipo è una normale funzione `async`: i parametri devono essere serializzabili.
cerca: use server server action direttiva funzione server FormData next react async tipi
livello: avanzato
prova: compila
da: React 19
vedi: next.azione-form

Un form la usa con `action={azione}` anche senza JavaScript nel browser.

```tsx
async function salva(dati: FormData) {
  'use server'
  const nome = String(dati.get('nome'))
  console.log('salvato', nome)
}

export default function Modulo() {
  return (
    <form action={salva}>
      <input name="nome" />
      <button>Salva</button>
    </form>
  )
}
```

## Un componente server async con i tipi {#azione-componente-async}
sintassi: export default async function Pagina(): Promise<React.JSX.Element>
cosa: Nei Server Component un componente può essere `async` e usare `await`: con i tipi di React 19 il suo tipo è `Promise<ReactNode>` ed è valido come elemento JSX.
cerca: server component async await promise tipo next rsc pagina dati
livello: medio
prova: compila
da: React 19

Nel browser (Client Component) non è consentito: lì usa `use` o un effetto.

```tsx
type Contatto = { id: number; nome: string }

async function leggiContatti(): Promise<Contatto[]> {
  return [{ id: 1, nome: 'Anna Bianchi' }]
}

export default async function Pagina() {
  const contatti = await leggiContatti()
  return <ul>{contatti.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
}
```

## Errori di validazione tipizzati con useActionState {#azione-errori-tipo}
sintassi: type Errori = Partial<Record<'nome' | 'email', string>>
cosa: Per un modulo con più campi lo stato può essere un oggetto con un errore per campo: `Partial<Record<Campo, string>>` ammette solo i campi noti e li rende tutti facoltativi.
cerca: useActionState errori validazione campi record partial modulo stato tipo form messaggi
livello: avanzato
prova: esegui
da: React 19
vedi: react.azione-errori

Mostra ogni errore accanto al suo campo.

```tsx
import { useActionState } from 'react'

type Errori = Partial<Record<'nome' | 'email', string>>

async function valida(_prima: Errori, dati: FormData): Promise<Errori> {
  const errori: Errori = {}
  if (!dati.get('nome')) errori.nome = 'Nome obbligatorio'
  if (!String(dati.get('email')).includes('@')) errori.email = 'Email non valida'
  return errori
}

export default function Iscrizione() {
  const [errori, azione] = useActionState(valida, {})
  return <form action={azione}><input name="nome" /><small>{errori.nome}</small><input name="email" /><small>{errori.email}</small></form>
}
```
