---
argomento: autenticazione
titolo: Autenticazione e sessioni
intro: Password, cookie di sessione, controlli nel server e API protette, senza librerie esterne.
---

## Salvare una password con scrypt {#auth-hash-password}
sintassi: scrypt(password, sale, 64)
cosa: La password non si salva mai in chiaro: `scrypt` con un sale casuale produce un hash lento da calcolare, difficile da forzare. Nel database va la stringa `sale:hash`.
cerca: password hash scrypt sale salt crittografia registrazione signup bcrypt argon2 node:crypto
concetto: sicurezza.hash-password
livello: medio
vedi: next.auth-verifica-password, node.scrypt-password

`node:crypto` non richiede dipendenze. Le librerie `bcrypt` e `argon2` sono alternative valide.

```ts
// lib/password.ts
import { randomBytes, scrypt } from 'node:crypto'
import { promisify } from 'node:util'

const calcola = promisify(scrypt)

export async function creaHash(password: string): Promise<string> {
  const sale = randomBytes(16).toString('hex')
  const hash = (await calcola(password, sale, 64)) as Buffer
  return `${sale}:${hash.toString('hex')}`
}
```

## Verificare una password {#auth-verifica-password}
sintassi: timingSafeEqual(calcolato, atteso)
cosa: Ricalcola l’hash con il sale salvato e confrontalo con `timingSafeEqual`, che impiega sempre lo stesso tempo e non rivela dove i due valori differiscono.
cerca: verificare password login confronto timingSafeEqual timing attack hash sale scrypt
concetto: sicurezza.verifica-password
livello: medio
vedi: next.auth-hash-password, node.verifica-password

Controlla prima la lunghezza: `timingSafeEqual` lancia un errore se i due buffer sono diversi.

```ts
// lib/password.ts
import { scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const calcola = promisify(scrypt)

export async function verificaPassword(password: string, salvato: string): Promise<boolean> {
  const [sale = '', hash = ''] = salvato.split(':')
  const atteso = Buffer.from(hash, 'hex')
  const calcolato = (await calcola(password, sale, 64)) as Buffer
  return calcolato.length === atteso.length && timingSafeEqual(calcolato, atteso)
}
```

## Creare il cookie di sessione {#auth-cookie-sessione}
sintassi: cookies().set('sessione', id, { httpOnly, secure, sameSite })
cosa: Dopo il login salvi nel cookie solo un identificativo casuale; i dati restano sul server (qui una `Map`, in produzione una tabella). Le opzioni impediscono lettura da JavaScript e invio su HTTP.
cerca: sessione cookie httpOnly secure sameSite lax login id casuale randomBytes scadenza expires
concetto: sicurezza.sessione-cookie
livello: base
vedi: next.azione-cookie

Per un cookie ancora più rigido usa il prefisso `__Host-` nel nome: richiede `secure`, `path: '/'` e nessun `domain`.

```ts
// lib/sessione.ts
import { randomBytes } from 'node:crypto'
import { cookies } from 'next/headers'

export const sessioni = new Map<string, number>()

export async function creaSessione(idUtente: number) {
  const id = randomBytes(32).toString('hex')
  sessioni.set(id, idUtente)
  const archivio = await cookies()
  const expires = new Date(Date.now() + 7 * 24 * 3600 * 1000)
  archivio.set('sessione', id, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', expires })
}
```

## Leggere la sessione in un solo punto {#auth-verifica-sessione}
sintassi: export const verificaSessione = cache(async () => { … })
cosa: Una funzione unica legge il cookie, cerca l’utente e, se manca, manda al login. Con `cache` di React viene eseguita una volta per richiesta, anche se la chiamano più componenti.
cerca: verificaSessione dal data access layer sessione controllo utente cache redirect login server-only
livello: medio
vedi: next.react-cache, next.auth-cookie-sessione

Chiamala in ogni pagina, azione e route handler che tocca dati privati: il controllo non va solo nel proxy.

```ts prepara
// file: sessione-dati.ts
export const sessioni = new Map<string, number>()
```

```ts
// lib/dal.ts
import 'server-only'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { sessioni } from './sessione-dati'

export const verificaSessione = cache(async () => {
  const id = (await cookies()).get('sessione')?.value
  const idUtente = id ? sessioni.get(id) : undefined
  if (!idUtente) redirect('/login')
  return { idUtente }
})
```

## Scrivere l’azione di login {#auth-login-azione}
sintassi: useActionState + azione che crea la sessione
cosa: L’azione cerca l’utente, verifica la password, crea la sessione e reindirizza. Con credenziali sbagliate restituisce sempre lo stesso messaggio, per non rivelare quale dei due campi è errato.
cerca: login accedi azione form email password credenziali sessione redirect errore generico
livello: base
vedi: next.use-action-state

Il `redirect` va dopo la creazione del cookie e fuori da `try/catch`.

```ts prepara
// file: auth.ts
export async function cercaUtente(email: string) {
  return email === 'anna@example.com' ? { id: 1, hash: 'sale:hash' } : null
}
export async function verificaPassword(password: string, hash: string) {
  return password.length > 0 && hash.length > 0
}
export async function creaSessione(idUtente: number) {
  console.log('Sessione per', idUtente)
}
```

```ts
// app/login/azioni.ts
'use server'

import { redirect } from 'next/navigation'
import { cercaUtente, creaSessione, verificaPassword } from './auth'

export async function accedi(_precedente: { errore: string }, formData: FormData) {
  const utente = await cercaUtente(String(formData.get('email') ?? ''))
  const ok = utente && (await verificaPassword(String(formData.get('password') ?? ''), utente.hash))
  if (!utente || !ok) return { errore: 'Email o password non corrette' }
  await creaSessione(utente.id)
  redirect('/dashboard')
}
```

