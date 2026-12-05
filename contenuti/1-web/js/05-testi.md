---
argomento: testi
titolo: Testi (stringhe)
intro: Creare, cercare, tagliare, confrontare e formattare i testi, anche con accenti e lingue diverse.
---

## Inserire valori in un testo {#template-literal}
sintassi: `testo ${espressione}`
cosa: Il testo tra apici inversi può contenere espressioni `${…}`, calcolate e inserite al loro posto.
cerca: template literal interpolazione backtick stringa variabili concatenare format
concetto: testo.interpola
livello: base
vedi: js.testo-multiriga, js.concatena
ex: rp:js/3#1

```js
const nome = 'Anna'
const eta = 34
console.log(`${nome} ha ${eta} anni, tra un anno ${eta + 1}`)
```

```uscita
Anna ha 34 anni, tra un anno 35
```

## Scrivere un testo su più righe {#testo-multiriga}
sintassi: `riga 1⏎riga 2`
cosa: Un testo tra apici inversi può andare a capo: gli a capo e gli spazi di rientro restano nel testo.
cerca: multilinea a capo righe backtick lettera blocco di testo
concetto: testo.multiriga
livello: base
vedi: js.template-literal

```js
const lettera = `Gentile Anna,
la aspettiamo domani.
  Cordiali saluti`
console.log(lettera)
```

```uscita
Gentile Anna,
la aspettiamo domani.
  Cordiali saluti
```

## Unire due testi {#concatena}
sintassi: a + b · a.concat(b) · [a, b].join(' ')
cosa: Il `+` unisce testi; un template literal è più leggibile quando i pezzi sono molti.
cerca: concatenare appendere unire stringhe più concat addizione
concetto: testo.concatena
livello: base
vedi: js.template-literal, js.join-testi

```js
const nome = 'Anna'
console.log('Ciao ' + nome + '!')
console.log('Ciao '.concat(nome, '!'))
console.log(`Ciao ${nome}!`)
```

```uscita
Ciao Anna!
Ciao Anna!
Ciao Anna!
```

## Contare i caratteri di un testo {#lunghezza-testo}
sintassi: testo.length
cosa: Restituisce il numero di unità UTF-16. Le emoji e molti simboli ne occupano due, quindi non coincide con i caratteri visibili.
cerca: lunghezza length quanti caratteri emoji unicode conta
concetto: testo.lunghezza
livello: base
vedi: js.intl-segmenter
ex: rp:js/3#2

`length` è una proprietà, non un metodo: non vuole le parentesi.

```js
console.log('ciao'.length, ''.length)
console.log('😀'.length, [...'😀'].length)
```

```uscita
4 0
2 1
```

## Convertire in maiuscolo {#maiuscolo}
sintassi: testo.toUpperCase()
cosa: Restituisce una copia tutta in maiuscolo. Il testo originale non cambia, perché i testi sono immutabili.
cerca: uppercase maiuscole lettere grandi caps convertire
concetto: testo.maiuscolo
livello: base
vedi: js.minuscolo
ex: rp:js/3#3

Per regole di una lingua precisa usa `toLocaleUpperCase('it')`.

```js
console.log('anna'.toUpperCase())
console.log('Straße'.toUpperCase())
```

```uscita
ANNA
STRASSE
```

## Convertire in minuscolo {#minuscolo}
sintassi: testo.toLowerCase()
cosa: Restituisce una copia tutta in minuscolo; utile per confrontare testi senza badare alle maiuscole.
cerca: lowercase minuscole lettere piccole convertire case insensitive
concetto: testo.minuscolo
livello: base
vedi: js.maiuscolo, js.confronta-base

```js
const scritto = 'ANNA Bianchi'
console.log(scritto.toLowerCase())
console.log(scritto.toLowerCase() === 'anna bianchi')
```

```uscita
anna bianchi
true
```

## Togliere gli spazi ai bordi {#trim}
sintassi: testo.trim() · trimStart() · trimEnd()
cosa: Elimina spazi, tabulazioni e a capo all’inizio e alla fine del testo, non quelli in mezzo.
cerca: spazi bianchi pulire rifilare whitespace strip trimStart trimEnd
concetto: testo.rimuovi-spazi
livello: base
ex: rp:js/3#4

