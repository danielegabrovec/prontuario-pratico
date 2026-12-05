---
argomento: input
titolo: Campi input
intro: Tutti i tipi di input e i loro attributi: testo, numeri, date, scelte, file, pulsanti, suggerimenti e tastiera.
---

## Scrivere una riga di testo {#input-testo}
sintassi: <input type="text" name="nome">
cosa: Il campo più semplice: una riga di testo libero; è anche il tipo che il browser usa se `type` manca o non è riconosciuto.
cerca: input text testo riga campo semplice nome cognome type predefinito
livello: base

Per testi su più righe serve `textarea`.

```html
<label for="nome">Nome</label>
<input id="nome" name="nome" type="text" autocomplete="given-name">
```

## Creare un campo di ricerca {#input-ricerca}
sintassi: <input type="search" name="q">
cosa: Come il testo, ma il browser può aggiungere il tasto per cancellare; non esegue la ricerca da solo.
cerca: search ricerca cerca campo q cancella x barra di ricerca input
livello: base

```html
<label for="q">Cerca un contatto</label>
<input id="q" name="q" type="search">
```

## Chiedere un indirizzo email {#input-email}
sintassi: <input type="email" name="email" multiple>
cosa: Controlla che il testo abbia la forma di un indirizzo email e mostra la tastiera con la chiocciola; con `multiple` ne accetta più d’uno, separati da virgola.
cerca: email posta elettronica indirizzo chiocciola validazione formato multiple mail
livello: base

Il controllo verifica la forma, non che la casella esista.

```html
<label for="email">Email</label>
<input id="email" name="email" type="email" autocomplete="email" placeholder="nome@example.com">
```

## Chiedere un indirizzo web {#input-url}
sintassi: <input type="url" name="sito">
cosa: Accetta solo indirizzi assoluti con il protocollo, come `https://example.com`; mostra una tastiera adatta ai link.
cerca: url sito web indirizzo link validazione https protocollo campo
livello: base

```html
<label for="sito">Sito web</label>
<input id="sito" name="sito" type="url" autocomplete="url" placeholder="https://example.com">
```

## Chiedere un numero di telefono {#input-tel}
sintassi: <input type="tel" name="telefono">
cosa: Mostra la tastiera numerica del telefono; non impone un formato, perché i numeri cambiano da paese a paese.
cerca: tel telefono cellulare numero tastiera numerica mobile campo phone
livello: base

Aggiungi `pattern` solo se il formato è davvero fisso.

```html
<label for="telefono">Telefono</label>
<input id="telefono" name="telefono" type="tel" autocomplete="tel" placeholder="333 000 0101">
```

## Chiedere una password {#input-password}
sintassi: <input type="password" name="password">
cosa: Nasconde i caratteri digitati con dei puntini; non cripta nulla: per non esporla usa sempre HTTPS.
cerca: password nascosto puntini campo segreto credenziali accesso login minlength
livello: base
vedi: html.autocomplete-password

```html
<label for="password">Password</label>
<input id="password" name="password" type="password" minlength="8" autocomplete="current-password">
```

## Chiedere un numero {#input-numero}
sintassi: <input type="number" min="n" max="n" step="n">
cosa: Accetta solo numeri e mostra le frecce per cambiarli; `min`, `max` e `step` fissano intervallo e passo.
cerca: number numero intero quantità frecce spinner min max step campo numerico
livello: base
vedi: html.input-decimali, html.input-codice-numerico

Per codici come il CAP non usarlo: toglie gli zeri iniziali.

```html
<label for="quantita">Quantità</label>
<input id="quantita" name="quantita" type="number" min="1" max="99" value="1">
```

## Accettare i numeri decimali {#input-decimali}
sintassi: <input type="number" step="any">
cosa: Per impostazione predefinita `number` accetta solo interi; `step="any"` o `step="0.01"` permettono i decimali.
cerca: decimali virgola numeri step any 0.01 prezzo importo number valore decimale
livello: base

```html
<label for="prezzo">Prezzo in euro</label>
<input id="prezzo" name="prezzo" type="number" step="0.01" min="0" value="9.90">
```

## Usare un cursore scorrevole {#input-range}
sintassi: <input type="range" min="n" max="n" step="n">
cosa: Un cursore per scegliere un valore in un intervallo quando la precisione non conta, come il volume; senza `value` parte dal centro.
cerca: range slider cursore volume intervallo scorrevole barra valore min max
livello: base

Il valore non è visibile da solo: mostralo con un elemento `output`.

