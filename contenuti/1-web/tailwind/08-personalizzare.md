---
argomento: personalizzare
titolo: Personalizzare il tema
intro: Colori, font e breakpoint propri con @theme, valori arbitrari, variabili CSS e sorgenti extra.
---

## Aggiungere colori propri al tema {#tema-variabili}
sintassi: @theme { --color-marchio: #2c6285; }
cosa: Ogni variabile `--color-*` dentro `@theme` diventa un colore del tema e genera `bg-marchio`, `text-marchio`, `border-marchio` e le altre utility.
cerca: theme tema variabili colore personalizzato brand marchio design token configurazione
livello: base
concetto: web.variabile-css
vedi: tailwind.tema-colori-scala, tailwind.variabile-in-classe, css.var-dichiara

Il nome dopo `--color-` è quello che scrivi nelle classi. Il tema crea anche la variabile CSS `var(--color-marchio)`, utilizzabile nel CSS normale.

```css prepara
@import "tailwindcss";
@theme {
  --color-marchio: #2c6285;
  --color-marchio-chiaro: #d9e8f1;
}
```

```html
<p class="bg-marchio-chiaro p-3 text-marchio">Colori presi dal tema</p>
<button type="button" class="mt-2 rounded bg-marchio px-4 py-2 text-white">Salva</button>
```

## Una scala di gradazioni per il colore proprio {#tema-colori-scala}
sintassi: --color-marchio-100: …; --color-marchio-500: …; --color-marchio-900: …;
cosa: Definisci più gradazioni con lo stesso prefisso: si usano come i colori standard (`bg-marchio-100`, `text-marchio-900`).
cerca: scala gradazioni 50 500 900 palette brand shade reset initial tavolozza
livello: medio
vedi: tailwind.tema-variabili, tailwind.colori

Per eliminare i colori predefiniti e tenere solo i tuoi, aggiungi `--color-*: initial;` all’inizio del `@theme`.

```css prepara
@import "tailwindcss";
@theme {
  --color-marchio-100: #d9e8f1;
  --color-marchio-500: #2c6285;
  --color-marchio-900: #11283a;
}
```

```html
<div class="bg-marchio-100 p-4 text-marchio-900">
  <span class="rounded bg-marchio-500 px-2 py-1 text-white">Famiglia</span>
</div>
```

## Usare un font proprio {#tema-font}
sintassi: @theme { --font-titolo: Georgia, serif; }
cosa: Una variabile `--font-*` nel tema crea la classe corrispondente: `--font-titolo` diventa `font-titolo`.
cerca: font famiglia carattere tipografia serif sans theme font-family personalizzato titolo
livello: base
vedi: tailwind.tema-variabili, css.font-family

Per un font web carica prima i file con `@font-face` o `@import url(…)`. Per cambiare il font di tutto il sito ridefinisci `--font-sans`.

```css prepara
@import "tailwindcss";
@theme {
  --font-titolo: Georgia, "Times New Roman", serif;
}
```

```html
<h1 class="font-titolo text-3xl font-bold">Rubrica di famiglia</h1>
<p class="font-sans">Il corpo del testo resta nel font normale.</p>
```

## Un breakpoint tutto tuo {#breakpoint-proprio}
sintassi: @theme { --breakpoint-3xl: 120rem; }
cosa: Una variabile `--breakpoint-*` crea il prefisso omonimo: `--breakpoint-3xl` abilita `3xl:`, valido dai 120rem in su.
cerca: breakpoint personalizzato schermo grande 3xl soglia theme responsive ultra largo
livello: medio
vedi: tailwind.mobile-first, tailwind.soglia-arbitraria

Un prefisso nuovo si ordina da solo secondo il valore: non devi riscrivere gli altri breakpoint.

```css prepara
@import "tailwindcss";
@theme {
  --breakpoint-3xl: 120rem;
}
```

```html
<div class="grid grid-cols-2 gap-3 3xl:grid-cols-6">
  <p class="bg-sky-100 p-3">Anna</p>
  <p class="bg-sky-100 p-3">Marco</p>
</div>
```

## Valore arbitrario tra parentesi quadre {#valori-arbitrari}
sintassi: w-[calc(100%-2rem)] · bg-[#2c6285] · top-[13px] · text-[1.35rem]
cosa: Se la scala del tema non copre il caso, scrivi il valore esatto tra parentesi quadre dentro la classe.
cerca: arbitrario valore custom parentesi quadre esatto pixel one-off calc colore esadecimale
livello: base
vedi: tailwind.variabile-in-classe, tailwind.arbitraria

Un trattino basso diventa uno spazio: `grid-cols-[1fr_2fr]`. Se il tipo è ambiguo, dichiaralo: `text-[length:var(--dim)]` oppure `text-[color:var(--tinta)]`.

```html
<div class="w-[calc(100%-2rem)] bg-[#2c6285] p-[13px] text-[1.35rem] text-white">
  Valori scelti da te
</div>
<div class="mt-2 grid grid-cols-[1fr_2fr] gap-2">
  <p class="bg-slate-100 p-2">1fr</p>
  <p class="bg-slate-200 p-2">2fr</p>
</div>
```

## Usare una variabile CSS in una classe {#variabile-in-classe}
sintassi: bg-(--colore-scheda) · p-(--spazio) · [--colore-scheda:#0369a1]
cosa: Le parentesi tonde leggono una variabile CSS; una proprietà arbitraria `[--nome:valore]` la definisce direttamente sull’elemento.
cerca: variabile css custom property var parentesi tonde dinamico runtime valore da javascript
livello: medio
concetto: web.variabile-css
vedi: tailwind.tema-variabili, tailwind.valori-arbitrari, css.var-uso

La sintassi `bg-[--nome]` della versione 3 oggi è `bg-(--nome)`. È il modo giusto per un valore deciso a runtime, per esempio da JavaScript: le classi costruite al volo non vengono generate.

```html
<div class="[--colore-scheda:#0369a1] bg-(--colore-scheda) p-4 text-white">
  Colore definito e usato nelle classi
</div>
<div class="mt-2 bg-(--colore-scheda,#64748b) p-4 text-white">
  Senza variabile vale il valore di riserva
</div>
```

## Proprietà e selettori arbitrari {#arbitraria}
sintassi: [mask-type:luminance] · [&>p]:mb-2 · [&_a]:underline · *:p-2
cosa: Le parentesi quadre accettano anche una proprietà CSS qualsiasi o un selettore: per stilare i figli senza aggiungere classi a ognuno.
cerca: variante arbitraria selettore figli proprietà css qualsiasi ampersand figli diretti stella
livello: avanzato
vedi: tailwind.valori-arbitrari, css.sel-figlio

`*:p-2` applica la classe a tutti i figli diretti. Usali con moderazione: classi sul singolo elemento restano più facili da leggere e da trovare.

```html
<div class="*:mb-2 *:bg-slate-100 *:p-2 [&_a]:text-sky-700 [&_a]:underline">
  <p>Anna Bianchi</p>
  <p>Scrivi a <a href="#anna">anna@example.com</a></p>
  <p class="[text-wrap:balance]">Un testo con la proprietà arbitraria text-wrap</p>
</div>
```

## Colori del tema legati a variabili che cambiano {#tema-inline}
sintassi: @theme inline { --color-pagina: var(--sfondo-pagina); }
cosa: Con `inline` la classe usa subito la variabile indicata: perfetta per un tema chiaro/scuro che si cambia ridefinendo le variabili.
cerca: theme inline variabili semantiche dark tema colori ruolo design token riferimento var
livello: avanzato
concetto: web.tema-scuro
vedi: tailwind.dark-classe, tailwind.tema-variabili, css.var-tema-data

Senza `inline` Tailwind scrive le variabili nel `:root` e il valore non seguirebbe i cambi fatti più in basso nel DOM.

```css prepara
@import "tailwindcss";
:root { --sfondo-pagina: #ffffff; --testo-pagina: #0f172a; }
.scuro { --sfondo-pagina: #0f172a; --testo-pagina: #f1f5f9; }
@theme inline {
  --color-pagina: var(--sfondo-pagina);
  --color-inchiostro: var(--testo-pagina);
}
```

```html
<div class="scuro">
  <p class="bg-pagina p-4 text-inchiostro">Colori che seguono le variabili</p>
</div>
```

## Una variante tutta tua {#variante-propria}
sintassi: @custom-variant tocco (@media (pointer: coarse));
cosa: `@custom-variant` crea un nuovo prefisso: dopo la dichiarazione puoi scrivere `tocco:p-4` come con `md:` o `hover:`.
cerca: custom variant prefisso nuovo selettore media personalizzata estendere variante
livello: avanzato
vedi: tailwind.dark-classe, tailwind.utility-propria

La stessa sintassi serve per i temi: `@custom-variant dark (&:where(.dark, .dark *))`. Dentro una regola CSS tua, `@variant dark { … }` applica una variante già esistente.

```css prepara
@import "tailwindcss";
@custom-variant tocco (@media (pointer: coarse));
```

```html
<button type="button" class="rounded bg-sky-600 px-3 py-1 text-white tocco:px-6 tocco:py-4">
  Pulsante più grande sui dispositivi touch
</button>
```

## Cercare classi in altre cartelle {#sorgente-extra}
sintassi: @source "../node_modules/mia-libreria"; · @source not "../src/vecchio"; · @source inline("bg-red-{50,100}");
cosa: `@source` aggiunge cartelle da scansionare, `not` ne esclude, `inline(…)` forza classi che nessun file contiene per esteso.
cerca: source scansione cartella node_modules libreria safelist classi extra esclusione monorepo
livello: avanzato
vedi: tailwind.sorgenti-auto, tailwind.classi-dinamiche
prova: fermo

Ti serve quando le classi stanno in un pacchetto esterno, in un monorepo o in un database, cioè fuori da dove Tailwind guarda di solito.

```css
@import "tailwindcss";
@source "../node_modules/@mia-azienda/ui";
@source not "../src/prova";
@source inline("bg-rose-{100,200,300}");
```
