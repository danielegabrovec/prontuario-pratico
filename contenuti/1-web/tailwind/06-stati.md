---
argomento: stati
titolo: Stati e varianti
intro: Hover, focus, active, disabled, group, peer, has, aria e data: lo stile che cambia con lo stato.
---

## Cambiare stile al passaggio del mouse {#stato-hover}
sintassi: hover:classe
cosa: Il prefisso `hover:` applica la classe solo mentre il puntatore è sopra l’elemento.
cerca: hover mouse puntatore sopra passaggio variante prefisso stato sfondo
livello: base
concetto: web.stato-hover
vedi: tailwind.transizione, css.ps-hover

Nella versione 4 `hover:` agisce solo sui dispositivi che hanno un vero puntatore: sul tocco non resta «appiccicato» dopo un tap. Per un’azione importante non affidarti al solo hover.

```html
<button
  type="button"
  class="rounded-lg bg-sky-600 px-4 py-2 text-white hover:bg-sky-700 hover:shadow-md"
>
  Chiama Anna Bianchi
</button>
```

## Evidenziare il focus da tastiera {#focus-visible}
sintassi: focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600
cosa: `focus-visible:` mostra l’evidenziazione solo quando si naviga con la tastiera, non quando si clicca con il mouse.
cerca: focus-visible outline tastiera tab accessibilità anello contorno navigazione
livello: base
concetto: web.focus-visibile
vedi: tailwind.focus-campo, css.ps-focus-visible, css.acc-focus

Non togliere il contorno senza sostituirlo: chi usa la tastiera deve sempre vedere dov’è il focus. In v4 `outline-none` toglie del tutto il contorno; `outline-hidden` lo nasconde ma lo lascia nel tema ad alto contrasto.

```html
<a
  href="#contatti"
  class="rounded px-3 py-2 text-sky-700 underline
         focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
>
  Vai ai contatti
</a>
```

## Campo di testo con il focus {#focus-campo}
sintassi: focus:border-sky-500 focus:ring-2 focus:outline-hidden
cosa: `focus:` cambia lo stile quando il campo è attivo; `focus-within:` lo applica al contenitore se un figlio ha il focus.
cerca: focus input campo attivo ring bordo focus-within modulo form evidenziare
livello: base
vedi: tailwind.focus-visible, css.ps-focus, css.ps-focus-within

Se sostituisci il contorno con un `ring`, usa un colore con buon contrasto sullo sfondo.

```html
<label for="cerca" class="block text-sm font-medium">Cerca un contatto</label>
<input
  id="cerca"
  type="text"
  class="mt-1 w-64 rounded border border-slate-300 px-3 py-2
         focus:border-sky-500 focus:ring-2 focus:ring-sky-300 focus:outline-hidden"
>
```

## Stile mentre si preme {#stato-active}
sintassi: active:scale-95 · active:bg-sky-800
cosa: `active:` vale nell’istante in cui l’elemento viene premuto: dà un riscontro immediato al click o al tocco.
cerca: active premuto click pressione feedback pulsante scala ridurre
livello: base
vedi: tailwind.trasforma, css.ps-active

Abbinalo a `transition` per un movimento morbido, e a `motion-reduce:` se non vuoi movimenti per chi li ha disattivati.

```html
<button
  type="button"
  class="rounded-lg bg-sky-600 px-4 py-2 text-white transition
         hover:bg-sky-700 active:scale-95 active:bg-sky-800"
>
  Salva
</button>
```

## Pulsante disabilitato {#stato-disabled}
sintassi: disabled:opacity-50 disabled:cursor-not-allowed
cosa: `disabled:` applica lo stile ai campi e ai pulsanti con l’attributo `disabled`.
cerca: disabled disabilitato inattivo grigio non cliccabile cursore attributo bottone
livello: base
vedi: tailwind.stato-hover, css.ps-disabled

L’attributo `disabled` toglie il pulsante dal focus da tastiera. Per un pulsante che resta raggiungibile usa `aria-disabled="true"` e la variante `aria-disabled:`.

```html
<button
  type="button"
  disabled
  class="rounded-lg bg-sky-600 px-4 py-2 text-white
         hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-sky-600"
>
  Invia
</button>
```

## Cambiare i figli quando il genitore è in hover {#group-hover}
sintassi: group · group-hover:classe · group/nome · group-hover/nome:classe
cosa: Segna il genitore con `group`: i figli con `group-hover:` (o `group-focus:`) cambiano quando il genitore va in hover.
cerca: group hover genitore figlio riga card link freccia stato ereditato
livello: medio
vedi: tailwind.peer, css.mod-has

Con più gruppi annidati dai un nome: `group/riga` sul genitore e `group-hover/riga:` sul figlio.

