---
argomento: ricette
titolo: Ricette pronte
intro: Le cose che si cercano più spesso, ognuna completa e da copiare.
---

## Ordinare oggetti per un campo {#ordina-per-campo}
sintassi: elenco.toSorted((a, b) => a.campo.localeCompare(b.campo, 'it'))
cosa: Mette in ordine alfabetico un elenco di oggetti secondo un campo di testo, senza modificare l’elenco originale.
cerca: sort ordinare alfabetico cognome localeCompare array di oggetti
concetto: lista.ordina-per
livello: base
da: ES2023
vedi: js.ordina-piu-campi, js.ordina-copia
ex: rp:js/1#1

`localeCompare` rispetta accenti e maiuscole della lingua. Per i numeri usa `(a, b) => a.campo - b.campo`.

```js
const contatti = [
  { nome: 'Marco', cognome: 'Conti' },
  { nome: 'Anna', cognome: 'Bianchi' },
  { nome: 'Giulia', cognome: 'Amato' },
]
const ordinati = contatti.toSorted((a, b) => a.cognome.localeCompare(b.cognome, 'it'))
console.log(ordinati.map((c) => c.cognome))
```

```uscita
[ 'Amato', 'Bianchi', 'Conti' ]
```

## Ordinare per più campi {#ordina-piu-campi}
sintassi: elenco.toSorted((a, b) => a.campo1.localeCompare(b.campo1) || a.campo2.localeCompare(b.campo2))
cosa: Ordina prima per un campo e, a parità, per un secondo campo: il confronto vale 0 quando i valori sono uguali, quindi passa al successivo.
cerca: sort criteri multipli parità secondo criterio città nome
concetto: lista.ordina-per
livello: medio
da: ES2023

```js
const contatti = [
  { nome: 'Marco', citta: 'Milano' },
  { nome: 'Anna', citta: 'Roma' },
  { nome: 'Luca', citta: 'Milano' },
  { nome: 'Davide', citta: 'Roma' },
]
const ordinati = contatti.toSorted(
  (a, b) => a.citta.localeCompare(b.citta) || a.nome.localeCompare(b.nome),
)
console.log(ordinati.map((c) => `${c.citta} ${c.nome}`))
```

```uscita
[ 'Milano Luca', 'Milano Marco', 'Roma Anna', 'Roma Davide' ]
```

## Raggruppare gli oggetti per un campo {#raggruppa-per-campo}
sintassi: Object.groupBy(elenco, (elemento) => elemento.campo)
cosa: Restituisce un oggetto che ha per chiavi i valori del campo e per valori gli elenchi degli elementi corrispondenti.
cerca: group by raggruppare categoria gruppi dividere per valore
concetto: lista.raggruppa
livello: medio
da: ES2024
vedi: js.map-group-by
ex: rp:js/1#7

L’oggetto restituito non ha prototipo: non esistono `toString` né altri metodi ereditati.

```js
const contatti = [
  { nome: 'Anna', gruppo: 'Famiglia' },
  { nome: 'Marco', gruppo: 'Lavoro' },
  { nome: 'Paolo', gruppo: 'Famiglia' },
]
const perGruppo = Object.groupBy(contatti, (c) => c.gruppo)
console.log(perGruppo.Famiglia.map((c) => c.nome))
console.log(Object.keys(perGruppo))
```

```uscita
[ 'Anna', 'Paolo' ]
[ 'Famiglia', 'Lavoro' ]
```

## Togliere i doppioni da un elenco {#doppioni-elenco}
sintassi: [...new Set(elenco)]
cosa: Un `Set` tiene ogni valore una volta sola; lo spargi di nuovo in un array e ottieni l’elenco senza ripetizioni, nell’ordine della prima comparsa.
cerca: duplicati unici distinct valori ripetuti set
concetto: lista.unici
livello: base
vedi: js.set-crea, js.doppioni-per-campo
ex: rp:js/1#5

```js
const citta = ['Roma', 'Milano', 'Roma', 'Torino', 'Milano']
console.log([...new Set(citta)])
```

```uscita
[ 'Roma', 'Milano', 'Torino' ]
```

