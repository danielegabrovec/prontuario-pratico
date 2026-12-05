---
argomento: svg-metadati
titolo: SVG, metadati ed elementi personalizzati
intro: Grafica SVG scritta in JSX ed elementi personalizzati (Web Component). Per titolo e meta della pagina, ref come prop e risorse vedi il catalogo React.
---

## Un grafico a barre con SVG e map {#svg-barre}
sintassi: <rect x={…} y={…} width={…} height={…} />
cosa: Un grafico semplice è un `svg` con un `rect` per ogni dato: calcoli posizione e altezza nel `map`. Gli attributi numerici prendono numeri tra graffe.
cerca: svg grafico barre chart rect istogramma dati map altezza grafica vettoriale
livello: medio
prova: esegui
vedi: jsx.svg-attributi

Le coordinate partono dall’alto: l’altezza si sottrae da `y`.

```jsx
const dati = [30, 55, 20, 40]

export default function Barre() {
  return (
    <svg viewBox="0 0 100 60" width="200">
      {dati.map((v, i) => (
        <rect key={i} x={i * 25 + 3} y={60 - v} width={19} height={v} fill="steelblue" />
      ))}
    </svg>
  )
}
```

## Muovere un gruppo di forme con g e transform {#svg-gruppo}
sintassi: <g transform="translate(x y)">
cosa: `g` raggruppa più forme: `transform` le sposta, ruota o scala insieme. In JSX `transform` è un testo, come in SVG.
cerca: svg g gruppo transform translate rotate scale spostare ruotare forme insieme
livello: medio
prova: esegui

Per ruotare attorno a un punto usa `rotate(angolo cx cy)`.

```jsx
export default function Segnale() {
  return (
    <svg viewBox="0 0 100 100" width="100">
      <g transform="translate(50 50) rotate(45)" fill="none" stroke="black" strokeWidth={4}>
        <rect x={-20} y={-20} width={40} height={40} />
        <circle r={8} />
      </g>
    </svg>
  )
}
```

## Un tratto tratteggiato con strokeDasharray {#svg-tratteggio}
sintassi: strokeDasharray="6 4"   strokeLinecap="round"
cosa: `strokeDasharray` alterna tratti e spazi (in unità SVG); `strokeLinecap` e `strokeLinejoin` arrotondano le estremità e gli angoli. Si scrivono in camelCase.
cerca: svg stroke dasharray tratteggio linea tratteggiata linecap linejoin bordo path
livello: medio
prova: esegui
vedi: jsx.svg-attributi

Con due numeri: il primo è il tratto, il secondo lo spazio.

```jsx
export default function Linea() {
  return (
    <svg viewBox="0 0 100 10" width="200">
      <line x1={5} y1={5} x2={95} y2={5} stroke="gray" strokeWidth={2}
        strokeDasharray="6 4" strokeLinecap="round" />
    </svg>
  )
}
```

## Una sfumatura con linearGradient {#svg-sfumatura}
sintassi: <linearGradient id="g"><stop offset="0" stopColor="…" /></linearGradient>
cosa: Una sfumatura si definisce in `defs` con `linearGradient` e `stop` (con `stopColor`) e si applica con `fill="url(#id)"`. L’`id` deve essere unico nella pagina.
cerca: svg gradient sfumatura linearGradient stopColor defs colore degradé fill url
livello: avanzato
prova: esegui

Se il componente compare più volte genera l’`id` con `useId`.

