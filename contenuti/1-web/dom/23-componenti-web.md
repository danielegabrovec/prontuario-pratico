---
argomento: componenti-web
titolo: Componenti web e shadow DOM
intro: Elementi personalizzati con customElements, shadow DOM, slot, parti, stili isolati e campi di form fatti in casa.
---

## Definire un elemento personalizzato {#componente-definisci}
sintassi: customElements.define('nome-elemento', classe)
cosa: Registra un nuovo tag HTML: la classe estende `HTMLElement` e il nome deve contenere un trattino; gli elementi già nella pagina diventano componenti.
cerca: customElements define web component custom element HTMLElement tag personalizzato connectedCallback
concetto: web.componente
livello: base
vedi: dom.componente-crea, dom.componente-connessione

Il nome senza trattino è riservato ai tag di HTML e `define` lancia un errore.

```html prepara
<scheda-contatto nome="Anna"></scheda-contatto>
```

```js
class SchedaContatto extends HTMLElement {
  connectedCallback() {
    this.textContent = `Contatto: ${this.getAttribute('nome')}`
  }
}
customElements.define('scheda-contatto', SchedaContatto)

console.log(document.querySelector('scheda-contatto').textContent)
```

```uscita
Contatto: Anna
```

## Creare un componente dal codice {#componente-crea}
sintassi: document.createElement('nome-elemento') / new Classe()
cosa: Un componente registrato si crea come ogni elemento, con `createElement` o con `new`; poi lo si inserisce nella pagina e parte `connectedCallback`.
cerca: createElement new customElements componente da codice instanceof istanza inserire dinamico
livello: base
vedi: dom.componente-definisci

Con `new` il costruttore non deve leggere attributi né figli: a quel punto non ci sono ancora.

```js
class SchedaContatto extends HTMLElement {
  connectedCallback() {
    this.textContent = `Contatto: ${this.getAttribute('nome')}`
  }
}
customElements.define('scheda-contatto', SchedaContatto)

const scheda = document.createElement('scheda-contatto')
scheda.setAttribute('nome', 'Marco')
document.body.append(scheda)
console.log(scheda.textContent, scheda instanceof SchedaContatto)
```

```uscita
Contatto: Marco true
```

## Reagire all’inserimento e alla rimozione {#componente-connessione}
sintassi: connectedCallback() / disconnectedCallback() / adoptedCallback()
cosa: `connectedCallback` parte ogni volta che il componente entra nella pagina, `disconnectedCallback` quando ne esce: qui si avviano e si fermano timer e ascoltatori.
cerca: connectedCallback disconnectedCallback adoptedCallback ciclo di vita lifecycle componente pulizia timer
livello: base
vedi: dom.render-monta-smonta

Spostare il componente li richiama entrambi: `connectedCallback` può partire più volte.

```js
class OrologioVivo extends HTMLElement {
  #timer
  connectedCallback() {
    this.#timer = setInterval(() => console.log('tic'), 1000)
    console.log('connesso')
  }
  disconnectedCallback() {
    clearInterval(this.#timer)
    console.log('scollegato')
  }
}
customElements.define('orologio-vivo', OrologioVivo)
const orologio = new OrologioVivo()
document.body.append(orologio)
orologio.remove()
```

```uscita
connesso
scollegato
```

## Osservare gli attributi {#componente-attributi-osservati}
sintassi: static observedAttributes = ['nome']; attributeChangedCallback(nome, vecchio, nuovo)
cosa: Elenca gli attributi da seguire in `observedAttributes`: a ogni cambiamento il browser chiama `attributeChangedCallback` con nome, valore vecchio e nuovo.
cerca: observedAttributes attributeChangedCallback attributi osservare cambiamento reattivo componente
livello: base
vedi: dom.componente-riflette

Gli attributi non elencati non fanno scattare la funzione; il valore arriva sempre come testo o `null`.

```js
class SalutoUtente extends HTMLElement {
  static observedAttributes = ['nome']
  attributeChangedCallback(nome, vecchio, nuovo) {
    console.log(`${nome}: ${vecchio} -> ${nuovo}`)
  }
}
customElements.define('saluto-utente', SalutoUtente)

const saluto = document.createElement('saluto-utente')
saluto.setAttribute('nome', 'Anna')
saluto.setAttribute('nome', 'Marco')
saluto.removeAttribute('nome')
```

```uscita
nome: null -> Anna
nome: Anna -> Marco
nome: Marco -> null
```

## Collegare proprietà e attributo {#componente-riflette}
sintassi: get valore() { … } set valore(v) { this.setAttribute('valore', v) }
cosa: Proprietà e attributo restano sincronizzati: il setter scrive l’attributo, `attributeChangedCallback` aggiorna ciò che si vede.
cerca: riflettere proprietà attributo getter setter reflect componente osservati sincronizzare
livello: base
vedi: dom.componente-attributi-osservati, dom.proprieta-riflesse

