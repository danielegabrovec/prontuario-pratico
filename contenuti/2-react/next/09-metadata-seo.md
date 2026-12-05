---
argomento: metadata-seo
titolo: Metadati e SEO
intro: Titolo, descrizione, Open Graph, sitemap, robots, icone e immagini di anteprima.
---

## Titolo e descrizione della pagina {#metadata-statico}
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

## Modello per i titoli {#titolo-template}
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

## Metadati calcolati con generateMetadata {#generate-metadata}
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

## Anteprima per i social con Open Graph {#open-graph}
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

## Indirizzo di base per i metadati {#metadata-base}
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

## URL canonico e lingue alternative {#canonical}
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

## Colore del tema e viewport {#viewport}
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

## Icone e favicon {#icone}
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

## Immagine Open Graph generata dal codice {#og-image}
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

## Dati strutturati JSON-LD {#json-ld}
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
