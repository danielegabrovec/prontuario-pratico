---
argomento: file
titolo: File e cartelle
intro: Lavori ripetitivi sui file risolti con un programma: da CSV a report JSON, log da unire, file enormi, cartelle da ordinare, confrontare, misurare e archiviare.
---

## Node: da un file CSV a un report JSON {#file-csv-report-js}
tipo: ricetta
cosa: Leggere un CSV con campi fra virgolette, controllare ogni riga, raggruppare per città e scrivere il riepilogo in un file JSON, segnalando le righe scartate.
cerca: csv parser virgolette raggruppare report json righe scartate validazione readFile writeFile
livello: base
vedi: node.csv-leggi, node.file-json-scrivi, js.raggruppa-per-campo

Un CSV non si divide con `split(',')`: un campo fra virgolette può contenere virgole, virgolette raddoppiate e perfino a capo. Il piccolo lettore qui sotto li gestisce tutti.

### 1. Leggere il CSV rispettando le virgolette
cosa: Si scorre carattere per carattere ricordando se si è dentro un campo fra virgolette; `""` dentro le virgolette vale una virgoletta.

```js
if (dentro) {
  if (c === '"' && testo[i + 1] === '"') { campo += '"'; i++ }
  else if (c === '"') dentro = false
  else campo += c
} else if (c === '"') dentro = true
else if (c === separatore) { riga.push(campo); campo = '' }
```

### 2. Trasformare le righe in oggetti
cosa: La prima riga dà i nomi delle colonne; ogni riga successiva diventa un oggetto con quelle chiavi.

```js
const [intestazione, ...dati] = righe
return dati.map((valori) => Object.fromEntries(intestazione.map((nome, j) => [nome, valori[j] ?? ''])))
```

### 3. Controllare i valori
cosa: Una riga sbagliata non ferma tutto: finisce fra le scartate con il suo numero di riga (l’intestazione è la riga 1).

```js
const minuti = Number(contatto.minuti)
if (contatto.minuti === '' || !Number.isInteger(minuti)) {
  scartate.push({ riga: i + 2, motivo: `minuti non validi «${contatto.minuti}»` })
  continue
}
```

### 4. Raggruppare e ordinare
cosa: Una `Map` per città accumula conteggio e minuti; poi si ordina per minuti decrescenti.

```js
const voce = perCitta.get(citta) ?? { citta, contatti: 0, minuti: 0 }
voce.contatti++
voce.minuti += minuti
perCitta.set(citta, voce)
```

### 5. Scrivere il report
cosa: `JSON.stringify` con rientro di 2 spazi rende il file leggibile anche a occhio.

```js
await writeFile('report.json', JSON.stringify(report, null, 2))
```

### Completo

```text prepara
file: contatti.csv
nome,cognome,citta,gruppo,minuti,note
Anna,Bianchi,Roma,Famiglia,19,
Marco,Conti,Milano,Lavoro,22,
Giulia,Amato,Torino,Amici,25,
Luca,Ferri,Milano,Lavoro,9,
Sara,Bruni,,Amici,0,
Paolo,Galli,Napoli,Famiglia,3,
Elena,Costa,Bologna,Amici,n.d.,
Davide,Marini,Roma,,0,"Ufficio: via Roma 1, ""scala B"""
```

```js
import { readFile, writeFile } from 'node:fs/promises'

function leggiCsv(testo, separatore = ',') {
  if (testo.charCodeAt(0) === 0xfeff) testo = testo.slice(1) // BOM messo da Excel
  const righe = []
  let riga = [], campo = '', dentro = false
  for (let i = 0; i < testo.length; i++) {
    const c = testo[i]
    if (dentro) {
      if (c === '"' && testo[i + 1] === '"') { campo += '"'; i++ }
      else if (c === '"') dentro = false
      else campo += c
    } else if (c === '"') dentro = true
    else if (c === separatore) { riga.push(campo); campo = '' }
    else if (c === '\n') { riga.push(campo); righe.push(riga); riga = []; campo = '' }
    else if (c !== '\r') campo += c
  }
  if (campo || riga.length) { riga.push(campo); righe.push(riga) }
  const [intestazione, ...dati] = righe
  return dati.map((valori) => Object.fromEntries(intestazione.map((nome, j) => [nome, valori[j] ?? ''])))
}

function creaReport(contatti) {
  const perCitta = new Map()
  const scartate = []
  let validi = 0, totale = 0
  contatti.forEach((contatto, i) => {
    const minuti = Number(contatto.minuti)
    if (contatto.minuti === '' || !Number.isInteger(minuti)) {
      scartate.push({ riga: i + 2, motivo: `minuti non validi «${contatto.minuti}»` })
      return
    }
    const citta = contatto.citta || '(nessuna)'
    const voce = perCitta.get(citta) ?? { citta, contatti: 0, minuti: 0 }
    voce.contatti++
    voce.minuti += minuti
    perCitta.set(citta, voce)
    validi++
    totale += minuti
  })
  const citta = [...perCitta.values()].sort((a, b) => b.minuti - a.minuti || a.citta.localeCompare(b.citta))
  return { contatti: validi, minuti: totale, perCitta: citta, scartate }
}

const contatti = leggiCsv(await readFile('contatti.csv', 'utf8'))
console.log(`Lette ${contatti.length} righe`)
console.log('Nota di Davide:', contatti.at(-1).note)

const report = creaReport(contatti)
await writeFile('report.json', JSON.stringify(report, null, 2))

const riletto = JSON.parse(await readFile('report.json', 'utf8'))
console.log(`Validi: ${riletto.contatti}, minuti: ${riletto.minuti}`)
for (const c of riletto.perCitta) console.log(`  ${c.citta}: ${c.contatti} contatti, ${c.minuti} minuti`)
for (const s of riletto.scartate) console.log(`Scartata la riga ${s.riga}: ${s.motivo}`)
```

```uscita
Lette 8 righe
Nota di Davide: Ufficio: via Roma 1, "scala B"
Validi: 7, minuti: 78
  Milano: 2 contatti, 31 minuti
  Torino: 1 contatti, 25 minuti
  Roma: 2 contatti, 19 minuti
  Napoli: 1 contatti, 3 minuti
  (nessuna): 1 contatti, 0 minuti
Scartata la riga 8: minuti non validi «n.d.»
```

## Python: da un file CSV a un report JSON {#file-csv-report-py}
tipo: ricetta
cosa: Lo stesso report in Python con la libreria standard: `csv.DictReader` per leggere, un dizionario di accumulo per raggruppare, `json.dump` per scrivere.
cerca: csv DictReader defaultdict json dump raggruppare report utf-8-sig newline righe scartate
livello: base
vedi: py.csv-leggi, py.json-file-scrivi, py.ricetta-csv-dizionari

Apri i CSV con `newline=""`: è il modulo `csv` a gestire gli a capo, anche quelli dentro un campo fra virgolette. Con `encoding="utf-8-sig"` il BOM che aggiunge Excel sparisce da solo.

### 1. Leggere le righe come dizionari
cosa: `DictReader` usa la prima riga come intestazione e gestisce virgolette e separatori dentro i campi.

```python
with open("contatti.csv", newline="", encoding="utf-8-sig") as f:
    contatti = list(csv.DictReader(f))
```

