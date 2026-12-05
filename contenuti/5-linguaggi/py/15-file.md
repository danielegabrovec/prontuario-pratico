---
argomento: file
titolo: File e cartelle
intro: open con with, pathlib, os.path, shutil, csv, json, file binari e temporanei. Codifiche, byte, seek e pathlib avanzato sono in «Input, output, byte e percorsi».
---

## Aprire un file con with e encoding {#file-open-with}
sintassi: with open(percorso, modo, encoding='utf-8') as file: …
cosa: `with` chiude il file da solo alla fine del blocco; indica sempre `encoding='utf-8'`, altrimenti vale quello del sistema.
cerca: open context manager modi encoding utf-8 aprire chiudere leggere file testo txt
livello: base
vedi: py.pathlib-leggi, py.file-righe, py.io-codifica, py.io-modo-x, py.pathlib-open

I modi sono `'r'` lettura (predefinito), `'w'` scrittura che azzera, `'a'` aggiunta, `'x'` crea e fallisce se esiste, `'b'` binario.

```python
with open('note.txt', 'w', encoding='utf-8') as file:
    file.write('prima riga\nseconda riga\n')

with open('note.txt', encoding='utf-8') as file:
    testo = file.read()
print(repr(testo))
```

```uscita
'prima riga\nseconda riga\n'
```

## Leggere un file riga per riga {#file-righe}
sintassi: for riga in file: …
cosa: Il file è iterabile: il ciclo `for` legge una riga alla volta senza caricare tutto in memoria, adatto anche ai file grandi.
cerca: iterare righe readline for in file grande memoria enumerate rstrip leggere txt
concetto: file.leggi-righe
livello: base
vedi: py.file-readlines

Ogni riga arriva con il `\n` finale: toglilo con `rstrip('\n')`.

```python
with open('nomi.txt', 'w', encoding='utf-8') as file:
    file.write('Anna\nMarco\nGiulia\n')

with open('nomi.txt', encoding='utf-8') as file:
    for numero, riga in enumerate(file, start=1):
        print(numero, riga.rstrip('\n'))
```

```uscita
1 Anna
2 Marco
3 Giulia
```

## Leggere tutte le righe in una lista {#file-readlines}
sintassi: file.readlines()   /   file.read().splitlines()
cosa: `readlines()` restituisce una lista con tutte le righe, `\n` compreso; `splitlines()` sul testo intero le dà già senza `\n`.
cerca: readlines splitlines lista righe tutto file read
livello: base
vedi: py.file-righe

```python
with open('nomi.txt', 'w', encoding='utf-8') as file:
    file.write('Anna\nMarco\n')

with open('nomi.txt', encoding='utf-8') as file:
    righe = file.readlines()
print(righe)
print([riga.strip() for riga in righe])
```

```uscita
['Anna\n', 'Marco\n']
['Anna', 'Marco']
```

## Scrivere un file {#file-scrivi}
sintassi: file.write(testo)   /   file.writelines(righe)
cosa: Con il modo `'w'` il file viene creato o svuotato; `write` non aggiunge il `\n`, `print(…, file=file)` sì.
cerca: write writelines scrivere salvare testo file sovrascrivere print file
concetto: file.scrivi
livello: base
vedi: py.file-aggiungi

```python
from pathlib import Path

with open('log.txt', 'w', encoding='utf-8') as file:
    file.write('avvio\n')
    print('pronto', file=file)
    file.writelines(['uno\n', 'due\n'])

print(Path('log.txt').read_text(encoding='utf-8'), end='')
```

```uscita
avvio
pronto
uno
due
```

## Aggiungere in fondo a un file {#file-aggiungi}
sintassi: open(percorso, 'a', encoding='utf-8')
cosa: Il modo `'a'` scrive alla fine senza toccare il contenuto esistente; il file viene creato se manca.
cerca: append aggiungere fondo log accodare modo a
concetto: file.aggiungi
livello: base
vedi: py.file-scrivi

```python
for nome in ['Anna', 'Marco']:
    with open('registro.txt', 'a', encoding='utf-8') as file:
        file.write(f'chiamato {nome}\n')

with open('registro.txt', encoding='utf-8') as file:
    print(file.read(), end='')
```

```uscita
chiamato Anna
chiamato Marco
```

