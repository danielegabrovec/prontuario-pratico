---
argomento: prove
titolo: Prove dell’adattatore Tailwind
---

## Scheda con classi valide {#t-scheda-ok}
cosa: Deve passare: classi vere, varianti, valori arbitrari, group, una classe js- e una definita nel CSS.
cerca: prova collaudo tailwind classi

```css prepara
@import "tailwindcss";
@theme { --color-marca: oklch(0.55 0.2 250); }
.scheda-rubrica { border-width: 1px; }
```

```js prepara
const p = document.querySelector('p')
console.log(getComputedStyle(p).fontWeight, getComputedStyle(p).paddingTop)
```

```html
<div class="scheda-rubrica group js-apri grid gap-2 rounded-lg bg-marca p-4 md:flex hover:bg-blue-600">
  <p class="font-bold pt-[3px] text-white group-hover:underline">Anna Bianchi</p>
</div>
```

```uscita
700 3px
```

## Utilità propria dal foglio {#t-foglio-ok}
cosa: Deve passare: l’esempio è il foglio Tailwind con @utility, il markup è in html prepara.
cerca: prova collaudo tailwind utility foglio

```html prepara
<p class="contenuto text-sm">Marco Conti</p>
```

```css
@utility contenuto {
  max-width: 60ch;
}
```

## Classe scritta male {#t-classe-ko}
cosa: Deve fallire: text-rosso non esiste in Tailwind.
cerca: prova collaudo tailwind errore classe

```html
<p class="text-rosso font-bold">Giulia Amato</p>
```

## Apply di una classe inesistente {#t-apply-ko}
cosa: Deve fallire: @apply di un’utilità che non c’è, il foglio non compila.
cerca: prova collaudo tailwind apply

```html prepara
<button class="bottone">Salva</button>
```

```css
@layer components {
  .bottone { @apply px-4 py-2 bordo-arrotondato; }
}
```
