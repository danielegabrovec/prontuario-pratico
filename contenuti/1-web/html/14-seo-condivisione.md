---
argomento: seo-condivisione
titolo: Motori di ricerca e condivisione
intro: title e description, canonical, robots, anteprime Open Graph e Twitter card, icone, manifest, dati strutturati JSON-LD e versioni in più lingue.
---

## Scrivere un title efficace per i risultati {#title-seo}
sintassi: <title>Argomento – Nome del sito</title>
cosa: Il `title` è il titolo cliccabile nei risultati di ricerca: descrivi la pagina in circa 60 caratteri, con la parola chiave all’inizio e il sito in fondo.
cerca: title seo titolo pagina risultati google lunghezza parola chiave serp snippet
livello: base
vedi: html.titolo-pagina, html.meta-description

Ogni pagina deve avere un titolo diverso: titoli uguali confondono utenti e motori.

```html
<title>Importare i contatti in rubrica – Studio Bianchi</title>
```

## Scrivere la descrizione della pagina {#meta-description}
ex: rp:html/1#5
sintassi: <meta name="description" content="riassunto">
cosa: La descrizione è il riassunto che i motori mostrano sotto il titolo; scrivine una diversa per pagina, di circa 120–160 caratteri.
cerca: meta description descrizione seo snippet google riassunto risultati ricerca content
concetto: web.metadati
livello: base
vedi: html.title-seo, html.open-graph

Il motore può riscriverla se non coincide con ciò che l’utente cerca.

```html
<meta name="description" content="Come importare i contatti da un file CSV nella rubrica in tre passaggi.">
```

## Indicare l’indirizzo preferito della pagina {#canonical}
sintassi: <link rel="canonical" href="url-preferito">
cosa: `canonical` dice ai motori qual è l’indirizzo principale quando la stessa pagina si raggiunge con più URL (parametri, `www`, `http`).
cerca: canonical url preferito duplicati contenuto duplicato parametri seo rel canonical
livello: medio
vedi: html.meta-robots

Usa sempre un indirizzo assoluto; una pagina può puntare anche a sé stessa.

```html
<link rel="canonical" href="https://example.com/guide/importare-contatti">
```

## Dare istruzioni ai motori con meta robots {#meta-robots}
sintassi: <meta name="robots" content="direttive">
cosa: `robots` dice ai motori se indicizzare la pagina (`index`, `noindex`) e se seguirne i link (`follow`, `nofollow`).
cerca: meta robots index noindex follow nofollow indicizzazione crawler motori istruzioni
livello: medio
vedi: html.noindex, html.rel-seo

Senza il tag, il valore predefinito è `index, follow`.

```html
<meta name="robots" content="index, follow">
```

## Escludere una pagina dai risultati {#noindex}
sintassi: <meta name="robots" content="noindex">
cosa: `noindex` toglie la pagina dall’indice dei motori; serve per pagine di ringraziamento, di prova o riservate.
cerca: noindex escludere pagina risultati google deindicizzare privata ringraziamento robots txt
livello: medio
vedi: html.meta-robots

Il file `robots.txt` blocca la scansione, non l’indicizzazione: se la pagina è bloccata il motore non legge il `noindex`.

```html
<meta name="robots" content="noindex, nofollow">
```

## Limitare anteprime e riassunti nei risultati {#robots-snippet}
sintassi: content="max-snippet:n, max-image-preview:large"
cosa: Le direttive `max-snippet`, `max-image-preview` e `nosnippet` controllano quanto testo e quali immagini i motori possono mostrare.
cerca: max-snippet max-image-preview nosnippet robots anteprima risultati immagine testo limite
livello: avanzato
vedi: html.meta-robots

```html
<meta name="robots" content="max-snippet:160, max-image-preview:large">
```

## Impostare l’anteprima con Open Graph {#open-graph}
ex: rp:html/1#6
sintassi: <meta property="og:title" content="…">
cosa: I tag Open Graph scelgono titolo, descrizione e indirizzo dell’anteprima quando il link è condiviso su social, chat e app di messaggi.
cerca: open graph og title description url condivisione anteprima facebook linkedin whatsapp social
livello: base
vedi: html.og-immagine, html.twitter-card

```html
<meta property="og:title" content="Importare i contatti">
<meta property="og:description" content="Tre passaggi per importare la rubrica da CSV.">
<meta property="og:url" content="https://example.com/guide/importare-contatti">
<meta property="og:type" content="website">
```

