---
argomento: dialoghi-popover
titolo: Dialog, popover e finestre di sistema da JavaScript
intro: Il lato JavaScript di dialog, popover, details e inert: stato, eventi, promesse, focus e finestre native.
---

## Sapere se un dialog è aperto {#dialog-open}
sintassi: dialogo.open / dialogo.matches(':modal')
cosa: `open` dice se il `dialog` è visibile; il selettore `:modal` distingue quello aperto con `showModal()` da quello aperto con `show()`.
cerca: dialog open aperto stato modale showModal show matches modal verificare
livello: base
vedi: dom.dialog-modale, html.dialog-modale

```html prepara
<dialog id="finestra"><p>Ciao</p></dialog>
```

```js
const finestra = document.querySelector('#finestra')
console.log(finestra.open)
finestra.showModal()
console.log(finestra.open, finestra.matches(':modal'))
finestra.close()
console.log(finestra.open)
```

```uscita
false
true true
false
```

## Impedire la chiusura con Esc {#dialog-cancel}
sintassi: dialogo.addEventListener('cancel', (evento) => evento.preventDefault())
cosa: `cancel` scatta quando l’utente chiede di chiudere (Esc, tasto indietro): con `preventDefault` il dialog resta aperto; `requestClose()` fa lo stesso da codice.
cerca: cancel Esc chiusura annulla requestClose dialog modifiche non salvate conferma close
livello: base
vedi: dom.dialog-modale, html.dialog-closedby

`close()` chiude sempre senza passare da `cancel`: usa `requestClose()` per rispettare l’ascoltatore.

```html prepara
<dialog id="scheda"><p>Modifiche in corso</p></dialog>
```

```js
const scheda = document.querySelector('#scheda')
let salvato = false
scheda.addEventListener('cancel', (evento) => {
  if (!salvato) evento.preventDefault()
})
scheda.addEventListener('close', () => console.log('chiuso'))
scheda.showModal()
scheda.requestClose()
console.log('ancora aperto:', scheda.open)
salvato = true
scheda.requestClose()
```

```uscita
ancora aperto: true
chiuso
```

## Aspettare la risposta di un dialog con await {#dialog-promessa}
sintassi: await new Promise((risolvi) => dialogo.addEventListener('close', …))
cosa: Avvolgi apertura e chiusura in una funzione che restituisce `returnValue`: il codice chiamante scrive `await chiedi(dialogo)`.
cerca: dialog promessa await conferma returnValue showModal close asincrono scelta utente
concetto: web.attendi-dialogo
livello: base
vedi: dom.dialog-modale, dom.ricetta-modale

I pulsanti di un form con `method="dialog"` chiudono il dialog e passano il proprio `value`.

```html prepara
<dialog id="conferma">
  <form method="dialog">
    <p>Eliminare Anna?</p>
    <button value="annulla">Annulla</button>
    <button value="elimina">Elimina</button>
  </form>
</dialog>
```

```js
const chiedi = (dialogo) => new Promise((risolvi) => {
  dialogo.addEventListener('close', () => risolvi(dialogo.returnValue), { once: true })
  dialogo.showModal()
})
const conferma = document.querySelector('#conferma')
setTimeout(() => conferma.querySelector('[value="elimina"]').click(), 0)
console.log(await chiedi(conferma))
```

```uscita
elimina
```

## Creare un dialog dal codice {#dialog-crea}
sintassi: document.createElement('dialog')
cosa: Costruisci il `dialog`, aggiungilo alla pagina, aprilo con `showModal()` e toglilo a chiusura avvenuta: la pagina non accumula elementi.
cerca: createElement dialog creare dinamico messaggio modale rimuovi alert personalizzato
livello: base
vedi: dom.dialog-modale

```js
const dialogo = document.createElement('dialog')
dialogo.innerHTML = '<p>Contatto salvato</p><button>Chiudi</button>'
const chiudi = dialogo.querySelector('button')
chiudi.addEventListener('click', () => dialogo.close())
dialogo.addEventListener('close', () => {
  dialogo.remove()
  console.log('rimosso:', document.querySelector('dialog'))
})
document.body.append(dialogo)
dialogo.showModal()
chiudi.click()
```