```html
<a href="#anna" class="group flex items-center gap-3 rounded-lg p-3 hover:bg-slate-100">
  <span class="font-medium group-hover:text-sky-700">Anna Bianchi</span>
  <span class="ml-auto text-sm opacity-0 transition group-hover:opacity-100">
    Apri →
  </span>
</a>
```

## Cambiare un fratello con peer {#peer}
sintassi: peer · peer-checked:classe · peer-invalid:classe · peer-focus:classe
cosa: Segna un elemento con `peer`: i fratelli che lo seguono reagiscono al suo stato con `peer-checked:`, `peer-invalid:` e simili.
cerca: peer fratello checkbox invalid errore messaggio campo stato successivo
livello: medio
vedi: tailwind.group-hover, tailwind.campo-errore, css.sel-fratello-adiacente

L’elemento `peer` deve venire prima nel codice: la regola vale solo per i fratelli che lo seguono.

```html
<label class="flex items-center gap-2">
  <input type="checkbox" class="peer size-4 accent-emerald-600">
  <span class="text-slate-500 peer-checked:font-bold peer-checked:text-emerald-700">
    Ricevi gli auguri di compleanno
  </span>
</label>
```

## Cambiare lo stile se un figlio ha un certo stato {#has}
sintassi: has-checked:classe · has-[img]:classe · has-focus:classe
cosa: `has-*` stila il genitore in base a ciò che contiene, per esempio una scheda con la casella spuntata.
cerca: has genitore figlio selettore :has checked card selezionata radio contiene
livello: medio
vedi: tailwind.peer, css.mod-has

Rispetto a `peer`, `has-*` non richiede che l’elemento sia un fratello precedente: guarda dentro il contenitore.

```html
<label
  class="flex items-center gap-2 rounded-lg border border-slate-300 p-3
         has-checked:border-sky-600 has-checked:bg-sky-50"
>
  <input type="radio" name="gruppo" class="accent-sky-600">
  Gruppo Famiglia
</label>
```

## Stile secondo gli attributi aria e data {#aria-data}
sintassi: aria-expanded:classe · aria-selected:classe · data-[stato=aperto]:classe · data-active:classe
cosa: `aria-*` reagisce agli attributi ARIA e `data-*` agli attributi `data-`: lo stato resta nell’HTML e lo stile lo segue.
cerca: aria-expanded aria-selected data attributo stato accordion tab radix headless attributi
livello: medio
vedi: tailwind.group-hover, css.sel-data-attributo

È il modo con cui si stilano i componenti accessibili (menu, schede, accordion): lo script cambia l’attributo, non le classi.

```html
<button
  type="button"
  aria-expanded="true"
  class="rounded bg-slate-100 px-3 py-2 aria-expanded:bg-sky-600 aria-expanded:text-white"
>
  Dettagli
</button>
<p data-stato="aperto" class="mt-2 hidden data-[stato=aperto]:block">Anna Bianchi, 333 000 0101</p>
```

## Primo, ultimo, pari e dispari {#primo-ultimo}
sintassi: first:classe · last:classe · odd:classe · even:classe · only:classe · empty:hidden
cosa: Queste varianti stilano un figlio in base alla posizione tra i fratelli, senza classi in più nel markup.
cerca: first last odd even only empty nth posizione figlio zebra bordo
livello: base
vedi: tailwind.tabella-zebra, css.ps-first-last, css.ps-nth-odd

Perfette per i cicli: un `last:border-b-0` evita il bordo doppio in fondo senza controllare l’indice nel codice.

```html
<ul class="rounded-lg border border-slate-200">
  <li class="border-b border-slate-200 p-3 first:rounded-t-lg last:border-b-0 odd:bg-white even:bg-slate-50">Sara Bruni</li>
  <li class="border-b border-slate-200 p-3 odd:bg-white even:bg-slate-50">Paolo Galli</li>
  <li class="border-b border-slate-200 p-3 last:border-b-0 last:rounded-b-lg odd:bg-white even:bg-slate-50">Elena Costa</li>
</ul>
```

## Stato dei campi: placeholder e non validi {#campo-errore}
sintassi: placeholder:text-slate-400 · invalid:border-rose-500 · required:border-sky-500
cosa: `placeholder:` stila il testo suggerito; `invalid:` e `required:` rispecchiano lo stato di validazione del campo.
cerca: placeholder invalid required validazione errore campo email input form rosso
livello: medio
vedi: tailwind.peer, tailwind.focus-campo, css.ps-invalid, css.ps-placeholder

`invalid:` si attiva subito, anche a campo vuoto. Con `not-placeholder-shown:invalid:` il bordo rosso compare solo dopo che l’utente ha scritto qualcosa.

```html
<label for="posta" class="block text-sm font-medium">Email</label>
<input
  id="posta"
  type="email"
  required
  placeholder="nome@example.com"
  class="mt-1 w-64 rounded border border-slate-300 px-3 py-2 placeholder:text-slate-400
         not-placeholder-shown:invalid:border-rose-500"
>
```
