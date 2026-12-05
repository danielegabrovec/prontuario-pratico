---
argomento: intl
titolo: Internazionalizzazione con Intl
intro: Numeri, valute, unità, date, tempi relativi, plurali, ordinamento e nomi nella lingua dell’utente con l’API Intl.
---

## Formattare con toLocaleString {#intl-tolocalestring}
sintassi: numero.toLocaleString(lingua, opzioni) · data.toLocaleDateString(lingua, opzioni)
cosa: Scorciatoia che crea un formattatore `Intl` e lo usa subito: comoda per un valore solo. Per molti valori conviene creare il formattatore una volta.
cerca: toLocaleString toLocaleDateString toLocaleTimeString formattare numero data lingua locale scorciatoia
concetto: numero.formatta
livello: base
vedi: js.numero-intl, js.intl-riutilizza

```js
const data = new Date('2027-06-10T18:30:00Z')
console.log((1234.5).toLocaleString('it-IT'))
console.log((0.256).toLocaleString('it-IT', { style: 'percent' }))
console.log(data.toLocaleDateString('it-IT', { timeZone: 'UTC' }))
console.log(data.toLocaleTimeString('it-IT', { timeZone: 'UTC' }))
```

```uscita
1234,5
26%
10/06/2027
18:30:00
```

## Riutilizzare un formattatore {#intl-riutilizza}
sintassi: const formato = new Intl.NumberFormat(lingua, opzioni)
cosa: Creare un `Intl.NumberFormat` o `Intl.DateTimeFormat` costa più del suo uso. In un ciclo costruiscilo fuori e chiama solo `format`.
cerca: Intl riutilizzare formattatore prestazioni cache NumberFormat ciclo performance ottimizzare
livello: base
vedi: js.intl-tolocalestring

```js
const formato = new Intl.NumberFormat('it-IT', { style: 'percent' })
const quote = [0.1, 0.25, 0.5]
console.log(quote.map((quota) => formato.format(quota)))
```

```uscita
[ '10%', '25%', '50%' ]
```

## Scrivere una valuta con simbolo, codice o nome {#intl-valuta}
sintassi: { style: 'currency', currency, currencyDisplay }
cosa: Con `currency` scegli la valuta e con `currencyDisplay` come scriverla: simbolo, codice (`EUR`) o nome. Lingua e valuta sono indipendenti: euro in tedesco, dollari in italiano.
cerca: valuta currency currencyDisplay euro dollaro codice simbolo nome formattare prezzo lingua
concetto: numero.valuta
livello: base
vedi: js.importo-euro

```js
const normale = (testo) => testo.replace(/\s/g, ' ')
const formato = (lingua, opzioni) => new Intl.NumberFormat(lingua, { style: 'currency', ...opzioni })
console.log(formato('en-US', { currency: 'USD' }).format(1234.5))
console.log(normale(formato('de-DE', { currency: 'EUR' }).format(1234.5)))
console.log(normale(formato('it-IT', { currency: 'EUR', currencyDisplay: 'code' }).format(1234.5)))
console.log(normale(formato('it-IT', { currency: 'EUR', currencyDisplay: 'name' }).format(1234.5)))
console.log(normale(formato('it-IT', { currency: 'EUR', minimumFractionDigits: 0 }).format(1200)))
```

```uscita
$1,234.50
1.234,50 €
1234,50 EUR
1234,50 euro
1200 €
```

## Scrivere una misura con la sua unità {#intl-unita}
sintassi: { style: 'unit', unit: 'kilometer-per-hour', unitDisplay }
cosa: Con `style: 'unit'` il numero è seguito dall’unità tradotta: chilometri orari, litri, gradi, megabyte. `unitDisplay` sceglie tra `short`, `long` e `narrow`.
cerca: unit unità misura km/h litri celsius megabyte formattare NumberFormat unitDisplay chilometri
livello: base
vedi: js.numero-intl

