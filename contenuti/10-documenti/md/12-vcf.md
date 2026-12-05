---
argomento: vcf
titolo: Rubrica in formato vCard (.vcf)
intro: Leggere e creare schede vCard, il formato con cui telefoni e programmi di posta scambiano i contatti. vobject in Python; negli altri linguaggi il formato a righe si legge con poche istruzioni. Sul file `contatti.vcf` della rubrica.
---

## Leggere i contatti di un file .vcf con vobject {#py-vcf-leggi}
sintassi: vobject.readComponents(testo) · scheda.fn.value · scheda.tel.value · scheda.n.value.family
cosa: `readComponents` restituisce una scheda per ogni `BEGIN:VCARD`. Ogni campo è un attributo in minuscolo (`fn`, `tel`, `email`, `bday`) con il valore in `value`; il nome (`n`) ha `family` e `given`.
cerca: vobject readComponents vCard vcf leggere contatti rubrica tel email bday python importare
concetto: formato.vcard-leggi
livello: base
vedi: md.js-vcf-leggi, md.cs-vcf-leggi, md.py-vcf-crea, md.py-vcf-in-csv

Se un campo manca (`scheda.email` non esiste) si ottiene `AttributeError`: usa `scheda.contents.get('email')`.

```python
import vobject

with open('contatti.vcf', encoding='utf-8') as f:
    schede = list(vobject.readComponents(f.read()))
anna = schede[0]
print(len(schede), anna.fn.value, anna.tel.value, anna.email.value)
print(anna.n.value.family, anna.n.value.given, anna.adr.value.city, anna.bday.value)
```

```uscita
8 Anna Bianchi 333 000 0101 anna@example.com
Bianchi Anna Roma 1990-05-12
```

## Creare una scheda vCard con vobject {#py-vcf-crea}
sintassi: vobject.vCard() · scheda.add('campo').value = valore · scheda.serialize()
cosa: `vCard()` crea una scheda vuota; `add` aggiunge un campo e se ne imposta `value`. Il nome si dà con `vobject.vcard.Name`. `serialize()` restituisce il testo, con la riga `VERSION:3.0`.
cerca: vobject vCard add serialize creare scheda contatto vcf scrivere telefono email python
concetto: formato.vcard-crea
livello: base
vedi: md.py-vcf-leggi, md.r-rubrica-vcard

```python
import vobject

scheda = vobject.vCard()
scheda.add('n').value = vobject.vcard.Name(family='Bianchi', given='Anna')
scheda.add('fn').value = 'Anna Bianchi'
telefono = scheda.add('tel')
telefono.value = '333 000 0101'
telefono.type_param = 'CELL'
scheda.add('email').value = 'anna@example.com'
print(scheda.serialize().replace('\r\n', '\n'))
```

```uscita
BEGIN:VCARD
VERSION:3.0
EMAIL:anna@example.com
FN:Anna Bianchi
N:Bianchi;Anna;;;
TEL;TYPE=CELL:333 000 0101
END:VCARD

```

## Leggere un file .vcf con JavaScript senza libreria {#js-vcf-leggi}
sintassi: testo.replace(/\r?\n[ \t]/g, '') · riga.indexOf(':') · riga.slice(0, i).split(';')[0]
cosa: Un `.vcf` è testo a righe `NOME;parametri:valore`. Si uniscono le righe spezzate (che iniziano con uno spazio), si divide per scheda e per ogni riga si separa il nome del campo dal valore.
cerca: vcf vcard leggere javascript node senza libreria parsing split righe contatti rubrica
concetto: formato.vcard-leggi
livello: medio
vedi: md.py-vcf-leggi

Limiti: un campo ripetuto (due `TEL`) sovrascrive il precedente, i parametri (`TYPE=CELL`) e i caratteri protetti (`\,` `\n`) non vengono interpretati, i valori composti restano interi (`N:Bianchi;Anna`). Per un uso serio serve una libreria; per estrarre nomi e numeri di un file semplice è sufficiente questo.

