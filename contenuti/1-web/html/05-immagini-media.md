---
argomento: immagini-media
titolo: Immagini, audio e video
intro: Immagini con testo alternativo, versioni adattive, figure, SVG in linea, audio, video e sottotitoli.
---

## Inserire un’immagine {#immagine}
ex: rp:html/4#5
sintassi: <img src="percorso" alt="descrizione">
cosa: `img` mostra un’immagine; `src` è il file e `alt` il testo che la sostituisce quando non si vede o non si può leggere.
cerca: img src immagine foto picture inserire jpg png webp tag image
livello: base
prova: doc
vedi: html.testo-alternativo, html.immagine-dimensioni

`img` è un elemento void: non ha tag di chiusura.

```html
<img src="anna.jpg" alt="Anna Bianchi sorride">
```

## Scrivere un buon testo alternativo {#testo-alternativo}
sintassi: alt="descrizione di ciò che serve capire"
cosa: L’`alt` descrive la funzione dell’immagine nel contesto, in poche parole: lo leggono screen reader e motori di ricerca.
cerca: alt testo alternativo accessibilità descrizione immagine screen reader seo mancante
livello: base
prova: doc

Non iniziare con «immagine di»: lo screen reader dice già che è un’immagine.

```html
<img src="grafico.png" alt="Le chiamate crescono da 12 a 25 minuti tra maggio e giugno">
```

## Segnare un’immagine solo decorativa {#immagine-decorativa}
sintassi: alt=""
cosa: Un `alt` vuoto dice agli screen reader di ignorare l’immagine: serve per fregi e sfondi senza informazione.
cerca: alt vuoto decorativa decorative ignorare screen reader fregio separatore
livello: base
prova: doc

Non togliere l’attributo: senza `alt` alcuni screen reader leggono il nome del file.

```html
<img src="onda.svg" alt="" width="200" height="20">
```

## Indicare larghezza e altezza dell’immagine {#immagine-dimensioni}
sintassi: <img width="n" height="n">
cosa: Dichiarare le dimensioni riserva lo spazio prima del caricamento ed evita che il testo «salti» quando arriva l’immagine.
cerca: width height dimensioni layout shift cls salto contenuto proporzioni riservare spazio
livello: base
vedi: html.aspect-ratio-immagine
prova: doc

I valori sono pixel senza unità; con `max-width: 100%` nel CSS l’immagine resta fluida.

```html
<img src="lago.jpg" alt="Il lago al tramonto" width="800" height="533">
```

## Usare un’immagine SVG {#immagine-svg}
sintassi: <img src="file.svg" alt="descrizione">
cosa: Un file SVG si inserisce come una qualunque immagine e resta nitido a ogni dimensione; adatto a loghi e icone.
cerca: svg img vettoriale logo icona scalabile file svg immagine nitida
livello: base
prova: doc
vedi: html.svg-in-linea

```html
<img src="logo.svg" alt="Studio Bianchi" width="160" height="48">
```

## Fornire più densità di pixel {#srcset-densita}
sintassi: <img srcset="file 1x, file-2x 2x">
cosa: Con i descrittori `1x` e `2x` il browser sceglie la versione giusta per schermi normali o ad alta densità (retina).
cerca: srcset 1x 2x retina densità pixel hd schermi alta risoluzione dpr
livello: medio
prova: doc

```html
<img src="logo.png"
     srcset="logo.png 1x, logo@2x.png 2x"
     alt="Studio Bianchi" width="160" height="48">
```

## Fornire più larghezze dell’immagine {#srcset-larghezze}
sintassi: <img srcset="file 400w, …" sizes="…">
cosa: Con i descrittori `w` il browser sceglie il file più adatto; `sizes` dice quanto spazio occupa l’immagine nella pagina.
cerca: srcset sizes w larghezza responsive immagini adattive viewport scegliere file
livello: medio
vedi: html.picture-ritaglio, html.ricetta-immagine-responsive
prova: doc

```html
<img src="foto-800.jpg"
     srcset="foto-400.jpg 400w, foto-800.jpg 800w, foto-1600.jpg 1600w"
     sizes="(min-width: 60em) 50vw, 100vw"
     alt="Il porto di Genova" width="800" height="533">
```

## Offrire formati moderni con un ripiego {#picture-formati}
sintassi: <picture><source type="image/avif"><img></picture>
cosa: `picture` elenca le versioni per formato; il browser usa la prima che sa leggere e `img` è il ripiego obbligatorio.
cerca: picture source type avif webp jpeg formato moderno fallback compressione
livello: medio
prova: doc

```html
<picture>
  <source srcset="foto.avif" type="image/avif">
  <source srcset="foto.webp" type="image/webp">
  <img src="foto.jpg" alt="Mercato in piazza" width="800" height="533">
</picture>
```