### 2. Scartare le righe non valide
cosa: `str.isdigit` controlla che i minuti siano un intero; `enumerate(…, start=2)` dà il numero di riga vero.

```python
for numero, contatto in enumerate(contatti, start=2):
    if not contatto["minuti"].isdigit():
        scartate.append({"riga": numero, "motivo": f"minuti non validi «{contatto['minuti']}»"})
        continue
```

### 3. Accumulare per città
cosa: `defaultdict` crea al volo la voce di una città nuova.

```python
per_citta = defaultdict(lambda: {"contatti": 0, "minuti": 0})
voce = per_citta[contatto["citta"] or "(nessuna)"]
voce["contatti"] += 1
voce["minuti"] += int(contatto["minuti"])
```

### 4. Scrivere il JSON
cosa: `ensure_ascii=False` lascia le lettere accentate così come sono, invece di trasformarle in codici.

```python
with open("report.json", "w", encoding="utf-8") as f:
    json.dump(report, f, ensure_ascii=False, indent=2)
```

### Completo

```text prepara
file: contatti.csv
nome,cognome,citta,gruppo,minuti,note
Anna,Bianchi,Roma,Famiglia,19,
Marco,Conti,Milano,Lavoro,22,
Giulia,Amato,Torino,Amici,25,
Luca,Ferri,Milano,Lavoro,9,
Sara,Bruni,,Amici,0,
Paolo,Galli,Napoli,Famiglia,3,
Elena,Costa,Bologna,Amici,n.d.,
Davide,Marini,Roma,,0,"Ufficio: via Roma 1, ""scala B"""
```

```python
import csv
import json
from collections import defaultdict


def crea_report(contatti):
    per_citta = defaultdict(lambda: {"contatti": 0, "minuti": 0})
    scartate = []
    for numero, contatto in enumerate(contatti, start=2):
        if not contatto["minuti"].isdigit():
            scartate.append({"riga": numero, "motivo": f"minuti non validi «{contatto['minuti']}»"})
            continue
        voce = per_citta[contatto["citta"] or "(nessuna)"]
        voce["contatti"] += 1
        voce["minuti"] += int(contatto["minuti"])
    citta = sorted(
        ({"citta": nome, **valori} for nome, valori in per_citta.items()),
        key=lambda c: (-c["minuti"], c["citta"]),
    )
    return {
        "contatti": sum(c["contatti"] for c in citta),
        "minuti": sum(c["minuti"] for c in citta),
        "perCitta": citta,
        "scartate": scartate,
    }


with open("contatti.csv", newline="", encoding="utf-8-sig") as f:
    contatti = list(csv.DictReader(f))
print(f"Lette {len(contatti)} righe")
print("Nota di Davide:", contatti[-1]["note"])

with open("report.json", "w", encoding="utf-8") as f:
    json.dump(crea_report(contatti), f, ensure_ascii=False, indent=2)

with open("report.json", encoding="utf-8") as f:
    riletto = json.load(f)
print(f"Validi: {riletto['contatti']}, minuti: {riletto['minuti']}")
for c in riletto["perCitta"]:
    print(f"  {c['citta']}: {c['contatti']} contatti, {c['minuti']} minuti")
for s in riletto["scartate"]:
    print(f"Scartata la riga {s['riga']}: {s['motivo']}")
```

```uscita
Lette 8 righe
Nota di Davide: Ufficio: via Roma 1, "scala B"
Validi: 7, minuti: 78
  Milano: 2 contatti, 31 minuti
  Torino: 1 contatti, 25 minuti
  Roma: 2 contatti, 19 minuti
  Napoli: 1 contatti, 3 minuti
  (nessuna): 1 contatti, 0 minuti
Scartata la riga 8: minuti non validi «n.d.»
```

## C#: da un file CSV a un report JSON {#file-csv-report-cs}
tipo: ricetta
cosa: Lo stesso report in C#: `TextFieldParser` legge il CSV con le virgolette, LINQ raggruppa e ordina, `System.Text.Json` scrive il file.
cerca: TextFieldParser Microsoft.VisualBasic.FileIO csv linq GroupBy JsonSerializer report record
livello: base
vedi: cs.linq-groupby, cs.file-json, cs.file-leggi-righe-pigro

`TextFieldParser` sta nello spazio dei nomi `Microsoft.VisualBasic.FileIO` ma fa parte di .NET per tutti i linguaggi: nessun pacchetto da aggiungere.

### 1. Configurare il lettore
cosa: Si indicano il separatore e che i campi possono stare fra virgolette.

```csharp
using var lettore = new TextFieldParser("contatti.csv");
lettore.SetDelimiters(",");
lettore.HasFieldsEnclosedInQuotes = true;
```

### 2. Leggere riga per riga
cosa: `ReadFields` restituisce i campi della riga successiva; `LineNumber` dice a che punto del file si è arrivati.

```csharp
var intestazione = lettore.ReadFields()!;
while (!lettore.EndOfData)
{
    var numero = lettore.LineNumber;
    var campi = lettore.ReadFields()!;
}
```

### 3. Raggruppare con LINQ
cosa: `GroupBy` per città, poi un oggetto per gruppo con conteggio e somma; `OrderByDescending` e `ThenBy` danno l’ordine.

```csharp
var perCitta = validi
    .GroupBy(c => c.Citta)
    .Select(g => new VoceCitta(g.Key, g.Count(), g.Sum(c => c.Minuti)))
    .OrderByDescending(v => v.Minuti).ThenBy(v => v.Citta)
    .ToList();
```

### 4. Scrivere il JSON
cosa: `JsonNamingPolicy.CamelCase` dà `perCitta` invece di `PerCitta`; l’encoder rilassato lascia accenti e virgolette leggibili.

```csharp
var opzioni = new JsonSerializerOptions
{
    WriteIndented = true,
    PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
    Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
};
```

### Completo

```text prepara
file: contatti.csv
nome,cognome,citta,gruppo,minuti,note
Anna,Bianchi,Roma,Famiglia,19,
Marco,Conti,Milano,Lavoro,22,
Giulia,Amato,Torino,Amici,25,
Luca,Ferri,Milano,Lavoro,9,
Sara,Bruni,,Amici,0,
Paolo,Galli,Napoli,Famiglia,3,
Elena,Costa,Bologna,Amici,n.d.,
Davide,Marini,Roma,,0,"Ufficio: via Roma 1, ""scala B"""
```