```html
<label for="volume">Volume</label>
<input id="volume" name="volume" type="range" min="0" max="10" value="5">
```

## Scegliere una data {#input-data}
sintassi: <input type="date" name="giorno">
cosa: Apre il calendario del browser; il valore viene sempre inviato nel formato `AAAA-MM-GG`, qualunque cosa veda l’utente.
cerca: date data calendario giorno nascita selettore data formato iso min max
livello: base

```html
<label for="nato">Data di nascita</label>
<input id="nato" name="nato" type="date" min="1900-01-01" max="2027-12-31" value="1990-05-12">
```

## Scegliere un orario {#input-ora}
sintassi: <input type="time" name="ora" step="n">
cosa: Mostra un selettore di ore e minuti; il valore ha forma `HH:MM`; `step` in secondi regola la precisione.
cerca: time ora orario minuti selettore ora hh mm step prenotazione campo
livello: base

```html
<label for="ora">Ora dell’appuntamento</label>
<input id="ora" name="ora" type="time" min="09:00" max="18:00" step="900" value="10:30">
```

## Scegliere data e ora insieme {#input-data-ora}
sintassi: <input type="datetime-local" name="quando">
cosa: Una data e un’ora locali in un solo campo, senza fuso orario; il valore ha forma `AAAA-MM-GGTHH:MM`.
cerca: datetime-local data ora locale appuntamento evento scadenza campo combinato
livello: medio

```html
<label for="quando">Inizio dell’evento</label>
<input id="quando" name="quando" type="datetime-local" value="2027-05-03T10:30">
```

## Scegliere un mese o una settimana {#input-mese-settimana}
sintassi: <input type="month"> · <input type="week">
cosa: `month` sceglie mese e anno (`2027-05`), `week` sceglie un numero di settimana (`2027-W18`); il supporto varia tra browser.
cerca: month week mese settimana anno scheda selettore periodo campo scadenza carta
livello: medio

```html
<label for="mese">Mese di riferimento</label>
<input id="mese" name="mese" type="month" value="2027-05">
<label for="settimana">Settimana</label>
<input id="settimana" name="settimana" type="week" value="2027-W18">
```

## Scegliere un colore {#input-colore}
sintassi: <input type="color" name="colore" value="#rrggbb">
cosa: Apre il selettore di colori del sistema; il valore è sempre un esadecimale come `#2c6285`.
cerca: color colore selettore esadecimale hex palette tavolozza tema campo
livello: medio

```html
<label for="colore">Colore del tema</label>
<input id="colore" name="colore" type="color" value="#2c6285">
```

## Caricare un file {#input-file}
ex: rp:html/6#11
sintassi: <input type="file" name="file" accept="…" multiple>
cosa: Apre la finestra per scegliere uno o più file; per inviarli il form deve usare `enctype="multipart/form-data"`.
cerca: file upload caricare allegato scegliere file multiple browse sfoglia
concetto: web.dialogo-file
livello: base
vedi: html.input-accept, html.form-file

```html
<label for="allegato">Allegato</label>
<input id="allegato" name="allegato" type="file">
```

## Limitare i tipi di file accettati {#input-accept}
sintassi: accept=".pdf,image/*"
cosa: `accept` filtra i file proposti per estensione o tipo MIME; è un aiuto per chi usa il campo, non una protezione: il server deve controllare.
cerca: accept file tipi mime estensione pdf immagini filtro upload limitare formato
livello: medio

```html
<label for="foto">Foto o PDF</label>
<input id="foto" name="foto" type="file" accept="image/*,.pdf" multiple>
```

## Aprire la fotocamera dal telefono {#input-capture}
sintassi: <input type="file" accept="image/*" capture="environment|user">
cosa: Su telefono, `capture` suggerisce di scattare subito la foto con la fotocamera posteriore (`environment`) o anteriore (`user`).
cerca: capture fotocamera camera scattare foto mobile selfie file immagine telefono
livello: medio

Su computer il campo si comporta come un normale invio di file.

```html
<label for="scatto">Scatta una foto</label>
<input id="scatto" name="scatto" type="file" accept="image/*" capture="environment">
```

## Creare una casella da spuntare {#input-checkbox}
ex: rp:html/6#4
sintassi: <input type="checkbox" name="nome" value="v" checked>
cosa: Un sì o no; solo se è spuntata il campo viene inviato, con il suo `value` (o `on` se manca).
cerca: checkbox casella spunta flag selezionata checked sì no consenso opzione
livello: base

Una casella non spuntata non compare nei dati inviati.

```html
<label>
  <input type="checkbox" name="preferito" value="si" checked>
  Contatto preferito
</label>
```

