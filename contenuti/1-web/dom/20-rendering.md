---
argomento: rendering
titolo: Renderizzare la pagina solo con il DOM (senza framework)
intro: Disegnare (render) pagine, liste, tabelle e form dai dati con il solo DOM e JavaScript vanilla: template, funzioni h(), stato, store e segnali, senza librerie.
---

## Costruire una pagina intera da un body vuoto {#render-pagina-da-zero}
sintassi: document.body.replaceChildren(intestazione, principale, piede)
cosa: Parti da un `<body>` vuoto: crei intestazione, contenuto e piede con `createElement` e li monti con una sola chiamata a `replaceChildren`; anche il titolo si scrive da codice.
cerca: renderizzare pagina web solo javascript body vuoto senza html vanilla app shell
livello: base
vedi: dom.render-funzione-h, dom.render-stato, dom.crea-style, dom.render-da-albero-json

L’HTML del file resta quasi vuoto: chi ha JavaScript spento, o un motore di ricerca che non lo esegue, vede una pagina vuota.

```js
const crea = (tag, proprieta, ...figli) => {
  const el = Object.assign(document.createElement(tag), proprieta)
  el.append(...figli)
  return el
}
document.title = 'Rubrica'
const nomi = ['Anna Bianchi', 'Marco Conti', 'Giulia Amato']
document.body.replaceChildren(
  crea('header', {}, crea('h1', { textContent: 'Rubrica' })),
  crea('main', {}, crea('ul', {}, ...nomi.map((nome) => crea('li', { textContent: nome })))),
  crea('footer', { textContent: `${nomi.length} contatti` }),
)
console.log(document.body.children.length, document.querySelectorAll('li').length)
console.log(document.title)
```

```uscita
3 3
Rubrica
```

## Disegnare una pagina da un albero di dati {#render-da-albero-json}
sintassi: monta({ tag, props, figli }) → elemento
cosa: Un oggetto (o un JSON arrivato dal server) descrive la pagina con tag, proprietà e figli; una funzione ricorsiva lo trasforma in elementi veri con `createElement`.
cerca: renderizzare json albero descrittore dati pagina server driven ui ricorsione dom vanilla
livello: medio
vedi: dom.render-albero, dom.render-funzione-h, dom.render-form-schema

I testi vanno sempre in nodi di testo: i dati non possono diventare HTML.

```js
const pagina = { tag: 'section', props: { id: 'rubrica' }, figli: [
  { tag: 'h2', figli: ['Contatti'] },
  { tag: 'ul', figli: ['Anna Bianchi', 'Marco Conti'].map((nome) => ({ tag: 'li', figli: [nome] })) },
] }
const monta = (nodo) => {
  if (typeof nodo === 'string') return document.createTextNode(nodo)
  const el = Object.assign(document.createElement(nodo.tag), nodo.props)
  el.append(...(nodo.figli ?? []).map(monta))
  return el
}
document.body.append(monta(pagina))
console.log(document.querySelector('#rubrica').outerHTML)
```

```uscita
<section id="rubrica"><h2>Contatti</h2><ul><li>Anna Bianchi</li><li>Marco Conti</li></ul></section>
```

## Disegnare una lista da un array {#render-lista-array}
sintassi: for (const dato of dati) { const riga = document.createElement('li'); … }
cosa: Per ogni elemento dell’array crei un nodo, ne scrivi il testo con `textContent` e lo aggiungi al contenitore: è il rendering più semplice e sicuro.
cerca: render lista array createElement ciclo for of disegnare elenco dati ul li
concetto: web.lista
livello: base
vedi: dom.render-lista-map, dom.crea-elemento

`textContent` evita ogni problema di sicurezza: i dati restano testo.

```html prepara
<ul id="rubrica"></ul>
```

```js prepara
const contatti = [
  { id: 1, nome: 'Anna Bianchi', citta: 'Roma', preferito: true },
  { id: 2, nome: 'Marco Conti', citta: 'Milano', preferito: false },
  { id: 3, nome: 'Giulia Amato', citta: 'Torino', preferito: true },
]
```

```js
const lista = document.querySelector('#rubrica')
for (const contatto of contatti) {
  const riga = document.createElement('li')
  riga.textContent = contatto.nome
  lista.append(riga)
}
console.log(lista.outerHTML)
```

```uscita
<ul id="rubrica"><li>Anna Bianchi</li><li>Marco Conti</li><li>Giulia Amato</li></ul>
```

## Ridisegnare una lista con map e replaceChildren {#render-lista-map}
sintassi: contenitore.replaceChildren(...dati.map(creaRiga))
cosa: Trasforma i dati in nodi con `map` e sostituisci in blocco tutto il contenuto: richiamarla di nuovo non duplica niente.
cerca: render lista map replaceChildren ridisegnare aggiornare elenco funzione disegna idempotente
concetto: web.lista
livello: base
vedi: dom.replace-children, dom.render-lista-array

Una funzione che disegna sempre da zero, dato lo stato, è il cuore di ogni «render».

```html prepara
<ul id="rubrica"></ul>
```

```js prepara
const contatti = [
  { id: 1, nome: 'Anna Bianchi', citta: 'Roma', preferito: true },
  { id: 2, nome: 'Marco Conti', citta: 'Milano', preferito: false },
  { id: 3, nome: 'Giulia Amato', citta: 'Torino', preferito: true },
]
```

```js
const lista = document.querySelector('#rubrica')
const creaRiga = (contatto) => Object.assign(document.createElement('li'), { textContent: contatto.nome })
const disegna = (elenco) => lista.replaceChildren(...elenco.map(creaRiga))

disegna(contatti)
console.log(lista.children.length)
disegna(contatti.slice(0, 2))
console.log(lista.children.length)
```

