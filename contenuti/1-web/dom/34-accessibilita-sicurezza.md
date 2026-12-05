---
argomento: accessibilita-sicurezza
titolo: Accessibilità, sicurezza e crittografia nel browser
intro: ARIA, focus e tastiera per widget propri; HTML non fidato, Trusted Types, link e cookie sicuri; numeri casuali, hash e cifratura con Web Crypto.
---

## Segnalare un menu aperto o chiuso {#aria-espandi}
sintassi: pulsante.setAttribute('aria-expanded', 'true')
cosa: `aria-expanded` dice agli screen reader se il pannello controllato dal pulsante è aperto; `aria-controls` indica quale. Aggiornalo insieme a `hidden`.
cerca: aria-expanded aria-controls menu accordion apri chiudi pulsante screen reader pannello accessibilità
livello: base
vedi: dom.details-apri-tutti, dom.attributo-hidden

Per un semplice blocco apribile l’elemento `details` fa tutto da solo.

```html prepara
<button id="menu" aria-expanded="false" aria-controls="voci">Menu</button>
<ul id="voci" hidden><li>Famiglia</li><li>Amici</li></ul>
```

```js
const pulsante = document.querySelector('#menu')
const voci = document.querySelector('#voci')
pulsante.addEventListener('click', () => {
  const aperto = pulsante.getAttribute('aria-expanded') === 'true'
  pulsante.setAttribute('aria-expanded', String(!aperto))
  voci.hidden = aperto
})
pulsante.click()
console.log(pulsante.getAttribute('aria-expanded'), voci.hidden)
pulsante.click()
console.log(pulsante.getAttribute('aria-expanded'), voci.hidden)
```

```uscita
true false
false true
```

## Annunciare un messaggio agli screen reader {#aria-live}
sintassi: <p role="status" aria-live="polite"> + elemento.textContent = testo
cosa: Una regione live viene letta quando il suo testo cambia, senza spostare il focus. `polite` aspetta una pausa, `assertive` interrompe: riservalo agli errori.
cerca: aria-live polite assertive role status alert regione live annuncio screen reader
concetto: web.annuncia-schermo
livello: base
vedi: dom.aria-errore-campo, dom.popover-notifica

La regione deve esistere già nella pagina prima del cambio; svuotala e riempila di nuovo per far leggere due volte lo stesso testo.

```html prepara
<p id="stato" role="status" aria-live="polite"></p>
```

```js
const stato = document.querySelector('#stato')
function annuncia(testo) {
  stato.textContent = ''
  setTimeout(() => { stato.textContent = testo }, 50)
}
annuncia('3 contatti trovati')
await new Promise((risolvi) => setTimeout(risolvi, 100))
console.log(stato.textContent, stato.getAttribute('aria-live'))
```

```uscita
3 contatti trovati polite
```

## Collegare un messaggio d’errore a un campo {#aria-errore-campo}
sintassi: campo.setAttribute('aria-invalid', 'true'); campo.setAttribute('aria-describedby', id)
cosa: `aria-invalid` segnala il campo non valido e `aria-describedby` fa leggere il messaggio quando il campo prende il focus; con `role="alert"` viene letto subito.
cerca: aria-invalid aria-describedby errore campo form validazione messaggio accessibile role alert screen reader
livello: base
vedi: dom.form-custom-validity, dom.aria-live

```html prepara
<label>Email <input id="email" type="email"></label>
<p id="errore-email" role="alert" hidden></p>
```

```js
function mostraErrore(campo, messaggio) {
  const avviso = document.getElementById(`errore-${campo.id}`)
  avviso.textContent = messaggio
  avviso.hidden = false
  campo.setAttribute('aria-invalid', 'true')
  campo.setAttribute('aria-describedby', avviso.id)
}
const email = document.querySelector('#email')
mostraErrore(email, 'Scrivi un indirizzo valido')
console.log(email.getAttribute('aria-invalid'), email.getAttribute('aria-describedby'))
```

```uscita
true errore-email
```

## Segnalare un contenuto in caricamento {#aria-busy}
sintassi: elemento.setAttribute('aria-busy', 'true')
cosa: Mentre una zona si aggiorna segna `aria-busy="true"`: gli screen reader aspettano la fine e leggono il contenuto nuovo in una volta sola.
cerca: aria-busy caricamento aggiornamento lista screen reader attesa fetch accessibilità stato occupato
livello: medio
vedi: dom.aria-live