```csharp
#:property PublishAot=false

using System.Text.Encodings.Web;
using System.Text.Json;
using Microsoft.VisualBasic.FileIO;

var validi = new List<Riga>();
var scartate = new List<Scartata>();
string ultimaNota = "";
using (var lettore = new TextFieldParser("contatti.csv"))
{
    lettore.SetDelimiters(",");
    lettore.HasFieldsEnclosedInQuotes = true;
    var intestazione = lettore.ReadFields()!;
    int Colonna(string nome) => Array.IndexOf(intestazione, nome);
    while (!lettore.EndOfData)
    {
        var numero = lettore.LineNumber;
        var campi = lettore.ReadFields()!;
        ultimaNota = campi[Colonna("note")];
        var testo = campi[Colonna("minuti")];
        if (!int.TryParse(testo, out var minuti))
        {
            scartate.Add(new Scartata(numero, $"minuti non validi «{testo}»"));
            continue;
        }
        var citta = campi[Colonna("citta")];
        validi.Add(new Riga(citta == "" ? "(nessuna)" : citta, minuti));
    }
}
Console.WriteLine($"Lette {validi.Count + scartate.Count} righe");
Console.WriteLine($"Nota di Davide: {ultimaNota}");

var report = new Report(
    validi.Count,
    validi.Sum(c => c.Minuti),
    validi.GroupBy(c => c.Citta)
        .Select(g => new VoceCitta(g.Key, g.Count(), g.Sum(c => c.Minuti)))
        .OrderByDescending(v => v.Minuti).ThenBy(v => v.Citta, StringComparer.Ordinal)
        .ToList(),
    scartate);

var opzioni = new JsonSerializerOptions
{
    WriteIndented = true,
    PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
    Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
};
File.WriteAllText("report.json", JsonSerializer.Serialize(report, opzioni));

var riletto = JsonSerializer.Deserialize<Report>(File.ReadAllText("report.json"), opzioni)!;
Console.WriteLine($"Validi: {riletto.Contatti}, minuti: {riletto.Minuti}");
foreach (var c in riletto.PerCitta)
    Console.WriteLine($"  {c.Citta}: {c.Contatti} contatti, {c.Minuti} minuti");
foreach (var s in riletto.Scartate)
    Console.WriteLine($"Scartata la riga {s.Riga}: {s.Motivo}");

record Riga(string Citta, int Minuti);
record VoceCitta(string Citta, int Contatti, int Minuti);
record Scartata(long Riga, string Motivo);
record Report(int Contatti, int Minuti, List<VoceCitta> PerCitta, List<Scartata> Scartate);
```

```uscita
Lette 8 righe
Nota di Davide: Ufficio: via Roma 1, "scala B"
Validi: 7, minuti: 78
  Milano: 2 contatti, 31 minuti
  Torino: 1 contatti, 25 minuti
  Roma: 2 contatti, 19 minuti
  Napoli: 1 contatti, 3 minuti
  (nessuna): 1 contatti, 0 minuti
Scartata la riga 8: minuti non validi «n.d.»
```

## Python: unire più file di log in ordine di tempo {#file-unisci-log}
tipo: ricetta
cosa: Fondere i log di più programmi in un’unica cronologia, senza caricarli in memoria, tenendo insieme i messaggi su più righe e filtrando per livello.
cerca: log merge heapq.merge cronologia timestamp livello warning error traceback generatore
livello: medio
vedi: py.heapq-minimi, py.file-righe, algoritmi.puntatori-unisci-ordinati

`heapq.merge` legge un file alla volta solo quanto serve: funziona con log da gigabyte, a patto che ogni file sia già in ordine di tempo (come lo sono quasi sempre i log).

### 1. Leggere un log come sequenza di voci
cosa: Una riga che non inizia con una data continua la voce precedente (per esempio le righe di un errore con traccia).

```python
for riga in f:
    if INIZIO.match(riga):
        if voce:
            yield voce
        voce = [riga[:19], sorgente, riga.rstrip("\n")]
    elif voce:
        voce[2] += "\n    " + riga.strip()
```

### 2. Fondere in ordine
cosa: `heapq.merge` riceve più sequenze già ordinate e ne produce una sola ordinata, con `key` sulla data.

```python
unite = heapq.merge(*(voci(p) for p in percorsi), key=lambda v: v[0])
```

### 3. Filtrare per livello
cosa: Un dizionario dà un numero a ogni livello; si tengono le voci sopra la soglia.

```python
LIVELLI = {"DEBUG": 10, "INFO": 20, "WARNING": 30, "ERROR": 40}
importanti = (v for v in unite if LIVELLI[v[2].split()[1]] >= soglia)
```

### 4. Scrivere il risultato
cosa: Ogni voce porta il nome del file da cui viene, così nel log unito si capisce chi ha scritto cosa.

```python
for data, sorgente, testo in importanti:
    uscita.write(f"[{sorgente}] {testo}\n")
```

### Completo

```python
import heapq
import re
from pathlib import Path

INIZIO = re.compile(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2} ")
LIVELLI = {"DEBUG": 10, "INFO": 20, "WARNING": 30, "ERROR": 40}

LOG = {
    "web.log": """2027-05-03T10:00:01 INFO richiesta GET /contatti
2027-05-03T10:00:05 WARNING risposta lenta: 1200 ms
2027-05-03T10:00:09 INFO richiesta POST /contatti
""",
    "db.log": """2027-05-03T10:00:02 DEBUG connessione aperta
2027-05-03T10:00:08 ERROR inserimento fallito
Traceback (most recent call last):
  sqlite3.IntegrityError: UNIQUE constraint failed: contatti.email
2027-05-03T10:00:10 INFO connessione chiusa
""",
    "worker.log": """2027-05-03T10:00:03 INFO backup avviato
2027-05-03T10:00:07 INFO backup finito
""",
}
for nome, testo in LOG.items():
    Path(nome).write_text(testo, encoding="utf-8")


def voci(percorso):
    sorgente = Path(percorso).stem
    voce = None
    with open(percorso, encoding="utf-8") as f:
        for riga in f:
            if INIZIO.match(riga):
                if voce:
                    yield tuple(voce)
                voce = [riga[:19], sorgente, riga.rstrip("\n")]
            elif voce:
                voce[2] += "\n    " + riga.strip()
    if voce:
        yield tuple(voce)


def unisci(percorsi, destinazione, livello="DEBUG"):
    soglia = LIVELLI[livello]
    unite = heapq.merge(*(voci(p) for p in percorsi), key=lambda v: v[0])
    scritte = 0
    with open(destinazione, "w", encoding="utf-8") as uscita:
        for _, sorgente, testo in unite:
            if LIVELLI[testo.split()[1]] >= soglia:
                uscita.write(f"[{sorgente:>6}] {testo}\n")
                scritte += 1
    return scritte


print("Tutto:", unisci(sorted(LOG), "tutto.log"), "voci")
print(Path("tutto.log").read_text(encoding="utf-8"), end="")
print("Solo i problemi:", unisci(sorted(LOG), "problemi.log", livello="WARNING"), "voci")
print(Path("problemi.log").read_text(encoding="utf-8"), end="")
```

```uscita
Tutto: 8 voci
[   web] 2027-05-03T10:00:01 INFO richiesta GET /contatti
[    db] 2027-05-03T10:00:02 DEBUG connessione aperta
[worker] 2027-05-03T10:00:03 INFO backup avviato
[   web] 2027-05-03T10:00:05 WARNING risposta lenta: 1200 ms
[worker] 2027-05-03T10:00:07 INFO backup finito
[    db] 2027-05-03T10:00:08 ERROR inserimento fallito
    Traceback (most recent call last):
    sqlite3.IntegrityError: UNIQUE constraint failed: contatti.email
[   web] 2027-05-03T10:00:09 INFO richiesta POST /contatti
[    db] 2027-05-03T10:00:10 INFO connessione chiusa
Solo i problemi: 2 voci
[   web] 2027-05-03T10:00:05 WARNING risposta lenta: 1200 ms
[    db] 2027-05-03T10:00:08 ERROR inserimento fallito
    Traceback (most recent call last):
    sqlite3.IntegrityError: UNIQUE constraint failed: contatti.email
```