## Costruire un percorso con Path {#pathlib-unisci}
sintassi: Path('cartella') / 'sotto' / 'file.txt'
cosa: L’operatore `/` unisce le parti di un percorso con il separatore giusto per il sistema operativo.
cerca: pathlib path join unire percorso slash os.path.join separatore os.path.join
concetto: percorso.unisci
livello: base
vedi: py.pathlib-parti

`as_posix()` stampa sempre con la barra `/`, qualunque sistema.

```python
from pathlib import Path

percorso = Path('dati') / 'rubrica' / 'contatti.csv'
print(percorso.as_posix())
print(percorso.is_absolute())
```

```uscita
dati/rubrica/contatti.csv
False
```

## Scomporre un percorso nelle parti {#pathlib-parti}
sintassi: percorso.name, .stem, .suffix, .parent, .with_suffix(…)
cosa: Un `Path` espone nome, nome senza estensione, estensione e cartella madre come attributi; `with_suffix` cambia l’estensione.
cerca: name stem suffix parent estensione nome file cartella madre basename dirname
concetto: percorso.scomponi
livello: base
vedi: py.pathlib-unisci, py.pathlib-with-name, py.pathlib-suffixes

```python
from pathlib import Path

percorso = Path('dati/rubrica/contatti.csv')
print(percorso.name, percorso.stem, percorso.suffix)
print(percorso.parent.as_posix())
print(percorso.with_suffix('.json').as_posix())
```

```uscita
contatti.csv contatti .csv
dati/rubrica
dati/rubrica/contatti.json
```

## Leggere e scrivere un file con Path {#pathlib-leggi}
sintassi: Path(percorso).read_text(encoding='utf-8')   /   .write_text(testo, encoding='utf-8')
cosa: `read_text` e `write_text` leggono e scrivono un intero file di testo in una riga, aprendo e chiudendo da soli.
cerca: read_text write_text pathlib leggere file intero scrivere una riga testo txt
concetto: file.leggi-tutto
livello: base
vedi: py.file-open-with

`write_text` sovrascrive; per i byte esistono `read_bytes` e `write_bytes`.

```python
from pathlib import Path

nota = Path('nota.txt')
nota.write_text('Ricordati di chiamare Anna\n', encoding='utf-8')
print(nota.read_text(encoding='utf-8'), end='')
```

```uscita
Ricordati di chiamare Anna
```

## Verificare se un file o una cartella esiste {#pathlib-exists}
sintassi: percorso.exists()  /  .is_file()  /  .is_dir()
cosa: `exists` dice se il percorso c’è, `is_file` e `is_dir` distinguono file e cartelle.
cerca: exists is_file is_dir esiste controllare os.path.exists verificare
concetto: file.esiste
livello: base

Tra il controllo e l’uso il file può sparire: se devi leggerlo, apri e gestisci `FileNotFoundError`.

```python
from pathlib import Path

Path('a.txt').write_text('x')
a = Path('a.txt')
print(a.exists(), a.is_file(), a.is_dir())
print(Path('manca.txt').exists())
```

```uscita
True True False
False
```

## Creare cartelle annidate {#pathlib-mkdir}
sintassi: percorso.mkdir(parents=True, exist_ok=True)
cosa: `parents=True` crea anche le cartelle intermedie; `exist_ok=True` evita l’errore se la cartella c’è già.
cerca: mkdir makedirs creare cartella directory annidate parents exist_ok
concetto: cartella.crea-annidata
livello: base

```python
from pathlib import Path

cartella = Path('dati/2027/giugno')
cartella.mkdir(parents=True, exist_ok=True)
cartella.mkdir(parents=True, exist_ok=True)
print(cartella.is_dir())
```

```uscita
True
```

## Elencare il contenuto di una cartella {#pathlib-iterdir}
sintassi: Path(cartella).iterdir()
cosa: `iterdir` produce i percorsi di file e sottocartelle direttamente contenuti, in ordine non garantito: usa `sorted`.
cerca: iterdir listdir elencare cartella contenuto file directory ls os.listdir elenco file cartella
concetto: cartella.elenca
livello: base
vedi: py.pathlib-glob, py.os-path-classico

```python
from pathlib import Path

Path('rubrica/sotto').mkdir(parents=True)
Path('rubrica/a.txt').write_text('x')
for voce in sorted(Path('rubrica').iterdir()):
    tipo = 'cartella' if voce.is_dir() else 'file'
    print(voce.name, tipo)
```

```uscita
a.txt file
sotto cartella
```