## Togliere i doppioni per campo {#doppioni-per-campo}
sintassi: [...new Map(elenco.map((e) => [e.id, e])).values()]
cosa: Tiene un solo oggetto per ogni valore di un campo, di solito l’`id`. Se un valore si ripete, resta l’ultimo oggetto.
cerca: duplicati unici id oggetti distinct map chiave
livello: medio
vedi: js.doppioni-elenco
ex: rp:js/1#6

```js
const righe = [
  { id: 1, nome: 'Anna' },
  { id: 2, nome: 'Marco' },
  { id: 1, nome: 'Anna B.' },
]
const unici = [...new Map(righe.map((r) => [r.id, r])).values()]
console.log(unici)
```

```uscita
[ { id: 1, nome: 'Anna B.' }, { id: 2, nome: 'Marco' } ]
```

## Contare le occorrenze {#conta-occorrenze}
sintassi: mappa.set(chiave, (mappa.get(chiave) ?? 0) + 1)
cosa: Scorre l’elenco e tiene in una `Map` quante volte compare ogni valore.
cerca: frequenza conteggio istogramma contare quante volte contatore
concetto: mappa.conta
livello: base
ex: rp:js/1#9

`?? 0` serve la prima volta, quando la chiave non c’è ancora.

```js
const citta = ['Roma', 'Milano', 'Roma', 'Torino', 'Milano', 'Roma']
const conteggio = new Map()
for (const c of citta) conteggio.set(c, (conteggio.get(c) ?? 0) + 1)
console.log(conteggio)
```

```uscita
Map(3) { 'Roma' => 3, 'Milano' => 2, 'Torino' => 1 }
```

## Sommare un campo {#somma-campo}
sintassi: elenco.reduce((somma, e) => somma + e.campo, 0)
cosa: Calcola il totale di una colonna numerica di un elenco di oggetti.
cerca: totale somma colonna reduce minuti importi
livello: base
vedi: js.array-somma
ex: rp:js/1#8

Il secondo argomento, `0`, è il valore di partenza: senza, un elenco vuoto darebbe un errore.

```js
const chiamate = [{ minuti: 12 }, { minuti: 7 }, { minuti: 25 }]
const totale = chiamate.reduce((somma, c) => somma + c.minuti, 0)
console.log(totale)
```

```uscita
44
```

## Cercare in un elenco senza badare agli accenti {#cerca-senza-accenti}
sintassi: testo.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
cosa: Toglie accenti e maiuscole da entrambi i testi prima di confrontarli, così «Nicolò» si trova scrivendo «nico».
cerca: ricerca filtro accenti diacritici maiuscole ricerca testo includes
livello: medio
vedi: js.normalizza-accenti
ex: rp:js/1#4

```js
const semplifica = (testo) =>
  testo.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
const nomi = ['Nicolò', 'Anna', 'Niccolò', 'Élisa']
console.log(nomi.filter((n) => semplifica(n).includes(semplifica(' NIC'))))
```

```uscita
[ 'Nicolò', 'Niccolò' ]
```

## Scrivere una data all’italiana {#data-italiana}
sintassi: data.toLocaleDateString('it-IT', opzioni)
cosa: Scrive una data con giorno della settimana e mese per esteso, nella lingua scelta.
cerca: formattare data italiano mese giorno settimana locale toLocaleDateString
concetto: data.formatta
livello: base
vedi: js.data-intl
ex: rp:js/1#19

Senza `timeZone` usa il fuso del computer: qui lo fisso a `UTC` per avere sempre lo stesso risultato.

```js
const data = new Date(Date.UTC(2027, 4, 12))
console.log(data.toLocaleDateString('it-IT', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
}))
```

```uscita
mercoledì 12 maggio 2027
```

## Scrivere un importo in euro {#importo-euro}
sintassi: new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(numero)
cosa: Formatta un numero come valuta, con il separatore delle migliaia, la virgola decimale e il simbolo €.
cerca: valuta euro prezzo denaro formattare Intl NumberFormat currency
livello: base
vedi: js.numero-intl

Tra la cifra e il simbolo c’è uno spazio non separabile, non uno spazio normale.

```js
const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })
console.log(euro.format(12345.5))
console.log(euro.format(0.1 + 0.2))
```