## Scegliere più valori con lo stesso nome {#input-checkbox-gruppo}
sintassi: <input type="checkbox" name="n" value="a"> <input type="checkbox" name="n" value="b">
cosa: Più caselle con lo stesso `name` inviano tutti i valori spuntati: il server li legge come un elenco.
cerca: checkbox più valori array stesso name gruppo caselle multiple scelta multipla
livello: medio

```html
<fieldset>
  <legend>Gruppi</legend>
  <label><input type="checkbox" name="gruppi" value="famiglia"> Famiglia</label>
  <label><input type="checkbox" name="gruppi" value="amici"> Amici</label>
  <label><input type="checkbox" name="gruppi" value="lavoro"> Lavoro</label>
</fieldset>
```

## Scegliere una sola opzione tra molte {#input-radio}
ex: rp:html/6#5
sintassi: <input type="radio" name="gruppo" value="v">
cosa: I radio con lo stesso `name` formano un gruppo in cui se ne seleziona uno; per renderli obbligatori scrivi `required` su uno solo.
cerca: radio pulsanti opzione scelta singola gruppo name esclusiva selezione una sola
livello: base

Racchiudi i gruppi in `fieldset` con `legend`.

```html
<fieldset>
  <legend>Preferisci essere contattato per</legend>
  <label><input type="radio" name="contatto" value="email" required> Email</label>
  <label><input type="radio" name="contatto" value="telefono"> Telefono</label>
</fieldset>
```

## Inviare un valore nascosto {#input-hidden}
sintassi: <input type="hidden" name="nome" value="v">
cosa: Non si vede, ma viene inviato con il form: porta con sé identificativi o dati di contesto.
cerca: hidden nascosto campo invisibile id token csrf valore nascosto modulo
livello: medio

L’utente può modificarlo dagli strumenti del browser: non fidarti mai del valore.

```html
<form action="/modifica" method="post">
  <input type="hidden" name="contatto_id" value="1">
  <label for="citta">Città</label>
  <input id="citta" name="citta" value="Roma">
</form>
```

## Creare pulsanti con input {#input-pulsanti}
sintassi: <input type="submit|reset|button" value="testo">
cosa: Tre pulsanti dal markup compatto: invia, azzera, nessuna azione; il testo sta nell’attributo `value`.
cerca: input submit reset button pulsante invia value tipo pulsanti form
livello: base

Per un pulsante con icone o testo formattato usa l’elemento `button`.

```html
<form action="/salva" method="post">
  <input name="nome" aria-label="Nome">
  <input type="submit" value="Salva">
  <input type="reset" value="Azzera">
</form>
```

## Usare un’immagine come pulsante di invio {#input-immagine}
sintassi: <input type="image" src="file" alt="testo">
cosa: Un’immagine che invia il form e manda anche le coordinate del clic; `alt` è obbligatorio ed è il nome del pulsante.
cerca: input image pulsante immagine invio form coordinate click src alt
livello: avanzato
prova: doc

```html
<form action="/cerca" method="get">
  <input name="q" aria-label="Cerca">
  <input type="image" src="lente.png" alt="Cerca" width="24" height="24">
</form>
```

## Mostrare un suggerimento nel campo vuoto {#input-placeholder}
sintassi: <input placeholder="esempio">
cosa: Un esempio di valore, in grigio, che sparisce appena si scrive; non sostituisce l’etichetta ed è poco contrastato.
cerca: placeholder suggerimento esempio segnaposto testo grigio campo vuoto hint
livello: base

```html
<label for="telefono">Telefono</label>
<input id="telefono" name="telefono" type="tel" placeholder="333 000 0101">
```

## Impostare il valore iniziale {#input-value}
sintassi: <input value="testo">
cosa: `value` è ciò che il campo contiene all’inizio e ciò che viene inviato; il testo scritto dall’utente lo sostituisce.
cerca: value valore iniziale predefinito default precompilato campo testo contenuto
livello: base

```html
<label for="citta">Città</label>
<input id="citta" name="citta" value="Roma">
```

## Spuntare in anticipo una casella o un radio {#input-checked}
sintassi: <input type="checkbox" checked>
cosa: `checked` seleziona la casella o l’opzione al caricamento; in un gruppo di radio, solo una può averlo.
cerca: checked preselezionato spuntato predefinito casella radio default selezione iniziale
livello: base

```html
<label><input type="radio" name="gruppo" value="amici" checked> Amici</label>
<label><input type="radio" name="gruppo" value="lavoro"> Lavoro</label>
```

