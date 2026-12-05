---
argomento: ricette
titolo: Ricette pronte
intro: Le cose più cercate con Supabase, ognuna completa: componenti React con supabase-js e tipi generati.
---

## Una rubrica con elenco e aggiunta {#rubrica-lista-aggiunta}
tipo: ricetta
cosa: Un componente React che legge i contatti da una tabella, li mostra in elenco e ne aggiunge uno nuovo con un modulo.
cerca: crud lista aggiungere contatti tabella react useEffect insert select form rubrica
livello: base
vedi: supabase.select, supabase.insert, supabase.errore-data

### 1. Leggere la tabella
cosa: `select` con le colonne che servono e `order` per un elenco stabile; l’errore va controllato prima dei dati.

```tsx
const { data, error } = await supabase.from('contatti').select('id, nome, cognome').order('nome')
if (error) setErrore(error.message)
else setContatti(data)
```

### 2. Aggiungere un contatto e ricaricare
cosa: Dopo `insert` si rilegge l’elenco; con `.select()` si potrebbe invece aggiungere la riga ricevuta senza una seconda richiesta.

```tsx
const { error } = await supabase.from('contatti').insert({ nome })
if (!error) carica()
```

### Completo

```tsx
import { useEffect, useState, type FormEvent } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

type Contatto = { id: number; nome: string; cognome: string | null }

export default function Rubrica() {
  const [contatti, setContatti] = useState<Contatto[]>([])
  const [nome, setNome] = useState('')
  const [errore, setErrore] = useState<string | null>(null)

  async function carica() {
    const { data, error } = await supabase.from('contatti').select('id, nome, cognome').order('nome')
    if (error) setErrore(error.message)
    else setContatti(data)
  }

  useEffect(() => {
    carica()
  }, [])

  async function aggiungi(evento: FormEvent) {
    evento.preventDefault()
    const { error } = await supabase.from('contatti').insert({ nome })
    if (error) {
      setErrore(error.message)
      return
    }
    setNome('')
    carica()
  }

  return (
    <main>
      <form onSubmit={aggiungi}>
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome" required />
        <button type="submit">Aggiungi</button>
      </form>
      {errore && <p role="alert">{errore}</p>}
      <ul>
        {contatti.map((c) => (
          <li key={c.id}>{c.nome} {c.cognome}</li>
        ))}
      </ul>
    </main>
  )
}
```

## Accesso con email e password {#accesso-email-password}
tipo: ricetta
cosa: Un modulo di accesso con messaggio d’errore e un pulsante per uscire.
cerca: login form accedere email password signInWithPassword signOut react componente autenticazione
concetto: servizio.accesso
livello: base
vedi: supabase.sign-in-password, supabase.sign-out, supabase.sign-up

### 1. Mandare le credenziali
cosa: `signInWithPassword` restituisce un errore se email o password sono sbagliate; non dice quale dei due.

```tsx
const { data, error } = await supabase.auth.signInWithPassword({ email, password })
setMessaggio(error ? error.message : `Ciao ${data.user.email}`)
```

### 2. Uscire
cosa: `signOut` chiude la sessione sul server e cancella i token salvati nel browser.

```tsx
await supabase.auth.signOut()
```

### Completo

```tsx
import { useState, type FormEvent } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

export default function Accesso() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [messaggio, setMessaggio] = useState('')

  async function accedi(evento: FormEvent) {
    evento.preventDefault()
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    setMessaggio(error ? error.message : `Ciao ${data.user.email}`)
  }

  async function esci() {
    await supabase.auth.signOut()
    setMessaggio('Sei uscito')
  }

  return (
    <form onSubmit={accedi}>
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      <button type="submit">Accedi</button>
      <button type="button" onClick={esci}>Esci</button>
      <p>{messaggio}</p>
    </form>
  )
}
```

## Una pagina riservata a chi ha fatto l’accesso {#pagina-protetta}
tipo: ricetta
cosa: Un componente che mostra il contenuto solo a un utente collegato e si aggiorna quando l’utente entra o esce.
cerca: pagina protetta route privata auth guard getUser onAuthStateChange utente collegato riservata
livello: medio
vedi: supabase.get-user, supabase.on-auth-state-change, supabase.ssr-pagina-protetta, supabase.rls-abilita

### 1. Chiedere chi è l’utente
cosa: `getUser` verifica il token sul server: finché non risponde, mostra un testo d’attesa invece della pagina di accesso.

```tsx
supabase.auth.getUser().then(({ data }) => {
  setUtente(data.user)
  setPronto(true)
})
```

### 2. Seguire i cambiamenti
cosa: `onAuthStateChange` avvisa a ogni accesso e uscita; la sottoscrizione si chiude nella pulizia dell’effetto.

```tsx
const { data } = supabase.auth.onAuthStateChange((_evento, sessione) => setUtente(sessione?.user ?? null))
return () => data.subscription.unsubscribe()
```

### Completo

```tsx
import { useEffect, useState } from 'react'
import { createClient, type User } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

export default function PaginaRiservata() {
  const [utente, setUtente] = useState<User | null>(null)
  const [pronto, setPronto] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUtente(data.user)
      setPronto(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_evento, sessione) => {
      setUtente(sessione?.user ?? null)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  if (!pronto) return <p>Controllo l’accesso…</p>
  if (!utente) return <p>Per vedere i contatti devi accedere.</p>
  return <h1>Contatti di {utente.email}</h1>
}
```