```uscita
3
2
```

## Disegnare con un template literal {#render-template-literal}
sintassi: contenitore.innerHTML = dati.map((d) => `<li>${d.nome}</li>`).join('')
cosa: Costruisce l’HTML come testo con i template literal e lo assegna a `innerHTML`: breve da scrivere, ma i dati devono essere sicuri.
cerca: template literal innerHTML map join stringa html render lista backtick
livello: base
vedi: dom.render-escape-html, dom.inner-html

Se un dato arriva da un utente, passalo prima da una funzione di escape: vedi la voce collegata.

```html prepara
<ul id="rubrica"></ul>
```

```js prepara
const contatti = [
  { id: 1, nome: 'Anna Bianchi', citta: 'Roma', preferito: true },
  { id: 2, nome: 'Marco Conti', citta: 'Milano', preferito: false },
  { id: 3, nome: 'Giulia Amato', citta: 'Torino', preferito: true },
]
```

```js
const lista = document.querySelector('#rubrica')
lista.innerHTML = contatti
  .map((contatto) => `<li>${contatto.nome} (${contatto.citta})</li>`)
  .join('')
console.log(lista.children.length)
console.log(lista.firstElementChild.textContent)
```

```uscita
3
Anna Bianchi (Roma)
```

## Fare l’escape dell’HTML {#render-escape-html}
sintassi: testo.replace(/[&<>"']/g, (c) => entità[c])
cosa: Sostituisce `&`, `<`, `>`, `"` e `'` con le entità HTML: così un dato resta testo anche dentro `innerHTML` o in un attributo.
cerca: escape html entità xss sanitize sicurezza &lt; &amp; iniezione template innerHTML utente
livello: base
concetto: web.escape-html
vedi: dom.inner-html-sicuro, dom.render-tag-html

L’escape serve a ogni dato che non hai scritto tu; `textContent` lo fa già in automatico.

```html prepara
<ul id="rubrica"></ul>
```

```js
const entita = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escapa = (testo) => String(testo).replace(/[&<>"']/g, (carattere) => entita[carattere])

const lista = document.querySelector('#rubrica')
const nome = '<img src=x onerror=alert(1)>'
lista.innerHTML = `<li>${escapa(nome)}</li>`
console.log(lista.firstElementChild.children.length)
console.log(lista.textContent)
```

```uscita
0
<img src=x onerror=alert(1)>
```

## Fare l’escape in automatico con un template tag {#render-tag-html}
sintassi: html`<li>${nome}</li>`
cosa: Una funzione «tag» riceve le parti fisse e i valori separati: può fare l’escape di ogni valore, così non lo dimentichi mai.
cerca: tagged template tag html escape automatico template literal funzione tag sicurezza
livello: medio
vedi: dom.render-escape-html

Sono la base di librerie come lit-html: qui è una versione minima.

```html prepara
<ul id="rubrica"></ul>
```

```js
const escapa = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const html = (parti, ...valori) => parti.reduce((testo, parte, i) => testo + escapa(valori[i - 1]) + parte)

const lista = document.querySelector('#rubrica')
const nome = 'Anna <b>'
lista.innerHTML = html`<li>${nome}</li><li>${3}</li>`
console.log(lista.innerHTML)
```

```uscita
<li>Anna &lt;b&gt;</li><li>3</li>
```

## Riempire un template con gli attributi data-campo {#render-template-campi}
sintassi: riga.querySelectorAll('[data-campo]')
cosa: Nel `<template>` marchi i punti variabili con `data-campo="nome"`; per ogni dato cloni il modello e scrivi i valori con un ciclo unico.
cerca: template clone data-campo binding riempire campi modello html riga cloneNode content
livello: medio
vedi: dom.template

Il markup resta in HTML, dove si legge bene; il codice contiene solo il collegamento ai dati.

```html prepara
<template id="modello-contatto">
  <li><strong data-campo="nome"></strong> <span data-campo="citta"></span></li>
</template>
<ul id="rubrica"></ul>
```

```js prepara
const contatti = [
  { id: 1, nome: 'Anna Bianchi', citta: 'Roma', preferito: true },
  { id: 2, nome: 'Marco Conti', citta: 'Milano', preferito: false },
  { id: 3, nome: 'Giulia Amato', citta: 'Torino', preferito: true },
]
```

```js
const modello = document.querySelector('#modello-contatto')
const crea = (contatto) => {
  const riga = modello.content.firstElementChild.cloneNode(true)
  for (const campo of riga.querySelectorAll('[data-campo]')) {
    campo.textContent = contatto[campo.dataset.campo]
  }
  return riga
}
const rubrica = document.querySelector('#rubrica')
rubrica.append(...contatti.map(crea))
console.log(rubrica.children.length, rubrica.firstElementChild.textContent)
```

```uscita
3 Anna Bianchi Roma
```

## Creare elementi con una funzione h() {#render-funzione-h}
sintassi: h(tag, proprietà, ...figli)
cosa: Una piccola funzione che crea l’elemento, gli assegna le proprietà e aggiunge i figli: rende il codice di rendering annidato come l’HTML.
cerca: h hyperscript createElement funzione helper crea elementi annidati jsx dom builder
livello: base
vedi: dom.render-h-eventi, dom.crea-con-proprieta

I figli possono essere testi o altri elementi, perché `append` accetta entrambi.

```html prepara
<ul id="rubrica"></ul>
```

```js
const h = (tag, proprieta = {}, ...figli) => {
  const el = document.createElement(tag)
  Object.assign(el, proprieta)
  el.append(...figli)
  return el
}

const riga = h('li', { className: 'preferito' }, 'Anna ', h('b', {}, 'Bianchi'))
document.querySelector('#rubrica').append(riga)
console.log(document.querySelector('#rubrica').innerHTML)
```

```uscita
<li class="preferito">Anna <b>Bianchi</b></li>
```

## Aggiungere eventi e attributi con h() {#render-h-eventi}
sintassi: h('button', { onclick: funzione, 'data-id': 7 }, 'Chiama')
cosa: Le proprietà che iniziano con `on` diventano ascoltatori, quelle che l’elemento conosce sono assegnate, le altre diventano attributi.
cerca: h hyperscript eventi onclick attributi data aria setAttribute addEventListener createElement helper
livello: medio
vedi: dom.render-funzione-h

Attributi come `data-*` e `aria-*` non sono proprietà dell’elemento: vanno scritti con `setAttribute`.

```js
const h = (tag, proprieta = {}, ...figli) => {
  const el = document.createElement(tag)
  for (const [nome, valore] of Object.entries(proprieta)) {
    if (nome.startsWith('on')) el.addEventListener(nome.slice(2), valore)
    else if (nome in el) el[nome] = valore
    else el.setAttribute(nome, valore)
  }
  el.append(...figli)
  return el
}
const pulsante = h('button', { onclick: () => console.log('click'), type: 'button', 'data-id': 7 }, 'Chiama')
pulsante.click()
console.log(pulsante.outerHTML)
```

```uscita
click
<button type="button" data-id="7">Chiama</button>
```

## Scrivere componenti come semplici funzioni {#render-componenti-funzione}
sintassi: const Contatto = (dati) => h('li', {}, dati.nome)
cosa: Un componente è una funzione dai dati a un elemento: si compongono chiamandosi a vicenda, come i componenti di React ma senza librerie.
cerca: componente funzione composizione props ui riutilizzabile rubrica elenco render funzioni elementi
concetto: web.componente
livello: base
vedi: dom.render-funzione-h, dom.render-componente-figli

Ogni funzione crea elementi nuovi: il risultato si inserisce una volta con `append`.

```html prepara
<div id="app"></div>
```

```js prepara
const h = (tag, proprieta = {}, ...figli) => {
  const el = document.createElement(tag)
  Object.assign(el, proprieta)
  el.append(...figli)
  return el
}
const contatti = [
  { id: 1, nome: 'Anna Bianchi', citta: 'Roma', preferito: true },
  { id: 2, nome: 'Marco Conti', citta: 'Milano', preferito: false },
]
```

```js
const Contatto = ({ nome, citta }) => h('li', {}, h('strong', {}, nome), ` (${citta})`)
const Rubrica = ({ elenco }) => h('ul', {}, ...elenco.map(Contatto))

document.querySelector('#app').append(Rubrica({ elenco: contatti }))
console.log(document.querySelector('#app').innerHTML)
```

```uscita
<ul><li><strong>Anna Bianchi</strong> (Roma)</li><li><strong>Marco Conti</strong> (Milano)</li></ul>
```

## Far contenere altri elementi a un componente {#render-componente-figli}
sintassi: const Scheda = (props, ...figli) => h('section', {}, ...figli)
cosa: Un componente che accetta figli fa da contenitore riusabile (scheda, riquadro, pannello): decide la cornice, il chiamante il contenuto.
cerca: children figli componente contenitore scheda pannello composizione slot wrapper layout
livello: medio
concetto: web.contenuto-figli
vedi: dom.render-componenti-funzione

È l’equivalente di `props.children` in React e degli `slot` dei componenti web.

```html prepara
<div id="app"></div>
```

```js prepara
const h = (tag, proprieta = {}, ...figli) => {
  const el = document.createElement(tag)
  Object.assign(el, proprieta)
  el.append(...figli)
  return el
}
```

```js
const Scheda = ({ titolo }, ...figli) => h('section', { className: 'scheda' }, h('h2', {}, titolo), ...figli)

const app = document.querySelector('#app')
app.append(Scheda({ titolo: 'Preferiti' }, h('p', {}, 'Anna'), h('p', {}, 'Giulia')))
console.log(app.innerHTML)
```

```uscita
<section class="scheda"><h2>Preferiti</h2><p>Anna</p><p>Giulia</p></section>
```

## Disegnare la pagina dallo stato con render() {#render-stato}
sintassi: stato.valore = nuovo; render()
cosa: Tieni i dati in un oggetto `stato`; un solo `render()` legge lo stato e disegna la pagina: per cambiare qualcosa modifichi lo stato e lo richiami.
cerca: stato state render funzione disegna ridisegna pattern ui dati unidirezionale filtro rubrica
concetto: web.stato
livello: base
vedi: dom.render-lista-map, dom.render-valori-derivati

Mai modificare la pagina «a mano» in giro per il codice: tutto passa dallo stato.

```html prepara
<ul id="rubrica"></ul>
```

```js prepara
const contatti = [
  { id: 1, nome: 'Anna Bianchi', citta: 'Roma', preferito: true },
  { id: 2, nome: 'Marco Conti', citta: 'Milano', preferito: false },
  { id: 3, nome: 'Giulia Amato', citta: 'Torino', preferito: true },
]
```

```js
const stato = { filtro: '' }
const lista = document.querySelector('#rubrica')

function render() {
  const visibili = contatti.filter((c) => c.nome.toLowerCase().includes(stato.filtro))
  lista.replaceChildren(...visibili.map((c) => Object.assign(document.createElement('li'), { textContent: c.nome })))
}

render()
console.log(lista.children.length)
stato.filtro = 'ia'
render()
console.log(lista.children.length)
```

```uscita
3
2
```

## Evitare che innerHTML faccia perdere il focus {#render-focus-perso}
sintassi: contenitore.innerHTML = nuovoHtml
cosa: Riscrivere `innerHTML` sostituisce anche i campi: il nuovo `<input>` non ha il focus, il cursore né il testo di quello vecchio.
cerca: focus perso innerHTML ridisegno input cursore perdere testo render campo
livello: medio
vedi: dom.render-conserva-focus, dom.render-lista-chiavi

È il difetto tipico di chi ridisegna tutto a ogni tasto premuto.

```html prepara
<div id="app"><input id="campo"></div>
```

```js
const app = document.querySelector('#app')
const render = () => {
  app.innerHTML = '<input id="campo">'
}

document.querySelector('#campo').focus()
console.log(document.activeElement.id)
render()
console.log(document.activeElement.tagName)
```

```uscita
campo
BODY
```

## Ridisegnare conservando il focus {#render-conserva-focus}
sintassi: campo.focus(); campo.setSelectionRange(inizio, fine)
cosa: Prima di ridisegnare ricorda quale elemento ha il focus e dove sta il cursore; dopo, ritrova il campo per id e ripristina entrambi.
cerca: focus ripristinare cursore selectionStart setSelectionRange ridisegno render activeElement conservare
livello: avanzato
vedi: dom.render-focus-perso

Meglio ancora è non ricreare i campi: aggiorna i nodi esistenti (vedi la voce sulle chiavi).

```html prepara
<div id="app"><input id="campo"></div>
```

```js
const app = document.querySelector('#app')
function render(testo) {
  const { id, selectionStart } = document.activeElement
  app.innerHTML = '<input id="campo">'
  const campo = document.getElementById(id)
  if (!campo) return
  campo.value = testo
  campo.focus()
  campo.setSelectionRange(selectionStart, selectionStart)
}

document.querySelector('#campo').focus()
render('Anna')
console.log(document.activeElement.id, document.activeElement.value)
```

```uscita
campo Anna
```

## Aggiornare una lista riusando le righe {#render-lista-chiavi}
sintassi: riga.dataset.id = dato.id; righe.get(String(dato.id))
cosa: Dà a ogni riga una chiave (`data-id`): all’aggiornamento riusi la riga esistente, la sposti se serve e togli solo quelle sparite.
cerca: chiavi key riconciliazione keyed lista data-id riusare nodi insertBefore virtual dom
livello: avanzato
vedi: dom.render-lista-map, dom.insert-before

Le righe riusate mantengono ascoltatori, focus e stato interno: è lo scopo di `key` in React.

```html prepara
<ul id="rubrica"></ul>
```

```js prepara
const lista = document.querySelector('#rubrica')
const contatti = [
  { id: 1, nome: 'Anna Bianchi' },
  { id: 2, nome: 'Marco Conti' },
]
```

```js
function aggiorna(lista, dati) {
  const righe = new Map([...lista.children].map((riga) => [riga.dataset.id, riga]))
  dati.forEach((dato, i) => {
    const riga = righe.get(String(dato.id)) ?? document.createElement('li')
    righe.delete(String(dato.id))
    riga.dataset.id = dato.id
    riga.textContent = dato.nome
    if (lista.children[i] !== riga) lista.insertBefore(riga, lista.children[i] ?? null)
  })
  for (const vecchia of righe.values()) vecchia.remove()
}
aggiorna(lista, contatti)
const marco = lista.children[1]
aggiorna(lista, [contatti[1], contatti[0]])
console.log(lista.children.length, lista.children[0] === marco)
```

```uscita
2 true
```

## Scrivere nel DOM solo se il valore è cambiato {#render-scrivi-se-cambia}
sintassi: if (elemento.textContent !== nuovo) elemento.textContent = nuovo
cosa: Un confronto prima della scrittura evita lavoro inutile: il browser non ricalcola nulla e un `MutationObserver` non vede modifiche vuote.
cerca: aggiornare solo cambiato confronto textContent mutazioni inutili ottimizzare render MutationObserver
livello: medio
vedi: dom.mutation-observer

Con il solo `textContent = valore` il nodo di testo viene comunque sostituito, anche se il valore è uguale.

```html prepara
<p id="conteggio">0</p>
```

```js
const el = document.querySelector('#conteggio')
const scrivi = (testo) => {
  if (el.textContent !== testo) el.textContent = testo
}
const osservatore = new MutationObserver((record) => console.log('modifiche:', record.length))
osservatore.observe(el, { childList: true })

scrivi('3')
scrivi('3')
scrivi('4')
await new Promise((risolvi) => setTimeout(risolvi, 0))
```

```uscita
modifiche: 2
```

## Gestire i pulsanti di una lista con un ascoltatore {#render-delega-azioni}
sintassi: contenitore.addEventListener('click', (e) => e.target.closest('[data-azione]'))
cosa: Ogni pulsante porta `data-azione`; un ascoltatore sul contenitore trova il pulsante con `closest` e chiama la funzione giusta: funziona anche per le righe create dopo.
cerca: delegazione eventi data-azione closest click lista azioni pulsanti dispatch command pattern
livello: base
vedi: dom.delegazione-eventi, dom.closest

Le righe si possono ridisegnare quando vuoi: l’ascoltatore sul contenitore resta valido.

```html prepara
<ul id="rubrica"></ul>
```

```js
const lista = document.querySelector('#rubrica')
lista.innerHTML = `<li data-id="1">Anna
  <button data-azione="chiama">Chiama</button>
  <button data-azione="elimina">Elimina</button></li>`

const azioni = { chiama: (id) => console.log('chiamo', id), elimina: (id) => console.log('elimino', id) }
lista.addEventListener('click', (evento) => {
  const pulsante = evento.target.closest('[data-azione]')
  if (pulsante) azioni[pulsante.dataset.azione](pulsante.closest('li').dataset.id)
})
lista.querySelector('[data-azione=elimina]').click()
```

```uscita
elimino 1
```

## Collegare un campo a un valore dello stato {#render-input-legato}
sintassi: campo.addEventListener('input', () => { stato.nome = campo.value; render() })
cosa: L’evento `input` aggiorna lo stato, `render()` riscrive il campo e il resto della pagina: così lo stato è l’unica fonte della verità.
cerca: input controllato two way binding stato campo value render v-model controlled
concetto: web.input-controllato
livello: medio
vedi: dom.evento-input, dom.render-stato

Scrivi `campo.value` solo se è diverso dallo stato, per non spostare il cursore.

```html prepara
<input id="nome">
<p id="anteprima"></p>
```

```js
const stato = { nome: '' }
const campo = document.querySelector('#nome')
const anteprima = document.querySelector('#anteprima')
const render = () => {
  anteprima.textContent = `Ciao ${stato.nome || 'ospite'}`
  if (campo.value !== stato.nome) campo.value = stato.nome
}
campo.addEventListener('input', () => {
  stato.nome = campo.value
  render()
})
render()
campo.value = 'Anna'
campo.dispatchEvent(new Event('input'))
console.log(anteprima.textContent)
```

```uscita
Ciao Anna
```

## Calcolare i valori derivati invece di salvarli {#render-valori-derivati}
sintassi: const visibili = () => stato.contatti.filter(…)
cosa: Un dato che si ricava da altri (totale, elenco filtrato) si calcola quando serve con una funzione: non va salvato, o si disallinea.
cerca: derived computed valore derivato calcolato stato filtro totale selector duplicato sincronizzare
concetto: web.stato-derivato
livello: base
vedi: dom.render-stato

Salvare anche il totale significa ricordarsi di aggiornarlo a ogni modifica.

```js prepara
const contatti = [
  { id: 1, nome: 'Anna Bianchi', citta: 'Roma', preferito: true },
  { id: 2, nome: 'Marco Conti', citta: 'Milano', preferito: false },
  { id: 3, nome: 'Giulia Amato', citta: 'Torino', preferito: true },
]
```

```js
const stato = { contatti, soloPreferiti: true }
const visibili = () => stato.contatti.filter((c) => !stato.soloPreferiti || c.preferito)
const totale = () => visibili().length

console.log(totale())
stato.soloPreferiti = false
console.log(totale())
```

```uscita
2
3
```

## Creare uno store con EventTarget {#render-store-eventtarget}
sintassi: class Store extends EventTarget { … this.dispatchEvent(new CustomEvent('cambio')) }
cosa: Uno store che estende `EventTarget` tiene lo stato e avvisa chi lo ascolta con un evento a ogni modifica: niente librerie, solo API del browser.
cerca: store eventtarget CustomEvent stato globale osservabile iscrizione subscribe redux pattern observer
concetto: web.stato-globale
livello: medio
vedi: dom.custom-event, dom.render-store-subscribe

Chi disegna la pagina si iscrive con `addEventListener('cambio', render)`.

```js
class Store extends EventTarget {
  #stato
  constructor(iniziale) {
    super()
    this.#stato = iniziale
  }
  get stato() { return this.#stato }
  imposta(parziale) {
    this.#stato = { ...this.#stato, ...parziale }
    this.dispatchEvent(new CustomEvent('cambio', { detail: this.#stato }))
  }
}
const store = new Store({ conteggio: 0 })
store.addEventListener('cambio', (evento) => console.log('nuovo stato', evento.detail))
store.imposta({ conteggio: 1 })
```

```uscita
nuovo stato {"conteggio":1}
```

## Iscriversi ai cambiamenti dello stato {#render-store-subscribe}
sintassi: const annulla = iscriviti(funzione)
cosa: Un insieme di funzioni iscritte: `imposta` le chiama tutte con il nuovo stato e `iscriviti` restituisce la funzione per annullare l’iscrizione.
cerca: store subscribe unsubscribe iscriviti stato globale observer funzione chiusura createStore
concetto: web.stato-globale
livello: base
vedi: dom.render-store-eventtarget

Restituire la funzione di annullamento è lo stesso schema di `useEffect` e di `useSyncExternalStore` in React.

```js
let stato = { n: 0 }
const ascoltatori = new Set()
const iscriviti = (funzione) => {
  ascoltatori.add(funzione)
  return () => ascoltatori.delete(funzione)
}
const imposta = (parziale) => {
  stato = { ...stato, ...parziale }
  ascoltatori.forEach((funzione) => funzione(stato))
}

const annulla = iscriviti((s) => console.log('n =', s.n))
imposta({ n: 1 })
annulla()
imposta({ n: 2 })
```

```uscita
n = 1
```

## Creare segnali reattivi in poche righe {#render-segnali}
sintassi: const conteggio = segnale(0); effetto(() => conteggio.valore)
cosa: Un segnale ricorda chi lo legge dentro un `effetto`: quando cambia, rilancia solo quegli effetti. È l’idea di Solid, Vue e Preact Signals.
cerca: segnali signals reattività effect signal reactive effetto sottoscrizione automatica solid vue
livello: avanzato
vedi: dom.render-segnali-dom

La lettura di `valore` dentro un effetto lo iscrive in automatico: nessuna lista di dipendenze da scrivere.

```js
let corrente = null
const segnale = (valore) => {
  const iscritti = new Set()
  return {
    get valore() { if (corrente) iscritti.add(corrente); return valore },
    set valore(nuovo) { valore = nuovo; iscritti.forEach((funzione) => funzione()) },
  }
}
const effetto = (funzione) => { corrente = funzione; funzione(); corrente = null }

const conteggio = segnale(0)
effetto(() => console.log('conteggio:', conteggio.valore))
conteggio.valore = 1
conteggio.valore = 2
```

```uscita
conteggio: 0
conteggio: 1
conteggio: 2
```

## Collegare i segnali alla pagina {#render-segnali-dom}
sintassi: effetto(() => { elemento.textContent = segnale.valore })
cosa: Dentro l’effetto scrivi nel DOM il valore del segnale: la pagina si aggiorna da sola ogni volta che il segnale cambia, senza `render()` globale.
cerca: segnali effetto dom binding aggiornamento automatico textContent reattivo campo input segnale
livello: avanzato
vedi: dom.render-segnali

Ogni effetto tocca solo il suo pezzo di pagina: è la reattività «a grana fine».

```html prepara
<input id="campo">
<h2 id="titolo"></h2>
```

```js prepara
let corrente = null
const segnale = (valore) => {
  const iscritti = new Set()
  return {
    get valore() { if (corrente) iscritti.add(corrente); return valore },
    set valore(nuovo) { valore = nuovo; iscritti.forEach((funzione) => funzione()) },
  }
}
const effetto = (funzione) => { corrente = funzione; funzione(); corrente = null }
```

```js
const nome = segnale('Anna')
const titolo = document.querySelector('#titolo')
const campo = document.querySelector('#campo')

effetto(() => { titolo.textContent = `Scheda di ${nome.valore}` })
campo.addEventListener('input', () => { nome.valore = campo.value })

console.log(titolo.textContent)
campo.value = 'Marco'
campo.dispatchEvent(new Event('input'))
console.log(titolo.textContent)
```

```uscita
Scheda di Anna
Scheda di Marco
```

## Mostrare una parte della pagina solo se serve {#render-condizionale}
sintassi: elemento.hidden = !condizione
cosa: Con più sezioni alternative, una funzione imposta `hidden` su ognuna in base allo stato: resta tutto nel DOM, cambia solo ciò che si vede.
cerca: condizionale mostra nascondi hidden if sezioni login ospite utente alternare ternario
concetto: web.condizionale
livello: base
vedi: dom.attributo-hidden

Per parti pesanti o con effetti collaterali è meglio crearle e toglierle davvero dal DOM.

```html prepara
<p id="benvenuto" hidden>Bentornata</p>
<p id="accesso">Accedi</p>
```

```js
const sezioni = {
  utente: document.querySelector('#benvenuto'),
  ospite: document.querySelector('#accesso'),
}
const mostra = (chi) => {
  for (const [nome, elemento] of Object.entries(sezioni)) elemento.hidden = nome !== chi
}

mostra('utente')
console.log(sezioni.utente.hidden, sezioni.ospite.hidden)
mostra('ospite')
console.log(sezioni.utente.hidden, sezioni.ospite.hidden)
```

```uscita
false true
true false
```

## Mostrare «nessun risultato» a lista vuota {#render-stato-vuoto}
sintassi: righe.length ? righe : [messaggioVuoto]
cosa: Se i dati sono zero, al posto della lista metti un messaggio: l’utente capisce che la pagina non è rotta.
cerca: stato vuoto empty state nessun risultato lista vuota messaggio filtro ricerca
livello: base
vedi: dom.render-stato

Il messaggio va nella stessa lista o in un elemento a parte, ma sempre deciso dal `render`.

```html prepara
<ul id="rubrica"></ul>
```

```js
const lista = document.querySelector('#rubrica')
const disegna = (elenco) => {
  const righe = elenco.map((nome) => Object.assign(document.createElement('li'), { textContent: nome }))
  const vuota = Object.assign(document.createElement('li'), { className: 'vuoto', textContent: 'Nessun contatto' })
  lista.replaceChildren(...(righe.length ? righe : [vuota]))
}

disegna(['Anna', 'Marco'])
console.log(lista.textContent)
disegna([])
console.log(lista.textContent)
```

```uscita
AnnaMarco
Nessun contatto
```

## Disegnare una tabella dai dati {#render-tabella}
sintassi: corpo.replaceChildren(...dati.map(creaRiga))
cosa: Per ogni dato crei una `<tr>` con tante `<td>` quante sono le colonne; si ridisegna sempre il solo `<tbody>`, l’intestazione resta.
cerca: tabella dati table tbody tr td render righe colonne array oggetti griglia
livello: base
vedi: dom.tabella-insert-row, dom.render-tabella-ordina

```html prepara
<table id="tabella">
  <thead><tr><th>Nome</th><th>Città</th></tr></thead>
  <tbody></tbody>
</table>
```

```js prepara
const contatti = [
  { id: 1, nome: 'Anna Bianchi', citta: 'Roma', preferito: true },
  { id: 2, nome: 'Marco Conti', citta: 'Milano', preferito: false },
  { id: 3, nome: 'Giulia Amato', citta: 'Torino', preferito: true },
]
```

```js
const corpo = document.querySelector('#tabella tbody')
const creaRiga = (contatto) => {
  const riga = document.createElement('tr')
  for (const valore of [contatto.nome, contatto.citta]) {
    riga.insertCell().textContent = valore
  }
  return riga
}
corpo.replaceChildren(...contatti.map(creaRiga))
console.log(corpo.rows.length, corpo.rows[2].cells[1].textContent)
```

```uscita
3 Torino
```

## Ordinare i dati di una tabella {#render-tabella-ordina}
sintassi: [...dati].sort((a, b) => a[colonna].localeCompare(b[colonna], 'it') * verso)
cosa: L’ordine vive nello stato (colonna e verso): `render()` ordina una copia dei dati e ridisegna; l’intestazione cliccata cambia solo lo stato.
cerca: ordinare sort colonna tabella localeCompare verso crescente decrescente intestazione stato copia
livello: base
vedi: dom.ricetta-ordina-tabella, dom.render-tabella

`sort` modifica l’array: ordina una copia (`[...dati]`) per non toccare l’originale.

```js prepara
const contatti = [
  { id: 1, nome: 'Anna Bianchi', citta: 'Roma', preferito: true },
  { id: 2, nome: 'Marco Conti', citta: 'Milano', preferito: false },
  { id: 3, nome: 'Giulia Amato', citta: 'Torino', preferito: true },
]
```

```js
const stato = { colonna: 'nome', verso: 1 }
const ordinati = () => [...contatti]
  .sort((a, b) => a[stato.colonna].localeCompare(b[stato.colonna], 'it') * stato.verso)
  .map((contatto) => contatto.nome)

console.log(ordinati().join(', '))
stato.colonna = 'citta'
stato.verso = -1
console.log(ordinati().join(', '))
```

```uscita
Anna Bianchi, Giulia Amato, Marco Conti
Giulia Amato, Anna Bianchi, Marco Conti
```

## Filtrare i dati e contare i risultati {#render-tabella-filtro}
sintassi: dati.filter((d) => testo.includes(ricerca))
cosa: Il filtro è una funzione dallo stato (testo cercato) ai dati visibili; mostra anche «2 di 3» così l’utente sa cosa vede.
cerca: filtro ricerca filter includes tabella contatore risultati cerca live stato testo minuscolo
livello: base
vedi: dom.render-stato, dom.ricetta-filtro-lista

Confronta in minuscolo da entrambe le parti, altrimenti «anna» non trova «Anna».

```js prepara
const contatti = [
  { id: 1, nome: 'Anna Bianchi', citta: 'Roma', preferito: true },
  { id: 2, nome: 'Marco Conti', citta: 'Milano', preferito: false },
  { id: 3, nome: 'Giulia Amato', citta: 'Torino', preferito: true },
]
```

```js
const filtra = (ricerca) => {
  const testo = ricerca.toLowerCase()
  return contatti.filter((c) => `${c.nome} ${c.citta}`.toLowerCase().includes(testo))
}

const trovati = filtra('IA')
console.log(`${trovati.length} di ${contatti.length}`)
console.log(trovati.map((c) => c.nome).join(', '))
```

```uscita
2 di 3
Anna Bianchi, Giulia Amato
```

## Dividere un elenco in pagine {#render-paginazione}
sintassi: elenco.slice((pagina - 1) * perPagina, pagina * perPagina)
cosa: Una pagina è una fetta dell’array: `slice` con il calcolo dell’indice; il numero di pagine è `Math.ceil(totale / perPagina)`.
cerca: paginazione pagine slice pagina precedente successiva perPagina elenco lungo ceil totale pagine
livello: base
vedi: dom.render-lista-map

Quando cambia il filtro, ricorda di tornare alla pagina 1.

```js
const PER_PAGINA = 3
const pagina = (elenco, numero) => elenco.slice((numero - 1) * PER_PAGINA, numero * PER_PAGINA)

const elenco = Array.from({ length: 8 }, (_, i) => `Contatto ${i + 1}`)
const pagine = Math.ceil(elenco.length / PER_PAGINA)
console.log(pagine)
console.log(pagina(elenco, 1).join(', '))
console.log(pagina(elenco, pagine).join(', '))
```

```uscita
3
Contatto 1, Contatto 2, Contatto 3
Contatto 7, Contatto 8
```

## Mostrare caricamento ed errore dei dati {#render-caricamento-errore}
sintassi: try { disegna(await carica(url)) } catch { mostraErrore() }
cosa: Una richiesta ha tre stati da disegnare: in corso, riuscita, fallita. Scrivi prima «Carico…», poi sostituisci con i dati o con un messaggio.
cerca: loading error stato caricamento errore fetch try catch spinner messaggio richiesta
concetto: web.caricamento
livello: medio
vedi: dom.fetch-get-json, dom.render-stato

Fai sempre vedere l’errore: una pagina vuota senza spiegazione sembra rotta.

```html prepara
<div id="app"></div>
```

```json prepara
file: contatti.json
[{ "nome": "Anna Bianchi" }, { "nome": "Marco Conti" }]
```

```js prepara
const carica = async (url) => {
  const risposta = await fetch(url)
  if (!risposta.headers.get('content-type')?.includes('json')) throw new Error('la risposta non è JSON')
  return risposta.json()
}
```

```js
const app = document.querySelector('#app')
async function mostra(url) {
  app.textContent = 'Carico…'
  console.log(app.textContent)
  try {
    const dati = await carica(url)
    app.textContent = dati.map((c) => c.nome).join(', ')
  } catch (errore) {
    app.textContent = `Errore: ${errore.message}`
  }
  console.log(app.textContent)
}
await mostra('/contatti.json')
await mostra('/vuoto.txt')
```

```uscita
Carico…
Anna Bianchi, Marco Conti
Carico…
Errore: la risposta non è JSON
```

## Generare un form da uno schema {#render-form-schema}
sintassi: schema.map((campo) => h('label', {}, campo.etichetta, h('input', …)))
cosa: Un array di descrizioni dei campi (nome, etichetta, tipo) è sufficiente a costruire il form: aggiungere un campo significa aggiungere una riga allo schema.
cerca: form schema generare campi dinamico configurazione label input select required builder
livello: medio
vedi: dom.render-funzione-h, dom.form-elements

```html prepara
<form id="modulo"></form>
```

```js prepara
const h = (tag, proprieta = {}, ...figli) => {
  const el = document.createElement(tag)
  Object.assign(el, proprieta)
  el.append(...figli)
  return el
}
const schema = [
  { nome: 'nome', etichetta: 'Nome', tipo: 'text', obbligatorio: true },
  { nome: 'email', etichetta: 'Email', tipo: 'email' },
  { nome: 'citta', etichetta: 'Città', tipo: 'select', opzioni: ['Roma', 'Milano'] },
]
```

```js
const modulo = document.querySelector('#modulo')
for (const campo of schema) {
  const controllo = campo.tipo === 'select'
    ? h('select', { name: campo.nome }, ...campo.opzioni.map((voce) => new Option(voce)))
    : h('input', { name: campo.nome, type: campo.tipo, required: Boolean(campo.obbligatorio) })
  modulo.append(h('label', {}, campo.etichetta + ' ', controllo))
}
console.log(modulo.elements.length, modulo.elements.nome.required, modulo.elements.citta.options.length)
```

```uscita
3 true 2
```

## Disegnare un albero con la ricorsione {#render-albero}
sintassi: const disegna = (nodo) => h('li', {}, nodo.nome, h('ul', {}, ...nodo.figli.map(disegna)))
cosa: Per dati annidati (cartelle, menu, commenti) una funzione che richiama se stessa sui figli costruisce la lista dentro la lista.
cerca: albero ricorsione ricorsiva annidato cartelle menu sottomenu commenti nested ul li treeview
livello: medio
vedi: dom.visita-albero

```html prepara
<div id="albero"></div>
```

```js prepara
const h = (tag, proprieta = {}, ...figli) => {
  const el = document.createElement(tag)
  Object.assign(el, proprieta)
  el.append(...figli)
  return el
}
const rubrica = {
  nome: 'Rubrica',
  figli: [
    { nome: 'Famiglia', figli: [{ nome: 'Anna' }] },
    { nome: 'Lavoro', figli: [{ nome: 'Marco' }, { nome: 'Luca' }] },
  ],
}
```

```js
const disegna = (nodo) => h('li', {}, nodo.nome, ...(nodo.figli ? [h('ul', {}, ...nodo.figli.map(disegna))] : []))

const albero = document.querySelector('#albero')
albero.append(h('ul', {}, disegna(rubrica)))
console.log(albero.querySelectorAll('li').length)
console.log(albero.querySelectorAll('ul').length)
```

```uscita
6
4
```

## Cambiare le classi in base ai dati {#render-classi-condizionali}
sintassi: elemento.classList.toggle('preferito', dato.preferito)
cosa: Il secondo argomento di `toggle` lega la classe a una condizione: vera la aggiunge, falsa la toglie; l’aspetto resta in CSS.
cerca: classi condizionali toggle booleano preferito attivo stile dati classList condizione render
concetto: web.stile-condizionale
livello: base
vedi: dom.classlist-toggle

```html prepara
<ul id="rubrica"></ul>
```

```js prepara
const contatti = [
  { id: 1, nome: 'Anna Bianchi', citta: 'Roma', preferito: true },
  { id: 2, nome: 'Marco Conti', citta: 'Milano', preferito: false },
  { id: 3, nome: 'Giulia Amato', citta: 'Torino', preferito: true },
]
```

```js
const righe = contatti.map((contatto) => {
  const riga = document.createElement('li')
  riga.textContent = contatto.nome
  riga.classList.toggle('preferito', contatto.preferito)
  return riga
})
const lista = document.querySelector('#rubrica')
lista.replaceChildren(...righe)
console.log(lista.querySelectorAll('.preferito').length)
console.log(lista.children[1].className === '')
```

```uscita
2
true
```

## Montare e smontare una vista con la pulizia {#render-monta-smonta}
sintassi: const smonta = monta(contenitore, vista)
cosa: Una vista che usa timer o ascoltatori restituisce anche una funzione di pulizia: chi la smonta la chiama, così niente resta attivo dietro le quinte.
cerca: monta smonta cleanup pulizia unmount timer interval ascoltatori vista ciclo di vita
concetto: web.pulizia-effetto
livello: medio
vedi: dom.timeout-cancella, dom.signal-listener

È lo stesso schema del valore restituito da `useEffect` in React.

```html prepara
<div id="app"></div>
```

```js prepara
const app = document.querySelector('#app')
```

```js
function monta(contenitore, vista) {
  contenitore.replaceChildren(vista.elemento)
  return () => {
    vista.pulisci?.()
    contenitore.replaceChildren()
  }
}
function orologio() {
  const timer = setInterval(() => console.log('tic'), 1000)
  return { elemento: document.createElement('p'), pulisci: () => clearInterval(timer) }
}
const smonta = monta(app, orologio())
console.log(app.children.length)
smonta()
console.log(app.children.length)
```

```uscita
1
0
```

## Evitare di ridisegnare se i dati non cambiano {#render-confronta-prima}
sintassi: if (JSON.stringify(dati) === ultimo) return
cosa: Conserva una «firma» dei dati dell’ultimo disegno: se è uguale non c’è niente da fare, e il costo del confronto è minore di quello del rendering.
cerca: memo memoize evitare ridisegno confronto firma json stringify uguali cache ottimizzare
concetto: web.memorizza-componente
livello: medio
vedi: dom.render-scrivi-se-cambia

Con dati grandi conviene una chiave più leggera: un numero di versione o la data di modifica.

```js
let ultimo = ''
function render(dati) {
  const firma = JSON.stringify(dati)
  if (firma === ultimo) return false
  ultimo = firma
  // qui si ridisegna davvero la pagina
  return true
}

const nomi = ['Anna', 'Marco']
console.log(render(nomi))
console.log(render([...nomi]))
console.log(render([...nomi].reverse()))
```

```uscita
true
false
true
```
