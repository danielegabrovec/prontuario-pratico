---
argomento: javascript
titolo: JSON in JavaScript
intro: Riattivatori, sostituti, toJSON, copie, Response e import: oltre a parse e stringify di base.
---

## Eliminare un campo mentre leggi {#reviver-elimina}
sintassi: JSON.parse(testo, (chiave, valore) => …)
cosa: Il riattivatore riceve ogni coppia chiave-valore. Se restituisce `undefined`, il campo sparisce dal risultato: serve per scartare dati che non vuoi tenere.
cerca: reviver riattivatore parse filtrare scartare campo password rimuovere
livello: medio
prova: esegui
vedi: js.json-parse, json.replacer-funzione

L’ultima chiamata ha chiave vuota e riceve l’oggetto intero: restituiscilo sempre.

```js
const testo = '{"nome":"Anna","password":"segreta","gruppi":["Famiglia"]}'
const sicuro = JSON.parse(testo, (chiave, valore) =>
  chiave === 'password' ? undefined : valore)
console.log(sicuro)
```

```uscita
{ nome: 'Anna', gruppi: [ 'Famiglia' ] }
```

## Leggere un numero grande come BigInt {#reviver-source}
sintassi: JSON.parse(testo, (chiave, valore, contesto) => contesto.source)
cosa: Il terzo argomento del riattivatore dà il testo originale del valore in `contesto.source`. Così un numero oltre 2^53 non perde cifre: lo converti in `BigInt` prima dell’arrotondamento.
cerca: reviver source bigint numero grande precisione id arrotondamento contesto
livello: avanzato
prova: esegui
vedi: json.numeri-grandi, json.bigint

`source` esiste solo per i valori semplici (numeri, stringhe, booleani), non per oggetti e array.

```js
const testo = '{"id": 12345678901234567890, "eta": 31}'
const dati = JSON.parse(testo, (chiave, valore, contesto) =>
  chiave === 'id' ? BigInt(contesto.source) : valore)
console.log(dati.id, dati.eta)
```

```uscita
12345678901234567890n 31
```

## Escludere o trasformare con un sostituto {#replacer-funzione}
sintassi: JSON.stringify(valore, (chiave, valore) => …)
cosa: Se il secondo argomento è una funzione, viene chiamata per ogni coppia prima della scrittura. Restituisci il valore da scrivere, oppure `undefined` per omettere il campo.
cerca: replacer sostituto stringify filtrare nascondere campo trasformare funzione
livello: base
prova: esegui
vedi: js.json-stringify, json.reviver-elimina

La prima chiamata ha chiave vuota e riceve l’oggetto intero.

```js
const contatto = { nome: 'Anna', password: 'segreta', eta: 31 }
const testo = JSON.stringify(contatto, (chiave, valore) =>
  chiave === 'password' ? undefined : valore)
console.log(testo)
```

```uscita
{"nome":"Anna","eta":31}
```

## Rientro con numero o testo {#rientro}
sintassi: JSON.stringify(valore, null, rientro)
cosa: Il terzo argomento rientra l’output. Un numero indica gli spazi (al massimo 10); una stringa viene ripetuta a ogni livello, per esempio `'\t'` per le tabulazioni.
cerca: indent indentazione pretty print formattare spazi tab leggibile stringify
concetto: json.formatta
livello: base
prova: esegui
vedi: js.json-stringify, json.spazi

Senza il terzo argomento il JSON esce su una sola riga, adatto alla rete.

```js
const contatto = { nome: 'Anna', gruppi: ['Famiglia'] }
console.log(JSON.stringify(contatto, null, 4))
console.log(JSON.stringify([1], null, '..'))
```

```uscita
{
    "nome": "Anna",
    "gruppi": [
        "Famiglia"
    ]
}
[
..1
]
```

## Decidere la forma con toJSON {#tojson}
sintassi: toJSON() { return … }
cosa: Se un oggetto ha il metodo `toJSON`, `JSON.stringify` scrive il valore che restituisce invece dell’oggetto. È così che `Date` diventa una stringa ISO.
cerca: tojson metodo serializzazione classe personalizzare date iso stringify
livello: base
prova: esegui
vedi: js.json-stringify

Usalo per escludere campi interni di una classe.

