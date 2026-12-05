---
argomento: permessi-dispositivo
titolo: Permessi, sensori e hardware del dispositivo
intro: Permissions API, notifiche, posizione, vibrazione, orientamento, camera e microfono, rete, controller di gioco e voce.
---

## Controllare lo stato di un permesso {#permessi-query}
sintassi: await navigator.permissions.query({ name: 'geolocation' })
cosa: Restituisce lo stato (`granted`, `denied` o `prompt`) senza mostrare la richiesta all’utente; l’evento `change` avvisa se lo modifica dalle impostazioni.
cerca: Permissions API query permesso stato granted denied prompt geolocation camera microphone notifications
livello: base
vedi: dom.geolocalizzazione, dom.notifica-permesso

Non tutti i nomi sono accettati da ogni browser: racchiudi la chiamata in un `try/catch`.

```js
const stato = await navigator.permissions.query({ name: 'geolocation' })
console.log(['granted', 'denied', 'prompt'].includes(stato.state))
stato.addEventListener('change', () => console.log('permesso cambiato:', stato.state))
```

```uscita
true
```

## Chiedere il permesso per le notifiche {#notifica-permesso}
sintassi: Notification.permission / await Notification.requestPermission()
cosa: `permission` vale `default` finché non hai chiesto, poi `granted` o `denied`. Chiedilo da un pulsante, con una spiegazione: la richiesta a freddo viene quasi sempre rifiutata.
cerca: Notification permission requestPermission default granted denied notifiche chiedere permesso pulsante
livello: base
vedi: dom.notifica, dom.permessi-query

Se l’utente rifiuta (`denied`) non puoi chiedere di nuovo: gli suggerisci di cambiarlo dalle impostazioni del sito.

```html prepara
<button id="attiva">Attiva le notifiche</button>
```

```js
const pulsante = document.querySelector('#attiva')
pulsante.hidden = Notification.permission !== 'default'
pulsante.addEventListener('click', async () => {
  const permesso = await Notification.requestPermission()
  console.log('permesso:', permesso)
  pulsante.hidden = true
})
console.log(typeof Notification.permission)
```

```uscita
string
```

## Mostrare una notifica con pulsanti e dati {#notifica-azioni}
sintassi: registrazione.showNotification(titolo, { body, tag, actions, data })
cosa: Dal service worker le notifiche accettano `actions` (pulsanti), `tag` (sostituisce la precedente con lo stesso tag) e `data`; il clic arriva all’evento `notificationclick`.
cerca: showNotification actions tag requireInteraction notificationclick notifica pulsanti service worker dati
livello: avanzato
prova: doc
vedi: dom.notifica, dom.sw-registra

Chrome per Android mostra le notifiche solo da `showNotification`, non da `new Notification`.

```js
const registrazione = await navigator.serviceWorker.ready
await registrazione.showNotification('Promemoria', {
  body: 'Chiama Anna alle 15:00',
  tag: 'promemoria-anna',
  requireInteraction: true,
  actions: [{ action: 'posticipa', title: 'Posticipa' }, { action: 'fatto', title: 'Fatto' }],
  data: { contattoId: 1 },
})
```

## Seguire la posizione mentre l’utente si muove {#geo-segui}
sintassi: const id = navigator.geolocation.watchPosition(successo, errore, opzioni)
cosa: `watchPosition` richiama la funzione a ogni spostamento; `clearWatch(id)` smette. Con `enableHighAccuracy` usa il GPS, a costo di più batteria.
cerca: watchPosition clearWatch geolocation posizione continua GPS enableHighAccuracy maximumAge errore codice
livello: base
prova: doc
vedi: dom.geolocalizzazione, dom.geo-distanza

Nell’errore `code` vale 1 (permesso negato), 2 (posizione non disponibile) o 3 (tempo scaduto).

```js
const id = navigator.geolocation.watchPosition(
  (posizione) => {
    const { latitude, longitude, accuracy } = posizione.coords
    console.log(latitude, longitude, `±${Math.round(accuracy)} m`)
  },
  (errore) => console.log(errore.code === errore.PERMISSION_DENIED ? 'permesso negato' : errore.message),
  { enableHighAccuracy: true, maximumAge: 10000 },
)
document.querySelector('#ferma').addEventListener('click', () => navigator.geolocation.clearWatch(id))
```

