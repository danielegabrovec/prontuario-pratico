---
argomento: numeri-date
titolo: Numeri, matematica e date
intro: Convertire e arrotondare numeri, usare Math, formattare con Intl e lavorare con le date.
---

## Verificare se un valore è un numero valido {#numero-valido}
sintassi: Number.isNaN(valore) · Number.isFinite(valore)
cosa: `Number.isNaN` è vero solo per il valore `NaN`; `Number.isFinite` solo per numeri veri e non infiniti. Le versioni globali `isNaN` e `isFinite` convertono prima e confondono.
cerca: nan not a number finito validità controllo isNaN isFinite numero
concetto: numero.valido
livello: base
vedi: js.testo-in-numero, js.infinity-nan
ex: rp:js/4#3

```js
console.log(Number.isNaN(Number('abc')), Number.isNaN('abc'), isNaN('abc'))
console.log(Number.isFinite(5), Number.isFinite('5'), Number.isFinite(1 / 0))
```

```uscita
true false true
true false false
```

## Leggere un intero da un testo {#parse-int}
sintassi: parseInt(testo, base)
cosa: Legge le cifre iniziali e ignora il resto; indica sempre la base (di solito 10). Se il testo non comincia con una cifra restituisce `NaN`.
cerca: parseInt intero convertire testo numero base esadecimale px
livello: base
vedi: js.testo-in-numero, js.parse-float
ex: pl:javascript/js-cap2-conversioni#4

```js
console.log(parseInt('42px', 10), parseInt('ff', 16))
console.log(parseInt('abc', 10), parseInt('3.9', 10))
```

```uscita
42 255
NaN 3
```

## Leggere un numero decimale da un testo {#parse-float}
sintassi: parseFloat(testo)
cosa: Legge un numero con la virgola mobile e si ferma al primo carattere non valido. Non conosce la virgola italiana: sostituiscila prima.
cerca: parseFloat decimale virgola punto convertire testo numero reale
livello: base
vedi: js.parse-int
ex: rp:js/4#2

```js
console.log(parseFloat('3.14abc'), parseFloat('3,5'))
console.log(parseFloat('3,5'.replace(',', '.')))
```

```uscita
3.14 3
3.5
```

## Verificare se un numero è intero {#numero-intero}
sintassi: Number.isInteger(valore) · Number.isSafeInteger(valore)
cosa: Restituisce `true` per un numero senza parte decimale. Un testo non conta: `Number.isInteger('5')` è falso. `isSafeInteger` controlla anche che sia esatto.
cerca: intero integer decimale controllo parte frazionaria safe
livello: base
ex: rp:js/4#4

```js
console.log(Number.isInteger(5), Number.isInteger(5.0), Number.isInteger(5.5))
console.log(Number.isInteger('5'), Number.isSafeInteger(2 ** 53))
```

```uscita
true true false
false false
```

## Arrotondare a un numero di decimali {#to-fixed}
sintassi: numero.toFixed(decimali)
cosa: Arrotonda e restituisce un testo con esattamente quei decimali. Per riavere un numero, passa il risultato a `Number`.
cerca: decimali arrotondare cifre virgola toFixed due decimali prezzo
concetto: numero.decimali
livello: base
ex: rp:js/4#5

Il risultato è un testo: sommandolo a un numero ottieni una concatenazione.

```js
const prezzo = 1234.5678
console.log(prezzo.toFixed(2), prezzo.toFixed(0), typeof prezzo.toFixed(2))
console.log(Number(prezzo.toFixed(1)))
```

```uscita
1234.57 1235 string
1234.6
```

## Arrotondare al numero intero più vicino {#math-round}
sintassi: Math.round(numero)
cosa: Arrotonda al più vicino; le metà vanno verso l’alto, quindi `-2.5` diventa `-2`.
cerca: arrotondare round intero vicino mezzo approssimare
concetto: numero.arrotonda
livello: base
vedi: js.math-floor, js.math-ceil
ex: rp:js/4#6

```js
console.log(Math.round(1.4), Math.round(1.5), Math.round(-2.5))
```

```uscita
1 2 -2
```

