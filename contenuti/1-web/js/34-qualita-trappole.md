---
argomento: qualita-trappole
titolo: Qualità del codice e trappole classiche
intro: JSDoc con @ts-check, ESLint e Prettier, e gli errori più comuni di JavaScript con la correzione accanto.
---

## Controllare i tipi in JavaScript con @ts-check {#qualita-ts-check}
sintassi: // @ts-check · /** @param {tipo} nome */
cosa: Un commento `// @ts-check` in cima al file fa controllare i tipi a TypeScript (in VS Code, o con `tsc --noEmit`), usando i tipi scritti nei commenti JSDoc. Il codice resta JavaScript puro.
cerca: ts-check JSDoc tipi controllo javascript senza typescript param VS Code checkJs
livello: base
vedi: js.jsdoc, js.qualita-typedef

```js
// @ts-check
/**
 * @param {number} prezzo
 * @param {number} [sconto] percentuale opzionale
 * @returns {number}
 */
function scontato(prezzo, sconto = 0) {
  return prezzo * (1 - sconto / 100)
}
console.log(scontato(200, 25))
```

```uscita
150
```

## Descrivere un tipo con @typedef {#qualita-typedef}
sintassi: /** @typedef {object} Nome @property {tipo} campo */
cosa: `@typedef` definisce un tipo riusabile nei commenti; `@type` lo applica a una variabile e le parentesi quadre `[campo]` indicano un campo opzionale.
cerca: JSDoc typedef property type tipo oggetto campo opzionale ts-check documentare struttura dati
livello: medio
vedi: js.qualita-ts-check, js.jsdoc

```js
/**
 * @typedef {object} Contatto
 * @property {string} nome
 * @property {string} [email]
 */
/** @type {Contatto[]} */
const contatti = [{ nome: 'Anna' }, { nome: 'Marco', email: 'marco@example.com' }]
/** @param {Contatto} contatto */
const descrivi = (contatto) => `${contatto.nome} <${contatto.email ?? 'nessuna email'}>`
console.log(contatti.map(descrivi))
```

```uscita
[ 'Anna <nessuna email>', 'Marco <marco@example.com>' ]
```

## Configurare ESLint con la config piatta {#qualita-eslint-config}
sintassi: eslint.config.js → export default [ js.configs.recommended, { rules } ]
cosa: ESLint 9 usa un file `eslint.config.js` che esporta un array di configurazioni. Si parte da `js.configs.recommended` e si aggiungono le regole. Si lancia con `npx eslint .`.
cerca: ESLint configurazione flat config eslint.config.js regole lint recommended eqeqeq prefer-const
concetto: build.lint
livello: medio
prova: sintassi
vedi: js.qualita-prettier, js.qualita-uguale-null

```js
import js from '@eslint/js'

export default [
  js.configs.recommended,
  {
    files: ['**/*.js'],
    rules: {
      'no-unused-vars': 'warn',
      eqeqeq: 'error',
      'prefer-const': 'error',
    },
  },
]
```

## Formattare il codice con Prettier {#qualita-prettier}
sintassi: .prettierrc · npx prettier --write .
cosa: Prettier riscrive il codice con uno stile unico. Le opzioni stanno in `.prettierrc`; qui senza punto e virgola, apici singoli e righe fino a 100 caratteri.
cerca: Prettier formattare codice .prettierrc semi singleQuote printWidth stile formatter write check
concetto: build.formatta
livello: base
prova: sintassi
vedi: js.qualita-eslint-config

```json
{
  "semi": false,
  "singleQuote": true,
  "tabWidth": 2,
  "printWidth": 100
}
```

## Convertire un array in numeri con map e parseInt {#trappola-parseint-map}
sintassi: elenco.map((testo) => parseInt(testo, 10)) · elenco.map(Number)
cosa: `map` passa anche l’indice, che `parseInt` prende come base: `'2'` letto in base 1 e `'3'` in base 2 danno `NaN`. Usa `Number` o una funzione che passa solo il testo.
cerca: map parseInt NaN base indice trappola classica callback argomenti convertire array numeri
livello: base
vedi: js.fn-callback-argomenti, js.parse-int

```js
console.log(['1', '2', '3'].map(parseInt))
console.log(['1', '2', '3'].map(Number))
console.log(['1', '2', '3'].map((testo) => parseInt(testo, 10)))
```

