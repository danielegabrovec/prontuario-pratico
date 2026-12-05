---
argomento: prestazioni
titolo: Prestazioni di caricamento
intro: Caricamento differito, priorità, preload e preconnect, ordine degli script, layout stabile e immagini che pesano il giusto.
---

## Caricare un’immagine solo quando serve {#loading-lazy}
sintassi: <img loading="lazy">
cosa: `loading="lazy"` rinvia il download dell’immagine finché sta per entrare nella finestra: risparmia banda su pagine lunghe.
cerca: loading lazy immagini caricamento differito pigro scroll risparmio banda performance
livello: base
vedi: html.loading-eager, html.iframe-lazy, html.immagine-dimensioni

Indica sempre `width` e `height`, altrimenti il testo salta quando l’immagine arriva.

```html
<img src="foto.jpg" alt="Il porto di Genova" width="800" height="533" loading="lazy">
```

## Caricare subito l’immagine principale {#loading-eager}
sintassi: <img loading="eager">
cosa: Le immagini in cima alla pagina vanno caricate subito: `eager` è il comportamento predefinito e va lasciato così per l’immagine più grande visibile.
cerca: loading eager immagine principale lcp hero largest contentful paint priorità
livello: medio
vedi: html.loading-lazy, html.fetchpriority

Rimandare con `lazy` l’immagine principale peggiora il Largest Contentful Paint.

```html
<img src="eroe.jpg" alt="Squadra al lavoro" width="1200" height="500" loading="eager">
```

## Decodificare l’immagine senza bloccare il disegno {#decoding}
sintassi: <img decoding="async">
cosa: Con `decoding="async"` il browser decodifica l’immagine fuori dal flusso principale, senza fermare il resto della pagina; `sync` e `auto` sono le alternative.
cerca: decoding async sync auto immagine decodifica rendering performance thread principale
livello: avanzato
vedi: html.loading-lazy

```html
<img src="foto.jpg" alt="Il porto di Genova" width="800" height="533" decoding="async">
```

## Dare priorità alla risorsa più importante {#fetchpriority}
sintassi: fetchpriority="high|low|auto"
cosa: `fetchpriority="high"` dice al browser di scaricare prima una risorsa, di solito l’immagine più grande visibile all’apertura.
cerca: fetchpriority high priorità download lcp hero immagine principale link preload script
livello: medio
vedi: html.loading-eager, html.fetchpriority-bassa

Usalo su una o due risorse: se tutto è importante, niente lo è.

```html
<img src="eroe.jpg" alt="Squadra al lavoro" width="1200" height="500" fetchpriority="high">
```

## Abbassare la priorità di una risorsa secondaria {#fetchpriority-bassa}
sintassi: fetchpriority="low"
cosa: `fetchpriority="low"` lascia ad altre risorse la banda iniziale: adatto a miniature, immagini di caroselli fuori vista e script non critici.
cerca: fetchpriority low priorità bassa miniature carosello script secondari banda
livello: avanzato
vedi: html.fetchpriority

```html
<img src="miniatura.jpg" alt="Anteprima della guida" width="80" height="80" fetchpriority="low">
```

## Anticipare il download di una risorsa con preload {#preload}
sintassi: <link rel="preload" href="file" as="tipo">
cosa: `preload` dice al browser di scaricare subito una risorsa che scoprirebbe tardi, come un’immagine di sfondo richiamata dal CSS; `as` è obbligatorio.
cerca: preload link rel as risorsa anticipare critica sfondo css caricamento priorità
livello: medio
vedi: html.preload-immagine-srcset, html.preload-font

Precaricare ciò che poi non si usa spreca banda: il browser lo segnala in console.

```html
<link rel="preload" href="eroe.jpg" as="image">
<style>
  .eroe { background-image: url(eroe.jpg); height: 8rem; }
</style>
<div class="eroe" role="img" aria-label="Squadra al lavoro"></div>
```

