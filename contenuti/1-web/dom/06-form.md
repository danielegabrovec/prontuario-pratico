---
argomento: form
titolo: Form e validazione
intro: Leggere i campi, raccogliere i dati, gestire l’invio e controllare la validità.
---

## Leggere il valore di un campo {#form-valore}
sintassi: campo.value / campo.valueAsNumber
cosa: `value` è sempre un testo; per i campi numerici `valueAsNumber` dà un numero, oppure `NaN` se il campo è vuoto.
cerca: value input valore campo testo numero valueAsNumber leggere stringa
livello: base
vedi: dom.form-checkbox-radio, dom.form-select
ex: pl:web-integrazione/web-rif-moduli-e-dati#1

`campo.value` riflette quello che l’utente ha scritto ora, non l’attributo `value` del markup.

```html prepara
<input id="eta" type="number" value="30">
```

```js
const eta = document.querySelector('#eta')
console.log(eta.value, typeof eta.value)
console.log(eta.valueAsNumber + 1)
eta.value = ''
console.log(eta.valueAsNumber)
```

```uscita
30 string
31
NaN
```

## Leggere checkbox e radio {#form-checkbox-radio}
sintassi: checkbox.checked / document.querySelector('input[name="x"]:checked')
cosa: Una checkbox ha `checked` (vero o falso); per un gruppo di radio cerchi quello selezionato con `:checked` e ne leggi `value`.
cerca: checkbox radio checked selezionato scelta gruppo spunta booleano
livello: base
vedi: dom.form-valore
ex: pl:web-integrazione/web-rif-moduli-e-dati#3

Se nessun radio è selezionato `querySelector` restituisce `null`.

```html prepara
<input type="checkbox" id="news" checked>
<input type="radio" name="gruppo" value="famiglia">
<input type="radio" name="gruppo" value="amici" checked>
```

```js
console.log(document.querySelector('#news').checked)
const scelta = document.querySelector('input[name="gruppo"]:checked')
console.log(scelta.value)
```

```uscita
true
amici
```

## Leggere una select {#form-select}
sintassi: select.value / select.selectedOptions
cosa: In una select semplice `value` è l’opzione scelta; con `multiple` usa `selectedOptions` per averle tutte.
cerca: select option menu a tendina selectedOptions multiple selezione scelta
livello: base
vedi: dom.evento-change
ex: pl:web-integrazione/web-rif-moduli-e-dati#5

Con `multiple`, `select.value` restituisce solo la prima opzione selezionata.

```html prepara
<select id="citta" multiple>
  <option value="roma" selected>Roma</option>
  <option value="milano">Milano</option>
  <option value="torino" selected>Torino</option>
</select>
```

```js
const scelta = document.querySelector('#citta')
console.log([...scelta.selectedOptions].map((opzione) => opzione.value).join(','))
console.log(scelta.value)
```

```uscita
roma,torino
roma
```

## Raccogliere i campi con FormData {#form-form-data}
sintassi: new FormData(form)
cosa: Legge tutti i campi con un `name` del form: `get` dà un valore, `getAll` tutti quelli con lo stesso nome, `has` verifica.
cerca: FormData form campi raccogliere get getAll has dati modulo
livello: base
vedi: dom.form-oggetto, dom.fetch-form-data
ex: pl:javascript/js-dom-form-url#3

I campi senza `name`, `disabled` o le checkbox non selezionate non compaiono.

```html prepara
<form id="modulo">
  <input name="nome" value="Anna">
  <input name="tag" value="web">
  <input name="tag" value="js">
</form>
```

```js
const dati = new FormData(document.querySelector('#modulo'))
console.log(dati.get('nome'), dati.getAll('tag').join('+'), dati.has('email'))
```

```uscita
Anna web+js false
```

## Convertire un form in oggetto {#form-oggetto}
sintassi: Object.fromEntries(new FormData(form))
cosa: Trasforma i campi in un oggetto semplice, pronto per `JSON.stringify` e per un `fetch`.
cerca: fromEntries FormData oggetto json convertire campi modulo entries
livello: base
vedi: dom.form-form-data, dom.fetch-post-json

Con nomi ripetuti resta solo l’ultimo valore: per le checkbox multiple usa `getAll`.

```html prepara
<form id="modulo">
  <input name="nome" value="Anna">
  <input name="email" value="anna@example.com">
</form>
```