```uscita
12.345,50 €
0,30 €
```

## Generare un numero casuale in un intervallo {#casuale-intervallo}
sintassi: Math.floor(Math.random() * (max - min + 1)) + min
cosa: Restituisce un intero a caso compreso tra `min` e `max`, estremi inclusi.
cerca: random casuale dado intero estremi Math.random
concetto: numero.casuale-intervallo
livello: base
ex: rp:js/1#17

`Math.random()` non è adatto a password o token: per quelli serve `crypto`.

```js
const casuale = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min
const dado = casuale(1, 6)
console.log(dado >= 1 && dado <= 6)
```

```uscita
true
```

## Copiare un oggetto in profondità {#copia-profonda}
sintassi: structuredClone(valore)
cosa: Crea una copia indipendente, anche degli oggetti annidati, di date, `Map`, `Set`, array e riferimenti circolari.
cerca: deep copy clone duplicare annidato spread shallow circolare JSON.parse
concetto: oggetto.copia-profonda
livello: medio
da: Node 17
vedi: js.oggetto-copia, js.structuredclone-limiti, dom.structured-clone, node.structured-clone
ex: rp:js/7#10

Più affidabile di `JSON.parse(JSON.stringify(…))`, che trasforma le date in testo; `structuredClone` però lancia un errore se trova funzioni. Lo spread `{ ...oggetto }` copia solo il primo livello.

```js
const originale = { nome: 'Anna', indirizzo: { citta: 'Roma' } }
const copia = structuredClone(originale)
copia.indirizzo.citta = 'Milano'
console.log(originale.indirizzo.citta, copia.indirizzo.citta)
```

```uscita
Roma Milano
```

## Estrarre una pagina da un elenco {#dividi-pagine}
sintassi: elenco.slice((pagina - 1) * perPagina, pagina * perPagina)
cosa: Estrae solo gli elementi della pagina scelta; `Math.ceil` dà il numero totale di pagine.
cerca: paginazione pagina slice offset limite elementi per pagina
concetto: lista.pagina
livello: base
ex: rp:js/1#13

```js
const tutti = Array.from({ length: 23 }, (_, i) => i + 1)
const perPagina = 10
const pagina = 3
const visibili = tutti.slice((pagina - 1) * perPagina, pagina * perPagina)
console.log(visibili, Math.ceil(tutti.length / perPagina))
```

```uscita
[ 21, 22, 23 ] 3
```

## Mescolare un elenco {#mescola-elenco}
sintassi: scambia a caso ogni elemento con uno precedente (Fisher-Yates)
cosa: Rimescola gli elementi in modo uniforme senza toccare l’elenco originale.
cerca: shuffle casuale ordine a caso mischiare carte Fisher Yates
concetto: lista.mescola
livello: medio
uscita: varia

Ordinare con `sort(() => Math.random() - 0.5)` sembra più corto ma non mescola in modo uniforme.

```js
function mescola(elenco) {
  const copia = [...elenco]
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
  }
  return copia
}
console.log(mescola(['Anna', 'Marco', 'Giulia', 'Luca']))
```

## Scegliere un elemento a caso {#elemento-a-caso}
sintassi: elenco[Math.floor(Math.random() * elenco.length)]
cosa: Pesca un elemento a caso da un array, ognuno con la stessa probabilità.
cerca: random casuale estrarre pescare sorteggio elemento
concetto: lista.elemento-casuale
livello: base

```js
const nomi = ['Anna', 'Marco', 'Giulia']
const scelto = nomi[Math.floor(Math.random() * nomi.length)]
console.log(nomi.includes(scelto))
```

```uscita
true
```

## Mettere la prima lettera maiuscola {#iniziale-maiuscola}
sintassi: testo.charAt(0).toUpperCase() + testo.slice(1)
cosa: Rende maiuscola la prima lettera e lascia invariato il resto del testo.
cerca: capitalize prima lettera maiuscolo iniziale uppercase
concetto: testo.iniziale-maiuscola
livello: base
ex: rp:js/1#15

Con una stringa vuota `testo[0]` darebbe `undefined` e il metodo fallirebbe: `charAt(0)` restituisce invece un testo vuoto.

