---
argomento: rendering-app
titolo: Un’app intera solo con il DOM (vanilla JS, senza framework)
intro: Routing, viste, navigazione, prestazioni e organizzazione di un’applicazione a pagina singola (SPA) renderizzata con il DOM, senza framework.
---

## Cambiare vista con l’hash dell’indirizzo {#app-router-hash}
sintassi: window.addEventListener('hashchange', naviga)
cosa: Una tabella da percorso a vista e un ascoltatore su `hashchange`: i link `#/contatti` cambiano la vista senza server né ricaricamenti.
cerca: router hash hashchange location.hash spa routing percorso vista navigazione client side
concetto: web.routing
livello: base
vedi: dom.hashchange, dom.app-router-history

Il router con l’hash funziona anche aprendo il file dal disco, senza server.

```html prepara
<nav><a href="#/">Home</a> <a href="#/contatti">Contatti</a></nav>
<main id="vista"></main>
```

```js
const rotte = {
  '/': () => 'Home',
  '/contatti': () => 'Elenco contatti',
}
const vista = document.querySelector('#vista')
const naviga = () => {
  const percorso = location.hash.slice(1) || '/'
  vista.textContent = (rotte[percorso] ?? (() => 'Non trovata'))()
}
window.addEventListener('hashchange', naviga)
naviga()
console.log(vista.textContent)
location.hash = '#/contatti'
await new Promise((risolvi) => setTimeout(risolvi, 50))
console.log(vista.textContent)
```

```uscita
Home
Elenco contatti
```

## Definire rotte con parametri {#app-router-parametri}
sintassi: new URLPattern({ pathname: '/contatto/:id' }).exec({ pathname })
cosa: `URLPattern` confronta un percorso con un modello e restituisce i parametri (`groups`): la base di un router con rotte come `/contatto/7`.
cerca: URLPattern parametri rotta id groups router percorso modello match dinamico params
concetto: web.rotta-parametro
livello: medio
vedi: dom.app-router-hash

Un modello senza `:parametri` funziona anche come semplice confronto di percorso.

```js
const rotte = [
  [new URLPattern({ pathname: '/' }), () => 'Home'],
  [new URLPattern({ pathname: '/contatto/:id' }), ({ id }) => `Contatto ${id}`],
]
const trova = (percorso) => {
  for (const [modello, vista] of rotte) {
    const trovato = modello.exec({ pathname: percorso })
    if (trovato) return vista(trovato.pathname.groups)
  }
  return 'Non trovata'
}
console.log(trova('/'), '|', trova('/contatto/7'), '|', trova('/altro'))
```

```uscita
Home | Contatto 7 | Non trovata
```

## Usare percorsi veri con la History API {#app-router-history}
sintassi: history.pushState(stato, '', percorso)
cosa: Intercetta il click sui link interni, aggiorna l’indirizzo con `pushState` e disegna la vista; `popstate` gestisce il tasto indietro.
cerca: router history pushState popstate link intercettati spa routing percorso pulito preventDefault
concetto: web.routing
livello: medio
vedi: dom.history-push-state, dom.popstate

Il server deve rispondere con la stessa pagina a tutti i percorsi, altrimenti ricaricando si ottiene un 404.

```html prepara
<nav><a href="/">Home</a> <a href="/contatti">Contatti</a></nav>
<main id="vista"></main>
```

```js
const vista = document.querySelector('#vista')
const disegna = () => {
  vista.textContent = location.pathname === '/contatti' ? 'Contatti' : 'Home'
}
document.addEventListener('click', (evento) => {
  const link = evento.target.closest('a[href^="/"]')
  if (!link) return
  evento.preventDefault()
  history.pushState({}, '', link.getAttribute('href'))
  disegna()
})
window.addEventListener('popstate', disegna)
disegna()
document.querySelector('a[href="/contatti"]').click()
console.log(location.pathname, vista.textContent)
```

```uscita
/contatti Contatti
```

## Mostrare la pagina «non trovata» {#app-pagina-404}
sintassi: const vista = rotte[percorso] ?? paginaNonTrovata
cosa: Se nessuna rotta corrisponde, il router disegna una vista di ripiego con un messaggio e un link per tornare all’inizio.
cerca: 404 non trovata pagina errore rotta sconosciuta fallback router percorso inesistente
concetto: web.pagina-non-trovata
livello: base
vedi: dom.app-router-parametri

