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

## Collegare con parametri di ricerca {#link-oggetto}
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
cosa: In produzione `Link` precarica le pagine visibili; con `prefetch={false}` non precarica mai, né in vista né al passaggio del mouse: la pagina si carica al click.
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

## Fare una ricerca con next/form {#form-ricerca}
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

## Non risalire in cima dopo il click {#link-scroll}
sintassi: <Link href='…' scroll={false}>
cosa: Con `scroll={false}` la navigazione lascia la pagina dov’è: utile per schede e filtri che cambiano solo i parametri di ricerca.
cerca: scroll top posizione mantenere schede tab filtri salto pagina scroll false
livello: base

Con `router.push` la stessa opzione si scrive `router.push(url, { scroll: false })`.

```tsx
// app/Schede.tsx
import Link from 'next/link'

export default function Schede() {
  return (
    <nav>
      <Link href='?scheda=note' scroll={false}>Note</Link>
      <Link href='?scheda=storico' scroll={false}>Storico</Link>
    </nav>
  )
}
```

## Cambiare pagina senza lasciare traccia {#link-replace}
sintassi: <Link href='…' replace>
cosa: Con `replace` il collegamento sostituisce la voce corrente della cronologia: il pulsante Indietro non torna alla pagina di partenza.
cerca: replace cronologia history indietro sostituire login redirect link
livello: base
vedi: next.router-replace-back

```tsx
// app/Entra.tsx
import Link from 'next/link'

export default function Entra() {
  return <Link href='/rubrica' replace>Vai alla rubrica</Link>
}
```

## Precaricare tutta la pagina dinamica {#link-prefetch-pieno}
sintassi: <Link href='…' prefetch={true}>
cosa: Per le rotte dinamiche il precaricamento normale arriva fino al primo `loading.tsx`; con `prefetch={true}` scarica la pagina intera.
cerca: prefetch true precaricare completo dinamica loading prefetch full viewport
livello: avanzato
vedi: next.link-prefetch

Usalo per i pochi collegamenti più probabili: ogni precaricamento completo costa una richiesta al server.

```tsx
// app/Principale.tsx
import Link from 'next/link'

export default function Principale() {
  return <Link href='/dashboard' prefetch={true}>Dashboard</Link>
}
```

## Fermare una navigazione con onNavigate {#link-on-navigate}
sintassi: <Link onNavigate={(e) => e.preventDefault()}>
cosa: Il gestore parte solo durante la navigazione lato client; chiamando `preventDefault()` la navigazione si annulla, per esempio dopo una conferma.
cerca: onNavigate preventDefault conferma modifiche non salvate uscire link annulla
livello: avanzato

A differenza di `onClick`, non scatta con Ctrl o Cmd (nuova scheda) né sui collegamenti esterni.

```tsx
// app/Esci.tsx
'use client'

import Link from 'next/link'

function conferma(evento: { preventDefault: () => void }) {
  if (!window.confirm('Lasciare la pagina?')) evento.preventDefault()
}

export default function Esci() {
  return <Link href='/rubrica' onNavigate={conferma}>Rubrica</Link>
}
```

## Collegare a una sezione della pagina {#link-ancora}
sintassi: <Link href='/pagina#id-sezione'>
cosa: Il frammento dopo il cancelletto porta alla sezione con quell’`id`: Next.js naviga e poi scorre fino all’elemento.
cerca: ancora hash frammento sezione id scroll anchor indice sommario
livello: base

L’elemento di destinazione deve avere l’attributo `id` uguale al frammento.

```tsx
// app/guida/page.tsx
import Link from 'next/link'

export default function Guida() {
  return (
    <>
      <Link href='/guida#installazione'>Vai all’installazione</Link>
      <h2 id='installazione'>Installazione</h2>
    </>
  )
}
```

## Collegare a un sito esterno {#link-esterno}
sintassi: <a href='https://…' target='_blank' rel='noopener noreferrer'>
cosa: Per gli indirizzi fuori dal sito usa un normale `<a>`: `Link` serve alla navigazione interna, con precaricamento e senza ricaricare la pagina.
cerca: link esterno target blank noopener noreferrer anchor url fuori sito
livello: base

`rel='noopener noreferrer'` evita che la pagina aperta possa controllare quella di partenza.

```tsx
// app/Fonte.tsx
export default function Fonte() {
  return (
    <a href='https://nextjs.org/docs' target='_blank' rel='noopener noreferrer'>
      Documentazione
    </a>
  )
}
```

## Mostrare che la navigazione è in corso {#use-link-status}
sintassi: const { pending } = useLinkStatus()
cosa: Dentro un `Link` indica se quel collegamento sta caricando la pagina: serve per un piccolo indicatore quando manca il `loading.tsx`.
cerca: useLinkStatus pending caricamento indicatore spinner link attesa navigazione lenta
livello: medio
da: Next.js 15.3

L’hook va in un componente figlio del `Link`, non nello stesso componente che lo disegna. Se la pagina è già precaricata, lo stato `pending` non compare.