```js
class Contatto {
  constructor(nome, email) {
    this.nome = nome
    this.email = email
  }
  toJSON() {
    return { nome: this.nome }
  }
}
console.log(JSON.stringify([new Contatto('Anna', 'anna@example.com')]))
console.log(JSON.stringify({ quando: new Date(Date.UTC(2026, 0, 15)) }))
```

```uscita
[{"nome":"Anna"}]
{"quando":"2026-01-15T00:00:00.000Z"}
```

## Copiare con JSON: i limiti {#clona-json}
sintassi: JSON.parse(JSON.stringify(valore))
cosa: Copiare un oggetto passando dal testo funziona solo per dati puri: le date diventano stringhe e `undefined` sparisce. `structuredClone` conserva date, `Map` e `Set`.
cerca: clonare copia profonda deep clone structuredclone parse stringify date perse
livello: base
prova: esegui
vedi: js.copia-profonda, js.structuredclone-limiti

I riferimenti circolari fanno fallire entrambi i metodi. Con le funzioni, JSON le scarta in silenzio e `structuredClone` lancia un errore.

```js
const originale = { nome: 'Anna', iscritta: new Date(Date.UTC(2026, 0, 15)), nota: undefined }
const copia = JSON.parse(JSON.stringify(originale))
console.log(typeof copia.iscritta, 'nota' in copia)
const giusta = structuredClone(originale)
console.log(giusta.iscritta instanceof Date, 'nota' in giusta)
```

```uscita
string false
true true
```

## Creare una Response con JSON {#response-json-crea}
sintassi: Response.json(dati, { status })
cosa: Il metodo statico `Response.json` serializza i dati e imposta da solo l’intestazione `Content-Type: application/json`. È comodo nei server e nei test.
cerca: response json statico content-type server fetch api risposta creare status
livello: medio
prova: esegui
vedi: node.server-risposta-json

```js
const risposta = Response.json({ nome: 'Anna' }, { status: 201 })
console.log(risposta.status, risposta.headers.get('content-type'))
console.log(await risposta.text())
```

```uscita
201 application/json
{"nome":"Anna"}
```

## Leggere il corpo con response.json() {#response-json-leggi}
sintassi: const dati = await risposta.json()
cosa: `risposta.json()` legge il corpo di una risposta `fetch` e lo converte. Restituisce una Promise e fallisce con `SyntaxError` se il corpo non è JSON, per esempio una pagina HTML di errore.
cerca: fetch response json await corpo risposta syntaxerror html errore promise
concetto: rete.corpo-json
livello: base
prova: esegui
vedi: node.fetch-json, dom.fetch-get-json

Il corpo si legge una volta sola: chiamare due volte `json()` dà errore.

```js
const risposta = new Response('{"nome":"Anna","gruppi":["Famiglia"]}')
const contatto = await risposta.json()
console.log(contatto.gruppi[0])
try {
  await new Response('<html></html>').json()
} catch (errore) {
  console.log(errore.name)
}
```

```uscita
Famiglia
SyntaxError
```

## Capire un errore di parse {#errore-parse}
sintassi: try { JSON.parse(testo) } catch (errore) { … }
cosa: `JSON.parse` lancia `SyntaxError` e il messaggio dice dove si è fermato, con la posizione del carattere. Se il testo è vuoto il messaggio parla di fine inattesa.
cerca: syntaxerror parse errore messaggio posizione try catch unexpected token end input
livello: base
prova: esegui
vedi: js.json-parse, json.valida-testo

I messaggi cambiano un po’ da un motore JavaScript all’altro: non confrontarli nel codice, usa `instanceof SyntaxError`.

```js
const testi = ['{"a": 1,}', '', '{"a": 1} x']
for (const testo of testi) {
  try {
    JSON.parse(testo)
  } catch (errore) {
    console.log(errore instanceof SyntaxError, errore.message)
  }
}
```

```uscita
true Expected double-quoted property name in JSON at position 8 (line 1 column 9)
true Unexpected end of JSON input
true Unexpected non-whitespace character after JSON at position 9 (line 1 column 10)
```