Così il componente si usa sia dall’HTML (`valore="5"`) sia da JavaScript (`el.valore = 5`).

```js
class ContaClick extends HTMLElement {
  static observedAttributes = ['valore']
  get valore() { return Number(this.getAttribute('valore') ?? 0) }
  set valore(numero) { this.setAttribute('valore', numero) }
  attributeChangedCallback() { this.textContent = this.valore }
}
customElements.define('conta-click', ContaClick)
const el = document.createElement('conta-click')
el.valore = 5
console.log(el.outerHTML)
el.setAttribute('valore', 7)
console.log(el.valore, el.textContent)
```

```uscita
<conta-click valore="5">5</conta-click>
7 7
```

## Avere una classe base con render() {#componente-classe-base}
sintassi: class Componente extends HTMLElement { attributeChangedCallback() { this.render() } }
cosa: Una piccola classe base richiama `render()` quando il componente entra nella pagina o cambia un attributo; i componenti veri la estendono e scrivono solo `render`.
cerca: classe base render componente riuso ereditarietà reattività attributi lit mini framework
livello: medio
vedi: dom.componente-riflette

È la forma minima di ciò che fanno Lit e le altre librerie per componenti web.

```js
class Componente extends HTMLElement {
  connectedCallback() { this.render() }
  attributeChangedCallback() { this.render() }
}
class SalutoUtente extends Componente {
  static observedAttributes = ['nome']
  render() { this.textContent = `Ciao ${this.getAttribute('nome') ?? 'ospite'}` }
}
customElements.define('saluto-utente', SalutoUtente)
const saluto = new SalutoUtente()
document.body.append(saluto)
console.log(saluto.textContent)
saluto.setAttribute('nome', 'Anna')
console.log(saluto.textContent)
```

```uscita
Ciao ospite
Ciao Anna
```

## Creare uno shadow DOM {#attacca-ombra}
sintassi: this.attachShadow({ mode: 'open' })
cosa: Dà all’elemento un albero interno separato: i suoi nodi non compaiono nei `querySelector` della pagina e i suoi stili non escono né entrano.
cerca: attachShadow shadow DOM ombra shadowRoot incapsulamento isolamento componente albero interno
livello: base
vedi: dom.ombra-modalita, dom.ombra-stili

Si può chiamare una sola volta per elemento: farlo in `connectedCallback` fallisce al secondo collegamento.

```js
class EtichettaOmbra extends HTMLElement {
  constructor() {
    super()
    this.attachShadow({ mode: 'open' }).innerHTML = '<p>Dentro</p>'
  }
}
customElements.define('etichetta-ombra', EtichettaOmbra)

const el = document.createElement('etichetta-ombra')
document.body.append(el)
console.log(document.querySelectorAll('p').length, el.shadowRoot.querySelectorAll('p').length)
```

```uscita
0 1
```

## Scegliere ombra aperta o chiusa {#ombra-modalita}
sintassi: attachShadow({ mode: 'open' | 'closed' })
cosa: Con `open` l’albero si raggiunge da `elemento.shadowRoot`; con `closed` la proprietà vale `null` e solo chi ha il riferimento lo può usare.
cerca: shadowRoot open closed modalità ombra privata accesso mode attachShadow
livello: medio
vedi: dom.attacca-ombra

La modalità chiusa non è una protezione di sicurezza: serve a segnalare cosa è interno.

```js
const aperto = document.createElement('div')
const chiuso = document.createElement('div')
aperto.attachShadow({ mode: 'open' })
chiuso.attachShadow({ mode: 'closed' })

console.log(aperto.shadowRoot !== null)
console.log(chiuso.shadowRoot)
```

```uscita
true
null
```

## Isolare gli stili con lo shadow DOM {#ombra-stili}
sintassi: ombra.innerHTML = '<style>…</style> …'
cosa: Gli stili scritti dentro l’ombra valgono solo lì; quelli della pagina non entrano: un `p` rosso fuori e un `p` blu dentro convivono.
cerca: stili isolati css incapsulato style shadow leak scope componente non si propagano
livello: base
vedi: dom.ombra-host, dom.ombra-variabili-css

Fanno eccezione le proprietà ereditate (colore, font) e le variabili CSS, che attraversano il confine.

```html prepara
<style>
  p { color: red; }
</style>
<p id="fuori">Fuori</p>
<div id="host"></div>
```

```js
const ombra = document.querySelector('#host').attachShadow({ mode: 'open' })
ombra.innerHTML = '<style>p { color: blue; }</style><p>Dentro</p>'

console.log(getComputedStyle(document.querySelector('#fuori')).color)
console.log(getComputedStyle(ombra.querySelector('p')).color)
```

```uscita
rgb(255, 0, 0)
rgb(0, 0, 255)
```