```uscita
[ 1, NaN, NaN ]
[ 1, 2, 3 ]
[ 1, 2, 3 ]
```

## Evitare le sorprese di parseInt {#trappola-parseint-base}
sintassi: parseInt(testo, 10) · Number(testo)
cosa: `parseInt` si ferma al primo carattere non valido e non segnala errori: `'12px'` dà 12. `Number` invece dà `NaN` su testi non interamente numerici. Indica sempre la base 10.
cerca: parseInt Number NaN base 10 testo numero conversione 12px 0x10 notazione esponenziale
livello: base
vedi: js.parse-int, js.testo-in-numero

```js
console.log(parseInt('12px'), Number('12px'))
console.log(parseInt('0x10'), parseInt('1e3'), Number('1e3'))
console.log(parseInt(0.0000005))
```

```uscita
12 NaN
16 1 1000
5
```

## Riconoscere null e array con typeof {#trappola-typeof-null}
sintassi: valore === null · Array.isArray(valore)
cosa: Per un errore storico `typeof null` è `'object'`, e anche gli array sono `'object'`. Controlla `null` con `=== null` e gli array con `Array.isArray`.
cerca: typeof null object array NaN number tipo controllo errore storico Array.isArray riconoscere
livello: base
vedi: js.typeof-tipo, js.meta-tipo-preciso

```js
console.log(typeof null, typeof [], typeof NaN)
console.log(typeof (() => 1), typeof undefined)
console.log(Array.isArray([]), null === null)
```

```uscita
object object number
function undefined
true true
```

## Indicare il mese giusto in una data {#trappola-mese-da-zero}
sintassi: new Date(anno, mese0, giorno)
cosa: Con il costruttore a numeri gennaio è `0` e dicembre `11`; i giorni invece partono da 1. Un giorno fuori misura passa al mese successivo: il 31 febbraio diventa il 3 marzo.
cerca: mese da zero getMonth new Date gennaio 0 dicembre 11 overflow
livello: base
vedi: js.data-crea, js.data-parti

```js
console.log(new Date(2027, 0, 1).getMonth(), new Date(2027, 11, 31).getMonth())
const strana = new Date(2027, 1, 31)
console.log(strana.getMonth(), strana.getDate())
```

```uscita
0 11
2 3
```

## Leggere una data scritta solo con il giorno {#trappola-data-solo-giorno}
sintassi: new Date('2027-06-10') · new Date('2027-06-10T00:00:00')
cosa: Un testo ISO con la sola data viene letto in UTC, uno con data e ora senza fuso nell’ora locale. Le due date coincidono solo nel fuso UTC: l’uscita varia con il computer.
cerca: Date parse ISO UTC locale fuso orario solo data differenza mezzanotte
livello: avanzato
uscita: varia
vedi: js.data-da-testo, js.data-fuso-orario

```js
const soloGiorno = new Date('2027-06-10')
const conOra = new Date('2027-06-10T00:00:00')
console.log(soloGiorno.toISOString())
console.log(conOra.toISOString())
```

## Calcolare importi di denaro in centesimi {#trappola-denaro-centesimi}
sintassi: Math.round(euro * 100) · centesimi / 100
cosa: I decimali binari non sono esatti: `1.1 * 3` non fa `3.3`. Per i soldi lavora con interi (centesimi) e dividi per 100 solo per mostrare il risultato.
cerca: denaro soldi centesimi decimali precisione virgola mobile prezzo calcolo intero
livello: base
vedi: js.precisione-decimali, js.importo-euro

```js
console.log(0.1 + 0.2, 1.1 * 3)
const centesimi = 110 * 3
console.log(centesimi, (centesimi / 100).toFixed(2))
```

```uscita
0.30000000000000004 3.3000000000000003
330 3.30
```

## Scorrere un array con for…of e non for…in {#trappola-for-in-array}
sintassi: for (const elemento of array)
cosa: `for…in` scorre le chiavi, in forma di testo, comprese le proprietà aggiunte all’array. Per gli elementi usa `for…of`.
cerca: for in array indici stringa proprietà extra for of differenza iterare chiavi
livello: base
vedi: js.for-of, js.for-in

```js
const colori = ['rosso', 'verde']
colori.extra = 'x'
for (const indice in colori) console.log(indice, typeof indice)
for (const colore of colori) console.log(colore)
```

```uscita
0 string
1 string
extra string
rosso
verde
```