```js
const maiuscola = (testo) => testo.charAt(0).toUpperCase() + testo.slice(1)
console.log(maiuscola('anna bianchi'))
```

```uscita
Anna bianchi
```

## Accorciare un testo con i puntini {#accorcia-testo}
sintassi: testo.length > massimo ? testo.slice(0, massimo - 1) + '…' : testo
cosa: Taglia il testo alla lunghezza massima e aggiunge il carattere dei puntini, senza superare il limite.
cerca: troncare tagliare ellipsis puntini anteprima lunghezza massima
concetto: testo.accorcia
livello: base
ex: rp:js/1#16

```js
const accorcia = (testo, massimo) =>
  testo.length > massimo ? `${testo.slice(0, massimo - 1)}…` : testo
console.log(accorcia('Una nota piuttosto lunga', 14))
console.log(accorcia('Breve', 14))
```

```uscita
Una nota piut…
Breve
```

## Trasformare un titolo in slug {#testo-in-slug}
sintassi: testo.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')
cosa: Produce un testo adatto agli indirizzi web: minuscolo, senza accenti, con i trattini al posto di spazi e simboli.
cerca: slug url indirizzo permalink trattini titolo
concetto: testo.slug
livello: medio
vedi: js.normalizza-accenti

```js
const slug = (testo) =>
  testo
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
console.log(slug('Città di Perugia: guida 2027!'))
```

```uscita
citta-di-perugia-guida-2027
```

## Aspettare che smetta di scrivere {#debounce}
sintassi: function ritarda(funzione, ms) { … }
cosa: Esegue la funzione solo dopo una pausa di `ms` millisecondi dall’ultima chiamata. Serve per le ricerche mentre l’utente digita.
cerca: debounce ritardo ricerca digitazione timeout clearTimeout
concetto: funzione.limita-frequenza
livello: medio
vedi: dom.ricetta-debounce, js.set-timeout
ex: rp:js/1#14

Ogni nuova chiamata annulla il timer precedente con `clearTimeout`.

```js
function ritarda(funzione, ms) {
  let attesa
  return (...valori) => {
    clearTimeout(attesa)
    attesa = setTimeout(() => funzione(...valori), ms)
  }
}
const cerca = ritarda((testo) => console.log('cerco', testo), 30)
cerca('a')
cerca('an')
cerca('anna')
```

```uscita
cerco anna
```

## Misurare quanto ci mette un codice {#misura-tempo}
sintassi: performance.now()
cosa: Restituisce un tempo in millisecondi con decimali, ideale per misurare differenze tra due punti del programma.
cerca: cronometro benchmark durata tempo di esecuzione performance profilare
concetto: data.misura-tempo
livello: base
vedi: js.console-time, js.performance-measure, dom.performance-now

```js
const inizio = performance.now()
let somma = 0
for (let i = 0; i < 1e6; i++) somma += i
const ms = performance.now() - inizio
console.log(somma, typeof ms, ms >= 0)
```

```uscita
499999500000 number true
```

## Fare una pausa nel codice {#pausa-attesa}
sintassi: await new Promise((risolvi) => setTimeout(risolvi, ms))
cosa: Una promessa che si risolve dopo `ms` millisecondi: con `await` ferma una funzione asincrona per quel tempo.
cerca: sleep attendere ritardo delay aspettare timeout promise
concetto: data.pausa
livello: base

```js
const pausa = (ms) => new Promise((risolvi) => setTimeout(risolvi, ms))
console.log('prima')
await pausa(100)
console.log('dopo 100 ms')
```

```uscita
prima
dopo 100 ms
```

## Creare un identificatore unico {#id-unico}
sintassi: crypto.randomUUID()
cosa: Restituisce un UUID versione 4, un testo di 36 caratteri che non si ripete in pratica mai.
cerca: uuid guid identificativo univoco random id crypto
concetto: sicurezza.uuid
livello: base
vedi: node.uuid
ex: rp:js/1#18

Disponibile in Node, nei browser moderni e nei worker, ma solo in contesti sicuri (HTTPS o localhost).

```js
const id = crypto.randomUUID()
console.log(id.length, /^[0-9a-f-]{36}$/.test(id))
```

