---
argomento: archivi-formati
titolo: Archivi ZIP, gzip, XML e CSV italiano
intro: Creare e aprire archivi ZIP e file gzip, leggere XML con ElementTree e i CSV con il punto e virgola.
---

## Creare un archivio ZIP {#zip-crea}
sintassi: zipfile.ZipFile(nome, 'w', zipfile.ZIP_DEFLATED).write(file)
cosa: Apre un archivio in scrittura e aggiunge file con `write` (da un file su disco) o `writestr` (da un testo); `ZIP_DEFLATED` li comprime.
cerca: zip zipfile creare archivio comprimere file cartella writestr deflated
concetto: shell.archivia
livello: medio
vedi: py.zip-estrai, py.shutil-copytree

Per comprimere un’intera cartella in una riga c’è `shutil.make_archive('nome', 'zip', 'cartella')`.

```python
import zipfile
from pathlib import Path

Path('a.txt').write_text('uno', encoding='utf-8')
with zipfile.ZipFile('archivio.zip', 'w', zipfile.ZIP_DEFLATED) as archivio:
    archivio.write('a.txt')
    archivio.writestr('note/b.txt', 'due')
    print(archivio.namelist())
print(Path('archivio.zip').stat().st_size > 0)
```

```uscita
['a.txt', 'note/b.txt']
True
```

## Leggere ed estrarre un archivio ZIP {#zip-estrai}
sintassi: ZipFile(nome).namelist()  ·  .read(nome)  ·  .extractall(cartella)
cosa: `namelist` elenca i file, `read` ne legge uno in byte senza estrarlo, `extractall` li scompatta in una cartella.
cerca: zip unzip estrarre scompattare archivio extractall namelist zipfile leggere
concetto: shell.estrai
livello: medio
vedi: py.zip-crea

Per leggere un file dell’archivio come un file normale usa `archivio.open(nome)`.

```python
import zipfile
from pathlib import Path

with zipfile.ZipFile('archivio.zip', 'w') as archivio:
    archivio.writestr('a.txt', 'uno')
    archivio.writestr('note/b.txt', 'due')
with zipfile.ZipFile('archivio.zip') as archivio:
    print(archivio.namelist())
    print(archivio.read('note/b.txt').decode('utf-8'))
    archivio.extractall('estratto')
print(sorted(p.name for p in Path('estratto').rglob('*.txt')))
```

```uscita
['a.txt', 'note/b.txt']
due
['a.txt', 'b.txt']
```

## Comprimere un file con gzip {#gzip-file}
sintassi: gzip.open(nome, 'wt', encoding='utf-8')  ·  gzip.compress(byte)
cosa: `gzip.open` si usa come `open`, ma scrive e legge un file `.gz` comprimendo e decomprimendo da solo; `gzip.compress` lavora sui byte in memoria.
cerca: gzip comprimere decomprimere .gz compress decompress file compresso log
concetto: file.comprimi
livello: medio
vedi: py.zip-crea

I modi `'wt'` e `'rt'` trattano testo, `'wb'` e `'rb'` byte.

```python
import gzip
from pathlib import Path

with gzip.open('log.txt.gz', 'wt', encoding='utf-8') as file:
    file.write('riga di log\n' * 1000)
with gzip.open('log.txt.gz', 'rt', encoding='utf-8') as file:
    print(len(file.read()))
print(Path('log.txt.gz').stat().st_size < 200)
```

```uscita
12000
True
```

## Leggere un file XML con ElementTree {#xml-etree}
sintassi: ET.fromstring(testo)  ·  ET.parse(file).getroot()  ·  radice.findall('tag')
cosa: `ElementTree` legge l’XML come un albero di elementi: `find` e `findall` cercano per nome del tag, `.text` è il contenuto e `.get('nome')` un attributo.
cerca: xml ElementTree parse fromstring findall tag attributo albero leggere
concetto: formato.xml-leggi
livello: medio
vedi: py.json-loads

Per XML che arriva da fonti non fidate usa la libreria esterna `defusedxml`: `ElementTree` non è protetto contro gli attacchi con entità annidate.

```python
import xml.etree.ElementTree as ET

xml = '''<rubrica>
  <contatto citta="Roma"><nome>Anna</nome></contatto>
  <contatto citta="Milano"><nome>Marco</nome></contatto>
</rubrica>'''
radice = ET.fromstring(xml)
for contatto in radice.findall('contatto'):
    print(contatto.find('nome').text, contatto.get('citta'))
```

```uscita
Anna Roma
Marco Milano
```

## Leggere un CSV con il punto e virgola {#csv-punto-e-virgola}
sintassi: csv.reader(file, delimiter=';')
cosa: I CSV esportati da Excel in italiano separano i campi con `;`, perché la virgola è il separatore dei decimali: indica `delimiter=';'` in lettura e in scrittura.
cerca: csv delimiter punto e virgola excel italiano separatore decimali
livello: base
vedi: py.csv-leggi, py.io-utf8-sig

I numeri con la virgola restano testi: converti con `.replace(',', '.')`.

```python
import csv
import io

dati = 'nome;prezzo\nPane;1,50\nLatte;0,99\n'
for riga in csv.DictReader(io.StringIO(dati), delimiter=';'):
    prezzo = float(riga['prezzo'].replace(',', '.'))
    print(riga['nome'], prezzo)
```

```uscita
Pane 1.5
Latte 0.99
```