## Node: elaborare un file grande riga per riga {#file-grande-righe}
tipo: ricetta
cosa: Leggere un file da milioni di righe con uno stream e `readline`, tenendo in memoria solo i totali; generarlo rispettando la pressione dello stream.
cerca: stream readline createReadStream for await memoria file enorme drain createWriteStream backpressure
livello: medio
vedi: node.readline-righe, node.stream-drain, node.stream-scrivi-file

`readFile` carica tutto il file in memoria e con qualche gigabyte il programma si ferma. Con lo stream la memoria usata resta la stessa per file da 1 MB o da 10 GB.

### 1. Scrivere molte righe senza riempire la memoria
cosa: `write` restituisce `false` quando il buffer è pieno: si aspetta l’evento `drain` prima di continuare.

```js
for (let i = 0; i < quante; i++) {
  if (!uscita.write(riga(i))) await once(uscita, 'drain')
}
uscita.end()
await finished(uscita)
```

### 2. Aprire il file come stream di righe
cosa: `readline` spezza il flusso di byte in righe; `crlfDelay: Infinity` tratta `\r\n` come un solo a capo.

```js
const righe = createInterface({ input: createReadStream('chiamate.csv'), crlfDelay: Infinity })
```

### 3. Scorrere con for await
cosa: Ogni giro riceve una riga; i dati letti finora vengono liberati man mano.

```js
for await (const riga of righe) {
  const [contatto, , minuti] = riga.split(',')
}
```

### 4. Tenere solo i totali
cosa: Una `Map` per contatto con somma e conteggio occupa pochissimo, qualunque sia la lunghezza del file.

```js
const voce = totali.get(contatto) ?? { chiamate: 0, minuti: 0 }
voce.chiamate++
voce.minuti += Number(minuti)
totali.set(contatto, voce)
```

### Completo

```js
import { createReadStream, createWriteStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { once } from 'node:events'
import { finished } from 'node:stream/promises'
import { createInterface } from 'node:readline'

const NOMI = ['Anna', 'Marco', 'Giulia', 'Luca', 'Sara', 'Paolo', 'Elena', 'Davide']

async function genera(file, quante) {
  let seme = 7
  const casuale = () => (seme = (seme * 16807) % 2147483647) / 2147483647
  const uscita = createWriteStream(file)
  uscita.write('contatto,giorno,minuti\n')
  for (let i = 0; i < quante; i++) {
    const nome = NOMI[Math.floor(casuale() * NOMI.length)]
    const giorno = `2027-${String(1 + (i % 12)).padStart(2, '0')}-${String(1 + (i % 28)).padStart(2, '0')}`
    const riga = `${nome},${giorno},${1 + Math.floor(casuale() * 60)}\n`
    if (!uscita.write(riga)) await once(uscita, 'drain')
  }
  uscita.end()
  await finished(uscita)
}

async function riassumi(file) {
  const totali = new Map()
  let lette = 0, errori = 0, piuLunga = { minuti: 0 }
  const righe = createInterface({ input: createReadStream(file), crlfDelay: Infinity })
  for await (const riga of righe) {
    lette++
    if (lette === 1) continue // intestazione
    const [contatto, giorno, testo] = riga.split(',')
    const minuti = Number(testo)
    if (!contatto || !Number.isInteger(minuti)) { errori++; continue }
    const voce = totali.get(contatto) ?? { chiamate: 0, minuti: 0 }
    voce.chiamate++
    voce.minuti += minuti
    totali.set(contatto, voce)
    if (minuti > piuLunga.minuti) piuLunga = { contatto, giorno, minuti }
  }
  return { lette, errori, totali, piuLunga }
}

await genera('chiamate.csv', 200_000)
const { size } = await stat('chiamate.csv')
console.log(`File di ${(size / 1024 / 1024).toLocaleString('it-IT', { maximumFractionDigits: 1 })} MB`)

const { lette, errori, totali, piuLunga } = await riassumi('chiamate.csv')
console.log(`Righe lette: ${lette}, errori: ${errori}`)
const classifica = [...totali].sort((a, b) => b[1].minuti - a[1].minuti).slice(0, 3)
for (const [nome, { chiamate, minuti }] of classifica)
  console.log(`  ${nome}: ${chiamate} chiamate, ${minuti} minuti`)
console.log('Prima chiamata da 60 minuti:', piuLunga)
```

```uscita
File di 3,8 MB
Righe lette: 200001, errori: 0
  Giulia: 25201 chiamate, 767960 minuti
  Anna: 25085 chiamate, 766678 minuti
  Paolo: 25121 chiamate, 764331 minuti
Prima chiamata da 60 minuti: { contatto: 'Davide', giorno: '2027-12-28', minuti: 60 }
```

## Python: elaborare un file enorme senza caricarlo {#file-grande-python}
tipo: ricetta
cosa: Una catena di generatori che legge, analizza, filtra e somma un log riga per riga, più l’impronta SHA-256 del file letta a blocchi.
cerca: generatore yield pipeline memoria file enorme islice Counter hashlib file_digest blocchi
livello: medio
vedi: py.file-righe, py.hashlib-sha256

Ogni passo della catena è un generatore: nessuna lista intera viene mai creata, e `islice` permette di guardare le prime righe senza leggere il resto.

### 1. Leggere le righe pigramente
cosa: Scorrere un file aperto restituisce una riga alla volta; il generatore la passa avanti senza conservarla.

```python
def righe(percorso):
    with open(percorso, encoding="utf-8") as f:
        yield from f
```

### 2. Analizzare e filtrare
cosa: Ogni generatore riceve quello prima e ne produce un altro: le righe rotte si scartano qui.

```python
def analizza(righe):
    for riga in righe:
        parti = riga.split()
        if len(parti) == 4 and parti[3].isdigit():
            yield {"livello": parti[1], "percorso": parti[2], "ms": int(parti[3])}
```

### 3. Sommare alla fine della catena
cosa: Solo l’ultimo passo accumula, e solo i totali: un `Counter` per percorso.

```python
lente = (v for v in analizza(righe("accessi.log")) if v["ms"] > 500)
conteggio = Counter(v["percorso"] for v in lente)
```

### 4. Calcolare l’impronta a blocchi
cosa: `hashlib.file_digest` legge il file binario a pezzi: funziona anche con file più grandi della memoria.

```python
with open("accessi.log", "rb") as f:
    impronta = hashlib.file_digest(f, "sha256").hexdigest()
```

### Completo

```python
import hashlib
import random
from collections import Counter
from itertools import islice
from pathlib import Path

PERCORSI = ["/contatti", "/contatti/1", "/gruppi", "/chiamate", "/cerca"]


def genera(percorso, quante):
    caso = random.Random(42)
    with open(percorso, "w", encoding="utf-8", newline="\n") as f:
        for i in range(quante):
            livello = caso.choices(["INFO", "WARNING", "ERROR"], weights=[90, 8, 2])[0]
            riga = f"{i:07d} {livello} {caso.choice(PERCORSI)} {caso.randint(5, 900)}\n"
            f.write(riga if i % 50_000 else "riga rovinata\n")


def righe(percorso):
    with open(percorso, encoding="utf-8") as f:
        yield from f


def analizza(righe):
    for riga in righe:
        parti = riga.split()
        if len(parti) == 4 and parti[3].isdigit():
            yield {"livello": parti[1], "percorso": parti[2], "ms": int(parti[3])}


def lente(voci, soglia_ms):
    return (v for v in voci if v["ms"] > soglia_ms)


genera("accessi.log", 300_000)
megabyte = Path("accessi.log").stat().st_size / 1024 / 1024
print(f"File di {megabyte:.1f} MB".replace(".", ","))

print("Prime 2 voci:", list(islice(analizza(righe("accessi.log")), 2)))

livelli = Counter()
totale = valide = 0
for voce in analizza(righe("accessi.log")):
    livelli[voce["livello"]] += 1
    totale += voce["ms"]
    valide += 1
print(f"Voci valide: {valide}, tempo medio {totale / valide:.0f} ms")
print("Per livello:", dict(livelli.most_common()))

piu_lenti = Counter(v["percorso"] for v in lente(analizza(righe("accessi.log")), 800))
print("Oltre 800 ms:", piu_lenti.most_common(2))

with open("accessi.log", "rb") as f:
    print("SHA-256:", hashlib.file_digest(f, "sha256").hexdigest()[:16])
```

