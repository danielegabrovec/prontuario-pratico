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

## Il file del CSS Module {#css-modules-file}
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

## Variabili CSS e tema scuro {#css-variabili}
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

## Stile in linea con l’attributo style {#stile-inline}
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

## Classi condizionali {#classi-condizionali}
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

## Classi di utilità Tailwind {#tailwind-classi}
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

## Colori e misure personalizzate con @theme {#tailwind-tema}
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

