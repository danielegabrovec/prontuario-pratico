---
argomento: prestazioni
titolo: Prestazioni e misure
intro: Misurare il codice e le pagine (User Timing, Web Vitals, Resource Timing), non bloccare l’interfaccia, caricare le risorse al momento giusto.
---

## Misurare un tratto di codice con mark e measure {#perf-mark-measure}
sintassi: performance.mark(nome) / performance.measure(nome, inizio, fine)
cosa: `mark` mette un segnaposto con il tempo; `measure` calcola la durata tra due segnaposto. Le misure compaiono anche nel pannello Prestazioni degli strumenti sviluppatore.
cerca: performance mark measure User Timing durata misurare codice benchmark getEntriesByName clearMarks
concetto: data.misura-tempo
livello: base
vedi: dom.performance-now, dom.performance-observer

`performance.now()` è più rapido per una misura sola; `measure` è comodo per più tratti con nome.

```js
performance.mark('inizio')
let somma = 0
for (let i = 0; i < 100000; i++) somma += i
performance.mark('fine')
const misura = performance.measure('calcolo', 'inizio', 'fine')
console.log(somma, misura.duration >= 0, performance.getEntriesByName('calcolo').length)
performance.clearMarks()
performance.clearMeasures()
```

```uscita
4999950000 true 1
```

## Sapere quali metriche offre il browser {#perf-supportati}
sintassi: PerformanceObserver.supportedEntryTypes
cosa: L’elenco dei tipi di misura che `PerformanceObserver` può osservare in questo browser: usalo prima di osservare un tipo che non tutti hanno.
cerca: supportedEntryTypes PerformanceObserver tipi misure longtask layout-shift lcp supporto browser
livello: medio
vedi: dom.performance-observer

`observe` con un tipo non supportato non fallisce: scrive solo un avviso in console.

```js
const tipi = PerformanceObserver.supportedEntryTypes
for (const tipo of ['mark', 'measure', 'resource', 'navigation', 'paint', 'longtask', 'layout-shift']) {
  console.log(tipo, tipi.includes(tipo))
}
```

```uscita
mark true
measure true
resource true
navigation true
paint true
longtask true
layout-shift true
```

## Misurare il contenuto principale (LCP) {#perf-lcp}
sintassi: observe({ type: 'largest-contentful-paint', buffered: true })
cosa: LCP è il momento in cui compare l’elemento più grande della pagina: sotto 2,5 secondi è buono. Conta l’ultima misura arrivata prima della prima interazione dell’utente.
cerca: LCP largest contentful paint Web Vitals velocità caricamento PerformanceObserver core web vitals
livello: avanzato
vedi: dom.perf-cls, dom.send-beacon

Invia il risultato a `visibilitychange`, quando la scheda diventa nascosta.

```js
let lcp = 0
new PerformanceObserver((elenco) => {
  const voci = elenco.getEntries()
  lcp = voci[voci.length - 1].startTime
}).observe({ type: 'largest-contentful-paint', buffered: true })
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') navigator.sendBeacon('/api/vitals.json', JSON.stringify({ lcp }))
})
console.log(PerformanceObserver.supportedEntryTypes.includes('largest-contentful-paint'))
```

```uscita
true
```

## Misurare i salti improvvisi del layout (CLS) {#perf-cls}
sintassi: observe({ type: 'layout-shift', buffered: true })
cosa: Somma il `value` di ogni `layout-shift` che non è causato da un gesto dell’utente (`hadRecentInput` falso): sotto 0,1 è buono.
cerca: CLS cumulative layout shift layout-shift salti pagina immagini Web Vitals stabilità
livello: avanzato
vedi: dom.perf-lcp

Per evitare gli spostamenti scrivi `width` e `height` sulle immagini. Il CLS ufficiale raggruppa i salti in finestre di 5 secondi: questa somma è una versione semplificata.

```js
let cls = 0
new PerformanceObserver((elenco) => {
  for (const voce of elenco.getEntries()) {
    if (!voce.hadRecentInput) cls += voce.value
  }
}).observe({ type: 'layout-shift', buffered: true })
console.log('sotto 0,1:', cls < 0.1)
```

```uscita
sotto 0,1: true
```

## Scoprire le attività che bloccano la pagina {#perf-longtask}
sintassi: observe({ type: 'longtask', buffered: true })
cosa: Un `longtask` è un’attività JavaScript oltre i 50 ms: durante quel tempo la pagina non risponde. Gli eventi ti dicono quante e quanto durano.
cerca: longtask attività lunghe blocco pagina main thread jank responsività INP PerformanceObserver freeze
livello: medio
vedi: dom.scheduler-yield, dom.worker-crea

Spezza il lavoro con `scheduler.yield()` oppure spostalo in un worker.