## Controllare se un array è vuoto {#trappola-array-vuoto}
sintassi: elenco.length === 0
cosa: `[]` e `{}` sono sempre truthy, quindi `if (elenco)` non controlla se è vuoto. `[] == false` però è vero, per una conversione automatica: confronta sempre `length`.
cerca: array vuoto truthy falsy if lunghezza controllo vuoto length coercizione false
concetto: lista.vuota
livello: base
vedi: js.truthy-falsy, js.uguale-lasco

```js
console.log(Boolean([]), Boolean({}), [] == false)
const elenco = []
if (elenco) console.log('entra anche se è vuoto')
console.log(elenco.length === 0)
```

```uscita
true true true
entra anche se è vuoto
true
```

## Copiare un oggetto invece di assegnarlo {#trappola-alias-oggetto}
sintassi: const copia = { ...originale }
cosa: `const b = a` crea un secondo nome per lo stesso oggetto. Lo spread fa una copia superficiale: gli array e gli oggetti interni restano condivisi.
cerca: alias riferimento oggetto copia stesso oggetto modifica originale spread superficiale shallow
livello: base
vedi: js.oggetto-copia, js.copia-profonda

```js
const originale = { nome: 'Anna', tag: ['a'] }
const alias = originale
alias.nome = 'Marco'
const copia = { ...originale }
copia.tag.push('b')
console.log(originale.nome, originale.tag)
```

```uscita
Marco [ 'a', 'b' ]
```

## Sommare numeri letti come testo {#trappola-somma-testi}
sintassi: Number(testo) + Number(altro)
cosa: Il valore di un campo di un form o un campo letto da un file è un testo: `+` lo concatena. Gli altri operatori matematici lo convertono da soli, e questo nasconde il problema.
cerca: somma stringhe concatena input form numeri testo + Number conversione 1+2=12 coercizione
livello: base
vedi: js.coercizione, js.testo-in-numero

```js
const campi = ['10', '5']
console.log(campi[0] + campi[1], Number(campi[0]) + Number(campi[1]))
console.log('10' - '5', '10' * '5', '3' + 4, 3 + '4')
```

```uscita
105 15
5 50 34 34
```

## Ricordare await davanti a una funzione async {#trappola-await-dimenticato}
sintassi: const valore = await funzioneAsync()
cosa: Senza `await` una funzione `async` restituisce una Promise, che è sempre truthy e non è il risultato. Si nota perché i confronti falliscono e la console mostra `Promise`.
cerca: await dimenticato Promise pending oggetto Promise async risultato undefined trappola attendere
livello: base
vedi: js.async-await, js.await-sequenza

```js
async function leggiNome() {
  return 'Anna'
}
const sbagliato = leggiNome()
console.log(sbagliato)
console.log(sbagliato === 'Anna', (await leggiNome()) === 'Anna')
```

```uscita
Promise { 'Anna' }
false true
```

## Togliere un elemento senza lasciare buchi {#trappola-delete-array}
sintassi: elenco.splice(posizione, 1)
cosa: `delete elenco[1]` svuota la posizione ma l’array resta della stessa lunghezza, con un buco. Per togliere un elemento usa `splice` o `filter`.
cerca: delete array elemento buco empty item splice rimuovere elemento lunghezza invariata trappola
livello: base
vedi: js.array-rimuovi-posizione, js.coll-array-sparsi

```js
const numeri = [1, 2, 3]
delete numeri[1]
console.log(numeri, numeri.length)
const corretti = [1, 2, 3]
corretti.splice(1, 1)
console.log(corretti, corretti.length)
```

```uscita
[ 1, <1 empty item>, 3 ] 3
[ 1, 3 ] 2
```

## Arrotondare un numero senza sorprese {#trappola-round-tofixed}
sintassi: Math.round(numero) · numero.toFixed(decimali)
cosa: `Math.round` arrotonda la metà verso l’alto: `-2.5` diventa `-2`. `toFixed` lavora sul valore binario: `1.005` diventa `1.00`. Per i decimali a precisione esatta usa `Intl.NumberFormat` o gli interi.
cerca: Math.round toFixed arrotondamento negativi -2.5 1.005 sorprese decimali EPSILON metà
livello: medio
vedi: js.math-round, js.to-fixed, js.intl-arrotondamento

```js
console.log(Math.round(2.5), Math.round(-2.5), Math.round(-0.4))
console.log((1.005).toFixed(2), Math.round(1.005 * 100) / 100)
console.log(Math.round((1.005 + Number.EPSILON) * 100) / 100)
```