```uscita
rimosso: null
```

## Chiudere un dialog solo se il form è valido {#dialog-valida}
sintassi: <form method="dialog"> con campi required
cosa: Il form di un dialog usa la validazione del browser: con un campo `required` vuoto l’invio non chiude il dialog.
cerca: dialog form validazione required requestSubmit method dialog campo obbligatorio chiusura
livello: base
vedi: dom.form-check-validity, html.dialog-esito

```html prepara
<dialog id="nuovo">
  <form method="dialog"><input id="nome" required><button>Salva</button></form>
</dialog>
```

```js
const nuovo = document.querySelector('#nuovo')
const form = nuovo.querySelector('form')
nuovo.showModal()
form.requestSubmit()
console.log('aperto:', nuovo.open)
form.elements.nome.value = 'Anna'
form.requestSubmit()
console.log('aperto:', nuovo.open)
```

```uscita
aperto: true
aperto: false
```

## Riportare il focus al pulsante che apre il dialog {#dialog-focus-ritorno}
sintassi: document.activeElement
cosa: Alla chiusura il browser rimette il focus sull’elemento che lo aveva prima: se ricrei il pulsante, rimettilo tu con `focus()`.
cerca: focus ritorno dialog chiusura activeElement accessibilità tastiera pulsante apertura
livello: medio
vedi: dom.form-focus

Con un dialog costruito a mano senza `showModal()` il focus va gestito sempre da codice.

```html prepara
<button id="apri">Apri</button>
<dialog id="finestra"><button id="ok">OK</button></dialog>
```

```js
const apri = document.querySelector('#apri')
const finestra = document.querySelector('#finestra')
apri.focus()
finestra.showModal()
console.log(document.activeElement.id)
finestra.close()
console.log(document.activeElement.id)
```

```uscita
ok
apri
```

## Tenere il focus dentro un pannello {#focus-trap}
sintassi: pannello.addEventListener('keydown', (evento) => evento.key === 'Tab')
cosa: Per un pannello che non è un `dialog` modale riporta il focus dal primo all’ultimo elemento (e viceversa) quando l’utente preme Tab ai bordi.
cerca: focus trap trappola focus Tab Shift tastiera pannello menu modale accessibilità ciclo
livello: avanzato
vedi: dom.inert-js, dom.form-focus

Un `dialog` aperto con `showModal()` lo fa già da solo.

```html prepara
<div id="pannello"><button id="primo">Primo</button><button id="ultimo">Ultimo</button></div>
```

```js
const pannello = document.querySelector('#pannello')
const campi = pannello.querySelectorAll('button, input, select, textarea, a[href]')
pannello.addEventListener('keydown', (evento) => {
  if (evento.key !== 'Tab') return
  const primo = campi[0]
  const ultimo = campi[campi.length - 1]
  const bordo = evento.shiftKey ? document.activeElement === primo : document.activeElement === ultimo
  if (!bordo) return
  evento.preventDefault()
  ;(evento.shiftKey ? ultimo : primo).focus()
})
campi[1].focus()
campi[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }))
console.log(document.activeElement.id)
```

```uscita
primo
```

## Reagire all’apertura o chiusura di un popover {#popover-toggle-evento}
sintassi: popover.addEventListener('toggle', (evento) => evento.newState)
cosa: L’evento `toggle` scatta a ogni apertura e chiusura, anche quando il popover si chiude da solo con Esc o con un clic fuori.
cerca: popover toggle evento newState oldState aperto chiuso ascoltare apertura chiusura
livello: base
vedi: html.popover-js

`toggle` arriva in modo asincrono: più cambi nello stesso istante vengono uniti in un solo evento.

```html prepara
<div id="info" popover>Informazioni</div>
```

```js
const info = document.querySelector('#info')
const pausa = () => new Promise((risolvi) => setTimeout(risolvi, 0))
info.addEventListener('toggle', (evento) => console.log(evento.oldState, '->', evento.newState))
info.showPopover()
await pausa()
info.hidePopover()
await pausa()
```

