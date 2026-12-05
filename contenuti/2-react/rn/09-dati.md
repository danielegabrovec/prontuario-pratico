---
argomento: dati
titolo: Dati: rete, archivio e database
intro: Caricare dati con fetch, salvarli sul telefono con AsyncStorage ed expo-sqlite, condividerli con il contesto.
---

## Caricare dati da un’API con fetch {#fetch-dati}
sintassi: fetch(indirizzo).then((r) => r.json())
cosa: `fetch` è già disponibile in React Native: lo si chiama in `useEffect` e il risultato si mette nello stato.
cerca: fetch api json useEffect richiesta rete http scaricare dati get
concetto: web.richiesta-dati
livello: base

Un indirizzo `http` senza cifratura può essere bloccato dal sistema: usa `https`.

```tsx
import { useEffect, useState } from 'react'
import { Text } from 'react-native'

type Contatto = { id: number; nome: string }

export default function Rubrica() {
  const [contatti, setContatti] = useState<Contatto[]>([])
  useEffect(() => {
    fetch('https://example.com/api/contatti')
      .then((r) => r.json())
      .then(setContatti)
  }, [])
  return <Text>{contatti.length} contatti</Text>
}
```

## Gestire attesa ed errore di rete {#fetch-stati}
sintassi: if (!risposta.ok) …
cosa: `fetch` non fallisce per un 404 o un 500: controlla `ok` e tieni nello stato anche l’attesa e l’errore.
cerca: fetch ok errore 404 catch attesa loading rete offline Network request failed
livello: base

```tsx
import { useEffect, useState } from 'react'
import { ActivityIndicator, Text } from 'react-native'

export default function Rubrica() {
  const [stato, setStato] = useState<'attesa' | 'ok' | 'errore'>('attesa')
  useEffect(() => {
    fetch('https://example.com/api/contatti')
      .then((r) => setStato(r.ok ? 'ok' : 'errore'))
      .catch(() => setStato('errore'))
  }, [])
  if (stato === 'attesa') return <ActivityIndicator />
  return <Text>{stato === 'ok' ? 'Contatti caricati' : 'Errore di rete'}</Text>
}
```

## Inviare dati con una richiesta POST {#fetch-post}
sintassi: fetch(indirizzo, { method: 'POST', headers, body })
cosa: Per inviare un oggetto serve il metodo, l’intestazione `Content-Type` e il corpo trasformato con `JSON.stringify`.
cerca: fetch POST body JSON.stringify headers Content-Type inviare salvare server
livello: base

```tsx
import { Button } from 'react-native'

async function salva() {
  const risposta = await fetch('https://example.com/api/contatti', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nome: 'Sara Bruni', email: 'sara@example.com' }),
  })
  console.log(risposta.status)
}

export default function Nuovo() {
  return <Button title="Salva" onPress={salva} />
}
```

## Annullare la richiesta alla chiusura {#fetch-abort}
sintassi: new AbortController()
cosa: Passa `signal` a `fetch` e chiama `abort()` nella pulizia dell’effetto: niente aggiornamenti di stato su una schermata che non c’è più.
cerca: AbortController abort signal annullare richiesta pulizia effetto smontaggio
concetto: web.pulizia-effetto
livello: avanzato

L’annullamento fa fallire `fetch` con un errore: gestiscilo nel `catch`.

```tsx
import { useEffect, useState } from 'react'
import { Text } from 'react-native'

export default function Elenco() {
  const [righe, setRighe] = useState(0)
  useEffect(() => {
    const stop = new AbortController()
    fetch('https://example.com/api/contatti', { signal: stop.signal })
      .then((r) => r.json())
      .then((dati) => setRighe(dati.length))
      .catch(() => {})
    return () => stop.abort()
  }, [])
  return <Text>{righe} contatti</Text>
}
```

## Raggiungere il server del computer dall’emulatore {#localhost-emulatore}
sintassi: http://10.0.2.2:porta
cosa: Nell’emulatore Android `localhost` è l’emulatore stesso: per arrivare al computer si usa `10.0.2.2`; su iOS e su un telefono vero serve l’indirizzo del computer nella rete.
cerca: localhost 10.0.2.2 emulatore android server locale Network request failed indirizzo ip
livello: medio

Su un telefono vero scrivi l’IP del computer, per esempio `192.168.1.20`.