```uscita
3 -2 -0
1.00 1
1.01
```

## Usare il risultato dei metodi dei testi {#trappola-stringa-immutabile}
sintassi: testo = testo.toUpperCase()
cosa: Le stringhe sono immutabili: i loro metodi restituiscono un nuovo testo senza toccare quello di partenza. Se ignori il risultato non cambia nulla.
cerca: stringa immutabile toUpperCase trim replace risultato ignorato non modifica testo copia
livello: base
vedi: js.maiuscolo, js.replace-testo

```js
let testo = 'ciao'
testo.toUpperCase()
console.log(testo)
testo = testo.toUpperCase()
console.log(testo)
```

```uscita
ciao
CIAO
```

## Dare un valore predefinito anche con null {#trappola-default-null}
sintassi: (nome = 'ospite') · nome ?? 'ospite'
cosa: Un parametro predefinito si usa solo se l’argomento è `undefined`. Con `null` resta `null`: per coprire entrambi i casi usa `??` nel corpo.
cerca: parametro predefinito default null undefined nullish ?? valore di riserva argomento mancante
livello: base
vedi: js.parametri-predefiniti, js.valore-riserva

```js
const saluta = (nome = 'ospite') => `Ciao ${nome}`
console.log(saluta(undefined), saluta(null))
const salutaSempre = (nome) => `Ciao ${nome ?? 'ospite'}`
console.log(salutaSempre(null))
```

```uscita
Ciao ospite Ciao null
Ciao ospite
```

## Creare un array con un solo numero {#trappola-new-array}
sintassi: Array.of(3) · Array.from({ length: n })
cosa: Con un solo numero `new Array(n)` crea `n` posizioni vuote; con più argomenti o un testo crea l’elenco. `Array.of` crea sempre un elenco con i valori dati.
cerca: new Array Array.of un solo numero posizioni vuote costruttore lunghezza elementi
livello: base
vedi: js.array-crea, js.coll-array-sparsi

```js
console.log(new Array(3), new Array('3'), new Array(2, 3))
console.log(Array.of(3), Array.from({ length: 3 }))
```

```uscita
[ <3 empty items> ] [ '3' ] [ 2, 3 ]
[ 3 ] [ undefined, undefined, undefined ]
```

## Evitare il fall-through in uno switch {#trappola-switch-break}
sintassi: case valore: …; break
cosa: Senza `break` l’esecuzione prosegue nel caso successivo («fall-through»). A volte serve a raggruppare i casi, ma di solito è una svista.
cerca: switch break fall-through caso successivo dimenticato esegue anche il seguente trappola default
livello: base
vedi: js.switch-condizione, js.switch-casi-insieme

```js
function tipo(codice) {
  switch (codice) {
    case 1: console.log('uno')
    case 2: console.log('due'); break
    default: console.log('altro')
  }
}
tipo(1)
tipo(3)
```

```uscita
uno
due
altro
```

## Confrontare dentro un if con === e non = {#trappola-if-assegnazione}
sintassi: if (variabile === valore)
cosa: `if (stato = 'aperto')` assegna e poi controlla il valore assegnato, quasi sempre truthy: la condizione è sempre vera e la variabile cambia. ESLint lo segnala con `no-cond-assign`.
cerca: if assegnazione = invece di == condizione sempre vera confronto errore no-cond-assign
livello: base
vedi: js.uguale-stretto, js.qualita-eslint-config

```js
let stato = 'chiuso'
if (stato = 'aperto') console.log('entra sempre')
console.log(stato)
console.log(stato === 'chiuso')
```

```uscita
entra sempre
aperto
false
```

## Confrontare con null e undefined insieme {#qualita-uguale-null}
sintassi: valore == null
cosa: `valore == null` è vero solo per `null` e `undefined`, non per `0`, `''` o `false`. È l’unico uso di `==` considerato accettabile; ESLint lo permette con `eqeqeq: ['error', 'smart']`.
cerca: == null undefined eqeqeq smart controllo null o undefined confronto lasco nullish
livello: base
vedi: js.uguale-lasco, js.controlla-nullo

```js
const valori = [null, undefined, 0, '', false]
console.log(valori.map((valore) => valore == null))
console.log(valori.map((valore) => valore === null))
```

```uscita
[ true, true, false, false, false ]
[ true, false, false, false, false ]
```