```uscita
36 true
```

## Indicizzare un elenco per id {#indice-per-id}
sintassi: Object.fromEntries(elenco.map((e) => [e.id, e]))
cosa: Trasforma un array di oggetti in un oggetto che si legge per chiave, senza dover cercare ogni volta con `find`.
cerca: dizionario lookup indice tabella array in oggetto chiave id
livello: medio
vedi: js.map-da-coppie

```js
const contatti = [
  { id: 1, nome: 'Anna' },
  { id: 2, nome: 'Marco' },
]
const perId = Object.fromEntries(contatti.map((c) => [c.id, c]))
console.log(perId[2].nome)
```

```uscita
Marco
```

## Scrivere un tempo relativo come «3 ore fa» {#tempo-relativo}
sintassi: new Intl.RelativeTimeFormat('it', { numeric: 'auto' }).format(valore, unità)
cosa: Scrive «ieri», «3 ore fa», «tra 2 settimane» nella lingua scelta; il valore è negativo per il passato.
cerca: fa relativo ieri domani ore fa Intl RelativeTimeFormat
livello: medio
ex: rp:js/1#19

```js
const scrivi = new Intl.RelativeTimeFormat('it', { numeric: 'auto' })
console.log(scrivi.format(-1, 'day'))
console.log(scrivi.format(-3, 'hour'))
console.log(scrivi.format(2, 'week'))
```

```uscita
ieri
3 ore fa
tra 2 settimane
```

## Generare un intervallo di numeri {#intervallo-numeri}
sintassi: Array.from({ length: n }, (_, i) => inizio + i)
cosa: Crea un array con i numeri da `inizio` a `fine`, estremi inclusi. JavaScript non ha un `range` già pronto.
cerca: range sequenza da a numeri consecutivi array from length
concetto: ciclo.intervallo
livello: base
vedi: js.array-from

```js
const da = 5
const a = 9
console.log(Array.from({ length: a - da + 1 }, (_, i) => da + i))
```

```uscita
[ 5, 6, 7, 8, 9 ]
```

## Aggiungere a un elenco senza modificarlo {#elenco-aggiungi}
sintassi: [...elenco, nuovoElemento]
cosa: Crea un array nuovo con un elemento in più. L’originale non cambia, come richiesto dallo stato di React.
cerca: immutabile spread aggiungere push copia stato react
livello: base
vedi: js.elenco-togli, js.elenco-cambia
ex: rp:js/1#10

```js
const contatti = [{ id: 1, nome: 'Anna' }]
const nuovo = { id: 2, nome: 'Marco' }
const aggiornati = [...contatti, nuovo]
console.log(contatti.length, aggiornati.length)
```

```uscita
1 2
```

## Togliere da un elenco senza modificarlo {#elenco-togli}
sintassi: elenco.filter((e) => e.id !== id)
cosa: Crea un array nuovo senza l’elemento che ha quell’`id`.
cerca: immutabile rimuovere eliminare cancellare filter stato react
livello: base
vedi: js.elenco-aggiungi, js.elenco-cambia
ex: rp:js/1#11

```js
const contatti = [
  { id: 1, nome: 'Anna' },
  { id: 2, nome: 'Marco' },
]
console.log(contatti.filter((c) => c.id !== 1))
```

```uscita
[ { id: 2, nome: 'Marco' } ]
```

## Cambiare un elemento senza modificare l’elenco {#elenco-cambia}
sintassi: elenco.map((e) => (e.id === id ? { ...e, campo: valore } : e))
cosa: Crea un array nuovo in cui un solo oggetto ha il campo cambiato e gli altri restano gli stessi.
cerca: immutabile modificare aggiornare map spread stato react
livello: base
vedi: js.elenco-aggiungi, js.elenco-togli
ex: rp:js/1#12

```js
const contatti = [
  { id: 1, nome: 'Anna' },
  { id: 2, nome: 'Marco' },
]
console.log(contatti.map((c) => (c.id === 2 ? { ...c, nome: 'Marta' } : c)))
```

```uscita
[ { id: 1, nome: 'Anna' }, { id: 2, nome: 'Marta' } ]
```