## Accettare contenuto con uno slot {#slot-predefinito}
sintassi: <slot></slot>
cosa: Lo `<slot>` è il punto dell’ombra dove compare ciò che l’utente ha scritto dentro il tag del componente (il «light DOM»).
cerca: slot contenuto figli light DOM assignedNodes assignedElements proiezione composizione
livello: base
concetto: web.contenuto-figli
vedi: dom.slot-con-nome, dom.slot-riserva

Il contenuto resta nel light DOM: `assignedNodes()` dice cosa ci sta finendo.

```html prepara
<riquadro-testo>Ciao <b>Anna</b></riquadro-testo>
```

```js
class RiquadroTesto extends HTMLElement {
  constructor() {
    super()
    this.attachShadow({ mode: 'open' }).innerHTML = '<div class="riquadro"><slot></slot></div>'
  }
}
customElements.define('riquadro-testo', RiquadroTesto)

const el = document.querySelector('riquadro-testo')
const slot = el.shadowRoot.querySelector('slot')
console.log(slot.assignedNodes().length, slot.assignedElements()[0].tagName)
console.log(el.textContent)
```

```uscita
2 B
Ciao Anna
```

## Usare più slot con nome {#slot-con-nome}
sintassi: <slot name="titolo"></slot> e <h2 slot="titolo">
cosa: Gli slot con `name` ricevono i figli che hanno l’attributo `slot` uguale; il resto va nello slot senza nome.
cerca: slot nome named slot attributo slot titolo contenuto assignedSlot struttura componente
livello: base
vedi: dom.slot-predefinito

L’elemento sa dove è finito: `elemento.assignedSlot`.

```html prepara
<scheda-slot>
  <h2 slot="titolo">Anna</h2>
  <p>Roma</p>
</scheda-slot>
```

```js
class SchedaSlot extends HTMLElement {
  constructor() {
    super()
    this.attachShadow({ mode: 'open' }).innerHTML = '<header><slot name="titolo"></slot></header><slot></slot>'
  }
}
customElements.define('scheda-slot', SchedaSlot)

const ombra = document.querySelector('scheda-slot').shadowRoot
console.log(ombra.querySelector('slot[name=titolo]').assignedElements()[0].textContent)
console.log(ombra.querySelector('slot:not([name])').assignedElements()[0].tagName)
console.log(document.querySelector('h2').assignedSlot.name)
```

```uscita
Anna
P
titolo
```

## Dare un contenuto di riserva a uno slot {#slot-riserva}
sintassi: <slot>testo di riserva</slot>
cosa: Il contenuto scritto dentro lo `<slot>` compare solo se nessun figlio vi viene assegnato; con `flatten: true` si legge comunque.
cerca: slot fallback riserva default contenuto predefinito vuoto assignedNodes flatten
livello: medio
vedi: dom.slot-predefinito

```js
class RiquadroVuoto extends HTMLElement {
  constructor() {
    super()
    this.attachShadow({ mode: 'open' }).innerHTML = '<slot>Nessun contenuto</slot>'
  }
}
customElements.define('riquadro-vuoto', RiquadroVuoto)

const slot = new RiquadroVuoto().shadowRoot.querySelector('slot')
console.log(slot.assignedNodes().length)
console.log(slot.assignedNodes({ flatten: true })[0].textContent)
```

```uscita
0
Nessun contenuto
```

## Accorgersi che cambia il contenuto di uno slot {#slot-slotchange}
sintassi: slot.addEventListener('slotchange', funzione)
cosa: L’evento `slotchange` scatta quando cambiano i nodi assegnati allo slot: il componente rilegge i figli e si aggiorna.
cerca: slotchange evento slot cambiamento figli assignedNodes osservare contenuto dinamico
livello: medio
vedi: dom.slot-predefinito

L’evento non scatta per le modifiche dentro i figli, solo per quelli aggiunti, tolti o spostati.

```js
class ElencoSlot extends HTMLElement {
  constructor() {
    super()
    this.attachShadow({ mode: 'open' }).innerHTML = '<slot></slot>'
  }
}
customElements.define('elenco-slot', ElencoSlot)
const el = new ElencoSlot()
document.body.append(el)
el.shadowRoot.querySelector('slot').addEventListener('slotchange', (evento) => {
  console.log('figli:', evento.target.assignedNodes().length)
})
el.append(document.createElement('p'), document.createElement('p'))
await new Promise((risolvi) => setTimeout(risolvi, 0))
```

```uscita
figli: 2
```

## Dare uno stile all’elemento con :host {#ombra-host}
sintassi: :host { … } / :host([attributo]) { … }
cosa: Nell’ombra, `:host` indica l’elemento stesso: ci metti display, bordo e le varianti scelte da un attributo con `:host([evidenzia])`.
cerca: host css :host selettore elemento stesso display block variante attributo componente stile
livello: base
vedi: dom.ombra-stili

Un elemento personalizzato è `display: inline` per predefinizione: scrivi `:host { display: block }` se serve.