Sul server vero la pagina deve rispondere anche con stato 404 per i motori di ricerca.

```html prepara
<main id="vista"></main>
```

```js
const rotte = { '/': () => 'Home' }
const nonTrovata = (percorso) => `La pagina ${percorso} non esiste`
const vista = document.querySelector('#vista')

const vai = (percorso) => {
  const disegna = rotte[percorso] ?? nonTrovata
  vista.textContent = disegna(percorso)
}
vai('/')
console.log(vista.textContent)
vai('/manca')
console.log(vista.textContent)
```

```uscita
Home
La pagina /manca non esiste
```

## Caricare una vista solo quando serve {#app-import-dinamico}
sintassi: const modulo = await import('/vista.js')
cosa: Il codice di ogni vista sta in un modulo a parte, scaricato alla prima visita con `import()`: la pagina iniziale resta leggera.
cerca: import dinamico lazy loading moduli code splitting vista caricare on demand esm
concetto: web.carica-pigro
livello: medio
vedi: dom.app-router-hash

Dopo la prima volta il browser riusa il modulo già caricato.

```html prepara
<main id="vista"></main>
```

```js prepara
// file: vista-contatti.js
export default function disegna(contenitore) {
  contenitore.textContent = 'Vista contatti'
}
```

```js
const vista = document.querySelector('#vista')
const viste = {
  contatti: () => import('/vista-contatti.js'),
}
async function apri(nome) {
  const modulo = await viste[nome]()
  modulo.default(vista)
}
await apri('contatti')
console.log(vista.textContent)
```

```uscita
Vista contatti
```

## Dividere l’app in moduli ES {#app-moduli}
sintassi: import { nome } from './file.js'
cosa: Ogni parte dell’app (store, viste, utilità) sta in un file con `export`; il file principale le collega con `import`.
cerca: moduli es import export file struttura progetto organizzare app type module script
livello: base
vedi: dom.app-import-dinamico

Nel HTML il file principale si carica con `<script type="module" src="main.js">`.

```js prepara
// file: contatore.js
export function creaContatore(inizio = 0) {
  let valore = inizio
  return { incrementa: () => ++valore, leggi: () => valore }
}
```

```js
import { creaContatore } from '/contatore.js'

const contatore = creaContatore(10)
contatore.incrementa()
console.log(contatore.leggi())
```

```uscita
11
```

## Aggiornare il titolo della pagina a ogni vista {#app-titolo-vista}
sintassi: document.title = `${titolo} · Rubrica`
cosa: Cambia il titolo della scheda a ogni vista: cronologia, preferiti e screen reader lo usano per orientarsi.
cerca: document.title titolo scheda vista navigazione seo accessibilità cronologia tab
concetto: web.metadati
livello: base
vedi: dom.app-focus-navigazione

Senza questo passo tutte le viste di un’app a pagina singola hanno lo stesso titolo.

```js
const titoli = { '/': 'Home', '/contatti': 'Contatti' }
const aggiornaTitolo = (percorso) => {
  document.title = `${titoli[percorso] ?? 'Non trovata'} · Rubrica`
}

aggiornaTitolo('/contatti')
console.log(document.title)
aggiornaTitolo('/manca')
console.log(document.title)
```

```uscita
Contatti · Rubrica
Non trovata · Rubrica
```

## Spostare il focus dopo la navigazione {#app-focus-navigazione}
sintassi: titolo.tabIndex = -1; titolo.focus()
cosa: Dopo aver cambiato vista senza ricaricare, sposta il focus sul titolo: chi usa tastiera o screen reader capisce che il contenuto è cambiato.
cerca: focus navigazione accessibilità titolo tabindex -1 spa screen reader cambio vista a11y
livello: base
vedi: dom.form-focus, dom.app-titolo-vista

`tabindex="-1"` permette il focus da codice senza inserire il titolo nell’ordine della tastiera.

```html prepara
<main id="vista"></main>
```

```js
const vista = document.querySelector('#vista')
function mostra(titolo) {
  vista.replaceChildren(Object.assign(document.createElement('h1'), { textContent: titolo, tabIndex: -1 }))
  vista.querySelector('h1').focus()
}

mostra('Contatti')
console.log(document.activeElement.tagName, document.activeElement.textContent)
```