```tsx
import { Platform } from 'react-native'

export const BASE = Platform.select({
  android: 'http://10.0.2.2:3000',
  default: 'http://localhost:3000',
})

export const contatti = () => fetch(`${BASE}/contatti`).then((r) => r.json())
```

## Salvare un valore sul telefono con AsyncStorage {#asyncstorage-salva}
sintassi: await AsyncStorage.setItem(chiave, valore)
cosa: `AsyncStorage` è un archivio chiave-valore che resta anche dopo la chiusura dell’app; i valori sono sempre stringhe.
cerca: AsyncStorage setItem salvare locale persistente preferenze localStorage
concetto: web.salva-locale
livello: base

Libreria a parte: `npx expo install @react-native-async-storage/async-storage`. Tutte le chiamate sono asincrone.

```tsx
import AsyncStorage from '@react-native-async-storage/async-storage'

export async function salvaTema(tema: 'chiaro' | 'scuro') {
  await AsyncStorage.setItem('tema', tema)
}
```

## Leggere un valore salvato {#asyncstorage-leggi}
sintassi: await AsyncStorage.getItem(chiave)
cosa: Restituisce la stringa salvata oppure `null` se la chiave non esiste.
cerca: AsyncStorage getItem leggere recuperare null chiave valore
livello: base

```tsx
import AsyncStorage from '@react-native-async-storage/async-storage'

export async function leggiTema() {
  const tema = await AsyncStorage.getItem('tema')
  return tema ?? 'chiaro'
}
```

## Salvare un oggetto come JSON {#asyncstorage-json}
sintassi: AsyncStorage.setItem(chiave, JSON.stringify(oggetto))
cosa: Gli oggetti e gli array vanno trasformati in testo prima di salvarli e riconvertiti dopo la lettura.
cerca: AsyncStorage JSON stringify parse oggetto array salvare lista contatti
livello: base

```tsx
import AsyncStorage from '@react-native-async-storage/async-storage'

type Contatto = { id: number; nome: string }

export const salva = (lista: Contatto[]) => AsyncStorage.setItem('contatti', JSON.stringify(lista))

export async function carica(): Promise<Contatto[]> {
  const testo = await AsyncStorage.getItem('contatti')
  return testo ? JSON.parse(testo) : []
}
```

## Cancellare un valore salvato {#asyncstorage-rimuovi}
sintassi: await AsyncStorage.removeItem(chiave)
cosa: `removeItem` toglie una chiave, `clear` svuota tutto l’archivio dell’app.
cerca: AsyncStorage removeItem clear cancellare svuotare logout reset
livello: base

```tsx
import AsyncStorage from '@react-native-async-storage/async-storage'

export const esci = () => AsyncStorage.removeItem('utente')
export const azzeraTutto = () => AsyncStorage.clear()
```

## Hook che tiene un valore salvato {#hook-stato-salvato}
sintassi: const [valore, cambia] = useStatoSalvato(chiave, iniziale)
cosa: Un hook che legge il valore all’avvio e lo riscrive a ogni cambio: l’impostazione sopravvive alla chiusura dell’app.
cerca: hook personalizzato AsyncStorage persistente impostazioni useStatoSalvato preferenze
livello: medio

```tsx
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useEffect, useState } from 'react'

export function useStatoSalvato(chiave: string, iniziale: string) {
  const [valore, setValore] = useState(iniziale)
  useEffect(() => {
    AsyncStorage.getItem(chiave).then((v) => v !== null && setValore(v))
  }, [chiave])
  const cambia = (nuovo: string) => {
    setValore(nuovo)
    AsyncStorage.setItem(chiave, nuovo)
  }
  return [valore, cambia] as const
}
```

## Salvare un segreto con SecureStore {#secure-store}
sintassi: await SecureStore.setItemAsync(chiave, valore)
cosa: `expo-secure-store` salva in Keychain (iOS) e Keystore (Android): è il posto giusto per token e password, non AsyncStorage.
cerca: SecureStore keychain keystore token password segreto sicuro cifrato expo
livello: avanzato

Installa con `npx expo install expo-secure-store`.

```tsx
import * as SecureStore from 'expo-secure-store'

export const salvaToken = (token: string) => SecureStore.setItemAsync('token', token)
export const leggiToken = () => SecureStore.getItemAsync('token')
```