```tsx
// app/VoceMenu.tsx
'use client'

import Link, { useLinkStatus } from 'next/link'

function Indicatore() {
  const { pending } = useLinkStatus()
  return <span aria-hidden style={{ opacity: pending ? 1 : 0 }}>…</span>
}

export default function VoceMenu() {
  return <Link href='/report' prefetch={false}>Report <Indicatore /></Link>
}
```

## Sapere quale scheda è attiva nel layout {#layout-segment}
sintassi: useSelectedLayoutSegment()
cosa: Restituisce il segmento attivo subito sotto il layout che contiene il componente, oppure `null`: ideale per schede e menu laterali.
cerca: useSelectedLayoutSegment segmento attivo tab menu layout figlio corrente
livello: base
vedi: next.link-attivo

A differenza di `usePathname` non devi confrontare l’intero percorso: per `/rubrica/preferiti` restituisce `'preferiti'`.

```tsx
// app/rubrica/Scheda.tsx
'use client'

import Link from 'next/link'
import { useSelectedLayoutSegment } from 'next/navigation'

export default function Scheda({ segmento, testo }: { segmento: string; testo: string }) {
  const attivo = useSelectedLayoutSegment() === segmento
  return <Link href={`/rubrica/${segmento}`} aria-current={attivo ? 'page' : undefined}>{testo}</Link>
}
```

## Costruire le briciole di pane con i segmenti {#layout-segments}
sintassi: useSelectedLayoutSegments()
cosa: Restituisce l’array di tutti i segmenti attivi sotto il layout: con `/rubrica/amici/7` è `['amici', '7']`, utile per le briciole di pane.
cerca: useSelectedLayoutSegments breadcrumb briciole percorso segmenti array navigazione
livello: medio

L’array include anche i gruppi di rotte `(nome)`: filtrali se non vuoi mostrarli.

```tsx
// app/rubrica/Briciole.tsx
'use client'

import { useSelectedLayoutSegments } from 'next/navigation'

export default function Briciole() {
  const segmenti = useSelectedLayoutSegments().filter((s) => !s.startsWith('('))
  return <nav aria-label='Percorso'>Rubrica / {segmenti.join(' / ')}</nav>
}
```

## Precaricare una pagina dal codice {#router-prefetch}
sintassi: router.prefetch(percorso)
cosa: Scarica in anticipo una rotta, per esempio al passaggio del mouse su un elemento che non è un `Link`.
cerca: router.prefetch precaricare programmatico hover anticipare pagina useRouter
livello: avanzato

Funziona solo in produzione: in `next dev` la chiamata non fa niente.

```tsx
// app/PulsanteReport.tsx
'use client'

import { useRouter } from 'next/navigation'

export default function PulsanteReport() {
  const router = useRouter()
  return (
    <button onMouseEnter={() => router.prefetch('/report')} onClick={() => router.push('/report')}>
      Report
    </button>
  )
}
```

## Mostrare l’attesa durante router.push {#router-transition}
sintassi: startTransition(() => router.push(percorso))
cosa: Avvolgere la navigazione in una transizione dà il valore `inCorso`: il pulsante resta attivo e puoi mostrare un messaggio mentre la pagina carica.
cerca: useTransition router push pending attesa navigazione spinner isPending
livello: medio
vedi: next.use-link-status

```tsx
// app/Vai.tsx
'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'

export default function Vai() {
  const router = useRouter()
  const [inCorso, avvia] = useTransition()
  return (
    <button disabled={inCorso} onClick={() => avvia(() => router.push('/report'))}>
      {inCorso ? 'Apro…' : 'Apri il report'}
    </button>
  )
}
```

## Reindirizzare con codice 308 {#redirect-permanente}
sintassi: permanentRedirect(percorso)
cosa: Come `redirect` ma risponde 308: dice a browser e motori di ricerca che la pagina si è spostata per sempre.
cerca: permanentRedirect 308 301 spostamento permanente seo redirect server
livello: base
vedi: next.redirect

Per la pagina vecchia che ha un indirizzo nuovo: i motori di ricerca aggiornano l’indice.

```tsx
// app/vecchia-rubrica/page.tsx
import { permanentRedirect } from 'next/navigation'

export default function VecchiaRubrica() {
  permanentRedirect('/rubrica')
}
```

## Cambiare l’indirizzo con la History API {#history-api}
sintassi: window.history.pushState(null, '', '?chiave=valore')
cosa: `pushState` e `replaceState` aggiornano l’indirizzo senza chiedere dati al server; `useSearchParams` e `usePathname` si aggiornano da soli.
cerca: history pushState replaceState url senza ricaricare ordinamento filtro client searchparams
livello: medio
vedi: next.cambia-query

Utile per ordinamenti e filtri già in memoria. Ogni chiamata aggiunge o sostituisce una voce della cronologia.

```tsx
// app/Ordine.tsx
'use client'

import { useSearchParams } from 'next/navigation'

export default function Ordine() {
  const ordine = useSearchParams().get('ordine') ?? 'nome'
  const cambia = (valore: string) => {
    const parametri = new URLSearchParams(window.location.search)
    parametri.set('ordine', valore)
    window.history.pushState(null, '', `?${parametri}`)
  }
  return <button onClick={() => cambia('citta')}>Ordine: {ordine}</button>
}
```
