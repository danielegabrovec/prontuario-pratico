---
argomento: moduli
titolo: Moduli e validazione
intro: Il form, le etichette, i gruppi, i pulsanti, i menu, le aree di testo e la validazione nativa del browser.
---

## Creare un modulo {#form-base}
sintassi: <form action="indirizzo" method="get|post">
cosa: `form` raccoglie i campi e li invia all’indirizzo di `action` quando si preme il pulsante di invio.
cerca: form modulo invio action submit campi raccolta dati formulario
concetto: web.invio-form
livello: base
vedi: html.form-metodo, html.campi-name

```html
<form action="/iscrizione" method="post">
  <p>
    <label for="nome">Nome</label>
    <input id="nome" name="nome" required>
  </p>
  <button type="submit">Iscriviti</button>
</form>
```

## Scegliere tra GET e POST {#form-metodo}
sintassi: method="get" · method="post"
cosa: `get` mette i dati nell’indirizzo (ricerche, filtri); `post` li manda nel corpo (iscrizioni, accessi, modifiche).
cerca: get post method richiesta query string parametri indirizzo corpo invio dati
livello: base

Non usare mai `get` per le password: finirebbero nella cronologia.

```html
<form action="/cerca" method="get">
  <label for="q">Cerca</label>
  <input id="q" name="q" type="search">
  <button>Vai</button>
</form>
```

## Dare un nome ai campi che vengono inviati {#campi-name}
sintassi: <input name="nome-campo">
cosa: Solo i campi con `name` vengono inviati, e il nome è la chiave con cui il server legge il valore; l’`id` non c’entra.
cerca: name campo chiave dati inviati parametro server input mancante non inviato
livello: base

Se un campo non arriva al server, controlla prima che abbia l’attributo `name`.

```html
<form action="/salva" method="post">
  <input name="citta" value="Roma" aria-label="Città">
  <input value="non inviato" aria-label="Senza name">
  <button>Invia</button>
</form>
```

## Collegare l’etichetta al campo con for e id {#etichetta-for}
ex: rp:html/6#1
sintassi: <label for="id">testo</label> <input id="id">
cosa: L’etichetta collegata ingrandisce l’area cliccabile e fa leggere il nome del campo agli screen reader: ogni campo ne ha una.
cerca: label for id etichetta campo accessibilità clic associata nome input testo
livello: base
vedi: html.etichetta-annidata

Il placeholder non sostituisce l’etichetta: sparisce appena scrivi.

```html
<label for="email">Email</label>
<input id="email" name="email" type="email">
```

## Racchiudere il campo dentro l’etichetta {#etichetta-annidata}
sintassi: <label>testo <input></label>
cosa: Se il campo è dentro `label`, il collegamento è automatico e non servono `for` e `id`; comodo per checkbox e radio.
cerca: label annidata wrapping dentro checkbox radio senza id etichetta contenitore
livello: base

```html
<label><input type="checkbox" name="preferito"> Contatto preferito</label>
```

## Raggruppare campi collegati {#gruppo-campi}
sintassi: <fieldset><legend>titolo</legend> … </fieldset>
cosa: `fieldset` racchiude campi che vanno insieme e `legend` ne è il titolo, letto prima di ogni campo del gruppo.
cerca: fieldset legend gruppo campi radio checkbox titolo gruppo bordo raggruppare
livello: base

Per gruppi di radio e checkbox è quasi sempre necessario.

```html
<fieldset>
  <legend>Gruppo</legend>
  <label><input type="radio" name="gruppo" value="famiglia"> Famiglia</label>
  <label><input type="radio" name="gruppo" value="amici"> Amici</label>
</fieldset>
```

## Disattivare un intero gruppo di campi {#gruppo-disattivato}
sintassi: <fieldset disabled>
cosa: `disabled` su `fieldset` disattiva tutti i campi contenuti: non si modificano e non vengono inviati.
cerca: fieldset disabled disattivare gruppo campi bloccare sezione non inviati
livello: medio

```html
<fieldset disabled>
  <legend>Indirizzo di spedizione</legend>
  <label for="via">Via</label>
  <input id="via" name="via" value="Via Roma 1">
</fieldset>
```