```js
class EtichettaHost extends HTMLElement {
  constructor() {
    super()
    this.attachShadow({ mode: 'open' }).innerHTML = `
      <style>:host { display: block } :host([evidenzia]) { background: yellow }</style>
      <slot></slot>`
  }
}
customElements.define('etichetta-host', EtichettaHost)
const el = new EtichettaHost()
document.body.append(el)
el.setAttribute('evidenzia', '')
console.log(getComputedStyle(el).display, getComputedStyle(el).backgroundColor)
```

```uscita
block rgb(255, 255, 0)
```

## Permettere stili dall’esterno con ::part {#ombra-part}
sintassi: <button part="pulsante"> e componente::part(pulsante) { … }
cosa: Un elemento dell’ombra con l’attributo `part` si può stilare dalla pagina con `::part(nome)`: il componente decide cosa mostrare.
cerca: part ::part css esporre stile esterno personalizzare shadow tema componente parti
livello: medio
vedi: dom.ombra-variabili-css

Le parti sono l’API di stile pubblica del componente: tutto il resto resta isolato.

```html prepara
<style>
  scheda-bottone::part(pulsante) { color: red; }
</style>
<scheda-bottone></scheda-bottone>
```

```js
class SchedaBottone extends HTMLElement {
  constructor() {
    super()
    this.attachShadow({ mode: 'open' }).innerHTML = '<button part="pulsante">Ok</button>'
  }
}
customElements.define('scheda-bottone', SchedaBottone)

const pulsante = document.querySelector('scheda-bottone').shadowRoot.querySelector('button')
console.log(getComputedStyle(pulsante).color)
```

```uscita
rgb(255, 0, 0)
```

## Personalizzare con le variabili CSS {#ombra-variabili-css}
sintassi: color: var(--colore-testo, black)
cosa: Le variabili CSS attraversano il confine dell’ombra: il componente le usa con un valore di riserva e la pagina le imposta sull’elemento o sui suoi antenati.
cerca: variabili css custom properties tema shadow dom attraversano var fallback componente
livello: medio
vedi: dom.ombra-part

È il modo più semplice per offrire una «tinta» o una dimensione configurabile.

```html prepara
<style>
  .verde { --colore-testo: green; }
</style>
<etichetta-tema class="verde"></etichetta-tema>
<etichetta-tema></etichetta-tema>
```

```js
class EtichettaTema extends HTMLElement {
  constructor() {
    super()
    this.attachShadow({ mode: 'open' }).innerHTML = `
      <style>p { color: var(--colore-testo, black); }</style>
      <p>Testo</p>`
  }
}
customElements.define('etichetta-tema', EtichettaTema)

for (const el of document.querySelectorAll('etichetta-tema')) {
  console.log(getComputedStyle(el.shadowRoot.querySelector('p')).color)
}
```

```uscita
rgb(0, 128, 0)
rgb(0, 0, 0)
```

## Dare uno stile ai figli con ::slotted {#ombra-slotted}
sintassi: ::slotted(selettore) { … }
cosa: Nell’ombra, `::slotted()` stila i figli del light DOM finiti in uno slot; vale solo per i figli diretti, non per i loro discendenti.
cerca: slotted css figli slot light dom stile contenuto componente selettore proiettato
livello: medio
vedi: dom.slot-predefinito

Gli stili della pagina hanno comunque la precedenza su quelli di `::slotted`.

```html prepara
<riquadro-rosso><p>Ciao</p></riquadro-rosso>
```

```js
class RiquadroRosso extends HTMLElement {
  constructor() {
    super()
    this.attachShadow({ mode: 'open' }).innerHTML = '<style>::slotted(p) { color: red; }</style><slot></slot>'
  }
}
customElements.define('riquadro-rosso', RiquadroRosso)

console.log(getComputedStyle(document.querySelector('riquadro-rosso p')).color)
```

```uscita
rgb(255, 0, 0)
```

## Scrivere lo shadow DOM direttamente nell’HTML {#ombra-dichiarativa}
sintassi: <template shadowrootmode="open">…</template>
cosa: Un `<template>` con `shadowrootmode` dentro un elemento diventa subito il suo shadow DOM, senza JavaScript: il contenuto è visibile anche prima che lo script parta.
cerca: declarative shadow dom shadowrootmode template ssr ombra dichiarativa html senza js
livello: medio
vedi: dom.ombra-set-html-unsafe

È la base per disegnare i componenti sul server.

```html prepara
<div id="host">
  <template shadowrootmode="open">
    <style>p { color: blue; }</style>
    <p>Dentro</p>
  </template>
</div>
```

```js
const host = document.querySelector('#host')
console.log(host.shadowRoot !== null)
console.log(host.shadowRoot.querySelector('p').textContent)
console.log(host.querySelector('template'))
```

```uscita
true
Dentro
null
```

