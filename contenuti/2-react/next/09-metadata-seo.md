---
argomento: metadata-seo
titolo: Metadati e SEO
intro: Titolo, descrizione, Open Graph, sitemap, robots, icone e immagini di anteprima.
---

## Impostare titolo e descrizione della pagina {#metadata-statico}
sintassi: export const metadata: Metadata = { title, description }
cosa: Un oggetto `metadata` esportato da una pagina o da un layout imposta i tag `title` e `meta` nell’intestazione del documento.
cerca: title description head meta seo metadata statici tag pagina
concetto: web.metadati
livello: base

Funziona solo nei Server Component: un file con `'use client'` non può esportare `metadata`.

```tsx
// app/contatti/page.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contatti',
  description: 'Tutti i contatti della rubrica.',
}

export default function Contatti() {
  return <h1>Contatti</h1>
}
```

## Aggiungere un suffisso a tutti i titoli {#titolo-template}
sintassi: title: { default, template: '%s | Sito' }
cosa: Nel layout il `template` aggiunge un suffisso al titolo di ogni pagina figlia; `default` vale quando la pagina non ne ha uno.
cerca: title template suffisso titolo default absolute nome sito
livello: base

Per ignorare il modello in una pagina usa `title: { absolute: 'Titolo intero' }`.

```tsx
// app/layout.tsx
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: { default: 'Rubrica', template: '%s | Rubrica' },
}

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang='it'><body>{children}</body></html>
}
```

## Calcolare i metadati con generateMetadata {#generate-metadata}
sintassi: export async function generateMetadata({ params }): Promise<Metadata>
cosa: Per le pagine dinamiche costruisce i metadati dai dati: riceve `params` e `searchParams` come Promise e restituisce l’oggetto `Metadata`.
cerca: generateMetadata dinamico titolo da dati params async seo pagina dettaglio
concetto: web.metadati
livello: base

Le richieste `fetch` identiche in `generateMetadata` e nella pagina vengono eseguite una volta sola.

```tsx
// app/contatti/[id]/page.tsx
import type { Metadata } from 'next'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  return { title: `Contatto ${id}` }
}

export default async function Contatto({ params }: Props) {
  return <h1>Contatto {(await params).id}</h1>
}
```

## Impostare l’anteprima social con Open Graph {#open-graph}
sintassi: openGraph: { title, description, images }
cosa: I tag Open Graph decidono titolo, testo e immagine che appaiono quando condividi il collegamento su social e chat.
cerca: open graph og social condivisione anteprima facebook whatsapp immagine
livello: base

L’immagine dovrebbe essere di 1200 per 630 pixel.

```tsx
// app/page.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  openGraph: {
    title: 'Rubrica',
    description: 'I tuoi contatti sempre con te.',
    siteName: 'Rubrica',
    locale: 'it_IT',
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630 }],
  },
}
```

## Impostare il dominio con metadataBase {#metadata-base}
sintassi: metadataBase: new URL('https://sito.example.com')
cosa: Imposta il dominio da cui partire per trasformare in assoluti i percorsi relativi di immagini, canonical e collegamenti nei metadati.
cerca: metadataBase url assoluto dominio og image canonical errore relativo
livello: medio

Senza `metadataBase`, un’immagine Open Graph con percorso relativo genera un avviso alla build.

```tsx
// app/layout.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  metadataBase: new URL('https://rubrica.example.com'),
}
```

## Dichiarare l’URL canonico e le lingue {#canonical}
sintassi: alternates: { canonical, languages }
cosa: Dichiara agli indicizzatori quale è l’indirizzo ufficiale della pagina e dove trovare le versioni nelle altre lingue.
cerca: canonical alternates hreflang duplicati lingue seo url ufficiale
livello: medio

```tsx
// app/contatti/page.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  alternates: {
    canonical: '/contatti',
    languages: { 'en-US': '/en/contacts' },
  },
}
```

## Escludere una pagina dai motori di ricerca {#robots-meta}
sintassi: robots: { index: false, follow: false }
cosa: Inserisce il tag `meta robots` che chiede di non indicizzare la pagina né seguire i suoi collegamenti: per aree private e bozze.
cerca: noindex nofollow robots indicizzazione privato bozza motori ricerca
livello: base

```tsx
// app/area-riservata/page.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function AreaRiservata() {
  return <h1>Area riservata</h1>
}
```