## Uscire dall’account {#auth-logout}
sintassi: cookies().delete('sessione')
cosa: Il logout cancella la sessione dal server e il cookie dal browser, poi porta alla pagina di accesso. Cancellare solo il cookie lascia valida la sessione sul server.
cerca: logout esci sessione cookie delete distruggere sessione disconnettersi azione redirect
livello: base

Collega l’azione a un `<form>` con un pulsante: un semplice link non deve mai cambiare lo stato.

```ts prepara
// file: sessione-dati.ts
export const sessioni = new Map<string, number>()
```

```ts
// app/azioni.ts
'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { sessioni } from './sessione-dati'

export async function esci() {
  const archivio = await cookies()
  const id = archivio.get('sessione')?.value
  if (id) sessioni.delete(id)
  archivio.delete('sessione')
  redirect('/login')
}
```

## Mandare al client solo i dati necessari {#auth-dto}
sintassi: funzione che trasforma la riga del database in un oggetto sicuro
cosa: Un DTO (data transfer object) copia solo i campi che l’interfaccia deve vedere: hash, ruoli interni e identificativi riservati non arrivano mai nelle proprietà dei componenti.
cerca: dto data transfer object dati utente campi sicuri hash esposizione props sicurezza
livello: medio

Tutto ciò che passi come proprietà a un Client Component finisce nel codice della pagina, visibile a chiunque.

```ts
// lib/utenti.ts
import 'server-only'

type UtenteDb = { id: number; nome: string; email: string; hash: string; ruolo: string }

export function inDto(utente: UtenteDb) {
  return { nome: utente.nome, email: utente.email }
}
```

## Limitare un’azione a un ruolo {#auth-ruoli}
sintassi: if (ruolo !== richiesto) redirect(…)
cosa: Una funzione riutilizzabile controlla il ruolo dell’utente prima di toccare i dati: la chiami all’inizio di pagine e Server Action riservate.
cerca: ruoli permessi admin editor rbac autorizzazione controllo accesso azione pagina riservata
livello: medio
vedi: next.azione-sicurezza

```ts prepara
// file: dal.ts
export async function verificaSessione() {
  return { idUtente: 1, ruolo: 'admin' as 'admin' | 'editor' | 'lettore' }
}
```

```ts
// lib/permessi.ts
import { redirect } from 'next/navigation'
import { verificaSessione } from './dal'

export async function richiediRuolo(ruolo: 'admin' | 'editor') {
  const sessione = await verificaSessione()
  if (sessione.ruolo !== ruolo) redirect('/non-autorizzato')
  return sessione
}
```

## Proteggere un’API con un token Bearer {#auth-bearer}
sintassi: Authorization: Bearer token
cosa: Il client manda il token nell’intestazione `Authorization`; il route handler lo confronta con il valore atteso e risponde 401 con `WWW-Authenticate` se manca o è sbagliato.
cerca: bearer token authorization api chiave 401 www-authenticate protezione endpoint machine to machine
concetto: rete.verifica-token
livello: base
vedi: next.proxy-risposta-diretta

Per token veri usa `timingSafeEqual` nel confronto e conservali in variabili d’ambiente.

```ts
// app/api/privato/route.ts
export async function GET(richiesta: Request) {
  const intestazione = richiesta.headers.get('authorization') ?? ''
  const token = intestazione.startsWith('Bearer ') ? intestazione.slice(7) : ''
  if (!token || token !== process.env.API_TOKEN) {
    return Response.json({ errore: 'Non autorizzato' }, { status: 401, headers: { 'WWW-Authenticate': 'Bearer' } })
  }
  return Response.json({ dati: 'riservati' })
}
```

## Controllare l’origine nei route handler {#auth-origin}
sintassi: richiesta.headers.get('origin')
cosa: Le Server Action controllano da sole che la richiesta arrivi dal tuo sito; un route handler che usa il cookie di sessione deve fare lo stesso controllo, contro gli attacchi CSRF.
cerca: csrf origin cross site request forgery controllo origine post cookie sessione
livello: avanzato
vedi: next.route-cors

Dietro un proxy confronta con l’host pubblico del sito, non con `richiesta.url`, che può mostrare l’indirizzo interno.

```ts
// app/api/profilo/route.ts
export async function POST(richiesta: Request) {
  const origine = richiesta.headers.get('origin')
  if (origine !== new URL(richiesta.url).origin) {
    return Response.json({ errore: 'Origine non consentita' }, { status: 403 })
  }
  return Response.json({ ok: true })
}
```

## Usare la sessione con Cache Components {#auth-cache-components}
sintassi: leggere il cookie in Suspense, poi passare l’id alla funzione 'use cache'
cosa: La sessione si legge dentro `Suspense`, perché è un dato di richiesta; l’id utente passa come argomento alla funzione in cache ed entra nella chiave: i dati di un utente non arrivano a un altro.
cerca: cache components sessione cookie suspense use cache utente chiave dati privati
livello: avanzato
vedi: next.cache-runtime-api

Mai mettere in una cache condivisa dati che dipendono dall’utente senza includere l’utente nella chiave.

```tsx
// app/profilo/page.tsx
import { cookies } from 'next/headers'
import { Suspense } from 'react'

async function leggiPreferenze(idUtente: string) {
  'use cache'
  return `Tema chiaro per ${idUtente}`
}
async function Profilo() {
  const idUtente = (await cookies()).get('utente')?.value ?? 'ospite'
  return <p>{await leggiPreferenze(idUtente)}</p>
}
export default function Pagina() {
  return <Suspense fallback={<p>Carico…</p>}><Profilo /></Suspense>
}
```