## Arrotondare per difetto {#math-floor}
sintassi: Math.floor(numero) · Math.trunc(numero)
cosa: `floor` va verso il numero più basso: `-1.5` diventa `-2`. `trunc` toglie solo i decimali: `-1.5` diventa `-1`.
cerca: floor trunc difetto parte intera troncare giù
concetto: numero.arrotonda-giu
livello: base
ex: rp:js/4#7

```js
console.log(Math.floor(7.9), Math.floor(-1.5), Math.trunc(-1.5))
```

```uscita
7 -2 -1
```

## Arrotondare per eccesso {#math-ceil}
sintassi: Math.ceil(numero)
cosa: Va sempre verso il numero più alto. Serve ad esempio per contare quante pagine servono.
cerca: ceil eccesso su soffitto pagine arrotondare in alto
concetto: numero.arrotonda-su
livello: base

```js
console.log(Math.ceil(7.1), Math.ceil(-1.5), Math.ceil(23 / 10))
```

```uscita
8 -1 3
```

## Calcolare il valore assoluto {#math-abs}
sintassi: Math.abs(numero)
cosa: Toglie il segno: serve per misurare una distanza tra due valori senza sapere quale sia il più grande.
cerca: assoluto modulo segno distanza differenza abs positivo
concetto: numero.assoluto
livello: base

```js
console.log(Math.abs(-4.5), Math.abs(3 - 10))
```

```uscita
4.5 7
```

## Trovare il numero più grande o più piccolo {#math-max}
sintassi: Math.max(a, b, …) · Math.min(a, b, …)
cosa: Restituiscono il massimo e il minimo degli argomenti. Per un array usa lo spread: `Math.max(...elenco)`.
cerca: massimo minimo max min più grande più piccolo array estremi
concetto: numero.massimo
livello: base
ex: rp:js/4#8

Senza argomenti `Math.max()` vale `-Infinity`; con un array molto grande lo spread può superare il limite degli argomenti.

```js
const eta = [34, 29, 41, 25]
console.log(Math.max(...eta), Math.min(...eta), Math.max())
```

```uscita
41 25 -Infinity
```

## Calcolare la radice quadrata {#math-sqrt}
sintassi: Math.sqrt(numero) · Math.cbrt(numero)
cosa: `sqrt` restituisce la radice quadrata, `cbrt` quella cubica. La radice di un numero negativo è `NaN`.
cerca: radice quadrata sqrt cubica cbrt root
concetto: numero.radice
livello: base

```js
console.log(Math.sqrt(16), Math.sqrt(2), Math.sqrt(-1), Math.cbrt(27))
```

```uscita
4 1.4142135623730951 NaN 3
```

## Elevare un numero a potenza {#math-pow}
sintassi: base ** esponente · Math.pow(base, esponente)
cosa: I due modi sono equivalenti; `**` è più corto e funziona anche con i `BigInt`. Un esponente frazionario dà una radice.
cerca: potenza esponente elevare quadrato pow alla
concetto: numero.potenza
livello: base
ex: rp:js/2#9

```js
console.log(2 ** 8, Math.pow(2, 8), 9 ** 0.5, 2 ** -1)
```

```uscita
256 256 3 0.5
```

## Limitare un numero a un intervallo {#limita-numero}
sintassi: Math.min(Math.max(n, minimo), massimo)
cosa: Se il numero esce dai limiti viene riportato al minimo o al massimo; dentro l’intervallo resta com’è.
cerca: clamp limitare intervallo minimo massimo tenere tra due limiti
concetto: numero.limita
livello: base
ex: rp:js/4#9

```js
const limita = (n, min, max) => Math.min(Math.max(n, min), max)
console.log(limita(15, 0, 10), limita(-3, 0, 10), limita(5, 0, 10))
```

```uscita
10 0 5
```

## Verificare se un numero è pari {#numero-pari}
sintassi: n % 2 === 0
cosa: Un numero è pari se il resto della divisione per 2 è zero. Per i dispari scrivi `n % 2 !== 0`: con `=== 1` i negativi sfuggirebbero.
cerca: pari dispari even odd resto modulo parità
concetto: numero.pari-dispari
livello: base
vedi: js.resto

