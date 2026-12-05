---
argomento: internazionalizzazione
titolo: Siti in più lingue
intro: Segmento [lang], dizionari, redirect del proxy, cambio lingua e formati con Intl.
---

## Mettere la lingua nell’indirizzo e nel layout {#i18n-layout-lang}
sintassi: app/[lang]/layout.tsx con <html lang={lang}>
cosa: Con tutte le pagine dentro `app/[lang]` il layout riceve la lingua, la scrive nell’attributo `lang` di `html` e mostra la 404 per le lingue non supportate.
cerca: i18n layout lang html attributo lingua generateStaticParams notFound multilingua segmento
livello: base
vedi: next.ricetta-lingua, next.static-params

L’attributo `lang` serve ai lettori di schermo e ai motori di ricerca.

```tsx
// app/[lang]/layout.tsx
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

const lingue = ['it', 'en']

export function generateStaticParams() {
  return lingue.map((lang) => ({ lang }))
}

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!lingue.includes(lang)) notFound()
  return <html lang={lang}><body>{children}</body></html>
}
```

## Dichiarare un tipo per le lingue ammesse {#i18n-tipo-lingua}
sintassi: valore is Lingua
cosa: Un elenco `as const` e una funzione che restringe il tipo: dopo il controllo il codice sa che la stringa dell’indirizzo è una lingua valida e non un testo qualsiasi.
cerca: tipo lingua type guard as const locale validazione stringa union lingue supportate
livello: base

```ts
// lib/lingue.ts
export const lingue = ['it', 'en', 'de'] as const
export type Lingua = (typeof lingue)[number]

export function eLingua(valore: string): valore is Lingua {
  return (lingue as readonly string[]).includes(valore)
}
```

## Tenere un file di testi per ogni lingua {#i18n-dizionari-file}
sintassi: () => import('./it').then((m) => m.default)
cosa: Ogni lingua ha il suo modulo e un `import()` dinamico carica solo quello richiesto: un visitatore italiano non scarica i testi tedeschi.
cerca: dizionari traduzioni dictionaries import dinamico testi json lingua lazy server-only
livello: medio
vedi: next.ricetta-lingua

Il modulo importa `server-only`: i dizionari restano sul server e nel browser arrivano solo i testi usati.

```ts prepara
// file: it.ts
export default { titolo: 'La mia rubrica', aggiungi: 'Aggiungi contatto' }
```

```ts prepara
// file: en.ts
export default { titolo: 'My address book', aggiungi: 'Add contact' }
```

```ts
// app/[lang]/dizionari.ts
import 'server-only'

const dizionari = {
  it: () => import('./it').then((m) => m.default),
  en: () => import('./en').then((m) => m.default),
}

export type Lingua = keyof typeof dizionari

export const leggiDizionario = (lingua: Lingua) => dizionari[lingua]()
```

## Aggiungere la lingua all’indirizzo con il proxy {#i18n-proxy-prefisso}
sintassi: NextResponse.redirect(new URL(`/${lingua}${pathname}`, request.url))
cosa: Se l’indirizzo non comincia con una lingua nota il proxy sceglie quella del browser (o quella predefinita) e reindirizza: `/contatti` diventa `/it/contatti`.
cerca: proxy redirect prefisso lingua accept-language locale indirizzo senza lingua i18n routing
livello: medio
vedi: next.proxy-lingua

Il `matcher` salta API, file interni e file con estensione, che non devono avere il prefisso.

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server'

const lingue = ['it', 'en']

export function proxy(richiesta: NextRequest) {
  const { pathname } = richiesta.nextUrl
  if (lingue.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return
  const preferita = richiesta.headers.get('accept-language')?.slice(0, 2) ?? 'it'
  const lingua = lingue.includes(preferita) ? preferita : 'it'
  return NextResponse.redirect(new URL(`/${lingua}${pathname}`, richiesta.url))
}

export const config = { matcher: ['/((?!api|_next|.*\\..*).*)'] }
```

## Cambiare lingua restando sulla stessa pagina {#i18n-cambio-lingua}
sintassi: usePathname().split('/')
cosa: Il selettore prende il percorso corrente, toglie il primo segmento (la lingua) e costruisce un collegamento per ogni lingua verso la stessa pagina.
cerca: cambio lingua selettore switcher language usePathname segmento link bandiera menu lingue
livello: medio

```tsx
// app/CambioLingua.tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function CambioLingua({ lingue }: { lingue: string[] }) {
  const [, , ...resto] = usePathname().split('/')
  return (
    <nav>
      {lingue.map((l) => <Link key={l} href={`/${l}/${resto.join('/')}`}>{l.toUpperCase()}</Link>)}
    </nav>
  )
}
```

## Formattare numeri, valute e date {#i18n-formati}
sintassi: new Intl.NumberFormat(lingua, { style: 'currency', currency: 'EUR' })
cosa: `Intl` è nel linguaggio e formatta secondo la lingua: separatori dei decimali, simbolo della valuta e ordine di giorno e mese cambiano da soli.
cerca: intl numberformat datetimeformat valuta euro data formato locale numeri separatori formattare
concetto: numero.formatta
livello: base

Passa sempre la lingua dell’indirizzo: senza, il server usa quella della macchina e il risultato cambia fra ambienti.

```ts
// lib/formati.ts
export function formatta(lingua: string) {
  const prezzo = new Intl.NumberFormat(lingua, { style: 'currency', currency: 'EUR' }).format(1234.5)
  const data = new Intl.DateTimeFormat(lingua, { dateStyle: 'long' }).format(new Date('2026-12-05'))
  return { prezzo, data }
}
```

## Scrivere plurali corretti con Intl.PluralRules {#i18n-plurali}
sintassi: new Intl.PluralRules(lingua).select(n)
cosa: `select` restituisce la categoria del plurale (`one`, `other`…) secondo la lingua: con una tabella di forme scrivi «1 contatto» e «3 contatti» senza `if` sparsi.
cerca: plurali intl pluralrules singolare plurale traduzione contatore forme one other
livello: medio

Alcune lingue hanno più categorie dell’italiano: prevedi sempre un valore di riserva.

```ts
// lib/plurali.ts
const regole = new Intl.PluralRules('it')
const forme: Record<string, string> = { one: 'contatto', other: 'contatti' }

export function contaContatti(n: number): string {
  return `${n} ${forme[regole.select(n)] ?? forme.other}`
}
```

## Leggere la lingua ovunque con next/root-params {#i18n-root-params}
sintassi: import { lang } from 'next/root-params'
cosa: Per il segmento che precede il layout radice, `next/root-params` esporta una funzione `async` con il suo nome: la lingua si legge in qualunque Server Component, senza passarla come proprietà.
cerca: root-params next/root-params lingua locale layout radice parametro globale server component
livello: avanzato
da: Next.js 16.3
prova: doc

I tipi si generano con `next dev`, `next build` o `next typegen`. Non vale nei Client Component, nelle Server Action e nei route handler.

```tsx
// app/[lang]/layout.tsx
import { lang } from 'next/root-params'

export default async function RootLayout(props: LayoutProps<'/[lang]'>) {
  return (
    <html lang={await lang()}>
      <body>{props.children}</body>
    </html>
  )
}
```
