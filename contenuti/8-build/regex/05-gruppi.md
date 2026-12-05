---
argomento: gruppi
titolo: Gruppi e riferimenti
intro: Parentesi per catturare, raggruppare, dare nomi e riusare quello che hai trovato.
---

## Catturare una parte con le parentesi {#cattura}
sintassi: (modello)
cosa: Le parentesi tonde raggruppano e catturano il testo trovato: nel risultato di `exec` il gruppo 1 è all’indice 1, il gruppo 2 all’indice 2.
cerca: capture group parentesi tonde numerati estrarre parti sottostringa indice
livello: base
vedi: regex.nominato, regex.non-cattura

L’indice 0 contiene sempre l’intera corrispondenza; i gruppi si contano da sinistra guardando la parentesi di apertura.

```js
const m = /(\d{2})\/(\d{2})\/(\d{4})/.exec('Oggi è 05/12/2026')

console.log(m[0])
console.log(m[1], m[2], m[3])
```

```uscita
05/12/2026
05 12 2026
```

## Raggruppare senza catturare {#non-cattura}
sintassi: (?:modello)
cosa: `(?:…)` raggruppa, per esempio per applicare un quantificatore o un’alternativa, senza creare un gruppo numerato.
cerca: non capturing gruppo non catturante raggruppare senza numerare alternativa ripetere
livello: medio
vedi: regex.cattura, regex.alternativa-gruppo

Usalo quando le parentesi servono solo alla struttura: i numeri dei gruppi che ti interessano restano più semplici.

```js
const testo = 'ababab abab'

console.log(testo.match(/(?:ab)+/g))
console.log(/(?:Dott|Dr)\. (\w+)/.exec('Dott. Rossi')[1])
```

```uscita
[ 'ababab', 'abab' ]
Rossi
```

## Dare un nome ai gruppi {#nominato}
sintassi: (?<nome>modello)  match.groups.nome
cosa: `(?<nome>…)` cattura e dà un nome: il risultato lo espone in `groups`, comodo con la destrutturazione.
cerca: named group gruppo nominato groups destrutturazione leggibile estrarre campi
concetto: regex.gruppi
livello: base
vedi: regex.sostituzione-nome, regex.riferimento-nome

In Python si scrive `(?P<nome>…)`; in C# e Java `(?<nome>…)` come in JavaScript.

```js
const riga = 'Anna Bianchi <anna@example.com>'
const modello = /(?<nome>\w+) (?<cognome>\w+) <(?<email>[^>]+)>/
const { nome, cognome, email } = modello.exec(riga).groups

console.log(nome, cognome, email)
```

```uscita
Anna Bianchi anna@example.com
```

## Posizione dei gruppi con il flag d {#indici-d}
sintassi: /(?<nome>…)/d  match.indices
cosa: Il flag `d` aggiunge a ogni risultato `indices`: per ogni gruppo l’indice di inizio e di fine nel testo.
cerca: indices posizione inizio fine gruppo offset has indices evidenziare
livello: avanzato
da: ES2022
vedi: regex.nominato, js.regexp-indici

```js
const m = /(?<anno>\d{4})/d.exec('anno 2027')

console.log(m.indices[0])
console.log(m.indices.groups.anno)
```

```uscita
[ 5, 9 ]
[ 5, 9 ]
```

## Ripetere un gruppo con \1 {#riferimento-numero}
sintassi: (modello)\1
cosa: `\1` richiede lo stesso testo catturato dal gruppo 1: serve a trovare ripetizioni, come una parola scritta due volte.
cerca: backreference riferimento indietro ripetizione parole doppie duplicate stesso testo
livello: medio
vedi: regex.riferimento-nome

Go (RE2) e Rust non supportano i riferimenti all’indietro: lì serve codice che confronti i due testi.

```js
const testo = 'il il gatto mangia mangia'

console.log(testo.match(/\b(\w+) \1\b/g))
```

```uscita
[ 'il il', 'mangia mangia' ]
```

