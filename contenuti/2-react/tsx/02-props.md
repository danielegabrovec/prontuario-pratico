---
argomento: props
titolo: Tipi delle props
intro: Descrivere con TypeScript i dati che un componente riceve: obbligatori, opzionali, funzioni, props di un tag e unioni.
---

## Dare un tipo alle props {#props-type}
sintassi: function Scheda({ nome }: Props) {}
cosa: Scrivi un `type` con le props e usalo come tipo del parametro destrutturato: l’editor segnala le props mancanti o del tipo sbagliato.
cerca: props type tipo parametro destrutturato typescript componente annotare
concetto: web.proprieta
livello: base
prova: esegui
vedi: react.props-passa

Il punto interrogativo (`eta?`) rende la prop facoltativa.

```tsx
type Props = {
  nome: string
  citta: string
  eta?: number
}

function Scheda({ nome, citta, eta }: Props) {
  return <p>{nome}, {citta}{eta !== undefined && `, ${eta} anni`}</p>
}

export default function App() {
  return <Scheda nome="Anna Bianchi" citta="Roma" eta={34} />
}
```

## type o interface per le props {#props-interface-o-type}
sintassi: type Props = { … }   interface Props { … }
cosa: Per le props i due modi sono equivalenti. `interface` si può estendere con `extends`; `type` serve per unioni e intersezioni. Scegline uno e usalo ovunque.
cerca: interface type alias differenza props estendere unione intersezione stile convenzione
concetto: interfaccia.definisci
livello: base
prova: esegui

Se non c’è un motivo per fare altrimenti, `type` copre tutti i casi.

```tsx
interface ProprietaScheda {
  nome: string
}
type PropsPulsante = {
  etichetta: string
}

const Scheda = ({ nome }: ProprietaScheda) => <p>{nome}</p>
const Pulsante = ({ etichetta }: PropsPulsante) => <button>{etichetta}</button>

export default function App() {
  return <><Scheda nome="Anna" /><Pulsante etichetta="Salva" /></>
}
```

## Props facoltative con valore predefinito {#props-opzionali}
sintassi: citta?: string   …   { citta = 'Sconosciuta' }
cosa: Con `?` la prop può mancare; il valore predefinito nella destrutturazione fa sì che, dentro il componente, il tipo sia `string` e non `string | undefined`.
cerca: opzionale default undefined optional valore predefinito destrutturazione prop mancante
livello: base
prova: esegui
vedi: react.props-predefinito

`defaultProps` non esiste più per i componenti funzione.

```tsx
type Props = { nome: string; citta?: string }

function Scheda({ nome, citta = 'Sconosciuta' }: Props) {
  return <p>{nome}: {citta}</p>
}

export default function App() {
  return <Scheda nome="Sara Bruni" />
}
```

## Limitare una prop ad alcuni valori {#props-unione}
sintassi: variante?: 'pieno' | 'leggero' | 'pericolo'
cosa: Un’unione di testi letterali permette solo quei valori: l’editor li suggerisce e segnala un refuso come errore.
cerca: unione stringhe letterali varianti union literal enum valori ammessi prop autocompletamento
livello: base
prova: esegui

Meglio di una `string` generica: i refusi si vedono prima di eseguire.

```tsx
type Props = { variante?: 'pieno' | 'leggero' | 'pericolo'; testo: string }

function Etichetta({ variante = 'pieno', testo }: Props) {
  return <span className={variante}>{testo}</span>
}

export default function App() {
  return <Etichetta variante="pericolo" testo="Elimina" />
}
```

## Tipo di una prop che è una funzione {#props-funzione}
sintassi: alScegliere: (nome: string) => void
cosa: Scrivi che parametri riceve la funzione e che cosa restituisce. Chi la passa ottiene il tipo dei parametri senza riscriverlo.
cerca: callback funzione prop void tipo parametri freccia gestore handler onScegli
concetto: funzione.tipo-funzione
livello: base
prova: esegui
vedi: react.props-funzione

Se la funzione non restituisce niente di utile, usa `void`.

```tsx
type Props = {
  nome: string
  alScegliere: (nome: string) => void
}

function Voce({ nome, alScegliere }: Props) {
  return <button onClick={() => alScegliere(nome)}>{nome}</button>
}

export default function App() {
  return <Voce nome="Anna" alScegliere={(n) => console.log('Scelto', n)} />
}
```