```js
const form = document.querySelector('#modulo')
const dati = Object.fromEntries(new FormData(form))
console.log(JSON.stringify(dati))
```

```uscita
{"nome":"Anna","email":"anna@example.com"}
```

## Gestire l’invio di un form {#form-submit}
sintassi: form.addEventListener('submit', (evento) => { … })
cosa: L’evento `submit` scatta quando l’utente invia il form, anche con Invio: blocca la navigazione con `preventDefault` e leggi i dati.
cerca: submit invio form preventDefault onsubmit modulo evento gestire
concetto: web.invio-form
livello: base
vedi: dom.prevent-default, dom.form-request-submit
ex: pl:web-integrazione/web-rif-dom-ed-eventi#8

Ascolta `submit` sul form, non `click` sul pulsante: così funziona anche con la tastiera.

```html prepara
<form id="modulo">
  <input name="nome" value="Anna">
  <button>Invia</button>
</form>
```

```js
const form = document.querySelector('#modulo')
form.addEventListener('submit', (evento) => {
  evento.preventDefault()
  const dati = new FormData(form)
  console.log(`Invio di ${dati.get('nome')}`)
})
form.requestSubmit()
```

```uscita
Invio di Anna
```

## Inviare un form da codice {#form-request-submit}
sintassi: form.requestSubmit(pulsante)
cosa: Simula un invio vero: controlla la validazione e fa scattare `submit`. Invece `form.submit()` invia senza evento e senza controlli.
cerca: requestSubmit submit invio programmatico validazione evento submitter
livello: medio
vedi: dom.form-submit

```html prepara
<form id="modulo">
  <input name="nome" required>
</form>
```

```js
const form = document.querySelector('#modulo')
form.addEventListener('submit', (evento) => {
  evento.preventDefault()
  console.log('submit scattato')
})
form.requestSubmit()
console.log('campo vuoto: bloccato')
form.elements.nome.value = 'Anna'
form.requestSubmit()
```

```uscita
campo vuoto: bloccato
submit scattato
```

## Capire perché un campo non è valido {#form-validity}
sintassi: campo.validity.valueMissing
cosa: L’oggetto `validity` ha un flag per ogni motivo: `valueMissing`, `typeMismatch`, `tooShort`, `rangeUnderflow`, `patternMismatch`; `valid` li riassume.
cerca: validity ValidityState valueMissing typeMismatch tooShort pattern errore campo
livello: base
vedi: dom.form-check-validity, dom.form-custom-validity
ex: pl:web-integrazione/web-rif-validazione-e-stato-dei-moduli#1

```html prepara
<input id="email" type="email" required>
```

```js
const email = document.querySelector('#email')
console.log(email.validity.valueMissing)
email.value = 'anna@'
console.log(email.validity.typeMismatch, email.validity.valid)
email.value = 'anna@example.com'
console.log(email.validity.valid)
```

```uscita
true
true false
true
```

## Controllare la validità di un form {#form-check-validity}
sintassi: form.checkValidity() / form.reportValidity()
cosa: `checkValidity` risponde `true` o `false` in silenzio; `reportValidity` mostra anche il fumetto di errore e dà il focus al primo campo sbagliato.
cerca: checkValidity reportValidity validazione form campi invalid fumetto errore
livello: base
vedi: dom.form-validity
ex: pl:web-integrazione/web-rif-validazione-e-stato-dei-moduli#2

```html prepara
<form id="modulo">
  <input name="nome" required>
  <input name="eta" type="number" min="18" value="12">
</form>
```

```js
const form = document.querySelector('#modulo')
console.log(form.checkValidity())
console.log(form.reportValidity())
form.elements.nome.value = 'Anna'
form.elements.eta.value = 20
console.log(form.checkValidity())
```

```uscita
false
false
true
```

## Scrivere un messaggio di errore proprio {#form-custom-validity}
sintassi: campo.setCustomValidity(messaggio)
cosa: Segna il campo come non valido con il tuo messaggio; con il testo vuoto `''` toglie l’errore.
cerca: setCustomValidity messaggio errore personalizzato validazione customError conferma
livello: medio
vedi: dom.form-validity
ex: pl:web-integrazione/web-rif-validazione-e-stato-dei-moduli#3

Dimenticare di azzerare il messaggio con `''` lascia il campo non valido per sempre.