## Scegliere il tipo di pulsante {#pulsante}
ex: rp:html/6#10
sintassi: <button type="submit|button|reset">
cosa: `submit` invia il form (valore predefinito), `button` non fa nulla da solo, `reset` riporta i campi ai valori iniziali.
cerca: button submit reset type pulsante invio annulla azione form predefinito
livello: base

Dentro un form scrivi sempre `type`: un `button` senza tipo invia il modulo.

```html
<form action="/salva" method="post">
  <input name="nome" aria-label="Nome">
  <button type="submit">Salva</button>
  <button type="reset">Annulla</button>
  <button type="button">Aiuto</button>
</form>
```

## Offrire una scelta in un menu a tendina {#menu-scelta}
ex: rp:html/6#6
sintassi: <select name="nome"><option value="v">testo</option></select>
cosa: `select` mostra un menu a tendina; il `value` di ogni `option` è ciò che viene inviato, il testo è ciò che si legge.
cerca: select option menu tendina dropdown elenco scelta combo a discesa
livello: base

```html
<label for="citta">Città</label>
<select id="citta" name="citta">
  <option value="roma">Roma</option>
  <option value="milano" selected>Milano</option>
  <option value="torino">Torino</option>
</select>
```

## Permettere più scelte nel menu {#menu-multiplo}
sintassi: <select multiple size="n">
cosa: Con `multiple` il menu diventa una lista in cui si selezionano più voci (Ctrl o Maiusc); `size` imposta quante righe si vedono.
cerca: select multiple size lista selezione multipla più opzioni ctrl tenere premuto
livello: medio

Una lista a scelta multipla è scomoda: spesso sono meglio delle checkbox.

```html
<label for="gruppi">Gruppi</label>
<select id="gruppi" name="gruppi" multiple size="3">
  <option>Famiglia</option>
  <option>Amici</option>
  <option>Lavoro</option>
</select>
```

## Raggruppare le opzioni di un menu {#menu-gruppi}
sintassi: <optgroup label="titolo"> <option> … </optgroup>
cosa: `optgroup` raggruppa le opzioni sotto un titolo non selezionabile; con `disabled` disattiva l’intero gruppo.
cerca: optgroup gruppo opzioni select categorie titolo gruppo menu raggruppato
livello: medio

```html
<label for="citta">Città</label>
<select id="citta" name="citta">
  <optgroup label="Nord">
    <option>Milano</option>
    <option>Torino</option>
  </optgroup>
  <optgroup label="Centro">
    <option>Roma</option>
  </optgroup>
</select>
```

## Scrivere un testo su più righe {#area-testo}
ex: rp:html/6#7
sintassi: <textarea name="nome" rows="n" cols="n"></textarea>
cosa: `textarea` accetta testo con più righe; `rows` e `cols` ne fissano la dimensione di partenza, il CSS la modifica.
cerca: textarea testo lungo messaggio commento note rows cols area di testo multilinea
livello: base

Il contenuto iniziale va tra i tag, non in `value`.

```html
<label for="note">Note</label>
<textarea id="note" name="note" rows="4" cols="40">Da richiamare lunedì.</textarea>
```

## Suggerire valori mentre si scrive {#suggerimenti}
ex: rp:html/6#8
sintassi: <input list="id"> <datalist id="id"><option value="…"></datalist>
cosa: `datalist` offre suggerimenti a un campo di testo, che accetta anche valori diversi; è diverso da `select`.
cerca: datalist list autocomplete suggerimenti proposte opzioni input testo combobox
livello: medio

```html
<label for="citta">Città</label>
<input id="citta" name="citta" list="citta-elenco">
<datalist id="citta-elenco">
  <option value="Roma"></option>
  <option value="Milano"></option>
  <option value="Torino"></option>
</datalist>
```

## Mostrare il risultato di un calcolo {#risultato}
sintassi: <output for="id-campi" name="nome">
cosa: `output` è l’elemento per un valore calcolato, per esempio dall’inserimento di altri campi; l’attributo `for` elenca quelli coinvolti.
cerca: output risultato calcolo totale somma dinamico aria live form calcolato
livello: medio

Il calcolo vero richiede JavaScript: `output` serve a dargli un significato.

```html
<form oninput="totale.value = Number(a.value) + Number(b.value)">
  <input id="a" type="number" value="2" aria-label="Primo numero">
  +
  <input id="b" type="number" value="3" aria-label="Secondo numero">
  = <output name="totale" for="a b">5</output>
</form>
```

