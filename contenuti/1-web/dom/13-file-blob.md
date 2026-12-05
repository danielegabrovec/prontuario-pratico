---
argomento: file-blob
titolo: File e Blob
intro: Scegliere e leggere file dell’utente, creare Blob e file, scaricare dati generati dal codice.
---

## Scegliere file da un campo {#file-input}
sintassi: input.files
cosa: Un `<input type="file">` espone i file scelti in `files`; ogni `File` ha `name`, `size` e `type`.
cerca: input file files scegliere upload caricare File name size type multiple accept
concetto: web.dialogo-file
livello: base
vedi: dom.file-text, dom.file-controlla
ex: pl:web-integrazione/web-rif-moduli-e-dati#6

Il browser non permette al codice di scegliere un file da sé: lo sceglie l’utente. Nell’esempio la scelta è simulata.

```html prepara
<input type="file" id="scelta" accept=".txt">
```

```js
const scelta = document.querySelector('#scelta')
scelta.addEventListener('change', () => {
  for (const file of scelta.files) console.log(file.name, file.size, file.type)
})
const trasferimento = new DataTransfer()
trasferimento.items.add(new File(['Ciao'], 'nota.txt', { type: 'text/plain' }))
scelta.files = trasferimento.files
scelta.dispatchEvent(new Event('change'))
```

```uscita
nota.txt 4 text/plain
```

## Leggere un file di testo {#file-text}
sintassi: await file.text()
cosa: Restituisce il contenuto del file come stringa: il modo più corto per leggere file di testo, CSV e JSON scelti dall’utente.
cerca: file text leggere testo csv json contenuto promessa Blob
concetto: file.leggi-tutto
livello: base
vedi: dom.file-reader, dom.blob-array-buffer

`file.text()` legge in UTF-8. Per un JSON usa `JSON.parse(await file.text())`.

```js
const file = new File(['Anna\nMarco'], 'nomi.txt')
const testo = await file.text()
console.log(testo.split('\n').join(', '))
```

```uscita
Anna, Marco
```

## Leggere un file con FileReader {#file-reader}
sintassi: new FileReader().readAsText(file)
cosa: Il modo a eventi di leggere un file: il risultato arriva in `onload`, gli errori in `onerror`.
cerca: FileReader readAsText onload leggere file evento lettura vecchio callback
livello: medio
vedi: dom.file-text
ex: pl:javascript/js-cap13-14-async-canvas#5

Oggi `file.text()` è più comodo; `FileReader` serve per `onprogress` o `readAsDataURL`.

```js
const file = new File(['Ciao da Anna'], 'saluto.txt')
const lettore = new FileReader()
lettore.onload = () => console.log(lettore.result)
lettore.onerror = () => console.log(lettore.error)
lettore.readAsText(file)
```

```uscita
Ciao da Anna
```

## Convertire un file in data URL {#file-data-url}
sintassi: new FileReader().readAsDataURL(file)
cosa: Produce un testo `data:tipo;base64,…` con tutto il contenuto del file, utilizzabile come `src` di un’immagine.
cerca: readAsDataURL data url base64 anteprima immagine file leggere
livello: medio
vedi: dom.object-url

Per le anteprime delle immagini `URL.createObjectURL` è più leggero: non copia i dati in una stringa.

```js
const svg = '<svg xmlns="http://www.w3.org/2000/svg"/>'
const file = new File([svg], 'a.svg', { type: 'image/svg+xml' })
const lettore = new FileReader()
lettore.onload = () => console.log(lettore.result.slice(0, 26))
lettore.readAsDataURL(file)
```

```uscita
data:image/svg+xml;base64,
```

## Creare un File dal codice {#file-crea}
sintassi: new File([parti], nome, { type, lastModified })
cosa: Costruisce un `File` in memoria da pezzi di testo o byte; è un `Blob` con nome e data di modifica.
cerca: new File creare file memoria nome tipo lastModified blob costruire
livello: medio
vedi: dom.blob-crea

```js
const file = new File(['a,b\n1,2'], 'dati.csv', { type: 'text/csv', lastModified: 0 })
console.log(file.name, file.size, file.type, file instanceof Blob)
```

```uscita
dati.csv 7 text/csv true
```

## Creare un Blob {#blob-crea}
sintassi: new Blob([parti], { type })
cosa: Un `Blob` è un blocco di dati grezzi con un tipo MIME; `size` ne dà i byte, `slice` ne prende una parte.
cerca: Blob creare dati binari file memoria slice size type MIME costruire
livello: medio
vedi: dom.object-url, dom.blob-array-buffer