## Passare un oggetto o un elenco di oggetti {#props-oggetto}
sintassi: contatti: Contatto[]
cosa: Descrivi la forma dell’oggetto con un `type` a parte e usalo per la prop singola o per l’array: se un campo cambia, gli errori compaiono ovunque venga usato.
cerca: oggetto array type contatto elenco di oggetti forma prop struttura dati tipo
concetto: oggetto.struttura-dati
livello: base
prova: esegui

Il tipo condiviso tra più componenti va in un file a parte, da importare con `import type`.

```tsx
type Contatto = { id: number; nome: string; telefono: string }

function Elenco({ contatti }: { contatti: Contatto[] }) {
  return <ul>{contatti.map((c) => <li key={c.id}>{c.nome}: {c.telefono}</li>)}</ul>
}

export default function App() {
  const contatti: Contatto[] = [{ id: 1, nome: 'Anna Bianchi', telefono: '333 000 0101' }]
  return <Elenco contatti={contatti} />
}
```

## Accettare tutte le props di un tag HTML {#props-componentprops}
sintassi: type Props = ComponentProps<'button'> & { … }
cosa: `ComponentProps<'button'>` dà tutte le props di un `<button>` (`type`, `disabled`, `onClick`…): le aggiungi alle tue e giri il resto al tag.
cerca: ComponentProps tag html button input resto spread attributi tutte le props wrapper
livello: medio
prova: esegui
vedi: react.props-resto

Con React 19 include anche `ref`, che è una prop come le altre.

```tsx
import type { ComponentProps } from 'react'

type Props = ComponentProps<'button'> & { icona?: string }

function Bottone({ icona, children, ...resto }: Props) {
  return <button {...resto}>{icona} {children}</button>
}

export default function App() {
  return <Bottone icona="+" type="button" disabled>Nuovo contatto</Bottone>
}
```

## Cambiare il tipo di una prop del tag {#props-estendi-tag}
sintassi: Omit<ComponentProps<'input'>, 'size'> & { size?: … }
cosa: Per ridefinire una prop che il tag già ha (qui `size`, un numero), toglila con `Omit` e aggiungi la tua: senza `Omit` i due tipi si scontrano.
cerca: omit override prop esistente ridefinire size input intersezione conflitto tipo
livello: medio
prova: esegui

`Omit` accetta più chiavi: `Omit<ComponentProps<'input'>, 'size' | 'type'>`.

```tsx
import type { ComponentProps } from 'react'

type Props = Omit<ComponentProps<'input'>, 'size'> & {
  etichetta: string
  size?: 'piccolo' | 'grande'
}

function Campo({ etichetta, size = 'piccolo', ...resto }: Props) {
  return <label>{etichetta} <input className={size} {...resto} /></label>
}

export default function App() {
  return <Campo etichetta="Nome" size="grande" placeholder="Anna" />
}
```

## Prendere le props di un altro componente {#props-di-componente}
sintassi: ComponentProps<typeof Componente>
cosa: `ComponentProps<typeof Avatar>` restituisce le props di un componente che hai già, senza ridichiararle: utile per versioni specializzate.
cerca: typeof componente props derivate riusare tipo omit specializzare wrapper
livello: medio
prova: esegui

Con `Omit` togli le props che il nuovo componente fissa da solo.

```tsx
import type { ComponentProps } from 'react'

function Avatar({ nome, misura }: { nome: string; misura: number }) {
  return <span style={{ width: misura }}>{nome[0]}</span>
}

type PropsGrande = Omit<ComponentProps<typeof Avatar>, 'misura'>

function AvatarGrande(props: PropsGrande) {
  return <Avatar misura={96} {...props} />
}

export default function App() {
  return <AvatarGrande nome="Anna" />
}
```

## Props che si escludono a vicenda {#props-esclusive}
sintassi: { verso: string; alClic?: never } | { alClic: () => void; verso?: never }
cosa: Con un’unione e `?: never` obblighi a passare una prop oppure l’altra, mai tutte e due e mai nessuna.
cerca: unione discriminata never esclusive uno o altro props alternative collegamento
livello: avanzato
prova: esegui

Il messaggio di errore elenca le due possibilità.

```tsx
type Props =
  | { verso: string; alClic?: never }
  | { alClic: () => void; verso?: never }

function Azione(props: Props) {
  return props.verso
    ? <a href={props.verso}>Apri</a>
    : <button onClick={props.alClic}>Apri</button>
}

export default function App() {
  return <Azione verso="/contatti" />
}
```

## Elenchi di sola lettura nelle props {#props-readonly}
sintassi: gruppi: readonly string[]
cosa: Con `readonly` il componente promette di non modificare l’array e accetta anche quelli dichiarati `as const`. Un `push` sull’array darebbe errore.
cerca: readonly array sola lettura as const immutabile props tupla costante elenco fisso
concetto: lista.sola-lettura
livello: medio
prova: esegui
vedi: react.props-sola-lettura

