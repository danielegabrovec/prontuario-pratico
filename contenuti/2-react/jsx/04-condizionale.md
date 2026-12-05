---
argomento: condizionale
titolo: Mostrare in base a una condizione
intro: Varianti di JSX condizionale oltre a && e al ternario: valori di riserva, casi multipli, cosa React non disegna.
---

## Mostrare un valore di riserva {#fallback-or}
sintassi: {valore || 'riserva'}   {valore ?? 'riserva'}
cosa: `||` usa la riserva con ogni valore falso (`''`, `0`), `??` solo con `null` e `undefined`: scegli in base ai dati.
cerca: default fallback nullish coalescing or vuoto riserva placeholder valore mancante
concetto: variabile.valore-riserva
livello: base
prova: esegui

Con `||` un contatore a zero verrebbe sostituito dalla riserva.

```jsx
export default function Scheda() {
  const contatto = { nome: '', telefono: null, preferiti: 0 }
  return (
    <ul>
      <li>{contatto.nome || 'Senza nome'}</li>
      <li>{contatto.telefono ?? 'Nessun numero'}</li>
      <li>{contatto.preferiti ?? 'n.d.'}</li>
    </ul>
  )
}
```

```uscita
<ul><li>Senza nome</li><li>Nessun numero</li><li>0</li></ul>
```

## Che cosa React non disegna {#valori-non-disegnati}
sintassi: {true} {false} {null} {undefined} {''}
cosa: `true`, `false`, `null`, `undefined` e il testo vuoto non producono niente nella pagina. Il numero `0` e `NaN` invece vengono scritti.
cerca: false null undefined vuoto render niente ignorati booleano figlio zero nan
livello: base
prova: esegui
vedi: react.cond-zero

È questo che rende possibile `{condizione && <Elemento />}`.

```jsx
export default function Valori() {
  return (
    <p>
      [{true}] [{false}] [{null}] [{undefined}] [{''}] [{0}] [{NaN}]
    </p>
  )
}
```

```uscita
<p>[] [] [] [] [] [0] [NaN]</p>
```

## Evitare i ternari annidati {#ternario-annidato}
sintassi: if (a) return …; if (b) return …
cosa: Un ternario dentro un ternario si legge a fatica. Per tre o più casi usa `if` con `return` anticipati prima del JSX principale.
cerca: nested ternary annidati leggibilità più casi else if catena stati
livello: medio
prova: esegui

Il ternario resta ottimo per due sole alternative.

```jsx
export default function Consegna({ stato = 'attesa' }) {
  if (stato === 'ok') return <p>Consegnato</p>
  if (stato === 'attesa') return <p>In attesa</p>
  return <p>Errore</p>
}
```

## Scegliere tra molti casi con una mappa {#caso-mappa}
sintassi: etichette[chiave] ?? riserva
cosa: Metti i casi in un oggetto fuori dal componente e leggi quello giusto con la chiave. Il JSX resta una riga, e aggiungere un caso significa aggiungere una riga all’oggetto.
cerca: switch mappa oggetto lookup stato etichetta casi dizionario
concetto: condizione.switch
livello: base
prova: esegui

Con `?? 'Sconosciuto'` copri le chiavi che non esistono.

```jsx
const etichette = { nuovo: 'Nuovo', letto: 'Letto', errore: 'Errore' }

export default function Stato({ valore = 'letto' }) {
  return <span>{etichette[valore] ?? 'Sconosciuto'}</span>
}
```

## Scegliere con una funzione e uno switch {#caso-funzione}
sintassi: function icona(tipo) { switch (tipo) { … } }
cosa: Quando ogni caso produce JSX diverso, scrivi una funzione con `switch` che restituisce l’elemento e chiamala tra le graffe.
cerca: switch case funzione render helper jsx tipo icona restituisce elemento
concetto: condizione.switch
livello: medio
prova: esegui

Se la funzione cresce, trasformala in un componente a sé.

```jsx
function icona(tipo) {
  switch (tipo) {
    case 'telefono': return <span>☎</span>
    case 'email': return <span>@</span>
    default: return null
  }
}

export default function Contatto() {
  return <p>{icona('telefono')} 333 000 0101</p>
}
```

