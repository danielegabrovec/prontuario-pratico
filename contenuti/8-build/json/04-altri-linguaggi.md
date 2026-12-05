---
argomento: altri-linguaggi
titolo: JSON in altri linguaggi
intro: Python, C#, Go, Java, Rust e PowerShell: leggere e scrivere JSON con le loro librerie.
---

## Python: leggere un testo con json.loads {#python-loads}
sintassi: json.loads(testo)
cosa: `json.loads` trasforma un testo JSON in valori Python: oggetti in `dict`, array in `list`, `true` e `null` in `True` e `None`. Per un file aperto c’è `json.load`.
cerca: python json loads load parse dict deserializzare testo stringa leggere
concetto: json.da-testo
livello: base
prova: esegui
vedi: py.json-file-leggi

```python
import json

testo = '{"nome": "Anna", "gruppi": ["Famiglia", "Amici"], "preferito": true}'
contatto = json.loads(testo)
print(contatto['nome'], contatto['gruppi'][1], contatto['preferito'])
```

```uscita
Anna Amici True
```

## Python: scrivere un JSON con json.dumps {#python-dumps}
sintassi: json.dumps(valore, indent=2, sort_keys=True)
cosa: `json.dumps` produce il testo JSON. `indent` lo rientra, `sort_keys=True` ordina le chiavi, così due esecuzioni danno lo stesso risultato. Per scrivere su un file c’è `json.dump`.
cerca: python json dumps dump serializzare indent sort_keys testo scrivere dizionario
concetto: json.in-testo
livello: base
prova: esegui
vedi: py.json-file-scrivi

Per un testo compatto passa `separators=(',', ':')`: il predefinito mette uno spazio dopo virgole e due punti.

```python
import json

contatto = {'nome': 'Anna', 'preferito': True, 'nota': None}
print(json.dumps(contatto))
print(json.dumps(contatto, indent=2, sort_keys=True))
```

```uscita
{"nome": "Anna", "preferito": true, "nota": null}
{
  "nome": "Anna",
  "nota": null,
  "preferito": true
}
```

## Python: lettere accentate con ensure_ascii {#python-ensure-ascii}
sintassi: json.dumps(valore, ensure_ascii=False)
cosa: Per impostazione predefinita `json.dumps` scrive ogni carattere non ASCII come `\uXXXX`. Con `ensure_ascii=False` le lettere accentate restano leggibili.
cerca: python ensure_ascii unicode accenti utf-8 escape u00e8 caratteri non ascii
livello: medio
prova: esegui

Se scrivi su un file, aprilo con `encoding='utf-8'`.

```python
import json

contatto = {'nome': 'Niccolò', 'citta': 'Forlì'}
print(json.dumps(contatto))
print(json.dumps(contatto, ensure_ascii=False))
```

## Python: scrivere date e Decimal con default {#python-default}
sintassi: json.dumps(valore, default=funzione)
cosa: `json.dumps` non sa scrivere `date`, `datetime` e `Decimal` e lancia `TypeError`. Il parametro `default` indica una funzione chiamata per i tipi sconosciuti.
cerca: python default datetime date decimal typeerror not json serializable convertire
livello: avanzato
prova: esegui
vedi: json.data-iso

Con `default=str` ottieni testo; per le date è meglio `lambda d: d.isoformat()`.

```python
import json
from datetime import date
from decimal import Decimal

dati = {'iscritta': date(2026, 1, 15), 'saldo': Decimal('12.50')}
print(json.dumps(dati, default=str))
```

```uscita
{"iscritta": "2026-01-15", "saldo": "12.50"}
```

## Python: gestire JSONDecodeError {#python-errore}
sintassi: except json.JSONDecodeError as errore
cosa: Un testo non valido fa lanciare `json.JSONDecodeError`. L’eccezione ha `msg`, `lineno`, `colno` e `pos`, utili per dire all’utente dove sta l’errore.
cerca: python jsondecodeerror valueerror errore parse riga colonna msg lineno expecting value
livello: base
prova: esegui
vedi: json.errore-parse

`JSONDecodeError` è una sottoclasse di `ValueError`.

```python
import json

try:
    json.loads("{'nome': 'Anna'}")
except json.JSONDecodeError as errore:
    print(errore.msg, errore.lineno, errore.colno)
```

```uscita
Expecting property name enclosed in double quotes 1 2
```

## Python: controllare e formattare da terminale {#python-tool}
sintassi: python -m json.tool [file]
cosa: Il modulo `json.tool` legge un JSON da file o dall’input, lo valida e lo stampa rientrato. Se il JSON non è valido esce con un errore.
cerca: python json.tool terminale formattare validare pretty print riga di comando pipe
livello: base
prova: esegui
ex: pl:formati/formati-leggere-validare#2
vedi: json.jq-punto