```js
const ePari = (n) => n % 2 === 0
console.log(ePari(4), ePari(7), ePari(-3), -3 % 2 === 1)
```

```uscita
true false false false
```

## Generare un numero casuale {#math-random}
sintassi: Math.random()
cosa: Restituisce un decimale da 0 incluso a 1 escluso. Per un intero in un intervallo moltiplica e arrotonda.
cerca: random casuale numero a caso sorteggio decimale generatore
concetto: numero.casuale
livello: base
vedi: js.casuale-intervallo

```js
const x = Math.random()
console.log(x >= 0 && x < 1)
```

```uscita
true
```

## Capire perché 0.1 + 0.2 non fa 0.3 {#precisione-decimali}
sintassi: Math.abs(a - b) < Number.EPSILON
cosa: I decimali sono memorizzati in binario e molti non sono esatti. Per confrontarli usa una tolleranza; per gli importi lavora in centesimi interi.
cerca: precisione virgola mobile floating point errore decimali 0.1 + 0.2 epsilon soldi
livello: medio
ex: rp:js/4#12

```js
console.log(0.1 + 0.2, 0.1 + 0.2 === 0.3)
console.log(Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON)
console.log((0.1 + 0.2).toFixed(2))
```

```uscita
0.30000000000000004 false
true
0.30
```

## Gestire infinito, NaN e divisione per zero {#infinity-nan}
sintassi: 1 / 0 → Infinity · 0 / 0 → NaN
cosa: In JavaScript dividere per zero non lancia errori: dà `Infinity`, `-Infinity` oppure `NaN`. Il massimo intero esatto è `Number.MAX_SAFE_INTEGER`.
cerca: infinity nan divisione per zero limiti MAX_SAFE_INTEGER overflow
livello: medio
vedi: js.numero-valido

```js
console.log(1 / 0, -1 / 0, 0 / 0, 10 % 0)
console.log(Number.MAX_SAFE_INTEGER, Number.EPSILON > 0)
```

```uscita
Infinity -Infinity NaN NaN
9007199254740991 true
```

## Formattare un numero secondo la lingua {#numero-intl}
sintassi: new Intl.NumberFormat(lingua, opzioni).format(numero)
cosa: Scrive il numero con separatori e decimali della lingua scelta e con le cifre decimali che indichi.
cerca: formattare numero migliaia separatore decimali Intl NumberFormat toLocaleString locale
concetto: numero.formatta
livello: base
vedi: js.intl-tolocalestring, js.intl-valuta
ex: pl:javascript/js-dom-form-url#5

In italiano i numeri di quattro cifre non hanno il punto delle migliaia: `1234,50`, ma `12.345,50`.

```js
console.log(new Intl.NumberFormat('it-IT').format(1234567.891))
console.log(new Intl.NumberFormat('en-US').format(1234567.891))
console.log(new Intl.NumberFormat('it-IT', { minimumFractionDigits: 2 }).format(1234.5))
console.log(new Intl.NumberFormat('it-IT', { maximumFractionDigits: 1 }).format(3.14159))
```

```uscita
1.234.567,891
1,234,567.891
1234,50
3,1
```

## Scrivere una percentuale {#percentuale}
sintassi: new Intl.NumberFormat('it-IT', { style: 'percent' }).format(0.25)
cosa: Moltiplica per 100 e aggiunge il simbolo `%`. Con `maximumFractionDigits` scegli quanti decimali mostrare.
cerca: percentuale percento percent quota rapporto Intl formato
livello: base
ex: rp:js/4#11

```js
const perc = new Intl.NumberFormat('it-IT', { style: 'percent', maximumFractionDigits: 1 })
console.log(perc.format(0.256), perc.format(1))
console.log(`${((12 / 48) * 100).toFixed(0)}%`)
```

```uscita
25,6% 100%
25%
```

## Calcolare la media di un elenco {#media-numeri}
sintassi: elenco.reduce((somma, n) => somma + n, 0) / elenco.length
cosa: Somma gli elementi e divide per quanti sono. Con un elenco vuoto il risultato è `NaN`: controlla prima la lunghezza.
cerca: media aritmetica average mean somma divisione voti
concetto: numero.media
livello: base

