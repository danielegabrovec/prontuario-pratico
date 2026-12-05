---
argomento: stile-aria
titolo: Stile, ARIA e SVG con i tipi
intro: Variabili CSS nello stile, helper per le classi, attributi aria e role, icone SVG e tag personalizzati dichiarati a TypeScript.
---

## Una funzione per unire le classi {#stile-classi-helper}
sintassi: function classi(...parti: (string | false | null | undefined)[]): string
cosa: Una piccola funzione scarta i valori falsi e unisce il resto: `classi('voce', attiva && 'attiva')`. Il tipo accetta `false`, `null` e `undefined` così scrivi condizioni brevi.
cerca: classi helper clsx classnames unire className condizionali tipo falsy filter join
livello: base
prova: esegui
vedi: jsx.classi-unire

La libreria `clsx` fa la stessa cosa con più formati.

```tsx
function classi(...parti: (string | false | null | undefined)[]): string {
  return parti.filter(Boolean).join(' ')
}

export default function Voce({ attiva = true }: { attiva?: boolean }) {
  return <li className={classi('voce', attiva && 'voce-attiva', null)}>Contatti</li>
}
```

## Passare una variabile CSS nello stile {#stile-variabili-css}
sintassi: style={{ '--colore': 'tomato' } as CSSProperties}
cosa: `CSSProperties` non conosce le variabili CSS personalizzate (`--nome`): con la conversione `as CSSProperties` TypeScript accetta la chiave, e il CSS la legge con `var(--colore)`.
cerca: variabili css custom properties style CSSProperties cast as --nome var tema
livello: medio
prova: esegui
vedi: jsx.variabili-css

Senza la conversione l’errore è «Object literal may only specify known properties».

```tsx
import type { CSSProperties } from 'react'

export default function Badge({ colore }: { colore: string }) {
  const stile = { '--colore': colore } as CSSProperties
  return <span style={stile} className="badge">Nuovo</span>
}
```

## Controllare uno stile con satisfies {#stile-satisfies}
sintassi: const stile = { … } satisfies CSSProperties
cosa: `satisfies` verifica che l’oggetto sia uno stile valido (valori e nomi) ma conserva i tipi esatti dei campi. Meglio di un’annotazione `: CSSProperties` quando riusi i campi.
cerca: satisfies CSSProperties oggetto stile controllo tipo letterale annotazione oggetti stile riusabili
livello: medio
prova: esegui
vedi: tsx.utility-satisfies

Con un errore di battitura (`colour`) TypeScript lo segnala subito.

```tsx
import type { CSSProperties } from 'react'

const stili = {
  scheda: { padding: 12, border: '1px solid gray' },
  titolo: { fontWeight: 'bold', color: 'crimson' },
} satisfies Record<string, CSSProperties>

export default function Scheda() {
  return <div style={stili.scheda}><span style={stili.titolo}>Anna Bianchi</span></div>
}
```

## Il tipo di role e degli attributi aria {#aria-tipi}
sintassi: role="…"   aria-expanded={boolean}   aria-sort="ascending"
cosa: `role` accetta solo i valori noti di ARIA (`AriaRole`); gli attributi `aria-*` hanno tipi precisi: booleani, numeri o unioni come `'ascending' | 'descending'`. L’editor suggerisce i valori ammessi.
cerca: aria role AriaRole aria-expanded aria-sort aria-label tipi accessibilità valori ammessi errore
livello: base
prova: esegui
vedi: jsx.aria-data

Un valore non valido (`role="bottone"`) è accettato dal tipo ma non ha effetto: controlla l’elenco.

```tsx
export default function Tabella() {
  return (
    <table role="grid" aria-label="Contatti">
      <thead>
        <tr><th aria-sort="ascending">Nome</th><th aria-sort="none">Città</th></tr>
      </thead>
    </table>
  )
}
```

## Un componente icona con SVGProps {#svg-props-tipi}
sintassi: function Icona(props: SVGProps<SVGSVGElement>)
cosa: `SVGProps<SVGSVGElement>` dà all’icona tutte le props di un tag `svg`: `width`, `className`, `aria-label` e così via. Giri `...props` al tag e l’icona è configurabile.
cerca: SVGProps SVGSVGElement icona componente svg props spread width className tipi
livello: medio
prova: esegui
vedi: jsx.ricetta-icona-svg

Metti `fill="currentColor"` prima dello spread, così il chiamante può cambiarlo.

```tsx
import type { SVGProps } from 'react'

function Icona(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width={24} height={24} fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2l3 7h7l-5.5 4 2 7-6.5-4-6.5 4 2-7L2 9h7z" />
    </svg>
  )
}

export default function App() {
  return <Icona width={48} height={48} className="stella" />
}
```

## Dichiarare un tag personalizzato per TypeScript {#intrinsic-elementi}
sintassi: declare module 'react' { namespace JSX { interface IntrinsicElements { … } } }
cosa: Per usare un Web Component come `<mia-scheda>` con le sue props controllate, aggiungi il tag a `IntrinsicElements` con una dichiarazione del modulo `react`. Si scrive una volta in un file `.d.ts`.
cerca: IntrinsicElements custom element web component dichiarare tag augmentation declare module react jsx
livello: medio
prova: compila
vedi: jsx.custom-element

Senza la dichiarazione i tag con il trattino sono accettati con props libere.

```tsx
import type { DetailedHTMLProps, HTMLAttributes } from 'react'

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'mia-scheda': DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & { nome?: string }
    }
  }
}

export default function Pagina() {
  return <mia-scheda nome="Anna Bianchi" />
}
```

## Stile condizionale con una mappa tipizzata {#stile-mappa-stato}
sintassi: const stile: Record<Stato, CSSProperties> = { … }
cosa: Una mappa da stato a stile sostituisce una catena di ternari: `Record<Stato, CSSProperties>` obbliga a coprire ogni stato e controlla ogni proprietà.
cerca: record CSSProperties stato stile condizionale mappa colori attivo errore ternario tipizzata
livello: medio
prova: esegui
vedi: tsx.props-record-classi

Se aggiungi uno stato, TypeScript segnala la voce mancante.

```tsx
import type { CSSProperties } from 'react'

type Stato = 'ok' | 'errore'
const stile: Record<Stato, CSSProperties> = {
  ok: { color: 'green' },
  errore: { color: 'crimson', fontWeight: 'bold' },
}

export default function Messaggio({ stato = 'ok' }: { stato?: Stato }) {
  return <p style={stile[stato]}>Operazione {stato}</p>
}
```

## Importare un CSS Module con i tipi {#stile-css-module}
sintassi: import stili from './Scheda.module.css'
cosa: Un CSS Module esporta un oggetto da nome di classe a testo: `stili.scheda` è una `string`. Per i tipi serve una dichiarazione `*.module.css` (Vite la include in `vite/client`).
cerca: css module import stili module.css tipi dichiarazione vite client classe oggetto typescript
livello: medio
prova: compila
vedi: jsx.css-modules

Con `noUncheckedIndexedAccess` ogni classe diventa `string | undefined`.

```tsx prepara
// file: Scheda.module.css.d.ts
declare const classi: { readonly [nome: string]: string }
export default classi
```

```tsx
import stili from './Scheda.module.css'

export default function Scheda() {
  return <article className={stili.scheda}>Anna Bianchi</article>
}
```
