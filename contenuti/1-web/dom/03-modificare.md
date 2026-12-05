---
argomento: modificare
titolo: Modificare gli elementi
intro: Cambiare testo, HTML, attributi, classi e stili degli elementi già nella pagina.
---

## Cambiare il testo di un elemento {#text-content}
sintassi: elemento.textContent = testo
cosa: Legge o sostituisce il testo di un elemento; i tag scritti nel testo non vengono interpretati.
cerca: testo contenuto scrivere sostituire innerText sicuro tag
concetto: web.cambia-testo
livello: base
vedi: dom.inner-html, dom.inner-text
ex: pl:javascript/js-cap9-10-bom-dom#8

È la scelta sicura per mostrare testo scritto da un utente.

```html prepara
<p id="saluto">Ciao</p>
```

```js
const saluto = document.querySelector('#saluto')
saluto.textContent = 'Ciao <b>Anna</b>'
console.log(saluto.textContent)
console.log(saluto.children.length)
```

```uscita
Ciao <b>Anna</b>
0
```

## Leggere il testo visibile {#inner-text}
sintassi: elemento.innerText
cosa: Come `textContent`, ma segue gli stili: salta il testo nascosto e rispetta gli a capo del layout.
cerca: innerText visibile nascosto display none layout testo renderizzato
livello: medio
vedi: dom.text-content

`innerText` costringe il browser a calcolare il layout: è più lento di `textContent`.

```html prepara
<p id="riga">Uno <span style="display: none">nascosto</span>due</p>
```

```js
const riga = document.querySelector('#riga')
console.log(riga.textContent)
console.log(riga.innerText)
```

```uscita
Uno nascostodue
Uno due
```

## Sostituire l’HTML interno {#inner-html}
sintassi: elemento.innerHTML = codiceHtml
cosa: Legge o sostituisce il contenuto di un elemento come codice HTML, creando i nodi corrispondenti.
cerca: innerHTML html stringa markup template inserire contenuto
livello: base
vedi: dom.inner-html-sicuro, dom.crea-elemento
ex: pl:javascript/js-cap9-10-bom-dom#9

Riscrivere `innerHTML` distrugge i nodi che c’erano prima, con i loro ascoltatori di eventi.

```html prepara
<ul id="lista"></ul>
```

```js
const lista = document.querySelector('#lista')
lista.innerHTML = '<li>Anna</li><li>Marco</li>'
console.log(lista.children.length)
console.log(lista.innerHTML)
```

```uscita
2
<li>Anna</li><li>Marco</li>
```

## Inserire testo dell’utente senza rischi {#inner-html-sicuro}
sintassi: elemento.textContent = valore
cosa: Con `innerHTML` il testo scritto da un utente può contenere tag e script (attacco XSS): per i testi usa `textContent`.
cerca: xss iniezione sicurezza sanitize escape innerHTML utente script
livello: base
vedi: dom.text-content, dom.inner-html

Quando devi per forza inserire HTML, costruiscilo con `createElement` o passa da un sanificatore.

```html prepara
<div id="scheda"></div>
```

```js
const nome = '<b>Anna</b>'
const scheda = document.querySelector('#scheda')

scheda.innerHTML = nome
console.log(scheda.children.length)

scheda.textContent = nome
console.log(scheda.children.length, scheda.textContent)
```

```uscita
1
0 <b>Anna</b>
```

## Leggere un attributo {#attributo-leggi}
sintassi: elemento.getAttribute(nome)
cosa: Restituisce il valore scritto nel markup, oppure `null` se l’attributo manca.
cerca: getAttribute hasAttribute attributo href src proprietà valore markup
livello: base
vedi: dom.attributo-imposta

La proprietà può differire dall’attributo: `link.href` è un indirizzo completo, `getAttribute('href')` è il testo scritto.

```html prepara
<a id="link" href="/contatti">Contatti</a>
```