```js
const voti = [7, 8, 6, 10]
const media = voti.reduce((somma, v) => somma + v, 0) / voti.length
console.log(media, media.toFixed(1))
```

```uscita
7.75 7.8
```

## Ottenere la data e l’ora attuali {#data-adesso}
sintassi: new Date() · Date.now()
cosa: `new Date()` crea un oggetto data con il momento attuale; `Date.now()` dà i millisecondi trascorsi dal 1° gennaio 1970.
cerca: adesso ora attuale oggi now corrente timestamp orologio
concetto: data.adesso
livello: base
ex: rp:js/10#2

```js
const adesso = new Date()
console.log(adesso instanceof Date, typeof Date.now())
```

```uscita
true number
```

## Creare una data {#data-crea}
sintassi: new Date(anno, mese, giorno, ore, minuti) · new Date('testo ISO')
cosa: Con i numeri i mesi partono da 0: gennaio è 0, maggio è 4. Con un testo ISO come `2027-05-12T10:30:00Z` la data è precisa e senza ambiguità.
cerca: creare data new Date costruire mese zero ISO UTC giorno
concetto: data.crea
livello: base
vedi: js.data-da-testo
ex: rp:js/10#2

```js
const a = new Date(2027, 4, 12)
const b = new Date(2027, 4, 12, 10, 30)
const c = new Date('2027-05-12T10:30:00Z')
console.log(a.getMonth(), b.getHours(), c.toISOString())
```

```uscita
4 10 2027-05-12T10:30:00.000Z
```

## Leggere le parti di una data {#data-parti}
sintassi: data.getFullYear() · getMonth() · getDate() · getDay() · getHours()
cosa: Estrae anno, mese (da 0), giorno del mese, giorno della settimana (0 = domenica) e ora, nel fuso del computer.
cerca: anno mese giorno ore minuti getFullYear getDate getDay estrarre componenti
livello: base
ex: rp:js/10#3

Gli equivalenti `getUTC…` leggono i valori in UTC.

```js
const d = new Date(2027, 4, 12, 10, 30)
console.log(d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getDay(), d.getHours())
```

```uscita
2027 5 12 3 10
```

## Leggere una data da un testo {#data-da-testo}
sintassi: new Date('2027-05-12T10:30:00Z') · Date.parse(testo)
cosa: Interpreta un testo in formato ISO. Se il testo non è valido la data è «Invalid Date» e `getTime()` vale `NaN`.
cerca: parse testo data stringa ISO convertire invalid date validare
concetto: data.leggi
livello: medio
vedi: js.data-crea

Una data senza ora, come `2027-05-12`, è letta come UTC; `2027-05-12T00:00` come ora locale.

```js
const valida = new Date('2027-05-12T10:30:00Z')
const errata = new Date('boh')
console.log(valida.getTime(), Number.isNaN(errata.getTime()), String(errata))
```

```uscita
1810117800000 true Invalid Date
```

## Aggiungere giorni a una data {#data-aggiungi-giorni}
sintassi: data.setDate(data.getDate() + giorni)
cosa: `setDate` accetta anche valori fuori dal mese e passa da solo al successivo. Lavora su una copia per non modificare la data originale.
cerca: aggiungere sommare giorni data futura setDate scadenza dopo
concetto: data.aggiungi
livello: medio
ex: rp:js/10#5

```js
const aggiungiGiorni = (data, giorni) => {
  const copia = new Date(data)
  copia.setDate(copia.getDate() + giorni)
  return copia
}
const nuova = aggiungiGiorni(new Date(2027, 4, 30), 3)
console.log(nuova.getMonth() + 1, nuova.getDate())
```

```uscita
6 2
```

## Contare i giorni tra due date {#data-differenza}
sintassi: (Date.UTC(a) - Date.UTC(b)) / 86_400_000
cosa: Sottraendo due date ottieni millisecondi; dividi per quelli di un giorno. Con `Date.UTC` l’ora legale non altera il conteggio.
cerca: differenza giorni tra date intervallo sottrarre millisecondi quanti giorni
concetto: data.differenza
livello: medio
ex: rp:js/10#6