```html prepara
<input id="email" type="email">
<input id="ripeti" type="email">
```

```js
const email = document.querySelector('#email')
const ripeti = document.querySelector('#ripeti')

function controlla() {
  ripeti.setCustomValidity(ripeti.value === email.value ? '' : 'Le email sono diverse')
}

email.value = 'anna@example.com'
ripeti.value = 'anna@example.it'
controlla()
console.log(ripeti.validity.customError, ripeti.validationMessage)
ripeti.value = 'anna@example.com'
controlla()
console.log(ripeti.validity.valid)
```

```uscita
true Le email sono diverse
true
```

## Ripristinare i valori iniziali {#form-reset}
sintassi: form.reset()
cosa: Riporta tutti i campi ai valori scritti nel markup e fa scattare l’evento `reset`.
cerca: reset ripristinare azzerare svuotare form valori iniziali defaultValue
livello: base
vedi: dom.form-form-data
ex: pl:web-integrazione/web-rif-validazione-e-stato-dei-moduli#6

`reset` torna ai valori del markup, non a campi vuoti: per svuotare davvero assegna `value = ''`.

```html prepara
<form id="modulo">
  <input name="nome" value="Anna">
  <input type="checkbox" name="news" checked>
</form>
```

```js
const form = document.querySelector('#modulo')
form.elements.nome.value = 'Marco'
form.elements.news.checked = false
form.reset()
console.log(form.elements.nome.value, form.elements.news.checked)
```

```uscita
Anna true
```

## Raggiungere i campi per nome {#form-elements}
sintassi: form.elements.nome
cosa: `elements` raccoglie i campi del form e si indicizza per `name` o `id`; `document.forms` fa lo stesso per i form della pagina.
cerca: elements forms campi nome accesso modulo document.forms collezione
livello: base
vedi: dom.form-valore

`elements` include anche i pulsanti, non solo i campi di testo.

```html prepara
<form id="modulo">
  <input name="nome" value="Anna">
  <input name="email" value="anna@example.com">
  <button>Invia</button>
</form>
```

```js
const form = document.forms.modulo
console.log(form.elements.length)
console.log(form.elements.email.value)
console.log(form.elements['nome'].tagName)
```

```uscita
3
anna@example.com
INPUT
```

## Dare il focus a un campo {#form-focus}
sintassi: campo.focus()
cosa: Sposta il cursore nel campo; `document.activeElement` dice quale elemento ha il focus e `blur()` lo toglie.
cerca: focus blur activeElement cursore tastiera autofocus select selezionare testo
livello: base
vedi: dom.form-valore

`campo.select()` seleziona anche tutto il testo: comodo dopo un errore.

```html prepara
<input id="nome" value="Anna">
<input id="email">
```

```js
const nome = document.querySelector('#nome')
nome.focus()
console.log(document.activeElement.id)
nome.blur()
document.querySelector('#email').focus()
console.log(document.activeElement.id)
```

```uscita
nome
email
```

## Disabilitare o rendere di sola lettura {#form-disabilita}
sintassi: campo.disabled = true / campo.readOnly = true
cosa: Un campo `disabled` non si modifica e non finisce in `FormData`; uno `readOnly` non si modifica ma viene inviato.
cerca: disabled readonly sola lettura disabilitare campo blocca invio FormData
livello: medio
vedi: dom.form-form-data, html.disabilitato-sola-lettura

```html prepara
<form id="modulo">
  <input name="codice" value="A1" readonly>
  <input name="note" value="x" disabled>
</form>
```

```js
const dati = new FormData(document.querySelector('#modulo'))
console.log(dati.has('codice'), dati.has('note'))
```

```uscita
true false
```

## Fare una casella «seleziona tutto» {#checkbox-seleziona-tutti}
sintassi: caselle.indeterminate = true
cosa: Una casella principale segue le altre: spuntata se lo sono tutte, vuota se nessuna, in stato `indeterminate` (con il trattino) se solo alcune.
cerca: seleziona tutti select all checkbox indeterminate trattino casella principale gruppo spuntare
livello: base
vedi: dom.form-checkbox-radio, dom.checked-proprieta

`indeterminate` esiste solo come proprietà JavaScript: non è un attributo HTML e non cambia ciò che il form invia.