## Cercare file con un modello {#pathlib-glob}
sintassi: Path(cartella).glob('*.txt')
cosa: `glob` restituisce i percorsi che corrispondono a un modello con `*` e `?`, solo nella cartella indicata.
cerca: glob wildcard modello estensione filtrare file pattern asterisco trovare file *.txt
concetto: cartella.cerca-modello
livello: base
vedi: py.pathlib-rglob

```python
from pathlib import Path

for nome in ['a.txt', 'b.txt', 'c.csv']:
    Path(nome).write_text('x')

for percorso in sorted(Path('.').glob('*.txt')):
    print(percorso.name)
```

```uscita
a.txt
b.txt
```

## Visitare anche le sottocartelle {#pathlib-rglob}
sintassi: Path(cartella).rglob('*.py')
cosa: `rglob` cerca il modello in tutta la gerarchia, sottocartelle comprese; è come `glob('**/*.py')`.
cerca: rglob ricorsivo walk os.walk sottocartelle ricerca ricorsiva albero
concetto: cartella.visita
livello: medio
vedi: py.pathlib-glob

```python
from pathlib import Path

Path('src/a/b').mkdir(parents=True)
for nome in ['uno.py', 'a/due.py', 'a/b/tre.py']:
    (Path('src') / nome).write_text('')

for percorso in sorted(Path('src').rglob('*.py')):
    print(percorso.as_posix())
```

```uscita
src/a/b/tre.py
src/a/due.py
src/uno.py
```

## Conoscere la dimensione di un file {#pathlib-dimensione}
sintassi: percorso.stat().st_size
cosa: `stat()` restituisce le informazioni del file; `st_size` è la dimensione in byte.
cerca: stat st_size dimensione peso byte file getsize mtime
concetto: file.dimensione
livello: base

Per la data di modifica c’è `st_mtime`, un numero di secondi dal 1970.

```python
from pathlib import Path

nota = Path('nota.txt')
nota.write_text('ciao', encoding='utf-8')
print(nota.stat().st_size)
```

```uscita
4
```

## Eliminare un file {#pathlib-unlink}
sintassi: percorso.unlink(missing_ok=False)
cosa: `unlink` cancella il file; con `missing_ok=True` non fallisce se il file non esiste già più.
cerca: unlink delete remove cancellare eliminare file os.remove
concetto: file.elimina
livello: base

La cancellazione non passa dal cestino.

```python
from pathlib import Path

file = Path('vecchio.txt')
file.write_text('x')
file.unlink()
print(file.exists())
file.unlink(missing_ok=True)
```

```uscita
False
```

## Copiare un file {#shutil-copy}
sintassi: shutil.copy(origine, destinazione)
cosa: Copia il contenuto di un file; `copy2` conserva anche data di modifica e altri metadati.
cerca: shutil copy copy2 copiare duplicare file
concetto: file.copia
livello: base
vedi: py.shutil-copytree

```python
import shutil
from pathlib import Path

Path('originale.txt').write_text('contenuto')
shutil.copy('originale.txt', 'copia.txt')
print(Path('copia.txt').read_text())
```

```uscita
contenuto
```

## Copiare una cartella intera {#shutil-copytree}
sintassi: shutil.copytree(origine, destinazione)
cosa: Copia una cartella con tutto il contenuto; la destinazione non deve esistere, salvo `dirs_exist_ok=True`.
cerca: copytree copiare cartella directory ricorsivo dirs_exist_ok
concetto: cartella.copia
livello: medio
vedi: py.shutil-copy

```python
import shutil
from pathlib import Path

Path('src').mkdir()
Path('src/a.txt').write_text('x')
shutil.copytree('src', 'dst')
print([p.name for p in Path('dst').iterdir()])
```

```uscita
['a.txt']
```

## Spostare o rinominare un file {#shutil-move}
sintassi: shutil.move(origine, destinazione)
cosa: Sposta un file o una cartella, anche tra dischi diversi; per rinominare nella stessa cartella c’è anche `Path.rename`.
cerca: move rename spostare rinominare file shutil mv
concetto: file.sposta
livello: base

```python
import shutil
from pathlib import Path

Path('bozza.txt').write_text('testo')
shutil.move('bozza.txt', 'finale.txt')
print(Path('bozza.txt').exists(), Path('finale.txt').exists())
```

```uscita
False True
```

## Eliminare una cartella con tutto il contenuto {#shutil-rmtree}
sintassi: shutil.rmtree(cartella)
cosa: Cancella la cartella e tutto quello che contiene, sottocartelle comprese.
cerca: rmtree delete directory cancellare cartella ricorsivo rm -rf
concetto: cartella.elimina
livello: medio

