---
argomento: prove
titolo: Prove dell’adattatore CSS
---

## Griglia {#t-stile-ok}
cosa: Deve passare: dichiarazioni valide, anche annidate e dentro @media.
cerca: prova collaudo css griglia

```html prepara
<div class="scheda">Anna</div>
```

```css
.scheda {
  display: grid;
  gap: 1rem;
  &:hover { color: rebeccapurple; }
}
@media (width > 600px) {
  .scheda { padding: 2rem; }
}
```

## Proprietà inventata {#t-stile-ko}
cosa: Deve fallire: Chromium scarterebbe la dichiarazione.
cerca: prova collaudo css errore

```css
.scheda {
  colore: rosso;
}
```