## Calcolare la distanza tra due coordinate {#geo-distanza}
sintassi: formula dell’emisenoverso (haversine)
cosa: Con latitudine e longitudine in gradi calcola la distanza in linea d’aria sulla sfera terrestre (raggio medio 6371 km).
cerca: distanza coordinate haversine latitudine longitudine chilometri geolocalizzazione vicino luoghi
livello: base
vedi: dom.geolocalizzazione, dom.geo-segui

Il risultato è in linea d’aria: per una strada serve un servizio di percorsi.

```js
function distanzaKm(a, b) {
  const rad = (gradi) => (gradi * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLon = rad(b.lon - a.lon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}
const milano = { lat: 45.4642, lon: 9.19 }
const roma = { lat: 41.9028, lon: 12.4964 }
console.log(Math.round(distanzaKm(milano, roma)), 'km')
```

```uscita
477 km
```

## Far vibrare il dispositivo {#vibrazione}
sintassi: navigator.vibrate(durata) / navigator.vibrate([vibra, pausa, vibra])
cosa: Un numero fa vibrare per quei millisecondi; un array alterna vibrazione e pausa. `vibrate(0)` ferma. Restituisce `false` se non supportata.
cerca: vibrate vibrazione vibra telefono haptic feedback pattern millisecondi navigator mobile
livello: base
prova: doc
vedi: dom.wake-lock

Funziona solo su alcuni telefoni Android (Chrome) e dopo un gesto dell’utente; su computer e Safari non fa niente.

```js
document.querySelector('#conferma').addEventListener('click', () => {
  const eseguita = navigator.vibrate([100, 50, 100])
  console.log(eseguita ? 'vibrazione' : 'non supportata')
})
```

## Leggere l’orientamento dello schermo {#schermo-orientamento}
sintassi: screen.orientation.type / screen.orientation.angle
cosa: `type` vale `portrait-primary`, `landscape-primary` e simili; `angle` è la rotazione in gradi; l’evento `change` avvisa quando l’utente ruota il dispositivo.
cerca: screen.orientation orientamento portrait landscape rotazione schermo angle change lock verticale
livello: base
vedi: dom.match-media, dom.dimensioni-finestra

Per sola presentazione la media query `(orientation: landscape)` è più semplice; `lock()` funziona solo a schermo intero.

```js
const orientamento = screen.orientation
console.log(orientamento.type, orientamento.angle)
orientamento.addEventListener('change', () => console.log('ora è', orientamento.type))
console.log(matchMedia('(orientation: landscape)').matches)
```

```uscita
landscape-primary 0
true
```

## Leggere inclinazione e movimento del telefono {#device-orientation}
sintassi: window.addEventListener('deviceorientation', (evento) => evento.alpha)
cosa: Fornisce gli angoli `alpha`, `beta` e `gamma` del giroscopio; su iPhone bisogna prima chiamare `DeviceOrientationEvent.requestPermission()` da un gesto.
cerca: deviceorientation devicemotion giroscopio accelerometro alpha beta gamma inclinazione requestPermission iOS
livello: avanzato
vedi: dom.schermo-orientamento

Sui computer senza sensori i valori sono `null` o l’evento non arriva: prevedi un’alternativa con mouse o tastiera.

```html prepara
<button id="sensore">Attiva il sensore</button>
```

```js
async function avvia() {
  if (typeof DeviceOrientationEvent.requestPermission === 'function') {
    const esito = await DeviceOrientationEvent.requestPermission()
    if (esito !== 'granted') return
  }
  window.addEventListener('deviceorientation', (evento) => {
    console.log(Math.round(evento.alpha), Math.round(evento.beta), Math.round(evento.gamma))
  })
}
document.querySelector('#sensore').addEventListener('click', avvia)
console.log('ondeviceorientation' in window)
```

```uscita
true
```

## Accendere la fotocamera e mostrare l’anteprima {#camera-avvia}
sintassi: await navigator.mediaDevices.getUserMedia({ video: true })
cosa: Chiede il permesso e restituisce un `MediaStream`: assegnalo a `srcObject` di un `video`. Per spegnere la camera ferma ogni traccia con `stop()`.
cerca: getUserMedia fotocamera webcam camera video srcObject MediaStream permesso stop tracce NotAllowedError
livello: base
prova: doc
vedi: dom.dispositivi-elenca, dom.video-controllo