```js
const link = document.querySelector('#link')
console.log(link.getAttribute('href'))
console.log(link.href.startsWith('http'), link.href.endsWith('/contatti'))
console.log(link.hasAttribute('rel'), link.getAttribute('rel'))
```

```uscita
/contatti
true true
false null
```

## Impostare un attributo {#attributo-imposta}
sintassi: elemento.setAttribute(nome, valore)
cosa: Crea o cambia un attributo; il valore viene convertito in testo.
cerca: setAttribute attributo scrivere placeholder maxlength title aria
livello: base
vedi: dom.attributo-leggi, dom.attributo-rimuovi
ex: pl:javascript/js-cap9-10-bom-dom#12

```html prepara
<input id="nome">
```

```js
const campo = document.querySelector('#nome')
campo.setAttribute('placeholder', 'Nome e cognome')
campo.setAttribute('maxlength', 30)
console.log(campo.getAttribute('placeholder'), campo.maxLength)
```

```uscita
Nome e cognome 30
```

## Togliere o alternare un attributo {#attributo-rimuovi}
sintassi: elemento.removeAttribute(nome)
cosa: `removeAttribute` cancella un attributo; `toggleAttribute` lo aggiunge o lo toglie e dice com’è finito.
cerca: removeAttribute toggleAttribute disabled booleano attributo togliere
livello: medio
vedi: dom.attributo-imposta

Per gli attributi booleani conta la presenza, non il valore: `disabled="false"` disabilita comunque.

```html prepara
<button disabled>Invia</button>
```

```js
const pulsante = document.querySelector('button')
pulsante.removeAttribute('disabled')
console.log(pulsante.disabled)
console.log(pulsante.toggleAttribute('disabled'))
console.log(pulsante.disabled)
```

```uscita
false
true
true
```

## Nascondere un elemento con hidden {#attributo-hidden}
sintassi: elemento.hidden = true
cosa: Nasconde l’elemento togliendolo dal layout, come `display: none`; con `false` lo rimostra.
cerca: nascondere mostrare hidden visibile display none toggle visibilità
concetto: web.nascondi
livello: base
vedi: dom.style-imposta, dom.classlist-toggle, html.hidden

Un foglio di stile con `display: flex` sullo stesso elemento prevale su `hidden`.

```html prepara
<p id="nota">Salvato</p>
```

```js
const nota = document.querySelector('#nota')
nota.hidden = true
console.log(nota.hidden, getComputedStyle(nota).display)
nota.hidden = false
console.log(getComputedStyle(nota).display)
```

```uscita
true none
block
```

## Aggiungere e togliere classi {#classlist-aggiungi}
sintassi: elemento.classList.add(classe) / remove(classe)
cosa: Aggiunge o toglie una o più classi CSS senza toccare le altre.
cerca: classList add remove classe css className aggiungere togliere
concetto: web.classe-css
livello: base
vedi: dom.classlist-toggle, dom.classlist-contiene
ex: pl:javascript/js-cap9-10-bom-dom#11

```html prepara
<div id="scheda" class="scheda"></div>
```

```js
const scheda = document.querySelector('#scheda')
scheda.classList.add('attiva', 'evidenziata')
scheda.classList.remove('evidenziata')
console.log(scheda.className)
```

```uscita
scheda attiva
```

## Alternare una classe {#classlist-toggle}
sintassi: elemento.classList.toggle(classe, forza)
cosa: Aggiunge la classe se manca, la toglie se c’è, e restituisce `true` se ora è presente.
cerca: toggle alternare commutare classe menu aperto chiuso forza
concetto: web.classe-css
livello: base
vedi: dom.classlist-aggiungi

Con il secondo argomento `true` o `false` la classe è forzata: utile per legare la classe a una condizione.

```html prepara
<nav id="menu"></nav>
```

```js
const menu = document.querySelector('#menu')
console.log(menu.classList.toggle('aperto'))
console.log(menu.classList.toggle('aperto'))
console.log(menu.classList.toggle('aperto', true))
```

