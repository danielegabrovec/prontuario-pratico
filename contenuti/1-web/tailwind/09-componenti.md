---
argomento: componenti
titolo: Componenti riutilizzabili
intro: Come non ripetere le stesse classi: componenti nel framework, @utility, @apply con parsimonia e plugin.
---

## Estrarre un componente invece di @apply {#componente-framework}
sintassi: function Pulsante({ children }) { return <button className="…">…</button> }
cosa: Con React, Vue o un template, scrivi le classi una volta dentro un componente e lo riusi: è la strada consigliata.
cerca: componente riuso react vue estrarre ripetizione duplicazione classi template partial
livello: base
vedi: tailwind.varianti-mappa, tailwind.apply, react.componente-crea

Le stesse dieci classi su venti pulsanti non sono un problema se vivono in un solo punto del codice: cambi il componente e cambiano tutti.

```jsx
export default function Pulsante({ children }) {
  return (
    <button
      type="button"
      className="rounded-lg bg-sky-600 px-4 py-2 font-medium text-white hover:bg-sky-700"
    >
      {children}
    </button>
  )
}
```

## Varianti di un componente con una mappa di classi {#varianti-mappa}
sintassi: const stili = { primario: 'bg-sky-600 …', pericolo: 'bg-rose-600 …' }
cosa: Un oggetto associa ogni variante alle sue classi scritte per esteso: così Tailwind le trova tutte nel sorgente.
cerca: varianti props mappa oggetto lookup classi condizionali pulsante primario secondario
livello: medio
vedi: tailwind.classi-dinamiche, tailwind.componente-framework

È la correzione standard alle classi costruite con una stringa (`bg-${colore}-600`), che Tailwind non vede.

```jsx
const stili = {
  primario: 'bg-sky-600 text-white hover:bg-sky-700',
  secondario: 'bg-slate-200 text-slate-900 hover:bg-slate-300',
  pericolo: 'bg-rose-600 text-white hover:bg-rose-700',
}

export default function Pulsante({ variante = 'primario', children }) {
  return (
    <button type="button" className={`rounded-lg px-4 py-2 ${stili[variante]}`}>
      {children}
    </button>
  )
}
```

## Raccogliere classi in una regola con @apply {#apply}
sintassi: .btn { @apply rounded-lg bg-sky-600 px-4 py-2 text-white; }
cosa: `@apply` copia le utility dentro una classe CSS tua: serve dove non puoi fare un componente, come l’HTML generato da altri.
cerca: apply componente css classe btn riuso estrarre layer components stile personalizzato
livello: medio
vedi: tailwind.componente-framework, tailwind.utility-propria

Usalo con parsimonia: si perde il vantaggio di vedere lo stile nel markup. Mettilo dentro `@layer components` così le utility, più in basso nella cascata, possono ancora correggerlo.

```css prepara
@import "tailwindcss";
@layer components {
  .btn {
    @apply rounded-lg bg-sky-600 px-4 py-2 font-medium text-white hover:bg-sky-700;
  }
}
```

```html
<button type="button" class="btn">Salva</button>
<button type="button" class="btn mt-2 bg-rose-600 hover:bg-rose-700">Elimina</button>
```

## Creare una utility nuova con @utility {#utility-propria}
sintassi: @utility nome { proprietà: valore; }
cosa: `@utility` registra una classe che funziona come quelle di Tailwind, quindi accetta anche `hover:`, `md:` e tutte le varianti.
cerca: utility personalizzata custom classe nuova registrare proprietà css variante funzionale value
livello: medio
vedi: tailwind.apply, tailwind.variante-propria

A differenza di una classe CSS normale, una `@utility` si combina con le varianti. Con `@utility tab-*` e `--value(integer)` crei anche classi con un valore, come `tab-4`.

```css prepara
@import "tailwindcss";
@utility scheda {
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgb(0 0 0 / 0.2);
}
@utility tab-* {
  tab-size: --value(integer);
}
```

```html
<div class="scheda p-4 hover:shadow-lg md:p-6">Anna Bianchi</div>
<pre class="tab-4 mt-2">Colonna    Valore</pre>
```

## Centrare e dare margine al container {#estendi-container}
sintassi: @utility container { margin-inline: auto; padding-inline: 1rem; }
cosa: Ridefinisci `container` nel CSS perché sia sempre centrato e con un margine laterale, senza ripetere `mx-auto px-4`.
cerca: container centrato padding predefinito center personalizzare v4 mx-auto utility override
livello: medio
vedi: tailwind.container, tailwind.utility-propria

In Tailwind 3 si faceva con `container: { center: true, padding: '1rem' }` nel file di configurazione: nella versione 4 si usa questa `@utility`.

```css prepara
@import "tailwindcss";
@utility container {
  margin-inline: auto;
  padding-inline: 1rem;
}
```

```html
<div class="container">
  <p class="bg-slate-100 py-3">Centrato, con un margine di 1rem ai lati.</p>
</div>
```

## Aggiungere un plugin {#plugin-css}
sintassi: @plugin "@tailwindcss/typography";
cosa: I plugin ufficiali (`typography`, `forms`) si installano con npm e si attivano nel CSS con `@plugin`.
cerca: plugin typography forms prose npm estensione ufficiale articoli markdown
livello: avanzato
vedi: tailwind.utility-propria
prova: doc

Con `typography` la classe `prose` dà uno stile gradevole a un testo che non controlli, come l’HTML ricavato da Markdown: `<article class="prose">…</article>`.

```css
@import "tailwindcss";
@plugin "@tailwindcss/typography";
```
