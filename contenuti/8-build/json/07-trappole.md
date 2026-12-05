---
argomento: trappole
titolo: Trappole di JSON
intro: Numeri grandi, date, ordine delle chiavi, codifica, sicurezza e dati ambigui.
---

## Numeri oltre 2^53 {#numeri-grandi}
sintassi: Number.MAX_SAFE_INTEGER = 9007199254740991
cosa: JavaScript legge ogni numero JSON come `double`: gli interi oltre 2^53 − 1 perdono cifre senza avvisare. Gli identificatori lunghi vanno scritti come stringhe.
cerca: numero grande intero precisione double max_safe_integer id arrotondamento 2^53 snowflake
livello: medio
prova: esegui
ex: pl:formati/formati-json-sintassi#6
vedi: json.reviver-source, json.bigint, js.json-raw-json

Il limite è del lettore, non del formato: Python e Java leggono interi di qualsiasi dimensione.

```js
const dati = JSON.parse('{"id": 9007199254740993, "idTesto": "9007199254740993"}')
console.log(dati.id)
console.log(dati.idTesto)
console.log(Number.MAX_SAFE_INTEGER)
```

```uscita
9007199254740992
9007199254740993
9007199254740991
```

## Le date tornano come testo {#date-testo}
sintassi: new Date(dati.quando)
cosa: `JSON.stringify` scrive una `Date` come stringa ISO 8601, ma `JSON.parse` non la riconverte: ottieni una stringa. Ricostruisci la data da solo o con un riattivatore.
cerca: date stringa iso parse stringify round trip tornano testo riattivatore fuso
livello: base
prova: esegui
vedi: json.data-iso, js.json-parse

Scrivi sempre le date con il fuso, di solito `Z` (UTC), per non avere sorprese fra computer diversi.

```js
const testo = JSON.stringify({ quando: new Date(Date.UTC(2026, 0, 15, 9, 30)) })
const dati = JSON.parse(testo)
console.log(testo)
console.log(typeof dati.quando, new Date(dati.quando).getUTCHours())
```

```uscita
{"quando":"2026-01-15T09:30:00.000Z"}
string 9
```

## L’ordine delle chiavi non è garantito {#ordine-chiavi}
sintassi: Object.keys(JSON.parse(testo))
cosa: Per lo standard un oggetto JSON non ha ordine. JavaScript però mette prima le chiavi che sembrano numeri interi, in ordine crescente, poi le altre nell’ordine di scrittura.
cerca: ordine chiavi order key sort numeriche intere object keys sequenza non garantito
livello: medio
prova: esegui
vedi: json.chiavi-ordinate

Se l’ordine conta, usa un array.

```js
const dati = JSON.parse('{"b": 1, "10": "x", "a": 2, "2": "y"}')
console.log(Object.keys(dati))
console.log(JSON.stringify(dati))
```

```uscita
[ '2', '10', 'b', 'a' ]
{"2":"y","10":"x","b":1,"a":2}
```

## Scrivere le chiavi in ordine alfabetico {#chiavi-ordinate}
sintassi: JSON.stringify(valore, sostitutoCheOrdina)
cosa: Per ottenere sempre lo stesso testo, utile con Git, hash e test, un sostituto riscrive ogni oggetto con le chiavi ordinate. Gli array restano come sono.
cerca: chiavi ordinate sort alfabetico canonico stabile deterministico diff hash stringify replacer
livello: avanzato
prova: esegui
vedi: json.ordine-chiavi, json.replacer-funzione

Le chiavi simili a numeri interi restano comunque davanti.

```js
const ordina = (chiave, valore) =>
  valore && typeof valore === 'object' && !Array.isArray(valore)
    ? Object.fromEntries(Object.entries(valore).sort(([a], [b]) => a.localeCompare(b)))
    : valore
console.log(JSON.stringify({ b: 1, a: { d: 4, c: 3 } }, ordina))
```

```uscita
{"a":{"c":3,"d":4},"b":1}
```