```js
const scritto = '  anna@example.com  '
console.log(`[${scritto.trim()}]`)
console.log(`[${scritto.trimStart()}]`)
console.log(`[${scritto.trimEnd()}]`)
```

```uscita
[anna@example.com]
[anna@example.com  ]
[  anna@example.com]
```

## Verificare se un testo ne contiene un altro {#includes}
sintassi: testo.includes(cercato, daPosizione)
cosa: Restituisce `true` se il testo cercato compare almeno una volta. Distingue maiuscole e minuscole.
cerca: contiene contains trova cercare sottostringa presente indexOf
concetto: testo.contiene
livello: base
ex: rp:js/3#5

```js
const email = 'anna@example.com'
console.log(email.includes('@'), email.includes('Example'))
console.log(email.includes('a', 5))
```

```uscita
true false
true
```

## Verificare come inizia un testo {#starts-with}
sintassi: testo.startsWith(inizio, posizione)
cosa: Restituisce `true` se il testo comincia con quella sequenza. Il secondo argomento sposta il punto di partenza.
cerca: inizia prefisso starts with comincia protocollo
concetto: testo.inizia-con
livello: base
ex: rp:js/3#6

```js
const indirizzo = 'https://example.com'
console.log(indirizzo.startsWith('https'), indirizzo.startsWith('www'))
console.log(indirizzo.startsWith('example', 8))
```

```uscita
true false
true
```

## Verificare come finisce un testo {#ends-with}
sintassi: testo.endsWith(fine, lunghezza)
cosa: Restituisce `true` se il testo termina con quella sequenza: pratico per le estensioni dei file.
cerca: finisce suffisso estensione ends with termina
concetto: testo.finisce-con
livello: base

```js
const file = 'foto.png'
console.log(file.endsWith('.png'), file.endsWith('.jpg'))
console.log(file.endsWith('foto', 4))
```

```uscita
true false
true
```

## Trovare la posizione di un testo {#index-of}
sintassi: testo.indexOf(cercato, da) · testo.lastIndexOf(cercato)
cosa: Restituisce la posizione della prima (o dell’ultima) occorrenza, contando da 0, oppure `-1` se non c’è.
cerca: indice posizione cercare indexOf lastIndexOf trova offset
concetto: testo.posizione
livello: base
ex: rp:js/3#12

`-1` è vero in una condizione: scrivi `indexOf(…) !== -1`, o meglio usa `includes`.

```js
const frase = 'una nota, una nota'
console.log(frase.indexOf('nota'), frase.lastIndexOf('nota'))
console.log(frase.indexOf('mela'))
```

```uscita
4 14
-1
```

## Estrarre una parte di un testo {#slice-testo}
sintassi: testo.slice(inizio, fine)
cosa: Restituisce i caratteri da `inizio` fino a `fine` escluso. Con numeri negativi si conta dalla fine.
cerca: sottostringa substring ritagliare tagliare porzione estrarre substr
concetto: testo.sottostringa
livello: base
vedi: js.at-testo
ex: rp:js/3#7

```js
const parola = 'Programmazione'
console.log(parola.slice(0, 7), parola.slice(7))
console.log(parola.slice(-5), parola.slice(2, -3))
```

```uscita
Program mazione
zione ogrammazi
```

## Leggere un carattere per posizione {#at-testo}
sintassi: testo.at(posizione) · testo[posizione]
cosa: `at` accetta indici negativi: `at(-1)` è l’ultimo carattere. Fuori dai limiti restituisce `undefined`.
cerca: carattere lettera indice charAt ultimo carattere posizione
concetto: testo.carattere
livello: base
da: ES2022
ex: rp:js/3#13

`charAt` fuori dai limiti restituisce invece un testo vuoto.

```js
const parola = 'ciao'
console.log(parola.at(0), parola.at(-1), parola.at(10))
console.log(parola.charAt(10) === '')
```

```uscita
c o undefined
true
```

