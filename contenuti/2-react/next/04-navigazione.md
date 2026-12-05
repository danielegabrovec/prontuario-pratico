---
argomento: navigazione
titolo: Collegamenti e navigazione
intro: Link, router, hook dell’indirizzo, redirect e pagina non trovata.
---

## Collegare due pagine {#link-base}
sintassi: <Link href='/percorso'>testo</Link>
cosa: `Link` crea un collegamento con navigazione lato client: cambia pagina senza ricaricare e precarica la destinazione.
cerca: link anchor a href navigare collegamento next/link
concetto: web.link
livello: base

Per i siti esterni usa un normale tag `a`: `Link` serve per le rotte dell’app.

```tsx
// app/page.tsx
import Link from 'next/link'

export default function Home() {
  return <Link href='/contatti'>Vai ai contatti</Link>
}
```

## Collegare a un segmento dinamico {#link-dinamico}
sintassi: <Link href={`/contatti/${id}`}>
cosa: Costruisci l’indirizzo con un template string: ogni contatto della lista punta alla sua pagina.
cerca: link dinamico id template string lista elementi href
concetto: web.link
livello: base

```tsx
// app/contatti/page.tsx
import Link from 'next/link'

const contatti = [{ id: 1, nome: 'Anna' }, { id: 2, nome: 'Marco' }]

export default function Elenco() {
  return (
    <ul>
      {contatti.map((c) => (
        <li key={c.id}><Link href={`/contatti/${c.id}`}>{c.nome}</Link></li>
      ))}
    </ul>
  )
}
```

## Collegamento con parametri di ricerca {#link-oggetto}
sintassi: <Link href={{ pathname, query }}>
cosa: Passa un oggetto al posto della stringa: `query` diventa la parte dopo il punto interrogativo, già codificata.
cerca: query string oggetto pathname urlobject parametri filtro
concetto: rete.parametri-query
livello: base

```tsx
// app/page.tsx
import Link from 'next/link'

export default function Filtri() {
  return (
    <Link href={{ pathname: '/contatti', query: { citta: 'Roma' } }}>
      Contatti di Roma
    </Link>
  )
}
```

## Disattivare il precaricamento {#link-prefetch}
sintassi: <Link href='/percorso' prefetch={false}>
cosa: In produzione `Link` precarica le pagine visibili; con `prefetch={false}` il caricamento parte solo al passaggio del mouse o al click.
cerca: prefetch precaricare risparmio banda viewport hover prestazioni
livello: medio

Il precaricamento funziona solo nella build di produzione, non in `next dev`.

```tsx
// app/page.tsx
import Link from 'next/link'

export default function Pesante() {
  return <Link href='/report' prefetch={false}>Report annuale</Link>
}
```

## Evidenziare il collegamento attivo {#link-attivo}
sintassi: usePathname()
cosa: Confronta il percorso corrente con `href` per segnare la voce di menu aperta; serve un Client Component.
cerca: link attivo menu evidenziare current aria-current navbar active
concetto: web.stile-condizionale
livello: base

```tsx
// app/MenuLink.tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function MenuLink({ href, testo }: { href: string; testo: string }) {
  const attivo = usePathname() === href
  return <Link href={href} aria-current={attivo ? 'page' : undefined}>{testo}</Link>
}
```

## Navigare dal codice {#router-push}
sintassi: router.push(percorso)
cosa: `useRouter` dà accesso alla navigazione da un evento o da un effetto: `push` apre una nuova pagina aggiungendola alla cronologia.
cerca: useRouter push navigazione programmatica onClick cambiare pagina
concetto: web.naviga-codice
livello: base

`useRouter` si importa da `next/navigation`, non da `next/router` (che è del vecchio Pages Router).

```tsx
// app/NuovoContatto.tsx
'use client'

import { useRouter } from 'next/navigation'

export default function NuovoContatto() {
  const router = useRouter()
  return <button onClick={() => router.push('/contatti/nuovo')}>Nuovo contatto</button>
}
```

## Sostituire la pagina o tornare indietro {#router-replace-back}
sintassi: router.replace(percorso) · router.back()
cosa: `replace` cambia pagina senza lasciare traccia nella cronologia; `back` e `forward` si muovono nella cronologia del browser.
cerca: replace back forward indietro cronologia history router
livello: base

```tsx
// app/Indietro.tsx
'use client'

import { useRouter } from 'next/navigation'

export default function Indietro() {
  const router = useRouter()
  return <button onClick={() => router.back()}>Indietro</button>
}
```

## Aggiornare i dati della pagina {#router-refresh}
sintassi: router.refresh()
cosa: Chiede al server di rieseguire i Server Component della rotta corrente, mantenendo lo stato dei Client Component.
cerca: refresh aggiornare dati ricaricare soft reload server component
livello: base