```uscita
File di 7,6 MB
Prime 2 voci: [{'livello': 'INFO', 'percorso': '/contatti/1', 'ms': 147}, {'livello': 'INFO', 'percorso': '/cerca', 'ms': 94}]
Voci valide: 299994, tempo medio 452 ms
Per livello: {'INFO': 269946, 'WARNING': 24147, 'ERROR': 5901}
Oltre 800 ms: [('/gruppi', 6805), ('/contatti', 6691)]
SHA-256: 0eccecea0e5d6e41
```

## Python: organizzare i file in cartelle per data {#file-organizza-data}
tipo: ricetta
cosa: Spostare i file di una cartella in `anno/mese`, rinominandoli con la data davanti, senza sovrascrivere i doppioni e con una prova a vuoto prima di toccare qualcosa.
cerca: riordinare mtime anno mese rinominare shutil.move doppioni dry-run archiviare
livello: base
vedi: py.shutil-move, py.pathlib-mkdir, py.pathlib-iterdir, ricette.auto-python-ordina-per-estensione

Prima lancia con `prova=True`: stampa il piano senza spostare niente. Per le foto la data giusta è quella di scatto (EXIF), non quella di modifica, che cambia quando copi il file.

### 1. Leggere la data di ogni file
cosa: `stat().st_mtime` è l’ultima modifica in secondi; `datetime.fromtimestamp` la converte nell’ora locale.

```python
data = datetime.fromtimestamp(file.stat().st_mtime)
```

### 2. Calcolare la destinazione
cosa: Cartella `AAAA/MM` e nome con la data davanti, così i file si ordinano da soli anche per nome.

```python
cartella = destinazione / f"{data:%Y}" / f"{data:%m}"
nome = f"{data:%Y-%m-%d} {file.name}"
```

### 3. Non sovrascrivere
cosa: Se il nome esiste già si aggiunge un numero fra parentesi, come fanno i sistemi operativi.

```python
candidato = cartella / nome
n = 2
while candidato.exists():
    candidato = cartella / f"{Path(nome).stem} ({n}){Path(nome).suffix}"
    n += 1
```

### 4. Spostare, oppure solo mostrare il piano
cosa: `shutil.move` funziona anche fra dischi diversi; con la prova a vuoto si stampa soltanto.

```python
if prova:
    print(f"  {file.name} -> {candidato.relative_to(destinazione).as_posix()}")
else:
    candidato.parent.mkdir(parents=True, exist_ok=True)
    shutil.move(file, candidato)
```

### Completo

```python
import os
import shutil
from datetime import datetime
from pathlib import Path


def prepara_esempio(cartella):
    cartella.mkdir()
    file = {
        "preventivo.pdf": datetime(2027, 5, 3, 12, 0),
        "foto-cena.jpg": datetime(2027, 5, 21, 12, 0),
        "rubrica.csv": datetime(2027, 6, 10, 12, 0),
        "note.txt": datetime(2026, 12, 31, 12, 0),
    }
    for nome, quando in file.items():
        (cartella / nome).write_text(nome, encoding="utf-8")
        os.utime(cartella / nome, (quando.timestamp(), quando.timestamp()))


def nome_libero(cartella, nome, occupati):
    candidato = cartella / nome
    n = 2
    while candidato.exists() or candidato in occupati:
        candidato = cartella / f"{Path(nome).stem} ({n}){Path(nome).suffix}"
        n += 1
    return candidato


def organizza(sorgente, destinazione, prova=True):
    occupati = set()
    spostati = 0
    for file in sorted(p for p in sorgente.iterdir() if p.is_file()):
        data = datetime.fromtimestamp(file.stat().st_mtime)
        cartella = destinazione / f"{data:%Y}" / f"{data:%m}"
        arrivo = nome_libero(cartella, f"{data:%Y-%m-%d} {file.name}", occupati)
        occupati.add(arrivo)
        if prova:
            print(f"  {file.name} -> {arrivo.relative_to(destinazione).as_posix()}")
        else:
            arrivo.parent.mkdir(parents=True, exist_ok=True)
            shutil.move(file, arrivo)
            spostati += 1
    return spostati


sorgente, destinazione = Path("scaricati"), Path("archivio")
prepara_esempio(sorgente)
# Un file con lo stesso nome è già in archivio
(destinazione / "2027" / "05").mkdir(parents=True)
(destinazione / "2027" / "05" / "2027-05-03 preventivo.pdf").write_text("vecchio", encoding="utf-8")

print("Prova a vuoto:")
organizza(sorgente, destinazione)
print("Spostati:", organizza(sorgente, destinazione, prova=False))
print("Rimasti in scaricati:", len(list(sorgente.iterdir())))
for file in sorted(destinazione.rglob("*.*")):
    print(" ", file.relative_to(destinazione).as_posix())
```

```uscita
Prova a vuoto:
  foto-cena.jpg -> 2027/05/2027-05-21 foto-cena.jpg
  note.txt -> 2026/12/2026-12-31 note.txt
  preventivo.pdf -> 2027/05/2027-05-03 preventivo (2).pdf
  rubrica.csv -> 2027/06/2027-06-10 rubrica.csv
Spostati: 4
Rimasti in scaricati: 0
  2026/12/2026-12-31 note.txt
  2027/05/2027-05-03 preventivo (2).pdf
  2027/05/2027-05-03 preventivo.pdf
  2027/05/2027-05-21 foto-cena.jpg
  2027/06/2027-06-10 rubrica.csv
```

## Node: confrontare due cartelle {#file-confronta-cartelle}
tipo: ricetta
cosa: Trovare che cosa c’è solo da una parte, che cosa è cambiato e che cosa è uguale fra due cartelle, sottocartelle comprese, confrontando dimensioni e impronte SHA-256.
cerca: diff cartelle sincronizzare hash sha256 readdir recursive differenze copia backup verificare
livello: medio
vedi: node.cartella-ricorsiva, node.hash-file, node.file-stat

Si confronta prima la dimensione, che è gratis; l’impronta, che obbliga a leggere tutto il file, si calcola solo quando le dimensioni coincidono.

### 1. Elencare i file con il percorso relativo
cosa: `readdir` con `recursive: true` scende nelle sottocartelle; i separatori diventano `/` così i percorsi si confrontano uguali su ogni sistema.