```uscita
H1 Contatti
```

## Evidenziare il link della vista corrente {#app-link-attivo}
sintassi: link.setAttribute('aria-current', 'page')
cosa: Segna il link della vista attuale con `aria-current="page"`: gli screen reader lo annunciano e CSS lo evidenzia con `[aria-current]`.
cerca: aria-current link attivo menu pagina corrente navigazione evidenziare nav active
livello: base
vedi: dom.attributo-imposta

Togli l’attributo dagli altri link a ogni cambio di vista.

```html prepara
<nav><a href="/">Home</a> <a href="/contatti">Contatti</a></nav>
```

```js
const segna = (percorso) => {
  for (const link of document.querySelectorAll('nav a')) {
    if (link.getAttribute('href') === percorso) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
}
segna('/contatti')
console.log(document.querySelector('[aria-current]').textContent)
segna('/')
console.log(document.querySelector('[aria-current]').textContent)
```

```uscita
Contatti
Home
```

## Animare il cambio di vista {#app-view-transition}
sintassi: document.startViewTransition(() => aggiorna())
cosa: Nel router chiami `startViewTransition` attorno al disegno della nuova vista: il browser anima il passaggio con una dissolvenza, personalizzabile in CSS.
cerca: view transition startViewTransition animazione cambio vista dissolvenza updateCallbackDone spa router
livello: avanzato
vedi: dom.app-router-history, dom.view-transition

Dove l’API non c’è, la funzione si chiama direttamente: il risultato è lo stesso, senza animazione.

```html prepara
<main id="vista">Home</main>
```

```js
const vista = document.querySelector('#vista')
const cambia = (testo) => {
  const aggiorna = () => { vista.textContent = testo }
  if (!document.startViewTransition) return Promise.resolve(aggiorna())
  return document.startViewTransition(aggiorna).updateCallbackDone
}

await cambia('Contatti')
console.log(vista.textContent)
```

```uscita
Contatti
```

## Rendere interattivo l’HTML già disegnato {#app-idratazione}
sintassi: document.querySelectorAll(selettore).forEach((el) => el.addEventListener(…))
cosa: Il server manda l’HTML già pronto; il JavaScript non lo ricrea, ci aggancia solo gli ascoltatori: è l’«idratazione» del markup.
cerca: idratazione hydration html server rendering progressive enhancement ascoltatori già disegnato ssr
livello: medio
vedi: dom.render-delega-azioni

Se lo script non parte, la pagina resta leggibile: è il miglioramento progressivo.

```html prepara
<ul id="rubrica">
  <li data-id="1">Anna <button>Preferito</button></li>
  <li data-id="2">Marco <button>Preferito</button></li>
</ul>
```

```js
const preferiti = new Set()
for (const pulsante of document.querySelectorAll('#rubrica button')) {
  pulsante.addEventListener('click', () => {
    preferiti.add(pulsante.closest('li').dataset.id)
    pulsante.disabled = true
  })
}
document.querySelector('li[data-id="2"] button').click()
console.log([...preferiti].join(), document.querySelectorAll('button:disabled').length)
```

```uscita
2 1
```

## Un solo render per più cambi di stato (rAF) {#app-raggruppa-raf}
sintassi: requestAnimationFrame(render)
cosa: Più modifiche dello stato nello stesso istante generano un solo render, eseguito prima del fotogramma successivo. Per scroll e resize c’è una voce dedicata.
cerca: batch raggruppare aggiornamenti requestAnimationFrame render uno solo debounce frame scheduler
livello: medio
vedi: dom.raf, dom.app-raggruppa-microtask, dom.scroll-raf

Il flag `attesa` impedisce di programmare un secondo disegno mentre uno è già in coda.

```js
let attesa = false
let disegni = 0
const render = () => {
  attesa = false
  disegni++
}
const richiediRender = () => {
  if (!attesa) requestAnimationFrame(render)
  attesa = true
}
richiediRender()
richiediRender()
richiediRender()
await new Promise((risolvi) => requestAnimationFrame(() => requestAnimationFrame(risolvi)))
console.log(disegni)
```