## Cambiare ritaglio in base allo schermo {#picture-ritaglio}
ex: rp:html/4#7
sintassi: <source media="(max-width: 40em)" srcset="…">
cosa: Con `media` su `source` mostri un’immagine diversa (art direction), per esempio un ritaglio verticale sul telefono.
cerca: art direction picture media query ritaglio mobile verticale source immagini diverse
livello: medio
vedi: html.srcset-larghezze, html.ricetta-immagine-responsive
prova: doc

```html
<picture>
  <source media="(max-width: 40em)" srcset="eroe-stretto.jpg">
  <img src="eroe-largo.jpg" alt="Squadra al lavoro" width="1200" height="500">
</picture>
```

## Cambiare immagine con il tema scuro {#picture-tema}
sintassi: <source media="(prefers-color-scheme: dark)" srcset="…">
cosa: Una `source` con `prefers-color-scheme` serve la versione dell’immagine adatta al tema chiaro o scuro del sistema.
cerca: dark mode tema scuro immagine prefers-color-scheme logo versione chiara scura picture
livello: avanzato
prova: doc

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="logo-chiaro.svg">
  <img src="logo-scuro.svg" alt="Studio Bianchi" width="160" height="48">
</picture>
```

## Aggiungere una didascalia a un’immagine {#figura}
ex: rp:html/4#8
sintassi: <figure><img><figcaption>testo</figcaption></figure>
cosa: `figure` raggruppa un contenuto autonomo (immagine, grafico, codice) con la sua didascalia in `figcaption`.
cerca: figure figcaption didascalia immagine caption legenda grafico blocco autonomo
livello: base
prova: doc

La didascalia completa l’`alt`, non lo sostituisce.

```html
<figure>
  <img src="porto.jpg" alt="Navi ormeggiate al tramonto" width="600" height="400">
  <figcaption>Il porto di Genova, 2027.</figcaption>
</figure>
```

## Disegnare con SVG dentro la pagina {#svg-in-linea}
ex: rp:html/4#9
sintassi: <svg width="n" height="n"> … </svg>
cosa: L’elemento `svg` disegna forme vettoriali direttamente nel markup, e si può stilare e animare con il CSS.
cerca: svg inline vettoriale cerchio rettangolo disegno forme icona grafica linea
livello: base

```html
<svg width="120" height="60" viewBox="0 0 120 60" aria-hidden="true">
  <rect width="120" height="60" fill="seagreen"/>
  <circle cx="30" cy="30" r="18" fill="white"/>
</svg>
```

## Rendere accessibile un SVG {#svg-accessibile}
sintassi: <svg role="img" aria-labelledby="id"><title id="id">
cosa: Con `role="img"` e un `title` collegato da `aria-labelledby`, lo screen reader legge l’SVG come un’immagine con quel nome.
cerca: svg accessibile role img title aria-labelledby descrizione icona significativa
livello: medio
vedi: html.svg-in-linea

```html
<svg width="120" height="60" role="img" aria-labelledby="t-grafico">
  <title id="t-grafico">Barra verde: il 60 per cento è completato</title>
  <rect width="120" height="60" fill="lightgray"/>
  <rect width="72" height="60" fill="seagreen"/>
</svg>
```

## Rendere cliccabili zone di un’immagine {#mappa-immagine}
sintassi: <img usemap="#nome"> <map name="nome"><area></map>
cosa: `map` e `area` definiscono zone cliccabili sopra un’immagine, ognuna con forma, coordinate e collegamento.
cerca: map area image map usemap zone cliccabili coordinate rect circle poly mappa
livello: avanzato
prova: doc

Ogni `area` ha bisogno di `alt`; per layout flessibili meglio SVG con link.

```html
<img src="piantina.png" alt="Piantina dell’ufficio" usemap="#ufficio" width="400" height="300">
<map name="ufficio">
  <area shape="rect" coords="0,0,200,150" href="sala-riunioni.html" alt="Sala riunioni">
  <area shape="rect" coords="200,0,400,150" href="cucina.html" alt="Cucina">
</map>
```

## Inserire un brano audio {#audio}
sintassi: <audio src="file" controls preload="none">
cosa: `audio` con `controls` mostra il lettore del browser; senza `controls` non si vede niente.
cerca: audio player mp3 suono lettore musica controls riprodurre podcast
livello: base
vedi: html.preload-media

Tra gli attributi anche `loop` e `muted`; il browser blocca la riproduzione automatica con suono.

```html
<audio src="messaggio.mp3" controls preload="none">
  Il tuo browser non supporta l’audio.