## Generare robots.txt {#robots-ts}
sintassi: app/robots.ts → MetadataRoute.Robots
cosa: Un file `robots.ts` restituisce le regole per i crawler; Next.js serve il risultato come `/robots.txt`.
cerca: robots.txt crawler disallow allow sitemap regole file
livello: base

```ts
// app/robots.ts
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/privato/' },
    sitemap: 'https://rubrica.example.com/sitemap.xml',
  }
}
```

## Generare sitemap.xml {#sitemap-ts}
sintassi: app/sitemap.ts → MetadataRoute.Sitemap
cosa: Un file `sitemap.ts` restituisce l’elenco degli indirizzi del sito: Next.js lo serve come `/sitemap.xml`.
cerca: sitemap.xml indirizzi pagine indicizzazione lastModified priority seo
livello: base

```ts
// app/sitemap.ts
import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: 'https://rubrica.example.com', lastModified: new Date(), priority: 1 },
    { url: 'https://rubrica.example.com/contatti', changeFrequency: 'weekly' },
  ]
}
```

## Impostare viewport e colore del tema {#viewport}
sintassi: export const viewport: Viewport
cosa: Dalla 14 viewport e colore del tema stanno in un export separato `viewport`, non più dentro `metadata`.
cerca: viewport themeColor initialScale colorScheme meta mobile barra browser
livello: medio

Se i valori dipendono dai dati usa `generateViewport`.

```tsx
// app/layout.tsx
import type { Viewport } from 'next'

export const viewport: Viewport = {
  themeColor: '#0a7d5a',
  width: 'device-width',
  initialScale: 1,
}
```

## Impostare icone e favicon {#icone}
sintassi: icons: { icon, apple }
cosa: Le icone si dichiarano in `metadata.icons` oppure mettendo `icon.png` e `apple-icon.png` direttamente dentro `app/`.
cerca: favicon icon apple-touch-icon icona sito tab browser
livello: base

Con i file nella cartella `app` Next.js genera da solo i tag corretti.

```tsx
// app/layout.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  icons: { icon: '/icona.svg', apple: '/apple-touch-icon.png' },
}
```

## Generare l’immagine Open Graph dal codice {#og-image}
sintassi: app/opengraph-image.tsx con ImageResponse
cosa: Un file `opengraph-image.tsx` disegna l’immagine di anteprima con JSX e CSS limitato: Next.js la serve e la collega ai metadati.
cerca: opengraph-image imageresponse next/og satori anteprima dinamica immagine
livello: avanzato

Usa solo `flex` per il layout: la libreria che disegna non supporta tutto il CSS.

```tsx
// app/opengraph-image.tsx
import { ImageResponse } from 'next/og'

export const alt = 'Rubrica'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Immagine() {
  return new ImageResponse(
    <div style={{ display: 'flex', fontSize: 96, padding: 80 }}>Rubrica</div>,
    size,
  )
}
```

## Aggiungere dati strutturati JSON-LD {#json-ld}
sintassi: <script type='application/ld+json'>
cosa: Inserisci i dati strutturati di schema.org in un tag `script`: aiutano i motori di ricerca a capire il contenuto della pagina.
cerca: json-ld schema.org dati strutturati rich snippet script seo persona
livello: avanzato

Sostituisci `<` con `\u003c` per evitare iniezioni di HTML nel JSON.

```tsx
// app/contatti/[id]/page.tsx
export default function Contatto() {
  const dati = { '@context': 'https://schema.org', '@type': 'Person', name: 'Anna Bianchi' }
  const json = JSON.stringify(dati).replace(/</g, '\\u003c')
  return <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: json }} />
}
```

## Ereditare i metadati del genitore {#metadata-parent}
sintassi: generateMetadata(props, parent: ResolvingMetadata)
cosa: Il secondo argomento restituisce i metadati già risolti dai layout superiori, per estenderli, per esempio aggiungendo immagini a quelle esistenti.
cerca: resolvingmetadata parent ereditare estendere metadati immagini layout
livello: avanzato

```tsx
// app/contatti/[id]/page.tsx
import type { Metadata, ResolvingMetadata } from 'next'

export async function generateMetadata(
  _props: { params: Promise<{ id: string }> },
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const immagini = (await parent).openGraph?.images ?? []
  return { openGraph: { images: ['/foto-contatto.png', ...immagini] } }
}

export default function Contatto() {
  return <h1>Contatto</h1>
}
```