```uscita
true
false
true
```

## Controllare e sostituire una classe {#classlist-contiene}
sintassi: elemento.classList.contains(classe) / replace(vecchia, nuova)
cosa: `contains` dice se la classe c’è; `replace` ne cambia una con un’altra; `classList` si può scorrere come un array.
cerca: contains replace classList controllo classe presente cambiare iterare
livello: base
vedi: dom.classlist-aggiungi

```html prepara
<div id="scheda" class="scheda vecchia"></div>
```

```js
const scheda = document.querySelector('#scheda')
console.log(scheda.classList.contains('vecchia'))
scheda.classList.replace('vecchia', 'nuova')
console.log([...scheda.classList].join('|'))
```

```uscita
true
scheda|nuova
```

## Cambiare uno stile con style {#style-imposta}
sintassi: elemento.style.proprietà = valore
cosa: Imposta uno stile in linea; le proprietà con trattino diventano camelCase (`background-color` → `backgroundColor`).
cerca: style css inline colore larghezza camelCase cssText stile
livello: base
vedi: dom.style-variabile, dom.style-calcolato
ex: pl:javascript/js-cap9-10-bom-dom#10

`style` legge solo gli stili in linea, non quelli dei fogli CSS.

```html prepara
<div id="riquadro"></div>
```

```js
const riquadro = document.querySelector('#riquadro')
riquadro.style.backgroundColor = 'gold'
riquadro.style.width = '120px'
console.log(riquadro.style.cssText)
```

```uscita
background-color: gold; width: 120px;
```

## Impostare una variabile CSS {#style-variabile}
sintassi: elemento.style.setProperty('--nome', valore)
cosa: Scrive una proprietà personalizzata CSS; `getPropertyValue` la legge e `removeProperty` la toglie.
cerca: variabile css custom property setProperty getPropertyValue tema colore
concetto: web.variabile-css
livello: medio
vedi: dom.style-imposta

I nomi con `--` non funzionano con la notazione a punto: usa sempre `setProperty`.

```js
const radice = document.documentElement
radice.style.setProperty('--colore-base', '#2563eb')
console.log(radice.style.getPropertyValue('--colore-base'))
radice.style.removeProperty('--colore-base')
console.log(radice.style.getPropertyValue('--colore-base') === '')
```

```uscita
#2563eb
true
```

## Leggere lo stile effettivo {#style-calcolato}
sintassi: getComputedStyle(elemento).proprietà
cosa: Restituisce gli stili realmente applicati, dopo cascata e unità convertite; è di sola lettura.
cerca: getComputedStyle stile calcolato css effettivo larghezza display risolto
livello: base
vedi: dom.style-imposta

Lo stile calcolato dà valori assoluti: una larghezza in percentuale diventa pixel.

```html prepara
<style>
  .riquadro { width: 200px; padding: 10px; }
</style>
<div id="riquadro" class="riquadro"></div>
```

```js
const stile = getComputedStyle(document.querySelector('#riquadro'))
console.log(stile.width, stile.display)
```

```uscita
200px block
```

## Scrivere un attributo data- {#dataset-scrivi}
sintassi: elemento.dataset.nome = valore
cosa: Crea o cambia un attributo `data-*`; con `delete` lo rimuove.
cerca: dataset data attribute scrivere custom delete attributi personalizzati
livello: base
vedi: dom.dataset-leggi

Il valore viene convertito in testo.

```html prepara
<ul><li>Anna</li></ul>
```

```js
const riga = document.querySelector('li')
riga.dataset.id = 12
riga.dataset.gruppoNome = 'Amici'
console.log(riga.getAttribute('data-id'), riga.getAttribute('data-gruppo-nome'))
delete riga.dataset.id
console.log(riga.hasAttribute('data-id'))
```

```uscita
12 Amici
false
```