```uscita
1
```

## Un solo render per più cambi di stato (microtask) {#app-raggruppa-microtask}
sintassi: queueMicrotask(render)
cosa: Come con il fotogramma, ma il disegno avviene subito dopo il codice corrente e prima di ogni altro evento: più reattivo, senza aspettare lo schermo.
cerca: queueMicrotask batch raggruppare aggiornamenti microtask render uno solo stato asincrono
livello: avanzato
vedi: dom.app-raggruppa-raf, dom.timeout-zero

Tutte le modifiche fatte nella stessa funzione sono già nello stato quando il microtask parte.

```js
let attesa = false
let disegni = 0
const render = () => {
  attesa = false
  disegni++
}
const richiediRender = () => {
  if (!attesa) queueMicrotask(render)
  attesa = true
}
richiediRender()
richiediRender()
console.log(disegni)
await Promise.resolve()
console.log(disegni)
```

```uscita
0
1
```

## Disegnare diecimila righe in una volta {#app-diecimila-righe}
sintassi: frammento.append(riga); lista.append(frammento)
cosa: Costruisci le righe dentro un `DocumentFragment` e inseriscilo una volta sola: il browser ricalcola il layout una volta invece di diecimila.
cerca: diecimila righe molti elementi performance DocumentFragment lista lunga inserimento batch veloce
livello: medio
vedi: dom.document-fragment, dom.app-lista-virtuale

Anche così diecimila nodi pesano: per liste più lunghe disegna solo le righe visibili.

```html prepara
<ul id="rubrica"></ul>
```

```js
const lista = document.querySelector('#rubrica')
const frammento = document.createDocumentFragment()
for (let i = 1; i <= 10000; i++) {
  const riga = document.createElement('li')
  riga.textContent = `Contatto ${i}`
  frammento.append(riga)
}
lista.append(frammento)
console.log(lista.children.length, lista.lastElementChild.textContent)
```

```uscita
10000 Contatto 10000
```

## Disegnare solo le righe visibili di una lista {#app-lista-virtuale}
sintassi: primo = Math.floor(contenitore.scrollTop / altezzaRiga)
cosa: Un elemento alto quanto l’intera lista crea la barra di scorrimento giusta; dentro disegni solo poche righe, posizionate in base a `scrollTop`.
cerca: virtualizzazione virtual list lista lunga scrollTop windowing righe visibili centinaia di migliaia
livello: avanzato
vedi: dom.scroll-in-fondo, dom.app-diecimila-righe

Le righe stanno in `position: absolute`: non si spostano quando cambia l’insieme disegnato.

```html prepara
<style>
  #vista { height: 100px; overflow: auto; }
  #spazio { position: relative; }
  .riga { position: absolute; height: 20px; }
</style>
<div id="vista"><div id="spazio"></div></div>
```

```js prepara
const ALTEZZA = 20
const vista = document.querySelector('#vista')
const spazio = document.querySelector('#spazio')
spazio.style.height = 100000 * ALTEZZA + 'px'
```

```js
const disegna = () => {
  const primo = Math.floor(vista.scrollTop / ALTEZZA)
  spazio.replaceChildren(...Array.from({ length: 6 }, (_, k) => {
    const riga = Object.assign(document.createElement('div'), { className: 'riga', textContent: `Riga ${primo + k}` })
    riga.style.top = (primo + k) * ALTEZZA + 'px'
    return riga
  }))
}
vista.addEventListener('scroll', disegna)
disegna()
vista.scrollTop = 2000
disegna()
console.log(spazio.children.length, spazio.firstElementChild.textContent)
```

```uscita
6 Riga 100
```

## Ricordare lo scorrimento di una lista {#app-scroll-conservato}
sintassi: sessionStorage.setItem('scroll', contenitore.scrollTop)
cosa: Salva la posizione di scorrimento quando lasci la vista e ripristinala quando ci torni: l’utente ritrova il punto dove era.
cerca: scroll posizione conservare ripristinare scrollTop sessionStorage tornare indietro lista vista
livello: base
vedi: dom.session-storage, dom.scroll-by

Il ripristino va fatto dopo aver disegnato le righe, altrimenti il contenitore non è ancora abbastanza alto.