```js
const voci = await readdir(radice, { recursive: true, withFileTypes: true })
for (const v of voci.filter((x) => x.isFile())) {
  const relativo = relative(radice, join(v.parentPath, v.name)).split(sep).join('/')
}
```

### 2. Calcolare l’impronta di un file
cosa: Lo stream passa il file all’hash a pezzi, senza caricarlo tutto.

```js
const hash = createHash('sha256')
for await (const pezzo of createReadStream(file)) hash.update(pezzo)
return hash.digest('hex')
```

### 3. Confrontare le due mappe
cosa: Chiavi solo in A, solo in B, e per quelle comuni prima la dimensione poi l’impronta.

```js
if (!b.has(percorso)) soloA.push(percorso)
else if (a.get(percorso).size !== b.get(percorso).size) diversi.push(percorso)
else if (await impronta(...) !== await impronta(...)) diversi.push(percorso)
else uguali.push(percorso)
```

### Completo

```js
import { createReadStream } from 'node:fs'
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join, relative, sep, dirname } from 'node:path'

async function elenca(radice) {
  const file = new Map()
  const voci = await readdir(radice, { recursive: true, withFileTypes: true })
  for (const v of voci.filter((x) => x.isFile())) {
    const completo = join(v.parentPath, v.name)
    const relativo = relative(radice, completo).split(sep).join('/')
    file.set(relativo, { completo, size: (await stat(completo)).size })
  }
  return file
}

async function impronta(file) {
  const hash = createHash('sha256')
  for await (const pezzo of createReadStream(file)) hash.update(pezzo)
  return hash.digest('hex')
}

async function confronta(cartellaA, cartellaB) {
  const [a, b] = await Promise.all([elenca(cartellaA), elenca(cartellaB)])
  const esito = { soloA: [], soloB: [], diversi: [], uguali: [], hashCalcolati: 0 }
  for (const [percorso, fileA] of a) {
    const fileB = b.get(percorso)
    if (!fileB) { esito.soloA.push(percorso); continue }
    if (fileA.size !== fileB.size) { esito.diversi.push(percorso); continue }
    esito.hashCalcolati += 2
    const [ha, hb] = await Promise.all([impronta(fileA.completo), impronta(fileB.completo)])
    ;(ha === hb ? esito.uguali : esito.diversi).push(percorso)
  }
  for (const percorso of b.keys()) if (!a.has(percorso)) esito.soloB.push(percorso)
  for (const elenco of [esito.soloA, esito.soloB, esito.diversi, esito.uguali]) elenco.sort()
  return esito
}

async function scrivi(file, testo) {
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, testo)
}

// Una cartella e la sua copia di qualche giorno prima
await scrivi('progetto/rubrica.csv', 'nome,citta\nAnna,Roma\nMarco,Milano\n')
await scrivi('progetto/note/riunione.txt', 'Preventivo per Milano')
await scrivi('progetto/note/cena.txt', 'Venerdì da Anna')
await scrivi('progetto/foto/logo.png', 'PNG finto 1')
await scrivi('copia/rubrica.csv', 'nome,citta\nAnna,Roma\nMarco,Torino\n')
await scrivi('copia/note/riunione.txt', 'Preventivo per Milano')
await scrivi('copia/foto/logo.png', 'PNG finto 2')
await scrivi('copia/vecchio.txt', 'da buttare')

const esito = await confronta('progetto', 'copia')
console.log('Solo in progetto:', esito.soloA)
console.log('Solo in copia:   ', esito.soloB)
console.log('Diversi:         ', esito.diversi)
console.log('Uguali:          ', esito.uguali)
console.log('Impronte calcolate:', esito.hashCalcolati)
```

```uscita
Solo in progetto: [ 'note/cena.txt' ]
Solo in copia:    [ 'vecchio.txt' ]
Diversi:          [ 'foto/logo.png', 'rubrica.csv' ]
Uguali:           [ 'note/riunione.txt' ]
Impronte calcolate: 6
```

## Python: cercare un testo in tutti i file {#file-cerca-testo}
tipo: ricetta
cosa: Un piccolo `grep` in Python: cerca un’espressione in tutte le sottocartelle, salta file binari e cartelle inutili, sopporta codifiche sbagliate e mostra file, riga e testo trovato.
cerca: grep ricerca rglob regex binario codifica errors replace cartelle escluse numero riga
livello: base
vedi: py.pathlib-rglob, py.re-search, node.cerca-testo-file

Un file con lettere accentate salvato in un’altra codifica fa fallire la lettura in UTF-8: `errors="replace"` mette un segno al posto dei byte strani e la ricerca continua.

### 1. Visitare le sottocartelle saltando quelle inutili
cosa: `rglob("*")` scende ovunque; si scartano i file dentro cartelle come `.git` o `node_modules`.

```python
ESCLUSE = {".git", "node_modules", "__pycache__"}
for file in sorted(radice.rglob("*")):
    if file.is_file() and not ESCLUSE & set(file.parts):
        yield file
```

### 2. Riconoscere un file binario
cosa: Un byte zero nei primi 1024 byte è un segnale quasi sicuro di file binario.

```python
def binario(file):
    with open(file, "rb") as f:
        return b"\0" in f.read(1024)
```

### 3. Cercare riga per riga
cosa: `re.compile` con `re.IGNORECASE` prepara l’espressione una volta; `enumerate(…, 1)` dà il numero di riga.

```python
with open(file, encoding="utf-8", errors="replace") as f:
    for numero, riga in enumerate(f, 1):
        if modello.search(riga):
            yield file, numero, riga.rstrip()
```

### 4. Evidenziare il testo trovato
cosa: `modello.sub` con `\g<0>` rimette il testo trovato dentro le parentesi quadre.

```python
evidenziata = modello.sub(r"[\g<0>]", riga)
```

### Completo

```python
import re
from pathlib import Path

ESCLUSE = {".git", "node_modules", "__pycache__"}


def prepara_esempio(radice):
    for percorso, contenuto in {
        "note/riunione.md": "Riunione con Marco\nPreventivo per il cliente di Milano\n",
        "note/cena.txt": "Cena da Anna venerdì\nPortare il dolce\n",
        "rubrica.csv": "nome,citta\nMarco,Milano\nLuca,Milano\n",
        "node_modules/pacchetto/leggimi.txt": "Milano Milano Milano\n",
    }.items():
        file = radice / percorso
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(contenuto, encoding="utf-8")
    (radice / "logo.png").write_bytes(b"\x89PNG\r\n\x1a\n\0\0\0Milano")
    (radice / "vecchio.txt").write_bytes("Città: Milano\n".encode("cp1252"))


def file_da_cercare(radice):
    for file in sorted(radice.rglob("*")):
        if file.is_file() and not ESCLUSE & set(file.relative_to(radice).parts):
            yield file


def binario(file):
    with open(file, "rb") as f:
        return b"\0" in f.read(1024)


def cerca(radice, espressione):
    modello = re.compile(espressione, re.IGNORECASE)
    for file in file_da_cercare(radice):
        if binario(file):
            continue
        with open(file, encoding="utf-8", errors="replace") as f:
            for numero, riga in enumerate(f, 1):
                if modello.search(riga):
                    yield file.relative_to(radice).as_posix(), numero, modello.sub(r"[\g<0>]", riga.rstrip())


radice = Path("progetto")
prepara_esempio(radice)

for espressione in ["milano", r"\bcen\w*"]:
    trovati = list(cerca(radice, espressione))
    print(f"«{espressione}»: {len(trovati)} righe")
    for percorso, numero, riga in trovati:
        print(f"  {percorso}:{numero}: {riga}")
```