## Aprire un dialog e chiuderlo con un valore {#dialog-modale}
sintassi: dialogo.showModal() / dialogo.close(valore)
cosa: `showModal` apre un `<dialog>` sopra la pagina e blocca il resto; `close` lo chiude e passa un valore di ritorno, che si legge in `returnValue`.
cerca: dialog modal finestra popup showModal close returnValue overlay
livello: base
vedi: dom.ricetta-modale, html.dialog-modale, html.dialog-esito

`show()` apre lo stesso dialogo ma senza bloccare la pagina.

```html prepara
<dialog id="finestra"><p>Salvare le modifiche?</p></dialog>
```

```js
const finestra = document.querySelector('#finestra')
finestra.showModal()
console.log(finestra.open)
finestra.close('ok')
console.log(finestra.open, finestra.returnValue)
```

```uscita
true
false ok
```

## Leggere o sostituire l’elemento intero {#outer-html}
sintassi: elemento.outerHTML
cosa: Legge l’HTML dell’elemento compreso il suo tag; scritto, sostituisce l’elemento intero con quello nuovo.
cerca: outerHTML html elemento stesso sostituire serializzare tag
livello: medio
vedi: dom.inner-html, dom.replace-with

Dopo la scrittura la variabile punta ancora al vecchio elemento, ormai fuori dalla pagina.

```html prepara
<div id="contenitore"><p id="saluto" class="nota">Ciao</p></div>
```

```js
const saluto = document.querySelector('#saluto')
console.log(saluto.outerHTML)
saluto.outerHTML = '<h2>Ciao Anna</h2>'
console.log(document.querySelector('#contenitore').innerHTML)
console.log(saluto.tagName, saluto.isConnected)
```

```uscita
<p id="saluto" class="nota">Ciao</p>
<h2>Ciao Anna</h2>
P false
```

## Elencare tutti gli attributi {#attributi-elenco}
sintassi: elemento.getAttributeNames() / elemento.attributes
cosa: `getAttributeNames()` dà i nomi degli attributi; `attributes` dà oggetti con `name` e `value`.
cerca: attributes getAttributeNames elencare tutti attributi nome valore iterare
livello: medio
vedi: dom.attributo-leggi

```html prepara
<a id="link" href="/contatti" target="_blank" rel="noopener">Contatti</a>
```

```js
const link = document.querySelector('#link')
console.log(link.getAttributeNames().join(', '))
for (const attributo of link.attributes) {
  console.log(attributo.name, '=', attributo.value)
}
```

```uscita
id, href, target, rel
id = link
href = /contatti
target = _blank
rel = noopener
```

## Sostituire tutte le classi {#class-name}
sintassi: elemento.className = 'classe1 classe2'
cosa: `className` è l’attributo `class` come un unico testo: scriverlo sostituisce tutte le classi.
cerca: className class attributo stringa sostituire classi tutte
livello: base
vedi: dom.classlist-aggiungi

Per aggiungere o togliere una sola classe usa `classList`: con `className` perdi le altre.

```html prepara
<div id="scheda" class="scheda attiva"></div>
```

```js
const scheda = document.querySelector('#scheda')
console.log(scheda.className)
scheda.className = 'scheda nascosta'
console.log(scheda.getAttribute('class'))
```

```uscita
scheda attiva
scheda nascosta
```

## Togliere uno stile in linea {#style-rimuovi}
sintassi: elemento.style.removeProperty('proprietà')
cosa: Cancella uno stile in linea, così torna a valere quello dei fogli CSS; assegnare una stringa vuota fa lo stesso.
cerca: style rimuovere togliere reset removeProperty cssText stile inline azzerare
livello: base
vedi: dom.style-imposta

`style.cssText = ''` toglie tutti gli stili in linea in una volta.

```html prepara
<div id="riquadro" style="color: red; width: 50px"></div>
```

```js
const riquadro = document.querySelector('#riquadro')
riquadro.style.removeProperty('color')
console.log(riquadro.getAttribute('style'))
riquadro.style.width = ''
console.log(riquadro.style.length)
```

```uscita
width: 50px;
0
```