```js
import { readFileSync } from 'node:fs'

const testo = readFileSync('contatti.vcf', 'utf8').replace(/\r?\n[ \t]/g, '')
const schede = testo.split('BEGIN:VCARD').slice(1).map((blocco) => {
  const campi = {}
  for (const riga of blocco.split(/\r?\n/)) {
    const i = riga.indexOf(':')
    if (i > 0 && !riga.startsWith('END')) campi[riga.slice(0, i).split(';')[0]] = riga.slice(i + 1)
  }
  return campi
})
console.log(schede.length, schede[0].FN, schede[0].TEL, schede[0].EMAIL)
```

```uscita
8 Anna Bianchi 333 000 0101 anna@example.com
```

## Leggere un file .vcf con C# senza libreria {#cs-vcf-leggi}
sintassi: File.ReadAllLines(file) · riga.IndexOf(':') · riga[..i].Split(';')[0]
cosa: Si scorrono le righe: `BEGIN:VCARD` apre un dizionario nuovo, ogni altra riga con i due punti aggiunge un campo all’ultima scheda. Il nome del campo è la parte prima del primo `;` o `:`.
cerca: vcf vcard leggere csharp dotnet senza libreria ReadAllLines Dictionary righe contatti
concetto: formato.vcard-leggi
livello: medio
vedi: md.py-vcf-leggi

Parser minimo: un campo ripetuto sovrascrive il precedente, le righe spezzate (che iniziano con uno spazio) non vengono riunite e i parametri (`TYPE=CELL`) si perdono. Per file veri usa una libreria.

```csharp
var schede = new List<Dictionary<string, string>>();
foreach (var riga in File.ReadAllLines("contatti.vcf"))
{
    var i = riga.IndexOf(':');
    if (riga == "BEGIN:VCARD") schede.Add(new());
    else if (i > 0 && riga != "END:VCARD") schede[^1][riga[..i].Split(';')[0]] = riga[(i + 1)..];
}
Console.WriteLine($"{schede.Count} {schede[0]["FN"]} {schede[0]["TEL"]} {schede[0]["EMAIL"]}");
```

```uscita
8 Anna Bianchi 333 000 0101 anna@example.com
```

## Leggere un file .vcf con Java senza libreria {#java-vcf-leggi}
sintassi: Files.readAllLines(Path.of(file)) · riga.indexOf(':') · riga.substring(0, i).split(";")[0]
cosa: Si legge il file riga per riga: `BEGIN:VCARD` aggiunge una mappa alla lista, le altre righe con i due punti riempiono l’ultima mappa. Il nome del campo è la parte prima del primo `;`.
cerca: vcf vcard leggere java senza libreria readAllLines HashMap righe contatti rubrica
concetto: formato.vcard-leggi
livello: medio
da: Java 21
vedi: md.py-vcf-leggi

Parser minimo: un campo ripetuto sovrascrive il precedente, le righe spezzate non vengono riunite e i parametri (`TYPE=CELL`) si perdono. Per file veri usa una libreria.

```java
import java.nio.file.*;
import java.util.*;

var schede = new ArrayList<Map<String, String>>();
for (var riga : Files.readAllLines(Path.of("contatti.vcf"))) {
    int i = riga.indexOf(':');
    if (riga.equals("BEGIN:VCARD")) schede.add(new HashMap<>());
    else if (i > 0 && !riga.equals("END:VCARD")) schede.getLast().put(riga.substring(0, i).split(";")[0], riga.substring(i + 1));
}
System.out.println(schede.size() + " " + schede.get(0).get("FN") + " " + schede.get(0).get("TEL"));
```

```uscita
8 Anna Bianchi 333 000 0101
```

## Leggere un file .vcf con Rust senza libreria {#rust-vcf-leggi}
sintassi: testo.split("BEGIN:VCARD") · riga.split_once(':') · chiave.split(';').next()
cosa: Si divide il testo per scheda, poi ogni riga si separa in nome e valore con `split_once(':')`. Il nome del campo è la parte prima del primo `;`; le schede diventano `HashMap`.
cerca: vcf vcard leggere rust senza libreria split_once HashMap righe contatti rubrica
concetto: formato.vcard-leggi
livello: medio
vedi: md.py-vcf-leggi