</audio>
```

## Offrire più formati audio {#audio-sorgenti}
sintassi: <audio><source src="a.ogg" type="audio/ogg"><source src="a.mp3" type="audio/mpeg"></audio>
cosa: Più `source` dentro `audio` permettono al browser di scegliere il primo formato che sa riprodurre.
cerca: source audio mp3 ogg wav aac formati compatibilità type mime sorgenti
livello: medio

```html
<audio controls preload="none">
  <source src="intervista.ogg" type="audio/ogg">
  <source src="intervista.mp3" type="audio/mpeg">
</audio>
```

## Aggiungere una trascrizione all’audio {#audio-trascrizione}
sintassi: <figure><figcaption>titolo</figcaption><audio></audio></figure> + link
cosa: Un testo scritto accanto all’audio lo rende accessibile a chi non può ascoltare e utile a chi preferisce leggere.
cerca: trascrizione audio podcast accessibilità sordi testo alternativo transcript figcaption
livello: medio

```html
<figure>
  <figcaption>Intervista a Marco Conti</figcaption>
  <audio src="intervista.mp3" controls preload="none"></audio>
  <p><a href="intervista.html">Leggi la trascrizione</a></p>
</figure>
```

## Inserire un video {#video}
ex: rp:html/4#10
sintassi: <video src="file" controls width="n" height="n">
cosa: `video` mostra il lettore del browser quando c’è `controls`; indica `width` e `height` per riservare lo spazio.
cerca: video player mp4 webm lettore filmato controls riprodurre inserire film
livello: base
vedi: html.preload-media

```html
<video src="lezione.mp4" controls preload="none" width="480" height="270">
  Il tuo browser non riproduce i video.
</video>
```

## Offrire più formati video {#video-sorgenti}
sintassi: <video><source src="v.webm" type="video/webm"><source src="v.mp4" type="video/mp4"></video>
cosa: Il browser usa la prima `source` che sa decodificare; il testo dentro `video` è il ripiego per i browser antichi.
cerca: source video webm mp4 formati compatibilità type mime sorgenti codec h264
livello: medio
vedi: html.sottotitoli, html.ricetta-video

```html
<video controls preload="none" width="480" height="270">
  <source src="lezione.webm" type="video/webm">
  <source src="lezione.mp4" type="video/mp4">
</video>
```

## Mostrare un’immagine prima della riproduzione {#video-poster}
sintassi: <video poster="immagine.jpg">
cosa: `poster` è la copertina mostrata finché non si preme play; senza, il browser usa il primo fotogramma, quando lo ha.
cerca: poster copertina anteprima video thumbnail immagine iniziale fotogramma
livello: medio
prova: doc

```html
<video src="lezione.mp4" controls preload="none" poster="lezione.jpg" width="480" height="270"></video>
```

## Far partire un video da solo, muto, in loop {#video-autoplay}
sintassi: <video autoplay muted loop playsinline>
cosa: I browser avviano da sole di norma solo le clip mute: `muted` è obbligatorio per `autoplay`; `playsinline` evita il tutto schermo su iPhone.
cerca: autoplay muted loop playsinline sfondo video animazione gif sostituto ripetizione
livello: medio
prova: doc

Per un video senza controlli prevedi sempre un modo per fermarlo.

```html
<video src="sfondo.mp4" autoplay muted loop playsinline width="480" height="270"></video>
```

## Scegliere quanto caricare con preload {#preload-media}
sintassi: preload="none|metadata|auto"
cosa: `none` non scarica nulla finché non premi play; `metadata` solo durata e dimensioni; `auto` lascia decidere al browser.
cerca: preload none metadata auto caricamento video audio dati risparmio banda
livello: medio

```html
<video src="lezione.mp4" controls preload="none" width="480" height="270"></video>
<audio src="brano.mp3" controls preload="none"></audio>
```

## Aggiungere i sottotitoli a un video {#sottotitoli}
sintassi: <track kind="subtitles" src="file.vtt" srclang="it" label="Italiano">
cosa: `track` collega un file WebVTT con i sottotitoli; il lettore li mostra quando chi guarda li attiva.
cerca: track vtt webvtt sottotitoli subtitles captions kind srclang accessibilità
livello: medio

`kind` può essere anche `captions` (con effetti sonori), `descriptions` o `chapters`.

```html
<video controls preload="none" width="480" height="270">
  <source src="lezione.mp4" type="video/mp4">
  <track kind="subtitles" src="lezione-it.vtt" srclang="it" label="Italiano">
</video>
```

## Mostrare un’alternativa se il media non parte {#media-alternativa}
sintassi: <video> … contenuto alternativo … </video>
cosa: Il contenuto dentro `video` o `audio` compare solo se il browser non li supporta: un link al file è il ripiego più semplice.
cerca: fallback alternativa video audio non supportato ripiego link scarica contenuto interno
livello: base

```html
<video controls preload="none" width="480" height="270">
  <source src="lezione.mp4" type="video/mp4">
  <p>Non puoi vedere il video qui: <a href="lezione.mp4">scaricalo</a>.</p>
</video>
```