## Aprire un database SQLite {#sqlite-apri}
sintassi: await SQLite.openDatabaseAsync('nome.db')
cosa: `expo-sqlite` apre un database SQLite locale: il file viene creato alla prima apertura.
cerca: expo-sqlite SQLite openDatabaseAsync database locale apri file db
livello: medio

Installa con `npx expo install expo-sqlite`. Il file resta nel telefono, dentro lo spazio privato dell’app.

```tsx
import * as SQLite from 'expo-sqlite'

export async function apriRubrica() {
  const db = await SQLite.openDatabaseAsync('rubrica.db')
  await db.execAsync('PRAGMA journal_mode = WAL')
  return db
}
```

## Creare una tabella {#sqlite-crea}
sintassi: await db.execAsync(sql)
cosa: `execAsync` esegue uno o più comandi SQL senza parametri: adatto a creare le tabelle all’avvio.
cerca: execAsync CREATE TABLE IF NOT EXISTS schema tabella sqlite crea
livello: medio

```tsx
import type { SQLiteDatabase } from 'expo-sqlite'

export async function creaTabelle(db: SQLiteDatabase) {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS contatti (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT
    )`)
}
```

## Inserire un record con parametri {#sqlite-inserisci}
sintassi: await db.runAsync(sql, valori…)
cosa: `runAsync` esegue un comando con i segnaposto `?`: i valori sono passati a parte, mai incollati nel testo.
cerca: runAsync INSERT parametri segnaposto lastInsertRowId sqlite inserire
livello: medio

Non costruire l’SQL con le stringhe: i segnaposto evitano l’iniezione di codice.

```tsx
import type { SQLiteDatabase } from 'expo-sqlite'

export async function aggiungi(db: SQLiteDatabase, nome: string, email: string) {
  const esito = await db.runAsync('INSERT INTO contatti (nome, email) VALUES (?, ?)', nome, email)
  return esito.lastInsertRowId
}
```

## Leggere i record {#sqlite-leggi}
sintassi: await db.getAllAsync<Tipo>(sql, valori…)
cosa: `getAllAsync` restituisce tutte le righe come array di oggetti; `getFirstAsync` ne dà una sola.
cerca: getAllAsync getFirstAsync SELECT leggere righe query sqlite elenco
livello: medio

```tsx
import type { SQLiteDatabase } from 'expo-sqlite'

type Contatto = { id: number; nome: string; email: string | null }

export function cercaPerNome(db: SQLiteDatabase, testo: string) {
  return db.getAllAsync<Contatto>('SELECT * FROM contatti WHERE nome LIKE ?', `%${testo}%`)
}
```

## Condividere i dati tra schermate con il contesto {#contesto-globale}
sintassi: createContext + Provider + useContext
cosa: Un contesto tiene i dati in un solo punto e li rende disponibili a tutte le schermate sotto il `Provider`, senza passarli nelle props.
cerca: createContext Provider useContext stato globale condiviso preferiti tema
concetto: web.contesto
livello: medio

Metti il `Provider` nel layout radice, così lo vedono tutte le schermate.

```tsx
import { createContext, type ReactNode, useContext, useState } from 'react'
import { Button } from 'react-native'

const Preferiti = createContext({ nomi: [] as string[], aggiungi: (_nome: string) => {} })

export function PreferitiProvider({ children }: { children: ReactNode }) {
  const [nomi, setNomi] = useState<string[]>([])
  const aggiungi = (nome: string) => setNomi((v) => [...v, nome])
  return <Preferiti value={{ nomi, aggiungi }}>{children}</Preferiti>
}

export default function Elenco() {
  const { nomi, aggiungi } = useContext(Preferiti)
  return <Button title={`Preferiti: ${nomi.length}`} onPress={() => aggiungi('Anna')} />
}
```

## Stato globale con Zustand {#zustand-stato}
sintassi: const usa = create<Stato>((set) => ({ … }))
cosa: Zustand è una libreria piccola per lo stato condiviso: crei un archivio e lo leggi con un hook, senza `Provider`.
cerca: zustand create store stato globale redux alternativa hook condiviso
livello: avanzato

Libreria a parte: `npm install zustand`.

```tsx
import { create } from 'zustand'

type Stato = { preferiti: string[]; aggiungi: (nome: string) => void }

export const usePreferiti = create<Stato>((set) => ({
  preferiti: [],
  aggiungi: (nome) => set((s) => ({ preferiti: [...s.preferiti, nome] })),
}))
```