```js
const normale = (testo) => testo.replace(/\s/g, ' ')
const unita = (unit, opzioni) => new Intl.NumberFormat('it-IT', { style: 'unit', unit, ...opzioni })
console.log(normale(unita('kilometer-per-hour').format(50)))
console.log(normale(unita('liter', { unitDisplay: 'long' }).format(3)))
console.log(normale(unita('celsius').format(21.5)))
console.log(normale(unita('megabyte', { unitDisplay: 'narrow' }).format(512)))
```

```uscita
50 km/h
3 litri
21,5 °C
512MB
```

## Abbreviare i numeri grandi (1,2 milioni) {#intl-compatto}
sintassi: { notation: 'compact', compactDisplay: 'short' | 'long' }
cosa: La notazione compatta abbrevia i numeri grandi (visualizzazioni, follower, dimensioni). Il testo dipende dalla lingua: «Mln» in italiano, «M» in inglese.
cerca: compact notation abbreviare numeri grandi 1.2M milioni mila follower compactDisplay Intl
livello: medio
vedi: js.numero-intl

```js
const normale = (testo) => testo.replace(/\s/g, ' ')
const compatto = (opzioni) => new Intl.NumberFormat('it-IT', { notation: 'compact', ...opzioni })
console.log(normale(compatto().format(1234567)))
console.log(normale(compatto({ compactDisplay: 'long' }).format(1234567)))
console.log(new Intl.NumberFormat('en-US', { notation: 'compact' }).format(1234567))
```

```uscita
1,2 Mln
1,2 milioni
1.2M
```

## Mostrare il segno più {#intl-segno}
sintassi: { signDisplay: 'always' | 'exceptZero' | 'negative' | 'never' }
cosa: Per variazioni e differenze serve il segno anche sui numeri positivi. `always` lo mette sempre, `exceptZero` lo toglie per lo zero.
cerca: signDisplay segno più positivo always exceptZero variazione differenza Intl NumberFormat
livello: base
vedi: js.intl-parti-numero

```js
const sempre = new Intl.NumberFormat('it-IT', { signDisplay: 'always' })
const salvoZero = new Intl.NumberFormat('it-IT', { signDisplay: 'exceptZero' })
console.log(sempre.format(5), sempre.format(0), sempre.format(-5))
console.log(salvoZero.format(5), salvoZero.format(0))
```

```uscita
+5 +0 -5
+5 0
```

## Controllare le cifre di un numero formattato {#intl-cifre}
sintassi: { minimumIntegerDigits, maximumFractionDigits, maximumSignificantDigits }
cosa: `minimumIntegerDigits` aggiunge zeri iniziali, `maximumFractionDigits` limita i decimali, `maximumSignificantDigits` tiene solo le cifre importanti.
cerca: minimumIntegerDigits zeri iniziali cifre significative decimali massimi Intl arrotondare 05
livello: medio
vedi: js.to-fixed, js.pad-start

```js
console.log(new Intl.NumberFormat('it-IT', { minimumIntegerDigits: 2 }).format(5))
console.log(new Intl.NumberFormat('it-IT', { maximumSignificantDigits: 3 }).format(123456))
console.log(new Intl.NumberFormat('it-IT', { maximumFractionDigits: 0 }).format(2.5))
```

```uscita
05
123.000
3
```

## Scegliere come arrotondare con roundingMode {#intl-arrotondamento}
sintassi: { maximumFractionDigits: 0, roundingMode: 'floor' }
cosa: Il predefinito arrotonda la metà verso l’alto in valore assoluto (`halfExpand`). `floor`, `ceil`, `trunc` e `halfEven` danno altri comportamenti, utili per denaro e statistiche.
cerca: roundingMode arrotondamento halfEven floor ceil trunc halfExpand banker rounding Intl NumberFormat
livello: avanzato
da: ES2023
vedi: js.math-round

```js
for (const roundingMode of ['halfExpand', 'floor', 'ceil', 'trunc', 'halfEven']) {
  const formato = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 0, roundingMode })
  console.log(roundingMode, formato.format(2.5), formato.format(-2.5))
}
```

```uscita
halfExpand 3 -3
floor 2 -3
ceil 3 -2
trunc 2 -2
halfEven 2 -2
```