```uscita
closed -> open
open -> closed
```

## Rifiutare l’apertura di un popover {#popover-beforetoggle}
sintassi: popover.addEventListener('beforetoggle', (evento) => evento.preventDefault())
cosa: `beforetoggle` scatta prima del cambio e, per l’apertura, si può annullare: carica i dati o blocca l’apertura se mancano le condizioni.
cerca: beforetoggle popover annulla apertura prepara contenuto preventDefault newState cancelable
livello: medio
vedi: dom.popover-toggle-evento

La chiusura non si può annullare con `preventDefault`.

```html prepara
<div id="menu" popover>Menu</div>
```

```js
const menu = document.querySelector('#menu')
let autorizzato = false
menu.addEventListener('beforetoggle', (evento) => {
  if (evento.newState === 'open' && !autorizzato) {
    evento.preventDefault()
    console.log('apertura rifiutata')
  }
})
menu.showPopover()
console.log(menu.matches(':popover-open'))
```

```uscita
apertura rifiutata
false
```

## Sapere se un popover è aperto {#popover-aperto}
sintassi: popover.matches(':popover-open')
cosa: Il selettore `:popover-open` risponde se il riquadro è visibile ora: serve a un tuo pulsante o a un ascoltatore per sapere come stanno le cose prima di agire.
cerca: popover-open matches aperto stato showPopover hidePopover verifica popover visibile
livello: base
vedi: html.popover-js

Chiamare `showPopover()` su un popover già aperto non fa niente e non lancia errori.

```html prepara
<div id="info" popover>Informazioni</div>
```

```js
const info = document.querySelector('#info')
console.log(info.matches(':popover-open'))
info.showPopover()
console.log(info.matches(':popover-open'))
info.hidePopover()
console.log(info.matches(':popover-open'))
```

```uscita
false
true
false
```

## Aprire o chiudere un popover con un valore forzato {#popover-forza}
sintassi: popover.togglePopover(forza)
cosa: `togglePopover(true)` apre solo se è chiuso e `togglePopover(false)` chiude solo se è aperto, senza errori; restituisce lo stato finale.
cerca: togglePopover force forza true false alterna aprire chiudere popover stato finale
livello: medio
vedi: html.popover-js

```html prepara
<div id="info" popover>Informazioni</div>
```

```js
const info = document.querySelector('#info')
console.log(info.togglePopover(true))
console.log(info.togglePopover(true))
console.log(info.togglePopover(false))
console.log(info.togglePopover())
```

```uscita
true
true
false
true
```

## Mostrare una notifica che scompare da sola {#popover-notifica}
sintassi: popover="manual" + showPopover() + setTimeout(hidePopover)
cosa: Un popover `manual` non si chiude con Esc o con un clic fuori: ideale per un messaggio che lo script mostra e toglie dopo qualche secondo.
cerca: toast notifica messaggio temporaneo popover manual scompare timeout avviso snackbar
livello: medio
vedi: html.popover-manuale

Metti `role="status"` sul riquadro: gli screen reader leggono il messaggio senza spostare il focus.

```html prepara
<div id="avviso" popover="manual" role="status"></div>
```

```js
const avviso = document.querySelector('#avviso')
function mostra(testo, durata = 3000) {
  avviso.textContent = testo
  if (!avviso.matches(':popover-open')) avviso.showPopover()
  setTimeout(() => {
    avviso.hidePopover()
    console.log('nascosto')
  }, durata)
}
mostra('Contatto salvato', 100)
console.log(avviso.matches(':popover-open'), avviso.textContent)
```

```uscita
true Contatto salvato
nascosto
```

## Rendere una zona non interattiva con inert {#inert-js}
sintassi: elemento.inert = true
cosa: Un elemento `inert` e i suoi figli non ricevono click né focus e sono ignorati dagli screen reader: rendi inerte la pagina dietro a un pannello.
cerca: inert proprietà disabilitare zona focus click pagina dietro pannello accessibilità blocca
livello: base
vedi: html.inert, dom.focus-trap

Con `showModal()` il resto della pagina diventa inerte da solo.