## Mostrare l’avanzamento di un’operazione {#avanzamento}
ex: rp:html/6#13
sintassi: <progress value="n" max="n">
cosa: `progress` mostra quanto lavoro è fatto; senza `value` diventa una barra indeterminata, per attese di durata sconosciuta.
cerca: progress barra avanzamento caricamento percentuale upload attesa stato
livello: medio
vedi: html.progress-js, html.misura

```html
<label for="invio">Invio dei contatti</label>
<progress id="invio" value="40" max="100">40%</progress>
```

## Mostrare una misura in un intervallo {#misura}
sintassi: <meter value="n" min="n" max="n" low="n" high="n" optimum="n">
cosa: `meter` indica una quantità in un intervallo noto, come l’uso del disco; non è una barra di avanzamento.
cerca: meter misura livello batteria spazio disco gauge intervallo low high optimum
livello: medio
vedi: html.meter-soglie, html.avanzamento

```html
<label for="disco">Spazio usato</label>
<meter id="disco" value="0.7" min="0" max="1" low="0.5" high="0.8" optimum="0.2">70%</meter>
```

## Rendere obbligatorio un campo {#validazione-required}
ex: rp:html/6#9
sintassi: <input required>
cosa: Il browser blocca l’invio e mostra un messaggio finché il campo è vuoto; vale per input, select e textarea.
cerca: required obbligatorio validazione campo vuoto nativa messaggio invio bloccato
livello: base
vedi: html.segnalare-obbligatori

```html
<form action="/salva" method="post">
  <label for="nome">Nome</label>
  <input id="nome" name="nome" required>
  <button>Salva</button>
</form>
```

## Segnalare i campi obbligatori anche a chi legge {#segnalare-obbligatori}
sintassi: <label>Nome (obbligatorio)</label>
cosa: Scrivi nel testo dell’etichetta che il campo è obbligatorio, o spiega all’inizio il simbolo che usi: il solo colore non è sufficiente.
cerca: asterisco obbligatorio indicazione accessibilità campo richiesto rosso testo etichetta
livello: base

```html
<p>I campi con * sono obbligatori.</p>
<label for="email">Email *</label>
<input id="email" name="email" type="email" required>
```

## Imporre un formato con un’espressione regolare {#validazione-pattern}
sintassi: <input pattern="espressione" title="spiegazione">
cosa: `pattern` accetta solo testo conforme all’espressione regolare; scrivi in `title` il formato, perché compare nell’errore.
cerca: pattern regex espressione regolare formato validazione cap codice fiscale title
livello: medio

`pattern` si applica a tutto il valore ed è ignorato quando il campo è vuoto.

```html
<label for="cap">CAP</label>
<input id="cap" name="cap" pattern="[0-9]{5}" title="Cinque cifre" inputmode="numeric">
```

## Limitare un valore con min, max e step {#validazione-intervallo}
sintassi: <input type="number" min="n" max="n" step="n">
cosa: `min` e `max` fissano l’intervallo accettato da numeri, date e orari; `step` dà il passo ammesso tra un valore e il successivo.
cerca: min max step intervallo numero data validazione limite valore minimo massimo
livello: base

```html
<label for="persone">Persone (da 1 a 10)</label>
<input id="persone" name="persone" type="number" min="1" max="10" step="1" value="2">
```

## Limitare la lunghezza del testo {#validazione-lunghezza}
sintassi: <input minlength="n" maxlength="n">
cosa: `maxlength` impedisce di scrivere oltre il limite; `minlength` blocca l’invio se il testo è troppo corto.
cerca: minlength maxlength lunghezza caratteri limite testo password textarea validazione
livello: base

Il controllo `minlength` scatta solo se il valore è stato scritto dall’utente.

```html
<label for="pw">Password (8–20 caratteri)</label>
<input id="pw" name="pw" type="password" minlength="8" maxlength="20" required>
```

## Spegnere la validazione nativa {#form-novalidate}
sintassi: <form novalidate> · <button formnovalidate>
cosa: `novalidate` sul form disattiva i controlli del browser; `formnovalidate` su un pulsante lo fa solo per quell’invio, per esempio «Salva bozza».
cerca: novalidate formnovalidate disattivare validazione bozza invio senza controlli form
livello: medio