## Scomporre un numero formattato {#intl-parti-numero}
sintassi: formato.formatToParts(numero)
cosa: `formatToParts` restituisce l’elenco dei pezzi (`integer`, `decimal`, `fraction`, `currency`…): serve per dare uno stile a una parte, per esempio ai decimali.
cerca: formatToParts parti numero integer fraction currency decimal stile evidenziare Intl NumberFormat
livello: medio
vedi: js.intl-parti-data

```js
const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })
const parti = euro.formatToParts(1234.5)
console.log(parti.map((parte) => parte.type).join(' '))
console.log(parti.find((parte) => parte.type === 'currency').value)
```

```uscita
integer decimal fraction literal currency
€
```

## Scegliere quali campi di una data mostrare {#intl-date-campi}
sintassi: { weekday, day, month, year, hour, minute, hour12 }
cosa: Invece degli stili fissi scegli i campi uno per uno, ognuno con la sua forma (`long`, `short`, `numeric`, `2-digit`). La lingua decide ordine e punteggiatura.
cerca: DateTimeFormat opzioni weekday month year hour minute hour12 campi mese anno
concetto: data.formatta
livello: base
vedi: js.data-intl, js.data-italiana

```js
const data = new Date('2027-06-10T18:30:00Z')
const formato = (opzioni) => new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', ...opzioni }).format(data)
console.log(formato({ month: 'long', year: 'numeric' }))
console.log(formato({ weekday: 'long' }))
console.log(formato({ day: 'numeric', month: 'short' }))
console.log(formato({ hour: '2-digit', minute: '2-digit', hour12: false }))
```

```uscita
giugno 2027
giovedì
10 giu
20:30
```

## Leggere fuso orario e lingua dell’utente {#intl-fuso-utente}
sintassi: Intl.DateTimeFormat().resolvedOptions()
cosa: `resolvedOptions()` dice quali impostazioni usa il sistema: il fuso orario (per esempio `Europe/Rome`) e la lingua. Il risultato dipende dal computer.
cerca: fuso orario utente timeZone resolvedOptions lingua locale rilevare sistema Europe/Rome browser
concetto: data.fuso-utente
livello: base
uscita: varia
vedi: js.data-fuso-orario, dom.lingua-browser

```js
const { timeZone, locale } = Intl.DateTimeFormat().resolvedOptions()
console.log(timeZone, locale)
```

## Scomporre una data formattata {#intl-parti-data}
sintassi: formato.formatToParts(data)
cosa: Come per i numeri, restituisce i pezzi della data con il loro tipo (`day`, `month`, `year`…). Con `Object.fromEntries` ottieni un oggetto comodo da leggere.
cerca: formatToParts data parti giorno mese anno DateTimeFormat scomporre campi oggetto
livello: avanzato
vedi: js.intl-parti-numero, js.data-parti

```js
const formato = new Intl.DateTimeFormat('it-IT', { dateStyle: 'medium', timeZone: 'UTC' })
const parti = formato.formatToParts(new Date('2027-06-10'))
const campi = Object.fromEntries(parti.map(({ type, value }) => [type, value]))
console.log(campi.day, campi.month, campi.year)
```

```uscita
10 giu 2027
```

## Scrivere un intervallo di date {#intl-range}
sintassi: formato.formatRange(inizio, fine)
cosa: `formatRange` scrive due date in modo compatto, senza ripetere mese e anno uguali: «10–14 giugno 2027».
cerca: formatRange intervallo date periodo dal al DateTimeFormat range vacanze evento compatto
livello: medio
vedi: js.data-intl

```js
const normale = (testo) => testo.replace(/\s/g, ' ')
const formato = new Intl.DateTimeFormat('it-IT', { dateStyle: 'long', timeZone: 'UTC' })
console.log(normale(formato.formatRange(new Date('2027-06-10'), new Date('2027-06-14'))))
console.log(normale(formato.formatRange(new Date('2027-06-10'), new Date('2027-06-10'))))
```

```uscita
10–14 giugno 2027
10 giugno 2027
```

