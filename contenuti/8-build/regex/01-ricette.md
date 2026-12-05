---
argomento: ricette
titolo: Ricette pronte
intro: I controlli e le estrazioni più cercati, con i limiti di ognuno.
---

## Controllare un’email in modo semplice {#email-semplice}
sintassi: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
cosa: Controlla la forma «qualcosa, chiocciola, qualcosa, punto, qualcosa»: nessuno spazio e una sola `@`. Non dice se la casella esiste.
cerca: email posta validare indirizzo mail chiocciola controllo formato
livello: base
vedi: regex.email-perfetta, regex.test

Per sapere se un indirizzo funziona davvero, manda un messaggio di conferma: nessuna regex lo garantisce.

```js
const valida = (testo) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(testo)

console.log(valida('anna@example.com'))
console.log(valida('anna@'))
console.log(valida('anna bianchi@example.com'))
```

```uscita
true
false
false
```

## Controllare un telefono cellulare italiano {#telefono-italiano}
sintassi: /^(?:\+39 ?)?3\d{2} ?\d{3} ?\d{4}$/
cosa: Accetta un cellulare con o senza prefisso `+39` e con o senza spazi: `333 000 0101`, `+39 333 000 0101`, `3330000101`.
cerca: telefono cellulare numero mobile prefisso +39 validare spazi
livello: base

I numeri fissi italiani hanno forme diverse (prefisso variabile): questa regex copre solo i cellulari che iniziano per 3.

```js
const telefono = /^(?:\+39 ?)?3\d{2} ?\d{3} ?\d{4}$/

for (const numero of ['333 000 0101', '+39 333 000 0101', '3330000101', '333 000 01']) {
  console.log(numero, telefono.test(numero))
}
```

```uscita
333 000 0101 true
+39 333 000 0101 true
3330000101 true
333 000 01 false
```

## Controllare un CAP {#cap}
sintassi: /^\d{5}$/
cosa: Il CAP italiano è formato da esattamente cinque cifre; le ancore `^` e `$` impediscono che ne accetti di più.
cerca: codice avviamento postale cinque cifre validare indirizzo
livello: base
vedi: regex.intera-stringa

```js
const cap = /^\d{5}$/

console.log(cap.test('34121'))
console.log(cap.test('3412'))
console.log(cap.test('341210'))
```

```uscita
true
false
false
```

## Controllare un codice fiscale {#codice-fiscale}
sintassi: /^[A-Z]{6}\d{2}[ABCDEHLMPRST]\d{2}[A-Z]\d{3}[A-Z]$/i
cosa: Controlla la forma dei 16 caratteri: sei lettere, anno, lettera del mese, giorno, comune e carattere finale. Non verifica il carattere di controllo.
cerca: cf fiscale persona fisica validare italiano formato omocodia
livello: medio

Per le persone con omocodia alcune cifre diventano lettere: la regex le rifiuta. Il calcolo del carattere finale va fatto a parte.

```js
const codiceFiscale = /^[A-Z]{6}\d{2}[ABCDEHLMPRST]\d{2}[A-Z]\d{3}[A-Z]$/i

console.log(codiceFiscale.test('RSSMRA85T10A562S'))
console.log(codiceFiscale.test('rssmra85t10a562s'))
console.log(codiceFiscale.test('RSSMRA85X10A562S'))
```

```uscita
true
true
false
```

## Controllare una data gg/mm/aaaa {#data-gg-mm-aaaa}
sintassi: /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/
cosa: Accetta giorno da 01 a 31, mese da 01 a 12 e anno a quattro cifre, con la barra `/` come separatore (da scrivere `\/` nel letterale).
cerca: data giorno mese anno validare formato italiano date slash
livello: medio
vedi: regex.alternativa

La regex non conosce il calendario: `31/02/2026` passa. Per le date vere converti il testo con `Date` e controlla il risultato.

```js
const data = /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/

console.log(data.test('05/12/2026'))
console.log(data.test('31/13/2026'))
console.log(data.test('5/12/2026'))
```

```uscita
true
false
false
```

## Estrarre tutti i numeri da un testo {#estrai-numeri}
sintassi: testo.match(/-?\d+(?:,\d+)?/g)
cosa: Trova ogni numero, anche negativo o con la virgola decimale, e li restituisce in un array di stringhe.
cerca: numeri estrarre cifre decimali importi negativi matchall
livello: base
vedi: regex.match, regex.matchall

Il segno meno è sempre preso come negativo: in `10-12` trova `10` e `-12`.

```js
const testo = 'Pagati 12,50 euro e 3 caffè, saldo -7'

console.log(testo.match(/-?\d+(?:,\d+)?/g))
```

```uscita
[ '12,50', '3', '-7' ]
```

## Togliere gli spazi doppi {#spazi-doppi}
sintassi: testo.trim().replace(/\s+/g, ' ')
cosa: Riduce ogni sequenza di spazi, tab e a capo a un solo spazio; `trim()` toglie quelli all’inizio e alla fine.
cerca: spazi multipli pulire normalizzare whitespace trim collassare
livello: base
vedi: regex.spazi

```js
const testo = '  Anna   Bianchi  ha    scritto  '

console.log(testo.trim().replace(/\s+/g, ' '))
```

```uscita
Anna Bianchi ha scritto
```

## Controllare una password con i lookahead {#password-lookahead}
sintassi: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/
cosa: Richiede una minuscola, una maiuscola, una cifra e almeno otto caratteri: ogni lookahead controlla una regola senza consumare testo.
cerca: password sicura requisiti maiuscola minuscola cifra lunghezza validare
livello: medio
vedi: regex.lookahead