```js
const MS_GIORNO = 86_400_000
const giorni = (Date.UTC(2027, 4, 12) - Date.UTC(2027, 4, 1)) / MS_GIORNO
console.log(giorni)
```

```uscita
11
```

## Confrontare due date {#data-confronta}
sintassi: a.getTime() === b.getTime() · a < b
cosa: Con `<` e `>` le date si confrontano direttamente; per l’uguaglianza `===` confronta i riferimenti: serve `getTime()`.
cerca: confrontare date uguali prima dopo getTime maggiore minore ordine
concetto: data.confronta
livello: base

```js
const a = new Date('2027-05-12')
const b = new Date('2027-05-12')
console.log(a === b, a.getTime() === b.getTime(), a < new Date('2027-06-01'))
```

```uscita
false true true
```

## Sapere che giorno della settimana è {#data-giorno-settimana}
sintassi: data.getDay() · data.toLocaleDateString('it-IT', { weekday: 'long' })
cosa: `getDay()` restituisce un numero da 0 (domenica) a 6 (sabato); con `toLocaleDateString` ottieni il nome nella lingua scelta.
cerca: giorno settimana lunedì domenica weekday getDay nome del giorno
concetto: data.giorno-settimana
livello: base

```js
const d = new Date(2027, 4, 12)
console.log(d.getDay())
console.log(d.toLocaleDateString('it-IT', { weekday: 'long' }))
```

```uscita
3
mercoledì
```

## Scrivere data e ora secondo la lingua {#data-intl}
sintassi: new Intl.DateTimeFormat(lingua, { dateStyle, timeStyle, timeZone }).format(data)
cosa: Formatta una data nella lingua scelta, con stili predefiniti (`full`, `long`, `medium`, `short`) e nel fuso orario che indichi.
cerca: formattare data ora Intl DateTimeFormat dateStyle timeStyle locale fuso
concetto: data.formatta
livello: base
vedi: js.data-italiana, js.intl-date-campi, js.intl-range
ex: pl:javascript/js-dom-form-url#6

```js
const data = new Date('2027-05-12T10:30:00Z')
const lunga = new Intl.DateTimeFormat('it-IT', {
  dateStyle: 'full',
  timeStyle: 'short',
  timeZone: 'Europe/Rome',
})
console.log(lunga.format(data))
console.log(new Intl.DateTimeFormat('it-IT', { dateStyle: 'short', timeZone: 'UTC' }).format(data))
```

```uscita
mercoledì 12 maggio 2027 alle ore 12:30
12/05/27
```

## Ottenere un timestamp o una data ISO {#data-iso-timestamp}
sintassi: data.getTime() · data.toISOString()
cosa: `getTime()` dà i millisecondi dal 1° gennaio 1970 (UTC); `toISOString()` un testo come `2027-05-12T00:00:00.000Z`, adatto a database e API.
cerca: timestamp unix epoch iso 8601 millisecondi toISOString getTime serializzare
concetto: data.timestamp
livello: medio

```js
const d = new Date(Date.UTC(2027, 4, 12))
console.log(d.toISOString(), d.getTime())
console.log(new Date(0).toISOString())
```

```uscita
2027-05-12T00:00:00.000Z 1810080000000
1970-01-01T00:00:00.000Z
```

## Calcolare l’età da una data di nascita {#eta-da-nascita}
sintassi: anni compiuti = differenza degli anni, meno uno se il compleanno non è arrivato
cosa: Sottrai gli anni e correggi di uno se nell’anno corrente il compleanno non è ancora passato.
cerca: età compleanno anni compiuti data di nascita calcolare anni
concetto: data.eta
livello: medio
ex: rp:js/10#7

```js
function eta(nascita, oggi) {
  const anni = oggi.getFullYear() - nascita.getFullYear()
  const compleanno = new Date(oggi.getFullYear(), nascita.getMonth(), nascita.getDate())
  return compleanno <= oggi ? anni : anni - 1
}
const annaNata = new Date(1990, 4, 12)
console.log(eta(annaNata, new Date(2027, 4, 11)))
console.log(eta(annaNata, new Date(2027, 4, 12)))
```

```uscita
36
37
```