## Inserire HTML con ombre dichiarative da codice {#ombra-set-html-unsafe}
sintassi: elemento.setHTMLUnsafe(html)
cosa: Come `innerHTML`, ma interpreta anche i `<template shadowrootmode>`: l’ombra si attacca all’elemento che contiene il template, che deve stare dentro l’HTML passato.
cerca: setHTMLUnsafe parseHTMLUnsafe declarative shadow dom html stringa innerHTML ombra
livello: avanzato
vedi: dom.ombra-dichiarativa

Con `innerHTML` il `<template shadowrootmode>` resterebbe un semplice template. Il nome dice la verità: non sanifica niente.

```html prepara
<div id="contenitore"></div>
```

```js
const contenitore = document.querySelector('#contenitore')
const html = '<div id="host"><template shadowrootmode="open"><b>Dentro</b></template></div>'
contenitore.setHTMLUnsafe(html)

const host = contenitore.firstElementChild
console.log(host.children.length)
console.log(host.shadowRoot.innerHTML)
```

```uscita
0
<b>Dentro</b>
```

## Condividere un foglio di stile fra più ombre {#ombra-fogli-adottati}
sintassi: ombra.adoptedStyleSheets = [foglio]
cosa: Un `CSSStyleSheet` costruito una volta si assegna a molte ombre senza copiarlo: il browser lo tiene in memoria una sola volta.
cerca: adoptedStyleSheets CSSStyleSheet replaceSync shadow foglio condiviso componenti stile prestazioni
livello: medio
vedi: dom.adopted-style-sheets

Modificare il foglio con `insertRule` aggiorna tutti i componenti che lo adottano.

```html prepara
<div id="a"></div>
<div id="b"></div>
```

```js
const foglio = new CSSStyleSheet()
foglio.replaceSync('p { color: green; }')

for (const id of ['a', 'b']) {
  const ombra = document.getElementById(id).attachShadow({ mode: 'open' })
  ombra.adoptedStyleSheets = [foglio]
  ombra.innerHTML = '<p>Ciao</p>'
  console.log(getComputedStyle(ombra.querySelector('p')).color)
}
```

```uscita
rgb(0, 128, 0)
rgb(0, 128, 0)
```

## Leggere l’host dall’ombra {#ombra-host-da-dentro}
sintassi: ombra.host / nodo.getRootNode().host
cosa: Dalla radice d’ombra si risale al suo elemento con `host`; `getRootNode()` su un nodo interno restituisce la radice stessa.
cerca: host shadowRoot getRootNode risalire componente elemento esterno da dentro ombra genitore
livello: medio
vedi: dom.get-root-node

Dentro il componente `this` è già l’host: `host` serve a chi ha in mano un nodo interno.

```html prepara
<div id="host"></div>
```

```js
const host = document.querySelector('#host')
const ombra = host.attachShadow({ mode: 'open' })
ombra.innerHTML = '<b id="x">x</b>'
const x = ombra.querySelector('#x')

console.log(ombra.host === host)
console.log(x.getRootNode() === ombra, x.getRootNode().host.id)
```

```uscita
true
true host
```

## Spostare il focus dentro il componente {#ombra-delega-focus}
sintassi: attachShadow({ mode: 'open', delegatesFocus: true })
cosa: Con `delegatesFocus` un `focus()` sull’host o un clic su di lui passa al primo elemento focalizzabile dell’ombra.
cerca: delegatesFocus focus shadow dom componente campo input tastiera activeElement focalizzare
livello: medio
vedi: dom.active-element

Fuori dall’ombra `document.activeElement` indica l’host; il vero elemento attivo è `ombra.activeElement`.

```html prepara
<div id="host"></div>
```

```js
const host = document.querySelector('#host')
const ombra = host.attachShadow({ mode: 'open', delegatesFocus: true })
ombra.innerHTML = '<input>'

host.focus()
console.log(document.activeElement === host)
console.log(ombra.activeElement.localName)
```

```uscita
true
input
```

## Far uscire un evento dall’ombra con composed {#componente-evento-composed}
sintassi: new CustomEvent('nome', { bubbles: true, composed: true })
cosa: Un evento creato dentro l’ombra risale fino al documento solo con `composed: true`; senza, si ferma alla radice dell’ombra.
cerca: composed evento shadow dom bubbles CustomEvent uscire componente attraversare confine ascoltare fuori
livello: medio
vedi: dom.custom-event, dom.ombra-ritargeting

Gli eventi nativi come `click` sono già `composed`.

```html prepara
<div id="host"></div>
```

```js
const host = document.querySelector('#host')
const ombra = host.attachShadow({ mode: 'open' })
ombra.innerHTML = '<button>Ok</button>'
const pulsante = ombra.querySelector('button')

document.addEventListener('uno', () => console.log('uno arrivato'))
document.addEventListener('due', () => console.log('due arrivato'))
pulsante.dispatchEvent(new CustomEvent('uno', { bubbles: true, composed: true }))
pulsante.dispatchEvent(new CustomEvent('due', { bubbles: true }))
```

```uscita
uno arrivato
```

