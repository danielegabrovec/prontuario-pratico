---
argomento: incorporare
titolo: Incorporare contenuti
intro: iframe, embed, object, SVG in linea, canvas, MathML, template, slot e noscript: contenuti che vivono dentro la pagina ma non sono semplice testo.
---

## Incorporare una pagina dentro la pagina {#iframe}
ex: pl:html/html-rif-media-e-componenti-nativi#4
sintassi: <iframe src="indirizzo" title="descrizione"></iframe>
cosa: `iframe` incorpora un’altra pagina nella tua; il `title` è obbligatorio per l’accessibilità e dice che cosa contiene.
cerca: iframe incorporare mappa video widget frame pagina esterna embed contenuto
livello: base
vedi: html.iframe-sandbox, html.iframe-lazy

Molti siti vietano di essere incorporati con intestazioni come `X-Frame-Options`: il riquadro resta vuoto.

```html
<iframe src="mappa.html" title="Mappa della sede" width="400" height="250"></iframe>
```

## Isolare un iframe con sandbox {#iframe-sandbox}
sintassi: <iframe sandbox>
cosa: `sandbox` senza valori applica tutte le restrizioni: niente script, moduli, popup o accesso ai dati del sito; poi riattivi solo ciò che serve.
cerca: sandbox iframe sicurezza isolare restrizioni contenuto non fidato xss permessi
livello: medio
vedi: html.iframe-sandbox-permessi, html.iframe

Usalo sempre per contenuti di cui non ti fidi del tutto.

```html
<iframe src="widget.html" title="Widget di prova" sandbox></iframe>
```

## Riattivare permessi in un iframe isolato {#iframe-sandbox-permessi}
sintassi: sandbox="allow-scripts allow-forms"
cosa: Dopo `sandbox` elenchi i permessi da concedere: `allow-scripts`, `allow-forms`, `allow-popups`, `allow-same-origin`, `allow-modals`.
cerca: allow-scripts allow-forms allow-same-origin sandbox permessi popup modali iframe
livello: avanzato
vedi: html.iframe-sandbox

Non unire `allow-scripts` e `allow-same-origin` per contenuto altrui: lo script potrebbe togliersi il sandbox.

```html
<iframe src="modulo.html" title="Modulo di contatto"
        sandbox="allow-scripts allow-forms"></iframe>
```

## Concedere funzioni del browser a un iframe {#iframe-allow}
sintassi: allow="funzione1; funzione2"
cosa: `allow` autorizza l’iframe a usare funzioni che di norma gli sono negate, come schermo intero, fotocamera, microfono, geolocalizzazione.
cerca: allow permissions policy iframe fullscreen autoplay camera microphone geolocation permessi
livello: medio
vedi: html.iframe-sandbox

Concedi il minimo indispensabile, solo a origini di cui ti fidi.

```html
<iframe src="video.html" title="Video della lezione"
        allow="fullscreen; autoplay"></iframe>
```

## Caricare un iframe solo quando serve {#iframe-lazy}
sintassi: <iframe loading="lazy">
cosa: `loading="lazy"` rinvia il caricamento finché l’iframe non sta per comparire nella finestra: risparmia banda per mappe e video in fondo alla pagina.
cerca: iframe lazy loading caricamento differito mappa video prestazioni risparmio
livello: medio
vedi: html.loading-lazy, html.iframe

```html
<iframe src="mappa.html" title="Mappa della sede" width="400" height="250"
        loading="lazy"></iframe>
```

## Scrivere l’HTML dell’iframe nell’attributo {#iframe-srcdoc}
sintassi: <iframe srcdoc="<p>…</p>">
cosa: `srcdoc` contiene l’HTML dell’iframe direttamente nell’attributo, senza un file a parte; i caratteri `&` e `"` si scrivono come entità.
cerca: srcdoc iframe html inline anteprima senza file contenuto incorporato codice
livello: avanzato
vedi: html.iframe-sandbox

Va bene per anteprime e demo: unito a `sandbox` isola bene il codice mostrato.

```html
<iframe title="Anteprima" sandbox srcdoc="<p>Ciao <strong>Anna</strong>!</p>"></iframe>
```

## Adattare un iframe alla larghezza della pagina {#iframe-proporzioni}
sintassi: iframe { width: 100%; aspect-ratio: 16 / 9 }
cosa: Con `width: 100%` e `aspect-ratio` un video o una mappa incorporati seguono la larghezza della pagina senza deformarsi né far saltare il layout.
cerca: iframe responsive aspect-ratio 16 9 video adattivo proporzioni larghezza fluida css
livello: medio
vedi: html.immagine-dimensioni, html.iframe

```html
<style>
  iframe { width: 100%; aspect-ratio: 16 / 9; border: 0; }
</style>
<iframe src="video.html" title="Video della lezione" loading="lazy"></iframe>
```