Operazione irreversibile e senza cestino: controlla due volte il percorso.

```python
import shutil
from pathlib import Path

Path('temp/sotto').mkdir(parents=True)
Path('temp/sotto/a.txt').write_text('x')
shutil.rmtree('temp')
print(Path('temp').exists())
```

```uscita
False
```

## Leggere un file CSV {#csv-leggi}
sintassi: csv.DictReader(file)
cosa: `DictReader` legge un CSV usando la prima riga come nomi delle colonne e restituisce ogni riga come dizionario.
cerca: csv reader DictReader leggere tabella colonne delimiter virgola separatore punto excel
concetto: formato.csv-leggi
livello: base
vedi: py.csv-scrivi, py.ricetta-csv-dizionari, py.csv-punto-e-virgola, py.io-utf8-sig

Apri il file con `newline=''`, come chiede il modulo `csv`.

```python
import csv
from pathlib import Path

Path('contatti.csv').write_text('nome,citta\nAnna,Roma\nMarco,Milano\n', encoding='utf-8')
with open('contatti.csv', newline='', encoding='utf-8') as file:
    for riga in csv.DictReader(file):
        print(riga['nome'], riga['citta'])
```

```uscita
Anna Roma
Marco Milano
```

## Scrivere un file CSV {#csv-scrivi}
sintassi: csv.DictWriter(file, fieldnames=[…])
cosa: `DictWriter` scrive dizionari come righe; `writeheader` aggiunge l’intestazione e `writerows` scrive la lista intera.
cerca: csv writer DictWriter scrivere tabella writeheader writerows esportare excel
concetto: formato.csv-scrivi
livello: base
vedi: py.csv-leggi

```python
import csv
from pathlib import Path

contatti = [{'nome': 'Anna', 'citta': 'Roma'}, {'nome': 'Marco', 'citta': 'Milano'}]
with open('contatti.csv', 'w', newline='', encoding='utf-8') as file:
    scrittore = csv.DictWriter(file, fieldnames=['nome', 'citta'])
    scrittore.writeheader()
    scrittore.writerows(contatti)
print(Path('contatti.csv').read_text(encoding='utf-8'), end='')
```

```uscita
nome,citta
Anna,Roma
Marco,Milano
```

## Salvare dati in un file JSON {#json-file-scrivi}
sintassi: json.dump(dati, file, ensure_ascii=False, indent=2)
cosa: `json.dump` scrive un dizionario o una lista come JSON direttamente in un file aperto.
cerca: json dump salvare scrivere file serializzare indent ensure_ascii
concetto: file.scrivi-json
livello: base
vedi: py.json-file-leggi, py.json-default, py.json-indent

Con `ensure_ascii=False` gli accenti restano leggibili invece di diventare `\u00E8`.

```python
import json
from pathlib import Path

anna = {'nome': 'Anna', 'gruppi': ['Famiglia'], 'preferito': True}
with open('anna.json', 'w', encoding='utf-8') as file:
    json.dump(anna, file, ensure_ascii=False, indent=2)
print(Path('anna.json').read_text(encoding='utf-8'))
```

```uscita
{
  "nome": "Anna",
  "gruppi": [
    "Famiglia"
  ],
  "preferito": true
}
```

## Leggere un file JSON {#json-file-leggi}
sintassi: json.load(file)
cosa: `json.load` legge un file JSON e lo trasforma in dizionari, liste, numeri, testi, booleani e `None`.
cerca: json load leggere file parse deserializzare dict leggere json config
concetto: file.leggi-json
livello: base
vedi: py.json-file-scrivi

```python
import json
from pathlib import Path

Path('anna.json').write_text('{"nome": "Anna", "preferito": true}', encoding='utf-8')
with open('anna.json', encoding='utf-8') as file:
    anna = json.load(file)
print(anna['nome'], anna['preferito'])
```

```uscita
Anna True
```

## Leggere un file binario {#file-binario}
sintassi: open(percorso, 'rb')   /   Path.read_bytes()
cosa: Con il modo `'rb'` ottieni oggetti `bytes` invece di testo: servono per immagini, archivi e qualunque formato non testuale.
cerca: binario bytes rb wb read_bytes write_bytes immagine byte
concetto: file.leggi-binario
livello: medio
vedi: py.file-scrivi-binario, py.io-bytes-crea, py.io-struct-pack

