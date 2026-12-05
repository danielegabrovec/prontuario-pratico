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

## Immagine che riempie il contenitore {#image-fill}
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

## Dimensioni diverse per ogni schermo {#image-sizes}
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

## Segnaposto sfocato {#image-blur}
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

## Font come variabile CSS {#font-variabile}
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

## Peso, stile e visualizzazione del font {#font-opzioni}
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
