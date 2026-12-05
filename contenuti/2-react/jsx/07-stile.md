---
argomento: stile
titolo: Stile e classi
intro: Dare un aspetto agli elementi: style con oggetti, numeri e unità, variabili CSS, classi combinate e file CSS.
---

## Scrivere lo stile in linea con un oggetto {#style-oggetto}
sintassi: <p style={{ color: 'crimson' }}>
cosa: `style` non è un testo ma un oggetto JavaScript: le doppie graffe sono quelle del JSX e quelle dell’oggetto, non una sintassi speciale.
cerca: style inline doppie graffe oggetto colore stile in linea attributo style
livello: base
prova: esegui

Con `style="color: red"` (stringa) React segnala un errore.

```jsx
export default function Avviso() {
  return <p style={{ color: 'crimson', fontWeight: 'bold' }}>Attenzione</p>
}
```

```uscita
<p style="color:crimson;font-weight:bold">Attenzione</p>
```

## Nomi delle proprietà CSS in camelCase {#style-camelcase}
sintassi: backgroundColor  borderRadius  marginTop
cosa: Le proprietà con il trattino si scrivono in camelCase: `background-color` diventa `backgroundColor`. I valori di testo si scrivono tra apici; i numeri diventano pixel.
cerca: camelcase proprietà css background-color border-radius trattino nomi stile oggetto
livello: base
prova: esegui

Puoi tenere l’oggetto in una costante e riusarlo in più elementi.

```jsx
export default function Scheda() {
  const stile = { backgroundColor: '#eef', borderRadius: 8, marginTop: 12, paddingLeft: 16 }
  return <div style={stile}>Anna Bianchi</div>
}
```

```uscita
<div style="background-color:#eef;border-radius:8px;margin-top:12px;padding-left:16px">Anna Bianchi</div>
```

## Numeri e unità di misura nello stile {#style-numeri}
sintassi: width: 120   lineHeight: 1.5
cosa: Un numero diventa pixel (`120` è `120px`), tranne per le proprietà senza unità come `lineHeight`, `opacity`, `zIndex` e `flexGrow`. Per altre unità scrivi un testo: `'2rem'`.
cerca: px pixel unità numero rem em percentuale lineHeight opacity zIndex senza unità
livello: base
prova: esegui

Con un testo senza unità, come `'120'`, il valore non è valido.

```jsx
export default function Numeri() {
  return <p style={{ width: 120, lineHeight: 1.5, opacity: 0.8, zIndex: 2, fontSize: '1.2rem' }}>Testo</p>
}
```

```uscita
<p style="width:120px;line-height:1.5;opacity:0.8;z-index:2;font-size:1.2rem">Testo</p>
```

## Passare un valore al CSS con una variabile {#variabili-css}
sintassi: style={{ '--nome': valore }}
cosa: Le variabili CSS (`--nome`) si impostano in `style` con la chiave tra apici; il foglio di stile le legge con `var(--nome)`. In TypeScript l’oggetto letterale richiede un cast.
cerca: custom properties variabile css var dinamico tema valore calcolato trattini
concetto: web.variabile-css
livello: medio
prova: esegui

È il modo per far dipendere dal JavaScript anche gli stili che stanno in un file CSS.

```jsx
export default function Barra({ percento = 40 }) {
  const stile = { '--avanzamento': `${percento}%`, background: '#ccc' }
  return (
    <div style={stile}>
      <div style={{ width: 'var(--avanzamento)', height: 14, background: 'teal' }} />
    </div>
  )
}
```

## Unire più classi in un solo testo {#classi-unire}
sintassi: [a, b && 'c'].filter(Boolean).join(' ')
cosa: Per classi fisse e classi che dipendono dalle props, usa una piccola funzione che scarta i valori falsi e unisce il resto con lo spazio.
cerca: classnames clsx unire classi condizionali filter boolean join className multiple
concetto: web.stile-condizionale
livello: base
prova: esegui
vedi: react.stato-stile

I pacchetti `clsx` e `classnames` fanno lo stesso, con qualche comodità in più.

```jsx
const classi = (...nomi) => nomi.filter(Boolean).join(' ')

export default function Voce({ attiva = true, grande = false }) {
  return (
    <a href="#a" className={classi('voce', attiva && 'attiva', grande && 'grande')}>
      Contatti
    </a>
  )
}
```

