---
argomento: json
titolo: JSON: lettura, scrittura e trappole
intro: Indentazione, replacer e reviver, date, Map e BigInt, toJSON, errori di lettura, JSON Lines e file JSON in Node.
---

## Scrivere un JSON leggibile {#json-indentazione}
sintassi: JSON.stringify(valore, null, rientro)
cosa: Il terzo argomento è il rientro: un numero di spazi (fino a 10) o un testo, per esempio `'\t'`. Senza, il JSON esce su una riga sola e compatto.
cerca: JSON stringify indent pretty print formattare rientro spazi tab minificare compatto
concetto: json.formatta
livello: base
vedi: js.json-stringify, js.json-parse

```js
const contatto = { nome: 'Anna', tag: ['amici', 'lavoro'] }
console.log(JSON.stringify(contatto, null, 2))
console.log(JSON.stringify(contatto))
```

```uscita
{
  "nome": "Anna",
  "tag": [
    "amici",
    "lavoro"
  ]
}
{"nome":"Anna","tag":["amici","lavoro"]}
```

## Scegliere quali campi scrivere {#json-solo-campi}
sintassi: JSON.stringify(valore, ['campo1', 'campo2'])
cosa: Un array come secondo argomento è una lista bianca: restano solo le proprietà con quei nomi, a ogni livello dell’oggetto.
cerca: stringify array replacer lista campi filtrare proprietà whitelist password escludere
concetto: json.scegli-campi
livello: base
vedi: js.json-replacer-funzione

```js
const contatto = { nome: 'Anna', email: 'anna@example.com', password: 'segreta' }
console.log(JSON.stringify(contatto, ['nome', 'email']))
```

```uscita
{"nome":"Anna","email":"anna@example.com"}
```

## Trasformare i valori mentre si scrive {#json-replacer-funzione}
sintassi: JSON.stringify(valore, (chiave, valore) => …)
cosa: Una funzione come secondo argomento viene chiamata per ogni coppia, a partire dall’oggetto intero con chiave vuota. Restituisci un altro valore, oppure `undefined` per saltare la proprietà.
cerca: replacer funzione stringify nascondere campo trasformare valori arrotondare filtrare password
concetto: json.scegli-campi
livello: base
vedi: js.json-solo-campi, js.json-reviver-date

```js
const contatto = { nome: 'Anna', password: 'segreta', saldo: 10.456 }
const testo = JSON.stringify(contatto, (chiave, valore) => {
  if (chiave === 'password') return undefined
  return typeof valore === 'number' ? Math.round(valore * 10) / 10 : valore
})
console.log(testo)
```

```uscita
{"nome":"Anna","saldo":10.5}
```

## Ricostruire i tipi mentre si legge {#json-reviver-date}
sintassi: JSON.parse(testo, (chiave, valore) => …)
cosa: Il secondo argomento di `JSON.parse` è chiamato per ogni valore, dal più interno al più esterno: serve a trasformare i testi delle date in oggetti `Date`.
cerca: reviver parse date Date ricostruire tipi trasformare lettura JSON.parse secondo argomento
concetto: json.ricostruisci-tipi
livello: medio
vedi: js.json-date-testo, js.json-replacer-funzione

```js
const testo = '{"nome":"Anna","nato":"1990-05-12T00:00:00.000Z"}'
const contatto = JSON.parse(testo, (chiave, valore) =>
  chiave === 'nato' ? new Date(valore) : valore)
console.log(contatto.nato instanceof Date, contatto.nato.getUTCFullYear())
```

```uscita
true 1990
```

## Salvare una data in JSON {#json-date-testo}
sintassi: JSON.stringify(new Date())
cosa: `Date` ha `toJSON`, che restituisce la data ISO in UTC. Rileggendo il JSON ottieni un testo, non una `Date`: va convertito a mano o con un reviver.
cerca: Date JSON stringify ISO toISOString data testo parse stringa perde fuso UTC
livello: base
vedi: js.json-reviver-date, js.data-iso-timestamp

```js
const evento = { titolo: 'Cena', quando: new Date('2027-06-10T20:00:00Z') }
const copia = JSON.parse(JSON.stringify(evento))
console.log(JSON.stringify(evento))
console.log(typeof copia.quando, copia.quando)
```

```uscita
{"titolo":"Cena","quando":"2027-06-10T20:00:00.000Z"}
string 2027-06-10T20:00:00.000Z
```