## Verificare che un testo sia JSON valido {#valida-testo}
sintassi: const eValido = (testo) => { try { JSON.parse(testo); return true } catch { return false } }
cosa: JavaScript non ha una funzione `JSON.isValid`: si prova a leggere il testo e si cattura l’errore. La funzione restituisce `true` o `false` senza far fermare il programma.
cerca: valido validare verifica json isvalid try catch controllo testo parse boolean
concetto: json.valida
livello: base
prova: esegui
vedi: json.errore-parse, json.schema-base

Un JSON valido non è per forza quello che ti aspetti: per controllare la forma dei dati serve JSON Schema.

```js
const eValido = (testo) => {
  try {
    JSON.parse(testo)
    return true
  } catch {
    return false
  }
}
console.log(eValido('{"a": 1}'), eValido("{'a': 1}"), eValido(''))
```

```uscita
true false false
```

## Importare un JSON con import() {#import-dinamico}
sintassi: await import('./file.json', { with: { type: 'json' } })
cosa: Con `import()` carichi un file JSON quando serve. Il secondo argomento deve dichiarare `type: 'json'` e l’oggetto letto sta nella proprietà `default` del modulo.
cerca: import dinamico attributi with type json modulo caricare file default
livello: avanzato
prova: esegui
vedi: js.import-json, node.json-import

```json prepara
file: rubrica.json
[{ "nome": "Anna" }, { "nome": "Marco" }]
```

```js
const modulo = await import('./rubrica.json', { with: { type: 'json' } })
const rubrica = modulo.default
console.log(rubrica.length, rubrica[1].nome)
```

```uscita
2 Marco
```

## Leggere un campo che può mancare {#campo-opzionale}
sintassi: dati?.cliente?.indirizzo ?? predefinito
cosa: Dopo `JSON.parse` un campo può mancare o valere `null`. L’operatore `?.` si ferma senza errore e `??` dà un valore di riserva solo per `null` e `undefined`.
cerca: optional chaining campo annidato mancante null undefined valore predefinito nullish
concetto: json.leggi-campo
livello: base
prova: esegui
vedi: json.percorso-punti

```js
const dati = JSON.parse('{"cliente":{"nome":"Anna","indirizzo":null}}')
console.log(dati.cliente.nome)
console.log(dati.cliente.indirizzo?.citta ?? 'non indicata')
console.log(dati.ordini?.[0]?.totale ?? 0)
```

```uscita
Anna
non indicata
0
```

## Leggere un campo da un percorso {#percorso-punti}
sintassi: percorso.split('.').reduce((o, chiave) => o?.[chiave], dati)
cosa: Quando il percorso del campo arriva come testo, per esempio `cliente.citta`, lo spezzi sui punti e scendi nella struttura. Gli indici degli array funzionano come chiavi.
cerca: percorso path punto dot notation reduce lodash get campo dinamico chiave annidata
livello: medio
prova: esegui
vedi: json.campo-opzionale

Se una chiave contiene un punto, questo metodo non funziona.

```js
const leggi = (oggetto, percorso) =>
  percorso.split('.').reduce((corrente, chiave) => corrente?.[chiave], oggetto)
const dati = { cliente: { citta: 'Roma' }, righe: [{ qta: 2 }] }
console.log(leggi(dati, 'cliente.citta'), leggi(dati, 'righe.0.qta'), leggi(dati, 'cliente.cap'))
```

```uscita
Roma 2 undefined
```

## Riferimenti circolari {#riferimento-circolare}
sintassi: TypeError: Converting circular structure to JSON
cosa: Se un oggetto contiene sé stesso, direttamente o tramite altri, `JSON.stringify` lancia `TypeError`: il testo sarebbe infinito. Interrompi il giro con un sostituto.
cerca: circular cyclic ciclo riferimento circolare typeerror stringify oggetto autoreferenziale
livello: medio
prova: esegui
vedi: json.replacer-funzione

```js
const anna = { nome: 'Anna' }
anna.amica = { nome: 'Sara', amica: anna }
try {
  JSON.stringify(anna)
} catch (errore) {
  console.log(errore.name)
}
const senzaGiro = (chiave, valore) => (valore === anna && chiave !== '' ? undefined : valore)
console.log(JSON.stringify(anna, senzaGiro))
```

```uscita
TypeError
{"nome":"Anna","amica":{"nome":"Sara"}}
```
