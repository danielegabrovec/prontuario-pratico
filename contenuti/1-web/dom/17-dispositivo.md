---
argomento: dispositivo
titolo: Dispositivo, finestra e preferenze
intro: Media query da JavaScript, posizione, notifiche, visibilità della scheda e stato della rete.
---

## Controllare una media query da JavaScript {#match-media}
sintassi: window.matchMedia(queryCss).matches
cosa: Valuta una media query CSS e dice se vale ora: larghezza dello schermo, orientamento, preferenze dell’utente.
cerca: matchMedia media query responsive larghezza orientamento breakpoint css matches
concetto: web.media-query
livello: base
vedi: dom.match-media-cambio, dom.tema-sistema
ex: pl:web-integrazione/web-rif-interfaccia-e-css-dal-dom#8

`matches` è una fotografia di adesso: per seguire i cambiamenti ascolta l’evento `change`.

```js
const larga = matchMedia('(min-width: 1px)')
console.log(larga.matches, larga.media)
console.log(matchMedia('(max-width: 0px)').matches)
```

```uscita
true (min-width: 1px)
false
```

## Reagire al cambio di una media query {#match-media-cambio}
sintassi: mediaQuery.addEventListener('change', (evento) => evento.matches)
cosa: L’oggetto restituito da `matchMedia` avvisa quando la condizione diventa vera o falsa, senza ascoltare ogni ridimensionamento.
cerca: matchMedia change evento MediaQueryList ascoltare cambio preferenza orientamento
livello: base
vedi: dom.match-media, dom.tema-sistema

Nell’esempio l’evento è creato a mano per vederlo senza cambiare le impostazioni del sistema.

```js
const scuro = matchMedia('(prefers-color-scheme: dark)')
scuro.addEventListener('change', (evento) => {
  console.log(evento.matches ? 'tema scuro' : 'tema chiaro')
})
scuro.dispatchEvent(new MediaQueryListEvent('change', { matches: true, media: scuro.media }))
```

```uscita
tema scuro
```

## Seguire il tema chiaro o scuro del sistema {#tema-sistema}
sintassi: matchMedia('(prefers-color-scheme: dark)').matches
cosa: Dice se l’utente ha scelto il tema scuro nel sistema operativo: usalo come valore iniziale del tema della pagina.
cerca: prefers-color-scheme dark mode tema scuro sistema preferenza colori chiaro
concetto: web.tema-scuro
livello: base
uscita: varia
vedi: dom.ricetta-tema-scuro, dom.match-media-cambio

Il risultato dipende dall’impostazione del dispositivo su cui giri l’esempio.

```js
const scuro = matchMedia('(prefers-color-scheme: dark)').matches
document.documentElement.classList.toggle('scuro', scuro)
console.log(scuro ? 'tema scuro' : 'tema chiaro')
```

## Rispettare la preferenza per meno movimento {#movimento-ridotto}
sintassi: matchMedia('(prefers-reduced-motion: reduce)').matches
cosa: Chi soffre di vertigini o distrazione può chiedere al sistema meno animazioni: se è vero, riduci o spegni gli effetti.
cerca: prefers-reduced-motion accessibilità animazioni ridotte movimento riduci vertigini a11y
livello: medio
vedi: dom.element-animate, dom.match-media

```js
const ridotto = matchMedia('(prefers-reduced-motion: reduce)').matches
const durata = ridotto ? 0 : 300
console.log(durata === 0 || durata === 300)
```

```uscita
true
```

## Leggere le dimensioni della finestra {#dimensioni-finestra}
sintassi: window.innerWidth / window.innerHeight / window.devicePixelRatio
cosa: `innerWidth` e `innerHeight` sono le dimensioni in pixel dell’area della pagina; `devicePixelRatio` dice quanti pixel fisici formano un pixel CSS.
cerca: innerWidth innerHeight resize finestra dimensioni viewport devicePixelRatio schermo larghezza
livello: base
vedi: dom.resize-observer, dom.match-media

L’evento `resize` scatta decine di volte durante un trascinamento: limita il lavoro con un timer.

```js
console.log(innerWidth > 0, innerHeight > 0, devicePixelRatio >= 1)
window.addEventListener('resize', () => console.log(`${innerWidth} x ${innerHeight}`))
```

```uscita
true true true
```

## Chiedere la posizione dell’utente {#geolocalizzazione}
sintassi: navigator.geolocation.getCurrentPosition(successo, errore, opzioni)
cosa: Chiede latitudine e longitudine; il browser mostra una richiesta di permesso e la pagina deve usare HTTPS.
cerca: geolocation geolocalizzazione posizione gps latitudine longitudine coordinate getCurrentPosition watchPosition
livello: base
prova: fermo
vedi: dom.notifica
ex: pl:javascript/js-cap13-14-async-canvas#6

Gestisci sempre la funzione di errore: il permesso negato (codice 1) è un caso normale.

```js
navigator.geolocation.getCurrentPosition(
  (posizione) => console.log(posizione.coords.latitude, posizione.coords.longitude),
  (errore) => console.log(errore.code, errore.message),
  { timeout: 10000 },
)
```