```html prepara
<ul id="elenco" aria-busy="false"></ul>
```

```js
const elenco = document.querySelector('#elenco')
async function carica() {
  elenco.setAttribute('aria-busy', 'true')
  console.log('occupato:', elenco.ariaBusy)
  const url = 'data:application/json,' + encodeURIComponent('["Anna","Marco"]')
  const nomi = await (await fetch(url)).json()
  elenco.replaceChildren(...nomi.map((nome) => Object.assign(document.createElement('li'), { textContent: nome })))
  elenco.setAttribute('aria-busy', 'false')
  console.log('occupato:', elenco.ariaBusy, elenco.children.length)
}
await carica()
```

```uscita
occupato: true
occupato: false 2
```

## Elencare gli elementi che ricevono il focus {#focus-elenco}
sintassi: contenitore.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')
cosa: Un selettore unico raccoglie ciò che si raggiunge con Tab: serve per la trappola del focus e per sapere dove andare con le frecce.
cerca: focalizzabili focusable selettore tab ordine tastiera elementi interattivi tabindex disabled trappola focus
livello: base
vedi: dom.focus-trap, dom.form-focus

Non considera gli elementi nascosti con CSS: aggiungi un controllo su `offsetParent` se servono solo quelli visibili.

```html prepara
<div id="pannello">
  <a href="/a">Link</a>
  <button>Salva</button>
  <button disabled>Elimina</button>
  <input>
  <div tabindex="0">Zona</div>
  <div tabindex="-1">Solo da codice</div>
</div>
```

```js
const FOCALIZZABILI = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
const elementi = document.querySelector('#pannello').querySelectorAll(FOCALIZZABILI)
console.log(elementi.length, [...elementi].map((elemento) => elemento.tagName))
```

```uscita
4 ["A","BUTTON","INPUT","DIV"]
```

## Muoversi in una barra con le frecce {#tabindex-mobile}
sintassi: elemento.tabIndex = 0 solo sull’elemento corrente, -1 sugli altri
cosa: In una barra di strumenti Tab entra una volta sola: l’elemento attivo ha `tabIndex 0`, gli altri `-1`, e le frecce spostano il focus (tecnica del tabindex mobile).
cerca: roving tabindex tabindex mobile frecce toolbar barra strumenti tastiera widget focus ArrowRight
livello: medio
vedi: dom.key-frecce, dom.focus-elenco

```html prepara
<div id="barra" role="toolbar">
  <button tabindex="0">Grassetto</button>
  <button tabindex="-1">Corsivo</button>
  <button tabindex="-1">Sottolineato</button>
</div>
```

```js
const barra = document.querySelector('#barra')
const bottoni = [...barra.querySelectorAll('button')]
barra.addEventListener('keydown', (evento) => {
  const verso = { ArrowRight: 1, ArrowLeft: -1 }[evento.key]
  if (!verso) return
  const prossimo = bottoni[(bottoni.indexOf(document.activeElement) + verso + bottoni.length) % bottoni.length]
  bottoni.forEach((bottone) => { bottone.tabIndex = bottone === prossimo ? 0 : -1 })
  prossimo.focus()
})
bottoni[0].focus()
bottoni[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
console.log(document.activeElement.textContent, bottoni.map((bottone) => bottone.tabIndex))
```

```uscita
Corsivo [-1,0,-1]
```

## Rendere un elemento qualsiasi usabile da tastiera {#tastiera-pulsante-div}
sintassi: role="button" tabindex="0" + keydown con Invio e Spazio
cosa: Un `div` cliccabile non è raggiungibile con Tab né attivabile con la tastiera: servono `role`, `tabindex="0"` e i tasti Invio e Spazio.
cerca: div cliccabile tastiera Invio Spazio role button tabindex keydown accessibilità pulsante finto
livello: medio
vedi: dom.tastiera-keydown

Il rimedio migliore è usare un vero `button`: ottieni tutto questo gratis.

```html prepara
<div id="aggiungi" role="button" tabindex="0">Aggiungi contatto</div>
```

```js
const bottone = document.querySelector('#aggiungi')
bottone.addEventListener('click', () => console.log('azione'))
bottone.addEventListener('keydown', (evento) => {
  if (evento.key === 'Enter' || evento.key === ' ') {
    evento.preventDefault()
    bottone.click()
  }
})
bottone.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }))
```