## Capire il target di un evento fuori dall’ombra {#ombra-ritargeting}
sintassi: evento.target / evento.composedPath()
cosa: Fuori dall’ombra `evento.target` è l’elemento host (il vero bersaglio resta nascosto); `composedPath()[0]` rivela l’elemento interno se l’ombra è aperta.
cerca: retargeting target composedPath shadow dom evento click host elemento interno delegazione
livello: avanzato
vedi: dom.target-current-target, dom.componente-evento-composed

La delegazione degli eventi con `closest` non vede dentro l’ombra: il bersaglio è già l’host.

```html prepara
<div id="host"></div>
```

```js
const host = document.querySelector('#host')
host.attachShadow({ mode: 'open' }).innerHTML = '<button>Ok</button>'

document.addEventListener('click', (evento) => {
  console.log(evento.target.localName, evento.composedPath()[0].localName)
})
host.shadowRoot.querySelector('button').click()
```

```uscita
div button
```

## Aspettare che un componente sia definito {#componente-when-defined}
sintassi: await customElements.whenDefined('nome-elemento')
cosa: Restituisce una promessa che si risolve quando l’elemento viene registrato; `customElements.get` dà la classe, o `undefined` se manca.
cerca: whenDefined customElements get definito attendere registrato lazy componente caricamento promessa
livello: medio
vedi: dom.componente-upgrade

Utile quando il file del componente è caricato in modo asincrono.

```js
console.log(customElements.get('scheda-lenta'))
setTimeout(() => {
  customElements.define('scheda-lenta', class extends HTMLElement {})
}, 10)

await customElements.whenDefined('scheda-lenta')
console.log(customElements.get('scheda-lenta') !== undefined)
```

```uscita
undefined
true
```

## Gestire elementi non ancora definiti (upgrade) {#componente-upgrade}
sintassi: elemento.matches(':defined')
cosa: Un tag con trattino già nella pagina è un elemento anonimo finché non fai `define`: allora viene «promosso» e riceve metodi e comportamento.
cerca: upgrade defined pseudo-classe elemento non definito fouc componente caricamento tardivo unknown element
livello: medio
vedi: dom.componente-when-defined

In CSS `nome-elemento:not(:defined) { visibility: hidden }` evita il lampo di contenuto non ancora stilato.

```html prepara
<nota-lenta>Testo</nota-lenta>
```

```js
const nota = document.querySelector('nota-lenta')
console.log(nota.matches(':defined'), typeof nota.pulisci)

customElements.define('nota-lenta', class extends HTMLElement {
  pulisci() { this.textContent = '' }
})
console.log(nota.matches(':defined'), typeof nota.pulisci)
```

```uscita
false undefined
true function
```

## Evitare di definire due volte lo stesso nome {#componente-gia-definito}
sintassi: customElements.define(nome, classe)
cosa: Registrare un nome già usato lancia `NotSupportedError`, un nome senza trattino `SyntaxError`; controlla prima con `customElements.get`.
cerca: define errore NotSupportedError SyntaxError nome già definito trattino duplicato custom element
livello: base
vedi: dom.componente-definisci

Se il file viene caricato due volte, proteggi la registrazione con `if (!customElements.get(nome))`.

```js
customElements.define('x-uno', class extends HTMLElement {})
try {
  customElements.define('x-uno', class extends HTMLElement {})
} catch (errore) {
  console.log(errore.name)
}
try {
  customElements.define('uno', class extends HTMLElement {})
} catch (errore) {
  console.log(errore.name)
}
console.log(customElements.get('x-uno') !== undefined)
```

```uscita
NotSupportedError
SyntaxError
true
```

## Estendere un elemento nativo {#componente-built-in}
sintassi: customElements.define(nome, Classe, { extends: 'button' })
cosa: Una classe che estende `HTMLButtonElement` può migliorare un `<button>` vero, con `is="nome"` nel markup o `createElement('button', { is })`.
cerca: extends is built-in customized built-in HTMLButtonElement elemento nativo estendere safari no supporto
livello: avanzato
vedi: dom.componente-definisci

Safari non supporta questa forma: per la compatibilità usa un elemento autonomo con un `<button>` dentro.

```js
class PulsanteExtra extends HTMLButtonElement {
  connectedCallback() {
    this.textContent = 'Extra'
  }
}
customElements.define('pulsante-extra', PulsanteExtra, { extends: 'button' })

const pulsante = document.createElement('button', { is: 'pulsante-extra' })
document.body.append(pulsante)
console.log(pulsante instanceof PulsanteExtra, pulsante.localName, pulsante.textContent)
```

```uscita
true button Extra
```

## Usare un template come modello dell’ombra {#componente-template}
sintassi: this.attachShadow({ mode: 'open' }).append(template.content.cloneNode(true))
cosa: Il markup e lo stile del componente stanno in un `<template>` nella pagina; ogni istanza ne clona il contenuto dentro la propria ombra.
cerca: template clone shadow modello componente cloneNode content html markup stile riuso
livello: medio
vedi: dom.template, dom.slot-con-nome