## Dividere un testo in parti {#split}
sintassi: testo.split(separatore, massimo)
cosa: Spezza il testo ad ogni separatore e restituisce un array. Con `''` ottieni i singoli caratteri.
cerca: dividere spezzare separare csv virgola parole tokenize array
concetto: testo.dividi
livello: base
vedi: js.join-testi
ex: rp:js/3#9

```js
console.log('rosso,verde,blu'.split(','))
console.log('a b  c'.split(' '), 'a-b-c'.split('-', 2))
console.log('ciao'.split(''))
```

```uscita
[ 'rosso', 'verde', 'blu' ]
[ 'a', 'b', '', 'c' ] [ 'a', 'b' ]
[ 'c', 'i', 'a', 'o' ]
```

## Dividere un testo in righe {#split-righe}
sintassi: testo.split(/\r?\n/)
cosa: Separa le righe sia con gli a capo di Windows (`\r\n`) sia con quelli di Linux e Mac (`\n`).
cerca: righe a capo newline linee file di testo crlf
concetto: testo.righe
livello: base

```js
const testo = 'uno\r\ndue\ntre'
console.log(testo.split(/\r?\n/))
```

```uscita
[ 'uno', 'due', 'tre' ]
```

## Unire gli elementi di un array in un testo {#join-testi}
sintassi: array.join(separatore)
cosa: Concatena gli elementi mettendo il separatore in mezzo. Senza argomento il separatore è la virgola.
cerca: unire array join separatore elenco virgola concatenare
concetto: testo.unisci-lista
livello: base
vedi: js.split
ex: rp:js/5#15

```js
const nomi = ['Anna', 'Marco', 'Giulia']
console.log(nomi.join(', '))
console.log(nomi.join(''))
console.log(nomi.join())
```

```uscita
Anna, Marco, Giulia
AnnaMarcoGiulia
Anna,Marco,Giulia
```

## Sostituire una parte di un testo {#replace-testo}
sintassi: testo.replace(cercato, sostituto)
cosa: Sostituisce la prima occorrenza. Con un’espressione regolare puoi usare `$1`, `$2` per i gruppi, o passare una funzione.
cerca: sostituire cambiare replace regex gruppi funzione prima occorrenza
concetto: testo.sostituisci
livello: base
vedi: js.replace-all

```js
console.log('a-b-c'.replace('-', '+'))
console.log('Anna Bianchi'.replace(/(\w+) (\w+)/, '$2 $1'))
console.log('prezzo 5'.replace(/\d+/, (n) => n * 2))
```

```uscita
a+b-c
Bianchi Anna
prezzo 10
```

## Sostituire tutte le occorrenze {#replace-all}
sintassi: testo.replaceAll(cercato, sostituto)
cosa: Sostituisce ogni occorrenza. Se passi un’espressione regolare deve avere il flag `g`.
cerca: sostituire tutto replaceAll globale ogni occorrenza rimuovere
concetto: testo.sostituisci
livello: base
da: ES2021
vedi: js.replace-testo
ex: rp:js/3#8

```js
console.log('a-b-c'.replaceAll('-', '+'))
console.log('Roma, Roma'.replaceAll(/roma/gi, 'Milano'))
```

```uscita
a+b+c
Milano, Milano
```

## Invertire un testo {#inverti-testo}
sintassi: [...testo].reverse().join('')
cosa: Spargi il testo in caratteri, inverti l’array e riuniscilo. JavaScript non ha un metodo `reverse` per i testi.
cerca: rovesciare reverse al contrario palindromo capovolgere
concetto: testo.inverti
livello: base

```js
const rovesciato = [...'ciao'].reverse().join('')
console.log(rovesciato)
```

```uscita
oaic
```

## Verificare se un testo è vuoto {#testo-vuoto}
sintassi: testo.length === 0 · testo.trim() === ''
cosa: Il primo controllo vale per il testo vuoto; il secondo anche per un testo di soli spazi.
cerca: vuoto stringa vuota spazi bianchi empty blank controllare
concetto: testo.vuoto
livello: base

```js
for (const t of ['', '   ', 'a']) {
  console.log(t.length === 0, t.trim() === '')
}
```

```uscita
true true
false true
false false
```

