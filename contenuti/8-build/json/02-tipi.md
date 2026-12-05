---
argomento: tipi
titolo: Tipi che JSON non ha
intro: Date, undefined, NaN, BigInt, insiemi e binari: come si scrivono quando JSON non li conosce.
---

## Scrivere una data {#data-iso}
sintassi: "AAAA-MM-GGThh:mm:ssZ"
cosa: JSON non ha un tipo data: si scrive una stringa, di solito in formato ISO 8601. La `Z` finale indica l’ora UTC; senza orario puoi scrivere solo `AAAA-MM-GG`.
cerca: date data ora iso 8601 timestamp utc stringa datetime
livello: base
vedi: json.date-testo, js.json-parse

Chi legge deve convertire la stringa: nessun parser lo fa da solo.

```json
{
  "nome": "Anna",
  "iscritta_il": "2026-01-15T09:30:00Z",
  "nata_il": "1994-03-21"
}
```

## undefined e funzioni spariscono {#undefined}
sintassi: JSON.stringify({ campo: undefined })
cosa: JSON non ha `undefined`. `JSON.stringify` toglie i campi `undefined` e le funzioni di un oggetto, mentre dentro un array li trasforma in `null`.
cerca: undefined funzione omessa sparisce stringify campo mancante symbol
livello: base
prova: esegui
vedi: json.null-assente-vuoto, js.json-stringify

Per tenere il campo scrivi `null` in modo esplicito.

```js
const contatto = { nome: 'Anna', nota: undefined, telefono: null }
console.log(JSON.stringify(contatto))
console.log(JSON.stringify([undefined, () => 1]))
```

```uscita
{"nome":"Anna","telefono":null}
[null,null]
```

## NaN e Infinity {#nan-infinity}
sintassi: JSON.stringify({ a: NaN, b: Infinity })
cosa: JSON non può scrivere `NaN`, `Infinity` e `-Infinity`. `JSON.stringify` li sostituisce con `null`, e `JSON.parse` rifiuta il testo che li contiene.
cerca: nan infinity infinito not a number null stringify syntaxerror divisione zero
livello: avanzato
prova: esegui
vedi: json.numeri

Controlla i risultati dei calcoli con `Number.isFinite` prima di salvarli.

```js
console.log(JSON.stringify({ a: NaN, b: Infinity }))
try {
  JSON.parse('{"a": NaN}')
} catch (errore) {
  console.log(errore.name)
}
```

```uscita
{"a":null,"b":null}
SyntaxError
```

## BigInt non si serializza {#bigint}
sintassi: JSON.stringify(valore, (chiave, v) => typeof v === 'bigint' ? v.toString() : v)
cosa: `JSON.stringify` lancia `TypeError` davanti a un `BigInt`. Con un replacer lo scrivi come stringa e lo riconverti con `BigInt(testo)` quando rileggi.
cerca: bigint typeerror numero grande intero replacer stringify non serializzabile
livello: medio
prova: esegui
vedi: json.numeri-grandi, js.json-raw-json

```js
const grande = { id: 12345678901234567890n }
try {
  JSON.stringify(grande)
} catch (errore) {
  console.log(errore.name)
}
const sostituto = (chiave, valore) => typeof valore === 'bigint' ? valore.toString() : valore
console.log(JSON.stringify(grande, sostituto))
```

```uscita
TypeError
{"id":"12345678901234567890"}
```

## Valore vuoto: null, assente o stringa vuota {#null-assente-vuoto}
sintassi: "nota": null · "nota": "" · (campo omesso)
cosa: Un campo può avere un valore, essere una stringa vuota, valere `null` oppure mancare del tutto. Sono quattro situazioni diverse e il programma può trattarle in modo diverso.
cerca: null assente omesso vuoto optional campo mancante stringa vuota nullable
livello: base
ex: pl:formati/formati-json-sintassi#5
vedi: json.vero-falso-null, json.undefined

Metti d’accordo chi scrive e chi legge: «assente» e `null` significano spesso la stessa cosa, ma non sempre.

```json
[
  { "nome": "Anna", "nota": "da chiamare" },
  { "nome": "Marco", "nota": "" },
  { "nome": "Giulia", "nota": null },
  { "nome": "Luca" }
]
```

## Insiemi e Map come array {#set-array}
sintassi: JSON.stringify({ gruppi: [...insieme] })
cosa: `Set` e `Map` non hanno una forma JSON: `JSON.stringify` li scrive come `{}`. Convertili prima in array o in oggetto.
cerca: set map insieme mappa serializzare oggetto vuoto spread array.from
livello: medio
prova: esegui
vedi: js.map-in-json

```js
const gruppi = new Set(['Famiglia', 'Amici', 'Famiglia'])
console.log(JSON.stringify({ gruppi }))
console.log(JSON.stringify({ gruppi: [...gruppi] }))
```

```uscita
{"gruppi":{}}
{"gruppi":["Famiglia","Amici"]}
```

## Dati binari in Base64 {#binario-base64}
sintassi: Buffer.from(byte).toString('base64')
cosa: JSON non trasporta byte. Immagini e file si codificano in Base64, che li trasforma in una stringa, e si decodificano dall’altra parte. Il testo cresce di circa un terzo.
cerca: binario base64 byte buffer immagine allegato file codifica data uri
livello: medio
prova: esegui

Per file grandi conviene inviare il binario a parte, senza JSON.

```js
const testo = Buffer.from('Ciao').toString('base64')
console.log(JSON.stringify({ allegato: testo }))
console.log(Buffer.from(testo, 'base64').toString())
```

```uscita
{"allegato":"Q2lhbw=="}
Ciao
```

## Importi di denaro {#denaro}
sintassi: "prezzo_centesimi": 1999
cosa: Per i soldi evita i decimali: `0.1 + 0.2` non dà `0.3` nei numeri in virgola mobile. Scrivi un intero in centesimi, oppure una stringa decimale come `"19.99"`.
cerca: denaro soldi prezzo valuta centesimi decimale arrotondamento importo float
livello: medio
vedi: json.numeri-grandi

Scrivi sempre anche la valuta.

```json
{
  "descrizione": "Libro",
  "prezzo_centesimi": 1999,
  "valuta": "EUR"
}
```
