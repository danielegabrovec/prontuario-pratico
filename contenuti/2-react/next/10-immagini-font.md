---
argomento: immagini-font
titolo: Immagini e font
intro: Il componente Image, le immagini remote, i formati e i font con next/font.
---

## Mostrare un’immagine ottimizzata {#image-public}
sintassi: <Image src alt width height />
cosa: `Image` ridimensiona, comprime e carica in modo pigro le immagini: `width` e `height` riservano lo spazio e evitano lo scatto del layout.
cerca: next/image immagine ottimizzata width height alt lazy loading logo
livello: base

`alt` è obbligatorio. Per un’immagine solo decorativa scrivi `alt=''`.

```tsx
// app/page.tsx
import Image from 'next/image'

export default function Home() {
  return <Image src='/logo.png' alt='Logo della rubrica' width={160} height={48} />
}
```

## Importare un’immagine locale {#image-import}
sintassi: import foto from './foto.jpg'
cosa: Importando il file, Next.js ne legge larghezza e altezza da solo: non devi indicarle e puoi usare il segnaposto sfocato.
cerca: import immagine locale staticimageData blur automatico dimensioni file
livello: base

Il file sta accanto al componente, non in `public`.

```tsx
// app/contatti/anna/page.tsx
import Image from 'next/image'
import foto from './anna.jpg'

export default function Anna() {
  return <Image src={foto} alt='Anna Bianchi' placeholder='blur' />
}
```

## Far riempire il contenitore a un’immagine {#image-fill}
sintassi: <Image fill style={{ objectFit: 'cover' }} />
cosa: Con `fill` non servono dimensioni: l’immagine occupa il genitore, che deve avere `position: relative` e una misura.
cerca: fill contenitore cover sfondo responsive position relative object-fit
livello: base

```tsx
// app/page.tsx
import Image from 'next/image'

export default function Copertina() {
  return (
    <div style={{ position: 'relative', width: 400, height: 240 }}>
      <Image src='/copertina.jpg' alt='Copertina' fill style={{ objectFit: 'cover' }} />
    </div>
  )
}
```

## Scegliere la dimensione con sizes {#image-sizes}
sintassi: sizes='(max-width: 768px) 100vw, 50vw'
cosa: `sizes` dice al browser quanto spazio occupa l’immagine, così Next.js sceglie il file della larghezza giusta e non scarica byte inutili.
cerca: sizes responsive srcset larghezza viewport vw prestazioni immagine fill
livello: base

Con `fill` e senza `sizes` il browser presume la larghezza dell’intero schermo.

```tsx
// app/page.tsx
import Image from 'next/image'

export default function Galleria() {
  return (
    <div style={{ position: 'relative', aspectRatio: '16 / 9' }}>
      <Image src='/paesaggio.jpg' alt='Paesaggio' fill sizes='(max-width: 768px) 100vw, 50vw' />
    </div>
  )
}
```

## Precaricare l’immagine principale {#image-preload}
sintassi: <Image preload />
cosa: Per l’immagine più grande della pagina (LCP) `preload` aggiunge un precaricamento nell’intestazione e disattiva il caricamento pigro.
cerca: preload priority lcp hero immagine principale prestazioni eager
livello: medio
da: Next.js 16

La proprietà `priority` delle versioni precedenti è deprecata dalla 16: usa `preload`, oppure `loading='eager'` se vuoi solo togliere il caricamento pigro.

```tsx
// app/page.tsx
import Image from 'next/image'

export default function Hero() {
  return <Image src='/hero.jpg' alt='Copertina' width={1200} height={600} preload />
}
```

## Autorizzare le immagini di un altro sito {#image-remote-config}
sintassi: images: { remotePatterns: [{ protocol, hostname, pathname }] }
cosa: Le immagini esterne passano dall’ottimizzatore solo se l’indirizzo corrisponde a un modello dichiarato in `next.config.ts`.
cerca: remotePatterns domini esterni hostname config immagini cdn host non configurato
livello: medio

