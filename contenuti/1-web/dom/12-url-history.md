---
argomento: url-history
titolo: URL e cronologia
intro: Analizzare e costruire indirizzi, leggere i parametri, cambiare l’indirizzo della pagina senza ricaricarla.
---

## Analizzare un indirizzo {#url-crea}
sintassi: new URL(indirizzo)
cosa: Scompone un indirizzo nelle sue parti: `hostname`, `port`, `pathname`, `search`, `hash`, `origin`.
cerca: URL parse indirizzo link hostname pathname search hash origin porta scomporre
concetto: rete.url
livello: base
vedi: dom.url-relativo, dom.search-params-leggi
ex: pl:javascript/js-dom-form-url#4

`new URL` lancia un errore se l’indirizzo non è valido: per controllare prima usa `URL.canParse`.

```js
const url = new URL('https://example.com:8080/contatti/anna?citta=Roma#note')
console.log(url.hostname, url.port, url.pathname)
console.log(url.search, url.hash, url.origin)
```

```uscita
example.com 8080 /contatti/anna
?citta=Roma #note https://example.com:8080
```

## Costruire un indirizzo da uno relativo {#url-relativo}
sintassi: new URL(relativo, base)
cosa: Il secondo argomento è la base su cui risolvere il percorso relativo, con `..` e `/` come in un link.
cerca: URL base relativo percorso risolvere assoluto href link path
livello: medio
vedi: dom.url-crea

```js
const base = 'https://example.com/contatti/anna/'
console.log(new URL('../marco', base).href)
console.log(new URL('/gruppi', base).href)
console.log(new URL('?pagina=2', base).href)
```

```uscita
https://example.com/contatti/marco
https://example.com/gruppi
https://example.com/contatti/anna/?pagina=2
```

## Verificare che un indirizzo sia valido {#url-valida}
sintassi: URL.canParse(indirizzo, base)
cosa: Restituisce `true` se il testo è un indirizzo valido, senza lanciare errori e senza creare un oggetto.
cerca: canParse valido validare url controllo indirizzo try catch parse
livello: medio
vedi: dom.url-crea
ex: pl:javascript/js-ref-segnali-testo#7

Un indirizzo valido non è per forza sicuro: controlla anche protocollo e dominio prima di aprirlo.

```js
console.log(URL.canParse('https://example.com/a'))
console.log(URL.canParse('non un indirizzo'))
console.log(URL.canParse('/scheda', 'https://example.com'))
```

```uscita
true
false
true
```

## Leggere i parametri dell’indirizzo {#search-params-leggi}
sintassi: new URLSearchParams(testo).get(nome)
cosa: Legge i parametri di una query: `get` dà il primo valore (o `null`), `getAll` tutti, `has` verifica.
cerca: URLSearchParams query string parametri get getAll has leggere location.search
livello: base
vedi: dom.search-params-scrivi, dom.search-params-oggetto

Per la pagina corrente: `new URLSearchParams(location.search)`.

```js
const parametri = new URLSearchParams('citta=Roma&tag=web&tag=js')
console.log(parametri.get('citta'), parametri.getAll('tag').join('+'), parametri.has('pagina'))
console.log(parametri.get('pagina'))
```

```uscita
Roma web+js false
null
```

## Scrivere i parametri dell’indirizzo {#search-params-scrivi}
sintassi: parametri.set(nome, valore) / append / delete
cosa: `set` sostituisce, `append` aggiunge un altro valore con lo stesso nome, `delete` toglie; `toString` codifica tutto per l’indirizzo.
cerca: URLSearchParams set append delete toString codifica query string parametri
livello: base
vedi: dom.search-params-leggi, dom.fetch-parametri
ex: pl:javascript/js-dom-form-url#4

```js
const parametri = new URLSearchParams()
parametri.set('q', 'Anna & Marco')
parametri.append('tag', 'web')
parametri.append('tag', 'js')
parametri.set('pagina', 1)
parametri.delete('pagina')
console.log(parametri.toString())
```

```uscita
q=Anna+%26+Marco&tag=web&tag=js
```

## Convertire i parametri da e verso un oggetto {#search-params-oggetto}
sintassi: Object.fromEntries(parametri) / new URLSearchParams(oggetto)
cosa: Un oggetto semplice diventa una query e viceversa; i valori letti sono sempre testi.
cerca: URLSearchParams oggetto fromEntries convertire query object parametri json
livello: medio
vedi: dom.search-params-leggi

Con parametri ripetuti `fromEntries` tiene solo l’ultimo: usa `getAll` per quelli.

