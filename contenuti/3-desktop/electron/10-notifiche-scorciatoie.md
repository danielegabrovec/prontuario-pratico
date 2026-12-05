---
argomento: notifiche-scorciatoie
titolo: Notifiche, scorciatoie e sistema
intro: Notifiche di sistema, scorciatoie da tastiera e informazioni sullo stato del computer.
---

## Mostrare una notifica di sistema {#notifica-mostra}
sintassi: new Notification({ title, body }).show()
cosa: Fa comparire una notifica nel centro notifiche del sistema operativo, anche quando l’app è in secondo piano.
cerca: Notification notifica sistema toast avviso body title show isSupported centro notifiche
concetto: web.notifica
livello: base
vedi: electron.notifica-click, tauri.notifica-ts

Dal processo principale usa il modulo `Notification` di Electron; `Notification.isSupported()` dice se il sistema le gestisce.

```js
// main.js
const { app, Notification } = require('electron')

app.whenReady().then(() => {
  if (Notification.isSupported()) {
    new Notification({
      title: 'Rubrica',
      body: 'Compleanno di Anna Bianchi oggi',
    }).show()
  }
})
```

## Reagire al clic sulla notifica {#notifica-click}
sintassi: notifica.on('click', funzione)
cosa: L’evento `click` parte quando l’utente tocca la notifica: di solito si mostra e si porta in primo piano la finestra.
cerca: notification click evento close failed show finestra focus notifica cliccata azione
livello: medio
vedi: electron.notifica-mostra

Tieni un riferimento alla notifica finché serve: se viene raccolta dal garbage collector, gli eventi non arrivano.

```js
// main.js
const { app, BrowserWindow, Notification } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600, show: false })
  const notifica = new Notification({ title: 'Rubrica', body: '3 nuovi contatti' })
  notifica.on('click', () => {
    finestra.show()
    finestra.focus()
  })
  notifica.show()
})
```

## Mostrare una notifica dalla pagina {#notifica-renderer}
sintassi: new Notification(titolo, { body })
cosa: La pagina può usare la Web Notification API standard; Electron la mostra come notifica di sistema.
cerca: Notification web API renderer requestPermission pagina browser notifica html onclick
concetto: web.notifica
livello: base
vedi: electron.notifica-mostra

Con la sandbox attiva è il modo più semplice: niente IPC. Per notifiche con più controllo usa il processo principale.

```js
// renderer.js (nella pagina)
new Notification('Rubrica', {
  body: 'Salvato contatto Marco Conti',
}).onclick = () => {
  console.log('Notifica aperta')
}
```

## Registrare una scorciatoia globale {#global-shortcut}
sintassi: globalShortcut.register(accelerator, funzione)
cosa: Collega una combinazione di tasti che funziona anche quando l’app non ha il focus; restituisce `false` se è già occupata.
cerca: globalShortcut register scorciatoia globale hotkey tasti sistema isRegistered focus background
concetto: web.scorciatoia-globale
livello: medio
vedi: electron.shortcut-unregister, electron.accelerator, tauri.scorciatoia-ts

Funziona solo dopo `whenReady`. Un’altra app può avere già preso quella combinazione: controlla il valore restituito.

```js
// main.js
const { app, globalShortcut } = require('electron')

app.whenReady().then(() => {
  const ok = globalShortcut.register('CommandOrControl+Shift+K', () => {
    console.log('Apri la ricerca rapida')
  })
  console.log(ok ? 'Registrata' : 'Combinazione già in uso')
})
```

## Liberare le scorciatoie all’uscita {#shortcut-unregister}
sintassi: globalShortcut.unregisterAll()
cosa: Rimuove tutte le scorciatoie globali dell’app; si fa nell’evento `will-quit`.
cerca: unregister unregisterAll will-quit pulizia scorciatoia globale rilasciare uscita
livello: medio
vedi: electron.global-shortcut

La documentazione indica di liberarle in `will-quit`: così la combinazione torna subito agli altri programmi.

```js
// main.js
const { app, globalShortcut } = require('electron')

app.whenReady().then(() => {
  globalShortcut.register('CommandOrControl+Alt+R', () => console.log('Registra'))
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})
```