## Riempire un testo fino a una lunghezza {#pad-start}
sintassi: testo.padStart(lunghezza, riempimento) · testo.padEnd(…)
cosa: Aggiunge caratteri a sinistra o a destra finché il testo raggiunge la lunghezza: per gli zeri iniziali e le colonne allineate.
cerca: zeri iniziali padding riempire allineare ore minuti padEnd
concetto: testo.riempi
livello: base
ex: rp:js/3#10

```js
console.log('7'.padStart(3, '0'), 'Anna'.padEnd(8, '.') + '|')
console.log(String(5).padStart(2, '0') + ':' + String(9).padStart(2, '0'))
```

```uscita
007 Anna....|
05:09
```

## Ripetere un testo {#repeat-testo}
sintassi: testo.repeat(volte)
cosa: Restituisce il testo ripetuto il numero di volte indicato, comodo per righe di separazione o rientri.
cerca: ripetere moltiplicare linea separatore trattini repeat
livello: base
ex: rp:js/3#11

```js
console.log('ab'.repeat(3))
console.log('-'.repeat(12))
```

```uscita
ababab
------------
```

## Confrontare testi secondo la lingua {#locale-compare}
sintassi: a.localeCompare(b, 'it')
cosa: Restituisce un numero negativo, zero o positivo secondo l’ordine alfabetico della lingua. Usalo con `sort` al posto dell’ordine per codice dei caratteri.
cerca: ordinare alfabetico accenti localeCompare sort lingua confronto italiano
concetto: testo.ordina-lingua
livello: base
vedi: js.intl-collator, js.ordina-per-campo
ex: rp:js/3#14

```js
const nomi = ['Zoe', 'èlia', 'Anna', 'Elena']
console.log(nomi.toSorted())
console.log(nomi.toSorted((a, b) => a.localeCompare(b, 'it')))
```

```uscita
[ 'Anna', 'Elena', 'Zoe', 'èlia' ]
[ 'Anna', 'Elena', 'èlia', 'Zoe' ]
```

## Confrontare ignorando maiuscole e accenti {#confronta-base}
sintassi: a.localeCompare(b, 'it', { sensitivity: 'base' }) === 0
cosa: Con `sensitivity: 'base'` due testi sono uguali se differiscono solo per maiuscole o accenti.
cerca: case insensitive confronto senza maiuscole accenti uguali sensitivity
livello: medio
vedi: js.locale-compare

```js
const uguali = (a, b) => a.localeCompare(b, 'it', { sensitivity: 'base' }) === 0
console.log(uguali('Città', 'CITTA'), uguali('Anna', 'Anne'))
```

```uscita
true false
```

## Ordinare in modo naturale con Intl.Collator {#intl-collator}
sintassi: new Intl.Collator('it', { numeric: true }).compare
cosa: Crea una funzione di confronto riusabile. Con `numeric: true` i numeri nei testi si ordinano per valore: «foto2» viene prima di «foto10».
cerca: collator ordinamento naturale numeri nei testi sort file numerico
livello: medio
vedi: js.locale-compare, js.intl-collator-lingue, js.intl-collator-opzioni
ex: pl:javascript/js-ref-segnali-testo#4

```js
const ordine = new Intl.Collator('it', { numeric: true })
const file = ['foto10', 'foto2', 'foto1']
console.log(file.toSorted(ordine.compare))
```

```uscita
[ 'foto1', 'foto2', 'foto10' ]
```

## Togliere gli accenti da un testo {#normalizza-accenti}
sintassi: testo.normalize('NFD').replace(/\p{M}/gu, '')
cosa: `normalize('NFD')` separa le lettere dai loro accenti; poi l’espressione `\p{M}` elimina i segni combinanti.
cerca: accenti diacritici normalize NFD senza accenti ricerca unicode
concetto: testo.senza-accenti
livello: medio
vedi: js.cerca-senza-accenti
ex: pl:javascript/js-ref-segnali-testo#6

```js
const senzaAccenti = (t) => t.normalize('NFD').replace(/\p{M}/gu, '')
console.log(senzaAccenti('Perché è già così'))
```

```uscita
Perche e gia cosi
```