```uscita
«milano»: 4 righe
  note/riunione.md:2: Preventivo per il cliente di [Milano]
  rubrica.csv:2: Marco,[Milano]
  rubrica.csv:3: Luca,[Milano]
  vecchio.txt:1: Citt�: [Milano]
«\bcen\w*»: 1 righe
  note/cena.txt:1: [Cena] da Anna venerdì
```

## Python: convertire JSON in CSV e ritorno {#file-json-csv}
tipo: ricetta
cosa: Trasformare una lista di oggetti annidati in un CSV che Excel apre bene (punto e virgola, BOM, liste unite) e ricostruire il JSON di partenza dal CSV.
cerca: json csv excel appiattire annidati DictWriter utf-8-sig punto e virgola esportare
livello: medio
vedi: py.csv-scrivi, py.json-file-leggi

L’Excel italiano si aspetta il `;` come separatore e riconosce l’UTF-8 solo se il file inizia con il BOM: `encoding="utf-8-sig"` lo aggiunge in scrittura e lo toglie in lettura.

### 1. Appiattire gli oggetti annidati
cosa: Le chiavi annidate diventano colonne con il punto (`indirizzo.citta`); le liste diventano testo unito da `|`.

```python
def appiattisci(oggetto, prefisso=""):
    piatto = {}
    for chiave, valore in oggetto.items():
        nome = f"{prefisso}{chiave}"
        if isinstance(valore, dict):
            piatto |= appiattisci(valore, nome + ".")
        else:
            piatto[nome] = "|".join(valore) if isinstance(valore, list) else valore
    return piatto
```

### 2. Scrivere il CSV per Excel
cosa: `DictWriter` vuole l’elenco delle colonne; si raccolgono da tutte le righe, così nessun campo va perso.

```python
colonne = list(dict.fromkeys(k for r in righe for k in r))
with open("contatti.csv", "w", newline="", encoding="utf-8-sig") as f:
    scrittore = csv.DictWriter(f, fieldnames=colonne, delimiter=";")
    scrittore.writeheader()
    scrittore.writerows(righe)
```

### 3. Rileggere e ricostruire
cosa: Il CSV restituisce solo testi: le colonne con il punto tornano oggetti, `|` torna lista, i numeri tornano numeri.

```python
for nome, valore in riga.items():
    *percorso, ultima = nome.split(".")
    nodo = oggetto
    for parte in percorso:
        nodo = nodo.setdefault(parte, {})
    nodo[ultima] = converti(nome, valore)
```

### Completo

```python
import csv
import json

contatti = [
    {"id": 1, "nome": "Anna Bianchi", "indirizzo": {"citta": "Roma", "cap": "00100"}, "gruppi": ["Famiglia"]},
    {"id": 2, "nome": "Marco Conti", "indirizzo": {"citta": "Milano", "cap": "20100"}, "gruppi": ["Lavoro", "Amici"]},
    {"id": 3, "nome": "Giulia Amato; detta Giuly", "indirizzo": {"citta": "Torino", "cap": "10100"}, "gruppi": []},
]
LISTE = {"gruppi"}
NUMERI = {"id"}


def appiattisci(oggetto, prefisso=""):
    piatto = {}
    for chiave, valore in oggetto.items():
        nome = f"{prefisso}{chiave}"
        if isinstance(valore, dict):
            piatto |= appiattisci(valore, nome + ".")
        else:
            piatto[nome] = "|".join(valore) if isinstance(valore, list) else valore
    return piatto


def converti(nome, valore):
    if nome in LISTE:
        return valore.split("|") if valore else []
    if nome in NUMERI:
        return int(valore)
    return valore


def ricostruisci(riga):
    oggetto = {}
    for nome, valore in riga.items():
        *percorso, ultima = nome.split(".")
        nodo = oggetto
        for parte in percorso:
            nodo = nodo.setdefault(parte, {})
        nodo[ultima] = converti(nome, valore)
    return oggetto


righe = [appiattisci(c) for c in contatti]
colonne = list(dict.fromkeys(k for r in righe for k in r))
with open("contatti.csv", "w", newline="", encoding="utf-8-sig") as f:
    scrittore = csv.DictWriter(f, fieldnames=colonne, delimiter=";")
    scrittore.writeheader()
    scrittore.writerows(righe)

with open("contatti.csv", "rb") as f:
    print("Inizia con il BOM:", f.read(3) == b"\xef\xbb\xbf")
with open("contatti.csv", newline="", encoding="utf-8-sig") as f:
    print(f.read().replace("\r\n", "\n"), end="")

with open("contatti.csv", newline="", encoding="utf-8-sig") as f:
    di_nuovo = [ricostruisci(r) for r in csv.DictReader(f, delimiter=";")]
print("Uguale all'originale:", di_nuovo == contatti)
print(json.dumps(di_nuovo[1], ensure_ascii=False))
```

```uscita
Inizia con il BOM: True
id;nome;indirizzo.citta;indirizzo.cap;gruppi
1;Anna Bianchi;Roma;00100;Famiglia
2;Marco Conti;Milano;20100;Lavoro|Amici
3;"Giulia Amato; detta Giuly";Torino;10100;
Uguale all'originale: True
{"id": 2, "nome": "Marco Conti", "indirizzo": {"citta": "Milano", "cap": "20100"}, "gruppi": ["Lavoro", "Amici"]}
```

## Node: trovare che cosa occupa spazio {#file-spazio-cartella}
tipo: ricetta
cosa: Misurare una cartella: spazio totale, peso di ogni sottocartella e i file più grandi, con le dimensioni scritte in KB e MB all’italiana.
cerca: dimensione cartella spazio disco du stat size file grandi kb mb formattare
livello: base
vedi: node.cartella-ricorsiva, node.file-stat, js.importo-euro

`stat().size` è la dimensione del contenuto; lo spazio occupato sul disco può essere un po’ più grande, perché il disco lavora a blocchi.

### 1. Scorrere tutti i file
cosa: `readdir` ricorsivo con `withFileTypes` restituisce cartella e nome di ogni voce; `stat` ne dà la dimensione.

```js
const voci = await readdir(radice, { recursive: true, withFileTypes: true })
for (const v of voci.filter((x) => x.isFile())) {
  const completo = join(v.parentPath, v.name)
  const { size } = await stat(completo)
}
```

### 2. Sommare per sottocartella
cosa: La prima parte del percorso relativo dice a quale sottocartella appartiene il file.

```js
const [primo] = relative(radice, completo).split(sep)
perCartella.set(primo, (perCartella.get(primo) ?? 0) + size)
```

### 3. Scrivere le dimensioni in modo leggibile
cosa: Si divide per 1024 finché serve e si formatta con la virgola italiana.

```js
function leggibile(byte) {
  const unita = ['byte', 'KB', 'MB', 'GB', 'TB']
  let i = 0
  while (byte >= 1024 && i < unita.length - 1) { byte /= 1024; i++ }
  return `${byte.toLocaleString('it-IT', { maximumFractionDigits: 1 })} ${unita[i]}`
}
```

### Completo

