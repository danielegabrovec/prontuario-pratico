---
argomento: espressioni
titolo: Espressioni tra le graffe
intro: Che cosa si può scrivere dentro le graffe del JSX: oggetti, template, funzioni di disegno, formati e valori che non si vedono.
---

## Le doppie graffe: un oggetto dentro le graffe {#doppie-graffe}
sintassi: style={{ color: 'red' }}
cosa: Le doppie graffe non sono una sintassi speciale: le esterne aprono JavaScript, le interne sono un oggetto letterale.
cerca: doppia graffa double curly braces oggetto style spiegazione due graffe
livello: base
prova: esegui
vedi: jsx.style-oggetto

Lo stesso vale per `dangerouslySetInnerHTML={{ __html: testo }}`.

```jsx
export default function Avviso() {
  const stile = { color: 'crimson', fontWeight: 'bold' }
  return (
    <>
      <p style={{ color: 'crimson' }}>Diretto</p>
      <p style={stile}>Con una variabile</p>
    </>
  )
}
```

```uscita
<p style="color:crimson">Diretto</p><p style="color:crimson;font-weight:bold">Con una variabile</p>
```

## Un template string tra le graffe {#template-testo}
sintassi: {`Ciao ${nome}`}
cosa: Tra le graffe puoi scrivere un template con i backtick per costruire un testo che mescola parole e valori, utile quando gli spazi contano.
cerca: template literal backtick stringa interpolazione testo spazi dollaro graffa
concetto: testo.interpola
livello: base
prova: esegui

Per un testo semplice scrivi i valori tra le graffe accanto alle parole.

```jsx
export default function Benvenuto() {
  const nome = 'Anna'
  const totale = 8
  return <p>{`${nome} ha ${totale} contatti`}</p>
}
```

```uscita
<p>Anna ha 8 contatti</p>
```

## Una funzione che restituisce JSX {#funzione-disegna}
sintassi: {disegnaRiga(contatto)}
cosa: Una funzione normale che restituisce JSX si chiama tra le graffe come qualsiasi funzione: serve a spezzare un componente lungo senza creare altri componenti.
cerca: funzione render helper renderRow metodo disegna spezzare componente lungo jsx restituisce
livello: medio
prova: esegui
vedi: react.componente-puro

Se il pezzo ha uno stato o va riusato, trasformalo in un componente vero.

```jsx
const contatti = [
  { id: 1, nome: 'Anna Bianchi' },
  { id: 2, nome: 'Marco Conti' },
]

function disegnaRiga(contatto) {
  return <li key={contatto.id}>{contatto.nome}</li>
}

export default function Elenco() {
  return <ul>{contatti.map(disegnaRiga)}</ul>
}
```

## Mostrare un booleano come testo {#booleano-testo}
sintassi: {String(valore)}   {valore ? 'sì' : 'no'}
cosa: `true` e `false` tra le graffe non appaiono: per scriverli converti in testo con `String()` o scegli le parole con un ternario.
cerca: booleano true false stampare mostrare sì no testo conversione string boolean
livello: base
prova: esegui
vedi: jsx.valori-non-disegnati

Il ternario permette di tradurre il valore («sì» e «no»).

```jsx
export default function Stato() {
  const attivo = true
  return (
    <ul>
      <li>Grezzo: [{attivo}]</li>
      <li>String: {String(attivo)}</li>
      <li>In italiano: {attivo ? 'sì' : 'no'}</li>
    </ul>
  )
}
```

```uscita
<ul><li>Grezzo: []</li><li>String: true</li><li>In italiano: sì</li></ul>
```

## Formattare numeri e valute {#numero-formato}
sintassi: {numero.toLocaleString('it-IT', opzioni)}
cosa: Per mostrare importi e numeri grandi usa `toLocaleString` o `Intl.NumberFormat`: mettono separatori e simbolo secondo la lingua.
cerca: numero formattare valuta euro migliaia decimali toLocaleString intl numberformat prezzo
concetto: numero.formatta
livello: base
prova: esegui

Il formato dipende dalla lingua che indichi, non dal computer.

```jsx
export default function Prezzo() {
  const importo = 1234.5
  const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })
  return (
    <ul>
      <li>{importo.toLocaleString('it-IT')}</li>
      <li>{euro.format(importo)}</li>
    </ul>
  )
}
```

## Unire un array di testi con join {#join-testo}
sintassi: {elenco.join(', ')}
cosa: Per mostrare un elenco di parole su una riga non serve `map`: `join` crea un solo testo con il separatore scelto.
cerca: join array separatore virgola elenco testo unire tag etichette riga
concetto: testo.unisci-lista
livello: base
prova: esegui

Se ogni parola deve essere un elemento (un link, un grassetto) usa `map` con un separatore.

```jsx
export default function Gruppi() {
  const gruppi = ['Famiglia', 'Amici', 'Lavoro']
  return <p>Gruppi: {gruppi.join(', ')}</p>
}
```

```uscita
<p>Gruppi: Famiglia, Amici, Lavoro</p>
```

## Andare a capo da un testo con \n {#a-capo-stringa}
sintassi: style={{ whiteSpace: 'pre-line' }}
cosa: Un `\n` dentro una stringa non va a capo nella pagina, perché HTML riduce gli spazi. Con `white-space: pre-line` gli a capo del testo vengono rispettati.
cerca: a capo newline stringa multilinea pre-line white-space textarea testo br andare
concetto: testo.multiriga
livello: medio
prova: esegui

Alternativa: dividi con `split('\n')` e metti un `<br />` tra le righe.

```jsx
export default function Indirizzo() {
  const testo = 'Anna Bianchi\nVia Roma 1\n00100 Roma'
  return <p style={{ whiteSpace: 'pre-line' }}>{testo}</p>
}
```

