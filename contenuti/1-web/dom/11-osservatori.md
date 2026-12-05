---
argomento: osservatori
titolo: Osservatori
intro: IntersectionObserver, MutationObserver, ResizeObserver e PerformanceObserver: reagire ai cambiamenti senza controllare di continuo.
---

## Sapere quando un elemento compare {#intersection-observer}
sintassi: new IntersectionObserver((voci) => { … }).observe(elemento)
cosa: Ti avvisa quando un elemento entra o esce dall’area visibile; `isIntersecting` dice se è visibile.
cerca: IntersectionObserver visibile entra schermo viewport scroll lazy loading scorrimento infinito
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

## Aspettare che un elemento compaia nella pagina {#attendi-elemento}
sintassi: new MutationObserver(controlla).observe(document.documentElement, { childList: true, subtree: true })
cosa: Una funzione che restituisce una promessa e la risolve appena `querySelector` trova l’elemento: utile quando una parte di pagina arriva da uno script o da un fetch che non controlli.
cerca: attendere elemento comparire waitFor querySelector MutationObserver promessa asincrono inserito dopo
livello: medio
vedi: dom.mutation-observer, dom.osservatore-ferma

Aggiungi un tempo massimo (per esempio con `setTimeout` o `AbortSignal.timeout`): senza, se l’elemento non arriva mai la promessa resta in attesa per sempre.

```js
function attendi(selettore) {
  return new Promise((risolvi) => {
    const trovato = document.querySelector(selettore)
    if (trovato) return risolvi(trovato)
    const osservatore = new MutationObserver(() => {
      const el = document.querySelector(selettore)
      if (el) { osservatore.disconnect(); risolvi(el) }
    })
    osservatore.observe(document.documentElement, { childList: true, subtree: true })
  })
}
setTimeout(() => document.body.append(Object.assign(document.createElement('p'), { id: 'saluto', textContent: 'Ciao' })), 100)
const el = await attendi('#saluto')
console.log(el.textContent)
```

```uscita
Ciao
```

## Evidenziare la sezione che si sta leggendo {#scroll-spy}
sintassi: new IntersectionObserver(funzione, { rootMargin: '-40% 0px -55% 0px' })
cosa: Una fascia stretta a metà finestra fa da «linea di lettura»: la sezione che la attraversa è quella attiva e il suo link nel menu prende `aria-current`.
cerca: scrollspy scroll spy menu indice laterale sezione attiva link evidenziato IntersectionObserver rootMargin
livello: medio
vedi: dom.intersection-soglia, dom.app-link-attivo

Il `rootMargin` negativo restringe l’area osservata: così una sola sezione alla volta la attraversa.

```html prepara
<nav><a href="#uno">Uno</a> <a href="#due">Due</a></nav>
<section id="uno" style="height: 600px">Prima sezione</section>
<section id="due" style="height: 600px">Seconda sezione</section>
```

```js
const link = document.querySelectorAll('nav a')
const osservatore = new IntersectionObserver((voci) => {
  for (const voce of voci) {
    if (!voce.isIntersecting) continue
    link.forEach((a) => { a.ariaCurrent = a.hash === `#${voce.target.id}` ? 'true' : null })
    console.log('attiva:', voce.target.id)
  }
}, { rootMargin: '-40% 0px -55% 0px' })
document.querySelectorAll('section[id]').forEach((sezione) => osservatore.observe(sezione))
```

```uscita
attiva: uno
```