Con `--indent 2` cambi il rientro, con `--sort-keys` ordini le chiavi.

```bash
echo '{"nome":"Anna","gruppi":["Famiglia"]}' | python -m json.tool --indent 2
```

```uscita
{
  "nome": "Anna",
  "gruppi": [
    "Famiglia"
  ]
}
```

## C#: scrivere un JSON con Serialize {#csharp-serialize}
sintassi: JsonSerializer.Serialize(valore, opzioni)
cosa: `JsonSerializer.Serialize` scrive un oggetto come JSON. Con `JsonSerializerOptions` scegli il rientro (`WriteIndented`) e i nomi in camelCase.
cerca: csharp system.text.json serialize jsonserializeroptions writeindented camelcase record scrivere
concetto: json.in-testo
livello: base
prova: esegui
vedi: cs.json-salva-rileggi

In un programma a file singolo serve `#:property PublishAot=false`, altrimenti la riflessione è disattivata.

```csharp
#:property PublishAot=false
using System.Text.Json;

var opzioni = new JsonSerializerOptions
{
    WriteIndented = true,
    PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
};
var contatto = new Contatto("Anna", "anna@example.com");
Console.WriteLine(JsonSerializer.Serialize(contatto, opzioni));

record Contatto(string Nome, string Email);
```

```uscita
{
  "nome": "Anna",
  "email": "anna@example.com"
}
```

## C#: leggere un JSON in un tipo con Deserialize {#csharp-deserialize}
sintassi: JsonSerializer.Deserialize<Tipo>(testo, opzioni)
cosa: `Deserialize<T>` costruisce un oggetto del tipo indicato. Di serie i nomi devono coincidere maiuscola per maiuscola: `PropertyNameCaseInsensitive = true` li rende tolleranti.
cerca: csharp deserialize system.text.json record tipo leggere propertynamecaseinsensitive null
concetto: json.in-tipo
livello: base
prova: esegui
vedi: json.csharp-serialize, json.csharp-jsondocument

Il risultato può essere `null`: controllalo.

```csharp
#:property PublishAot=false
using System.Text.Json;

var testo = """{"nome":"Anna","email":"anna@example.com"}""";
var opzioni = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
var contatto = JsonSerializer.Deserialize<Contatto>(testo, opzioni);
Console.WriteLine(contatto?.Nome);

record Contatto(string Nome, string Email);
```

```uscita
Anna
```

## C#: leggere un campo senza tipo con JsonDocument {#csharp-jsondocument}
sintassi: JsonDocument.Parse(testo).RootElement.GetProperty("campo")
cosa: Quando non vuoi definire un tipo, `JsonDocument` permette di scendere nella struttura con `GetProperty` e l’indice degli array, e di leggere i valori con `GetString` e `GetInt32`.
cerca: csharp jsondocument jsonelement getproperty getstring getint32 dom campo annidato
concetto: json.leggi-campo
livello: avanzato
prova: esegui
vedi: json.csharp-deserialize

`GetProperty` lancia un’eccezione se il campo manca: usa `TryGetProperty` quando può mancare.

```csharp
using System.Text.Json;

using var documento = JsonDocument.Parse("""{"cliente":{"nome":"Anna","righe":[{"qta":2}]}}""");
var cliente = documento.RootElement.GetProperty("cliente");
Console.WriteLine(cliente.GetProperty("nome").GetString());
Console.WriteLine(cliente.GetProperty("righe")[0].GetProperty("qta").GetInt32());
```

```uscita
Anna
2
```

## Go: leggere un JSON senza struct {#go-any}
sintassi: var dati map[string]any; json.Unmarshal(testo, &dati)
cosa: Se la forma non è nota, decodifica in `map[string]any`. Gli oggetti diventano mappe, gli array `[]any` e tutti i numeri `float64`.
cerca: go unmarshal map any interface dinamico float64 json senza struct decodifica
concetto: json.da-testo
livello: medio
prova: esegui
vedi: go.json-unmarshal

Per i numeri interi grandi usa `decoder.UseNumber()` e perdi meno precisione.

```go
import (
	"encoding/json"
	"fmt"
)

var dati map[string]any
err := json.Unmarshal([]byte(`{"nome":"Anna","eta":31,"gruppi":["Famiglia"]}`), &dati)
fmt.Println(dati["nome"], dati["eta"], dati["gruppi"], err)
fmt.Printf("%T\n", dati["eta"])
```

```uscita
Anna 31 [Famiglia] <nil>
float64
```