```uscita
azione
```

## Collegare un’etichetta a un campo creato in JS {#label-campo}
sintassi: etichetta.htmlFor = campo.id · campo.labels
cosa: Un campo senza etichetta è muto per gli screen reader: imposta `htmlFor` sull’`id` del campo e `campo.labels` elenca le etichette collegate.
cerca: label htmlFor etichetta campo input labels accessibilità creare dinamico nome accessibile
livello: base
vedi: dom.form-valore

Un clic sull’etichetta porta il focus nel campo: vale anche per i campi creati dal codice.

```js
const campo = document.createElement('input')
campo.id = 'telefono'
const etichetta = document.createElement('label')
etichetta.htmlFor = campo.id
etichetta.textContent = 'Telefono'
document.body.append(etichetta, campo)
console.log(campo.labels.length, campo.labels[0].textContent)
```

```uscita
1 Telefono
```

## Inserire HTML non fidato con setHTML {#set-html}
sintassi: elemento.setHTML(testoHtml)
cosa: Come `innerHTML`, ma toglie da solo script, gestori `onclick` e tutto ciò che può eseguire codice: sicuro per l’HTML scritto dagli utenti.
cerca: setHTML Sanitizer API sanificare html XSS innerHTML sicuro script DOMPurify
livello: medio
vedi: dom.inner-html-sicuro, dom.render-escape-html

Dove `setHTML` manca (browser meno recenti) usa una libreria come DOMPurify oppure `textContent`.

```js
const contenitore = document.createElement('div')
contenitore.setHTML('<p onclick="alert(1)">Ciao <b>Anna</b></p><script>alert(2)</script>')
console.log(contenitore.innerHTML)
```

```uscita
<p>Ciao <b>Anna</b></p>
```

## Impedire l’iniezione di HTML con Trusted Types {#trusted-types}
sintassi: trustedTypes.createPolicy(nome, { createHTML })
cosa: Con la direttiva CSP `require-trusted-types-for 'script'` il browser rifiuta le stringhe nei punti pericolosi (`innerHTML`): solo il valore creato da una tua politica passa.
cerca: Trusted Types trustedTypes createPolicy createHTML CSP innerHTML XSS politica sink require-trusted-types-for
livello: avanzato
vedi: dom.set-html, dom.inner-html-sicuro

Concentri il controllo in una sola funzione: più facile da verificare di cento `innerHTML` sparsi nel codice.

```js
const politica = trustedTypes.createPolicy('rubrica', {
  createHTML: (testo) => testo.replaceAll('<', '&lt;').replaceAll('>', '&gt;'),
})
const html = politica.createHTML('<img src=x onerror=alert(1)>')
console.log(trustedTypes.isHTML(html), String(html))
const contenitore = document.createElement('div')
contenitore.innerHTML = html
console.log(contenitore.textContent)
```

```uscita
true &lt;img src=x onerror=alert(1)&gt;
<img src=x onerror=alert(1)>
```

## Aprire un link esterno in sicurezza {#link-esterno-sicuro}
sintassi: <a href target="_blank" rel="noopener noreferrer">
cosa: `noopener` impedisce alla pagina aperta di controllare la tua tramite `window.opener`; `noreferrer` non le dice da dove arrivi. I browser recenti applicano `noopener` da soli.
cerca: noopener noreferrer target _blank window.opener tabnabbing link esterno sicurezza relList nuova scheda
livello: base
vedi: dom.link-esterno, dom.url-sicuro

```js
const link = document.createElement('a')
link.href = 'https://example.com/profilo'
link.target = '_blank'
link.rel = 'noopener noreferrer'
link.textContent = 'Profilo'
console.log(link.relList.contains('noopener'), link.relList.contains('noreferrer'))
```

```uscita
true true
```

## Rifiutare gli indirizzi pericolosi {#url-sicuro}
sintassi: new URL(testo, location.href).protocol
cosa: Un indirizzo `javascript:` in un `href` esegue codice al clic: prima di usare un link scritto da un utente accetta solo i protocolli che conosci.
cerca: url sicuro javascript: protocollo XSS href link utente validazione new URL
livello: medio
vedi: dom.url-valida, dom.link-esterno-sicuro

