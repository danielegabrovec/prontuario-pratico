---
catalogo: formati
titolo: YAML, TOML, XML e INI
descrizione: I formati di testo per configurazioni e dati oltre a JSON, con INI, .env e CSV.
---

## Scheda

| Voce | Valore |
|---|---|
| YAML | `.yaml` o `.yml`; mappe e liste con l’indentazione; commenti con `#` |
| TOML | `.toml`; tabelle `[sezione]`; usato da `Cargo.toml` e `pyproject.toml` |
| XML | `.xml`; elementi, attributi e namespace; usato da Maven, SVG e RSS |
| INI e .env | coppie `chiave=valore` in sezioni (INI) o variabili d’ambiente (`.env`) |
| CSV | tabelle in testo, un record per riga, campi separati da virgola o punto e virgola |
| Leggerli in Python | `yaml.safe_load` (PyYAML), `tomllib`, `xml.etree.ElementTree`, `csv`, `configparser` |
| Versioni collaudate | Python 3.13, Node 24, PowerShell 7; YAML 1.2, TOML 1.0 |
| Prova degli esempi | YAML, TOML e XML controllati nella sintassi; il codice che li legge eseguito |

## Fonti

- [Specifica YAML 1.2](https://yaml.org/spec/1.2.2/)
- [Specifica TOML 1.0](https://toml.io/en/v1.0.0)
- [XML 1.0 (W3C)](https://www.w3.org/TR/xml/)
- [CSV: RFC 4180](https://www.rfc-editor.org/rfc/rfc4180)
- [Modulo csv di Python](https://docs.python.org/3/library/csv.html)
- [Modulo tomllib di Python](https://docs.python.org/3/library/tomllib.html)
- [ElementTree di Python](https://docs.python.org/3/library/xml.etree.elementtree.html)
- [configparser di Python](https://docs.python.org/3/library/configparser.html)
- [Variabili d’ambiente in Node.js](https://nodejs.org/api/environment_variables.html)
- [DOMParser (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/DOMParser)