## Compilare automaticamente i dati personali {#autocomplete-dati}
sintassi: autocomplete="name|email|tel|street-address|postal-code"
cosa: Un valore di `autocomplete` dice al browser che dato è richiesto, così lo propone da solo e velocizza la compilazione.
cerca: autocomplete name email tel indirizzo cap given-name family-name compilazione automatica token
livello: base

Con valori giusti il campo è accessibile anche a chi ha difficoltà motorie.

```html
<label for="nome">Nome</label>
<input id="nome" name="nome" autocomplete="given-name">
<label for="cognome">Cognome</label>
<input id="cognome" name="cognome" autocomplete="family-name">
```

## Gestire password e codici con autocomplete {#autocomplete-password}
sintassi: autocomplete="current-password|new-password|one-time-code"
cosa: `current-password` fa inserire la password salvata; `new-password` fa proporre una nuova; `one-time-code` legge il codice via SMS.
cerca: autocomplete password current-password new-password one-time-code otp sms codice gestore password
livello: medio

```html
<label for="vecchia">Password attuale</label>
<input id="vecchia" name="vecchia" type="password" autocomplete="current-password">
<label for="nuova">Nuova password</label>
<input id="nuova" name="nuova" type="password" autocomplete="new-password">
```

## Scegliere la tastiera del telefono {#input-inputmode}
sintassi: inputmode="numeric|decimal|tel|email|url|search|none"
cosa: Su telefono `inputmode` apre la tastiera più adatta senza cambiare il tipo del campo né la validazione.
cerca: inputmode tastiera mobile numerica decimal virtual keyboard telefono smartphone
livello: medio
vedi: html.input-codice-numerico, html.input-enterkeyhint

```html
<label for="cap">CAP</label>
<input id="cap" name="cap" inputmode="numeric" pattern="[0-9]{5}" autocomplete="postal-code">
```

## Chiedere un codice numerico senza frecce {#input-codice-numerico}
sintassi: <input type="text" inputmode="numeric" pattern="[0-9]*">
cosa: Per codici (CAP, PIN, partita IVA) usa testo con tastiera numerica: `type="number"` toglie gli zeri iniziali e mostra le frecce.
cerca: codice numerico cap pin zeri iniziali number problema text numeric pattern
livello: medio
vedi: html.input-numero, html.input-inputmode

```html
<label for="pin">PIN a 4 cifre</label>
<input id="pin" name="pin" type="text" inputmode="numeric" pattern="[0-9]{4}" maxlength="4">
```

## Cambiare il tasto Invio della tastiera mobile {#input-enterkeyhint}
sintassi: enterkeyhint="enter|done|go|next|previous|search|send"
cosa: Cambia l’etichetta o l’icona del tasto Invio sulla tastiera del telefono, per esempio «Cerca» o «Avanti».
cerca: enterkeyhint tasto invio tastiera mobile cerca avanti vai fine send virtual keyboard
livello: medio

```html
<label for="q">Cerca</label>
<input id="q" name="q" type="search" enterkeyhint="search">
```

## Mettere il cursore in un campo all’apertura {#input-autofocus}
sintassi: <input autofocus>
cosa: Dà il focus al campo appena la pagina è caricata; usalo solo se è l’unica cosa da fare, perché sposta la lettura per chi usa uno screen reader.
cerca: autofocus focus cursore campo iniziale apertura pagina tastiera primo campo
livello: medio
vedi: html.autofocus

```html
<label for="q">Cerca</label>
<input id="q" name="q" type="search" autofocus>
```

## Regolare la larghezza di un campo {#input-size}
sintassi: <input size="n">
cosa: `size` fissa la larghezza in numero di caratteri; per layout veri usa il CSS, `size` non limita ciò che si può scrivere.
cerca: size larghezza campo caratteri input lunghezza visibile maxlength width
livello: medio

```html
<label for="cap">CAP</label>
<input id="cap" name="cap" size="5" maxlength="5">
```

## Nominare un campo senza etichetta visibile {#input-senza-etichetta}
sintassi: <input aria-label="nome">
cosa: Quando il design non prevede una `label` visibile (come una barra di ricerca), `aria-label` dà comunque un nome al campo.
cerca: aria-label campo senza etichetta nome accessibile ricerca icona nascosta screen reader
livello: medio
vedi: html.aria-label, html.etichetta-for

Se l’etichetta può restare visibile, preferisci `label`.

```html
<form role="search" action="/cerca" method="get">
  <input name="q" type="search" aria-label="Cerca nel sito">
  <button>Cerca</button>
</form>
```