## Contare i caratteri come li vede una persona {#intl-segmenter}
sintassi: [...new Intl.Segmenter('it', { granularity: 'grapheme' }).segment(testo)]
cosa: Divide il testo in grafemi, cioè i caratteri percepiti. Una lettera con l’accento combinante ha `length` 2 ma è un solo grafema.
cerca: grafemi segmenter caratteri visibili emoji lunghezza vera unicode
livello: avanzato
da: ES2022
vedi: js.lunghezza-testo, js.intl-segmenter-parole
ex: pl:javascript/js-ref-segnali-testo#5

```js
const parola = 'e\u0301'
const segmenti = [...new Intl.Segmenter('it', { granularity: 'grapheme' }).segment(parola)]
console.log(parola.length, segmenti.length)
```

```uscita
2 1
```

## Scrivere un testo dentro un indirizzo web {#encode-uri-component}
sintassi: encodeURIComponent(testo) · decodeURIComponent(testo)
cosa: Converte spazi, accenti e simboli speciali nella forma ammessa negli indirizzi (`%20`, `%26`…). Va applicato ai singoli valori, non all’indirizzo intero.
cerca: url encode percent encoding query string parametri indirizzo escape
livello: base
vedi: js.testo-in-byte
ex: rp:js/3#15

```js
const ricerca = 'caffè & latte'
console.log(`https://example.com/cerca?q=${encodeURIComponent(ricerca)}`)
console.log(decodeURIComponent('caff%C3%A8'))
```

```uscita
https://example.com/cerca?q=caff%C3%A8%20%26%20latte
caffè
```

## Convertire un testo in byte {#testo-in-byte}
sintassi: new TextEncoder().encode(testo) · new TextDecoder().decode(byte)
cosa: Trasforma un testo nei byte UTF-8 e viceversa. Le lettere accentate occupano due byte, il simbolo dell’euro tre.
cerca: utf-8 byte codifica Uint8Array encode decode buffer
concetto: testo.codifica
livello: medio
vedi: node.text-encoder

```js
const byte = new TextEncoder().encode('è€')
console.log(byte)
console.log(new TextDecoder().decode(byte))
```

```uscita
Uint8Array(5) [ 195, 168, 226, 130, 172 ]
è€
```

## Scrivere un testo senza interpretare le barre {#string-raw}
sintassi: String.raw`testo`
cosa: Con `String.raw` le sequenze come `\n` e `\U` restano scritte così: comodo per percorsi di Windows e per le espressioni regolari.
cerca: raw barra rovesciata backslash percorso windows non interpretare tagged template
livello: avanzato

```js
const percorso = String.raw`C:\Users\anna\nuovo`
console.log(percorso)
```

```uscita
C:\Users\anna\nuovo
```

## Scrivere a capo, tabulazioni e apici in un testo {#escape-testo}
sintassi: \n · \t · \' · \" · \\ · \u00e8
cosa: La barra rovesciata permette di scrivere a capo, tabulazione, apici, la barra stessa e qualunque carattere con il suo codice Unicode.
cerca: escape sequenze a capo tabulazione apice backslash unicode caratteri speciali
livello: base
ex: pl:javascript/js-cap2-variabili-tipi#5

```js
console.log('riga1\nriga2')
console.log('disse "ciao" e l\'apostrofo', 'barra \\', '\u00e8')
console.log('a\tb'.length)
```

```uscita
riga1
riga2
disse "ciao" e l'apostrofo barra \ è
3
```

## Contare quante volte compare un testo {#conta-sottostringhe}
sintassi: testo.split(cercato).length - 1
cosa: Dividendo il testo per la parola cercata ottieni un elemento in più del numero di occorrenze.
cerca: occorrenze contare quante volte frequenza parola ripetizioni matchAll
concetto: testo.conta-occorrenze
livello: medio

Con le espressioni regolari `[...testo.matchAll(/nota/g)].length` fa lo stesso e gestisce anche i casi complessi.

```js
const frase = 'una nota, una nota, una mela'
console.log(frase.split('una').length - 1)
console.log([...frase.matchAll(/nota/g)].length)
```

```uscita
3
2
```

## Scorrere i caratteri di un testo {#testo-in-caratteri}
sintassi: [...testo] · Array.from(testo) · for (const c of testo)
cosa: Un testo è iterabile: lo spread e `for…of` lo scorrono per caratteri Unicode interi, senza spezzare le emoji.
cerca: caratteri iterare lettere spread array di caratteri scorrere
livello: base
vedi: js.inverti-testo

```js
console.log([...'ciao'], Array.from('ciao').length)
for (const lettera of 'su') console.log(lettera)
```

```uscita
[ 'c', 'i', 'a', 'o' ] 4
s
u
```

## Scrivere un elenco in lettere {#intl-list-format}
sintassi: new Intl.ListFormat('it', { type: 'conjunction' }).format(elenco)
cosa: Unisce gli elementi con la virgola e la congiunzione giusta per la lingua: «Anna, Marco e Giulia».
cerca: elenco virgole e congiunzione lista leggibile Intl ListFormat disgiunzione
livello: medio

```js
const con = new Intl.ListFormat('it', { type: 'conjunction' })
console.log(con.format(['Anna', 'Marco', 'Giulia']))
const oppure = new Intl.ListFormat('it', { type: 'disjunction' })
console.log(oppure.format(['rosso', 'verde']))
```

```uscita
Anna, Marco e Giulia
rosso o verde
```

## Trattare i valori di un template con una funzione {#testo-template-tag}
sintassi: funzioneTag`testo ${valore} testo`
cosa: Una funzione scritta davanti a un template riceve le parti fisse e i valori separati: può trattare ogni valore, per esempio per proteggerlo prima di inserirlo nell’HTML.
cerca: tagged template tag funzione template literal html escape sicuro interpolazione
livello: avanzato
vedi: js.template-literal, js.string-raw

```js
const escape = (testo) => String(testo).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
function html(parti, ...valori) {
  return parti.reduce((risultato, parte, i) => risultato + escape(valori[i - 1]) + parte)
}
const nome = '<b>Anna</b>'
console.log(html`<p>${nome}</p>`)
```

```uscita
<p>&#60;b&#62;Anna&#60;/b&#62;</p>
```

## Sostituire con una funzione {#testo-replace-funzione}
sintassi: testo.replaceAll(/regex/g, (corrispondenza, gruppo1, …) => nuovo)
cosa: Se il secondo argomento è una funzione, viene chiamata per ogni corrispondenza con il testo trovato e i gruppi, e restituisce la sostituzione. Con `replaceAll` la regex deve avere il flag `g`.
cerca: replace replaceAll funzione callback regex sostituzione calcolata gruppi corrispondenza dinamica
concetto: testo.sostituisci-funzione
livello: medio
vedi: js.replace-all, js.replace-testo

```js
const testo = 'prezzo: 10 euro, sconto: 3 euro'
console.log(testo.replaceAll(/\d+/g, (numero) => Number(numero) * 2))
console.log(testo.replace(/(\w+): (\d+)/g, (tutto, chiave, valore) => `${chiave.toUpperCase()}=${valore}`))
```

```uscita
prezzo: 20 euro, sconto: 6 euro
PREZZO=10 euro, SCONTO=3 euro
```

## Normalizzare un testo prima di confrontarlo {#testo-normalize-forme}
sintassi: testo.normalize('NFC') · testo.normalize('NFD')
cosa: Una lettera accentata può essere un solo carattere (NFC) o una lettera più un accento combinato (NFD). Sembrano uguali ma `===` le distingue: normalizza prima di confrontare o cercare.
cerca: normalize NFC NFD Unicode accenti uguaglianza confronto testo composto scomposto lunghezza
concetto: testo.normalizza-unicode
livello: avanzato
vedi: js.normalizza-accenti, js.locale-compare

```js
const composto = String.fromCharCode(233)
const scomposto = String.fromCharCode(101, 769)
console.log(composto === scomposto, composto.length, scomposto.length)
console.log(composto === scomposto.normalize('NFC'))
console.log(composto.normalize('NFD').length)
```

```uscita
false 1 2
true
2
```

## Leggere i punti di codice Unicode e le emoji {#testo-code-point}
sintassi: testo.codePointAt(0) · String.fromCodePoint(codice)
cosa: Le emoji stanno fuori dal piano base e occupano due unità UTF-16: `length` conta 2, `charCodeAt` restituisce metà del carattere. `codePointAt` e lo spread lavorano sul carattere intero.
cerca: codePointAt fromCodePoint emoji Unicode surrogate pair charCodeAt lunghezza punto di codice
concetto: testo.punti-codice
livello: avanzato
vedi: js.testo-in-caratteri, js.intl-segmenter

```js
const emoji = String.fromCodePoint(0x1f600)
console.log(emoji.length, [...emoji].length, emoji.codePointAt(0))
console.log(emoji.charCodeAt(0), emoji.charCodeAt(1))
console.log('A'.codePointAt(0), String.fromCodePoint(65, 66))
```

```uscita
2 1 128512
55357 56832
65 AB
```

## Mettere la maiuscola a ogni parola {#testo-titolo-parole}
sintassi: testo.replace(/\b\p{L}/gu, (lettera) => lettera.toUpperCase())
cosa: La regex con la proprietà Unicode `\p{L}` trova la prima lettera di ogni parola, anche accentata. Prima porta tutto in minuscolo per sistemare le maiuscole intermedie.
cerca: maiuscola ogni parola title case capitalizzare nomi cognomi replace regex Unicode iniziali
concetto: testo.maiuscola-parole
livello: medio
vedi: js.iniziale-maiuscola, js.testo-replace-funzione

```js
const iniziali = (testo) => testo.toLowerCase().replace(/\b\p{L}/gu, (lettera) => lettera.toUpperCase())
console.log(iniziali('anna MARIA bianchi'))
console.log(iniziali("l'aquila"))
```

```uscita
Anna Maria Bianchi
L'Aquila
```

## Dividere un testo con un limite o una regex {#testo-split-limite}
sintassi: testo.split(separatore, massimo) · testo.split(/(separatore)/)
cosa: Il secondo argomento limita il numero di pezzi. Con una regex si divide su un modello; le parentesi catturano anche i separatori e li lasciano nel risultato.
cerca: split limite regex separatore catturare gruppo dividere testo massimo pezzi stringa vuota
livello: medio
vedi: js.split, js.split-righe

```js
const riga = 'Anna,Marco,Giulia,Luca'
console.log(riga.split(',', 2))
console.log('a1b22c'.split(/\d+/))
console.log('a1b22c'.split(/(\d+)/))
console.log('ciao'.split(''), ''.split(','))
```

```uscita
[ 'Anna', 'Marco' ]
[ 'a', 'b', 'c' ]
[ 'a', '1', 'b', '22', 'c' ]
[ 'c', 'i', 'a', 'o' ] [ '' ]
```

## Convertire tra camelCase, snake_case e kebab-case {#testo-case-conversione}
sintassi: testo.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase()
cosa: Non esiste un metodo già pronto: con `replace` e una regex si passa da `nomeUtente` a `nome_utente` o `nome-utente`, e si torna indietro. Serve per chiavi di API, colonne di database e nomi di file.
cerca: camelCase snake_case kebab-case convertire nomi maiuscole trattini underscore stile naming
concetto: testo.cambia-caso
livello: medio
vedi: js.testo-titolo-parole, js.testo-in-slug, js.testo-replace-funzione

`inCamel` porta tutto in minuscolo prima di maiuscolizzare: una sigla come `ID` diventa `Id`.

```js
const inCamel = (testo) => testo.toLowerCase().replace(/[-_ ]+(.)/g, (_, lettera) => lettera.toUpperCase())
const inSnake = (testo) => testo.replace(/([a-z0-9])([A-Z])/g, '$1_$2').replace(/[-\s]+/g, '_').toLowerCase()
const inKebab = (testo) => inSnake(testo).replaceAll('_', '-')
console.log(inCamel('nome_completo_utente'), inCamel('data-di-nascita'))
console.log(inSnake('nomeCompletoUtente'), inKebab('dataDiNascita'))
```

```uscita
nomeCompletoUtente dataDiNascita
nome_completo_utente data-di-nascita
```