## Anticipare un’immagine con srcset {#preload-immagine-srcset}
sintassi: <link rel="preload" as="image" imagesrcset="…" imagesizes="…">
cosa: Con `imagesrcset` e `imagesizes` il preload sceglie lo stesso file che sceglierà l’`img`, invece di scaricarne uno inutile.
cerca: preload image imagesrcset imagesizes srcset immagine responsive hero anticipare lcp
livello: avanzato
vedi: html.preload, html.srcset-risparmio

```html
<link rel="preload" as="image" href="eroe-800.jpg"
      imagesrcset="eroe-400.jpg 400w, eroe-800.jpg 800w" imagesizes="100vw">
<img src="eroe-800.jpg" srcset="eroe-400.jpg 400w, eroe-800.jpg 800w" sizes="100vw"
     alt="Squadra al lavoro" width="800" height="400">
```

## Anticipare il caricamento di un font {#preload-font}
sintassi: <link rel="preload" as="font" type="font/woff2" crossorigin>
cosa: Un font si scopre solo quando il CSS lo richiede: il preload lo anticipa; `crossorigin` è obbligatorio, anche se il file è dello stesso sito.
cerca: preload font woff2 crossorigin tipografia caricamento fout flash testo invisibile
livello: medio
vedi: html.preload

Senza `crossorigin` il font viene scaricato due volte.

```html
<link rel="preload" href="font/titolo.woff2" as="font" type="font/woff2" crossorigin>
```

## Aprire in anticipo la connessione a un altro sito {#preconnect}
sintassi: <link rel="preconnect" href="https://origine">
cosa: `preconnect` avvia connessione, DNS e TLS verso un’origine che userai presto, per esempio un servizio di font o di immagini.
cerca: preconnect connessione anticipata tls dns origine terza parte font cdn crossorigin
livello: medio
vedi: html.dns-prefetch

Aggiungi `crossorigin` se la risorsa è un font; limita il numero di `preconnect` a due o tre.

```html
<link rel="preconnect" href="https://example.com">
```

## Risolvere in anticipo il nome di un sito {#dns-prefetch}
sintassi: <link rel="dns-prefetch" href="https://origine">
cosa: `dns-prefetch` fa solo la risoluzione del nome: è più leggero di `preconnect` e va bene per origini usate forse più avanti.
cerca: dns-prefetch dns risoluzione nome dominio origine terza parte anticipare leggero
livello: avanzato
vedi: html.preconnect

```html
<link rel="dns-prefetch" href="https://example.com">
```

## Anticipare un modulo JavaScript {#modulepreload}
sintassi: <link rel="modulepreload" href="modulo.js">
cosa: `modulepreload` scarica e analizza in anticipo un modulo e le sue dipendenze, così `import` non crea una catena di attese.
cerca: modulepreload modulo javascript import dipendenze esm anticipare script module
livello: avanzato
vedi: html.script-ordine, html.script-modulo

```html
<link rel="modulepreload" href="app.js">
<script type="module" src="app.js"></script>
```

## Preparare la pagina che l’utente aprirà dopo {#prefetch}
sintassi: <link rel="prefetch" href="pagina">
cosa: `prefetch` scarica a bassa priorità una risorsa che servirà probabilmente alla navigazione successiva, quando la rete è libera.
cerca: prefetch pagina successiva navigazione anticipare risorsa bassa priorità cache idle
livello: avanzato
vedi: html.preload, html.speculation-rules

```html
<link rel="prefetch" href="pagina-2.html">
```

## Scegliere tra defer, async e module {#script-ordine}
sintassi: <script defer|async|type="module" src="file">
cosa: Senza attributi lo script blocca la lettura; `defer` esegue dopo la pagina e in ordine; `async` appena scaricato, senza ordine; `module` è differito.
cerca: script defer async module ordine esecuzione blocco rendering confronto caricamento
livello: medio
vedi: html.script-defer, html.script-async, html.script-modulo

```html
<script src="libreria.js" defer></script>
<script src="app.js" defer></script>
<script src="statistiche.js" async></script>
<script type="module" src="moduli.js"></script>
```

## Caricare un CSS senza bloccare il disegno {#css-non-bloccante}
sintassi: <link rel="stylesheet" media="print" onload="this.media='all'">
cosa: Un foglio di stile con `media="print"` non blocca il disegno; `onload` lo porta a `all` appena è scaricato. Si usa per CSS non critico.
cerca: css non bloccante render blocking media print onload stylesheet asincrono critical css
livello: avanzato
vedi: html.stile-stampa, html.noscript-head