## Dire «ieri» e «domani» con numeric auto {#intl-relativo-auto}
sintassi: new Intl.RelativeTimeFormat(lingua, { numeric: 'auto' })
cosa: Con `numeric: 'auto'` i valori vicini diventano parole («ieri», «oggi», «domani», «settimana scorsa»); gli altri restano numerici («tra 3 ore»).
cerca: RelativeTimeFormat numeric auto ieri domani oggi tempo relativo fa tra settimana scorsa
livello: base
vedi: js.tempo-relativo

```js
const formato = new Intl.RelativeTimeFormat('it-IT', { numeric: 'auto' })
console.log(formato.format(-1, 'day'), formato.format(0, 'day'), formato.format(1, 'day'))
console.log(formato.format(-2, 'day'), formato.format(3, 'hour'), formato.format(-1, 'week'))
```

```uscita
ieri oggi domani
l’altro ieri tra 3 ore settimana scorsa
```

## Scegliere il plurale giusto con PluralRules {#intl-plurali}
sintassi: new Intl.PluralRules(lingua).select(numero)
cosa: `select` restituisce la categoria del numero (`one`, `other`, e in altre lingue `few`, `many`…). Con una piccola tabella scegli la parola corretta in ogni lingua.
cerca: PluralRules plurale singolare select one other categoria lingua contatto contatti pluralizzare
concetto: testo.plurale
livello: base
vedi: js.plurale-testo, js.intl-ordinali

```js
const plurali = new Intl.PluralRules('it-IT')
const parole = { one: 'contatto', other: 'contatti' }
for (const n of [0, 1, 2]) {
  console.log(n, parole[plurali.select(n)])
}
```

```uscita
0 contatti
1 contatto
2 contatti
```

## Scrivere gli ordinali inglesi: 1st, 2nd, 3rd {#intl-ordinali}
sintassi: new Intl.PluralRules('en-US', { type: 'ordinal' })
cosa: Con `type: 'ordinal'` `select` restituisce la categoria del suffisso inglese (`one`, `two`, `few`, `other`): con una tabella scrivi 1st, 2nd, 3rd.
cerca: ordinali inglese 1st 2nd 3rd 4th suffisso PluralRules ordinal numero ordinale
livello: medio
vedi: js.intl-plurali

```js
const regole = new Intl.PluralRules('en-US', { type: 'ordinal' })
const suffissi = { one: 'st', two: 'nd', few: 'rd', other: 'th' }
const ordinale = (n) => n + suffissi[regole.select(n)]
console.log([1, 2, 3, 4, 11, 21, 22].map(ordinale).join(' '))
```

```uscita
1st 2nd 3rd 4th 11th 21st 22nd
```

## Ordinare un elenco secondo la lingua {#intl-collator-lingue}
sintassi: elenco.sort(new Intl.Collator(lingua).compare)
cosa: L’ordine alfabetico dipende dalla lingua: in tedesco `ä` sta con `a`, in svedese viene dopo la `z`. Il confronto di default dei testi non lo sa.
cerca: Collator lingua ordinamento alfabetico ä svedese tedesco sort locale accenti ordine
concetto: testo.ordina-lingua
livello: medio
vedi: js.intl-collator, js.locale-compare

```js
const lettere = ['z', 'ä', 'a']
console.log([...lettere].sort(new Intl.Collator('de').compare))
console.log([...lettere].sort(new Intl.Collator('sv').compare))
```

```uscita
[ 'a', 'ä', 'z' ]
[ 'a', 'z', 'ä' ]
```

## Ordinare e confrontare con sensitivity e caseFirst {#intl-collator-opzioni}
sintassi: new Intl.Collator(lingua, { sensitivity, caseFirst })
cosa: `sensitivity: 'base'` ignora accenti e maiuscole e restituisce `0` per testi «uguali». `caseFirst` decide se le maiuscole vengono prima o dopo le minuscole.
cerca: Collator sensitivity base accent caseFirst upper lower maiuscole minuscole ordinare ignorare accenti
livello: medio
vedi: js.confronta-base, js.intl-collator

```js
const parole = ['b', 'a', 'A', 'B']
console.log([...parole].sort(new Intl.Collator('it', { caseFirst: 'upper' }).compare))
console.log([...parole].sort(new Intl.Collator('it', { caseFirst: 'lower' }).compare))
const base = new Intl.Collator('it', { sensitivity: 'base' })
console.log(base.compare('perche', 'perché'), base.compare('a', 'A'))
```