## Rendere il sito installabile con un manifest {#manifest-ts}
sintassi: app/manifest.ts → MetadataRoute.Manifest
cosa: Un file `manifest.ts` restituisce il manifest dell’app web: nome, colori e icone che servono a installare il sito sul telefono (PWA).
cerca: manifest pwa web app installabile icone start_url display standalone theme_color
concetto: web.manifest-app
livello: medio

Next.js lo serve come `/manifest.webmanifest` e aggiunge il collegamento nell’HTML.

```ts
// app/manifest.ts
import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Rubrica',
    short_name: 'Rubrica',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#0a7d5a',
    icons: [{ src: '/icona-192.png', sizes: '192x192', type: 'image/png' }],
  }
}
```

## Generare un’immagine Open Graph per pagina {#og-image-dinamica}
sintassi: app/contatti/[id]/opengraph-image.tsx
cosa: Un `opengraph-image.tsx` dentro un segmento dinamico riceve `params` (una Promise dalla 16) e disegna un’anteprima su misura per quel contenuto.
cerca: opengraph-image dinamica params per pagina anteprima social imageresponse segmento id
livello: avanzato
vedi: next.og-image

Il file vale per quella rotta e per le sotto-rotte; l’indirizzo dell’immagine ha un suffisso con un hash.

```tsx
// app/contatti/[id]/opengraph-image.tsx
import { ImageResponse } from 'next/og'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Immagine({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return new ImageResponse(<div style={{ display: 'flex', fontSize: 80 }}>Contatto {id}</div>, size)
}
```

## Generare l’immagine per Twitter e X {#twitter-image}
sintassi: app/twitter-image.tsx
cosa: Lo stesso meccanismo di `opengraph-image`, con il nome `twitter-image`: genera la carta di anteprima per X quando serve una grafica diversa da quella per gli altri social.
cerca: twitter-image x card summary_large_image anteprima immagine twitter generata
livello: medio
vedi: next.og-image

Se manca, X usa l’immagine Open Graph.

```tsx
// app/twitter-image.tsx
import { ImageResponse } from 'next/og'

export const size = { width: 1200, height: 600 }
export const contentType = 'image/png'

export default function ImmagineX() {
  return new ImageResponse(<div style={{ display: 'flex', fontSize: 90 }}>Rubrica</div>, size)
}
```

## Disegnare l’icona del sito con il codice {#icon-tsx}
sintassi: app/icon.tsx con ImageResponse
cosa: Un file `icon.tsx` genera la favicon con JSX, senza file immagine da mantenere: Next.js la collega all’HTML con le dimensioni dichiarate.
cerca: icon.tsx favicon generata imageresponse apple-icon codice dinamica 32x32 icona
livello: medio
vedi: next.icone

Per l’icona di iOS esiste `apple-icon.tsx` con le stesse regole.

```tsx
// app/icon.tsx
import { ImageResponse } from 'next/og'

export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

export default function Icona() {
  return new ImageResponse(<div style={{ display: 'flex', fontSize: 24 }}>R</div>, size)
}
```

## Dividere una sitemap in più file {#generate-sitemaps}
sintassi: export async function generateSitemaps()
cosa: Per siti con decine di migliaia di pagine `generateSitemaps` elenca gli `id` dei file e `sitemap` ne genera uno alla volta; ogni file può avere al massimo 50.000 indirizzi.
cerca: generateSitemaps sitemap grande 50000 indice paginata più sitemap id partizioni
livello: medio
vedi: next.sitemap-ts

Dalla 16 `id` è una Promise: attendila e converti in numero. Gli indirizzi sono `/contatti/sitemap/0.xml`, `/contatti/sitemap/1.xml`.

