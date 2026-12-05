---
argomento: schema
titolo: JSON Schema
intro: Descrivere la forma di un JSON con uno schema e validarla con una libreria.
---

## Uno schema minimo {#schema-base}
sintassi: { "$schema": "…", "type": "object", "properties": { … } }
cosa: JSON Schema è un documento JSON che descrive la forma di altri JSON. `$schema` dichiara la versione, `type` il tipo e `properties` i campi attesi, ciascuno con il suo tipo e i suoi limiti.
cerca: json schema type properties integer minimum maximum validazione descrizione 2020-12
livello: base
ex: pl:formati/formati-leggere-validare#4
vedi: json.schema-required, json.schema-ajv

Questo è lo schema, non il documento dati: serve una libreria compatibile con la versione scelta. Per accettare anche `null` scrivi `"type": ["string", "null"]`.

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "nome": { "type": "string" },
    "eta": { "type": "integer", "minimum": 0, "maximum": 120 }
  }
}
```

## Campi obbligatori con required {#schema-required}
sintassi: "required": ["campo", "altro"]
cosa: `required` elenca i campi che devono esserci. Senza di esso tutte le `properties` sono facoltative: un documento vuoto passerebbe.
cerca: required obbligatorio campo mancante schema minlength non vuoto proprietà
livello: base
ex: pl:formati/formati-ref-schema-riferimenti#1
vedi: json.schema-additional

`required` controlla solo la presenza: per rifiutare una stringa vuota aggiungi `minLength`.

```json
{
  "type": "object",
  "properties": {
    "nome": { "type": "string", "minLength": 1 }
  },
  "required": ["nome"]
}
```

## Vietare campi in più con additionalProperties {#schema-additional}
sintassi: "additionalProperties": false
cosa: Di serie uno schema accetta anche i campi che non descrive. Con `additionalProperties: false` un campo sconosciuto, magari con un refuso nel nome, rende il documento non valido.
cerca: additionalproperties campi extra sconosciuti refuso rigido schema false proprietà
livello: medio
ex: pl:formati/formati-ref-schema-riferimenti#2
vedi: json.schema-required

Non rende obbligatoria la proprietà `nome`: per quello serve `required`.

```json
{
  "type": "object",
  "properties": {
    "nome": { "type": "string" }
  },
  "additionalProperties": false
}
```

## Valori ammessi con enum e const {#schema-enum}
sintassi: "enum": ["a", "b"] · "const": valore
cosa: `enum` elenca i soli valori accettati; `const` ne ammette uno solo. Servono per stati, gruppi e numeri di versione.
cerca: enum const valori ammessi elenco scelta fisso stato opzioni schema
livello: base
vedi: json.schema-testo

```json
{
  "type": "object",
  "properties": {
    "gruppo": { "enum": ["Famiglia", "Amici", "Lavoro"] },
    "versione": { "const": 2 }
  }
}
```

## Limiti e forma di una stringa {#schema-testo}
sintassi: "minLength" · "maxLength" · "pattern" · "format"
cosa: Per le stringhe puoi fissare lunghezza minima e massima, un’espressione regolare con `pattern` e un formato noto come `email` o `date`. `pattern` cerca ovunque nel testo: usa `^` e `$`.
cerca: pattern minlength maxlength format email date regex stringa validazione telefono
livello: medio
vedi: json.schema-enum

Il controllo di `format` dipende dalla libreria: spesso va attivato.

```json
{
  "type": "object",
  "properties": {
    "email": { "type": "string", "format": "email" },
    "telefono": { "type": "string", "pattern": "^333 000 01[0-9]{2}$" },
    "nome": { "type": "string", "minLength": 2, "maxLength": 40 }
  }
}
```

## Controllare un array con items {#schema-array}
sintassi: "items": { … }, "minItems": 1, "uniqueItems": true
cosa: Per un array, `items` descrive ogni elemento, `minItems` e `maxItems` limitano la lunghezza e `uniqueItems` vieta i doppioni.
cerca: array items minitems maxitems uniqueitems lista elementi schema doppioni
livello: medio
vedi: json.schema-ref

```json
{
  "type": "array",
  "items": { "type": "string" },
  "minItems": 1,
  "uniqueItems": true
}
```

## Riusare parti con $defs e $ref {#schema-ref}
sintassi: "$defs": { "nome": { … } } · { "$ref": "#/$defs/nome" }
cosa: Metti una definizione in `$defs` e richiamala con `$ref` dove serve. Evita di ripetere lo schema di un contatto in più punti.
cerca: ref defs definitions riferimento riuso schema ricorsivo puntatore riutilizzare
livello: avanzato
vedi: json.json-pointer, json.schema-array

Il testo dopo `#` è un JSON Pointer.

```json
{
  "type": "array",
  "items": { "$ref": "#/$defs/contatto" },
  "$defs": {
    "contatto": {
      "type": "object",
      "properties": { "nome": { "type": "string" } },
      "required": ["nome"]
    }
  }
}
```

## Validare con Ajv {#schema-ajv}
sintassi: new Ajv().compile(schema)(dati)
cosa: Ajv è la libreria più usata per validare in JavaScript. `compile` crea una funzione che restituisce `true` o `false`; gli errori restano in `valida.errors`.
cerca: ajv validare validator npm javascript compile errors schema libreria
concetto: json.valida
livello: medio
prova: doc
vedi: json.schema-base

Va installata con `npm install ajv`; per gli schemi 2020-12 importa `ajv/dist/2020`. Qui l’esempio non viene eseguito.

```js
import Ajv from 'ajv'

const ajv = new Ajv()
const valida = ajv.compile({ type: 'object', required: ['nome'] })
console.log(valida({ nome: 'Anna' }), valida({}))
console.log(valida.errors[0].message)
```

```uscita
true false
must have required property 'nome'
```

## Indicare un punto del documento con JSON Pointer {#json-pointer}
sintassi: /campo/indice/campo
cosa: Un JSON Pointer individua un valore seguendo nomi e indici separati da barre. Dentro un nome, `/` diventa `~1` e `~` diventa `~0`.
cerca: json pointer rfc 6901 percorso barra riferimento ref indice tilde jsonpath
livello: avanzato
prova: doc
vedi: json.schema-ref

Non è una query come JSONPath: indica un solo punto. `/utenti/0/nome` è il nome del primo utente.

```text
/utenti/0/nome
```