Un controllo sul testo (`startsWith('http')`) è fragile: maiuscole, spazi e tabulazioni nel protocollo lo ingannano, mentre `URL` li normalizza.

```js
function urlSicuro(testo) {
  try {
    const url = new URL(testo, location.href)
    return ['http:', 'https:', 'mailto:'].includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}
console.log(urlSicuro('https://example.com/pagina'))
console.log(urlSicuro('javascript:alert(1)'))
```

```uscita
https://example.com/pagina
null
```

## Limitare un iframe con sandbox {#iframe-sandbox}
sintassi: iframe.sandbox.add('allow-scripts')
cosa: Un `iframe` con `sandbox` parte senza permessi: niente script, form o accesso ai dati del sito. Aggiungi con `sandbox.add` solo ciò che serve.
cerca: iframe sandbox allow-scripts allow-same-origin contenuto non fidato isolare permessi srcdoc DOMTokenList
livello: medio
vedi: dom.post-message-iframe

Non unire mai `allow-scripts` e `allow-same-origin` per contenuti non fidati: lo script potrebbe togliersi il sandbox.

```js
const cornice = document.createElement('iframe')
cornice.sandbox.add('allow-scripts')
cornice.srcdoc = '<p>Contenuto non fidato</p>'
console.log(cornice.sandbox.value, cornice.sandbox.contains('allow-same-origin'))
```

```uscita
allow-scripts false
```

## Gestire i cookie con Cookie Store {#cookie-store}
sintassi: await cookieStore.set({ name, value, sameSite }) · cookieStore.get(nome)
cosa: Un’alternativa asincrona a `document.cookie`: restituisce oggetti con tutte le proprietà e non ti fa spezzare stringhe a mano. Solo su HTTPS.
cerca: cookieStore cookie Cookie Store API set get delete sameSite secure asincrono
livello: avanzato
vedi: dom.cookie-scrivi, dom.cookie-leggi

I cookie `HttpOnly` non sono visibili da JavaScript con nessuna delle due API. Non è in tutti i browser: controlla `'cookieStore' in window`.

```js
await cookieStore.set({ name: 'tema', value: 'scuro', sameSite: 'lax' })
const cookie = await cookieStore.get('tema')
console.log(cookie.value, cookie.sameSite, cookie.secure)
await cookieStore.delete('tema')
console.log(await cookieStore.get('tema'))
```

```uscita
scuro lax true
null
```

## Creare un identificativo univoco {#uuid-crea}
sintassi: crypto.randomUUID()
cosa: Restituisce un UUID versione 4 (36 caratteri) generato con numeri casuali sicuri: va bene per gli id di record creati nel browser.
cerca: randomUUID uuid identificativo univoco id casuale crypto guid generare
concetto: sicurezza.uuid
livello: base
vedi: dom.random-password

Disponibile solo in contesti sicuri (HTTPS e `localhost`).

```js
const id = crypto.randomUUID()
console.log(id.length, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id))
```

```uscita
36 true
```

## Generare una password o un token casuale {#random-password}
sintassi: crypto.getRandomValues(new Uint8Array(n))
cosa: `getRandomValues` dà byte casuali crittograficamente sicuri, a differenza di `Math.random`. Scarta i valori oltre il limite per non favorire certi caratteri.
cerca: getRandomValues password casuale token generare crypto sicuro Math.random bias alfabeto codice
concetto: sicurezza.token-casuale
livello: medio
vedi: dom.uuid-crea

Il resto della divisione (`byte % lunghezza`) favorisce i primi caratteri: per questo si scartano i byte sopra `limite`.

```js
function passwordCasuale(lunghezza, alfabeto = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789') {
  const limite = 256 - (256 % alfabeto.length)
  let risultato = ''
  while (risultato.length < lunghezza) {
    for (const byte of crypto.getRandomValues(new Uint8Array(lunghezza))) {
      if (byte < limite && risultato.length < lunghezza) risultato += alfabeto[byte % alfabeto.length]
    }
  }
  return risultato
}
const password = passwordCasuale(16)
console.log(password.length, /^[a-zA-Z2-9]+$/.test(password))
```

```uscita
16 true
```