## Inviare un messaggio a una pagina incorporata {#iframe-postmessage}
sintassi: finestra.postMessage(dato, origineDestinazione)
cosa: `postMessage` fa comunicare pagina e iframe anche se di origini diverse; indica sempre l’origine di destinazione e controlla `event.origin` in ricezione.
cerca: postMessage iframe comunicazione messaggio contentWindow origin message event cross-origin
livello: avanzato
vedi: html.iframe-srcdoc

```html
<iframe id="app" title="Pagina interna"
  srcdoc="<p id=m></p><script>
    addEventListener('message', (e) => { if (e.origin === parent.location.origin) m.textContent = e.data })
  </script>"></iframe>
<script>
  const app = document.getElementById('app')
  app.addEventListener('load', () => {
    app.contentWindow.postMessage('Ciao da fuori', location.origin)
  })
</script>
```

## Incorporare un file con embed {#embed}
sintassi: <embed src="file" type="tipo-mime">
cosa: `embed` incorpora un file gestito dal browser o da un plugin, come un SVG; è un elemento void, senza contenuto alternativo.
cerca: embed incorporare file svg plugin tipo mime elemento void incorporato
livello: avanzato
vedi: html.object, html.iframe

Nella maggior parte dei casi sono meglio `img`, `iframe` o `object`: `embed` non offre alternative in caso di errore.

```html
<embed src="grafico.svg" type="image/svg+xml" width="300" height="200"
       title="Grafico delle chiamate">
```

## Incorporare un file con un’alternativa {#object}
sintassi: <object data="file" type="tipo-mime">alternativa</object>
cosa: `object` incorpora un file (immagine, SVG, documento) e mostra il suo contenuto interno se il file non si carica o non è supportato.
cerca: object data incorporare file alternativa fallback svg pdf tipo mime param
livello: avanzato
vedi: html.embed, html.iframe

```html
<object data="grafico.svg" type="image/svg+xml" width="300" height="200">
  <p>Il grafico delle chiamate non è disponibile.</p>
</object>
```

## Ridimensionare un SVG con viewBox {#svg-viewbox}
sintassi: <svg viewBox="x y larghezza altezza">
cosa: `viewBox` definisce le coordinate interne dell’SVG: insieme a `width` o al CSS il disegno si ridimensiona senza deformarsi.
cerca: svg viewBox coordinate scala ridimensionare proporzioni preserveAspectRatio vettoriale
livello: medio
vedi: html.svg-in-linea, html.svg-accessibile

```html
<svg viewBox="0 0 100 50" width="200" role="img" aria-label="Rettangolo verde">
  <rect width="100" height="50" fill="seagreen"/>
</svg>
```

## Dare all’icona SVG il colore del testo {#svg-colore-testo}
sintassi: fill="currentColor"
cosa: Con `fill="currentColor"` il disegno prende il `color` del testo che lo circonda: cambia colore con lo stato (hover, tema scuro) senza altro codice.
cerca: svg currentColor colore icona fill stroke tema hover ereditare colore testo
livello: medio
vedi: html.svg-in-linea, html.pulsante-icona

```html
<style>
  button { color: darkred; }
</style>
<button type="button">
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <circle cx="8" cy="8" r="6" fill="currentColor"/>
  </svg>
  Registra
</button>
```

## Riusare un’icona SVG più volte {#svg-sprite}
sintassi: <symbol id="nome"> + <use href="#nome">
cosa: Definisci l’icona una volta con `symbol` e richiamala dove serve con `use`: meno codice ripetuto e un solo posto da modificare.
cerca: svg symbol use sprite icone riutilizzare icona href definizione sprite sheet
livello: avanzato
vedi: html.svg-in-linea

```html
<svg width="0" height="0" aria-hidden="true" style="position: absolute">
  <symbol id="i-stella" viewBox="0 0 24 24">
    <path d="M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z" fill="currentColor"/>
  </symbol>
</svg>
<svg width="24" height="24" aria-hidden="true"><use href="#i-stella"/></svg>
<svg width="48" height="48" aria-hidden="true"><use href="#i-stella"/></svg>
```

## Disegnare su una tela con canvas {#canvas}
ex: pl:html/html-rif-grafica-e-accessibilita#2
sintassi: <canvas width="n" height="n"></canvas>
cosa: `canvas` è una superficie di pixel su cui si disegna con JavaScript; `width` e `height` sono la risoluzione, il CSS cambia solo la dimensione a schermo.
cerca: canvas tela disegno 2d getContext fillRect grafica pixel bitmap javascript
livello: medio
vedi: html.canvas-accessibile, html.svg-in-linea, dom.canvas-contesto

