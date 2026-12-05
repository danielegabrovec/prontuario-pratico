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