```js
const oggetto = Object.fromEntries(new URLSearchParams('citta=Roma&pagina=2'))
console.log(JSON.stringify(oggetto))
console.log(new URLSearchParams({ citta: 'Milano', pagina: 3 }).toString())
```

```uscita
{"citta":"Roma","pagina":"2"}
citta=Milano&pagina=3
```

## Leggere l’indirizzo della pagina {#location-parti}
sintassi: location.pathname / location.search / location.hash
cosa: L’oggetto `location` ha le parti dell’indirizzo della pagina corrente: `origin`, `pathname`, `search`, `hash`, `href`.
cerca: location href pathname search hash origin indirizzo pagina corrente host
livello: base
vedi: dom.location-vai, dom.url-crea
ex: pl:javascript/js-cap9-10-bom-dom#1

`location` somiglia a un `URL`: per scomporlo ancora usa `new URL(location.href)`. L’output dipende dalla pagina: qui è quello della pagina di prova.

```js
console.log(location.origin)
console.log(location.pathname)
console.log(location.search === '', location.hash === '')
```

```uscita
https://prova.locale
/
true true
```

## Cambiare pagina o ricaricare {#location-vai}
sintassi: location.assign(url) / location.replace(url) / location.reload()
cosa: `assign` carica un’altra pagina e la aggiunge alla cronologia; `replace` la sostituisce (il tasto indietro non torna); `reload` ricarica.
cerca: location assign replace reload redirect cambiare pagina navigare ricaricare href
concetto: web.naviga-codice
livello: base
prova: fermo
vedi: dom.history-push-state

Scrivere `location.href = url` equivale a `assign`.

```js
location.assign('/contatti')
location.replace('/accesso')
location.reload()
```

## Cambiare l’indirizzo senza ricaricare {#history-push-state}
sintassi: history.pushState(stato, '', indirizzo)
cosa: Aggiunge una voce alla cronologia e cambia l’indirizzo nella barra senza caricare la pagina: è la base dei router delle app.
cerca: pushState history router spa indirizzo cronologia state url senza ricaricare
livello: base
vedi: dom.history-replace-state, dom.popstate

L’indirizzo deve essere della stessa origine; il secondo argomento è ignorato, passa `''`.

```js
history.pushState({ pagina: 2 }, '', '/contatti?pagina=2')
console.log(location.pathname, location.search)
console.log(history.state.pagina)
```

```uscita
/contatti ?pagina=2
2
```

## Sostituire la voce corrente della cronologia {#history-replace-state}
sintassi: history.replaceState(stato, '', indirizzo)
cosa: Cambia stato e indirizzo della voce attuale senza aggiungerne una nuova: il tasto indietro non ci passa.
cerca: replaceState history cronologia sostituire filtro url aggiornare senza voce
livello: medio
vedi: dom.history-push-state

Per i filtri che cambiano a ogni tasto usa `replaceState`: con `pushState` riempi la cronologia.

```js
const prima = history.length
history.replaceState({ filtro: 'Roma' }, '', '?citta=Roma')
console.log(history.length === prima, location.search)
history.pushState(null, '', '?citta=Milano')
console.log(history.length === prima + 1)
```

```uscita
true ?citta=Roma
true
```

## Reagire al tasto indietro {#popstate}
sintassi: window.addEventListener('popstate', (evento) => evento.state)
cosa: `popstate` scatta quando l’utente cambia voce della cronologia (indietro o avanti); `evento.state` è lo stato salvato con `pushState`.
cerca: popstate indietro avanti back forward history router stato navigazione
livello: medio
vedi: dom.history-push-state

`pushState` e `replaceState` non fanno scattare `popstate`: lo fanno solo la navigazione dell’utente e `history.back()`.

```js
history.pushState({ pagina: 1 }, '', '?pagina=1')
history.pushState({ pagina: 2 }, '', '?pagina=2')
window.addEventListener('popstate', (evento) => {
  console.log(`tornato alla pagina ${evento.state.pagina}`)
})
history.back()
```

```uscita
tornato alla pagina 1
```

## Reagire al cambio del frammento #hash {#hashchange}
sintassi: window.addEventListener('hashchange', (evento) => { … })
cosa: Scatta quando cambia la parte dopo `#` dell’indirizzo; `evento.newURL` e `evento.oldURL` hanno gli indirizzi completi.
cerca: hashchange hash frammento ancora # navigazione tab link interni
livello: base
vedi: dom.popstate, dom.location-parti

```js
window.addEventListener('hashchange', (evento) => {
  console.log(location.hash, new URL(evento.newURL).hash)
})
location.hash = '#note'
```

```uscita
#note #note
```
