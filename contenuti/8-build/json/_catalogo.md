---
catalogo: json
titolo: JSON
descrizione: Il formato di testo più diffuso per scambiare dati fra programmi, API e file di configurazione.
---

## Scheda

| Voce | Valore |
|---|---|
| Che cos’è | formato di testo per oggetti, array, stringhe, numeri, `true`, `false` e `null` |
| Estensione dei file | `.json` (righe di JSON: `.jsonl`) |
| Tipo MIME | `application/json` |
| Codifica | UTF-8, senza commenti e senza virgola finale |
| Leggere e scrivere in JavaScript | `JSON.parse` e `JSON.stringify` |
| Controllare un file da terminale | `python -m json.tool file.json` o `jq . file.json` |
| Versioni collaudate | Node 24, Python 3.13, .NET 10, Go 1.27, PowerShell 7 |
| Prova degli esempi | JSON controllato nella sintassi; codice dei linguaggi eseguito; `jq` e Jackson non eseguiti |

## Fonti

- [Il formato JSON (json.org)](https://www.json.org/json-it.html)
- [RFC 8259: lo standard](https://www.rfc-editor.org/rfc/rfc8259)
- [JSON in JavaScript (MDN)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON)
- [JSON Schema](https://json-schema.org/)
- [Manuale di jq](https://jqlang.org/manual/)
- [JSON Lines](https://jsonlines.org/)
- [Modulo json di Python](https://docs.python.org/3/library/json.html)
- [System.Text.Json](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/overview)
- [Pacchetto encoding/json di Go](https://pkg.go.dev/encoding/json)