```python
from pathlib import Path

Path('dati.bin').write_bytes(bytes([0, 1, 2, 255]))
with open('dati.bin', 'rb') as file:
    contenuto = file.read()
print(list(contenuto), len(contenuto))
```

```uscita
[0, 1, 2, 255] 4
```

## Creare una cartella temporanea {#tempfile-cartella}
sintassi: tempfile.TemporaryDirectory()   /   tempfile.NamedTemporaryFile()
cosa: `TemporaryDirectory` crea una cartella che sparisce, con tutto il contenuto, all’uscita dal `with`.
cerca: tempfile temporaneo temp cartella file temporaneo NamedTemporaryFile mkdtemp
concetto: file.temporaneo
livello: medio

```python
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as cartella:
    file = Path(cartella) / 'prova.txt'
    file.write_text('dati temporanei')
    print(file.read_text(), file.exists())
print(file.exists())
```

```uscita
dati temporanei True
False
```

## Scrivere un file binario {#file-scrivi-binario}
sintassi: open(percorso, 'wb')   /   Path.write_bytes(dati)
cosa: Con il modo `'wb'` si scrivono oggetti `bytes`, non testo: servono per immagini, archivi e formati non testuali; `'ab'` aggiunge in fondo.
cerca: wb scrivere binario bytes write_bytes salvare byte immagine
concetto: file.scrivi-binario
livello: base
vedi: py.file-binario, py.io-bytes-crea

Nel modo binario non esiste `encoding`: un testo va prima convertito con `.encode('utf-8')`.

```python
from pathlib import Path

with open('dati.bin', 'wb') as file:
    file.write(bytes([72, 105, 0, 255]))
    file.write('è'.encode('utf-8'))
Path('altro.bin').write_bytes(b'\x01\x02')
print(Path('dati.bin').read_bytes(), Path('altro.bin').stat().st_size)
```

```uscita
b'Hi\x00\xff\xc3\xa8' 2
```

## Usare os.path e os.listdir {#os-path-classico}
sintassi: os.path.join(a, b)  ·  os.path.exists(percorso)  ·  os.listdir(cartella)
cosa: Il modo vecchio di lavorare con i percorsi, ancora diffuso nel codice esistente: funzioni che lavorano su testi invece che su oggetti `Path`.
cerca: os.path.join os.listdir os.makedirs os.remove splitext basename isfile
livello: base
vedi: py.pathlib-unisci, py.pathlib-parti, py.pathlib-iterdir

Nel codice nuovo preferisci `pathlib`: `os.path.join(a, b)` diventa `Path(a) / b`.

```python
import os

os.makedirs('dati/2027', exist_ok=True)
percorso = os.path.join('dati', 'rubrica.txt')
with open(percorso, 'w', encoding='utf-8') as file:
    file.write('Anna')
print(os.path.exists(percorso), os.path.isfile(percorso), os.path.isdir('dati'))
print(os.path.basename(percorso), os.path.splitext(percorso)[1])
print(sorted(os.listdir('dati')))
os.remove(percorso)
```

```uscita
True True True
rubrica.txt .txt
['2027', 'rubrica.txt']
```

## Creare una cartella {#pathlib-mkdir-una}
sintassi: percorso.mkdir()
cosa: Crea una sola cartella; dà `FileExistsError` se c’è già e `FileNotFoundError` se manca la cartella che la contiene.
cerca: mkdir creare cartella directory nuova os.mkdir FileExistsError
concetto: cartella.crea
livello: base
vedi: py.pathlib-mkdir

```python
from pathlib import Path

archivio = Path('archivio')
archivio.mkdir()
try:
    archivio.mkdir()
except FileExistsError:
    print('esiste già')
print(archivio.is_dir())
```

```uscita
esiste già
True
```

## Verificare se una cartella esiste {#pathlib-is-dir}
sintassi: percorso.is_dir()
cosa: Dice se il percorso esiste ed è una cartella; per un file o un percorso che non c’è restituisce `False`.
cerca: is_dir isdir esiste cartella directory os.path.isdir controllare
concetto: cartella.esiste
livello: base
vedi: py.pathlib-exists

```python
from pathlib import Path

Path('dati').mkdir()
Path('nota.txt').write_text('x')
print(Path('dati').is_dir(), Path('nota.txt').is_dir(), Path('manca').is_dir())
```

```uscita
True False False
```