```uscita
<a href="#a" class="voce attiva">Contatti</a>
```

## Collegare lo stile a un data-attributo {#data-stato}
sintassi: <p data-stato={stato}>   [data-stato="errore"] { … }
cosa: Metti lo stato in un attributo `data-` e scrivi nel CSS un selettore `[data-stato="errore"]`: niente combinazioni di classi nel JSX.
cerca: data attribute selettore css stato variante tema attributo dati stile condizionale
livello: medio
prova: esegui

Nel CSS: `[data-stato="errore"] { color: crimson }`.

```jsx
export default function Messaggio({ stato = 'errore' }) {
  return <p data-stato={stato}>Salvataggio non riuscito</p>
}
```

## Usare un CSS Module {#css-modules}
sintassi: import stili from './Menu.module.css'
cosa: Un file `.module.css` rende le classi locali al componente: `stili.menu` è un nome generato, che non si scontra con quelli degli altri file.
cerca: css modules module.css classi locali import stili scoped modulo css
livello: medio

Una classe con il trattino va letta con le parentesi: `stili['voce-attiva']`.

```jsx
import stili from './Menu.module.css'

export default function Menu() {
  return (
    <nav className={stili.menu}>
      <a className={stili.voce} href="#a">Contatti</a>
    </nav>
  )
}
```

## Importare un foglio di stile globale {#css-globale}
sintassi: import './App.css'
cosa: Un `import` senza nome carica un foglio CSS valido per tutta la pagina: lo gestisce lo strumento di build (Vite, Next.js), non il browser.
cerca: import css globale foglio stile app.css index.css stylesheet bundler
livello: base

Le classi valgono per tutta l’app: per classi locali usa un CSS Module.

```jsx
import './App.css'

export default function App() {
  return <p className="titolo">Rubrica</p>
}
```

## Mettere un’immagine di sfondo {#sfondo-url}
sintassi: style={{ backgroundImage: `url(${percorso})` }}
cosa: Il percorso entra nel valore CSS con un template letterale. Con una immagine importata dal progetto, il percorso è il valore dell’import.
cerca: background image sfondo url copertina cover immagine di sfondo style
livello: medio
prova: esegui

Per le foto con un significato usa `<img>` con `alt`: lo sfondo CSS non ha testo alternativo.

```jsx
const foto = '/foto/copertina.jpg'

export default function Copertina() {
  return (
    <div style={{ backgroundImage: `url(${foto})`, backgroundSize: 'cover', height: 120 }}>
      Anna Bianchi
    </div>
  )
}
```

```uscita
<div style="background-image:url(/foto/copertina.jpg);background-size:cover;height:120px">Anna Bianchi</div>
```

## Lasciare al chiamante la modifica dello stile {#style-unire}
sintassi: style={{ ...base, ...style }}
cosa: Un componente può avere uno stile suo e accettare una prop `style`: con lo spread in quell’ordine, le proprietà del chiamante vincono su quelle di base.
cerca: merge style props sovrascrivere stile base spread override componente riusabile
livello: medio
prova: esegui

Lo stesso schema vale per `className`: unisci la tua classe e quella ricevuta.

```jsx
function Riquadro({ style, children }) {
  return <div style={{ padding: 8, border: '1px solid gray', ...style }}>{children}</div>
}

export default function App() {
  return <Riquadro style={{ padding: 20 }}>Anna Bianchi</Riquadro>
}
```

## Scegliere tra style e className {#style-o-classe}
sintassi: className="barra"  style={{ width: `${n}%` }}
cosa: Il look fisso va in una classe nel CSS; `style` si riserva ai valori che cambiano a runtime. In `style` non puoi scrivere `:hover`, media query e pseudo-elementi.
cerca: inline style o classe quando usare hover media query pseudo elementi dinamico
livello: base
prova: esegui

Una classe si riusa e si sovrascrive meglio, e il CSS resta in un file solo.

```jsx
export default function Barra({ percento = 40 }) {
  return (
    <div className="barra">
      <div className="riempimento" style={{ width: `${percento}%` }} />
    </div>
  )
}
```