Gli errori più comuni: `NotAllowedError` (permesso negato) e `NotFoundError` (nessun dispositivo).

```html prepara
<video id="anteprima" autoplay playsinline muted></video>
```

```js
try {
  const flusso = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
  document.querySelector('#anteprima').srcObject = flusso
  document.querySelector('#spegni').onclick = () => flusso.getTracks().forEach((traccia) => traccia.stop())
} catch (errore) {
  console.log(errore.name)
}
```

## Registrare l’audio del microfono {#microfono-registra}
sintassi: new MediaRecorder(flusso) · registratore.start() / stop()
cosa: `MediaRecorder` raccoglie l’audio in pezzi (`dataavailable`); alla fine li unisci in un `Blob` da riascoltare o inviare.
cerca: MediaRecorder microfono registrare audio dataavailable Blob stop start getUserMedia registratore vocale
livello: medio
prova: doc
vedi: dom.camera-avvia, dom.media-recorder-tipi

```js
const flusso = await navigator.mediaDevices.getUserMedia({ audio: true })
const registratore = new MediaRecorder(flusso)
const pezzi = []
registratore.addEventListener('dataavailable', (evento) => pezzi.push(evento.data))
registratore.addEventListener('stop', () => {
  const audio = new Blob(pezzi, { type: registratore.mimeType })
  document.querySelector('audio').src = URL.createObjectURL(audio)
  flusso.getTracks().forEach((traccia) => traccia.stop())
})
registratore.start()
setTimeout(() => registratore.stop(), 5000)
```

## Elencare camere e microfoni {#dispositivi-elenca}
sintassi: await navigator.mediaDevices.enumerateDevices()
cosa: Restituisce i dispositivi audio e video con `kind` (`videoinput`, `audioinput`, `audiooutput`); senza permesso le etichette (`label`) sono vuote.
cerca: enumerateDevices dispositivi camere microfoni videoinput audioinput devicechange deviceId scelta
livello: base
vedi: dom.camera-avvia

Passa il `deviceId` scelto a `getUserMedia({ video: { deviceId } })` per usare una camera precisa.

```js
const dispositivi = await navigator.mediaDevices.enumerateDevices()
console.log(Array.isArray(dispositivi))
const camere = dispositivi.filter((dispositivo) => dispositivo.kind === 'videoinput')
console.log(camere.length >= 0, typeof navigator.mediaDevices.getUserMedia)
```

```uscita
true
true function
```

## Sapere quali formati può registrare il browser {#media-recorder-tipi}
sintassi: MediaRecorder.isTypeSupported(tipo)
cosa: Restituisce `true` se il browser sa registrare quel formato: WebM quasi ovunque, MP4 solo in alcuni browser.
cerca: MediaRecorder isTypeSupported mimeType webm mp4 formato audio video codec registrazione supporto
livello: medio
vedi: dom.microfono-registra

```js
for (const tipo of ['audio/webm', 'video/webm;codecs=vp9', 'video/x-inventato']) {
  console.log(tipo, MediaRecorder.isTypeSupported(tipo))
}
```

```uscita
audio/webm true
video/webm;codecs=vp9 true
video/x-inventato false
```

## Leggere rete e risorse del dispositivo {#rete-connessione}
sintassi: navigator.connection.effectiveType / navigator.hardwareConcurrency
cosa: `connection` dice il tipo di rete (`4g`, `3g`), la velocità stimata e se l’utente ha attivato il risparmio dati; `hardwareConcurrency` conta i processori logici.
cerca: navigator.connection effectiveType saveData downlink hardwareConcurrency rete lenta risparmio dati core
livello: medio
vedi: dom.online-offline

`connection` esiste solo nei browser Chromium: controlla che non sia `undefined`.

```js
const connessione = navigator.connection
if (connessione) {
  console.log(typeof connessione.effectiveType, typeof connessione.saveData, typeof connessione.downlink)
}
console.log(navigator.hardwareConcurrency > 0)
```

```uscita
string boolean number
true
```