Prevedi un `noscript` di riserva per chi ha JavaScript spento; il CSS critico resta nella pagina.

```html
<link rel="stylesheet" href="secondario.css" media="print" onload="this.media = 'all'">
<noscript>
  <link rel="stylesheet" href="secondario.css">
</noscript>
```

## Evitare i salti con dimensioni e proporzioni {#aspect-ratio-immagine}
sintassi: img { max-width: 100%; height: auto }
cosa: `width` e `height` dichiarano la proporzione; con `height: auto` nel CSS l’immagine si adatta alla colonna e lo spazio è già riservato prima del download.
cerca: layout shift cls immagine responsive width height auto proporzione max-width salto contenuto
livello: base
vedi: html.immagine-dimensioni

```html
<style>
  img { max-width: 100%; height: auto; }
</style>
<img src="lago.jpg" alt="Il lago al tramonto" width="800" height="533">
```

## Riservare lo spazio a contenuti che arrivano dopo {#spazio-riservato}
sintassi: .contenitore { aspect-ratio: 16 / 9 }
cosa: Per mappe, video e widget caricati da script, riserva lo spazio con `aspect-ratio` o `min-height`: il testo sotto non si sposta quando arrivano.
cerca: layout shift cls spazio riservato aspect-ratio min-height placeholder widget mappa annunci
livello: medio
vedi: html.aspect-ratio-immagine, html.iframe-proporzioni

```html
<style>
  .mappa { aspect-ratio: 16 / 9; background: whitesmoke; }
</style>
<div class="mappa" id="mappa">Caricamento della mappa…</div>
```

## Scaricare immagini della dimensione giusta {#srcset-risparmio}
sintassi: <img srcset="file 480w, …" sizes="…">
cosa: Un `sizes` corretto fa scaricare ai telefoni file piccoli; se scrivi `100vw` per una colonna stretta, il browser prende file molto più grandi del necessario.
cerca: srcset sizes risparmio banda immagini responsive file giusto peso telefono larghezza colonna
livello: medio
vedi: html.srcset-larghezze, html.picture-formati

```html
<img src="foto-480.jpg"
     srcset="foto-480.jpg 480w, foto-960.jpg 960w, foto-1920.jpg 1920w"
     sizes="(min-width: 60em) 33vw, 100vw"
     alt="Il porto di Genova" width="960" height="640" loading="lazy">
```

## Caricare un video incorporato solo al clic {#facciata-embed}
sintassi: anteprima + pulsante → crea l’iframe al clic
cosa: Mostri un’immagine con un pulsante e crei l’`iframe` solo quando l’utente lo preme: la pagina non scarica il lettore finché non serve.
cerca: facade lite embed video iframe clic caricare dopo youtube anteprima pulsante lazy
livello: avanzato
vedi: html.iframe, html.iframe-lazy

```html
<button type="button" id="carica" aria-label="Carica il video">
  <img src="anteprima.jpg" alt="" width="320" height="180">
</button>
<script>
  document.getElementById('carica').addEventListener('click', (e) => {
    const frame = document.createElement('iframe')
    frame.src = 'video.html'
    frame.title = 'Video della lezione'
    frame.width = 320
    frame.height = 180
    e.currentTarget.replaceWith(frame)
  })
</script>
```

## Precaricare le pagine probabili {#speculation-rules}
sintassi: <script type="speculationrules"> { "prefetch": […] } </script>
cosa: Un blocco JSON `speculationrules` dice al browser quali pagine scaricare (`prefetch`) o preparare (`prerender`) in anticipo, per aprirle all’istante.
cerca: speculation rules prefetch prerender navigazione istantanea pagine anticipare script json chromium
livello: avanzato
vedi: html.prefetch

Lo supportano soprattutto i browser basati su Chromium; dove non è supportato viene ignorato senza errori.

```html
<script type="speculationrules">
{
  "prefetch": [
    { "urls": ["pagina-2.html"] }
  ]
}
</script>
```
