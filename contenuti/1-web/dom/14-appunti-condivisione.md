---
argomento: appunti-condivisione
titolo: Appunti e condivisione
intro: Copiare e incollare con la Clipboard API e condividere con il menu del sistema.
---

## Copiare un testo negli appunti {#appunti-scrivi}
sintassi: await navigator.clipboard.writeText(testo)
cosa: Scrive un testo negli appunti del sistema; serve una pagina sicura (HTTPS) e va chiamata dopo un’azione dell’utente, come un click.
cerca: clipboard writeText copiare appunti copy incolla navigator permesso click
concetto: web.copia-appunti
livello: base
prova: fermo
vedi: dom.appunti-leggi, dom.ricetta-copia-appunti
ex: rp:js/15#8

Senza permesso la promessa viene rifiutata: gestisci l’errore con `try/catch`.

```js
const pulsante = document.querySelector('#copia')
pulsante.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('anna@example.com')
    console.log('Copiato')
  } catch {
    console.log('Copia non riuscita')
  }
})
```

## Leggere il testo dagli appunti {#appunti-leggi}
sintassi: await navigator.clipboard.readText()
cosa: Legge il testo copiato dall’utente; il browser chiede un permesso esplicito e la pagina deve avere il focus.
cerca: clipboard readText incollare leggere appunti paste permesso
livello: base
prova: fermo
vedi: dom.appunti-scrivi

Per intercettare un normale incolla dell’utente usa l’evento `paste`: non chiede permessi.

```js
document.querySelector('#incolla').addEventListener('click', async () => {
  const testo = await navigator.clipboard.readText()
  console.log(`Incollato: ${testo}`)
})
```

## Copiare un’immagine negli appunti {#appunti-immagine}
sintassi: navigator.clipboard.write([new ClipboardItem({ tipo: blob })])
cosa: Per immagini e altri dati non testuali crea un `ClipboardItem` che associa il tipo MIME a un `Blob`.
cerca: ClipboardItem write immagine png blob copiare appunti clipboard binario
livello: avanzato
prova: fermo
vedi: dom.appunti-scrivi

Browser diversi accettano tipi diversi: `image/png` è il più supportato.

```js
const risposta = await fetch('/logo.png')
const blob = await risposta.blob()
await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })])
```

## Intercettare la copia dell’utente {#appunti-evento-copy}
sintassi: document.addEventListener('copy', (evento) => evento.clipboardData.setData(tipo, testo))
cosa: Gli eventi `copy`, `cut` e `paste` non chiedono permessi: puoi cambiare ciò che finisce negli appunti con `setData` e `preventDefault`.
cerca: copy cut paste evento clipboardData setData getData intercettare incolla ClipboardEvent
livello: medio
vedi: dom.appunti-scrivi

Nell’esempio l’evento è creato dal codice, per vederlo senza una selezione dell’utente.

```js
document.addEventListener('copy', (evento) => {
  evento.clipboardData.setData('text/plain', 'Testo scelto dal codice')
  evento.preventDefault()
  console.log(evento.clipboardData.getData('text/plain'))
})
document.dispatchEvent(new ClipboardEvent('copy', { clipboardData: new DataTransfer(), cancelable: true }))
```

```uscita
Testo scelto dal codice
```

## Condividere con il menu del sistema {#condividi}
sintassi: await navigator.share({ title, text, url })
cosa: Apre il pannello di condivisione del dispositivo (messaggi, posta, social); funziona solo dopo un click, su HTTPS e su browser che la offrono.
cerca: navigator.share condividere share sheet mobile social messaggio url web share api
livello: medio
prova: fermo
vedi: dom.condividi-verifica

Se l’utente chiude il pannello la promessa fallisce con `AbortError`: non è un errore vero.

```js
document.querySelector('#condividi').addEventListener('click', async () => {
  try {
    await navigator.share({ title: 'Anna Bianchi', text: 'Contatto della rubrica', url: location.href })
  } catch (errore) {
    if (errore.name !== 'AbortError') throw errore
  }
})
```

## Verificare che la condivisione sia possibile {#condividi-verifica}
sintassi: navigator.canShare(dati)
cosa: `canShare` dice se il browser sa condividere quei dati, file compresi; controlla anche che `navigator.share` esista.
cerca: canShare share file supporto verifica navigator.share disponibile fallback
livello: avanzato
prova: fermo
vedi: dom.condividi

Dove la condivisione manca offri un’alternativa, per esempio il pulsante «Copia il link».

```js
const file = new File(['Anna'], 'contatto.txt', { type: 'text/plain' })
if (navigator.canShare?.({ files: [file] })) {
  await navigator.share({ files: [file], title: 'Contatto' })
} else {
  console.log('Condivisione non disponibile')
}
```
