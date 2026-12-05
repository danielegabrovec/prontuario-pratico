---
argomento: storage
titolo: Archiviazione nel browser
intro: localStorage, sessionStorage e cookie per ricordare dati tra una visita e l’altra.
---

## Salvare e leggere un valore {#storage-scrivi}
sintassi: localStorage.setItem(chiave, valore) / getItem(chiave)
cosa: Salva un testo sotto una chiave; i dati restano anche dopo aver chiuso il browser e valgono solo per quel sito.
cerca: localStorage setItem getItem salvare leggere persistenza browser chiave valore
concetto: web.salva-locale
livello: base
vedi: dom.storage-json, dom.storage-rimuovi
ex: rp:js/14#3

I valori sono sempre testi, e `getItem` dà `null` se la chiave non c’è.

```js
localStorage.setItem('tema', 'scuro')
console.log(localStorage.getItem('tema'))
console.log(localStorage.getItem('assente'))
```

```uscita
scuro
null
```

## Salvare oggetti e liste come JSON {#storage-json}
sintassi: localStorage.setItem(chiave, JSON.stringify(valore))
cosa: Lo storage accetta solo testi: converti con `JSON.stringify` quando salvi e con `JSON.parse` quando leggi.
cerca: JSON stringify parse oggetto array localStorage salvare lista convertire
livello: base
vedi: dom.storage-scrivi, dom.storage-errore
ex: pl:web-integrazione/web-rif-dati-richieste-e-typescript#6

`JSON.parse` lancia un errore se il testo è rovinato: avvolgilo in `try` quando leggi dati che potrebbe aver toccato altro codice.

```js
const preferenze = { tema: 'scuro', righe: 20 }
localStorage.setItem('preferenze', JSON.stringify(preferenze))
const letto = JSON.parse(localStorage.getItem('preferenze'))
console.log(letto.righe + 1)
console.log(localStorage.getItem('preferenze'))
```

```uscita
21
{"tema":"scuro","righe":20}
```

## Togliere un valore dal browser {#storage-rimuovi}
sintassi: localStorage.removeItem(chiave) / localStorage.clear()
cosa: `removeItem` cancella una chiave; `clear` svuota tutto lo storage del sito.
cerca: removeItem clear cancellare eliminare svuotare localStorage reset
livello: base
vedi: dom.storage-scrivi
ex: rp:js/14#4

`clear()` cancella anche i dati scritti dal resto dell’applicazione: usalo con cautela.

```js
localStorage.setItem('a', '1')
localStorage.setItem('b', '2')
localStorage.removeItem('a')
console.log(localStorage.getItem('a'), localStorage.getItem('b'))
localStorage.clear()
console.log(localStorage.getItem('b'))
```

```uscita
null 2
null
```

## Elencare le chiavi salvate {#storage-chiavi}
sintassi: localStorage.length / localStorage.key(indice)
cosa: `length` conta le chiavi e `key(i)` dà la i-esima; `Object.keys(localStorage)` le elenca tutte in un array.
cerca: length key Object.keys chiavi elencare iterare localStorage scorrere
livello: medio
vedi: dom.storage-rimuovi

L’ordine delle chiavi non è garantito: ordinale se ti serve un ordine fisso.

```js
localStorage.clear()
localStorage.setItem('tema', 'scuro')
localStorage.setItem('lingua', 'it')
console.log(localStorage.length)
console.log(Object.keys(localStorage).sort().join(','))
```

```uscita
2
lingua,tema
```

## Salvare dati solo per la scheda aperta {#session-storage}
sintassi: sessionStorage.setItem(chiave, valore)
cosa: Ha le stesse funzioni di `localStorage`, ma i dati sono legati alla singola scheda e spariscono quando la chiudi.
cerca: sessionStorage sessione scheda temporaneo tab dati passo form bozza
livello: base
vedi: dom.storage-scrivi
ex: rp:js/14#5

Due schede dello stesso sito hanno due `sessionStorage` separati.

```js
sessionStorage.setItem('passo', '2')
console.log(sessionStorage.getItem('passo'))
console.log(localStorage.getItem('passo'))
```