## Calcolare l’alternativa in una variabile {#variabile-prima-return}
sintassi: let avviso = null; if (…) avviso = <b />
cosa: Per condizioni lunghe scrivi un normale `if` sopra il `return`, assegna l’elemento a una variabile e mettila tra graffe.
cerca: if variabile prima return let elemento condizione lunga leggibile
concetto: web.condizionale
livello: base
prova: esegui

È il modo più leggibile quando il JSX condizionale ha più righe.

```jsx
export default function Posta({ messaggi = 2 }) {
  let avviso = null
  if (messaggi > 0) {
    avviso = <strong>{messaggi} nuovi</strong>
  }
  return <p>Posta {avviso}</p>
}
```

## Eseguire una funzione subito dentro il JSX {#iife}
sintassi: {(() => { … })()}
cosa: Una funzione freccia chiamata sul posto permette di usare `if` e `return` dentro le graffe. Funziona, ma di solito è meglio una funzione a parte o una variabile.
cerca: iife funzione immediata anonima statement dentro jsx if return graffe
livello: avanzato
prova: esegui

Ricordati di chiamarla: senza le parentesi finali React riceve una funzione e non la disegna.

```jsx
export default function Voto({ punti = 72 }) {
  return (
    <p>
      {(() => {
        if (punti >= 90) return 'Ottimo'
        if (punti >= 60) return 'Sufficiente'
        return 'Insufficiente'
      })()}
    </p>
  )
}
```

```uscita
<p>Sufficiente</p>
```

## Nascondere senza smontare con hidden {#nascondi-hidden}
sintassi: <elemento hidden={!visibile} />
cosa: Con `hidden` l’elemento resta nella pagina ma invisibile: conserva testo digitato e stato interno, che `&&` invece distruggerebbe.
cerca: hidden nascondere display none mantenere stato smontare css visibilità
concetto: web.nascondi
livello: medio
prova: esegui

Per un blocco con stato da conservare è più semplice che rimontarlo ogni volta.

```jsx
import { useState } from 'react'

export default function Note() {
  const [visibile, setVisibile] = useState(true)
  return (
    <>
      <button onClick={() => setVisibile(!visibile)}>Mostra o nascondi</button>
      <textarea hidden={!visibile} defaultValue="Il testo non si perde" />
    </>
  )
}
```

## Un componente Se: attenzione ai figli {#componente-se}
sintassi: <Se condizione={x} figli={() => <p />} />
cosa: In `<Se condizione={u}><p>{u.nome}</p></Se>` il JSX dei figli viene calcolato comunque, anche con la condizione falsa, e può dare errore. Passa una funzione: parte solo se serve.
cerca: wrapper show when condizione lazy figli valutazione render prop null errore
livello: avanzato
prova: esegui

`condizione && <p>{u.nome}</p>` non ha il problema, perché la parte destra non viene eseguita.

```jsx
function Se({ condizione, figli }) {
  return condizione ? figli() : null
}

export default function Profilo() {
  const utente = null
  return <Se condizione={utente} figli={() => <p>{utente.nome}</p>} />
}
```

## Leggere dati che possono mancare {#condizione-opzionale}
sintassi: {oggetto?.campo ?? 'riserva'}
cosa: L’accesso opzionale `?.` si ferma senza errore se un pezzo del percorso è `null` o `undefined`; `??` mette il valore di riserva.
cerca: optional chaining annidato manca null undefined cannot read properties percorso sicuro
concetto: variabile.accesso-sicuro
livello: base
prova: esegui

Evita il classico errore «Cannot read properties of undefined» durante il disegno.

```jsx
const contatto = { nome: 'Anna', indirizzo: null }

export default function Citta() {
  return <p>{contatto.nome}: {contatto.indirizzo?.citta ?? 'città sconosciuta'}</p>
}
```

## Scrivere singolare e plurale {#plurale}
sintassi: {n} {n === 1 ? 'contatto' : 'contatti'}
cosa: Un ternario sulla parola dà il singolare o il plurale giusto, con il numero scritto accanto.
cerca: plurale singolare uno molti contatti conteggio testo parola grammatica
livello: base
prova: esegui

Per lingue con regole più complesse usa `Intl.PluralRules`.

```jsx
export default function Conteggio({ n = 1 }) {
  return <p>{n} {n === 1 ? 'contatto' : 'contatti'}</p>
}
```