```js
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises'
import { dirname, join, relative, sep } from 'node:path'

function leggibile(byte) {
  const unita = ['byte', 'KB', 'MB', 'GB', 'TB']
  let i = 0
  while (byte >= 1024 && i < unita.length - 1) { byte /= 1024; i++ }
  return `${byte.toLocaleString('it-IT', { maximumFractionDigits: 1 })} ${unita[i]}`
}

async function misura(radice, quantiGrandi = 3) {
  const perCartella = new Map()
  const file = []
  let totale = 0
  const voci = await readdir(radice, { recursive: true, withFileTypes: true })
  for (const v of voci.filter((x) => x.isFile())) {
    const completo = join(v.parentPath, v.name)
    const { size } = await stat(completo)
    const parti = relative(radice, completo).split(sep)
    const primo = parti.length > 1 ? `${parti[0]}/` : '(file sciolti)'
    perCartella.set(primo, (perCartella.get(primo) ?? 0) + size)
    file.push({ percorso: parti.join('/'), size })
    totale += size
  }
  return {
    totale,
    quantiFile: file.length,
    cartelle: [...perCartella].sort((a, b) => b[1] - a[1]),
    grandi: file.sort((a, b) => b.size - a.size).slice(0, quantiGrandi),
  }
}

async function creaFile(percorso, byte) {
  await mkdir(dirname(percorso), { recursive: true })
  await writeFile(percorso, Buffer.alloc(byte))
}

await creaFile('progetto/video/presentazione.mp4', 3_500_000)
await creaFile('progetto/video/prova.mp4', 800_000)
await creaFile('progetto/foto/cena.jpg', 420_000)
await creaFile('progetto/foto/logo.png', 18_000)
await creaFile('progetto/documenti/preventivo.pdf', 96_000)
await creaFile('progetto/rubrica.csv', 512)

const { totale, quantiFile, cartelle, grandi } = await misura('progetto')
console.log(`Totale: ${leggibile(totale)} in ${quantiFile} file`)
for (const [nome, byte] of cartelle) {
  const percento = Math.round((byte / totale) * 100)
  console.log(`  ${nome.padEnd(15)} ${leggibile(byte).padStart(9)}  ${String(percento).padStart(3)}%`)
}
console.log('I più grandi:')
for (const f of grandi) console.log(`  ${leggibile(f.size).padStart(9)}  ${f.percorso}`)
```

```uscita
Totale: 4,6 MB in 6 file
  video/             4,1 MB   89%
  foto/            427,7 KB    9%
  documenti/        93,8 KB    2%
  (file sciolti)   512 byte    0%
I più grandi:
     3,3 MB  video/presentazione.mp4
   781,3 KB  video/prova.mp4
   410,2 KB  foto/cena.jpg
```

## Python: comprimere una cartella in un archivio zip {#file-zip-cartella}
tipo: ricetta
cosa: Creare uno zip di un progetto escludendo cartelle e file inutili, con percorsi relativi, poi verificarlo ed estrarlo in sicurezza.
cerca: zipfile zip comprimere archivio backup ZIP_DEFLATED arcname escludere fnmatch testzip estrarre
livello: base
vedi: bash.zip-crea, bash.zip-estrai, py.pathlib-rglob

`arcname` decide il percorso dentro lo zip: senza, l’archivio conterrebbe il percorso completo del tuo disco. In estrazione, `extractall` di Python toglie già i percorsi pericolosi come `../`.

### 1. Decidere che cosa escludere
cosa: Modelli in stile shell per i nomi; un file è escluso se una qualsiasi parte del suo percorso corrisponde.

```python
ESCLUDI = ["__pycache__", ".git", "node_modules", "*.pyc", "*.log"]
def escluso(percorso):
    return any(fnmatch(parte, modello) for parte in percorso.parts for modello in ESCLUDI)
```

### 2. Aggiungere i file con il percorso relativo
cosa: `ZIP_DEFLATED` comprime; `arcname` toglie la parte del percorso che sta fuori dalla cartella.

```python
with zipfile.ZipFile(destinazione, "w", zipfile.ZIP_DEFLATED) as archivio:
    for file in sorted(cartella.rglob("*")):
        relativo = file.relative_to(cartella)
        if file.is_file() and not escluso(relativo):
            archivio.write(file, arcname=Path(cartella.name, relativo).as_posix())
```

### 3. Verificare l’archivio
cosa: `testzip` rilegge tutto e restituisce il primo file rovinato, oppure `None` se è tutto a posto.

```python
with zipfile.ZipFile(destinazione) as archivio:
    assert archivio.testzip() is None
```

### 4. Estrarre
cosa: `extractall` ricrea le cartelle nella destinazione scelta.

```python
with zipfile.ZipFile(destinazione) as archivio:
    archivio.extractall("ripristino")
```

### Completo

```python
import zipfile
from fnmatch import fnmatch
from pathlib import Path

ESCLUDI = ["__pycache__", ".git", "node_modules", "*.pyc", "*.log"]


def escluso(percorso):
    return any(fnmatch(parte, modello) for parte in percorso.parts for modello in ESCLUDI)


def comprimi(cartella: Path, destinazione: Path):
    aggiunti = []
    with zipfile.ZipFile(destinazione, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as archivio:
        # stesso ordine su ogni sistema: Windows confronta i percorsi senza badare alle maiuscole
        for file in sorted(cartella.rglob("*"), key=lambda p: p.as_posix().lower()):
            relativo = file.relative_to(cartella)
            if file.is_file() and not escluso(relativo):
                archivio.write(file, arcname=Path(cartella.name, relativo).as_posix())
                aggiunti.append(relativo.as_posix())
    return aggiunti


def prepara_esempio(cartella):
    for percorso, contenuto in {
        "app.py": "print('rubrica')\n" * 200,
        "dati/rubrica.csv": "nome,citta\nAnna,Roma\nMarco,Milano\n",
        "dati/vecchio.log": "da non salvare\n",
        "__pycache__/app.cpython-313.pyc": "compilato",
        ".git/HEAD": "ref: refs/heads/main\n",
        "LEGGIMI.md": "# Rubrica\n",
    }.items():
        file = cartella / percorso
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_bytes(contenuto.encode("utf-8"))


progetto = Path("rubrica")
prepara_esempio(progetto)
aggiunti = comprimi(progetto, Path("rubrica.zip"))
print("Nello zip:", aggiunti)

with zipfile.ZipFile("rubrica.zip") as archivio:
    print("Verifica:", "ok" if archivio.testzip() is None else "rovinato")
    for info in archivio.infolist():
        nota = ", ridotto a meno della metà" if info.compress_size < info.file_size / 2 else ""
        print(f"  {info.filename:26} {info.file_size:5} byte{nota}")
    archivio.extractall("ripristino")

estratti = [p.relative_to("ripristino").as_posix() for p in Path("ripristino").rglob("*") if p.is_file()]
print("Estratti:", sorted(estratti, key=str.lower))
```

```uscita
Nello zip: ['app.py', 'dati/rubrica.csv', 'LEGGIMI.md']
Verifica: ok
  rubrica/app.py              3400 byte, ridotto a meno della metà
  rubrica/dati/rubrica.csv      34 byte
  rubrica/LEGGIMI.md            10 byte
Estratti: ['rubrica/app.py', 'rubrica/dati/rubrica.csv', 'rubrica/LEGGIMI.md']
```