L’opzione `images.domains` è deprecata: usa `remotePatterns`, che permette di limitare protocollo e percorso.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'immagini.example.com', pathname: '/foto/**' },
    ],
  },
}

export default nextConfig
```

## Mostrare un’immagine di un altro sito {#image-remota}
sintassi: <Image src='https://…' width height />
cosa: Per un’immagine remota servono sempre `width` e `height` (o `fill`) e l’autorizzazione in `remotePatterns`, altrimenti Next.js dà errore.
cerca: immagine remota url esterno https cdn avatar hostname error
livello: medio

```tsx
// app/contatti/page.tsx
import Image from 'next/image'

export default function Avatar() {
  return (
    <Image
      src='https://immagini.example.com/foto/anna.jpg'
      alt='Anna Bianchi'
      width={96}
      height={96}
    />
  )
}
```

## Mostrare un segnaposto sfocato {#image-blur}
sintassi: placeholder='blur' blurDataURL='data:…'
cosa: Mostra una miniatura sfocata mentre l’immagine si carica; per le immagini remote devi fornire tu `blurDataURL`.
cerca: blur placeholder sfocato miniatura caricamento base64 effetto
livello: medio

```tsx
// app/contatti/page.tsx
import Image from 'next/image'

const sfocata = 'data:image/gif;base64,R0lGODlhAQABAIAAAMLCwgAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw=='

export default function Foto() {
  return (
    <Image src='/anna.jpg' alt='Anna' width={200} height={200} placeholder='blur' blurDataURL={sfocata} />
  )
}
```

## Cambiare la qualità dell’immagine {#image-quality}
sintassi: <Image quality={90} /> · images.qualities
cosa: `quality` va da 1 a 100 e il valore predefinito è 75; dalla 16 sono ammessi solo i valori elencati in `images.qualities` (per default solo 75).
cerca: quality qualità compressione qualities config immagine nitida
livello: avanzato

Con un valore non elencato Next.js lo arrotonda al più vicino consentito. Aggiungi `images: { qualities: [75, 90] }` al file di configurazione.

```tsx
// app/page.tsx
import Image from 'next/image'

export default function Nitida() {
  return <Image src='/stampa.jpg' alt='Stampa' width={800} height={600} quality={90} />
}
```

## Saltare l’ottimizzazione {#image-unoptimized}
sintassi: <Image unoptimized />
cosa: Serve il file così com’è, senza ridimensionarlo: utile per SVG, GIF animate o quando le immagini sono già ottimizzate altrove.
cerca: unoptimized svg gif originale senza ottimizzazione export statico
livello: medio

Con `output: 'export'` l’ottimizzatore non esiste: imposta `images: { unoptimized: true }` nella configurazione.

```tsx
// app/page.tsx
import Image from 'next/image'

export default function Simbolo() {
  return <Image src='/simbolo.svg' alt='Simbolo' width={64} height={64} unoptimized />
}
```

## Caricare un font di Google {#font-google}
sintassi: import { Inter } from 'next/font/google'
cosa: `next/font` scarica il font alla build e lo serve dal tuo dominio: niente richieste a Google, niente scatti di layout.
cerca: font google inter roboto tipografia subsets caricamento layout
livello: base

```tsx
// app/layout.tsx
import { Inter } from 'next/font/google'
import type { ReactNode } from 'react'