## Decidere come un oggetto diventa JSON {#json-tojson}
sintassi: toJSON() { return … }
cosa: Se un oggetto ha un metodo `toJSON`, `JSON.stringify` serializza il valore che restituisce. Serve a nascondere campi e a scegliere la forma di una classe.
cerca: toJSON metodo classe serializzare personalizzare stringify forma oggetto nascondere campo
concetto: json.personalizza
livello: base
vedi: js.json-stringify, js.classe-privato-invisibile

```js
class Contatto {
  constructor(nome, email) {
    this.nome = nome
    this.email = email
  }
  toJSON() {
    return { nome: this.nome, dominio: this.email.split('@')[1] }
  }
}
console.log(JSON.stringify([new Contatto('Anna', 'anna@example.com')]))
```

```uscita
[{"nome":"Anna","dominio":"example.com"}]
```

## Salvare e rileggere Map e Set {#json-map-set}
sintassi: JSON.stringify(valore, replacer) · JSON.parse(testo, reviver)
cosa: `Map` e `Set` diventano `{}` in JSON. Un replacer li trasforma in oggetti con un marcatore di tipo e un reviver li ricostruisce.
cerca: Map Set JSON serializzare replacer reviver ricostruire insieme mappa stringify perdita
livello: medio
vedi: js.map-in-json, js.json-valori-persi

```js
function replacer(chiave, valore) {
  if (valore instanceof Map) return { tipo: 'Map', voci: [...valore] }
  if (valore instanceof Set) return { tipo: 'Set', voci: [...valore] }
  return valore
}
function reviver(chiave, valore) {
  if (valore?.tipo === 'Map') return new Map(valore.voci)
  if (valore?.tipo === 'Set') return new Set(valore.voci)
  return valore
}
const dati = { gruppi: new Map([['Anna', 1]]), tag: new Set(['a', 'b']) }
const testo = JSON.stringify(dati, replacer)
console.log(testo)
console.log(JSON.parse(testo, reviver))
```

```uscita
{"gruppi":{"tipo":"Map","voci":[["Anna",1]]},"tag":{"tipo":"Set","voci":["a","b"]}}
{ gruppi: Map(1) { 'Anna' => 1 }, tag: Set(2) { 'a', 'b' } }
```

## Scrivere un BigInt in JSON {#json-bigint}
sintassi: Do not know how to serialize a BigInt
cosa: `JSON.stringify` lancia `TypeError` se trova un `BigInt`. Convertilo in testo con un replacer, o aggiungi `BigInt.prototype.toJSON`.
cerca: BigInt JSON stringify TypeError serialize numeri grandi stringa replacer
livello: medio
vedi: js.bigint-grandi, js.json-numeri-grandi

```js
const dati = { id: 12345678901234567890n }
try {
  JSON.stringify(dati)
} catch (errore) {
  console.log(errore.name, errore.message)
}
console.log(JSON.stringify(dati, (chiave, valore) => typeof valore === 'bigint' ? valore.toString() : valore))
```

```uscita
TypeError Do not know how to serialize a BigInt
{"id":"12345678901234567890"}
```

## Sapere cosa si perde con JSON.stringify {#json-valori-persi}
sintassi: JSON.stringify(valore)
cosa: Nelle proprietà `undefined`, funzioni e simboli vengono omessi; negli array diventano `null`, come `NaN` e `Infinity` ovunque. `stringify(undefined)` restituisce `undefined`.
cerca: JSON undefined funzione symbol NaN Infinity null perdita omessi stringify dati persi
livello: base
vedi: js.json-stringify, js.structuredclone-limiti

```js
const dati = { a: undefined, b: () => 1, c: Symbol('x'), d: NaN, e: Infinity, f: [undefined, () => 1] }
console.log(JSON.stringify(dati))
console.log(JSON.stringify(undefined), JSON.stringify(null))
```

```uscita
{"d":null,"e":null,"f":[null,null]}
undefined null
```

## Leggere un JSON senza rischiare l’errore {#json-errore-parse}
sintassi: try { JSON.parse(testo) } catch { … }
cosa: `JSON.parse` lancia `SyntaxError` se il testo non è JSON valido. Incapsula la lettura in una funzione che restituisce un valore di riserva.
cerca: JSON.parse SyntaxError try catch json non valido sicuro riserva Unexpected token
concetto: json.valida
livello: base
vedi: js.json-parse, js.json-messaggi-errore

