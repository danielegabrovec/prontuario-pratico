---
argomento: toml
titolo: TOML
intro: Coppie, tabelle, array di tabelle, stringhe, date e i file Cargo.toml e pyproject.toml.
---

## Coppie chiave = valore {#coppie}
sintassi: chiave = valore
cosa: In TOML ogni riga è una coppia con il segno uguale. Le stringhe vanno tra virgolette, mentre numeri e booleani si scrivono nudi. Lo spazio attorno all’uguale è facoltativo.
cerca: toml chiave valore uguale coppia assegnazione tipi booleano intero stringa commento
livello: base
vedi: formati.tabelle, formati.stringhe-toml

I commenti iniziano con `#`. Le chiavi si possono scrivere con il punto, come `server.porta = 8080`.

```toml
nome = "Anna"
eta = 31
attivo = true
punteggio = 9.5
```

## Raggruppare con una tabella [sezione] {#tabelle}
sintassi: [nome-tabella]
cosa: Una riga tra quadre apre una tabella: le coppie che seguono ne fanno parte, fino alla tabella successiva. Equivale a un oggetto in JSON.
cerca: tabella sezione table quadre gruppo oggetto sezioni configurazione header
livello: base
vedi: formati.tabelle-annidate, formati.array-di-tabelle

Una tabella in linea sta su una riga: `server = { host = "localhost", porta = 8080 }`.

```toml
[server]
host = "localhost"
porta = 8080

[database]
nome = "rubrica"
```

## Tabelle annidate {#tabelle-annidate}
sintassi: [padre.figlia]
cosa: Un punto nel nome della tabella crea un livello più in basso: `[server.tls]` è una tabella dentro `server`. Il padre può anche essere implicito.
cerca: tabelle annidate nested punto sottotabella dotted livelli gerarchia toml
livello: medio
vedi: formati.tabelle

```toml
[server]
porta = 8080

[server.tls]
attivo = true
certificato = "cert.pem"
```

## Liste con gli array {#array}
sintassi: nome = [valore, valore]
cosa: Un array si scrive tra quadre con i valori separati da virgole. Può andare su più righe e accetta la virgola finale. In TOML 1.0 i tipi dei valori possono essere misti.
cerca: array lista elenco quadre valori multipli sequenza toml virgola finale
livello: base
vedi: formati.array-di-tabelle

```toml
gruppi = ["Famiglia", "Amici", "Lavoro"]
porte = [
  8080,
  8081,
]
```

## Liste di record con [[tabella]] {#array-di-tabelle}
sintassi: [[nome]]
cosa: Le doppie quadre aggiungono un elemento a un array di tabelle: ogni ripetizione di `[[contatti]]` crea un nuovo record. È la forma TOML di una lista di oggetti.
cerca: array di tabelle double bracket doppie quadre record lista oggetti ripetuta elementi
livello: medio
vedi: formati.tabelle, formati.cargo-toml

```toml
[[contatti]]
nome = "Anna Bianchi"
gruppo = "Famiglia"

[[contatti]]
nome = "Marco Conti"
gruppo = "Lavoro"
```

## Stringhe di base, letterali e multiriga {#stringhe-toml}
sintassi: "base" · 'letterale' · """multiriga"""
cosa: Le virgolette doppie ammettono gli escape come `\n`. Gli apici singoli sono letterali e non interpretano nulla, comodi per i percorsi di Windows. Le tre virgolette aprono un testo su più righe.
cerca: stringhe toml letterali multiriga escape apici virgolette percorso windows basic literal
livello: medio
vedi: formati.coppie

```toml
base = "riga uno\nriga due"
letterale = 'C:\dati\anna'
lunga = """
Prima riga
Seconda riga"""
```

## Numeri {#numeri}
sintassi: 1_000 · 0xFF · 3.14 · 6.02e23
cosa: TOML distingue interi e decimali. Il trattino basso rende leggibili i numeri lunghi, e sono ammessi esadecimali, ottali, binari, esponenti, `inf` e `nan`.
cerca: numeri toml interi decimali esadecimale underscore esponente inf nan float
livello: avanzato
vedi: formati.coppie

Lo zero iniziale non è ammesso per gli interi: `007` non è valido.

```toml
intero = 1_000_000
esadecimale = 0xFF
decimale = 3.14
esponente = 6.02e23
infinito = inf
```

## Date e orari {#date}
sintassi: 2026-01-15T09:30:00Z
cosa: TOML ha tipi propri per data e ora, senza virgolette. Con la `Z` o lo scarto orario l’istante è preciso; senza è un orario locale, e si può scrivere anche solo la data o solo l’ora.
cerca: date orario datetime toml offset locale iso 8601 timestamp data senza virgolette
livello: medio
vedi: json.data-iso

```toml
iscritta = 2026-01-15T09:30:00Z
nata = 1994-03-21
alle = 07:30:00
locale = 2026-01-15T09:30:00
```

## Cargo.toml di un progetto Rust {#cargo-toml}
sintassi: [package] · [dependencies]
cosa: `Cargo.toml` descrive un pacchetto Rust: nome, versione ed edizione nella tabella `[package]`, e i crate da cui dipende in `[dependencies]`, anche con opzioni in una tabella in linea.
cerca: cargo toml rust package dependencies crate edition features manifest versione
livello: base
vedi: formati.pyproject-toml

```toml
[package]
name = "rubrica"
version = "0.1.0"
edition = "2024"

[dependencies]
serde = { version = "1", features = ["derive"] }
serde_json = "1"
```

## pyproject.toml di un progetto Python {#pyproject-toml}
sintassi: [project] · [build-system]
cosa: `pyproject.toml` è il file di configurazione dei progetti Python: i metadati stanno in `[project]`, lo strumento che costruisce il pacchetto in `[build-system]`.
cerca: pyproject toml python project build-system dependencies requires-python setuptools pip
livello: base
vedi: formati.cargo-toml

Anche strumenti come `ruff` e `pytest` leggono qui le loro opzioni, in tabelle `[tool.nome]`.

```toml
[project]
name = "rubrica"
version = "0.1.0"
requires-python = ">=3.13"
dependencies = ["requests>=2.32"]

[build-system]
requires = ["setuptools>=75"]
build-backend = "setuptools.build_meta"
```

## Leggere un TOML in Python con tomllib {#toml-python-leggi}
sintassi: tomllib.loads(testo) · tomllib.load(file)
cosa: Il modulo `tomllib` è nella libreria standard da Python 3.11 e legge un TOML in un dizionario. Le tabelle diventano `dict` annidati e le date oggetti `datetime`.
cerca: python tomllib loads load leggere toml dizionario libreria standard parse binario
concetto: formato.toml-leggi
livello: base
prova: esegui
da: Python 3.11

`tomllib` sa solo leggere. `load` vuole un file aperto in modalità binaria (`'rb'`).

```python
import tomllib

testo = """
[server]
host = "localhost"
porta = 8080
"""
dati = tomllib.loads(testo)
print(dati['server']['porta'], dati)
```

```uscita
8080 {'server': {'host': 'localhost', 'porta': 8080}}
```
