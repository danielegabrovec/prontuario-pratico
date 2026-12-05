---
argomento: osservatori
titolo: Osservatori
intro: IntersectionObserver, MutationObserver, ResizeObserver e PerformanceObserver: reagire ai cambiamenti senza controllare di continuo.
---

## Sapere quando un elemento compare {#intersection-observer}
sintassi: new IntersectionObserver((voci) => { … }).observe(elemento)
cosa: Ti avvisa quando un elemento entra o esce dall’area visibile; `isIntersecting` dice se è visibile.
cerca: IntersectionObserver visibile viewport scroll lazy loading scorrimento infinito compare
livello: medio
vedi: dom.intersection-soglia, dom.ricetta-compare
ex: rp:js/15#10

È molto più efficiente di un ascoltatore di `scroll` che controlla le posizioni a ogni scorrimento.

```html prepara
<p id="fondo">Elemento osservato</p>
```

```js
const osservatore = new IntersectionObserver((voci) => {
  for (const voce of voci) {
    console.log(voce.isIntersecting ? 'visibile' : 'nascosto')
  }
})
osservatore.observe(document.querySelector('#fondo'))
```

```uscita
visibile
```

## Scegliere quanto deve essere visibile {#intersection-soglia}
sintassi: new IntersectionObserver(funzione, { threshold, rootMargin })
cosa: `threshold` indica le percentuali di visibilità che fanno scattare la funzione; `rootMargin` allarga o restringe l’area di controllo.
cerca: threshold rootMargin intersectionRatio percentuale visibilità soglia margine anticipo
livello: avanzato
vedi: dom.intersection-observer

Con `rootMargin: '200px'` il contenuto parte a caricarsi prima che arrivi sullo schermo.

```html prepara
<div id="scheda" style="height: 100px">Scheda</div>
```

```js
const osservatore = new IntersectionObserver((voci) => {
  console.log(voci[0].intersectionRatio)
}, { threshold: [0, 0.5, 1], rootMargin: '0px' })
osservatore.observe(document.querySelector('#scheda'))
```

```uscita
1
```

## Osservare aggiunte e rimozioni di elementi {#mutation-observer}
sintassi: new MutationObserver((registri) => { … }).observe(nodo, { childList: true })
cosa: Chiama la funzione quando i figli del nodo cambiano; ogni registro elenca i nodi aggiunti e rimossi.
cerca: MutationObserver childList mutazioni aggiunto rimosso nodi cambiamenti dom osservare
livello: avanzato
vedi: dom.mutation-attributi, dom.osservatore-ferma

La funzione arriva dopo il codice che ha modificato la pagina, in forma raggruppata.

```html prepara
<ul id="rubrica"></ul>
```

```js
const lista = document.querySelector('#rubrica')
const osservatore = new MutationObserver((registri) => {
  for (const registro of registri) console.log(`aggiunti: ${registro.addedNodes.length}`)
})
osservatore.observe(lista, { childList: true })
lista.append(document.createElement('li'), document.createElement('li'))
```

```uscita
aggiunti: 2
```

## Osservare le modifiche agli attributi {#mutation-attributi}
sintassi: osservatore.observe(nodo, { attributes: true, attributeFilter: [nome] })
cosa: Segnala i cambi di attributo; `attributeFilter` limita il controllo a quelli che ti interessano e `attributeOldValue` conserva il valore precedente.
cerca: MutationObserver attributes attributeFilter attributeOldValue classe attributo cambio
livello: avanzato
vedi: dom.mutation-observer

```html prepara
<div id="scheda" class="scheda"></div>
```

```js
const scheda = document.querySelector('#scheda')
const osservatore = new MutationObserver((registri) => {
  const registro = registri[0]
  console.log(registro.attributeName, registro.oldValue, scheda.className)
})
osservatore.observe(scheda, { attributes: true, attributeFilter: ['class'], attributeOldValue: true })
scheda.className = 'attiva'
```

```uscita
class scheda attiva
```

## Osservare il testo e tutto il sottoalbero {#mutation-testo}
sintassi: osservatore.observe(nodo, { subtree: true, characterData: true })
cosa: Con `subtree` controlli anche i discendenti, con `characterData` i cambi del testo dentro i nodi.
cerca: subtree characterData testo discendenti MutationObserver contenuto cambia nodo testo
livello: avanzato
vedi: dom.mutation-observer

```html prepara
<p id="titolo">Rubrica</p>
```

```js
const titolo = document.querySelector('#titolo')
const osservatore = new MutationObserver((registri) => {
  console.log(registri[0].type, titolo.textContent)
})
osservatore.observe(titolo, { subtree: true, characterData: true })
titolo.firstChild.data = 'Contatti'
```

```uscita
characterData Contatti
```

## Smettere di osservare {#osservatore-ferma}
sintassi: osservatore.disconnect()
cosa: `disconnect` ferma l’osservatore e scarta le notifiche in attesa; `unobserve(elemento)` toglie un solo elemento negli osservatori che lo prevedono.
cerca: disconnect unobserve fermare osservatore stop cleanup takeRecords rilasciare
livello: avanzato
vedi: dom.mutation-observer, dom.intersection-observer

Un osservatore resta attivo finché l’elemento esiste: disconnettilo quando il componente sparisce.

```html prepara
<ul id="rubrica"></ul>
```

```js
const lista = document.querySelector('#rubrica')
const osservatore = new MutationObserver(() => console.log('cambiato'))
osservatore.observe(lista, { childList: true })
lista.append(document.createElement('li'))
await Promise.resolve()
osservatore.disconnect()
lista.append(document.createElement('li'))
await new Promise((risolvi) => setTimeout(risolvi, 20))
console.log('fine')
```

```uscita
cambiato
fine
```

## Seguire le dimensioni di un elemento {#resize-observer}
sintassi: new ResizeObserver((voci) => { … }).observe(elemento)
cosa: Avvisa quando un elemento cambia dimensione, anche senza ridimensionare la finestra; parte subito con la misura iniziale.
cerca: ResizeObserver dimensioni larghezza altezza contentRect resize elemento misura responsive
livello: medio
vedi: dom.intersection-observer

`window.onresize` guarda solo la finestra: per i singoli elementi serve `ResizeObserver`.

```html prepara
<div id="riquadro" style="width: 200px; height: 80px"></div>
```

```js
const osservatore = new ResizeObserver((voci) => {
  const { width, height } = voci[0].contentRect
  console.log(`${width} x ${height}`)
})
osservatore.observe(document.querySelector('#riquadro'))
```

```uscita
200 x 80
```

## Raccogliere le misure di prestazione {#performance-observer}
sintassi: new PerformanceObserver((elenco) => { … }).observe({ type })
cosa: Riceve le misure man mano che nascono: segnaposti `mark`, intervalli `measure`, caricamento delle risorse.
cerca: PerformanceObserver performance mark measure prestazioni metriche entryType getEntries
livello: avanzato
vedi: dom.performance-now

```js
const osservatore = new PerformanceObserver((elenco) => {
  for (const voce of elenco.getEntries()) console.log(voce.name, voce.entryType)
})
osservatore.observe({ type: 'mark', buffered: true })
performance.mark('inizio-caricamento')
```

```uscita
inizio-caricamento mark
```
