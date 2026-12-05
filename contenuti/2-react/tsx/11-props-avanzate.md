---
argomento: props-avanzate
titolo: Props: tipi più elaborati
intro: Unioni discriminate, valori ammessi da un elenco, mappe di classi, template literal e altri modi di descrivere le props.
---

## Props a unione discriminata {#props-discriminata}
sintassi: type Props = { tipo: 'testo'; testo: string } | { tipo: 'immagine'; src: string }
cosa: Una prop con valori fissi (`tipo`) decide quali altre props esistono: dentro un `if` o uno `switch` TypeScript sa quali campi puoi leggere.
cerca: discriminated union props unione discriminata tipo switch narrowing varianti componente
livello: base
prova: esegui
vedi: tsx.stato-discriminato

L’editor segnala l’uso di `src` insieme a `tipo="testo"`.

```tsx
type Props =
  | { tipo: 'testo'; testo: string }
  | { tipo: 'immagine'; src: string }

function Contenuto(props: Props) {
  if (props.tipo === 'testo') return <p>{props.testo}</p>
  return <img src={props.src} alt="" />
}

export default function App() {
  return <><Contenuto tipo="testo" testo="Ciao" /><Contenuto tipo="immagine" src="/a.jpg" /></>
}
```

## Valori ammessi presi da un array con as const {#props-as-const}
sintassi: const VARIANTI = ['primaria', 'secondaria'] as const;  typeof VARIANTI[number]
cosa: Scrivi l’elenco una volta sola: `as const` lo rende di sola lettura e `typeof VARIANTI[number]` ne ricava l’unione dei valori, da usare sia nel tipo sia a runtime.
cerca: as const array unione valori typeof indice number enum alternativa varianti elenco
livello: base
prova: esegui
vedi: tsx.props-unione

È l’alternativa più usata agli `enum` di TypeScript.

```tsx
const VARIANTI = ['primaria', 'secondaria', 'pericolo'] as const
type Variante = (typeof VARIANTI)[number]

function Pulsante({ variante }: { variante: Variante }) {
  return <button className={variante}>{variante}</button>
}

export default function App() {
  return <>{VARIANTI.map((v) => <Pulsante key={v} variante={v} />)}</>
}
```

## Una mappa di classi con Record {#props-record-classi}
sintassi: const classi: Record<Variante, string> = { … }
cosa: `Record<Variante, string>` obbliga a definire una classe per ogni variante: se aggiungi un valore all’unione, TypeScript segnala la voce mancante.
cerca: record mappa classi variante oggetto chiavi esaustivo tailwind stile lookup tipo
livello: base
prova: esegui

Meglio di una catena di `if` o ternari.

```tsx
type Variante = 'info' | 'errore'

const classi: Record<Variante, string> = {
  info: 'avviso avviso-info',
  errore: 'avviso avviso-errore',
}

function Avviso({ variante, testo }: { variante: Variante; testo: string }) {
  return <p className={classi[variante]}>{testo}</p>
}

export default function App() {
  return <Avviso variante="errore" testo="Numero non valido" />
}
```

## Un tipo con template literal per le misure {#props-template}
sintassi: type Misura = `${number}px` | `${number}rem`
cosa: I template literal types accettano solo testi in una certa forma: `"12px"` va bene, `"12"` o `"grande"` no. Utile per misure e colori.
cerca: template literal type misura px rem stringa formato testo colore hex
livello: medio
prova: esegui

Per i colori esadecimali: `` type Colore = `#${string}` ``.

```tsx
type Misura = `${number}px` | `${number}rem`

function Riquadro({ larghezza }: { larghezza: Misura }) {
  return <div style={{ width: larghezza, background: 'lightgray' }}>Anna Bianchi</div>
}

export default function App() {
  return <Riquadro larghezza="12rem" />
}
```

## Rendere tutte le props facoltative o obbligatorie {#props-partial}
sintassi: Partial<Props>   Required<Props>
cosa: `Partial` rende ogni prop facoltativa, `Required` obbligatoria. Servono per componenti che accettano solo una parte delle props di un altro, o per le props già completate dai valori predefiniti.
cerca: partial required utility type props opzionali obbligatorie tutte facoltative modificare
livello: base
prova: esegui
vedi: tsx.utility-pick