```html prepara
<input type="checkbox" id="tutte"> Tutte
<input type="checkbox" name="g" value="Famiglia"> Famiglia
<input type="checkbox" name="g" value="Amici"> Amici
<input type="checkbox" name="g" value="Lavoro"> Lavoro
```

```js
const tutte = document.querySelector('#tutte')
const gruppi = [...document.querySelectorAll('input[name="g"]')]
const aggiorna = () => {
  const spuntate = gruppi.filter((c) => c.checked).length
  tutte.checked = spuntate === gruppi.length
  tutte.indeterminate = spuntate > 0 && spuntate < gruppi.length
}
tutte.addEventListener('change', () => { gruppi.forEach((c) => { c.checked = tutte.checked }); aggiorna() })
gruppi.forEach((c) => c.addEventListener('change', aggiorna))
gruppi[0].click()
console.log(tutte.checked, tutte.indeterminate)
tutte.click()
console.log(tutte.checked, tutte.indeterminate)
```

```uscita
false true
true false
```

## Leggere e scrivere la data di un campo date {#form-data-valore}
sintassi: campo.value / campo.valueAsDate / campo.min
cosa: Un `<input type="date">` dà il valore come testo `AAAA-MM-GG`; `valueAsDate` lo dà come `Date` (a mezzanotte UTC) e `min` e `max` limitano le date accettate.
cerca: input date data campo valueAsDate valueAsNumber min max calendario selettore data formato
livello: base
vedi: dom.form-valore, dom.form-validity

Con una `Date` usa i metodi `getUTC…`: a mezzanotte UTC, a ovest di Greenwich `getDate()` darebbe il giorno prima.

```html prepara
<input type="date" id="nascita" value="1990-05-17">
```

```js
const campo = document.querySelector('#nascita')
console.log(campo.value)
console.log(campo.valueAsDate.getUTCFullYear())
campo.valueAsDate = new Date(Date.UTC(2026, 11, 25))
console.log(campo.value)
campo.min = '2026-12-26'
console.log(campo.validity.rangeUnderflow)
```

```uscita
1990-05-17
1990
2026-12-25
true
```

## Sapere quale pulsante ha inviato il form {#form-submitter}
sintassi: form.addEventListener('submit', (evento) => evento.submitter)
cosa: `evento.submitter` è il pulsante che ha causato l’invio, oppure `null` se è partito da codice: serve a un form con più azioni, come «Salva» ed «Elimina».
cerca: submitter pulsante invio submit più pulsanti azione salva elimina requestSubmit name
livello: medio
vedi: dom.form-submit, dom.form-request-submit

`new FormData(form, evento.submitter)` include anche `name` e `value` del pulsante premuto.

```html prepara
<form id="scheda"><input name="nome" value="Anna Bianchi">
<button name="azione" value="salva">Salva</button>
<button name="azione" value="elimina">Elimina</button></form>
```

```js
const form = document.querySelector('#scheda')
form.addEventListener('submit', (evento) => {
  evento.preventDefault()
  console.log(evento.submitter?.value ?? 'nessun pulsante')
})
form.requestSubmit(form.querySelectorAll('button')[1])
form.requestSubmit()
```

```uscita
elimina
nessun pulsante
```

## Mostrare o nascondere una password {#password-mostra}
sintassi: campo.type = campo.type === 'password' ? 'text' : 'password'
cosa: Cambiare il `type` di un campo password in `text` ne mostra il contenuto: il valore e il cursore restano dove sono. Un pulsante con `aria-pressed` dice agli screen reader com’è.
cerca: mostra password occhio nascondi password type text toggle visibilità campo password mostrare
livello: base
vedi: dom.form-valore, dom.aria-espandi

Tieni il campo di tipo `password` finché l’utente non preme il pulsante: i gestori di password lo riconoscono da quel tipo.

```html prepara
<input type="password" id="chiave" value="segreto">
<button id="occhio" type="button" aria-pressed="false">Mostra</button>
```

```js
const campo = document.querySelector('#chiave')
const pulsante = document.querySelector('#occhio')
pulsante.addEventListener('click', () => {
  const visibile = campo.type === 'password'
  campo.type = visibile ? 'text' : 'password'
  pulsante.setAttribute('aria-pressed', visibile)
  pulsante.textContent = visibile ? 'Nascondi' : 'Mostra'
})
pulsante.click()
console.log(campo.type, pulsante.textContent)
```

```uscita
text Nascondi
```