```html prepara
<div id="lista" style="height: 100px; overflow: auto"><div style="height: 1000px"></div></div>
```

```js
const lista = document.querySelector('#lista')
const salva = () => sessionStorage.setItem('scroll-lista', lista.scrollTop)
const ripristina = () => {
  lista.scrollTop = Number(sessionStorage.getItem('scroll-lista') ?? 0)
}

lista.scrollTop = 300
salva()
lista.scrollTop = 0
ripristina()
console.log(lista.scrollTop)
```

```uscita
300
```

## Tenere filtro e pagina nell’indirizzo {#app-stato-in-url}
sintassi: history.replaceState(null, '', url)
cosa: Scrivi filtro e pagina nella query string senza ricaricare: l’indirizzo diventa condivisibile e si ritrova lo stesso risultato tornando in pagina.
cerca: stato url query string searchParams replaceState filtro pagina condivisibile deep link parametri
livello: base
vedi: dom.search-params-scrivi, dom.history-replace-state

Con `replaceState` la cronologia non cresce a ogni tasto; con `pushState` ogni modifica diventa una voce.

```js
const leggi = () => Object.fromEntries(new URLSearchParams(location.search))
const scrivi = (parametri) => {
  const url = new URL(location.href)
  for (const [chiave, valore] of Object.entries(parametri)) url.searchParams.set(chiave, valore)
  history.replaceState(null, '', url)
}

scrivi({ filtro: 'ia', pagina: 2 })
console.log(location.search)
console.log(leggi())
```

```uscita
?filtro=ia&pagina=2
{"filtro":"ia","pagina":"2"}
```

## Salvare e ripristinare lo stato dell’app {#app-stato-salvato}
sintassi: localStorage.setItem('stato', JSON.stringify(stato))
cosa: Salva lo stato a ogni cambiamento e rileggilo all’avvio unito ai valori predefiniti: l’app riparte da dove l’hai lasciata.
cerca: stato salvare ripristinare localStorage json persistenza predefiniti merge avvio app preferenze
concetto: web.salva-locale
livello: base
vedi: dom.storage-json

Unire con i predefiniti evita errori quando una versione nuova aggiunge campi che nel salvataggio vecchio mancano.

```js
const predefinito = { tema: 'chiaro', filtro: '' }
const carica = () => ({ ...predefinito, ...JSON.parse(localStorage.getItem('stato') ?? '{}') })
const salva = (stato) => localStorage.setItem('stato', JSON.stringify(stato))

console.log(carica())
salva({ ...carica(), tema: 'scuro' })
console.log(carica())
```

```uscita
{"tema":"chiaro","filtro":""}
{"tema":"scuro","filtro":""}
```

## Annullare e ripetere le modifiche {#app-annulla-ripeti}
sintassi: passato.push(stato); stato = passato.pop()
cosa: Due pile: ogni modifica mette lo stato precedente nel passato e svuota il futuro; annullare e ripetere sono lo stesso passaggio in verso opposto.
cerca: undo redo annulla ripeti cronologia modifiche pila stack stato history editor
livello: medio
vedi: dom.render-stato

Con oggetti complessi salva copie (`structuredClone`) e non riferimenti, altrimenti il passato cambia insieme al presente.

```js
const passato = []
const futuro = []
let stato = 'a'

const cambia = (nuovo) => { passato.push(stato); futuro.length = 0; stato = nuovo }
const sposta = (da, a) => { if (da.length) { a.push(stato); stato = da.pop() } }

cambia('b')
cambia('c')
sposta(passato, futuro)
console.log(stato)
sposta(futuro, passato)
console.log(stato)
```

```uscita
b
c
```

## Proteggere una vista dagli errori {#app-errore-vista}
sintassi: try { vista.replaceChildren(disegna()) } catch (errore) { … }
cosa: Se una vista lancia un errore, mostri un messaggio al suo posto e il resto dell’app continua a funzionare, invece di restare con una pagina vuota.
cerca: errore vista try catch error boundary gestione errori render messaggio fallback
concetto: web.errore-protetto
livello: medio
vedi: dom.render-caricamento-errore

Per ciò che sfugge ai `try/catch` ascolta `window.addEventListener('error', …)` e `'unhandledrejection'`.

```html prepara
<main id="vista"></main>
```