## Mostrare una notifica {#notifica}
sintassi: Notification.requestPermission() / new Notification(titolo, opzioni)
cosa: Chiede il permesso all’utente e poi mostra una notifica del sistema; il permesso va chiesto dopo un’azione dell’utente.
cerca: Notification notifiche permesso requestPermission avviso push sistema popup
concetto: web.notifica
livello: medio
prova: fermo
vedi: dom.geolocalizzazione

Per le notifiche a pagina chiusa servono un service worker e le Push API.

```js
const permesso = await Notification.requestPermission()
if (permesso === 'granted') {
  new Notification('Promemoria', { body: 'Chiama Anna alle 15:00' })
}
```

## Sapere se la scheda è visibile {#visibilita-pagina}
sintassi: document.addEventListener('visibilitychange', …) / document.hidden
cosa: `document.hidden` è vero quando la scheda è in secondo piano; metti in pausa timer, video e richieste che non servono.
cerca: visibilitychange hidden visibilityState scheda nascosta background pausa focus tab
livello: medio
uscita: varia
vedi: dom.online-offline

Nell’esempio l’evento è lanciato dal codice: il testo dipende dallo stato della scheda che prova l’esempio.

```js
document.addEventListener('visibilitychange', () => {
  console.log(document.hidden ? 'scheda nascosta' : 'scheda visibile')
})
document.dispatchEvent(new Event('visibilitychange'))
```

## Sapere se il dispositivo è online {#online-offline}
sintassi: navigator.onLine / window.addEventListener('offline', …)
cosa: `onLine` è `false` quando il dispositivo non ha rete; gli eventi `online` e `offline` avvisano del cambiamento.
cerca: online offline navigator.onLine connessione rete assente evento stato rete
livello: base
vedi: dom.fetch-errore-rete, dom.visibilita-pagina

`onLine` vero non garantisce che il server risponda: gestisci comunque gli errori di `fetch`.

```js
window.addEventListener('offline', () => console.log('senza rete'))
window.addEventListener('online', () => console.log('di nuovo in rete'))
window.dispatchEvent(new Event('offline'))
window.dispatchEvent(new Event('online'))
console.log(typeof navigator.onLine)
```

```uscita
senza rete
di nuovo in rete
boolean
```

## Leggere la lingua del browser {#lingua-browser}
sintassi: navigator.language / navigator.languages
cosa: `language` è la lingua preferita dell’utente (per esempio `it-IT`); `languages` è l’elenco in ordine di preferenza.
cerca: navigator.language languages lingua locale internazionalizzazione Intl localizzazione
livello: base
uscita: varia

Passa la lingua a `Intl.NumberFormat` e `Intl.DateTimeFormat` per formattare numeri e date come li aspetta l’utente.

```js
const formato = new Intl.NumberFormat(navigator.language)
console.log(navigator.language, formato.format(1234.5))
```

## Mostrare un elemento a schermo intero {#schermo-intero}
sintassi: elemento.requestFullscreen() / document.exitFullscreen()
cosa: Porta un elemento, di solito un video o un canvas, a schermo intero; funziona solo dopo un gesto dell’utente.
cerca: fullscreen requestFullscreen exitFullscreen schermo intero video gioco fullscreenchange
livello: medio
prova: fermo
vedi: dom.video-controllo

L’utente esce sempre con il tasto `Esc`: ascolta `fullscreenchange` per aggiornare l’interfaccia.

```js
document.querySelector('#schermo-intero').addEventListener('click', async () => {
  if (document.fullscreenElement) await document.exitFullscreen()
  else await document.querySelector('#video').requestFullscreen()
})
```

## Tenere lo schermo acceso {#wake-lock}
sintassi: await navigator.wakeLock.request('screen')
cosa: Chiede al dispositivo di non spegnere lo schermo, per esempio durante una ricetta o una presentazione.
cerca: wakeLock screen schermo acceso sleep standby non spegnere request release
livello: avanzato
prova: fermo
vedi: dom.visibilita-pagina

Il blocco viene rilasciato quando la scheda va in secondo piano: richiedilo di nuovo a `visibilitychange`.

```js
const blocco = await navigator.wakeLock.request('screen')
console.log(blocco.released)
await blocco.release()
```

## Aprire una finestra o una scheda dal codice {#window-open}
sintassi: window.open(indirizzo, destinazione, caratteristiche)
cosa: Apre una nuova scheda o una finestra con le misure date e restituisce il suo oggetto `window`, oppure `null` se il browser blocca il popup.
cerca: window.open popup nuova finestra nuova scheda blocco popup opener close finestra secondaria
concetto: web.finestra
livello: medio
uscita: varia
vedi: dom.link-esterno, dom.post-message-iframe

Si apre solo in risposta a un click dell’utente: fuori da un gesto il blocco popup la impedisce. Con `noopener` il risultato è sempre `null`.

```js
const finestra = window.open('about:blank', '_blank', 'popup,width=400,height=300')
console.log(finestra ? 'aperta' : 'bloccata dal browser')
finestra?.close()
```