```js
const blob = new Blob(['Ciao ', 'mondo'], { type: 'text/plain' })
console.log(blob.size, blob.type)
console.log(await blob.slice(0, 4).text())
```

```uscita
10 text/plain
Ciao
```

## Dare un indirizzo temporaneo a un Blob {#object-url}
sintassi: URL.createObjectURL(blob) / URL.revokeObjectURL(indirizzo)
cosa: Crea un indirizzo `blob:` valido solo in questa pagina, da usare come `src` o `href`; ricordati di liberarlo con `revokeObjectURL`.
cerca: createObjectURL revokeObjectURL blob url anteprima immagine memoria src href
livello: base
vedi: dom.blob-crea, dom.scarica-testo

Ogni indirizzo non revocato tiene il Blob in memoria fino alla chiusura della pagina.

```js
const svg = '<svg xmlns="http://www.w3.org/2000/svg"/>'
const indirizzo = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
console.log(indirizzo.startsWith('blob:'))
const risposta = await fetch(indirizzo)
console.log((await risposta.text()) === svg)
URL.revokeObjectURL(indirizzo)
```

```uscita
true
true
```

## Scaricare un testo come file {#scarica-testo}
sintassi: link.download = nomeFile; link.click()
cosa: Un collegamento con l’attributo `download`, creato e cliccato dal codice, fa salvare un Blob con il nome scelto.
cerca: scaricare download salvare file blob a link csv json esportare click
concetto: web.scarica-file
livello: base
vedi: dom.object-url, dom.ricetta-scarica-file
ex: rp:js/15#9

Il `link` non deve stare nella pagina per funzionare.

```js
function scarica(nomeFile, testo) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([testo], { type: 'text/plain' }))
  link.download = nomeFile
  link.click()
  URL.revokeObjectURL(link.href)
}

scarica('note.txt', 'Chiama Anna')
console.log('download avviato')
```

```uscita
download avviato
```

## Leggere i byte di un file {#blob-array-buffer}
sintassi: await blob.arrayBuffer()
cosa: Restituisce i byte come `ArrayBuffer`: avvolgilo in un `Uint8Array` per leggerli uno a uno.
cerca: arrayBuffer Uint8Array byte binario leggere file bytes buffer
livello: avanzato
vedi: dom.file-text

```js
const blob = new Blob(['Ciao'])
const byte = new Uint8Array(await blob.arrayBuffer())
console.log(byte.length, byte[0])
```

```uscita
4 67
```

## Accettare file trascinati {#file-trascina}
sintassi: zona.addEventListener('drop', (evento) => evento.dataTransfer.files)
cosa: Per ricevere un file trascinato su un’area, blocca `dragover` e `drop` con `preventDefault` e leggi `dataTransfer.files`.
cerca: drag drop trascinare file dataTransfer dragover drop zona upload
livello: avanzato
vedi: dom.file-input
ex: pl:javascript/js-cap11-eventi#9

Senza `preventDefault` su `dragover` il browser non permette di rilasciare il file.

```html prepara
<div id="zona" style="height: 80px">Trascina qui</div>
```

```js
const zona = document.querySelector('#zona')
zona.addEventListener('dragover', (evento) => evento.preventDefault())
zona.addEventListener('drop', (evento) => {
  evento.preventDefault()
  for (const file of evento.dataTransfer.files) console.log(`Ricevuto ${file.name}`)
})
const trasferimento = new DataTransfer()
trasferimento.items.add(new File(['x'], 'foto.png', { type: 'image/png' }))
zona.dispatchEvent(new DragEvent('drop', { dataTransfer: trasferimento, bubbles: true, cancelable: true }))
```

```uscita
Ricevuto foto.png
```

## Controllare tipo e dimensione di un file {#file-controlla}
sintassi: file.type / file.size
cosa: Prima di caricare un file controlla il tipo e il peso: `size` è in byte.
cerca: validazione file tipo dimensione size type limite immagine controllo upload mime
livello: base
vedi: dom.file-input

`type` dipende dall’estensione dichiarata: il server deve controllare di nuovo.

```js
function controlla(file) {
  if (!file.type.startsWith('image/')) return 'Non è un’immagine'
  if (file.size > 1024 * 1024) return 'Supera 1 MB'
  return 'ok'
}

console.log(controlla(new File(['x'], 'a.txt', { type: 'text/plain' })))
console.log(controlla(new File(['x'], 'a.png', { type: 'image/png' })))
```

```uscita
Non è un’immagine
ok
```