## Forzare uno stile con important {#style-important}
sintassi: elemento.style.setProperty(proprietà, valore, 'important')
cosa: Il terzo argomento `'important'` scrive lo stile con `!important`: vince anche su una regola CSS marcata allo stesso modo.
cerca: important priorità setProperty getPropertyPriority stile forzare css
livello: avanzato
vedi: dom.style-variabile

Una proprietà scritta con `style.color = 'red !important'` viene ignorata: serve `setProperty`.

```html prepara
<style>
  #nota { color: blue !important; }
</style>
<p id="nota">Testo</p>
```

```js
const nota = document.querySelector('#nota')
nota.style.color = 'red'
console.log(getComputedStyle(nota).color)
nota.style.setProperty('color', 'red', 'important')
console.log(getComputedStyle(nota).color, nota.style.getPropertyPriority('color'))
```

```uscita
rgb(0, 0, 255)
rgb(255, 0, 0) important
```

## Distinguere la proprietà value dall’attributo {#value-proprieta}
sintassi: campo.value / campo.defaultValue
cosa: La proprietà `value` segue ciò che c’è nel campo; l’attributo `value` resta il valore iniziale scritto nel markup.
cerca: value attributo proprietà defaultValue input valore iniziale setAttribute value non cambia
livello: medio
vedi: dom.form-valore

Per leggere o cambiare ciò che si vede nel campo usa sempre la proprietà `value`.

```html prepara
<input id="nome" value="Anna">
```

```js
const campo = document.querySelector('#nome')
campo.value = 'Marco'
console.log(campo.value, campo.getAttribute('value'), campo.defaultValue)
campo.setAttribute('value', 'Luca')
console.log(campo.value)
```

```uscita
Marco Anna Anna
Marco
```

## Spuntare e selezionare da codice {#checked-proprieta}
sintassi: campo.checked = true / opzione.selected = true
cosa: `checked` e `selected` sono proprietà booleane: l’attributo nel markup dà solo lo stato iniziale.
cerca: checked selected checkbox proprietà attributo defaultChecked spuntare spunta opzione
livello: base
vedi: dom.form-checkbox-radio, dom.form-select

```html prepara
<input id="accetto" type="checkbox">
<select id="gruppo"><option>Famiglia</option><option>Amici</option></select>
```

```js
const accetto = document.querySelector('#accetto')
accetto.checked = true
console.log(accetto.checked, accetto.hasAttribute('checked'))
const gruppo = document.querySelector('#gruppo')
gruppo.options[1].selected = true
console.log(gruppo.value, gruppo.selectedIndex)
```

```uscita
true false
Amici 1
```

## Scrivere un attributo come proprietà {#proprieta-riflesse}
sintassi: elemento.title = testo / elemento.id = valore
cosa: Molti attributi HTML sono anche proprietà dell’elemento (`id`, `title`, `lang`, `tabIndex`, `href`, `src`): le scrivi senza `setAttribute`.
cerca: id title lang tabIndex proprietà riflesse reflect attributi href src htmlFor
livello: base
vedi: dom.attributo-imposta

Due nomi cambiano: `class` diventa `className` e `for` diventa `htmlFor`.

```html prepara
<label id="etichetta">Nome</label>
```

```js
const etichetta = document.querySelector('#etichetta')
etichetta.htmlFor = 'nome'
etichetta.title = 'Il tuo nome'
etichetta.tabIndex = 0
console.log(etichetta.outerHTML)
```

```uscita
<label id="etichetta" for="nome" title="Il tuo nome" tabindex="0">Nome</label>
```

## Scrivere gli attributi ARIA come proprietà {#aria-proprieta}
sintassi: elemento.ariaExpanded = 'true' / elemento.ariaLabel = testo
cosa: Gli attributi ARIA hanno una proprietà con lo stesso nome in camelCase (`ariaExpanded`, `ariaHidden`, `ariaLabel`); `role` vale come attributo.
cerca: aria role ariaLabel ariaExpanded accessibilità proprietà aria-expanded aria-label
livello: medio
vedi: dom.attributo-imposta