```js
let lunghi = 0
const osservatore = new PerformanceObserver((elenco) => { lunghi += elenco.getEntries().length })
osservatore.observe({ type: 'longtask', buffered: true })
const fine = performance.now() + 120
while (performance.now() < fine) { /* attesa attiva */ }
await new Promise((risolvi) => setTimeout(risolvi, 200))
console.log(lunghi > 0 ? 'attività lunga rilevata' : 'nessuna')
```

```uscita
attività lunga rilevata
```

## Leggere i tempi di caricamento della pagina {#perf-navigation}
sintassi: performance.getEntriesByType('navigation')[0]
cosa: Una sola voce descrive il caricamento del documento: `responseStart` (primo byte), `domContentLoadedEventEnd`, `loadEventEnd` e `type` (`navigate`, `reload`, `back_forward`).
cerca: Navigation Timing navigation responseStart domContentLoadedEventEnd loadEventEnd TTFB tempi caricamento pagina
livello: medio
vedi: dom.perf-risorse

I tempi sono in millisecondi dall’inizio della navigazione: il TTFB (attesa del primo byte) è `responseStart - startTime`.

```js
const [navigazione] = performance.getEntriesByType('navigation')
console.log(navigazione.type, typeof navigazione.domContentLoadedEventEnd, navigazione.responseStart >= 0)
```

```uscita
navigate number true
```

## Misurare quanto ci mettono immagini, script e dati {#perf-risorse}
sintassi: performance.getEntriesByType('resource')
cosa: Ogni risorsa scaricata ha una voce con nome, `initiatorType` (`img`, `script`, `fetch`…), `duration` e `transferSize`: trovi subito le risorse più lente o pesanti.
cerca: Resource Timing resource transferSize duration initiatorType risorse lente pesanti caricamento fetch img
livello: medio
vedi: dom.perf-navigation

Per risorse di altri siti servono le intestazioni `Timing-Allow-Origin`, altrimenti le misure restano a zero.

```json prepara
// file: dati.json
{ "contatti": 8 }
```

```js
await (await fetch('/dati.json')).json()
const voci = performance.getEntriesByType('resource').filter((voce) => voce.name.endsWith('/dati.json'))
console.log(voci.length, voci[0].initiatorType, voci[0].duration >= 0)
```

```uscita
1 fetch true
```

## Rimandare il lavoro non urgente a browser libero {#idle-callback}
sintassi: requestIdleCallback((scadenza) => { … }, { timeout })
cosa: La funzione parte nei momenti di calma; `scadenza.timeRemaining()` dice quanti millisecondi restano e `timeout` garantisce che prima o poi parta.
cerca: requestIdleCallback idle inattività lavoro in background timeRemaining didTimeout analitica indicizzazione
livello: medio
vedi: dom.scheduler-yield

Safari non lo offre: usa `setTimeout` come alternativa.

```js
const attivita = ['indicizza', 'precarica', 'pulisci']
await new Promise((risolvi) => {
  function esegui(scadenza) {
    while (attivita.length && (scadenza.timeRemaining() > 1 || scadenza.didTimeout)) {
      console.log('fatto:', attivita.shift())
    }
    if (attivita.length) requestIdleCallback(esegui, { timeout: 500 })
    else risolvi()
  }
  requestIdleCallback(esegui, { timeout: 500 })
})
```

```uscita
fatto: indicizza
fatto: precarica
fatto: pulisci
```

## Spezzare un lavoro lungo senza bloccare la pagina {#scheduler-yield}
sintassi: await scheduler.yield()
cosa: Cede il controllo al browser, che gestisce click e disegno, e poi riprende il ciclo dallo stesso punto: il lavoro lungo non blocca l’interfaccia.
cerca: scheduler.yield cedere controllo ciclo lungo blocco pagina main thread setTimeout INP
livello: avanzato
vedi: dom.perf-longtask, dom.worker-crea

Dove `scheduler` manca, `await new Promise((risolvi) => setTimeout(risolvi))` ha lo stesso effetto, con meno priorità.

```js
const pausa = () => (globalThis.scheduler?.yield ? scheduler.yield() : new Promise((risolvi) => setTimeout(risolvi)))
let elaborati = 0
for (let i = 0; i < 1000; i++) {
  if (i % 250 === 0) await pausa()
  elaborati += 1
}
console.log('elaborati', elaborati)
```

```uscita
elaborati 1000
```

## Dare una priorità a un’attività {#scheduler-post-task}
sintassi: scheduler.postTask(funzione, { priority })
cosa: Pianifica un’attività con priorità `user-blocking`, `user-visible` (predefinita) o `background`; restituisce una promessa e può essere annullata con un `signal`.
cerca: scheduler.postTask priorità user-blocking user-visible background pianificare attività TaskController
livello: medio
vedi: dom.scheduler-yield