## React protegge dai testi pericolosi {#testo-escape}
sintassi: {testoDellUtente}
cosa: Il testo tra le graffe viene sempre trattato come testo: `<script>` diventa `&lt;script&gt;` e non si esegue. Il rischio nasce solo con `dangerouslySetInnerHTML`.
cerca: xss escape sicurezza html iniezione script testo utente sanificare sicuro
livello: medio
prova: esegui
vedi: jsx.html-grezzo

Non serve fare l’escape a mano dei valori che inserisci tra le graffe.

```jsx
export default function Commento() {
  const testo = '<img src=x onerror=alert(1)>'
  return <p>{testo}</p>
}
```

```uscita
<p>&lt;img src=x onerror=alert(1)&gt;</p>
```

## Stringa vuota con &&: niente da mostrare {#stringa-vuota-and}
sintassi: {testo && <p>{testo}</p>}
cosa: Con una stringa vuota `&&` restituisce la stringa vuota e React non scrive niente, a differenza dello `0` che compare. Per sicurezza confronta in modo esplicito.
cerca: and stringa vuota condizione falsy testo vuoto mostrare solo se pieno
livello: base
prova: esegui
vedi: react.cond-zero

`testo.length > 0 && …` evita ogni dubbio sui valori falsi.

```jsx
export default function Nota({ testo = '' }) {
  return (
    <div>
      {testo && <p>{testo}</p>}
      {testo.length > 0 && <small>{testo.length} caratteri</small>}
    </div>
  )
}
```

```uscita
<div></div>
```

## Una classe che non scrive «undefined» {#classe-undefined}
sintassi: className={condizione ? 'attivo' : undefined}
cosa: Se concateni un valore mancante in un testo ottieni la parola `undefined` nella classe. Usa `undefined` come alternativa: React non scrive l’attributo.
cerca: className undefined null stringa classe vuota condizionale template attributo sparisce
livello: base
prova: esegui
vedi: jsx.classi-unire

Con un template string, scrivi `${attivo ? 'attivo' : ''}` per non stampare niente.

```jsx
export default function Voce({ attiva = false }) {
  return (
    <ul>
      <li className={attiva ? 'attiva' : undefined}>Contatti</li>
      <li className={`voce ${attiva ? 'attiva' : ''}`}>Gruppi</li>
    </ul>
  )
}
```

```uscita
<ul><li>Contatti</li><li class="voce ">Gruppi</li></ul>
```

## Un valore calcolato con una funzione freccia {#espressione-calcolo}
sintassi: {elenco.reduce((somma, x) => somma + x, 0)}
cosa: Tra le graffe vanno bene calcoli e chiamate di array come `reduce`, `filter` e `length`. Se il calcolo diventa lungo spostalo in una variabile sopra il `return`.
cerca: calcolo reduce somma totale espressione dentro jsx filter length conteggio
concetto: lista.somma
livello: base
prova: esegui

Un calcolo ripetuto in più punti va in una variabile, per non scriverlo due volte.

```jsx
export default function Totale() {
  const quote = [12, 8, 30]
  return <p>Totale: {quote.reduce((somma, x) => somma + x, 0)} euro</p>
}
```

```uscita
<p>Totale: 50 euro</p>
```

## Passare un’espressione come figlio {#figlio-espressione}
sintassi: <Scheda>{contatto.nome}</Scheda>
cosa: Il figlio di un componente può essere un’espressione: arriva nella prop `children` già calcolato, come testo o come elemento.
cerca: children espressione figlio componente graffe prop children valore calcolato wrapper
livello: base
prova: esegui
vedi: react.componenti-children

Con più figli `children` diventa un array.

```jsx
function Scheda({ children }) {
  return <section>{children}</section>
}

export default function App() {
  const contatto = { nome: 'Anna Bianchi', citta: 'Roma' }
  return <Scheda>{contatto.nome} · {contatto.citta}</Scheda>
}
```

## Un valore chiave che cambia il testo tra le graffe {#oggetto-lookup}
sintassi: {etichette[stato]}
cosa: Per tradurre un codice in un’etichetta leggibile usa un oggetto come tabella: `etichette[stato]` è più corto e chiaro di una catena di ternari.
cerca: lookup mappa oggetto dizionario etichetta stato traduzione codice ternario alternativa
livello: base
prova: esegui
vedi: jsx.caso-mappa

Aggiungi una voce di riserva con `?? 'Sconosciuto'` per i codici nuovi.

```jsx
const etichette = { A: 'Attivo', S: 'Sospeso', C: 'Chiuso' }

export default function Stato({ codice = 'S' }) {
  return <p>Stato: {etichette[codice] ?? 'Sconosciuto'}</p>
}
```

```uscita
<p>Stato: Sospeso</p>
```

## Mostrare un oggetto come JSON leggibile {#pre-json}
sintassi: <pre>{JSON.stringify(valore, null, 2)}</pre>
cosa: Per controllare i dati a colpo d’occhio scrivi `JSON.stringify` dentro un `pre`: il terzo argomento (`2`) rientra le righe di due spazi.
cerca: json stringify debug stampare oggetto pre mostrare dati stato ispezionare indentato
livello: base
prova: esegui
vedi: jsx.oggetto-figlio

Un oggetto scritto direttamente tra le graffe dà errore; il testo JSON no. Il tag `pre` mantiene gli a capo e gli spazi.

```jsx
const contatto = { nome: 'Anna Bianchi', gruppo: 'Famiglia', preferito: true }

export default function Controllo() {
  return <pre>{JSON.stringify(contatto, null, 2)}</pre>
}
```