Il valore è sempre un testo: `'true'` e `'false'`, non i booleani.

```html prepara
<button id="menu">Menu</button>
```

```js
const menu = document.querySelector('#menu')
menu.ariaExpanded = 'false'
menu.ariaLabel = 'Apri il menu'
console.log(menu.getAttribute('aria-expanded'), menu.getAttribute('aria-label'))
menu.setAttribute('aria-expanded', 'true')
console.log(menu.ariaExpanded)
```

```uscita
false Apri il menu
true
```

## Evitare innerHTML += quando aggiungi elementi {#inner-html-trappola}
sintassi: elemento.innerHTML += html
cosa: `innerHTML +=` rilegge e ricrea tutti i figli: ascoltatori, valori dei campi e riferimenti già presi vanno persi.
cerca: innerHTML += aggiungere perde ascoltatori riferimenti insertAdjacentHTML ricreare lentezza
livello: medio
vedi: dom.insert-adjacent

Per aggiungere usa `append` o `insertAdjacentHTML('beforeend', …)`.

```html prepara
<ul id="rubrica"><li id="anna">Anna</li></ul>
```

```js
const lista = document.querySelector('#rubrica')
const anna = document.querySelector('#anna')
lista.innerHTML += '<li>Marco</li>'
console.log(lista.children.length, anna.isConnected)
const nuova = document.querySelector('#anna')
lista.insertAdjacentHTML('beforeend', '<li>Giulia</li>')
console.log(nuova.isConnected, lista.children.length)
```

```uscita
2 false
true 3
```

## Scorrere tutti gli attributi data- {#dataset-elenco}
sintassi: Object.entries(elemento.dataset)
cosa: `dataset` si scorre come un oggetto: `Object.keys`, `Object.entries` e lo spread danno tutti gli attributi `data-*`.
cerca: dataset entries keys elenco tutti data attributi iterare oggetto spread
livello: medio
vedi: dom.dataset-leggi

```html prepara
<li id="anna" data-id="7" data-gruppo="Famiglia" data-preferito="true">Anna</li>
```

```js
const riga = document.querySelector('#anna')
console.log(Object.keys(riga.dataset).join(', '))
const copia = { ...riga.dataset }
console.log(JSON.stringify(copia))
```

```uscita
id, gruppo, preferito
{"id":"7","gruppo":"Famiglia","preferito":"true"}
```

## Aprire un link in una nuova scheda {#link-esterno}
sintassi: link.target = '_blank'; link.relList.add('noopener')
cosa: Un link che apre una nuova scheda deve avere `rel="noopener"`; `relList` si usa come `classList`.
cerca: target _blank rel noopener noreferrer relList link esterno nuova scheda sicurezza
livello: medio
vedi: dom.classlist-aggiungi, dom.link-esterno-sicuro

I browser moderni già trattano `_blank` come `noopener`, ma scriverlo rende chiara l’intenzione.

```html prepara
<a id="sito" href="https://example.com">Sito</a>
```

```js
const sito = document.querySelector('#sito')
sito.target = '_blank'
sito.relList.add('noopener', 'noreferrer')
console.log(sito.outerHTML)
```

```uscita
<a id="sito" href="https://example.com" target="_blank" rel="noopener noreferrer">Sito</a>
```

## Scrivere un testo su più righe {#inner-text-scrivi}
sintassi: elemento.innerText = testo
cosa: Scrivendo `innerText` gli a capo `\n` diventano `<br>`; con `textContent` restano caratteri e il browser li mostra come un semplice spazio.
cerca: innerText a capo br newline testo multilinea white-space pre-line riga
livello: medio
vedi: dom.text-content

Con `textContent` puoi ottenere gli a capo anche con lo stile `white-space: pre-line`.

```html prepara
<p id="a"></p>
<p id="b"></p>
```