```html
<form action="/salva" method="post">
  <label for="titolo">Titolo</label>
  <input id="titolo" name="titolo" required>
  <button type="submit">Pubblica</button>
  <button type="submit" formnovalidate>Salva bozza</button>
</form>
```

## Spiegare un errore a chi usa uno screen reader {#errore-accessibile}
ex: rp:html/8#2
sintassi: aria-describedby="id-messaggio" aria-invalid="true"
cosa: `aria-describedby` collega il messaggio d’errore al campo, che lo legge subito dopo il nome; `aria-invalid` segnala che il valore non è valido.
cerca: errore messaggio aria-describedby aria-invalid accessibilità validazione screen reader campo non valido
livello: medio

```html
<label for="email">Email</label>
<input id="email" name="email" type="email" value="anna@" aria-invalid="true" aria-describedby="err-email">
<p id="err-email">Scrivi un indirizzo completo, per esempio anna@example.com.</p>
```

## Colorare i campi validi e non validi {#stile-validita}
sintassi: input:user-invalid { … } · input:invalid { … }
cosa: `:invalid` colpisce il campo non valido anche prima che tu scriva; `:user-invalid` solo dopo che l’utente ci ha interagito: è quasi sempre quello da usare.
cerca: css invalid valid user-invalid pseudo classe stile errore bordo rosso validazione
livello: medio

```html
<style>
  input:user-invalid { outline: 2px solid crimson; }
</style>
<label for="email">Email</label>
<input id="email" name="email" type="email" required>
```

## Inviare file con il modulo {#form-file}
sintassi: <form method="post" enctype="multipart/form-data">
cosa: Per caricare file serve `method="post"` e `enctype="multipart/form-data"`; senza, il server riceve solo il nome del file.
cerca: enctype multipart form-data upload file caricare invio file codifica modulo
livello: medio

```html
<form action="/carica" method="post" enctype="multipart/form-data">
  <label for="foto">Foto del profilo</label>
  <input id="foto" name="foto" type="file" accept="image/*">
  <button>Carica</button>
</form>
```

## Collegare un campo a un form da fuori {#campo-fuori-form}
sintassi: <input form="id-form">
cosa: L’attributo `form` associa un campo o un pulsante a un form anche se sta altrove nella pagina.
cerca: attributo form campo fuori form associare pulsante esterno id form layout separato
livello: avanzato

```html
<form id="ricerca" action="/cerca" method="get">
  <input name="q" type="search" aria-label="Cerca">
</form>
<button type="submit" form="ricerca">Cerca</button>
```

## Inviare lo stesso form a indirizzi diversi {#pulsante-formaction}
sintassi: <button formaction="url" formmethod="post">
cosa: `formaction`, `formmethod` e `formtarget` su un pulsante sostituiscono quelli del form per quell’invio.
cerca: formaction formmethod formtarget formenctype pulsante invio alternativo più azioni
livello: avanzato

```html
<form action="/salva" method="post">
  <input name="titolo" aria-label="Titolo">
  <button type="submit">Salva</button>
  <button type="submit" formaction="/anteprima" formtarget="_blank">Anteprima</button>
</form>
```

## Scegliere tra disabled e readonly {#disabilitato-sola-lettura}
sintassi: <input disabled> · <input readonly>
cosa: `readonly` non si può modificare ma viene inviato e si raggiunge con Tab; `disabled` non si modifica, non si raggiunge e non viene inviato.
cerca: disabled readonly differenza sola lettura disattivato inviato tab campo bloccato
livello: base

```html
<label for="codice">Codice cliente</label>
<input id="codice" name="codice" value="C-0101" readonly>
<label for="stato">Stato</label>
<input id="stato" name="stato" value="Attivo" disabled>
```

## Controllare il completamento automatico del form {#form-autocomplete}
sintassi: <form autocomplete="on|off">
cosa: `autocomplete="off"` sul form chiede al browser di non salvare e non suggerire valori; ogni campo può cambiarlo.
cerca: autocomplete off on form salvare dati browser suggerimenti privacy compilazione automatica
livello: medio

I gestori di password ignorano spesso `off` sui campi di accesso.

```html
<form action="/cerca" method="get" autocomplete="off">
  <label for="codice">Codice</label>
  <input id="codice" name="codice">
</form>
```