```html
<canvas id="tela" width="200" height="100">Un rettangolo verde.</canvas>
<script>
  const contesto = document.getElementById('tela').getContext('2d')
  contesto.fillStyle = 'seagreen'
  contesto.fillRect(10, 10, 120, 60)
</script>
```

## Rendere accessibile un canvas {#canvas-accessibile}
sintassi: <canvas role="img" aria-label="descrizione">
cosa: Il disegno su un canvas è invisibile agli screen reader: dagli `role="img"` e un `aria-label`, oppure un contenuto interno con i dati.
cerca: canvas accessibile aria-label role img descrizione alternativa screen reader grafico
livello: medio
vedi: html.canvas

```html
<canvas id="grafico" width="200" height="100" role="img"
        aria-label="Barra verde al 60 per cento"></canvas>
<script>
  const c = document.getElementById('grafico').getContext('2d')
  c.fillStyle = 'seagreen'
  c.fillRect(0, 40, 120, 20)
</script>
```

## Scrivere una formula con MathML {#math}
sintassi: <math><mi>x</mi><mo>=</mo><mn>2</mn></math>
cosa: `math` scrive formule direttamente nell’HTML: `mi` per le variabili, `mn` per i numeri, `mo` per gli operatori.
cerca: mathml math formula matematica mi mn mo equazione notazione espressione
livello: medio
vedi: html.math-frazione, html.math-potenza

La formula è testo strutturato: gli screen reader che supportano MathML possono leggerla, un’immagine invece no.

```html
<p>Risolvi:
  <math>
    <mi>x</mi><mo>=</mo><mn>2</mn><mo>+</mo><mn>3</mn>
  </math>
</p>
```

## Scrivere una frazione {#math-frazione}
sintassi: <mfrac><mn>numeratore</mn><mn>denominatore</mn></mfrac>
cosa: `mfrac` mette due espressioni una sopra l’altra con la linea di frazione; `display="block"` centra la formula su una riga propria.
cerca: mathml mfrac frazione numeratore denominatore formula fratto display block
livello: avanzato
vedi: html.math

```html
<math display="block">
  <mfrac>
    <mn>1</mn>
    <mn>2</mn>
  </mfrac>
</math>
```

## Scrivere potenze, pedici e radici {#math-potenza}
sintassi: <msup> · <msub> · <msqrt>
cosa: `msup` alza il secondo elemento ad apice, `msub` lo abbassa a pedice, `msqrt` mette il contenuto sotto il segno di radice.
cerca: mathml msup msub msqrt potenza apice pedice radice quadrata formula esponente
livello: avanzato
vedi: html.math

```html
<math display="block">
  <msup><mi>x</mi><mn>2</mn></msup>
  <mo>+</mo>
  <msqrt><mi>y</mi></msqrt>
</math>
```

## Preparare un modello HTML con template {#template}
ex: pl:html/html-rif-sintassi-e-risorse#7
sintassi: <template> … </template>
cosa: `template` contiene HTML che il browser non mostra né esegue finché non ne copi il contenuto nella pagina con JavaScript.
cerca: template modello html inerte clonare content riutilizzare frammento componente
livello: medio
vedi: dom.template, html.slot

Immagini e script dentro `template` non vengono caricati finché non lo copi.

```html
<template id="riga">
  <li class="contatto"></li>
</template>
<p>Il modello sopra non compare: il suo contenuto è inerte.</p>
```

## Creare uno shadow DOM con slot {#slot}
sintassi: <template shadowrootmode="open"> … <slot name="x"></slot>
cosa: Un `template` con `shadowrootmode` crea uno shadow DOM direttamente nell’HTML; `slot` segna dove va il contenuto passato dall’esterno.
cerca: slot shadow dom shadowrootmode declarative web component incapsulamento template named slot
livello: avanzato
vedi: html.template

Gli stili dentro lo shadow DOM non escono e quelli della pagina non entrano.

```html
<scheda-contatto>
  <template shadowrootmode="open">
    <style>p { border: 1px solid gray; padding: 0.5rem; }</style>
    <p><slot name="nome">Senza nome</slot></p>
  </template>
  <span slot="nome">Anna Bianchi</span>
</scheda-contatto>
```

## Caricare un CSS solo senza JavaScript {#noscript-head}
sintassi: <noscript><link rel="stylesheet" href="…"></noscript>
cosa: Un `noscript` nella `head` può caricare un foglio di stile solo quando JavaScript è spento: utile se uno script nasconde parti della pagina.
cerca: noscript head link stylesheet senza javascript fallback css progressive enhancement
livello: avanzato
vedi: html.noscript

```html
<head>
  <meta charset="utf-8">
  <title>Con ripiego</title>
  <noscript>
    <link rel="stylesheet" href="senza-script.css">
  </noscript>
</head>
```