## Go: rifiutare i campi sconosciuti {#go-sconosciuti}
sintassi: decoder.DisallowUnknownFields()
cosa: `json.Unmarshal` ignora le chiavi che la struct non conosce. Con un `Decoder` e `DisallowUnknownFields` ottieni invece un errore, utile per accorgerti di un refuso.
cerca: go decoder disallowunknownfields campi sconosciuti struct tag validazione severo errore
livello: avanzato
prova: esegui
vedi: go.json-unmarshal

```go
import (
	"encoding/json"
	"fmt"
	"strings"
)

type Contatto struct {
	Nome string `json:"nome"`
}

decoder := json.NewDecoder(strings.NewReader(`{"nome":"Anna","eta":31}`))
decoder.DisallowUnknownFields()
var c Contatto
fmt.Println(decoder.Decode(&c))
```

```uscita
json: unknown field "eta"
```

## Java: Jackson con ObjectMapper {#java-jackson}
sintassi: new ObjectMapper().readValue(testo, Tipo.class)
cosa: Il JDK non include una libreria JSON: il riferimento è Jackson. `readValue` legge il testo in un record o in una classe, `writeValueAsString` fa il percorso inverso.
cerca: java jackson objectmapper readvalue writevalueasstring record maven databind gson
concetto: json.in-tipo
livello: medio
prova: doc

Serve la dipendenza `com.fasterxml.jackson.core:jackson-databind`: non è nella libreria standard e qui l’esempio non viene eseguito.

```java
import com.fasterxml.jackson.databind.ObjectMapper;

record Contatto(String nome, String email) {}

void main() throws Exception {
    var mapper = new ObjectMapper();
    var testo = """
        {"nome": "Anna", "email": "anna@example.com"}
        """;
    Contatto c = mapper.readValue(testo, Contatto.class);
    System.out.println(c.nome());
    System.out.println(mapper.writeValueAsString(c));
}
```

```uscita
Anna
{"nome":"Anna","email":"anna@example.com"}
```

## Rust: serde_json con Value e json! {#rust-serde-json}
sintassi: serde_json::from_str::<Value>(testo) · json!({ … })
cosa: Il crate `serde_json` legge un testo in un `Value` navigabile con le parentesi quadre e costruisce JSON con la macro `json!`. Le chiavi escono in ordine alfabetico.
cerca: rust serde_json value from_str json macro cargo crate parse serde
concetto: json.da-testo
livello: medio
prova: esegui
vedi: rust.rete-reqwest-json

Serve `serde_json` in `Cargo.toml`. Per mantenere l’ordine di scrittura attiva la funzione `preserve_order`.

```rust
use serde_json::{Value, json};

let testo = r#"{"nome": "Anna", "eta": 31}"#;
let contatto: Value = serde_json::from_str(testo).unwrap();
println!("{}", contatto["nome"].as_str().unwrap());
let nuovo = json!({ "nome": "Marco", "gruppi": ["Lavoro"] });
println!("{nuovo}");
```

```uscita
Anna
{"gruppi":["Lavoro"],"nome":"Marco"}
```

## PowerShell: leggere in una hashtable {#ps-hashtable}
sintassi: ConvertFrom-Json -AsHashtable
cosa: Di serie `ConvertFrom-Json` crea oggetti personalizzati. Con `-AsHashtable` ottieni una tabella di chiavi, più comoda quando i nomi non sono identificatori validi o devi controllare una chiave.
cerca: powershell convertfrom-json ashtable hashtable chiavi containskey dizionario
livello: medio
prova: esegui
vedi: ps.da-json

```powershell
$testo = '{"nome": "Anna", "eta": 31}'
$dati = $testo | ConvertFrom-Json -AsHashtable
$dati['nome']
$dati.ContainsKey('eta')
$dati['eta'] + 1
```

```uscita
Anna
True
32
```

## PowerShell: array con un solo elemento {#ps-array-singolo}
sintassi: ConvertTo-Json -InputObject $array
cosa: Con la pipeline un array di un solo elemento viene srotolato e `ConvertTo-Json` scrive il valore senza le quadre. Passa l’array con `-InputObject` per mantenerle.
cerca: powershell convertto-json inputobject array singolo pipeline quadre srotolato un elemento
livello: medio
prova: esegui
vedi: ps.in-json

Chi legge si aspetta un array: un JSON che cambia forma con un solo elemento causa errori difficili da trovare.

```powershell
$gruppi = @('Famiglia')
$gruppi | ConvertTo-Json -Compress
ConvertTo-Json -InputObject $gruppi -Compress
```

```uscita
"Famiglia"
["Famiglia"]
```