## Calcolare l’impronta SHA-256 di un testo {#crypto-sha256}
sintassi: await crypto.subtle.digest('SHA-256', new TextEncoder().encode(testo))
cosa: Calcola l’impronta del testo: gli stessi dati danno sempre lo stesso risultato, dati diversi un altro. Si scrive di solito in esadecimale.
cerca: SHA-256 hash digest crypto.subtle impronta checksum esadecimale TextEncoder hashing testo
concetto: sicurezza.hash
livello: base
vedi: dom.file-hash

Non usarlo da solo per le password: per quelle serve una derivazione lenta come PBKDF2.

```js
const byte = new TextEncoder().encode('Ciao')
const digest = await crypto.subtle.digest('SHA-256', byte)
const hash = [...new Uint8Array(digest)].map((numero) => numero.toString(16).padStart(2, '0')).join('')
console.log(hash)
```

```uscita
25c73520e69f4bf229811e8e46ffe7d80471544b9bee15ed25044b86be4115ad
```

## Cifrare e decifrare un testo con AES-GCM {#aes-gcm}
sintassi: crypto.subtle.encrypt({ name: 'AES-GCM', iv }, chiave, byte)
cosa: Genera una chiave, un `iv` casuale di 12 byte e cifra: il risultato include un’etichetta di autenticazione di 16 byte, quindi se è manomesso `decrypt` fallisce.
cerca: AES-GCM cifrare decifrare crypto.subtle encrypt decrypt generateKey iv cifratura simmetrica Web Crypto
livello: avanzato
vedi: dom.pbkdf2-chiave, dom.crypto-sha256

Non riusare mai lo stesso `iv` con la stessa chiave: salvalo accanto al testo cifrato.

```js
const chiave = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt'])
const iv = crypto.getRandomValues(new Uint8Array(12))
const byte = new TextEncoder().encode('Chiama Anna alle 15')
const cifrato = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, chiave, byte)
console.log(cifrato.byteLength)
const chiaro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, chiave, cifrato)
console.log(new TextDecoder().decode(chiaro))
```

```uscita
35
Chiama Anna alle 15
```

## Firmare e verificare un messaggio con HMAC {#hmac-firma}
sintassi: crypto.subtle.sign('HMAC', chiave, byte) · crypto.subtle.verify(…)
cosa: Una firma HMAC prova che il messaggio viene da chi conosce il segreto e non è stato modificato; `verify` la controlla in tempo costante.
cerca: HMAC firma sign verify crypto.subtle messaggio autenticazione segreto SHA-256 integrità importKey
livello: avanzato
vedi: dom.crypto-sha256

Il segreto non deve stare nel codice che gira nel browser: l’esempio serve a capire l’API.

```js
const codifica = new TextEncoder()
const algoritmo = { name: 'HMAC', hash: 'SHA-256' }
const chiave = await crypto.subtle.importKey('raw', codifica.encode('segreto'), algoritmo, false, ['sign', 'verify'])
const firma = await crypto.subtle.sign('HMAC', chiave, codifica.encode('ordine=42'))
console.log(firma.byteLength)
console.log(await crypto.subtle.verify('HMAC', chiave, firma, codifica.encode('ordine=42')))
console.log(await crypto.subtle.verify('HMAC', chiave, firma, codifica.encode('ordine=43')))
```

```uscita
32
true
false
```

## Ricavare una chiave da una password con PBKDF2 {#pbkdf2-chiave}
sintassi: crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations, hash }, chiaveBase, bit)
cosa: Trasforma una password in byte adatti a diventare una chiave di cifratura. Un `sale` casuale e molte iterazioni rendono lenti i tentativi a forza bruta.
cerca: PBKDF2 deriveBits deriveKey password chiave derivare sale iterations crypto.subtle KDF hash password
concetto: sicurezza.hash-password
livello: avanzato
vedi: dom.aes-gcm

Salva il sale insieme ai dati cifrati: serve per derivare la stessa chiave in seguito.

```js
const password = new TextEncoder().encode('la mia password')
const sale = crypto.getRandomValues(new Uint8Array(16))
const base = await crypto.subtle.importKey('raw', password, 'PBKDF2', false, ['deriveBits'])
const parametri = { name: 'PBKDF2', salt: sale, iterations: 100000, hash: 'SHA-256' }
const bit = await crypto.subtle.deriveBits(parametri, base, 256)
console.log(bit.byteLength)
```

```uscita
32
```