Il markup resta in HTML, dove si legge e si modifica meglio che dentro una stringa.

```html prepara
<template id="modello-scheda">
  <style>strong { color: purple; }</style>
  <strong><slot name="nome"></slot></strong>
</template>
<scheda-modello><span slot="nome">Anna</span></scheda-modello>
```

```js
class SchedaModello extends HTMLElement {
  constructor() {
    super()
    const modello = document.querySelector('#modello-scheda')
    this.attachShadow({ mode: 'open' }).append(modello.content.cloneNode(true))
  }
}
customElements.define('scheda-modello', SchedaModello)

const el = document.querySelector('scheda-modello')
console.log(el.shadowRoot.querySelector('slot').assignedElements()[0].textContent)
console.log(getComputedStyle(el.shadowRoot.querySelector('strong')).color)
```

```uscita
Anna
rgb(128, 0, 128)
```

## Scrivere un componente completo: il contatore {#componente-contatore}
sintassi: this.dispatchEvent(new CustomEvent('cambio', { detail }))
cosa: Ombra, pulsante interno ed evento personalizzato verso l’esterno: la forma tipica di un componente riusabile.
cerca: contatore componente completo esempio shadow evento custom pulsante click web component riusabile
livello: base
vedi: dom.componente-evento-composed, dom.attacca-ombra

L’evento `cambio` non ha `bubbles`: lo si ascolta direttamente sul componente.

```js
class ContatoreClick extends HTMLElement {
  constructor() {
    super()
    const ombra = this.attachShadow({ mode: 'open' })
    ombra.innerHTML = '<button>0</button>'
    ombra.firstElementChild.addEventListener('click', (evento) => {
      evento.target.textContent = Number(evento.target.textContent) + 1
      this.dispatchEvent(new CustomEvent('cambio', { detail: Number(evento.target.textContent) }))
    })
  }
}
customElements.define('contatore-click', ContatoreClick)
const el = new ContatoreClick()
el.addEventListener('cambio', (evento) => console.log('valore', evento.detail))
el.shadowRoot.firstElementChild.click()
```

```uscita
valore 1
```

## Passare un oggetto o un array a un componente {#componente-proprieta-oggetto}
sintassi: elemento.contatti = [...] (setter)
cosa: Gli attributi portano solo testo: i dati strutturati si passano come proprietà JavaScript, e il setter ridisegna il componente.
cerca: proprietà oggetto array dati complessi setter componente attributi solo stringhe props json
concetto: web.proprieta
livello: medio
vedi: dom.componente-riflette

Per dati semplici l’attributo resta comodo, perché si scrive anche nell’HTML.

```js
class ElencoContatti extends HTMLElement {
  #dati = []
  get contatti() {
    return this.#dati
  }
  set contatti(valore) {
    this.#dati = valore
    this.textContent = valore.join(', ')
  }
}
customElements.define('elenco-contatti', ElencoContatti)

const elenco = document.createElement('elenco-contatti')
elenco.contatti = ['Anna', 'Marco']
console.log(elenco.textContent, elenco.contatti.length)
```

```uscita
Anna, Marco 2
```

## Creare un campo di form con un componente {#componente-form}
sintassi: static formAssociated = true; this.attachInternals().setFormValue(valore)
cosa: Con `formAssociated` e `ElementInternals` il componente partecipa al form: il suo valore finisce in `FormData` e viene inviato come un `<input>`.
cerca: formAssociated ElementInternals attachInternals setFormValue FormData campo personalizzato form componente
livello: avanzato
vedi: dom.componente-validita, dom.form-form-data

L’elemento deve avere l’attributo `name`, altrimenti il valore non viene incluso.

```html prepara
<form id="modulo"><campo-nome name="nome"></campo-nome></form>
```

```js
class CampoNome extends HTMLElement {
  static formAssociated = true
  #interni = this.attachInternals()
  set valore(testo) {
    this.#interni.setFormValue(testo)
  }
}
customElements.define('campo-nome', CampoNome)

document.querySelector('campo-nome').valore = 'Anna'
console.log(new FormData(document.querySelector('#modulo')).get('nome'))
```

```uscita
Anna
```

## Segnalare la validità di un campo personalizzato {#componente-validita}
sintassi: this.#interni.setValidity({ valueMissing: true }, 'messaggio')
cosa: `setValidity` dichiara il campo non valido con un messaggio: `form.checkValidity()` lo conta come un campo nativo e il form non si invia.
cerca: setValidity validity valueMissing checkValidity ElementInternals validazione campo personalizzato messaggio
livello: avanzato
vedi: dom.componente-form, dom.form-check-validity

Con `setValidity({})` il campo torna valido.

```html prepara
<form id="modulo"><campo-obbligatorio name="nome"></campo-obbligatorio></form>
```