```js
function leggiJson(testo, riserva = null) {
  try {
    return JSON.parse(testo)
  } catch {
    return riserva
  }
}
console.log(leggiJson('{"nome":"Anna"}'))
console.log(leggiJson('non json', {}))
```

```uscita
{ nome: 'Anna' }
{}
```

## Capire gli errori comuni di JSON.parse {#json-messaggi-errore}
sintassi: SyntaxError: Expected … in JSON at position N
cosa: Apici singoli, virgola finale, chiavi senza virgolette e testo vuoto non sono JSON valido. Il messaggio dà posizione, riga e colonna.
cerca: JSON.parse errore apici singoli virgola finale trailing comma Unexpected token position
livello: base
vedi: js.json-errore-parse

```js
const sbagliati = ["{'a': 1}", '{"a": 1,}', '[1, 2', '']
for (const testo of sbagliati) {
  try { JSON.parse(testo) } catch (errore) { console.log(errore.message) }
}
```

```uscita
Expected property name or '}' in JSON at position 1 (line 1 column 2)
Expected double-quoted property name in JSON at position 8 (line 1 column 9)
Expected ',' or ']' after array element in JSON at position 5 (line 1 column 6)
Unexpected end of JSON input
```

## Verificare la forma di un JSON letto {#json-valida-forma}
sintassi: typeof valore.campo === 'string'
cosa: `JSON.parse` garantisce solo la sintassi, non i campi. Prima di usare i dati controlla a mano (o con una libreria di schemi come Zod o Ajv) che abbiano la forma attesa.
cerca: validare JSON forma schema campi controllo tipo typeof dati esterni Zod Ajv
concetto: sicurezza.validazione-input
livello: base
vedi: js.json-errore-parse, js.controllo-tipo

```js
function eContatto(valore) {
  return typeof valore === 'object' && valore !== null
    && typeof valore.nome === 'string' && typeof valore.email === 'string'
}
const dati = JSON.parse('[{"nome":"Anna","email":"anna@example.com"},{"nome":"Marco"}]')
console.log(dati.map(eContatto))
```

```uscita
[ true, false ]
```

## Copiare con JSON o con structuredClone {#json-copia-confronto}
sintassi: JSON.parse(JSON.stringify(x)) · structuredClone(x)
cosa: La copia via JSON trasforma `Date` in testo, perde `Set`, `Map` e `undefined`. `structuredClone` conserva questi tipi, ma non copia funzioni.
cerca: copia profonda JSON parse stringify structuredClone differenze Date Set Map clone
livello: medio
vedi: js.copia-profonda, js.structuredclone-limiti

```js
const originale = { quando: new Date(0), tag: new Set(['a']), manca: undefined }
const viaJson = JSON.parse(JSON.stringify(originale))
const viaClone = structuredClone(originale)
console.log(viaJson)
console.log(viaClone.quando instanceof Date, viaClone.tag, 'manca' in viaClone)
```

```uscita
{ quando: '1970-01-01T00:00:00.000Z', tag: {} }
true Set(1) { 'a' } true
```

## Leggere un file JSON Lines {#json-lines-leggi}
sintassi: testo.split('\n').map(JSON.parse)
cosa: Nel formato JSON Lines (o NDJSON) ogni riga è un JSON indipendente: si legge e si scrive riga per riga, anche per file enormi.
cerca: JSON Lines NDJSON jsonl righe file log append stream oggetto per riga
concetto: json.righe
livello: base
vedi: js.json-lines-scrivere, js.split-righe, node.stream-jsonl-leggi

```js
const file = '{"nome":"Anna"}\n{"nome":"Marco"}\n\n'
const righe = file.split('\n').filter((riga) => riga.trim() !== '')
const contatti = righe.map((riga) => JSON.parse(riga))
console.log(contatti.length, contatti[1].nome)
```

```uscita
2 Marco
```

## Scrivere un file JSON Lines {#json-lines-scrivere}
sintassi: oggetti.map((o) => JSON.stringify(o)).join('\n')
cosa: Serializza ogni oggetto su una sola riga e unisci con `\n`, terminando con un a capo. Aggiungere un record significa aggiungere una riga.
cerca: JSON Lines NDJSON scrivere jsonl appendFile una riga per oggetto log serializzare
concetto: json.righe
livello: medio
vedi: js.json-lines-leggi, node.stream-jsonl-scrivi