```tsx
// app/Aggiorna.tsx
'use client'

import { useRouter } from 'next/navigation'

export default function Aggiorna() {
  const router = useRouter()
  return <button onClick={() => router.refresh()}>Aggiorna l’elenco</button>
}
```

## Leggere il percorso corrente {#pathname}
sintassi: usePathname()
cosa: Restituisce il percorso dell’indirizzo senza parametri di ricerca, per esempio `/contatti/7`.
cerca: pathname percorso corrente url location posizione hook
livello: base

```tsx
// app/Posizione.tsx
'use client'

import { usePathname } from 'next/navigation'

export default function Posizione() {
  return <p>Sei in: {usePathname()}</p>
}
```

## Leggere i parametri di ricerca dal client {#search-params-hook}
sintassi: useSearchParams()
cosa: Restituisce i parametri dopo il punto interrogativo, in sola lettura, con i metodi di `URLSearchParams`.
cerca: useSearchParams query string parametri url get filtro
concetto: rete.parametri-query
livello: base

In una pagina statica il componente va dentro un `Suspense`, altrimenti la build si ferma con un errore.

```tsx
// app/FiltroAttivo.tsx
'use client'

import { useSearchParams } from 'next/navigation'

export default function FiltroAttivo() {
  const citta = useSearchParams().get('citta') ?? 'tutte'
  return <p>Città: {citta}</p>
}
```

## Cambiare i parametri di ricerca {#cambia-query}
sintassi: router.push(`${pathname}?${parametri}`)
cosa: `useSearchParams` è in sola lettura: per modificarlo copi i valori in `URLSearchParams` e navighi verso il nuovo indirizzo.
cerca: aggiornare query string filtro urlsearchparams set modificare
livello: medio

```tsx
// app/FiltroCitta.tsx
'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'

export default function FiltroCitta() {
  const router = useRouter()
  const pathname = usePathname()
  const parametri = new URLSearchParams(useSearchParams().toString())
  const scegli = (citta: string) => {
    parametri.set('citta', citta)
    router.push(`${pathname}?${parametri}`)
  }
  return <button onClick={() => scegli('Roma')}>Solo Roma</button>
}
```

## Leggere i parametri dinamici dal client {#use-params}
sintassi: useParams<{ id: string }>()
cosa: Dentro un Client Component restituisce i segmenti dinamici dell’indirizzo, senza attendere `params` come nelle pagine.
cerca: useParams segmenti dinamici id client hook slug
concetto: web.rotta-parametro
livello: base

```tsx
// app/contatti/[id]/Titolo.tsx
'use client'

import { useParams } from 'next/navigation'

export default function Titolo() {
  const { id } = useParams<{ id: string }>()
  return <h1>Contatto {id}</h1>
}
```

## Reindirizzare dal server {#redirect}
sintassi: redirect(percorso)
cosa: Interrompe il rendering e porta l’utente su un altro indirizzo; si usa in pagine, azioni e route handler.
cerca: redirect reindirizzare server login 307 spostamento
concetto: web.reindirizza
livello: base
vedi: next.azione-redirect, next.proxy-redirect

Non metterlo dentro un `try/catch`: lancia un’eccezione speciale che il blocco intercetterebbe.

```tsx
// app/vecchia-home/page.tsx
import { redirect } from 'next/navigation'

export default function VecchiaHome() {
  redirect('/rubrica')
}
```

## Mostrare la pagina non trovata {#not-found-fn}
sintassi: notFound()
cosa: Interrompe il rendering e mostra il file `not-found.tsx` più vicino, con stato HTTP 404.
cerca: notFound 404 non trovato id inesistente errore pagina
concetto: web.pagina-non-trovata
livello: base
vedi: next.not-found-tsx

```tsx
// app/contatti/[id]/page.tsx
import { notFound } from 'next/navigation'

const contatti: Record<string, string> = { '1': 'Anna Bianchi', '2': 'Marco Conti' }

export default async function Contatto({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const nome = contatti[id]
  if (!nome) notFound()
  return <h1>{nome}</h1>
}
```

## Form di ricerca con next/form {#form-ricerca}
sintassi: <Form action='/percorso'>
cosa: `Form` trasforma l’invio in una navigazione lato client: i campi diventano parametri di ricerca dell’indirizzo di destinazione.
cerca: form ricerca get query campo q search next/form
livello: medio

```tsx
// app/contatti/Ricerca.tsx
import Form from 'next/form'

export default function Ricerca() {
  return (
    <Form action='/contatti'>
      <input name='q' placeholder='Cerca un nome' />
      <button type='submit'>Cerca</button>
    </Form>
  )
}
```