```js
class CampoObbligatorio extends HTMLElement {
  static formAssociated = true
  #interni = this.attachInternals()
  set valore(testo) {
    this.#interni.setValidity(testo ? {} : { valueMissing: true }, 'Campo obbligatorio')
  }
  get messaggio() { return this.#interni.validationMessage }
}
customElements.define('campo-obbligatorio', CampoObbligatorio)
const campo = document.querySelector('campo-obbligatorio')
const modulo = document.querySelector('#modulo')
campo.valore = ''
console.log(modulo.checkValidity(), campo.messaggio)
campo.valore = 'Anna'
console.log(modulo.checkValidity())
```

```uscita
false Campo obbligatorio
true
```

## Reagire al reset del form {#componente-callback-form}
sintassi: formResetCallback() / formDisabledCallback(disabilitato)
cosa: Un componente associato al form riceve `formResetCallback` quando il form viene azzerato e `formDisabledCallback` quando un `fieldset` lo disabilita.
cerca: formResetCallback formDisabledCallback formStateRestoreCallback reset form componente callback ElementInternals
livello: avanzato
vedi: dom.componente-form, dom.form-reset

Dentro `formResetCallback` riporta il componente al valore iniziale e aggiorna il valore del form.

```html prepara
<form id="modulo"><campo-reset name="nome"></campo-reset></form>
```

```js
class CampoReset extends HTMLElement {
  static formAssociated = true
  formResetCallback() {
    console.log('azzerato')
  }
  formDisabledCallback(disabilitato) {
    console.log('disabilitato:', disabilitato)
  }
}
customElements.define('campo-reset', CampoReset)

document.querySelector('#modulo').reset()
document.querySelector('campo-reset').toggleAttribute('disabled', true)
```

```uscita
azzerato
disabilitato: true
```

## Dare ruolo e stati ARIA con ElementInternals {#componente-aria-interni}
sintassi: this.attachInternals().role = 'switch'
cosa: `ElementInternals` dà ruolo e stati ARIA di default al componente senza scrivere attributi sul tag: l’utente della pagina può comunque sovrascriverli.
cerca: ElementInternals role aria ariaChecked accessibilità switch componente attributi interni a11y
livello: avanzato
vedi: dom.aria-proprieta

Gli attributi ARIA scritti sull’elemento hanno la precedenza su quelli interni.

```js
class Interruttore extends HTMLElement {
  #interni = this.attachInternals()
  constructor() {
    super()
    this.#interni.role = 'switch'
    this.#interni.ariaChecked = 'false'
  }
  cambia() {
    this.#interni.ariaChecked = this.#interni.ariaChecked === 'true' ? 'false' : 'true'
    return this.#interni.ariaChecked
  }
}
customElements.define('interruttore-luce', Interruttore)
const interruttore = new Interruttore()
console.log(interruttore.cambia(), interruttore.cambia())
```

```uscita
true false
```

## Esporre uno stato personalizzato a CSS {#componente-stato-css}
sintassi: this.attachInternals().states.add('aperto')
cosa: `states` aggiunge stati propri al componente, che CSS legge con `:state(aperto)`: come `:checked`, ma deciso da te e senza classi sul tag.
cerca: states CustomStateSet :state pseudo-classe stato personalizzato css componente ElementInternals aperto
livello: avanzato
vedi: dom.componente-aria-interni

Prima di `:state()` si usavano classi o attributi sull’elemento, visibili e modificabili da fuori.

```js
class PannelloStato extends HTMLElement {
  #interni = this.attachInternals()
  apri() {
    this.#interni.states.add('aperto')
  }
}
customElements.define('pannello-stato', PannelloStato)

const pannello = new PannelloStato()
console.log(pannello.matches(':state(aperto)'))
pannello.apri()
console.log(pannello.matches(':state(aperto)'))
```

```uscita
false
true
```

## Cercare un elemento dentro uno shadow DOM {#ombra-cerca-dentro}
sintassi: componente.shadowRoot.querySelector(selettore)
cosa: `document.querySelector` non entra negli shadow DOM: si parte dalla radice d’ombra del componente, che è raggiungibile solo se l’ombra è aperta.
cerca: shadowRoot querySelector dentro componente shadow dom cercare interno non trova null
livello: medio
vedi: dom.attacca-ombra, dom.ombra-modalita, dom.query-in-elemento

Per cercare in tutta la pagina, ombre comprese, serve una funzione che entri in ogni `shadowRoot` che incontra.

```js
class SchedaContatto extends HTMLElement {
  constructor() {
    super()
    this.attachShadow({ mode: 'open' }).innerHTML = '<p class="nome">Anna Bianchi</p>'
  }
}
customElements.define('scheda-contatto', SchedaContatto)
document.body.append(document.createElement('scheda-contatto'))
const scheda = document.querySelector('scheda-contatto')
console.log(document.querySelector('.nome'))
console.log(scheda.shadowRoot.querySelector('.nome').textContent)
```

```uscita
null
Anna Bianchi
```