```js
const contatti = [{ nome: 'Anna' }, { nome: 'Marco' }]
const testo = contatti.map((contatto) => JSON.stringify(contatto)).join('\n') + '\n'
process.stdout.write(testo)
```

```uscita
{"nome":"Anna"}
{"nome":"Marco"}
```

## Leggere un file JSON con readFile e JSON.parse {#json-file-leggi}
sintassi: JSON.parse(await readFile(percorso, 'utf8'))
cosa: Leggi il file come testo UTF-8 e passa il testo a `JSON.parse`. Per file fissi dentro il progetto puoi anche importarli con `import … with { type: 'json' }`.
cerca: leggere file JSON Node readFile parse fs promises caricare configurazione json file
concetto: file.leggi-json
livello: base
vedi: js.import-json, js.json-file-scrivi, node.file-json-leggi

```json prepara
file: contatti.json
[{"nome":"Anna","citta":"Roma"},{"nome":"Marco","citta":"Milano"}]
```

```js
import { readFile } from 'node:fs/promises'
const contatti = JSON.parse(await readFile('contatti.json', 'utf8'))
console.log(contatti.map((contatto) => contatto.nome))
```

```uscita
[ 'Anna', 'Marco' ]
```

## Scrivere un file JSON con writeFile {#json-file-scrivi}
sintassi: await writeFile(percorso, JSON.stringify(dati, null, 2) + '\n')
cosa: Serializza con rientro di 2 spazi e aggiungi un a capo finale, come fanno gli editor. Il file resta leggibile e i diff di Git restano puliti.
cerca: scrivere file JSON Node writeFile stringify salvare dati configurazione fs promises
concetto: file.scrivi-json
livello: base
vedi: js.json-file-leggi, js.json-indentazione, node.file-json-scrivi

```js
import { readFile, writeFile } from 'node:fs/promises'
const contatti = [{ nome: 'Anna', citta: 'Roma' }]
await writeFile('contatti.json', JSON.stringify(contatti, null, 2) + '\n')
console.log(await readFile('contatti.json', 'utf8'))
```

```uscita
[
  {
    "nome": "Anna",
    "citta": "Roma"
  }
]
```

## Leggere un campo annidato con un percorso {#json-percorso}
sintassi: percorso.split('.').reduce((o, chiave) => o?.[chiave], oggetto)
cosa: Con `reduce` e l’accesso opzionale segui un percorso come `indirizzi.0.citta`; se un passaggio manca, il risultato è `undefined` senza errori.
cerca: percorso annidato nested get lodash dot notation reduce campo profondo
concetto: json.leggi-campo
livello: medio
vedi: js.accesso-sicuro

```js
function leggiPercorso(oggetto, percorso) {
  return percorso.split('.').reduce((corrente, chiave) => corrente?.[chiave], oggetto)
}
const contatto = { nome: 'Anna', indirizzi: [{ citta: 'Roma' }] }
console.log(leggiPercorso(contatto, 'indirizzi.0.citta'))
console.log(leggiPercorso(contatto, 'lavoro.azienda'))
console.log(contatto.indirizzi?.[0]?.citta)
```

```uscita
Roma
undefined
Roma
```

## Confrontare oggetti con chiavi in ordine stabile {#json-chiavi-ordinate}
sintassi: JSON.stringify(valore, replacerCheOrdina)
cosa: Due oggetti con le stesse proprietà in ordine diverso danno testi JSON diversi. Un replacer che ordina le chiavi rende il testo confrontabile e adatto a un hash.
cerca: JSON ordinare chiavi canonico confrontare oggetti stringify ordine proprietà hash stabile
livello: medio
vedi: js.confronta-oggetti

```js
function ordina(chiave, valore) {
  if (valore === null || typeof valore !== 'object' || Array.isArray(valore)) return valore
  return Object.fromEntries(Object.entries(valore).sort(([a], [b]) => a.localeCompare(b)))
}
const a = { nome: 'Anna', citta: 'Roma' }
const b = { citta: 'Roma', nome: 'Anna' }
console.log(JSON.stringify(a) === JSON.stringify(b))
console.log(JSON.stringify(a, ordina) === JSON.stringify(b, ordina))
```

```uscita
false
true
```