## Sapere quanti giorni ha un mese {#giorni-nel-mese}
sintassi: new Date(anno, mese, 0).getDate()
cosa: Il giorno 0 di un mese è l’ultimo del mese precedente: con `mese` contato da 1 (febbraio = 2) ottieni l’ultimo giorno di quel mese.
cerca: ultimo giorno del mese giorni nel mese bisestile febbraio calendario
concetto: data.ultimo-giorno-mese
livello: medio

```js
const giorniNelMese = (anno, mese) => new Date(anno, mese, 0).getDate()
console.log(giorniNelMese(2028, 2), giorniNelMese(2027, 2), giorniNelMese(2027, 4))
```

```uscita
29 28 30
```

## Mostrare la stessa ora in fusi diversi {#data-fuso-orario}
sintassi: data.toLocaleTimeString(lingua, { timeZone: 'Europe/Rome' })
cosa: L’opzione `timeZone` accetta i nomi IANA dei fusi e tiene conto dell’ora legale: lo stesso istante si legge diversamente in ogni città.
cerca: fuso orario timezone ora legale città conversione UTC IANA
concetto: data.fuso-orario
livello: medio

```js
const momento = new Date('2027-05-12T10:30:00Z')
const formato = { hour: '2-digit', minute: '2-digit' }
for (const fuso of ['Europe/Rome', 'America/New_York', 'Asia/Tokyo']) {
  console.log(fuso, momento.toLocaleTimeString('it-IT', { ...formato, timeZone: fuso }))
}
```

```uscita
Europe/Rome 12:30
America/New_York 06:30
Asia/Tokyo 19:30
```

## Scrivere la data di oggi come AAAA-MM-GG {#data-oggi-iso}
sintassi: [anno, mese, giorno].map((n) => String(n).padStart(2, '0')).join('-')
cosa: Compone la data locale in formato ISO, quello dei database. `toISOString()` darebbe la data in UTC, che a ridosso della mezzanotte può essere quella di ieri.
cerca: oggi data odierna AAAA-MM-GG formato ISO database input date
concetto: data.oggi
livello: base
ex: rp:js/10#1

```js
const oggi = new Date(2027, 4, 2)
const testo = [oggi.getFullYear(), oggi.getMonth() + 1, oggi.getDate()]
  .map((n) => String(n).padStart(2, '0'))
  .join('-')
console.log(testo)
```

```uscita
2027-05-02
```

## Usare PI e le funzioni trigonometriche {#math-trigonometria}
sintassi: Math.sin(radianti) · Math.cos(radianti) · Math.atan2(y, x) · Math.PI
cosa: Le funzioni trigonometriche di `Math` lavorano in radianti, non in gradi: per i gradi moltiplica per `PI / 180`. `Math.atan2(y, x)` restituisce l’angolo di un punto rispetto all’asse x.
cerca: seno coseno tangente sin cos tan atan2 PI gradi radianti angolo trigonometria
concetto: numero.trigonometria
livello: medio
vedi: js.math-hypot, js.math-pow

```js
const gradiInRadianti = (gradi) => (gradi * Math.PI) / 180
console.log(Math.PI.toFixed(4))
console.log(Math.sin(gradiInRadianti(90)))
console.log(Math.cos(gradiInRadianti(60)).toFixed(2))
console.log(Math.atan2(1, 1) * (180 / Math.PI))
```

```uscita
3.1416
1
0.50
45
```

## Calcolare logaritmi ed esponenziali {#math-logaritmi}
sintassi: Math.log(x) · Math.log10(x) · Math.log2(x) · Math.exp(x)
cosa: `Math.log` è il logaritmo naturale; `log10` e `log2` usano base 10 e 2; `exp` è la funzione inversa di `log`. Con `log10` si conta anche quante cifre ha un numero.
cerca: logaritmo log log10 log2 exp esponenziale naturale base cifre numero Math.E
concetto: numero.logaritmo
livello: medio
vedi: js.math-pow, js.math-sqrt

```js
console.log(Math.log(Math.E), Math.log10(1000), Math.log2(8))
console.log(Math.exp(0), Math.exp(1) === Math.E)
console.log(Math.floor(Math.log10(12345)) + 1)
```

```uscita
1 3 3
1 true
5
```