Per scegliere alcune props usa `Pick`, per toglierle `Omit`.

```tsx
type Contatto = { nome: string; citta: string; telefono: string }

function Scheda({ nome = 'Senza nome', citta = '-' }: Partial<Contatto>) {
  return <p>{nome}, {citta}</p>
}

export default function App() {
  return <Scheda nome="Anna Bianchi" />
}
```

## Escludere ref dalle props di un tag {#props-senza-ref}
sintassi: ComponentPropsWithoutRef<'button'>
cosa: `ComponentProps<'button'>` include `ref`; `ComponentPropsWithoutRef` lo toglie. Usalo per componenti che non vogliono ricevere un ref dal genitore.
cerca: ComponentPropsWithoutRef ref escludere props tag button wrapper senza ref omit
livello: base
prova: esegui
vedi: tsx.props-componentprops

Con React 19 `ref` è una prop normale: includerlo o no è una scelta di progetto.

```tsx
import type { ComponentPropsWithoutRef } from 'react'

function Pulsante({ children, ...resto }: ComponentPropsWithoutRef<'button'>) {
  return <button type="button" {...resto}>{children}</button>
}

export default function App() {
  return <Pulsante disabled>Salva</Pulsante>
}
```

## Attributi data- e aria- sempre ammessi {#props-data-attributi}
sintassi: <Scheda data-testid="scheda" aria-label="…" />
cosa: In JSX gli attributi con il trattino (`data-*`, `aria-*`) non vengono controllati sui tag HTML e sui componenti: puoi aggiungerli senza dichiararli nelle props.
cerca: data-testid attributo trattino aria props non dichiarate hyphen jsx tipi test
livello: medio
prova: esegui

Un componente li riceve solo se inoltra le `...resto` al tag.

```tsx
function Scheda({ nome, ...resto }: { nome: string }) {
  return <p {...resto}>{nome}</p>
}

export default function App() {
  return <Scheda nome="Anna Bianchi" data-testid="scheda" aria-label="Contatto" />
}
```

## Accettare un elemento con props precise {#props-reactelement}
sintassi: icona: ReactElement<{ misura: number }>
cosa: `ReactElement<Props>` descrive un elemento le cui props hanno una forma precisa. È un controllo debole: TypeScript non può verificare che sia proprio il componente che pensi.
cerca: ReactElement props icona elemento jsx tipo generico prop elemento già creato
livello: medio
prova: esegui

Per un componente da disegnare tu stesso usa `ComponentType<Props>`.

```tsx
import type { ReactElement } from 'react'

function Stella({ misura }: { misura: number }) {
  return <span style={{ fontSize: misura }}>★</span>
}

function Riga({ icona }: { icona: ReactElement<{ misura: number }> }) {
  return <p>{icona}</p>
}

export default function App() {
  return <Riga icona={<Stella misura={20} />} />
}
```

## Un valore di default per il tipo generico {#props-generico-default}
sintassi: function Elenco<T = string>(props: Props<T>)
cosa: Con `T = string` il generico ha un valore di riserva quando TypeScript non riesce a dedurlo. È la stessa sintassi dei parametri predefiniti.
cerca: generico default parametro tipo T = string valore predefinito generics componente riserva
livello: medio
prova: esegui
vedi: tsx.generico-elenco

Di solito il tipo si deduce dai dati passati e il default non serve.

```tsx
type Props<T = string> = { voci: T[]; mostra?: (v: T) => string }

function Elenco<T = string>({ voci, mostra = String }: Props<T>) {
  return <ul>{voci.map((v, i) => <li key={i}>{mostra(v)}</li>)}</ul>
}

export default function App() {
  return <Elenco voci={['Anna', 'Marco']} />
}
```