## Scrivere un accelerator {#accelerator}
sintassi: 'CommandOrControl+Shift+K'
cosa: Una combinazione si scrive come testo: modificatori e tasto uniti da `+`, valida per menu e scorciatoie globali.
cerca: accelerator sintassi modificatori CommandOrControl Alt Shift Super Plus F1 tasti combinazione Space
livello: base
vedi: electron.menu-accelerator, electron.global-shortcut

I modificatori più usati sono `CommandOrControl`, `Alt` e `Shift`. Tra i tasti ci sono lettere, cifre, `F1`…`F24`, `Space`, `Tab`, `Up` e `Escape`.

```js
// main.js
const { app, globalShortcut } = require('electron')

app.whenReady().then(() => {
  globalShortcut.register('CommandOrControl+Shift+K', () => {})
  globalShortcut.register('Alt+Space', () => {})
  globalShortcut.register('F9', () => {})
  console.log(globalShortcut.isRegistered('Alt+Space'))
})
```

## Intercettare un tasto nella finestra {#before-input-event}
sintassi: webContents.on('before-input-event', funzione)
cosa: Vede ogni tasto premuto nella finestra prima della pagina e può bloccarlo con `preventDefault()`.
cerca: before-input-event tasto premuto keyDown input control key scorciatoia locale intercettare tastiera
livello: avanzato
vedi: electron.menu-accelerator

Meglio una voce di menu con `accelerator` per le scorciatoie normali; questo evento serve per i casi particolari.

```js
// main.js
const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 800, height: 600 })
  finestra.webContents.on('before-input-event', (evento, input) => {
    if (input.type === 'keyDown' && input.control && input.key === 'k') {
      evento.preventDefault()
      console.log('Ctrl+K intercettato')
    }
  })
})
```

## Reagire a sospensione e blocco dello schermo {#power-monitor}
sintassi: powerMonitor.on('suspend', funzione)
cosa: Avvisa quando il computer va in sospensione, ne esce o si blocca lo schermo: utile per fermare timer e sincronizzazioni.
cerca: powerMonitor suspend resume lock-screen unlock-screen batteria sospensione risparmio energia
livello: avanzato

Va usato solo dopo `whenReady`. Con `powerMonitor.isOnBatteryPower()` sai se il portatile è a batteria.

```js
// main.js
const { app, powerMonitor } = require('electron')

app.whenReady().then(() => {
  powerMonitor.on('suspend', () => console.log('Sospensione: fermo la sincronizzazione'))
  powerMonitor.on('resume', () => console.log('Ripresa: riprendo'))
  powerMonitor.on('lock-screen', () => console.log('Schermo bloccato'))
})
```

## Sapere se il sistema usa il tema scuro {#native-theme}
sintassi: nativeTheme.shouldUseDarkColors
cosa: Dice se il sistema usa il tema scuro; l’evento `updated` avvisa quando l’utente lo cambia.
cerca: nativeTheme dark mode tema scuro chiaro themeSource shouldUseDarkColors prefers-color-scheme sistema
concetto: web.tema-scuro
livello: medio
vedi: electron.ricetta-tema, dom.tema-sistema

Con `nativeTheme.themeSource = 'dark'` forzi il tema; `'system'` torna a seguire il sistema.

```js
// main.js
const { app, nativeTheme } = require('electron')

app.whenReady().then(() => {
  console.log(nativeTheme.shouldUseDarkColors ? 'Tema scuro' : 'Tema chiaro')
  nativeTheme.on('updated', () => {
    console.log('Il tema è cambiato')
  })
})
```

## Aggiungere pulsanti a una notifica {#notifica-azioni}
sintassi: new Notification({ actions: [{ type: 'button', text }] })
cosa: La notifica può avere pulsanti (per esempio «Rispondi» o «Posticipa»); l’evento `action` dice quale è stato premuto con `actionIndex`.
cerca: Notification actions button pulsanti notifica azione actionIndex closeButtonText icon posticipa
livello: base
vedi: electron.notifica-click

I pulsanti compaiono su macOS e Windows. Su Linux dipendono dal server delle notifiche: non contarci per funzioni essenziali.

