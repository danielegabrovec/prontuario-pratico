---
argomento: stile
titolo: Stile e CSS
intro: CSS Modules, fogli globali, variabili, Tailwind, classi condizionali e stile in linea.
---

## Usare un CSS Module in un componente {#css-modules}
sintassi: import stili from './nome.module.css'
cosa: Un file che finisce in `.module.css` ha classi con nome locale: importandolo ottieni un oggetto con le classi, senza conflitti tra componenti.
cerca: css modules module.css classi locali className import scope stili
livello: base
vedi: next.css-modules-classi

Il nome della classe si legge come proprietà: `stili.titolo`. Con trattini serve la parentesi quadra: `stili['titolo-grande']`.

```tsx
// app/contatti/page.tsx
import stili from './contatti.module.css'

export default function Contatti() {
  return <h1 className={stili.titolo}>Contatti</h1>
}
```

## Scrivere il file di un CSS Module {#css-modules-file}
sintassi: .classe { … }
cosa: Dentro il file scrivi CSS normale con selettori di classe: Next.js rinomina ogni classe con un nome univoco, così non si scontra con altre.
cerca: module.css selettore classe locale stile file scope univoco
livello: base

Evita i selettori di solo tag (`h1 { }`) al livello principale: in un modulo devono contenere almeno una classe.

```html prepara
<h1 class='titolo'>Contatti</h1>
```

```css
.titolo {
  color: #0a7d5a;
  font-size: 2rem;
}
```

## Combinare più classi di un modulo {#css-modules-classi}
sintassi: className={`${stili.a} ${stili.b}`}
cosa: Per applicare più classi unisci i nomi in una stringa; per quelle condizionali aggiungi un valore solo se serve.
cerca: più classi unire condizionale join className modulo attiva
concetto: web.stile-condizionale
livello: base

```tsx
// app/Scheda.tsx
import stili from './scheda.module.css'

export default function Scheda({ attiva }: { attiva: boolean }) {
  const classi = [stili.scheda, attiva ? stili.attiva : ''].join(' ')
  return <div className={classi}>Anna Bianchi</div>
}
```

## Caricare il foglio di stile globale {#css-globale}
sintassi: import './globals.css'
cosa: Importa il CSS globale nel layout radice: gli stili valgono per tutta l’app e arrivano al browser con la prima pagina.
cerca: globals.css css globale layout import reset stili base
livello: base

```tsx
// app/layout.tsx
import './globals.css'
import type { ReactNode } from 'react'

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang='it'>
      <body>{children}</body>
    </html>
  )
}
```

## Usare variabili CSS e tema scuro {#css-variabili}
sintassi: :root { --nome: valore } · var(--nome)
cosa: Definisci i colori una volta nel foglio globale come variabili CSS e cambiali con `prefers-color-scheme` per il tema scuro.
cerca: variabili css custom properties root dark mode prefers-color-scheme colori tema
livello: base

```html prepara
<p>Rubrica</p>
```

```css
:root {
  --sfondo: #ffffff;
  --testo: #1a1a1a;
}
@media (prefers-color-scheme: dark) {
  :root {
    --sfondo: #101010;
    --testo: #f0f0f0;
  }
}
body {
  background: var(--sfondo);
  color: var(--testo);
}
```

## Applicare uno stile in linea con style {#stile-inline}
sintassi: style={{ proprieta: valore }}
cosa: `style` vuole un oggetto con proprietà in camelCase: `backgroundColor`, non `background-color`; i numeri diventano pixel.
cerca: style inline oggetto camelCase cssproperties dinamico valore calcolato
livello: base

Va bene per valori calcolati; per il resto preferisci classi, che supportano `:hover` e le media query.

```tsx
// app/Barra.tsx
import type { CSSProperties } from 'react'

export default function Barra({ percentuale }: { percentuale: number }) {
  const stile: CSSProperties = { width: `${percentuale}%`, backgroundColor: '#0a7d5a', height: 8 }
  return <div style={stile} />
}
```

## Applicare classi in modo condizionale {#classi-condizionali}
sintassi: [classi].filter(Boolean).join(' ')
cosa: Costruisci l’elenco di classi con un array e togli i valori vuoti: nessuna libreria necessaria per i casi semplici.
cerca: classi condizionali className clsx classnames filter boolean join dinamiche
concetto: web.stile-condizionale
livello: base

```tsx
// app/Pulsante.tsx
type Props = { testo: string; primario?: boolean; disabilitato?: boolean }

export default function Pulsante({ testo, primario, disabilitato }: Props) {
  const classi = ['pulsante', primario && 'primario', disabilitato && 'spento']
    .filter(Boolean)
    .join(' ')
  return <button className={classi} disabled={disabilitato}>{testo}</button>
}
```

## Installare Tailwind CSS {#tailwind-installa}
sintassi: npm install tailwindcss @tailwindcss/postcss postcss
cosa: Aggiunge Tailwind al progetto con il suo plugin PostCSS; `create-next-app` lo fa già se rispondi sì alla domanda.
cerca: tailwind installare postcss npm utility css setup versione 4
livello: base
prova: fermo

```bash
npm install tailwindcss @tailwindcss/postcss postcss
```

## Configurare PostCSS per Tailwind {#tailwind-postcss}
sintassi: postcss.config.mjs
cosa: Il file nella radice registra il plugin `@tailwindcss/postcss`: con Tailwind 4 non serve nessun `tailwind.config.js`.
cerca: postcss.config.mjs plugin tailwindcss configurazione v4 file
livello: medio
prova: sintassi

I colori e le misure si personalizzano nel CSS con `@theme`, non in JavaScript.