Un array normale (`string[]`) si può passare dove si attende `readonly string[]`, non il contrario.

```tsx
type Props = { gruppi: readonly string[] }

function Gruppi({ gruppi }: Props) {
  return <ul>{gruppi.map((g) => <li key={g}>{g}</li>)}</ul>
}

const fissi = ['Famiglia', 'Amici', 'Lavoro'] as const

export default function App() {
  return <Gruppi gruppi={fissi} />
}
```

## Passare un componente come prop {#props-componente}
sintassi: icona: ComponentType
cosa: `ComponentType` descrive un componente funzione o classe. Destrutturalo con l’iniziale maiuscola (`icona: Icona`) per usarlo come tag.
cerca: ComponentType componente come prop icona tag maiuscola funzione render dinamico
livello: medio
prova: esegui
vedi: react.props-componente

Se il componente riceve props, indicale: `ComponentType<{ misura: number }>`.

```tsx
import type { ComponentType } from 'react'

const Stella = () => <span>★</span>

function Voce({ icona: Icona, testo }: { icona: ComponentType; testo: string }) {
  return <p><Icona /> {testo}</p>
}

export default function App() {
  return <Voce icona={Stella} testo="Preferiti" />
}
```

## Props className e style {#props-style-classname}
sintassi: style?: CSSProperties
cosa: Per lasciare a chi usa il componente la scelta dello stile, accetta `className?: string` e `style?: CSSProperties`: il secondo ti dà il completamento delle proprietà CSS.
cerca: CSSProperties style className stile prop tipo css oggetto componente personalizzare
livello: base
prova: esegui
vedi: jsx.style-unire

Metti `...style` dopo i valori predefiniti, così quelli di chi chiama prevalgono.

```tsx
import type { CSSProperties } from 'react'

type Props = { className?: string; style?: CSSProperties }

function Linea({ className, style }: Props) {
  return <hr className={className} style={{ borderColor: 'gray', ...style }} />
}

export default function App() {
  return <Linea style={{ borderWidth: 2 }} />
}
```

## Usare le chiavi di un oggetto come tipo {#props-keyof}
sintassi: nome: keyof typeof oggetto
cosa: `keyof typeof percorsi` dà come tipo i nomi delle chiavi dell’oggetto: aggiungi una voce all’oggetto e la prop la accetta subito, senza riscrivere l’elenco.
cerca: keyof typeof chiavi oggetto unione nomi icone dizionario costante derivare tipo
livello: medio
prova: esegui

Per un oggetto fisso è più sicuro di un’unione scritta a mano.

```tsx
const percorsi = {
  piu: 'M12 5v14M5 12h14',
  chiudi: 'M6 6l12 12M18 6L6 18',
}

function Icona({ nome }: { nome: keyof typeof percorsi }) {
  return <svg viewBox="0 0 24 24"><path d={percorsi[nome]} stroke="black" /></svg>
}

export default function App() {
  return <Icona nome="piu" />
}
```

## Errore: prop obbligatoria mancante {#props-mancante-errore}
sintassi: <Scheda nome="…" />   (manca citta)
cosa: TypeScript rifiuta un componente usato senza una prop obbligatoria. Il messaggio dice quale manca e dove è dichiarata.
cerca: errore TS2741 property is missing required prop mancante obbligatoria compilatore
livello: base
prova: compila
atteso: errore
vedi: tsx.props-type

Messaggio: `Property 'citta' is missing in type '{ nome: string; }' but required in type 'Props'`.

```tsx
type Props = { nome: string; citta: string }

function Scheda({ nome, citta }: Props) {
  return <p>{nome}, {citta}</p>
}

export default function App() {
  return <Scheda nome="Anna Bianchi" />
}
```

## Errore: prop del tipo sbagliato {#props-tipo-errore}
sintassi: eta="41"   invece di   eta={41}
cosa: Passare un testo dove si attende un numero è un errore di tipo: con le virgolette il valore è una stringa, per un numero servono le graffe.
cerca: errore TS2322 not assignable string number tipo sbagliato prop virgolette graffe
livello: base
prova: compila
atteso: errore

Messaggio: `Type 'string' is not assignable to type 'number'`.

```tsx
type Props = { nome: string; eta: number }

function Scheda({ nome, eta }: Props) {
  return <p>{nome}, {eta} anni</p>
}

export default function App() {
  return <Scheda nome="Marco Conti" eta="41" />
}
```