## UTF-8 e BOM {#bom-utf8}
sintassi: testo.charCodeAt(0) === 0xFEFF ? testo.slice(1) : testo
cosa: Lo standard vuole JSON in UTF-8 e senza BOM. Alcuni editor di Windows aggiungono il carattere `U+FEFF` in testa al file e `JSON.parse` lo rifiuta. Toglilo prima di leggere.
cerca: bom utf-8 utf8 byte order mark feff windows notepad encoding syntaxerror file
livello: avanzato
prova: esegui

In Python apri il file con `encoding='utf-8-sig'`, che scarta il BOM.

```js
const conBom = String.fromCharCode(0xFEFF) + '{"nome": "Anna"}'
try {
  JSON.parse(conBom)
} catch (errore) {
  console.log(errore.name)
}
const senzaBom = conBom.charCodeAt(0) === 0xFEFF ? conBom.slice(1) : conBom
console.log(JSON.parse(senzaBom).nome)
```

```uscita
SyntaxError
Anna
```

## Mai eval per leggere JSON {#eval-pericoloso}
sintassi: JSON.parse(testo) invece di eval(testo)
cosa: `eval` esegue qualunque codice JavaScript contenuto nel testo. `JSON.parse` accetta solo dati e rifiuta tutto il resto: usa sempre lui, anche per testi che credi tuoi.
cerca: eval sicurezza injection codice arbitrario new function xss parse dati non fidati
livello: base
prova: esegui

Gli esempi con `eval` che trovi in vecchi tutorial sono pericolosi: l’input di un utente può contenere codice.

```js
const testo = '{"nome": process.exit(1)}'
try {
  JSON.parse(testo)
} catch (errore) {
  console.log('rifiutato:', errore.name)
}
```

```uscita
rifiutato: SyntaxError
```

## Chiavi duplicate {#chiavi-duplicate}
sintassi: {"porta": 80, "porta": 8080}
cosa: La RFC sconsiglia le chiavi ripetute e non dice che cosa fare. JavaScript tiene l’ultimo valore, ma altri lettori tengono il primo o danno errore: non ripetere mai una chiave.
cerca: chiavi duplicate ripetute doppie ultimo valore sovrascrive unicità ambiguo configurazione
livello: medio
prova: esegui
ex: pl:formati/formati-config-portabilita#1

I duplicati sono spesso un errore di copia e incolla in un file di configurazione.

```js
const dati = JSON.parse('{"porta": 80, "porta": 8080}')
console.log(dati.porta, Object.keys(dati).length)
```

```uscita
8080 1
```

## JSON dentro una stringa JSON {#json-in-json}
sintassi: JSON.parse(JSON.parse(testo).campo)
cosa: Alcune API mettono un JSON dentro una stringa: le virgolette interne hanno la barra rovesciata. Dopo il primo `parse` quel campo è ancora testo e serve un secondo `parse`.
cerca: json annidato stringa doppio parse escape virgolette backslash campo testo double encoded
livello: avanzato
prova: esegui

Il doppio livello nasce quando qualcuno chiama `JSON.stringify` su un valore già serializzato.

```js
const risposta = JSON.parse('{"id": 1, "dati": "{\\"nome\\":\\"Anna\\"}"}')
console.log(typeof risposta.dati)
console.log(JSON.parse(risposta.dati).nome)
```

```uscita
string
Anna
```

## La chiave __proto__ {#chiave-proto}
sintassi: Object.assign({}, JSON.parse(testo))
cosa: `JSON.parse` crea `__proto__` come campo normale, innocuo. Ma copiare l’oggetto con `Object.assign` o con una funzione di fusione può cambiare il prototipo e inventare campi.
cerca: proto prototype pollution sicurezza assign merge input utente attacco admin
livello: avanzato
prova: esegui
vedi: json.eval-pericoloso

Con dati non fidati copia solo i campi che ti aspetti, oppure usa `Object.create(null)` come destinazione.

```js
const ricevuto = JSON.parse('{"nome": "Anna", "__proto__": {"admin": true}}')
console.log(ricevuto.admin, Object.hasOwn(ricevuto, '__proto__'))
const unito = Object.assign({}, ricevuto)
console.log(unito.admin)
```

```uscita
undefined true
true
```