Parser minimo: un campo ripetuto sovrascrive il precedente, le righe spezzate non vengono riunite e i parametri (`TYPE=CELL`) si perdono. Per file veri usa una libreria.

```rust
use std::collections::HashMap;

let testo = std::fs::read_to_string("contatti.vcf")?;
let schede: Vec<HashMap<&str, &str>> = testo
    .split("BEGIN:VCARD")
    .skip(1)
    .map(|blocco| {
        let righe = blocco.lines().filter_map(|riga| riga.split_once(':'));
        righe.map(|(chiave, valore)| (chiave.split(';').next().unwrap(), valore)).collect()
    })
    .collect();
println!("{} {} {}", schede.len(), schede[0]["FN"], schede[0]["TEL"]);
```

```uscita
8 Anna Bianchi 333 000 0101
```

## Leggere un file .vcf con Go senza libreria {#go-vcf-leggi}
sintassi: strings.SplitSeq(testo, "\r\n") · strings.Cut(riga, ":") · strings.Split(chiave, ";")[0]
cosa: `SplitSeq` scorre le righe del file; `strings.Cut` separa nome e valore al primo due punti. `BEGIN:VCARD` aggiunge una mappa alla slice, le altre righe riempiono l’ultima.
cerca: vcf vcard leggere go senza libreria SplitSeq strings.Cut mappa righe contatti
concetto: formato.vcard-leggi
livello: medio
da: Go 1.24
vedi: md.py-vcf-leggi

Parser minimo: divide solo su `\r\n` (come il file di esempio), un campo ripetuto sovrascrive il precedente e i parametri (`TYPE=CELL`) si perdono. Per file veri usa una libreria.

```go
import "fmt"
import "os"
import "strings"

dati, _ := os.ReadFile("contatti.vcf")
var schede []map[string]string
for riga := range strings.SplitSeq(string(dati), "\r\n") {
	chiave, valore, trovato := strings.Cut(riga, ":")
	if chiave == "BEGIN" {
		schede = append(schede, map[string]string{})
	} else if trovato && chiave != "END" {
		schede[len(schede)-1][strings.Split(chiave, ";")[0]] = valore
	}
}
fmt.Println(len(schede), schede[0]["FN"], schede[0]["TEL"])
```

```uscita
8 Anna Bianchi 333 000 0101
```

## Convertire un file .vcf in CSV {#py-vcf-in-csv}
sintassi: vobject.readComponents(testo) · scheda.contents.get('email') · csv.writer(file).writerow(riga)
cosa: Ogni scheda diventa una riga: nome, cognome, telefono ed email. Per i campi che possono mancare si usa `scheda.contents.get('campo')`, che dà `None` invece di un errore.
cerca: vcf csv convertire esportare rubrica contatti excel fogli vcard tabella telefono
livello: medio
vedi: md.py-vcf-leggi, md.r-rubrica-vcard

Per aprire il file in Excel italiano scrivilo con `delimiter=';'` e `encoding='utf-8-sig'`. Una scheda con due telefoni dà solo il primo.

```python
import csv
from pathlib import Path

import vobject

with open('contatti.vcf', encoding='utf-8') as f:
    schede = list(vobject.readComponents(f.read()))
with open('rubrica-vcf.csv', 'w', encoding='utf-8', newline='') as f:
    scrittore = csv.writer(f)
    scrittore.writerow(['nome', 'cognome', 'telefono', 'email'])
    for s in schede:
        email = s.contents.get('email')
        scrittore.writerow([s.n.value.given, s.n.value.family, s.tel.value, email[0].value if email else ''])
righe = Path('rubrica-vcf.csv').read_text(encoding='utf-8').splitlines()
print(len(righe) - 1, righe[1], righe[-1], sep=' | ')
```

```uscita
8 | Anna,Bianchi,333 000 0101,anna@example.com | Davide,Marini,333 000 0108,
```