const inter = Inter({ subsets: ['latin'] })

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang='it' className={inter.className}>
      <body>{children}</body>
    </html>
  )
}
```

## Usare un font come variabile CSS {#font-variabile}
sintassi: Inter({ variable: '--font-inter' })
cosa: Con `variable` il font diventa una variabile CSS: la usi nei fogli di stile o in Tailwind, anche per più font nello stesso progetto.
cerca: variable css custom property font tailwind var --font più font
livello: base

Il valore di `inter.variable` è il nome della classe da mettere sul tag `html`.

```tsx
// app/layout.tsx
import { Inter } from 'next/font/google'
import type { ReactNode } from 'react'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang='it' className={inter.variable}><body>{children}</body></html>
}
```

## Scegliere peso, stile e display del font {#font-opzioni}
sintassi: Roboto({ weight, style, display, subsets })
cosa: Per i font non variabili indica i pesi con `weight`; `display: 'swap'` mostra subito il testo con un font di riserva.
cerca: weight style display swap roboto pesi corsivo opzioni font
livello: medio

Per i font variabili (come Inter) `weight` è facoltativo.

```tsx
// app/layout.tsx
import { Roboto } from 'next/font/google'
import type { ReactNode } from 'react'

const roboto = Roboto({ weight: ['400', '700'], style: ['normal', 'italic'], subsets: ['latin'], display: 'swap' })

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang='it' className={roboto.className}><body>{children}</body></html>
}
```

## Usare un font tuo {#font-locale}
sintassi: import localFont from 'next/font/local'
cosa: Carica un file `woff2` che hai nel progetto: Next.js lo ottimizza e lo serve come i font di Google.
cerca: local font woff2 file proprio font personalizzato localFont brand
livello: medio

```tsx
// app/layout.tsx
import localFont from 'next/font/local'
import type { ReactNode } from 'react'

const marchio = localFont({ src: './fonts/Marchio.woff2', display: 'swap' })

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang='it' className={marchio.className}><body>{children}</body></html>
}
```

## Servire le immagini in AVIF e WebP {#image-formats}
sintassi: images: { formats: ['image/avif', 'image/webp'] }
cosa: Per impostazione predefinita Next.js serve WebP; aggiungendo AVIF i browser che lo capiscono ricevono file più piccoli, ma il primo ridimensionamento è più lento.
cerca: formats avif webp formato immagini compressione ottimizzatore config peso file
livello: base

L’ordine conta: il primo formato accettato dal browser vince.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: { formats: ['image/avif', 'image/webp'] },
}

export default nextConfig
```

## Permettere query string sulle immagini locali {#image-local-patterns}
sintassi: images: { localPatterns: [{ pathname, search }] }
cosa: Dalla 16 un’immagine locale con query string, come `/foto.jpg?v=2`, è accettata solo se `localPatterns` la dichiara: `search` indica la query consentita.
cerca: localPatterns query string immagine locale versione cache busting search pathname errore
livello: medio
da: Next.js 16

Senza il modello l’ottimizzatore risponde con un errore 400 per quell’immagine.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    localPatterns: [{ pathname: '/immagini/**', search: '?v=2' }],
  },
}

export default nextConfig
```

## Scegliere quanto restano in cache le immagini {#image-min-ttl}
sintassi: images: { minimumCacheTTL: secondi }
cosa: Tempo minimo, in secondi, in cui l’immagine ottimizzata resta in cache. Dalla 16 il valore predefinito è 14400 (4 ore) e non più 60.
cerca: minimumCacheTTL cache immagini ttl revalidate ottimizzatore secondi durata aggiornare
livello: medio
da: Next.js 16

Se cambi spesso un’immagine mantenendo lo stesso nome, abbassa il valore o cambia nome al file.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: { minimumCacheTTL: 60 * 60 * 24 },
}

export default nextConfig
```

## Servire immagini da un CDN con un loader {#image-loader}
sintassi: <Image loader={funzione} />
cosa: Un `loader` costruisce l’indirizzo di ogni dimensione per un servizio di immagini esterno (Cloudinary, Imgix…): Next.js non ottimizza, usa il servizio.
cerca: loader custom cdn cloudinary imgix imageloaderprops srcset servizio esterno immagini
livello: medio

La funzione deve stare in un Client Component, perché viene passata come proprietà.