## Ripetere un gruppo nominato con \k {#riferimento-nome}
sintassi: (?<nome>modello)\k<nome>
cosa: `\k<nome>` ripete il testo di un gruppo nominato: utile per trovare una citazione chiusa dallo stesso segno con cui è aperta.
cerca: backreference nominato k virgolette apertura chiusura stesso carattere
livello: medio
vedi: regex.nominato, regex.riferimento-numero

In Python il riferimento a un gruppo nominato si scrive `(?P=nome)`.

```js
const testo = `dice "ciao" e 'addio' ma non "errore'`

console.log(testo.match(/(?<apice>["']).*?\k<apice>/g))
```

```uscita
[ '"ciao"', "'addio'" ]
```

## Richiamare i gruppi nella sostituzione con $1 {#sostituzione-numero}
sintassi: testo.replace(/(a)(b)/, '$2$1')
cosa: Nella stringa di sostituzione `$1`, `$2`… inseriscono il testo dei gruppi: puoi riordinare o riformattare quello che hai trovato.
cerca: replace sostituzione riordinare dollaro gruppo scambiare formattare telefono
concetto: regex.sostituisci
livello: base
vedi: regex.sostituzione-nome, regex.camel-snake

In Python si scrive `\1`, in PowerShell e C# `$1` come in JavaScript.

```js
console.log('Bianchi, Anna'.replace(/(\w+), (\w+)/, '$2 $1'))
console.log('333 000 0101'.replace(/(\d{3}) (\d{3}) (\d{4})/, '$1-$2-$3'))
```

```uscita
Anna Bianchi
333-000-0101
```

## Richiamare i gruppi per nome nella sostituzione {#sostituzione-nome}
sintassi: testo.replace(/(?<a>…)/, '$<a>')
cosa: Con i gruppi nominati la sostituzione usa `$<nome>`: il risultato si legge meglio di una fila di `$1 $2 $3`.
cerca: replace gruppo nominato dollaro nome sostituzione leggibile riordinare
livello: medio
vedi: regex.data-nominati, regex.nominato

```js
const riga = 'Conti Marco'

console.log(riga.replace(/(?<cognome>\w+) (?<nome>\w+)/, '$<nome> $<cognome>'))
```

```uscita
Marco Conti
```

## Simboli speciali nella sostituzione {#sostituzione-speciali}
sintassi: $&  $$
cosa: Nella sostituzione `$&` inserisce l’intera corrispondenza e `$$` un dollaro letterale; senza `$$` il simbolo `$` seguito da una cifra è un gruppo.
cerca: dollaro ampersand corrispondenza intera prezzo euro escape sostituzione
livello: medio

```js
console.log('ciao'.replace(/i/, '[$&]'))
console.log('prezzo 5'.replace(/\d+/, '$$$&,00'))
```

```uscita
c[i]ao
prezzo $5,00
```

## Gruppo che non ha partecipato {#gruppo-assente}
sintassi: match[n] === undefined
cosa: Un gruppo dentro un ramo non scelto o facoltativo vale `undefined`, non una stringa vuota: controllalo prima di usarlo.
cerca: undefined gruppo opzionale non partecipa vuoto null facoltativo errore
livello: medio

Nella sostituzione, invece, un gruppo assente diventa una stringa vuota.

```js
const m = /(a)|(b)/.exec('b')

console.log(m.slice(1))
console.log('x'.replace(/(a)?x/, '[$1]'))
```

```uscita
[ undefined, 'b' ]
[]
```

## Stesso nome in più alternative {#nome-duplicato}
sintassi: (?<n>…)|(?<n>…)
cosa: Un gruppo nominato può ripetersi con lo stesso nome in rami diversi di un’alternativa: `groups.n` prende quello che ha partecipato.
cerca: duplicate named groups nome ripetuto alternativa formati data due formati
livello: avanzato
da: ES2025
vedi: regex.nominato, js.regexp-gruppi-duplicati

Prima di ES2025 il nome doppio dava errore di sintassi.

```js
const data = /(?<anno>\d{4})-\d{2}|\d{2}\/(?<anno>\d{4})/

console.log(data.exec('2027-05').groups.anno)
console.log(data.exec('05/2027').groups.anno)
```

```uscita
2027
2027
```