```js
const vista = document.querySelector('#vista')
const mostra = (disegna) => {
  try {
    vista.replaceChildren(disegna())
  } catch (errore) {
    vista.textContent = `Qualcosa non va: ${errore.message}`
  }
}

mostra(() => document.createTextNode('Tutto bene'))
console.log(vista.textContent)
mostra(() => { throw new Error('dati mancanti') })
console.log(vista.textContent)
```

```uscita
Tutto bene
Qualcosa non va: dati mancanti
```

## Mostrare uno scheletro durante il caricamento {#app-skeleton}
sintassi: elemento.className = 'scheletro'
cosa: Al posto dei dati mostri righe grigie della stessa forma: la pagina non «salta» quando arrivano i dati veri.
cerca: skeleton scheletro placeholder caricamento righe grigie layout shift attesa loading shimmer
livello: base
vedi: dom.render-caricamento-errore

Aggiungi `aria-busy="true"` al contenitore mentre carichi: lo annuncia agli screen reader.

```html prepara
<style>
  .scheletro { background: #ddd; color: transparent; }
</style>
<ul id="rubrica"></ul>
```

```js
const lista = document.querySelector('#rubrica')
const riga = (testo, classe = '') => Object.assign(document.createElement('li'), { textContent: testo, className: classe })

lista.replaceChildren(...Array.from({ length: 3 }, () => riga('Caricamento', 'scheletro')))
console.log(lista.querySelectorAll('.scheletro').length)
lista.replaceChildren(...['Anna', 'Marco', 'Giulia'].map((nome) => riga(nome)))
console.log(lista.querySelectorAll('.scheletro').length, lista.textContent)
```

```uscita
3
0 AnnaMarcoGiulia
```

## Mostrare messaggi temporanei {#app-toast}
sintassi: avvisi.append(avviso); setTimeout(() => avviso.remove(), durata)
cosa: I messaggi vanno in una regione `role="status"`, che gli screen reader leggono, e si tolgono da soli dopo qualche secondo.
cerca: toast notifica messaggio temporaneo snackbar avviso role status aria live timeout rimuovere
livello: base
vedi: dom.timeout-imposta

La regione `role="status"` deve esistere già nella pagina quando aggiungi il messaggio.

```html prepara
<div id="avvisi" role="status"></div>
```

```js
const avvisi = document.querySelector('#avvisi')
function mostraAvviso(testo, durata = 3000) {
  const avviso = Object.assign(document.createElement('p'), { textContent: testo })
  avvisi.append(avviso)
  setTimeout(() => avviso.remove(), durata)
}

mostraAvviso('Contatto salvato', 20)
console.log(avvisi.children.length)
await new Promise((risolvi) => setTimeout(risolvi, 60))
console.log(avvisi.children.length)
```

```uscita
1
0
```

## Guidare un dialog dallo stato {#app-modale-stato}
sintassi: if (stato.modale && !finestra.open) finestra.showModal()
cosa: `render()` apre o chiude il `<dialog>` secondo lo stato; l’evento `close` (anche da Esc) riporta lo stato a chiuso.
cerca: modale dialog stato showModal close evento sincronizzare chiusura esc returnValue render
livello: medio
vedi: dom.dialog-modale, dom.render-stato

Il pulsante dentro `<form method="dialog">` chiude il dialogo e mette il suo `value` in `returnValue`.

```html prepara
<dialog id="finestra">
  <p>Eliminare il contatto?</p>
  <form method="dialog">
    <button value="annulla">Annulla</button>
    <button value="elimina">Elimina</button>
  </form>
</dialog>
```

```js
const stato = { modale: false }
const finestra = document.querySelector('#finestra')
const render = () => {
  if (stato.modale && !finestra.open) finestra.showModal()
  if (!stato.modale && finestra.open) finestra.close()
}
finestra.addEventListener('close', () => { stato.modale = false })

stato.modale = true
render()
console.log(finestra.open)
const chiuso = new Promise((risolvi) => finestra.addEventListener('close', risolvi, { once: true }))
finestra.querySelector('[value=elimina]').click()
await chiuso
console.log(finestra.open, stato.modale, finestra.returnValue)
```

```uscita
true
false false elimina
```