```tsx
// app/Foto.tsx
'use client'

import Image, { type ImageLoaderProps } from 'next/image'

const loader = ({ src, width, quality }: ImageLoaderProps) =>
  `https://cdn.example.com/${src}?w=${width}&q=${quality ?? 75}`

export default function Foto() {
  return <Image loader={loader} src='anna.jpg' alt='Anna Bianchi' width={400} height={300} />
}
```

## Cambiare immagine per tema chiaro o scuro {#image-get-props}
sintassi: getImageProps({ src, alt, width, height })
cosa: Restituisce le proprietà che `Image` passerebbe all’`<img>`, senza disegnare il componente: serve per `<picture>` e per scegliere un’immagine in base al tema o allo schermo.
cerca: getImageProps picture source art direction srcset tema scuro immagine responsive media query
livello: avanzato

Si usa anche per `background-image` con `image-set`, dove un componente non può arrivare.

```tsx
// app/Copertina.tsx
import { getImageProps } from 'next/image'

export default function Copertina() {
  const comune = { alt: 'Copertina', width: 800, height: 400 }
  const scuro = getImageProps({ ...comune, src: '/copertina-scuro.jpg' }).props.srcSet
  const { srcSet: chiaro, ...resto } = getImageProps({ ...comune, src: '/copertina.jpg' }).props
  return (
    <picture>
      <source media='(prefers-color-scheme: dark)' srcSet={scuro} />
      <img srcSet={chiaro} {...resto} />
    </picture>
  )
}
```

## Mostrare un’immagine di riserva in caso di errore {#image-on-error}
sintassi: <Image onError={() => …} />
cosa: `onError` scatta se l’immagine non si carica: sostituisci l’indirizzo con una figura di riserva, per esempio un avatar vuoto.
cerca: onError immagine rotta fallback avatar placeholder 404 caricamento fallito src stato
livello: medio

Serve un Client Component, perché la funzione è un gestore di evento.

```tsx
// app/Avatar.tsx
'use client'

import Image from 'next/image'
import { useState } from 'react'

export default function Avatar({ src }: { src: string }) {
  const [rotta, setRotta] = useState(false)
  return (
    <Image src={rotta ? '/avatar-vuoto.svg' : src} alt='Avatar' width={64} height={64} onError={() => setRotta(true)} />
  )
}
```

## Impostare un font di riserva {#font-fallback}
sintassi: Inter({ fallback: ['system-ui'], adjustFontFallback: true })
cosa: `fallback` elenca i font di sistema da usare finché il font non è pronto; `adjustFontFallback` ne regola le misure per ridurre lo spostamento del testo (CLS).
cerca: fallback adjustFontFallback cls layout shift font sistema swap preload subsets
livello: medio
vedi: next.font-opzioni

```tsx
// app/layout.tsx
import { Inter } from 'next/font/google'
import type { ReactNode } from 'react'

const inter = Inter({ subsets: ['latin'], fallback: ['system-ui', 'Arial'], adjustFontFallback: true })

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang='it' className={inter.className}><body>{children}</body></html>
}
```

## Caricare più file per lo stesso font locale {#font-locale-multiplo}
sintassi: localFont({ src: [{ path, weight, style }] })
cosa: Con un elenco in `src` ogni file ha il suo peso e stile: il browser usa quello giusto per normale e grassetto, come una sola famiglia.
cerca: localFont src array weight style regular bold più file woff2 famiglia peso
livello: medio
vedi: next.font-locale

```tsx
// app/layout.tsx
import localFont from 'next/font/local'
import type { ReactNode } from 'react'

const marchio = localFont({
  src: [
    { path: './fonts/Marchio-Regular.woff2', weight: '400', style: 'normal' },
    { path: './fonts/Marchio-Bold.woff2', weight: '700', style: 'normal' },
  ],
})

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang='it' className={marchio.className}><body>{children}</body></html>
}
```