## Caricare una foto profilo {#foto-profilo}
tipo: ricetta
cosa: L’utente sceglie un’immagine, il componente la carica in una cartella con il suo id e mostra l’indirizzo pubblico.
cerca: avatar upload immagine file input storage getPublicUrl foto profilo caricare react bucket
concetto: servizio.carica-file
livello: medio
vedi: supabase.storage-upload, supabase.storage-url-pubblico, supabase.storage-policy

### 1. Caricare nel percorso dell’utente
cosa: Il percorso comincia con l’id dell’utente, così una policy dello storage può limitare ognuno alla sua cartella; `upsert` sostituisce la foto precedente.

```tsx
const percorso = `${user.id}/profilo.png`
await supabase.storage.from('avatar').upload(percorso, file, { upsert: true })
```

### 2. Mostrare la foto
cosa: `getPublicUrl` compone l’indirizzo; aggiungere un numero in fondo evita che il browser mostri la vecchia immagine dalla cache.

```tsx
const { data } = supabase.storage.from('avatar').getPublicUrl(percorso)
setIndirizzo(`${data.publicUrl}?v=${Date.now()}`)
```

### Completo

```tsx
import { useState, type ChangeEvent } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

export default function FotoProfilo() {
  const [indirizzo, setIndirizzo] = useState<string | null>(null)
  const [errore, setErrore] = useState<string | null>(null)

  async function scegli(evento: ChangeEvent<HTMLInputElement>) {
    const file = evento.target.files?.[0]
    if (!file) return
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const percorso = `${user.id}/profilo.png`
    const { error } = await supabase.storage.from('avatar').upload(percorso, file, { upsert: true })
    if (error) {
      setErrore(error.message)
      return
    }
    const { data } = supabase.storage.from('avatar').getPublicUrl(percorso)
    setIndirizzo(`${data.publicUrl}?v=${Date.now()}`)
  }

  return (
    <section>
      <input type="file" accept="image/*" onChange={scegli} />
      {errore && <p role="alert">{errore}</p>}
      {indirizzo && <img src={indirizzo} alt="Foto profilo" width={96} height={96} />}
    </section>
  )
}
```

## Una lista che si aggiorna in tempo reale {#lista-tempo-reale}
tipo: ricetta
cosa: Un elenco di contatti che si allunga da solo quando qualcun altro inserisce una riga, senza ricaricare la pagina.
cerca: realtime live aggiornamento automatico postgres_changes channel subscribe useEffect lista react websocket
concetto: servizio.tempo-reale
livello: medio
vedi: supabase.rt-postgres-changes, supabase.rt-pubblicazione, supabase.rt-rimuovi

### 1. Leggere lo stato iniziale
cosa: Prima si carica l’elenco com’è adesso; il tempo reale manda solo le modifiche successive.

```tsx
supabase.from('contatti').select('id, nome').order('id').then(({ data }) => setContatti(data ?? []))
```

### 2. Ascoltare gli inserimenti e chiudere il canale
cosa: Ogni riga nuova arriva in `payload.new`; nella pulizia dell’effetto `removeChannel` evita ascolti doppi.

```tsx
const canale = supabase
  .channel('rubrica-live')
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'contatti' }, (payload) => {
    setContatti((precedenti) => [...precedenti, payload.new as Contatto])
  })
  .subscribe()
return () => {
  supabase.removeChannel(canale)
}
```

### Completo

```tsx
import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

type Contatto = { id: number; nome: string }

export default function RubricaDal() {
  const [contatti, setContatti] = useState<Contatto[]>([])

  useEffect(() => {
    supabase.from('contatti').select('id, nome').order('id').then(({ data }) => setContatti(data ?? []))

    const canale = supabase
      .channel('rubrica-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'contatti' }, (payload) => {
        setContatti((precedenti) => [...precedenti, payload.new as Contatto])
      })
      .subscribe()

    return () => {
      supabase.removeChannel(canale)
    }
  }, [])

  return (
    <ul>
      {contatti.map((c) => (
        <li key={c.id}>{c.nome}</li>
      ))}
    </ul>
  )
}
```

## Usare i tipi generati dal database {#tipi-generati}
tipo: ricetta
cosa: Generi il tipo `Database` con la CLI, lo passi a `createClient` e ottieni controlli e suggerimenti su tabelle e colonne.
cerca: gen types database.types.ts typescript tipi generati createClient generic autocompletamento Tables Insert
livello: medio
vedi: supabase.gen-types, supabase.client-tipato

### 1. Generare il file dei tipi
cosa: Il comando legge lo schema del database locale e scrive `database.types.ts`.

```bash
supabase gen types typescript --local > database.types.ts
```

### 2. Passare Database al client e usare i tipi delle righe
cosa: Il generico dà il tipo alle query; `Tables` e `Insert` dentro `Database` danno il tipo di una riga letta e di una riga da inserire.

```ts
const supabase = createClient<Database>(url, chiave)
type NuovoContatto = Database['public']['Tables']['contatti']['Insert']
```

### Completo

```ts prepara
// file: database.types.ts
export type Database = {
  public: {
    Tables: {
      contatti: {
        Row: { id: number; nome: string; citta: string | null }
        Insert: { id?: number; nome: string; citta?: string | null }
        Update: { id?: number; nome?: string; citta?: string | null }
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
```

```ts
import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const supabase = createClient<Database>('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

type Contatto = Database['public']['Tables']['contatti']['Row']
type NuovoContatto = Database['public']['Tables']['contatti']['Insert']

const nuovo: NuovoContatto = { nome: 'Elena Costa', citta: 'Bologna' }
const { data } = await supabase.from('contatti').insert(nuovo).select().single()
const salvato: Contatto | null = data
console.log(salvato?.nome)
```