```js
const testo = 'Anna\nMarco'
document.querySelector('#a').innerText = testo
document.querySelector('#b').textContent = testo
console.log(document.querySelector('#a').innerHTML)
console.log(document.querySelector('#b').innerHTML.includes('<br>'))
```

```uscita
Anna<br>Marco
false
```

## Aggiornare una barra di avanzamento {#progress-valore}
sintassi: barra.value = numero
cosa: `<progress>` e `<meter>` si aggiornano con la proprietà `value` (e `max`); `position` dà la frazione completata, `-1` se indeterminata.
cerca: progress meter barra avanzamento value max position indeterminata percentuale
livello: base

```html prepara
<progress id="barra" max="100" value="0"></progress>
```

```js
const barra = document.querySelector('#barra')
barra.value = 40
console.log(barra.value, barra.position)
barra.removeAttribute('value')
console.log(barra.position)
```

```uscita
40 0.4
-1
```

## Cambiare l’immagine di un img {#immagine-src}
sintassi: immagine.src = indirizzo
cosa: Cambiare `src` carica un’altra immagine; `decode()` aspetta che sia pronta, `complete` e `naturalWidth` dicono come è andata.
cerca: img src alt load error complete decode immagine cambiare naturalWidth caricamento
livello: medio
vedi: dom.canvas-immagine

Imposta sempre anche `alt`: serve a chi usa uno screen reader e se l’immagine non si carica.

```html prepara
<img id="foto" src="vecchia.png" alt="">
```

```js
const foto = document.querySelector('#foto')
foto.alt = 'Foto di Anna'
foto.src = 'anna.png'
await foto.decode()
console.log(foto.complete, foto.naturalWidth, foto.getAttribute('src'))
```

```uscita
true 1 anna.png
```

## Passare lo stato a CSS con un attributo {#attributo-stato-css}
sintassi: elemento.dataset.stato = 'aperto'
cosa: Scrivi lo stato in un attributo `data-*` e lascia a CSS lo stile con `[data-stato="aperto"]`: il codice non tocca colori e misure.
cerca: data stato css attributo selettore stile separare javascript state macchina
livello: medio
vedi: dom.dataset-scrivi, dom.classlist-toggle

```html prepara
<style>
  [data-stato="aperto"] { color: green; }
  [data-stato="chiuso"] { color: gray; }
</style>
<p id="porta" data-stato="chiuso">Porta</p>
```

```js
const porta = document.querySelector('#porta')
console.log(getComputedStyle(porta).color)
porta.dataset.stato = 'aperto'
console.log(getComputedStyle(porta).color)
```

```uscita
rgb(128, 128, 128)
rgb(0, 128, 0)
```

## Cambiare icona e colore della scheda {#favicon-meta}
sintassi: document.head.querySelector('link[rel~="icon"]').href = indirizzo
cosa: L’icona della scheda è un `<link rel="icon">` e il colore della barra del browser un `<meta name="theme-color">`: li cambi da codice come ogni attributo, creandoli se mancano.
cerca: favicon icona scheda theme-color meta head link rel icon colore barra browser
livello: medio
vedi: dom.app-titolo-vista, dom.tema-sistema

Dopo il cambio di tema ricorda di aggiornare anche `theme-color`: sui telefoni colora la barra del browser.

```js
function imposta(selettore, tag, attributi) {
  const el = document.head.querySelector(selettore) ?? document.head.appendChild(document.createElement(tag))
  return Object.assign(el, attributi)
}
const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="tomato"/></svg>'
imposta('link[rel~="icon"]', 'link', { rel: 'icon', href: 'data:image/svg+xml,' + encodeURIComponent(svg) })
imposta('meta[name="theme-color"]', 'meta', { name: 'theme-color', content: '#c0392b' })
console.log(document.head.querySelector('meta[name="theme-color"]').content)
console.log(document.head.querySelectorAll('link[rel~="icon"]').length)
```

```uscita
#c0392b
1
```