Le regole di una password si leggono meglio in codice, con un controllo per ogni requisito: usa la regex solo per prototipi veloci.

```js
const password = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/

for (const prova of ['abcdefgh', 'Abcdefg1', 'Ab1']) {
  console.log(prova, password.test(prova))
}
```

```uscita
abcdefgh false
Abcdefg1 true
Ab1 false
```

## Estrarre i link da un testo {#estrai-link}
sintassi: testo.match(/https?:\/\/[^\s<>"]*[^\s<>".,;:!?)]/g)
cosa: Trova gli indirizzi che iniziano per `http://` o `https://` e scarta la punteggiatura che chiude la frase.
cerca: url link indirizzi web estrarre http https testo
livello: medio

L’ultimo carattere del link non può essere un segno di punteggiatura: così il punto finale di una frase non entra nell’indirizzo.

```js
const testo = 'Vai su https://example.com/guida, oppure http://example.org/a?b=1.'

console.log(testo.match(/https?:\/\/[^\s<>"]*[^\s<>".,;:!?)]/g))
```

```uscita
[ 'https://example.com/guida', 'http://example.org/a?b=1' ]
```

## Riordinare una data con i gruppi nominati {#data-nominati}
sintassi: testo.replace(/(?<anno>\d{4})-(?<mese>\d{2})-(?<giorno>\d{2})/, '$<giorno>/$<mese>/$<anno>')
cosa: Trasforma `2027-05-12` in `12/05/2027`: i gruppi hanno un nome e la sostituzione li richiama con `$<nome>`.
cerca: data formato iso riordinare convertire gruppi nominati sostituire
livello: medio
vedi: regex.nominato, regex.sostituzione-nome

```js
const iso = '2027-05-12'
const regola = /(?<anno>\d{4})-(?<mese>\d{2})-(?<giorno>\d{2})/

console.log(iso.replace(regola, '$<giorno>/$<mese>/$<anno>'))
```

```uscita
12/05/2027
```

## Estrarre hashtag {#hashtag}
sintassi: testo.match(/#\p{L}[\p{L}\p{N}_]*/gu)
cosa: Trova le parole che iniziano con `#`, anche con lettere accentate: serve il flag `u` per usare `\p{L}`.
cerca: hashtag social tag cancelletto estrarre unicode lettere accentate
livello: medio
vedi: regex.unicode-p

```js
const testo = 'Evviva #Estate2027 e #più_sole, ma non # solo'

console.log(testo.match(/#\p{L}[\p{L}\p{N}_]*/gu))
```

```uscita
[ '#Estate2027', '#più_sole' ]
```

## Da camelCase a snake_case {#camel-snake}
sintassi: testo.replace(/([a-z\d])([A-Z])/g, '$1_$2').toLowerCase()
cosa: Inserisce un trattino basso tra una minuscola (o cifra) e la maiuscola seguente, poi mette tutto in minuscolo.
cerca: camelcase snake_case convertire nome variabile maiuscole underscore rinominare
livello: medio
vedi: regex.sostituzione-numero

```js
const camel = 'nomeUtenteCompleto'

console.log(camel.replace(/([a-z\d])([A-Z])/g, '$1_$2').toLowerCase())
```

```uscita
nome_utente_completo
```

## Dividere un testo in parole {#parole}
sintassi: testo.split(/[^\p{L}\p{N}’]+/u)
cosa: Divide su tutto ciò che non è lettera, cifra o apostrofo; funziona anche con le lettere accentate, che `\W` taglierebbe.
cerca: parole tokenizzare split separatori punteggiatura accenti unicode
livello: medio
vedi: regex.split, regex.parola

```js
const testo = 'Perché l’anno è già finito? Sì, quasi.'
const parole = testo.split(/[^\p{L}\p{N}’]+/u).filter(Boolean)

console.log(parole.join(' | '))
```

```uscita
Perché | l’anno | è | già | finito | Sì | quasi
```

## Controllare un orario hh:mm {#ora-hh-mm}
sintassi: /^([01]\d|2[0-3]):[0-5]\d$/
cosa: Accetta le ore da 00 a 23 e i minuti da 00 a 59 con i due punti in mezzo.
cerca: ora orario minuti tempo validare 24 ore formato
livello: base

```js
const ora = /^([01]\d|2[0-3]):[0-5]\d$/

console.log(ora.test('08:30'))
console.log(ora.test('24:00'))
console.log(ora.test('7:15'))
```

```uscita
true
false
false
```

## Controllare un colore esadecimale {#colore-esadecimale}
sintassi: /^#(?:[\da-f]{3}|[\da-f]{6})$/i
cosa: Accetta `#` seguito da tre o sei cifre esadecimali, in maiuscolo o minuscolo.
cerca: colore hex css esadecimale rgb codice cifre
livello: medio

```js
const colore = /^#(?:[\da-f]{3}|[\da-f]{6})$/i

console.log(colore.test('#1a2B3c'))
console.log(colore.test('#fff'))
console.log(colore.test('#12345'))
```

```uscita
true
true
false
```

## Separare le migliaia con il punto {#migliaia}
sintassi: numero.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
cosa: Inserisce un punto ogni tre cifre contando dalla fine: `\B` evita l’inizio del numero e il lookahead conta i gruppi di tre.
cerca: migliaia separatore formattare numero punto digit grouping lookahead
livello: avanzato
vedi: regex.lookahead, regex.non-confine

Per i numeri veri `new Intl.NumberFormat('it-IT').format(n)` è più sicuro: la regex serve solo quando hai una stringa di cifre.

```js
const numero = '1234567'

console.log(numero.replace(/\B(?=(\d{3})+(?!\d))/g, '.'))
```

```uscita
1.234.567
```