```jsx
import { useId } from 'react'

export default function Fondo() {
  const id = useId()
  return (
    <svg viewBox="0 0 100 40" width="200">
      <linearGradient id={id}>
        <stop offset="0" stopColor="gold" />
        <stop offset="1" stopColor="crimson" />
      </linearGradient>
      <rect width={100} height={40} fill={`url(#${id})`} />
    </svg>
  )
}
```

## Riusare una forma con symbol e use {#svg-use}
sintassi: <symbol id="a">…</symbol>   <use href="#a" />
cosa: Definisci una forma una volta con `symbol` e ripetila con `use`: l’attributo si chiama `href` (il vecchio `xlinkHref` non serve più).
cerca: svg use symbol href xlinkHref riusare icona sprite ripetere forma defs
livello: avanzato
prova: esegui

Con `x` e `y` su `use` sposti ogni copia.

```jsx
export default function Stelle() {
  return (
    <svg viewBox="0 0 60 20" width="120">
      <symbol id="punto" viewBox="0 0 10 10"><circle cx={5} cy={5} r={4} /></symbol>
      <use href="#punto" x={0} width={20} height={20} />
      <use href="#punto" x={20} width={20} height={20} />
      <use href="#punto" x={40} width={20} height={20} />
    </svg>
  )
}
```

## Scrivere un testo dentro un SVG {#svg-testo}
sintassi: <text x={…} y={…} textAnchor="middle">
cosa: Il tag `text` scrive nel disegno: `x` e `y` fissano il punto, `textAnchor` (start, middle, end) decide da che parte il testo si appoggia e `dominantBaseline` allinea in verticale.
cerca: svg text textAnchor dominantBaseline etichetta testo nel disegno centrato scritta
livello: medio
prova: esegui

Il testo di `text` prende `fill` come colore, non `color`.

```jsx
export default function Etichetta() {
  return (
    <svg viewBox="0 0 100 40" width="200">
      <rect width={100} height={40} fill="lightgray" />
      <text x={50} y={20} textAnchor="middle" dominantBaseline="middle" fill="black">
        Anna
      </text>
    </svg>
  )
}
```

## Un cerchio di avanzamento {#svg-progresso}
sintassi: strokeDasharray={lunghezza} strokeDashoffset={resto}
cosa: Un cerchio con `strokeDasharray` pari alla circonferenza e `strokeDashoffset` variabile mostra una percentuale: più l’offset cresce, meno cerchio si vede.
cerca: svg progresso cerchio percentuale progress circle dashoffset anello caricamento
livello: avanzato
prova: esegui

La circonferenza di un cerchio di raggio 40 è `2 × π × 40`.

```jsx
export default function Anello({ percento = 75 }) {
  const lunghezza = 2 * Math.PI * 40
  return (
    <svg viewBox="0 0 100 100" width="100">
      <circle cx={50} cy={50} r={40} fill="none" stroke="steelblue" strokeWidth={8}
        strokeDasharray={lunghezza}
        strokeDashoffset={lunghezza * (1 - percento / 100)} />
    </svg>
  )
}
```

## Un’icona accessibile {#svg-accessibile}
sintassi: <svg role="img" aria-label="…">   <svg aria-hidden="true">
cosa: Se l’icona porta un significato dai `role="img"` e un `aria-label`; se è solo decorativa nascondila con `aria-hidden="true"` e `focusable="false"`.
cerca: svg accessibilità aria-label role img aria-hidden decorativa icona screen reader title
livello: medio
prova: esegui
vedi: jsx.svg-attributi

Un `<title>` dentro l’SVG è un’alternativa che mostra anche un suggerimento al passaggio del mouse.

```jsx
export default function Icone() {
  return (
    <p>
      <svg role="img" aria-label="Attenzione" viewBox="0 0 10 10" width="16">
        <path d="M5 1 L9 9 H1 Z" fill="orange" />
      </svg>
      <svg aria-hidden="true" focusable="false" viewBox="0 0 10 10" width="16">
        <circle cx={5} cy={5} r={4} />
      </svg>
    </p>
  )
}
```

## Usare un elemento personalizzato {#custom-element}
sintassi: <mia-scheda nome="Anna" />
cosa: I custom element (Web Components) si scrivono con il trattino nel nome. In React 19 le props diventano proprietà dell’elemento se esistono, altrimenti attributi.
cerca: custom element web component tag trattino elemento personalizzato proprietà attributi react 19
livello: avanzato
prova: esegui
da: React 19

In TypeScript un tag con il trattino è accettato con props libere; per controllarle dichiaralo in `IntrinsicElements`. Qui è creato con `createElement`, che accetta qualsiasi nome.

```jsx
import { createElement } from 'react'

export default function Pagina() {
  return createElement(
    'mia-scheda',
    { nome: 'Anna Bianchi', citta: 'Roma' },
    createElement('span', { slot: 'nota' }, 'Cliente dal 2024'),
  )
}
```