## Scegliere l’immagine di anteprima {#og-immagine}
sintassi: <meta property="og:image" content="url-assoluto">
cosa: `og:image` è l’immagine mostrata nell’anteprima: indirizzo assoluto, circa 1200 × 630 pixel; `og:image:alt` la descrive a chi non la vede.
cerca: og image immagine anteprima condivisione 1200x630 dimensioni alt social card
livello: medio
vedi: html.open-graph

```html
<meta property="og:image" content="https://example.com/img/anteprima.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="La rubrica con l’elenco dei contatti">
```

## Dichiarare una pagina come articolo {#og-articolo}
sintassi: <meta property="og:type" content="article">
cosa: Con `og:type` impostato su `article` puoi aggiungere data di pubblicazione e autore, che alcune piattaforme mostrano nell’anteprima.
cerca: og type article published_time author articolo blog data pubblicazione autore open graph
livello: avanzato
vedi: html.open-graph

```html
<meta property="og:type" content="article">
<meta property="article:published_time" content="2026-03-14T09:00:00+01:00">
<meta property="article:author" content="https://example.com/autori/anna-bianchi">
```

## Indicare nome del sito e lingua nell’anteprima {#og-sito-lingua}
sintassi: og:site_name · og:locale
cosa: `og:site_name` mostra il nome del sito accanto al titolo; `og:locale` dichiara la lingua e `og:locale:alternate` le traduzioni.
cerca: og site_name locale lingua traduzione nome sito open graph it_IT alternate
livello: avanzato
vedi: html.open-graph, html.hreflang-alternate

```html
<meta property="og:site_name" content="Studio Bianchi">
<meta property="og:locale" content="it_IT">
<meta property="og:locale:alternate" content="en_GB">
```

## Impostare l’anteprima su X con la Twitter card {#twitter-card}
sintassi: <meta name="twitter:card" content="summary_large_image">
cosa: `twitter:card` sceglie il formato dell’anteprima su X: `summary` con immagine piccola o `summary_large_image` con immagine larga.
cerca: twitter card x summary_large_image anteprima condivisione tweet twitter title image
livello: medio
vedi: html.open-graph

I campi `twitter:*` mancanti ricadono sui tag Open Graph.

```html
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Importare i contatti">
<meta name="twitter:description" content="Tre passaggi per importare la rubrica.">
<meta name="twitter:image" content="https://example.com/img/anteprima.png">
```

## Collegare l’icona del sito {#favicon}
sintassi: <link rel="icon" href="file" sizes="32x32">
cosa: `link rel="icon"` collega la favicon mostrata nella scheda del browser, nei preferiti e nei risultati di ricerca.
cerca: favicon icona sito scheda browser ico png link rel icon tab segnalibro
livello: base
vedi: html.favicon-formati

```html
<link rel="icon" href="favicon.ico" sizes="32x32">
```

## Offrire la favicon in più formati {#favicon-formati}
sintassi: <link rel="icon" type="image/svg+xml">
cosa: Un’icona SVG resta nitida a ogni dimensione e può cambiare colore con il tema chiaro o scuro; un file ICO di riserva copre i browser più vecchi.
cerca: favicon svg ico formati tema scuro dark vettoriale fallback sizes any
livello: medio
vedi: html.favicon, html.apple-touch-icon

```html
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" href="icona.svg" type="image/svg+xml">
```

## Impostare l’icona per la schermata Home di iOS {#apple-touch-icon}
sintassi: <link rel="apple-touch-icon" href="icona-180.png">
cosa: `apple-touch-icon` è l’icona usata da iPhone e iPad quando aggiungi il sito alla schermata Home: PNG di 180 × 180 pixel, senza trasparenza.
cerca: apple-touch-icon ios iphone ipad schermata home icona 180 aggiungi home screen
livello: medio
vedi: html.favicon

```html
<link rel="apple-touch-icon" href="icona-180.png">
```

## Collegare il manifest dell’app web {#manifest}
sintassi: <link rel="manifest" href="manifest.webmanifest">
cosa: Il manifest descrive nome, icone e colori del sito perché si possa installare come app (PWA) dal browser.
cerca: manifest webmanifest pwa installabile app web icone nome link rel manifest
livello: medio
vedi: html.manifest-json, html.meta-theme-color

```html
<link rel="manifest" href="manifest.webmanifest">
```