## Aggiungere un pulsante «Carica altri» {#app-carica-altri}
sintassi: lista.append(...dati.slice(mostrati, mostrati + perPagina))
cosa: Ogni click aggiunge la pagina successiva in fondo alla lista; quando i dati finiscono, il pulsante si nasconde.
cerca: carica altri load more paginazione incrementale pulsante aggiungere righe in fondo
livello: base
vedi: dom.render-paginazione

Più semplice della paginazione classica: l’utente non perde il contesto e non c’è un numero di pagina da gestire.

```html prepara
<ul id="rubrica"></ul>
<button id="altri">Carica altri</button>
```

```js prepara
const lista = document.querySelector('#rubrica')
const pulsante = document.querySelector('#altri')
```

```js
const dati = Array.from({ length: 5 }, (_, i) => `Contatto ${i + 1}`)
let mostrati = 0
const caricaAltri = () => {
  const prossimi = dati.slice(mostrati, mostrati + 2)
  lista.append(...prossimi.map((nome) => Object.assign(document.createElement('li'), { textContent: nome })))
  mostrati += prossimi.length
  pulsante.hidden = mostrati >= dati.length
}
pulsante.addEventListener('click', caricaAltri)
pulsante.click()
pulsante.click()
pulsante.click()
console.log(lista.children.length, pulsante.hidden)
```

```uscita
5 true
```

## Creare lo scorrimento infinito con una sentinella {#app-scroll-infinito}
sintassi: new IntersectionObserver(carica).observe(sentinella)
cosa: Un elemento vuoto in fondo alla lista: quando entra nella finestra, l’osservatore carica altre righe e si riattacca alla sentinella.
cerca: scroll infinito infinite scroll IntersectionObserver sentinella lista caricare altri fondo pagina
livello: medio
vedi: dom.intersection-observer

L’osservatore avvisa solo quando lo stato cambia: dopo aver caricato, si stacca e si riattacca per riavere la notifica se la sentinella è ancora visibile.

```html prepara
<ul id="lista"></ul>
<div id="sentinella"></div>
```

```js
const lista = document.querySelector('#lista')
const sentinella = document.querySelector('#sentinella')
let n = 0
const osservatore = new IntersectionObserver((voci) => {
  if (!voci[0].isIntersecting) return
  for (let i = 0; i < 3; i++) lista.append(Object.assign(document.createElement('li'), { textContent: `Riga ${++n}` }))
  osservatore.unobserve(sentinella)
  if (n < 6) osservatore.observe(sentinella)
})
osservatore.observe(sentinella)
await new Promise((risolvi) => setTimeout(risolvi, 300))
console.log(lista.children.length)
```

```uscita
6
```

## Annullare la richiesta precedente a ogni ricerca {#app-ricerca-debounce}
sintassi: controllo?.abort(); controllo = new AbortController()
cosa: A ogni nuova ricerca annulli quella ancora in corso: arriva sempre il risultato dell’ultima, mai quello di una vecchia richiesta lenta.
cerca: ricerca abort AbortController richiesta precedente race condition autocompletamento fetch annullare ultima
livello: avanzato
vedi: dom.fetch-abort, dom.ricetta-debounce

Con `fetch(url, { signal })` l’annullamento interrompe davvero la richiesta di rete.

```js prepara
const cerca = (testo, segnale) => new Promise((risolvi, rifiuta) => {
  const timer = setTimeout(() => risolvi(`risultati per ${testo}`), 30)
  segnale.addEventListener('abort', () => {
    clearTimeout(timer)
    rifiuta(new DOMException('annullata', 'AbortError'))
  })
})
```

```js
let controllo
async function ricerca(testo) {
  controllo?.abort()
  controllo = new AbortController()
  try {
    console.log(await cerca(testo, controllo.signal))
  } catch (errore) {
    if (errore.name !== 'AbortError') throw errore
  }
}
ricerca('an')
ricerca('ann')
ricerca('anna')
await new Promise((risolvi) => setTimeout(risolvi, 100))
```

```uscita
risultati per anna
```

## Far comunicare i componenti con un evento {#app-eventi-componenti}
sintassi: elemento.dispatchEvent(new CustomEvent('seleziona', { bubbles: true, detail }))
cosa: Un componente avvisa chi lo contiene con un evento personalizzato che risale (`bubbles`): il genitore lo ascolta senza conoscere i dettagli interni.
cerca: custom event comunicazione componenti bubbles detail dispatchEvent genitore figlio disaccoppiare
livello: base
vedi: dom.custom-event, dom.dispatch-event

