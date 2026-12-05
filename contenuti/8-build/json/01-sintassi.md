---
argomento: sintassi
titolo: La sintassi di JSON
intro: Oggetti, array, stringhe, numeri e valori semplici; che cosa JSON non permette.
---

## Oggetto JSON {#oggetto}
sintassi: { "chiave": valore, "altra": valore }
cosa: Un oggetto è un insieme di coppie chiave-valore tra graffe. Le chiavi sono sempre stringhe tra virgolette doppie, separate dal valore da due punti.
cerca: object graffe coppie key value dizionario mappa record campi
livello: base
ex: pl:formati/formati-json-sintassi#1
vedi: json.array, json.annidare

Un oggetto JSON non è un’istruzione JavaScript: è solo testo che descrive dati.

```json
{
  "nome": "Anna",
  "cognome": "Bianchi",
  "email": "anna@example.com"
}
```

## Array JSON {#array}
sintassi: [ valore, valore, valore ]
cosa: Un array è una sequenza ordinata di valori tra parentesi quadre, separati da virgole. I valori possono avere tipi diversi.
cerca: array lista elenco quadre sequenza elementi indice
livello: base
vedi: json.oggetto, json.annidare

L’ordine degli elementi è significativo e viene mantenuto da chi legge.

```json
["Famiglia", "Amici", "Lavoro"]
```

## Stringhe e caratteri speciali {#stringhe-escape}
sintassi: "testo con \n \" \\ \u00e8"
cosa: Le stringhe stanno tra virgolette doppie. Per virgolette, barre rovesciate e a capo si usano le sequenze di escape che iniziano con una barra rovesciata.
cerca: escape backslash a capo tab unicode virgolette carattere speciale
livello: base
ex: pl:formati/formati-json-sintassi#4
vedi: json.virgolette-doppie

Le sequenze ammesse sono `\"`, `\\`, `\/`, `\b`, `\f`, `\n`, `\r`, `\t` e `\uXXXX`. Un a capo vero dentro le virgolette non è valido.

```json
{
  "citazione": "Ha detto: \"ciao\"",
  "percorso": "C:\\Utenti\\anna",
  "due-righe": "prima\nseconda",
  "lettera": "caff\u00e8"
}
```

## Numeri {#numeri}
sintassi: -12 · 3.14 · 1.5e3
cosa: I numeri JSON sono scritti in base dieci, con segno meno facoltativo, parte decimale ed esponente facoltativi. Non c’è distinzione fra interi e decimali.
cerca: number intero decimale float esponente negativo notazione scientifica
livello: base
vedi: json.nan-infinity, json.numeri-grandi

Non sono ammessi lo zero iniziale (`007`), il segno più (`+5`), i numeri esadecimali e la forma `.5`.

```json
{
  "intero": 42,
  "negativo": -7,
  "decimale": 3.14,
  "esponente": 1.5e3,
  "zero": 0
}
```

## true, false e null {#vero-falso-null}
sintassi: true · false · null
cosa: Tre valori fissi, sempre in minuscolo e senza virgolette: i due booleani e `null` per «nessun valore».
cerca: booleano boolean vero falso nullo minuscolo letterale valori
livello: base
ex: pl:formati/formati-json-sintassi#2
vedi: json.null-assente-vuoto

`True`, `NULL` e `None` non sono valori JSON. Scritti tra virgolette diventano stringhe.

```json
{
  "preferito": true,
  "bloccato": false,
  "nota": null
}
```

## Annidare oggetti e array {#annidare}
sintassi: { "campo": { … }, "elenco": [ { … } ] }
cosa: Un valore può essere a sua volta un oggetto o un array, a qualsiasi profondità. È il modo di rappresentare una rubrica con i gruppi di ogni contatto.
cerca: annidato nested struttura gerarchica albero oggetti dentro array rubrica
livello: base
vedi: json.oggetto, json.array

```json
{
  "contatti": [
    { "nome": "Anna Bianchi", "gruppi": ["Famiglia", "Amici"] },
    { "nome": "Marco Conti", "gruppi": ["Lavoro"] }
  ]
}
```

## Un solo valore come documento {#radice}
sintassi: "testo" · 42 · true · null · [ … ] · { … }
cosa: Dalla RFC 8259 un documento JSON può essere qualunque valore, non solo un oggetto o un array. Un file può quindi contenere solo una stringa o un numero.
cerca: radice root documento valore singolo top level rfc 8259
livello: medio
vedi: json.oggetto

Parser molto vecchi accettavano solo oggetti e array alla radice: se devi parlare con loro, avvolgi il valore in un oggetto.

```json
"Anna Bianchi"
```

## Virgola dopo l’ultimo elemento {#virgola-finale}
sintassi: { "a": 1, "b": 2 }
cosa: JSON non ammette la virgola dopo l’ultimo campo o elemento. È l’errore più comune quando si modifica un file a mano, e il parser lo rifiuta.
cerca: trailing comma virgola finale errore parse syntaxerror ultimo elemento
livello: base
atteso: errore
ex: pl:formati/formati-json-sintassi#3
vedi: json.commenti, json.virgolette-doppie

Qui l’esempio è sbagliato apposta. La virgola finale è tollerata solo da varianti come JSON5 e JSONC.

```json
{
  "nome": "Anna",
  "email": "anna@example.com",
}
```

## Commenti non ammessi {#commenti}
sintassi: // e /* */ non esistono in JSON
cosa: Il JSON standard non ha commenti. Per annotare un file si usa un campo normale (`"_nota"`) oppure un formato che li prevede, come YAML, TOML o JSONC.
cerca: commento comment slash asterisco annotare errore parse configurazione
livello: base
atteso: errore
vedi: json.jsonc, json.virgola-finale, json.togli-commenti

Qui l’esempio è sbagliato apposta: i commenti fanno fallire la lettura.

```json
{
  // il contatto principale
  "nome": "Anna"
}
```

## Virgolette doppie obbligatorie {#virgolette-doppie}
sintassi: "chiave": "valore"
cosa: Chiavi e stringhe usano solo le virgolette doppie. Gli apici singoli e le chiavi senza virgolette sono validi in JavaScript, ma non in JSON.
cerca: apici singoli quote chiavi senza virgolette errore javascript oggetto letterale
livello: base
atteso: errore
vedi: json.virgola-finale, json.stringhe-escape

Qui l’esempio è sbagliato apposta. Un oggetto JavaScript scritto a mano non è quasi mai JSON valido.

```json
{'nome': 'Anna', cognome: 'Bianchi'}
```

## Spazi e a capo {#spazi}
sintassi: spazi, tabulazioni e a capo tra i simboli
cosa: Fra un simbolo e l’altro puoi mettere spazi, tabulazioni e a capo a piacere: non cambiano il significato. Dentro le stringhe, invece, gli spazi fanno parte del testo.
cerca: whitespace rientro indentazione minificato compatto formattato pretty
livello: base
vedi: json.rientro

Il JSON compatto occupa meno byte, quello rientrato si legge meglio e si confronta bene con Git.

```json
{ "nome" : "Anna",
	"gruppi":["Famiglia",

 "Amici"] }
```