## Scrivere in JSON un oggetto circolare {#json-circolare}
sintassi: TypeError: Converting circular structure to JSON
cosa: Se un oggetto contiene sé stesso, anche indirettamente, `JSON.stringify` lancia `TypeError`. Un replacer con un `WeakSet` sostituisce i riferimenti già visti.
cerca: circular structure JSON TypeError Converting circular riferimento circolare WeakSet stringify ciclo
livello: medio
vedi: js.weakmap, js.json-stringify

```js
const anna = { nome: 'Anna' }
anna.amico = { nome: 'Marco', amico: anna }
try { JSON.stringify(anna) } catch (errore) { console.log(errore.name) }
const viste = new WeakSet()
console.log(JSON.stringify(anna, (chiave, valore) => {
  if (typeof valore !== 'object' || valore === null) return valore
  if (viste.has(valore)) return '[circolare]'
  viste.add(valore)
  return valore
}))
```

```uscita
TypeError
{"nome":"Anna","amico":{"nome":"Marco","amico":"[circolare]"}}
```

## Leggere da JSON un numero troppo grande {#json-numeri-grandi}
sintassi: JSON.parse(testo, (chiave, valore, contesto) => contesto.source)
cosa: Un numero oltre 2^53 perde precisione appena letto. Il terzo argomento del reviver, `contesto.source`, dà il testo originale: con quello crei un `BigInt` esatto.
cerca: JSON numeri grandi precisione BigInt reviver context source id lungo 64 bit
livello: avanzato
da: Node 22
vedi: js.json-bigint, js.json-raw-json

```js
const testo = '{"id":12345678901234567890,"nome":"Anna"}'
console.log(JSON.parse(testo))
const esatto = JSON.parse(testo, (chiave, valore, contesto) =>
  chiave === 'id' ? BigInt(contesto.source) : valore)
console.log(esatto.id)
```

```uscita
{ id: 12345678901234567000, nome: 'Anna' }
12345678901234567890n
```

## Leggere un JSON che è un solo valore {#json-valore-singolo}
sintassi: JSON.parse('42') · JSON.parse('"testo"')
cosa: Il testo JSON valido può essere un numero, una stringa tra virgolette doppie, `true`, `false`, `null`, un array o un oggetto: non serve per forza un oggetto.
cerca: JSON valore primitivo numero stringa null array parse tipi ammessi radice root
livello: base
vedi: js.json-parse

```js
console.log(JSON.parse('42'), JSON.parse('"ciao"'), JSON.parse('true'), JSON.parse('null'))
console.log(JSON.parse('[1, [2, 3]]'))
```

```uscita
42 ciao true null
[ 1, [ 2, 3 ] ]
```

## Sapere quali proprietà finiscono nel JSON {#json-proprieta-ereditate}
sintassi: JSON.stringify(oggetto)
cosa: Vengono scritte solo le proprietà proprie ed enumerabili. Metodi e getter di una classe stanno nel prototipo e restano fuori; un getter in un oggetto letterale è invece incluso.
cerca: JSON stringify proprietà enumerabili getter classe prototipo metodi non serializzati proprie ereditate
livello: medio
vedi: js.json-tojson, js.prototipo-propria

```js
class Contatto {
  constructor(nome) { this.nome = nome }
  get maiuscolo() { return this.nome.toUpperCase() }
}
const letterale = { nome: 'Marco', get maiuscolo() { return this.nome.toUpperCase() } }
console.log(JSON.stringify(new Contatto('Anna')))
console.log(JSON.stringify(letterale))
```

```uscita
{"nome":"Anna"}
{"nome":"Marco","maiuscolo":"MARCO"}
```

## Rileggere un JSON come istanza di una classe {#json-in-classe}
sintassi: static daJson(testo) { return new Classe(…) }
cosa: `JSON.parse` restituisce oggetti semplici, senza metodi. Per riavere un’istanza usa un metodo statico che legge i campi e chiama il costruttore.
cerca: JSON classe istanza fromJSON deserializzare oggetto metodi perduti static daJson ricostruire
concetto: json.in-tipo
livello: medio
vedi: js.classe-fabbrica-statica, js.json-tojson

```js
class Contatto {
  constructor(nome, email) { this.nome = nome; this.email = email }
  static daJson(testo) {
    const { nome, email } = JSON.parse(testo)
    return new Contatto(nome, email)
  }
  dominio() { return this.email.split('@')[1] }
}
const contatto = Contatto.daJson('{"nome":"Anna","email":"anna@example.com"}')
console.log(contatto.dominio(), contatto instanceof Contatto)
```

```uscita
example.com true
```