```ts
// app/contatti/sitemap.ts
import type { MetadataRoute } from 'next'

export async function generateSitemaps() {
  return [{ id: 0 }, { id: 1 }]
}

export default async function sitemap(props: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const inizio = Number(await props.id) * 50000
  return [{ url: `https://rubrica.example.com/contatti/${inizio}` }]
}
```

## Indicare le lingue alternative nella sitemap {#sitemap-lingue}
sintassi: { url, alternates: { languages: {…} } }
cosa: Ogni voce della sitemap può elencare le versioni nelle altre lingue: Next.js scrive i collegamenti `xhtml:link` con `hreflang`, che aiutano Google a servire la lingua giusta.
cerca: sitemap hreflang alternates languages multilingua xhtml link lingue seo
livello: medio
vedi: next.canonical

```ts
// app/sitemap.ts
import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [{
    url: 'https://rubrica.example.com/it/contatti',
    alternates: {
      languages: { en: 'https://rubrica.example.com/en/contacts', de: 'https://rubrica.example.com/de/kontakte' },
    },
  }]
}
```

## Calcolare viewport e colori con generateViewport {#generate-viewport}
sintassi: export function generateViewport(): Viewport
cosa: Come `generateMetadata`, ma per `viewport`: restituisce zoom, `themeColor` e `colorScheme` anche in base ai `params` della rotta.
cerca: generateViewport viewport themecolor dinamico params initialScale colorScheme mobile
livello: medio
vedi: next.viewport

`viewport` e `themeColor` non si mettono più nell’oggetto `metadata`: hanno una esportazione a parte.

```tsx
// app/[tema]/layout.tsx
import type { Viewport } from 'next'

export async function generateViewport({ params }: { params: Promise<{ tema: string }> }): Promise<Viewport> {
  const { tema } = await params
  return { themeColor: tema === 'scuro' ? '#101010' : '#ffffff', initialScale: 1 }
}
```

## Verificare il sito con i motori di ricerca {#metadata-verifica}
sintassi: verification: { google: 'codice' }
cosa: `verification` aggiunge il meta tag di verifica di Google o Yandex; `other` permette qualunque meta tag che non ha un campo dedicato.
cerca: verification google search console yandex meta tag other personalizzato verifica proprietà
livello: base

Il codice si copia dalla pagina di proprietà del sito nella Search Console.

```tsx
// app/layout.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  verification: { google: 'codice-di-verifica', yandex: 'altro-codice' },
  other: { 'msapplication-TileColor': '#0a7d5a' },
}
```

## Ignorare il modello del titolo in una pagina {#title-absolute}
sintassi: title: { absolute: 'Titolo' }
cosa: Con un `template` nel layout ogni titolo viene completato (`Contatti | Rubrica`); `absolute` salta il modello per quella pagina, per esempio nella home.
cerca: title absolute default template ignorare modello titolo pagina home layout
livello: base
vedi: next.titolo-template

```tsx
// app/page.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { absolute: 'Rubrica: i tuoi contatti sempre con te' },
}

export default function Home() {
  return <h1>Rubrica</h1>
}
```

## Descrivere un articolo nei metadati {#metadata-articolo}
sintassi: openGraph: { type: 'article', publishedTime }
cosa: Con `type: 'article'` puoi dichiarare data di pubblicazione, autori e tag: i social e i motori di ricerca li mostrano nell’anteprima.
cerca: openGraph article publishedTime authors tags blog articolo data pubblicazione
livello: medio
vedi: next.open-graph

Le date vanno in formato ISO 8601.

```tsx
// app/blog/nuova-versione/page.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Nuova versione della rubrica',
  openGraph: { type: 'article', publishedTime: '2026-12-05T08:00:00Z', authors: ['Anna Bianchi'], tags: ['rubrica'] },
}

export default function Articolo() {
  return <h1>Nuova versione della rubrica</h1>
}
```

## Riusare gli stessi dati in metadati e pagina {#metadata-dati-condivisi}
sintassi: funzione con cache() usata da generateMetadata e dalla pagina
cosa: `generateMetadata` e la pagina possono chiamare la stessa funzione di lettura: con `cache` di React (o `fetch`) il database viene interrogato una volta sola.
cerca: generateMetadata dati condivisi cache duplicati query database pagina stessa lettura dedup
livello: medio
vedi: next.react-cache

```tsx
// app/contatti/[id]/page.tsx
import type { Metadata } from 'next'
import { cache } from 'react'

type Props = { params: Promise<{ id: string }> }
const leggiContatto = cache(async (id: string) => ({ nome: `Contatto ${id}` }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await leggiContatto((await params).id)).nome }
}

export default async function Pagina({ params }: Props) {
  return <h1>{(await leggiContatto((await params).id)).nome}</h1>
}
```