## Riconoscere un dispositivo con il tocco {#touch-supporto}
sintassi: navigator.maxTouchPoints / matchMedia('(pointer: coarse)')
cosa: `maxTouchPoints` conta i punti di tocco; le media query `pointer` e `hover` dicono come è fatto il puntatore principale: più affidabili dello user agent.
cerca: touch tocco schermo tattile maxTouchPoints pointer coarse hover mobile rilevare dispositivo
livello: medio
uscita: varia
vedi: dom.match-media

Un portatile può avere insieme mouse e schermo tattile: non scegliere per l’uno o per l’altro, supporta entrambi.

```js
console.log('tocco:', navigator.maxTouchPoints > 0)
console.log('puntatore grosso:', matchMedia('(pointer: coarse)').matches)
console.log('hover:', matchMedia('(hover: hover)').matches)
```

## Leggere piattaforma e tipo di dispositivo {#user-agent-data}
sintassi: navigator.userAgentData.mobile / getHighEntropyValues([…])
cosa: Le Client Hints danno `mobile` e `platform` in modo pulito; per dettagli come la versione chiedi `getHighEntropyValues`. Esistono solo in Chromium.
cerca: userAgentData client hints piattaforma mobile platform user agent getHighEntropyValues rilevare sistema
livello: medio
vedi: dom.touch-supporto, dom.lingua-browser

Meglio verificare la funzione che serve (feature detection) che indovinare il browser dal nome.

```js
const dati = navigator.userAgentData
if (dati) {
  console.log(typeof dati.mobile, typeof dati.platform)
  const alti = await dati.getHighEntropyValues(['platformVersion'])
  console.log(typeof alti.platformVersion)
}
```

```uscita
boolean string
string
```

## Leggere un controller di gioco {#gamepad}
sintassi: navigator.getGamepads() / evento gamepadconnected
cosa: I controller compaiono dopo che l’utente preme un tasto; leggi `axes` (stick, da -1 a 1) e `buttons` a ogni fotogramma, perché non ci sono eventi per i pulsanti.
cerca: Gamepad API controller joystick gamepadconnected getGamepads axes buttons gioco pad
livello: avanzato
vedi: dom.raf

```js
window.addEventListener('gamepadconnected', (evento) => console.log('collegato:', evento.gamepad.id))
function leggi() {
  const controller = [...navigator.getGamepads()].find(Boolean)
  if (!controller) return 'nessun controller'
  return `asse X ${controller.axes[0].toFixed(2)}, pulsante A ${controller.buttons[0].pressed}`
}
console.log(leggi())
```

```uscita
nessun controller
```

## Far leggere un testo ad alta voce {#sintesi-vocale}
sintassi: speechSynthesis.speak(new SpeechSynthesisUtterance(testo))
cosa: La sintesi vocale legge un testo con una voce del sistema: scegli lingua (`lang`), velocità (`rate`) e tono (`pitch`). `getVoices()` elenca le voci.
cerca: speechSynthesis SpeechSynthesisUtterance text to speech voce leggere alta voce lang rate
livello: medio
vedi: dom.lingua-browser

L’elenco delle voci può arrivare in ritardo: ascolta `speechSynthesis.onvoiceschanged`.

```js
const frase = new SpeechSynthesisUtterance('Ciao Anna, hai un appuntamento alle tre')
frase.lang = 'it-IT'
frase.rate = 1
speechSynthesis.speak(frase)
console.log(typeof speechSynthesis.getVoices().length)
```

## Preparare la pagina prima di stamparla {#stampa-eventi}
sintassi: window.print() / eventi beforeprint e afterprint
cosa: `print()` apre la finestra di stampa; `beforeprint` e `afterprint` permettono di mostrare o nascondere parti della pagina solo per la stampa.
cerca: print stampa beforeprint afterprint window.print stampare pagina pdf media print preparare
concetto: web.stampa
livello: base
vedi: dom.match-media

Per cambiare l’aspetto in stampa il CSS `@media print` è quasi sempre sufficiente.

```js
window.addEventListener('beforeprint', () => document.body.classList.add('in-stampa'))
window.addEventListener('afterprint', () => document.body.classList.remove('in-stampa'))
window.dispatchEvent(new Event('beforeprint'))
console.log(document.body.classList.contains('in-stampa'))
window.dispatchEvent(new Event('afterprint'))
console.log(document.body.classList.contains('in-stampa'))
```

```uscita
true
false
```