Gli eventi vanno verso l’alto, i dati verso il basso: per il resto serve uno store.

```html prepara
<ul id="rubrica"><li data-id="1">Anna</li></ul>
```

```js
const lista = document.querySelector('#rubrica')
const riga = lista.querySelector('li')

lista.addEventListener('seleziona', (evento) => console.log('selezionato', evento.detail.id))
riga.addEventListener('click', () => {
  const detail = { id: riga.dataset.id }
  riga.dispatchEvent(new CustomEvent('seleziona', { bubbles: true, detail }))
})
riga.click()
```

```uscita
selezionato 1
```

## Ricordare i dati già caricati {#app-cache-dati}
sintassi: if (!cache.has(url)) cache.set(url, fetch(url))
cosa: Una `Map` ricorda le richieste già fatte (anche quelle in corso): la stessa richiesta parte una volta sola; invalidare significa togliere la chiave.
cerca: cache map fetch richieste duplicate memoizzare invalidare dati caricati deduplicare promesse
concetto: web.cache-dati
livello: medio
vedi: dom.fetch-get-json, dom.cache-promesse

Conservare la promessa, e non il risultato, evita richieste doppie anche se due viste chiedono insieme.

```json prepara
file: contatti.json
[{ "nome": "Anna Bianchi" }]
```

```js
const cache = new Map()
let richieste = 0
function leggi(url) {
  if (!cache.has(url)) {
    richieste++
    cache.set(url, fetch(url).then((risposta) => risposta.json()))
  }
  return cache.get(url)
}

await Promise.all([leggi('/contatti.json'), leggi('/contatti.json')])
console.log(richieste)
cache.delete('/contatti.json')
await leggi('/contatti.json')
console.log(richieste)
```

```uscita
1
2
```

## Proteggere le rotte private {#app-guardia-rotta}
sintassi: if (rotta.privata && !sessione.utente) return risolvi('/accesso')
cosa: Prima di disegnare una vista privata controlli la sessione: se manca, riporti al login. Il controllo vero deve comunque farlo il server.
cerca: guardia rotta login autenticazione route guard privata redirect sessione utente protetta
concetto: web.reindirizza
livello: medio
vedi: dom.app-router-hash

Una guardia lato client nasconde solo la vista: i dati vanno protetti sul server.

```js
const rotte = {
  '/': { vista: 'Home' },
  '/profilo': { vista: 'Profilo', privata: true },
  '/accesso': { vista: 'Accesso' },
}
const sessione = { utente: null }
const risolvi = (percorso) => {
  const rotta = rotte[percorso]
  if (rotta?.privata && !sessione.utente) return risolvi('/accesso')
  return rotta?.vista ?? 'Non trovata'
}

console.log(risolvi('/profilo'))
sessione.utente = 'Anna'
console.log(risolvi('/profilo'))
```

```uscita
Accesso
Profilo
```

## Tradurre l’interfaccia con i dizionari {#app-i18n}
sintassi: elemento.textContent = testi[lingua][elemento.dataset.i18n]
cosa: I testi stanno in un dizionario per lingua; gli elementi portano `data-i18n="chiave"` e una funzione li riscrive quando la lingua cambia.
cerca: i18n traduzione lingua dizionario data-i18n internazionalizzazione cambiare lingua testi localizzazione
livello: base
vedi: dom.lingua-browser

Aggiorna anche `document.documentElement.lang`: serve a screen reader e a controlli ortografici.

```html prepara
<h1 data-i18n="titolo"></h1>
<button data-i18n="salva"></button>
```

```js
const testi = {
  it: { titolo: 'Rubrica', salva: 'Salva' },
  en: { titolo: 'Contacts', salva: 'Save' },
}
const traduci = (lingua) => {
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = testi[lingua][el.dataset.i18n]
  document.documentElement.lang = lingua
}

traduci('en')
console.log(document.querySelector('h1').textContent, document.querySelector('button').textContent)
console.log(document.documentElement.lang)
```

```uscita
Contacts Save
en
```