## Una callback con più parametri {#props-callback-parametri}
sintassi: onCambia: (id: number, selezionato: boolean) => void
cosa: Una prop funzione può avere più parametri: nomina ognuno nel tipo. Il genitore può dichiarare meno parametri, ma non più di quelli previsti.
cerca: callback prop funzione parametri multipli evento personalizzato handler tipo void on
livello: base
prova: esegui
vedi: tsx.props-funzione

Il nome della prop inizia di solito con `on`.

```tsx
type Props = { id: number; onCambia: (id: number, selezionato: boolean) => void }

function Casella({ id, onCambia }: Props) {
  return <input type="checkbox" onChange={(e) => onCambia(id, e.target.checked)} />
}

export default function App() {
  return <Casella id={3} onCambia={(id, scelto) => console.log(id, scelto)} />
}
```

## Vietare la prop children {#props-vieta-children}
sintassi: children?: never
cosa: Se il componente non deve avere figli dichiara `children?: never`: scrivere qualcosa tra i tag diventa un errore di tipo.
cerca: children never vietare figli componente senza figli errore tipo prop vietata
livello: medio
prova: esegui
vedi: tsx.children-non-dichiarato

Dichiarando solo le props che ti servono, `children` è comunque già vietato.

```tsx
type Props = { nome: string; children?: never }

function Etichetta({ nome }: Props) {
  return <span>{nome}</span>
}

export default function App() {
  return <Etichetta nome="Anna Bianchi" />
}
```

## Una prop obbligatoria solo se un’altra è attiva {#props-dipendenti}
sintassi: { conTitolo: true; titolo: string } | { conTitolo?: false }
cosa: Con un’unione di due forme puoi imporre che `titolo` sia presente solo (e sempre) quando `conTitolo` è `true`: TypeScript controlla la combinazione.
cerca: props dipendenti condizionali unione obbligatoria se booleano flag titolo coppia
livello: avanzato
prova: esegui

Con `conTitolo` assente il componente non accetta `titolo`.

```tsx
type Props = { conTitolo: true; titolo: string } | { conTitolo?: false; titolo?: undefined }

function Pannello(props: Props) {
  return <section>{props.conTitolo && <h2>{props.titolo}</h2>}Contenuto</section>
}

export default function App() {
  return <><Pannello /><Pannello conTitolo titolo="Contatti" /></>
}
```

## Prendere solo alcune props di un tag {#props-pick-tag}
sintassi: Pick<ComponentProps<'input'>, 'value' | 'onChange'>
cosa: Se il tuo componente vuole solo alcune props di un tag, `Pick` le copia con il loro tipo preciso: non devi riscrivere i tipi degli eventi.
cerca: pick componentprops input value onChange subset props tag copiare tipo evento
livello: medio
prova: esegui
vedi: tsx.utility-pick

Con `Omit` fai il contrario: tutte tranne alcune.

```tsx
import { useState, type ComponentProps } from 'react'

type Props = Pick<ComponentProps<'input'>, 'value' | 'onChange'>

function Ricerca({ value, onChange }: Props) {
  return <input type="search" value={value} onChange={onChange} />
}

export default function App() {
  const [testo, setTesto] = useState('')
  return <Ricerca value={testo} onChange={(e) => setTesto(e.target.value)} />
}
```

## Costruire le props in una variabile tipizzata {#props-oggetto-variabile}
sintassi: const proprieta: ComponentProps<typeof Scheda> = { … }
cosa: Per preparare le props fuori dal JSX tipizza l’oggetto con `ComponentProps<typeof Componente>`: l’editor controlla ogni campo e lo spread `{...proprieta}` è sicuro.
cerca: props oggetto variabile spread typeof componentprops preparare props tipizzato
livello: medio
prova: esegui
vedi: tsx.props-di-componente

Utile quando le props dipendono da condizioni calcolate prima del `return`.

```tsx
import type { ComponentProps } from 'react'

function Scheda({ nome, citta }: { nome: string; citta: string }) {
  return <p>{nome}, {citta}</p>
}

export default function App() {
  const proprieta: ComponentProps<typeof Scheda> = { nome: 'Anna Bianchi', citta: 'Roma' }
  return <Scheda {...proprieta} />
}
```
