---
argomento: prove
titolo: Prove dell’adattatore HTML
---

## Pagina con risorse {#t-pagina-ok}
cosa: Deve passare: immagini, foglio di stile e script relativi ricevono un segnaposto.
cerca: prova collaudo html risorse segnaposto

```html
<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <title>Rubrica</title>
  <link rel="stylesheet" href="stile.css">
</head>
<body>
  <img src="anna.jpg" alt="Anna">
  <script src="app.js"></script>
</body>
</html>
```

## Script che sbaglia {#t-script-ko}
cosa: Deve fallire: lo script cerca un elemento che non c’è.
cerca: prova collaudo html script errore

```html
<p id="saluto">Ciao</p>
<script>
  document.getElementById('titolo').textContent = 'Rubrica'
</script>
```