## Scrivere il file manifest {#manifest-json}
sintassi: { "name": "…", "icons": […], "start_url": "/" }
cosa: Il manifest è un file JSON con `name`, `short_name`, `start_url`, `display`, i colori e le `icons`, di solito da 192 e 512 pixel.
cerca: manifest json pwa name short_name start_url display standalone icons theme_color
livello: medio
vedi: html.manifest

```json
{
  "name": "Rubrica Bianchi",
  "short_name": "Rubrica",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#2c6285",
  "icons": [
    { "src": "icona-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

## Descrivere l’organizzazione con dati strutturati {#json-ld}
sintassi: <script type="application/ld+json"> { … } </script>
cosa: JSON-LD è un blocco di dati con vocabolario schema.org che aiuta i motori a capire chi sei; non è visibile nella pagina.
cerca: json-ld dati strutturati schema.org organization rich results seo script ld+json
livello: medio
vedi: html.json-ld-articolo

Il contenuto descritto deve comparire anche nella pagina.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Studio Bianchi",
  "url": "https://example.com/"
}
</script>
```

## Descrivere un articolo con JSON-LD {#json-ld-articolo}
sintassi: "@type": "Article"
cosa: Un blocco `Article` indica titolo, data e autore; i motori possono usarlo per i risultati arricchiti.
cerca: json-ld article articolo headline datePublished author schema.org risultati arricchiti blog
livello: avanzato
vedi: html.json-ld, html.autore-articolo

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Importare i contatti",
  "datePublished": "2026-03-14",
  "author": { "@type": "Person", "name": "Anna Bianchi" }
}
</script>
```

## Descrivere le briciole di pane con JSON-LD {#json-ld-briciole}
sintassi: "@type": "BreadcrumbList"
cosa: `BreadcrumbList` elenca il percorso della pagina nel sito, così il motore può mostrarlo sotto il titolo dei risultati.
cerca: json-ld breadcrumb breadcrumblist briciole percorso schema.org navigazione risultati
livello: avanzato
vedi: html.json-ld, html.ricetta-briciole

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home",
      "item": "https://example.com/" },
    { "@type": "ListItem", "position": 2, "name": "Guide" }
  ]
}
</script>
```

## Segnalare le versioni in altre lingue {#hreflang-alternate}
sintassi: <link rel="alternate" hreflang="codice" href="url">
cosa: I `link` con `hreflang` dicono ai motori quali pagine sono la stessa in altre lingue, così mostrano all’utente quella giusta.
cerca: hreflang alternate lingue traduzioni multilingua versioni pagina seo internazionale link
livello: medio
vedi: html.hreflang, html.hreflang-default

Ogni versione deve elencarle tutte, compresa sé stessa.

```html
<link rel="alternate" hreflang="it" href="https://example.com/it/">
<link rel="alternate" hreflang="en" href="https://example.com/en/">
```

## Indicare la pagina per lingue non previste {#hreflang-default}
sintassi: hreflang="x-default"
cosa: `x-default` indica la pagina da mostrare a chi parla una lingua che non hai tradotto, o la pagina che sceglie la lingua.
cerca: x-default hreflang lingua predefinita selettore lingua fallback internazionale pagina scelta
livello: avanzato
vedi: html.hreflang-alternate

```html
<link rel="alternate" hreflang="x-default" href="https://example.com/">
<link rel="alternate" hreflang="it" href="https://example.com/it/">
```

## Annunciare un feed RSS {#feed-rss}
sintassi: <link rel="alternate" type="application/rss+xml" href="feed">
cosa: Questo `link` fa scoprire il feed del sito ai lettori RSS e ai browser, senza che l’utente conosca l’indirizzo.
cerca: rss atom feed autodiscovery link alternate blog novità lettore sindacazione
livello: medio

```html
<link rel="alternate" type="application/rss+xml" title="Novità di Studio Bianchi" href="feed.xml">
```

## Limitare l’indirizzo inviato ai siti collegati {#meta-referrer}
sintassi: <meta name="referrer" content="criterio">
cosa: `referrer` decide quale parte dell’indirizzo di questa pagina viene inviata quando si segue un link; riduce le informazioni che escono dal sito.
cerca: referrer policy privacy meta strict-origin no-referrer link esterni indirizzo provenienza
livello: avanzato
vedi: html.link-esterno

Un valore sicuro e diffuso è `strict-origin-when-cross-origin`.

```html
<meta name="referrer" content="strict-origin-when-cross-origin">
```