```js
// postcss.config.mjs
const config = {
  plugins: { '@tailwindcss/postcss': {} },
}

export default config
```

## Importare Tailwind nel CSS globale {#tailwind-import}
sintassi: @import 'tailwindcss';
cosa: Una sola riga all’inizio di `globals.css` attiva tutte le classi di utilità di Tailwind.
cerca: import tailwindcss globals.css direttiva layer base inizio foglio
livello: base
prova: doc

```css
@import 'tailwindcss';
```

## Usare le classi di utilità Tailwind {#tailwind-classi}
sintassi: className='classe classe'
cosa: Lo stile si scrive con piccole classi nel markup: spaziature, colori e dimensioni; i prefissi come `md:` e `hover:` gestiscono schermi e stati.
cerca: tailwind classi utility padding colori responsive md hover flex grid
livello: base

```tsx
// app/Scheda.tsx
export default function Scheda({ nome }: { nome: string }) {
  return (
    <div className='rounded-lg border p-4 shadow-sm hover:bg-gray-50 md:p-6'>
      <h2 className='text-lg font-semibold'>{nome}</h2>
    </div>
  )
}
```

## Personalizzare colori e misure con @theme {#tailwind-tema}
sintassi: @theme { --color-nome: valore }
cosa: Il blocco `@theme` nel CSS crea nuove classi: `--color-marchio` diventa `bg-marchio`, `text-marchio` e simili.
cerca: theme personalizzare colori font breakpoint tailwind 4 variabili token
livello: medio
prova: doc

```css
@import 'tailwindcss';

@theme {
  --color-marchio: #0a7d5a;
  --font-titoli: 'Georgia', serif;
}
```

## Usare Sass in un progetto Next.js {#sass-uso}
sintassi: import stili from './scheda.module.scss'
cosa: Dopo `npm install -D sass` i file `.scss` e `.module.scss` funzionano come i CSS e i CSS Module, senza altra configurazione; puoi usare variabili, annidamento e mixin.
cerca: sass scss installare sassoptions mixin variabili nesting module.scss preprocessore
livello: base

Le opzioni del compilatore stanno in `sassOptions` di `next.config.ts`. Con Turbopack non usare il prefisso `~` negli import da `node_modules`.

```tsx
// app/contatti/Scheda.tsx
import stili from './scheda.module.scss'

export default function Scheda({ nome }: { nome: string }) {
  return <div className={stili.scheda}>{nome}</div>
}
```

## Attivare il tema scuro con una classe {#tailwind-dark}
sintassi: @custom-variant dark (&:where(.dark, .dark *))
cosa: In Tailwind 4 `dark:` segue la preferenza del sistema. Con `@custom-variant` lo colleghi alla classe `.dark` sull’elemento `html`, che attivi tu con un pulsante.
cerca: tailwind dark mode classe custom-variant selector tema scuro manuale toggle dark class
concetto: web.tema-scuro
livello: medio
prova: doc

Il pulsante cambia la classe di `document.documentElement` e salva la scelta in un cookie o in `localStorage`.

```css
@import 'tailwindcss';

@custom-variant dark (&:where(.dark, .dark *));
```

## Leggere il tema scuro dal cookie {#tema-cookie}
sintassi: <html className={tema}> dal cookie
cosa: Il layout legge il cookie `tema` sul server e mette la classe su `html`: la prima pagina arriva già col tema giusto, senza lampeggio.
cerca: dark mode cookie tema server flash fouc layout className html senza lampeggio
concetto: web.tema-scuro
livello: medio
vedi: next.tailwind-dark

Leggere un cookie nel layout rende dinamiche tutte le pagine. Per pagine statiche usa uno script prima dell’idratazione e `suppressHydrationWarning`.

```tsx
// app/layout.tsx
import { cookies } from 'next/headers'
import type { ReactNode } from 'react'

export default async function RootLayout({ children }: { children: ReactNode }) {
  const scuro = (await cookies()).get('tema')?.value === 'scuro'
  return (
    <html lang='it' className={scuro ? 'dark' : ''}>
      <body>{children}</body>
    </html>
  )
}
```

## Collegare next/font a Tailwind {#font-tailwind}
sintassi: Inter({ variable: '--font-inter' }) + @theme inline
cosa: Il font espone una variabile CSS: la classe `variable` sull’`html` la definisce e `@theme inline { --font-sans: var(--font-inter) }` fa usare quel font alla classe `font-sans`.
cerca: next/font tailwind variable font-sans theme inline inter geist variabile css font famiglia
livello: medio
vedi: next.font-variabile

```tsx
// app/layout.tsx
import { Inter } from 'next/font/google'
import type { ReactNode } from 'react'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang='it' className={inter.variable}>
      <body className='font-sans'>{children}</body>
    </html>
  )
}
```

## Animare il passaggio tra pagine {#view-transition}
sintassi: <ViewTransition name='…'>
cosa: Il componente `ViewTransition` di React usa le View Transitions del browser: due elementi con lo stesso `name` su pagine diverse si trasformano l’uno nell’altro durante la navigazione.
cerca: view transition animazione navigazione shared element morph react viewtransition pagina
livello: avanzato

Funziona nell’App Router senza configurazione, nei browser che supportano le View Transitions. Il `name` deve essere unico nella pagina.

```tsx
// app/contatti/Elenco.tsx
import Link from 'next/link'
import { ViewTransition } from 'react'

export default function Elenco({ nomi }: { nomi: string[] }) {
  return nomi.map((nome) => (
    <Link key={nome} href={`/contatti/${nome}`}>
      <ViewTransition name={`contatto-${nome}`}><h2>{nome}</h2></ViewTransition>
    </Link>
  ))
}
```

