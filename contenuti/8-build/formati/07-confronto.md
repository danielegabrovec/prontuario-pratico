---
argomento: confronto
titolo: JSON, YAML, TOML o XML
intro: Gli stessi dati nei quattro formati, quando scegliere ciascuno e come passare dall’uno all’altro.
---

## Quando usare JSON {#quando-json}
sintassi: { "chiave": valore }
cosa: Scegli JSON per scambiare dati fra programmi, nelle API e nei file generati da una macchina. Lo leggono tutti i linguaggi. Non ha commenti, quindi è scomodo da scrivere a mano.
cerca: json quando usare confronto formati api scambio dati scelta differenze configurazione
livello: base
vedi: formati.quando-yaml, formati.quando-toml, formati.quando-xml, json.oggetto

Per la sintassi completa vedi il catalogo JSON.

```json
{
  "app": "rubrica",
  "porta": 8080,
  "debug": true,
  "gruppi": ["Famiglia", "Amici", "Lavoro"]
}
```

## Quando usare YAML {#quando-yaml}
sintassi: chiave: valore
cosa: Scegli YAML per configurazioni lunghe e annidate scritte a mano: Docker Compose, GitHub Actions, Kubernetes. Ha commenti e testo su più righe, ma l’indentazione sbagliata cambia il significato.
cerca: yaml quando usare confronto configurazione compose actions kubernetes leggibile indentazione
livello: base
vedi: formati.quando-json, formati.quando-toml, formati.norvegia

I tipi dedotti da soli causano sorprese: `no` o `3.10` non sono quello che sembrano.

```yaml
app: rubrica
porta: 8080
debug: true
gruppi:
  - Famiglia
  - Amici
  - Lavoro
```

## Quando usare TOML {#quando-toml}
sintassi: chiave = valore
cosa: Scegli TOML per file di configurazione di media complessità, scritti a mano: Cargo.toml e pyproject.toml. Ha commenti, tipi chiari, date native e nessuna ambiguità di indentazione.
cerca: toml quando usare confronto configurazione cargo pyproject tipi chiari semplice senza indentazione
livello: base
vedi: formati.quando-yaml, formati.cargo-toml

Con molti livelli di annidamento le tabelle diventano lunghe: in quel caso YAML è più compatto.

```toml
app = "rubrica"
porta = 8080
debug = true
gruppi = ["Famiglia", "Amici", "Lavoro"]
```

## Quando usare XML {#quando-xml}
sintassi: <elemento attributo="valore">…</elemento>
cosa: Scegli XML quando il formato è già imposto, per esempio Maven, SVG, RSS, SOAP e molti documenti d’ufficio. Ha namespace e validazione con schema, ma è prolisso.
cerca: xml quando usare confronto svg rss maven soap namespace schema documenti prolisso
livello: base
vedi: formati.quando-json, formati.elementi-attributi

Per dati nuovi di un programma, oggi si preferisce di solito JSON.

```xml
<config>
  <app>rubrica</app>
  <porta>8080</porta>
  <debug>true</debug>
  <gruppi>
    <gruppo>Famiglia</gruppo>
    <gruppo>Amici</gruppo>
    <gruppo>Lavoro</gruppo>
  </gruppi>
</config>
```

## Convertire fra YAML e JSON {#conversione-yaml-json}
sintassi: json.dumps(yaml.safe_load(testo)) · yaml.safe_dump(dati)
cosa: Un dato letto da un formato e riscritto in un altro è una conversione. Fra YAML e JSON è semplice in Python: leggi con `safe_load` e scrivi con `json.dumps`, o il contrario.
cerca: convertire conversione yaml json python trasformare formato safe_dump safe_load migrare
livello: medio
prova: esegui
vedi: formati.yaml-python-leggi, json.python-dumps

Si perdono i commenti, e le ancore YAML vengono espanse. Con `sort_keys=False` l’ordine dei campi resta com’è.

```python
import json
import yaml

testo_yaml = 'app: rubrica\nporta: 8080\ngruppi: [Famiglia, Amici]\n'
dati = yaml.safe_load(testo_yaml)
print(json.dumps(dati))
print(yaml.safe_dump(dati, sort_keys=False), end='')
```

```uscita
{"app": "rubrica", "porta": 8080, "gruppi": ["Famiglia", "Amici"]}
app: rubrica
porta: 8080
gruppi:
- Famiglia
- Amici
```