```html prepara
<main id="pagina"><button id="azione">Azione</button></main>
```

```js
const pagina = document.querySelector('#pagina')
const azione = document.querySelector('#azione')
pagina.inert = true
azione.focus()
console.log(document.activeElement === azione)
pagina.inert = false
azione.focus()
console.log(document.activeElement === azione)
```

```uscita
false
true
```

## Aprire o chiudere tutti i details {#details-apri-tutti}
sintassi: details.open = true
cosa: La proprietà `open` di ogni `details` si legge e si scrive: un pulsante può espandere o comprimere tutto l’elenco.
cerca: details summary open aprire tutti chiudere espandi comprimi accordion proprietà
livello: base
vedi: html.details, html.details-evento

```html prepara
<details><summary>Famiglia</summary>Anna, Marco</details>
<details><summary>Amici</summary>Giulia, Luca</details>
```

```js
const impostaTutti = (aperto) => {
  for (const blocco of document.querySelectorAll('details')) blocco.open = aperto
}
impostaTutti(true)
console.log([...document.querySelectorAll('details')].map((d) => d.open))
impostaTutti(false)
console.log(document.querySelectorAll('details[open]').length)
```

```uscita
[true,true]
0
```

## Nascondere un testo ancora trovabile con Ctrl+F {#hidden-until-found}
sintassi: elemento.hidden = 'until-found'
cosa: Con `hidden="until-found"` il testo non si vede ma Ctrl+F lo trova e lo mostra, lanciando prima l’evento `beforematch`.
cerca: hidden until-found beforematch ricerca nella pagina accordion content-visibility Ctrl+F testo nascosto
livello: avanzato
vedi: dom.details-apri-tutti

È utile per gli accordion: il contenuto chiuso resta cercabile.

```html prepara
<div id="dettagli" hidden="until-found">Telefono 333 000 0101</div>
```

```js
const dettagli = document.querySelector('#dettagli')
dettagli.addEventListener('beforematch', () => console.log('mostrato dalla ricerca'))
console.log(dettagli.hidden, getComputedStyle(dettagli).contentVisibility)
```

```uscita
until-found hidden
```

## Mostrare i messaggi nativi alert, confirm e prompt {#alert-confirm-prompt}
sintassi: alert(testo) / confirm(testo) / prompt(testo, predefinito)
cosa: Tre finestre del browser che bloccano la pagina: `alert` informa, `confirm` restituisce `true` o `false`, `prompt` restituisce il testo o `null`.
cerca: alert confirm prompt finestra nativa messaggio conferma input testo bloccante window
livello: base
vedi: dom.dialog-crea

Sono brutte e bloccanti: per un’interfaccia curata usa un `dialog`. Nei test automatici vanno simulate: sostituisci `window.confirm` con una funzione tua.

```js
alert('Contatto salvato')
const elimina = confirm('Eliminare Anna?')
console.log(elimina)
const nome = prompt('Come si chiama?', 'Marco')
console.log(nome === null ? 'annullato' : 'inserito')
```

```uscita
alert: Contatto salvato
confirm: Eliminare Anna?
true
prompt: Come si chiama?
inserito
```

## Ricevere i comandi di un pulsante {#evento-command}
sintassi: <button command="--nome" commandfor="id"> + evento command
cosa: Con `command` e `commandfor` un pulsante invia un comando a un altro elemento: l’evento `command` porta il nome in `evento.command`.
cerca: command commandfor evento command pulsante comando personalizzato Invoker Commands trigger
livello: avanzato
vedi: html.command-for

I comandi personalizzati iniziano con due trattini, come le variabili CSS. È una funzione recente: controlla il supporto dei browser prima di affidartici.

```html prepara
<button id="piu" command="--aumenta" commandfor="contatore">+1</button>
<output id="contatore">0</output>
```

```js
const contatore = document.querySelector('#contatore')
contatore.addEventListener('command', (evento) => {
  if (evento.command === '--aumenta') contatore.value = Number(contatore.value) + 1
})
document.querySelector('#piu').click()
document.querySelector('#piu').click()
console.log(contatore.value)
```

```uscita
2
```