```uscita
[ 'A', 'a', 'B', 'b' ]
[ 'a', 'A', 'b', 'B' ]
0 0
```

## Tradurre il nome di un paese, lingua o valuta {#intl-displaynames}
sintassi: new Intl.DisplayNames(lingua, { type }).of(codice)
cosa: Traduce i codici (`JP`, `en-US`, `USD`) nei nomi leggibili nella lingua scelta. `type` può essere `region`, `language`, `currency`, `script` o `calendar`.
cerca: DisplayNames nome paese lingua valuta codice ISO tradurre country language currency region
livello: medio
vedi: js.intl-locale

```js
const paesi = new Intl.DisplayNames('it-IT', { type: 'region' })
const lingue = new Intl.DisplayNames('it-IT', { type: 'language' })
const valute = new Intl.DisplayNames('it-IT', { type: 'currency' })
console.log(paesi.of('JP'), lingue.of('en-US'), valute.of('USD'))
```

```uscita
Giappone inglese americano dollaro statunitense
```

## Leggere le parti di una lingua con Intl.Locale {#intl-locale}
sintassi: new Intl.Locale('it-IT')
cosa: `Intl.Locale` scompone un tag di lingua in `language`, `region`, `script` e altro. `maximize()` aggiunge i valori più probabili.
cerca: Intl.Locale language region baseName maximize tag BCP47 lingua it-IT scomporre locale
livello: medio
vedi: js.intl-displaynames

```js
const lingua = new Intl.Locale('it-IT')
console.log(lingua.language, lingua.region, lingua.baseName)
console.log(new Intl.Locale('it').maximize().toString())
```

```uscita
it IT it-IT
it-Latn-IT
```

## Contare le parole con Segmenter {#intl-segmenter-parole}
sintassi: new Intl.Segmenter(lingua, { granularity: 'word' })
cosa: `split(' ')` sbaglia con punteggiatura e con lingue senza spazi. `Segmenter` divide secondo le regole della lingua; `isWordLike` esclude spazi e segni.
cerca: Segmenter word parole contare dividere testo isWordLike granularity punteggiatura lingua
livello: medio
vedi: js.intl-segmenter, js.split

```js
const parole = new Intl.Segmenter('it', { granularity: 'word' })
const testo = 'Ciao, come stai?'
console.log([...parole.segment(testo)].filter((s) => s.isWordLike).map((s) => s.segment))
```

```uscita
[ 'Ciao', 'come', 'stai' ]
```

## Dividere un testo in frasi {#intl-segmenter-frasi}
sintassi: new Intl.Segmenter(lingua, { granularity: 'sentence' })
cosa: Con `granularity: 'sentence'` il testo si divide in frasi riconoscendo punto, punto interrogativo ed esclamativo, anche con abbreviazioni.
cerca: Segmenter sentence frasi dividere testo periodi punto granularity sentence split frasi
livello: avanzato
vedi: js.intl-segmenter-parole

```js
const frasi = new Intl.Segmenter('it', { granularity: 'sentence' })
const elenco = [...frasi.segment('Ciao. Come stai? Bene!')]
console.log(elenco.map((frase) => frase.segment.trim()))
```

```uscita
[ 'Ciao.', 'Come stai?', 'Bene!' ]
```

## Convertire in maiuscolo secondo la lingua {#intl-maiuscole-lingua}
sintassi: testo.toLocaleUpperCase(lingua)
cosa: In turco `i` diventa `İ` (con il punto). `toLocaleUpperCase` rispetta la lingua; `toUpperCase` usa le regole generali, in cui per esempio `ß` diventa `SS`.
cerca: toLocaleUpperCase toLocaleLowerCase turco maiuscolo lingua i con punto ß SS locale
livello: medio
vedi: js.maiuscolo

```js
console.log('istanbul'.toLocaleUpperCase('tr-TR'))
console.log('istanbul'.toLocaleUpperCase('it-IT'))
console.log('straße'.toUpperCase())
```

```uscita
İSTANBUL
ISTANBUL
STRASSE
```