## Calcolare la distanza tra due punti {#math-hypot}
sintassi: Math.hypot(a, b, …)
cosa: `Math.hypot` restituisce la radice della somma dei quadrati: con due valori è il teorema di Pitagora, e funziona anche con più dimensioni. Evita gli overflow dei quadrati intermedi.
cerca: hypot distanza punti Pitagora ipotenusa radice somma quadrati lunghezza vettore
concetto: numero.distanza
livello: medio
vedi: js.math-sqrt, js.math-trigonometria

```js
const distanza = (a, b) => Math.hypot(b.x - a.x, b.y - a.y)
console.log(distanza({ x: 0, y: 0 }, { x: 3, y: 4 }))
console.log(Math.hypot(1, 2, 2))
```

```uscita
5
3
```

## Portare una data a mezzanotte {#data-mezzanotte}
sintassi: data.setHours(0, 0, 0, 0)
cosa: Azzera ore, minuti, secondi e millisecondi nell’ora locale: serve per confrontare solo il giorno o per trovare l’inizio della giornata. Lavora su una copia per non modificare la data originale.
cerca: mezzanotte inizio giornata azzerare ore setHours stesso giorno confrontare solo data toDateString
concetto: data.inizio-giorno
livello: medio
vedi: js.data-confronta, js.data-aggiungi-giorni

```js
const adesso = new Date(2027, 4, 12, 15, 45, 30)
const inizioGiorno = new Date(adesso)
inizioGiorno.setHours(0, 0, 0, 0)
console.log(inizioGiorno.getHours(), inizioGiorno.getMinutes(), inizioGiorno.getDate())
const stessoGiorno = (a, b) => a.toDateString() === b.toDateString()
console.log(stessoGiorno(adesso, inizioGiorno), stessoGiorno(adesso, new Date(2027, 4, 13)))
```

```uscita
0 0 12
true false
```

## Aggiungere mesi a una data {#data-aggiungi-mesi}
sintassi: data.setMonth(data.getMonth() + mesi)
cosa: `setMonth` da solo sbaglia a fine mese: il 31 gennaio più un mese diventa il 3 marzo. Si parte dal giorno 1, si cambia il mese e si rimette il giorno, ridotto all’ultimo del mese se serve.
cerca: aggiungere mesi anni setMonth fine mese 31 gennaio data futura scadenza abbonamento
concetto: data.aggiungi-mesi
livello: medio
vedi: js.data-aggiungi-giorni, js.giorni-nel-mese

```js
function aggiungiMesi(data, mesi) {
  const risultato = new Date(data)
  const giorno = risultato.getDate()
  risultato.setDate(1)
  risultato.setMonth(risultato.getMonth() + mesi)
  const ultimo = new Date(risultato.getFullYear(), risultato.getMonth() + 1, 0).getDate()
  risultato.setDate(Math.min(giorno, ultimo))
  return risultato
}
console.log(aggiungiMesi(new Date(2027, 0, 31), 1).toLocaleDateString('it-IT'))
console.log(aggiungiMesi(new Date(2027, 10, 15), 3).toLocaleDateString('it-IT'))
```

```uscita
28/02/2027
15/02/2028
```

## Scrivere una durata come ore:minuti:secondi {#tempo-ore-minuti-secondi}
sintassi: [ore, minuti, secondi].map((n) => String(n).padStart(2, '0')).join(':')
cosa: Divide i secondi totali in ore, minuti e secondi con `Math.floor` e `%`, poi aggiunge gli zeri iniziali: per cronometri, timer e durate di un video.
cerca: durata secondi ore minuti hh:mm:ss cronometro timer formattare tempo trascorso padStart
concetto: data.formatta-durata
livello: base
vedi: js.pad-start, js.intl-duration-format

```js
function durata(secondiTotali) {
  const ore = Math.floor(secondiTotali / 3600)
  const minuti = Math.floor((secondiTotali % 3600) / 60)
  const secondi = secondiTotali % 60
  return [ore, minuti, secondi].map((n) => String(n).padStart(2, '0')).join(':')
}
console.log(durata(3725))
console.log(durata(59))
```

```uscita
01:02:05
00:00:59
```