```js
// main.js
const { app, Notification } = require('electron')

app.whenReady().then(() => {
  const notifica = new Notification({
    title: 'Compleanno',
    body: 'Anna Bianchi compie gli anni oggi',
    actions: [{ type: 'button', text: 'Scrivi un messaggio' }, { type: 'button', text: 'Più tardi' }],
  })
  notifica.on('action', (dettagli) => console.log('Premuto il pulsante', dettagli.actionIndex))
  notifica.show()
})
```

## Rispondere dalla notifica {#notifica-risposta}
sintassi: new Notification({ hasReply: true, replyPlaceholder })
cosa: Con `hasReply` la notifica ha un campo di testo: quello che l’utente scrive arriva all’evento `reply`, come in un’app di messaggi.
cerca: Notification hasReply replyPlaceholder reply risposta rapida campo testo chat messaggio inline macos
livello: medio
vedi: electron.notifica-azioni

La risposta in linea è supportata su macOS. Altrove l’evento `reply` non arriva: apri la finestra come ripiego.

```js
// main.js
const { app, Notification } = require('electron')

app.whenReady().then(() => {
  const notifica = new Notification({
    title: 'Marco Conti',
    body: 'Ci vediamo domani?',
    hasReply: true,
    replyPlaceholder: 'Scrivi una risposta',
  })
  notifica.on('reply', (dettagli) => console.log('Risposta:', dettagli.reply))
  notifica.show()
})
```

## Rendere una notifica silenziosa o urgente {#notifica-silenziosa}
sintassi: new Notification({ silent, urgency, timeoutType })
cosa: `silent` toglie il suono; `urgency` (`low`, `normal`, `critical`) cambia l’importanza su Linux; `timeoutType: 'never'` la lascia visibile finché non la chiudi.
cerca: Notification silent urgency critical low timeoutType never sound suono silenziosa persistente importanza
livello: base
vedi: electron.notifica-mostra

Non abusare di `critical` e `never`: le notifiche che non si possono ignorare spingono l’utente a disinstallare l’app.

```js
// main.js
const { app, Notification } = require('electron')

app.whenReady().then(() => {
  new Notification({ title: 'Sincronizzato', body: '8 contatti aggiornati', silent: true }).show()
  new Notification({
    title: 'Batteria quasi scarica',
    body: 'Salva il lavoro',
    urgency: 'critical',
    timeoutType: 'never',
  }).show()
})
```

## Chiudere una notifica e sapere perché si è chiusa {#notifica-chiusura}
sintassi: notifica.close() / notifica.on('close', (dettagli) => …)
cosa: `close()` ritira una notifica ancora visibile; l’evento `close` spiega il motivo: `userCanceled`, `timedOut` o `applicationHidden`.
cerca: Notification close evento chiusa motivo reason userCanceled timedOut ritirare rimuovere id sostituire
livello: medio
vedi: electron.notifica-click

Un `id` uguale sostituisce la notifica precedente invece di impilarne una nuova: comodo per avanzamenti e contatori.

```js
// main.js
const { app, Notification } = require('electron')

app.whenReady().then(() => {
  const notifica = new Notification({ id: 'sync', title: 'Sincronizzazione', body: 'In corso…' })
  notifica.on('close', (dettagli) => console.log('Chiusa, motivo:', dettagli.reason))
  notifica.show()
  setTimeout(() => notifica.close(), 4000)
})
```

## Registrare più scorciatoie globali insieme {#global-shortcut-piu}
sintassi: globalShortcut.registerAll([accelerator, …], funzione)
cosa: Collega la stessa azione a più combinazioni; `unregister` ne toglie una e `isRegistered` controlla se è attiva.
cerca: globalShortcut registerAll unregister isRegistered più combinazioni alias scorciatoie multiple tastiera media
concetto: web.scorciatoia-globale
livello: medio
vedi: electron.global-shortcut, electron.shortcut-unregister

Per aggiornare una scorciatoia (per esempio dalle impostazioni) togli la vecchia con `unregister` e registra la nuova.

```js
// main.js
const { app, globalShortcut } = require('electron')

app.whenReady().then(() => {
  globalShortcut.registerAll(['CommandOrControl+Shift+K', 'F10'], () => {
    console.log('Ricerca rapida')
  })
  console.log(globalShortcut.isRegistered('F10'))
  globalShortcut.unregister('F10')
  console.log(globalShortcut.isRegistered('F10'))
})
```
