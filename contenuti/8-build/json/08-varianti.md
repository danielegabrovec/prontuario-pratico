---
argomento: varianti
titolo: Varianti di JSON
intro: JSON Lines, JSON5, JSONC e i file di configurazione che accettano i commenti.
---

## JSON Lines: un JSON per riga {#jsonl-formato}
sintassi: {…}\n{…}\n{…}
cosa: JSON Lines, detto anche NDJSON, scrive un JSON completo per ogni riga. Il file intero non è un JSON valido, ma si legge e si aggiunge una riga alla volta. Estensione `.jsonl` o `.ndjson`.
cerca: jsonl ndjson json lines righe log flusso streaming file grandi append
livello: medio
prova: doc
vedi: json.jsonl-leggi, json.jsonl-scrivi

Va bene per log e grandi esportazioni: se una riga si rompe, le altre restano leggibili.

```text
{"nome": "Anna", "gruppo": "Famiglia"}
{"nome": "Marco", "gruppo": "Lavoro"}
{"nome": "Giulia", "gruppo": "Amici"}
```

## Leggere un file JSON Lines {#jsonl-leggi}
sintassi: testo.split('\n').filter((riga) => riga.trim() !== '').map((riga) => JSON.parse(riga))
cosa: Si divide il testo in righe, si scartano quelle vuote (in fondo c’è di solito un a capo) e si legge ogni riga con `JSON.parse`.
cerca: jsonl leggere righe split filter parse ndjson javascript array riga per riga
livello: medio
prova: esegui
vedi: json.jsonl-flusso

```js
const testo = '{"nome":"Anna"}\n{"nome":"Marco"}\n'
const righe = testo.split('\n').filter((riga) => riga.trim() !== '')
const contatti = righe.map((riga) => JSON.parse(riga))
console.log(contatti.length, contatti[1].nome)
```

```uscita
2 Marco
```

## Scrivere un file JSON Lines {#jsonl-scrivi}
sintassi: '\n'.join(json.dumps(elemento) for elemento in elementi)
cosa: Per scrivere JSON Lines serializza ogni elemento su una riga sola, senza `indent`, e unisci le righe con l’a capo. Per un file aggiungi un `\n` finale.
cerca: jsonl scrivere python dumps righe separators compatto ndjson join append
livello: medio
prova: esegui
vedi: json.python-dumps

Con `separators=(',', ':')` il testo è più compatto.

```python
import json

contatti = [{'nome': 'Anna', 'eta': 31}, {'nome': 'Marco', 'eta': 25}]
righe = [json.dumps(contatto, separators=(',', ':')) for contatto in contatti]
print('\n'.join(righe))
```

```uscita
{"nome":"Anna","eta":31}
{"nome":"Marco","eta":25}
```

## Leggere JSON Lines a flusso con readline {#jsonl-flusso}
sintassi: for await (const riga of createInterface({ input })) { … }
cosa: Con `readline` di Node leggi un file molto grande una riga alla volta, senza caricarlo tutto in memoria. Anche se i blocchi arrivano spezzati a metà riga, `readline` ricompone le righe.
cerca: jsonl stream flusso readline node createinterface file grande for await memoria
livello: avanzato
prova: esegui
vedi: json.jsonl-leggi

Con un file vero usa `createReadStream('file.jsonl')` come `input`.

```js
import { createInterface } from 'node:readline'
import { Readable } from 'node:stream'

const flusso = Readable.from(['{"nome":"Anna"}\n{"nome":', '"Marco"}\n'])
for await (const riga of createInterface({ input: flusso })) {
  console.log(JSON.parse(riga).nome)
}
```

```uscita
Anna
Marco
```

## JSON5: JSON più permissivo {#json5}
sintassi: JSON5.parse(testo)
cosa: JSON5 è un’estensione pensata per file scritti a mano: ammette commenti, chiavi senza virgolette, apici singoli, virgola finale e numeri esadecimali. Non è letto da `JSON.parse`.
cerca: json5 commenti apici singoli virgola finale configurazione scritto a mano estensione libreria
livello: avanzato
prova: doc

Serve una libreria come `json5` (`npm install json5`). Per le configurazioni, YAML e TOML sono scelte più comuni.

```text
{
  // commenti ammessi
  nome: 'Anna',
  gruppi: ['Famiglia', 'Amici'],
  eta: 0x1F,
}
```

## JSONC: JSON con commenti {#jsonc}
sintassi: // commento · /* commento */
cosa: JSONC è JSON con i commenti, usato dai file di configurazione di VS Code, come `settings.json`. Non è JSON valido: `JSON.parse` lo rifiuta, e l’editor lo riconosce dal tipo di file.
cerca: jsonc commenti vscode settings.json configurazione editor json con commenti jsonc-parser
livello: medio
prova: doc
vedi: json.commenti, json.togli-commenti

Nei progetti reali un parser come `jsonc-parser` legge questi file.

```text
{
  // tema dell'editor
  "workbench.colorTheme": "Default Dark Modern",
  "editor.fontSize": 14, /* dimensione del testo */
}
```

## Commenti in tsconfig.json {#tsconfig-commenti}
sintassi: tsconfig.json accetta // e virgola finale
cosa: Il file `tsconfig.json` ha estensione `.json` ma è letto dal compilatore TypeScript come JSONC: sono ammessi commenti e virgola finale. `package.json`, invece, deve essere JSON vero.
cerca: tsconfig typescript commenti virgola finale compileroptions configurazione json con commenti
livello: medio
prova: doc
vedi: json.jsonc

Altri strumenti che leggono `tsconfig.json` con un parser JSON puro falliscono: usa un parser JSONC.

```text
{
  "compilerOptions": {
    // controlli severi
    "strict": true,
    "target": "ES2023",
  },
}
```

## Togliere i commenti prima di leggere {#togli-commenti}
sintassi: testo.replace(/^\s*\/\/.*$/gm, '')
cosa: Un’espressione regolare toglie le righe che contengono solo un commento e rende il testo adatto a `JSON.parse`. Funziona per i casi semplici.
cerca: togliere commenti rimuovere strip regex jsonc parse riga commento javascript pulire
livello: avanzato
prova: esegui
vedi: json.jsonc

Non gestisce i commenti dopo un valore né `/* … */`, e un `//` dentro una stringa tra virgolette può essere scambiato per un commento: per file veri usa `jsonc-parser`.

```js
const jsonc = `{
  // porta del server
  "porta": 8080
}`
const pulito = jsonc.replace(/^\s*\/\/.*$/gm, '')
console.log(JSON.parse(pulito).porta)
```

```uscita
8080
```

## Tipo MIME di un JSON {#tipo-mime}
sintassi: Content-Type: application/json
cosa: Un server dichiara che il corpo è JSON con `application/json`. La codifica è sempre UTF-8, quindi `charset` è facoltativo. Le varianti hanno tipi propri, come `application/x-ndjson`.
cerca: mime content-type application/json header http estensione ndjson accept tipo contenuto
livello: base
prova: doc
vedi: json.jsonl-formato

Per inviare JSON con `fetch` imposta anche l’intestazione `Content-Type`.

```http
Content-Type: application/json; charset=utf-8
```