L’API c’è in Chromium e Firefox: controlla `'scheduler' in window` prima di usarla.

```js
const ordine = []
await Promise.all([
  scheduler.postTask(() => ordine.push('sfondo'), { priority: 'background' }),
  scheduler.postTask(() => ordine.push('normale')),
  scheduler.postTask(() => ordine.push('urgente'), { priority: 'user-blocking' }),
])
console.log(ordine.join(' > '))
```

```uscita
urgente > normale > sfondo
```

## Aggiornare la pagina una volta per fotogramma {#scroll-raf}
sintassi: if (!inAttesa) { inAttesa = true; requestAnimationFrame(aggiorna) }
cosa: Scroll e resize scattano più volte per fotogramma: segna che un aggiornamento è già in coda e lavora una sola volta nel prossimo `requestAnimationFrame`.
cerca: scroll throttle requestAnimationFrame limitare frequenza eventi fotogramma prestazioni resize jank aggiornamento
concetto: web.aggiorna-per-fotogramma
livello: base
vedi: dom.raf, dom.resize-ritardo, dom.passive

Aggiungi `{ passive: true }` all’ascoltatore dello scorrimento.

```js
let aggiornamenti = 0
let inAttesa = false
window.addEventListener('scroll', () => {
  if (inAttesa) return
  inAttesa = true
  requestAnimationFrame(() => { aggiornamenti += 1; inAttesa = false })
}, { passive: true })
for (let i = 0; i < 50; i++) window.dispatchEvent(new Event('scroll'))
await new Promise((risolvi) => setTimeout(risolvi, 100))
console.log('aggiornamenti:', aggiornamenti)
```

```uscita
aggiornamenti: 1
```

## Caricare le immagini solo quando servono {#immagini-lazy}
sintassi: immagine.loading = 'lazy' · immagine.decoding = 'async' · immagine.fetchPriority
cosa: `loading='lazy'` rimanda il download finché l’immagine è vicina alla finestra; `fetchPriority` alza o abbassa la priorità. Metti sempre `width` e `height`.
cerca: lazy loading immagini loading lazy decoding async fetchPriority img caricamento pigro prestazioni
livello: base
vedi: dom.intersection-observer

Non usare `lazy` per l’immagine principale in cima alla pagina: ritarda il LCP.

```js
const immagine = document.createElement('img')
immagine.loading = 'lazy'
immagine.decoding = 'async'
immagine.fetchPriority = 'low'
immagine.width = 400
immagine.height = 300
immagine.alt = 'Foto'
immagine.src = '/foto.png'
console.log(immagine.loading, immagine.decoding, immagine.fetchPriority)
```

```uscita
lazy async low
```

## Precaricare una risorsa da JavaScript {#preload-js}
sintassi: <link rel="preload" as="image" href="…">
cosa: Un `link` con `rel="preload"` chiede al browser di scaricare subito una risorsa che userai presto; `prefetch` e `modulepreload` servono per pagine e moduli successivi.
cerca: preload prefetch modulepreload link rel precaricare risorsa font immagine relList
livello: avanzato
vedi: dom.immagini-lazy

Precaricare risorse che poi non usi spreca banda: il browser ti avvisa in console.

```js
const link = document.createElement('link')
link.rel = 'preload'
link.as = 'image'
link.href = '/copertina.png'
document.head.append(link)
console.log(link.relList.supports('preload'), link.relList.supports('modulepreload'))
```

```uscita
true true
```

## Unire le richieste identiche in corso {#cache-promesse}
sintassi: inCorso.set(id, fetch(url).finally(() => inCorso.delete(id)))
cosa: Una `Map` tiene solo le richieste ancora in volo: due parti della pagina che chiedono lo stesso dato insieme ne fanno partire una, ma a richiesta finita si rilegge dalla rete.
cerca: deduplicare richieste in volo promessa condivisa Map finally richieste duplicate fetch simultanee
livello: medio
vedi: dom.app-cache-dati, dom.fetch-tutte-insieme

`finally` toglie la voce anche se la richiesta fallisce: l’errore non resta in memoria. Per ricordare anche i risultati, vedi la voce sulla cache dei dati.

```js
const inCorso = new Map()
let chiamate = 0
function leggiContatto(id) {
  if (!inCorso.has(id)) {
    chiamate += 1
    const url = 'data:application/json,' + encodeURIComponent(JSON.stringify({ id }))
    const promessa = fetch(url).then((r) => r.json()).finally(() => inCorso.delete(id))
    inCorso.set(id, promessa)
  }
  return inCorso.get(id)
}
const [a, b] = await Promise.all([leggiContatto(1), leggiContatto(1)])
await leggiContatto(1)
console.log(a.id, b.id, 'richieste:', chiamate)
```

```uscita
1 1 richieste: 2
```