```uscita
2
null
```

## Accorgersi dei cambi fatti da un’altra scheda {#storage-evento}
sintassi: window.addEventListener('storage', (evento) => { … })
cosa: L’evento `storage` scatta nelle altre schede dello stesso sito quando cambia `localStorage`; non nella scheda che ha scritto.
cerca: storage evento sincronizzare schede tab StorageEvent newValue oldValue key
livello: avanzato
vedi: dom.canale-broadcast

Nell’esempio l’evento è creato a mano, per vederlo senza una seconda scheda.

```js
window.addEventListener('storage', (evento) => {
  console.log(`${evento.key}: ${evento.oldValue} -> ${evento.newValue}`)
})
window.dispatchEvent(new StorageEvent('storage', {
  key: 'tema',
  oldValue: 'chiaro',
  newValue: 'scuro',
}))
```

```uscita
tema: chiaro -> scuro
```

## Gestire l’archivio pieno o bloccato {#storage-errore}
sintassi: try { localStorage.setItem(chiave, valore) } catch (errore) { … }
cosa: `setItem` lancia un errore se superi lo spazio (circa 5 MB) o se il browser blocca lo storage: il codice deve prevederlo.
cerca: QuotaExceededError quota pieno errore SecurityError privato bloccato try catch spazio
livello: medio
vedi: dom.storage-json
ex: pl:web-integrazione/web-rif-dati-richieste-e-typescript#5

In navigazione privata o con i cookie bloccati anche la sola lettura può lanciare `SecurityError`.

```js
function salva(chiave, valore) {
  try {
    localStorage.setItem(chiave, valore)
    return true
  } catch (errore) {
    console.log(errore.name)
    return false
  }
}
console.log(salva('tema', 'scuro'))
console.log(salva('enorme', 'x'.repeat(20_000_000)))
```

```uscita
true
QuotaExceededError
false
```

## Scrivere un cookie {#cookie-scrivi}
sintassi: document.cookie = 'nome=valore; max-age=secondi; path=/'
cosa: Assegnare a `document.cookie` aggiunge un cookie senza cancellare gli altri; le opzioni vanno nella stessa stringa.
cerca: cookie document.cookie max-age path SameSite scrivere impostare scadenza
livello: base
vedi: dom.cookie-leggi, dom.cookie-elimina
ex: pl:javascript/js-cap12-intermedio#7

Aggiungi `SameSite=Lax` e, su HTTPS, `Secure`. `HttpOnly` si imposta solo dal server.

```js
document.cookie = 'lingua=it; max-age=3600; path=/; SameSite=Lax'
console.log(document.cookie.includes('lingua=it'))
```

```uscita
true
```

## Leggere un cookie {#cookie-leggi}
sintassi: document.cookie
cosa: `document.cookie` restituisce tutti i cookie in un solo testo `nome=valore; nome=valore`: devi dividerlo tu.
cerca: cookie leggere document.cookie parse split cercare valore nome
livello: base
vedi: dom.cookie-scrivi

```js
document.cookie = 'tema=scuro; path=/'
document.cookie = 'lingua=it; path=/'

function leggiCookie(nome) {
  const riga = document.cookie.split('; ').find((voce) => voce.startsWith(`${nome}=`))
  return riga ? decodeURIComponent(riga.split('=')[1]) : null
}

console.log(leggiCookie('tema'), leggiCookie('assente'))
```

```uscita
scuro null
```

## Eliminare un cookie {#cookie-elimina}
sintassi: document.cookie = 'nome=; max-age=0; path=/'
cosa: Un cookie si cancella riscrivendolo con scadenza passata (`max-age=0`) e lo stesso `path` con cui è nato.
cerca: cookie eliminare cancellare expires max-age scadenza rimuovere
livello: base
vedi: dom.cookie-scrivi

Con un `path` diverso da quello originale il cookie non viene toccato.

```js
document.cookie = 'ospite=1; path=/'
console.log(document.cookie.includes('ospite=1'))
document.cookie = 'ospite=; max-age=0; path=/'
console.log(document.cookie.includes('ospite'))
```

```uscita
true
false
```
