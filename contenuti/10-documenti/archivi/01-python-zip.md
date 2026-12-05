---
argomento: python-zip
titolo: Python: archivi ZIP
intro: Il modulo `zipfile` crea, legge e controlla archivi ZIP. Le voci base (creare, estrarre tutto, gzip) sono già in `py`; qui le operazioni di uso quotidiano, con lo stesso gesto affiancato negli altri linguaggi.
---

## Creare un archivio ZIP decidendo i nomi interni {#py-zip-crea}
sintassi: ZipFile(nome, 'w', ZIP_DEFLATED).write(file, arcname=nome_interno)
cosa: `write` aggiunge un file da disco; `arcname` è il nome che avrà dentro lo ZIP (senza di lui entra con il percorso dato). `writestr` crea una voce da un testo o da byte.
cerca: zipfile zip creare archivio comprimere zippare arcname writestr write ZIP_DEFLATED nome interno
concetto: archivio.zip-crea
livello: base
vedi: py.zip-crea, archivi.cs-zip-crea, archivi.java-zip-crea, archivi.rust-zip-crea, archivi.go-zip-crea, archivi.js-zip-crea

Usa sempre `arcname` con percorsi relativi e barre normali: un percorso assoluto finirebbe dentro lo ZIP così com’è.

```python
import zipfile
from pathlib import Path

Path('rubrica.csv').write_text('id,nome\n1,Anna\n', encoding='utf-8')
with zipfile.ZipFile('copia.zip', 'w', zipfile.ZIP_DEFLATED) as archivio:
    archivio.write('rubrica.csv', arcname='dati/rubrica.csv')
    archivio.writestr('leggimi.txt', 'Una copia della rubrica.')
    print(archivio.namelist())
```

```uscita
['dati/rubrica.csv', 'leggimi.txt']
```

## Elencare le voci con le loro misure {#py-zip-elenca}
sintassi: ZipFile(nome).infolist() · voce.filename · voce.file_size · voce.compress_size
cosa: `infolist` restituisce un oggetto `ZipInfo` per ogni voce, con nome, misura originale, misura compressa, data e CRC. Le cartelle hanno un nome che finisce con `/`.
cerca: zipfile infolist ZipInfo file_size compress_size elencare contenuto namelist date_time CRC cartelle
concetto: archivio.zip-elenca
livello: base
vedi: py.zip-estrai, archivi.cs-zip-elenca, archivi.java-zip-elenca, archivi.rust-zip-elenca, archivi.go-zip-elenca

`namelist()` dà solo i nomi. `voce.date_time` è una tupla (anno, mese, giorno, ora, minuto, secondo), senza fuso orario.

```python
import zipfile

with zipfile.ZipFile('archivio.zip') as archivio:
    for voce in archivio.infolist():
        print(voce.filename, voce.file_size, voce.compress_size)
```

```uscita
dati/ 0 0
immagini/ 0 0
leggimi.txt 90 79
dati/rubrica.csv 623 315
dati/nota.txt 43 43
immagini/logo.png 3582 3496
```

## Leggere una voce senza estrarla {#py-zip-leggi}
sintassi: ZipFile(nome).read(voce) · ZipFile(nome).open(voce)
cosa: `read` restituisce i byte di una voce, senza scrivere niente su disco. `open` dà un file da leggere a pezzi, utile quando la voce è grande.
cerca: zipfile read open leggere file dentro zip senza estrarre byte decode KeyError
concetto: archivio.zip-leggi
livello: base
vedi: archivi.py-zip-righe, archivi.cs-zip-leggi, archivi.java-zip-leggi, archivi.rust-zip-leggi, archivi.go-zip-leggi, archivi.js-zip-leggi

Se la voce non esiste, `read` solleva `KeyError`. Decodifica i byte con `.decode('utf-8')`.

```python
import zipfile

with zipfile.ZipFile('archivio.zip') as archivio:
    testo = archivio.read('leggimi.txt').decode('utf-8')
    print(testo.splitlines()[0])
    try:
        archivio.read('manca.txt')
    except KeyError as errore:
        print('assente:', errore)
```

```uscita
Archivio di prova del Prontuario Pratico.
assente: "There is no item named 'manca.txt' in the archive"
```

## Leggere un CSV dentro uno ZIP riga per riga {#py-zip-righe}
sintassi: io.TextIOWrapper(archivio.open(voce), encoding='utf-8')
cosa: `open` dà un file di byte. Avvolgilo in `io.TextIOWrapper` per ottenere un file di testo e passalo a `csv` o a un ciclo `for`, senza estrarre né caricare tutto in memoria.
cerca: zipfile open TextIOWrapper csv DictReader leggere csv dentro zip riga per riga
livello: medio
vedi: archivi.py-zip-leggi

Funziona allo stesso modo per un `.gz` con `gzip.open(nome, 'rt')`.

```python
import csv
import io
import zipfile

with zipfile.ZipFile('archivio.zip') as archivio:
    with archivio.open('dati/rubrica.csv') as grezzo:
        righe = csv.DictReader(io.TextIOWrapper(grezzo, encoding='utf-8'))
        nomi = [riga['nome'] for riga in righe]
print(len(nomi), nomi[:3])
```

```uscita
8 ['Anna', 'Marco', 'Giulia']
```

## Estrarre un solo file {#py-zip-estrai-uno}
sintassi: ZipFile(nome).extract(voce, cartella)
cosa: `extract` scompatta una sola voce nella cartella indicata, ricreando le sottocartelle, e restituisce il percorso del file scritto.
cerca: zipfile extract estrarre un file singolo scompattare voce cartella destinazione percorso
livello: medio
vedi: archivi.cs-zip-estrai, archivi.rust-zip-estrai, archivi.go-zip-estrai

Il file viene scritto in `cartella/dati/rubrica.csv`: il percorso interno si mantiene. Per un nome diverso leggi con `read` e scrivi tu.

```python
import zipfile

with zipfile.ZipFile('archivio.zip') as archivio:
    percorso = archivio.extract('dati/rubrica.csv', 'fuori')
print(percorso.replace('\\', '/'))
```

```uscita
fuori/dati/rubrica.csv
```

## Estrarre tutto in una cartella {#py-zip-estrai}
sintassi: ZipFile(nome).extractall(cartella)
cosa: `extractall` scompatta ogni voce nella cartella, creandola se serve. `zipfile` toglie da solo i `..` e i percorsi assoluti dai nomi, quindi la zip slip non esce dalla cartella.
cerca: zipfile extractall estrarre decomprimere scompattare cartella unzip zip slip percorso sicuro
concetto: archivio.zip-estrai
livello: base
vedi: py.zip-estrai, archivi.py-zip-estrai-uno, archivi.cs-zip-estrai, archivi.java-zip-estrai, archivi.rust-zip-estrai, archivi.go-zip-estrai, archivi.js-zip-estrai

I nomi sono al sicuro, ma non le misure: controlla anche quanti byte escono (vedi «Bomba di decompressione»).

```python
import zipfile
from pathlib import Path

with zipfile.ZipFile('archivio.zip') as archivio:
    archivio.extractall('fuori')
file = sorted(p.relative_to('fuori').as_posix() for p in Path('fuori').rglob('*') if p.is_file())
print(file)
```

```uscita
['dati/nota.txt', 'dati/rubrica.csv', 'immagini/logo.png', 'leggimi.txt']
```

## Comprimere un’intera cartella {#py-zip-cartella}
sintassi: Path(cartella).rglob('*') · archivio.write(file, file.relative_to(cartella))
cosa: Scorri la cartella con `rglob` e aggiungi ogni file con un nome interno relativo, così lo ZIP non contiene il percorso assoluto del tuo computer.
cerca: zipfile cartella ricorsiva rglob walk comprimere directory intera relative_to zippare sottocartelle
concetto: archivio.zip-cartella
livello: base
vedi: archivi.py-shutil-archivio, archivi.cs-zip-cartella, archivi.java-zip-cartella, archivi.go-zip-cartella, archivi.js-zip-cartella, archivi.rust-zip-cartella

Le cartelle vuote non vengono salvate se aggiungi solo i file: per mantenerle scrivi anche le directory con `archivio.write(cartella, nome)`.

```python
import zipfile
from pathlib import Path

base = Path('progetto')
(base / 'src').mkdir(parents=True)
(base / 'leggimi.txt').write_text('ciao', encoding='utf-8')
(base / 'src' / 'main.py').write_text('print(1)', encoding='utf-8')
with zipfile.ZipFile('progetto.zip', 'w', zipfile.ZIP_DEFLATED) as archivio:
    for file in sorted(base.rglob('*')):
        if file.is_file():
            archivio.write(file, file.relative_to(base))
    print(archivio.namelist())
```

```uscita
['leggimi.txt', 'src/main.py']
```

## Archiviare e scompattare con shutil {#py-shutil-archivio}
sintassi: shutil.make_archive(base, formato, cartella) · shutil.unpack_archive(file, cartella)
cosa: `make_archive` crea in una riga uno `zip`, `tar`, `gztar`, `bztar` o `xztar` da una cartella e restituisce il nome del file. `unpack_archive` riconosce il formato dall’estensione.
cerca: shutil make_archive unpack_archive gztar zip tar comprimere cartella una riga formato get_archive_formats
concetto: archivio.zip-cartella
livello: base
vedi: archivi.py-zip-cartella, archivi.py-tar-estrai

`root_dir` decide da dove parte il percorso interno. `unpack_archive` con un tar accetta `filter='data'` (vedi la sicurezza dei TAR).

```python
import shutil
from pathlib import Path

Path('progetto/src').mkdir(parents=True)
Path('progetto/src/main.py').write_text('print(1)', encoding='utf-8')
nome = shutil.make_archive('copia', 'gztar', root_dir='progetto')
print(Path(nome).name)
shutil.unpack_archive(nome, 'ripristino', filter='data')
print(Path('ripristino/src/main.py').read_text(encoding='utf-8'))
```

```uscita
copia.tar.gz
print(1)
```

## Aggiungere file a uno ZIP esistente {#py-zip-aggiungi}
sintassi: ZipFile(nome, 'a')
cosa: Il modo `'a'` apre uno ZIP esistente e aggiunge voci in coda, senza ricomprimere le altre. Non puoi sostituire né eliminare una voce: per farlo riscrivi lo ZIP.
cerca: zipfile append aggiungere file zip esistente modo a aggiornare sostituire eliminare voce
concetto: archivio.zip-aggiungi
livello: medio
vedi: archivi.cs-zip-aggiungi, archivi.js-zip-aggiungi, archivi.java-zip-fs, archivi.rust-zip-aggiungi, archivi.go-zip-aggiungi

Aggiungere due volte lo stesso nome non dà errore, solo un avviso: nello ZIP restano due voci e vince l’ultima.

```python
import shutil
import zipfile

shutil.copy('archivio.zip', 'copia.zip')
with zipfile.ZipFile('copia.zip', 'a') as archivio:
    archivio.writestr('dati/nuovo.txt', 'aggiunto dopo')
with zipfile.ZipFile('copia.zip') as archivio:
    print(len(archivio.namelist()), archivio.namelist()[-1])
```

```uscita
7 dati/nuovo.txt
```

## Scegliere il metodo di compressione {#py-zip-livello}
sintassi: ZipFile(nome, 'w', compression=ZIP_DEFLATED, compresslevel=9)
cosa: `ZIP_STORED` non comprime, `ZIP_DEFLATED` è il metodo comune, `ZIP_BZIP2` e `ZIP_LZMA` comprimono di più ma i programmi vecchi non li aprono. `compresslevel`: DEFLATED 0–9, BZIP2 1–9.
cerca: zipfile ZIP_STORED ZIP_DEFLATED ZIP_BZIP2 ZIP_LZMA compresslevel livello compressione metodo velocità
concetto: archivio.zip-livello
livello: medio
vedi: archivi.cs-zip-livello, archivi.js-zip-livello, archivi.java-zip-crea

Per file già compressi (JPEG, MP4, ZIP) usa `ZIP_STORED`: comprimere di nuovo fa solo perdere tempo.

```python
import io
import zipfile

testo = ('riga di log ripetuta\n' * 500).encode('utf-8')
misure = {}
for nome, metodo in (('stored', zipfile.ZIP_STORED), ('deflated', zipfile.ZIP_DEFLATED)):
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, 'w', metodo) as archivio:
        archivio.writestr('log.txt', testo)
    misure[nome] = len(buffer.getvalue())
print(misure['stored'] > misure['deflated'])
```

```uscita
True
```

## Creare e leggere uno ZIP in memoria {#py-zip-memoria}
sintassi: ZipFile(io.BytesIO(), 'w') · buffer.getvalue()
cosa: `ZipFile` accetta qualunque oggetto simile a un file: con `io.BytesIO` crei e leggi archivi senza toccare il disco, per esempio per una risposta HTTP o un allegato.
cerca: zipfile BytesIO memoria in memory zip byte download risposta http allegato getvalue
concetto: archivio.zip-memoria
livello: medio
vedi: archivi.cs-zip-memoria, archivi.java-zip-memoria, archivi.go-zip-memoria, archivi.js-zip-memoria

Per rileggere il buffer appena scritto chiama `buffer.seek(0)` oppure passa `buffer.getvalue()` a un nuovo `BytesIO`.

```python
import io
import zipfile

buffer = io.BytesIO()
with zipfile.ZipFile(buffer, 'w', zipfile.ZIP_DEFLATED) as archivio:
    archivio.writestr('nota.txt', 'Tre gruppi, otto contatti.')
dati = buffer.getvalue()
print(dati[:2], zipfile.is_zipfile(io.BytesIO(dati)))
with zipfile.ZipFile(io.BytesIO(dati)) as archivio:
    print(archivio.read('nota.txt').decode('utf-8'))
```

```uscita
b'PK' True
Tre gruppi, otto contatti.
```

## Controllare che uno ZIP non sia danneggiato {#py-zip-verifica}
sintassi: ZipFile(nome).testzip() · zipfile.is_zipfile(nome) · except zipfile.BadZipFile
cosa: `testzip` rilegge ogni voce e confronta il CRC: restituisce il nome della prima voce danneggiata, oppure `None` se è tutto a posto. `BadZipFile` indica un file che non è uno ZIP valido.
cerca: zipfile testzip BadZipFile is_zipfile CRC integrità controllare corrotto danneggiato verificare checksum
livello: avanzato
concetto: archivio.zip-verifica
vedi: archivi.js-zip-verifica, archivi.py-zip-leggi

`testzip` legge tutto l’archivio: su file molto grandi è lento. Un file troncato fa fallire già l’apertura con `BadZipFile`.

```python
import io
import zipfile

buffer = io.BytesIO()
with zipfile.ZipFile(buffer, 'w', zipfile.ZIP_STORED) as archivio:
    archivio.writestr('a.txt', 'ciao mondo')
rovinato = bytearray(buffer.getvalue())
posizione = rovinato.index(b'ciao')
rovinato[posizione:posizione + 4] = b'CIAO'
with zipfile.ZipFile(io.BytesIO(buffer.getvalue())) as archivio:
    print(archivio.testzip())
with zipfile.ZipFile(io.BytesIO(bytes(rovinato))) as archivio:
    print(archivio.testzip())
```

```uscita
None
a.txt
```

## Aprire uno ZIP protetto da password {#py-zip-password}
sintassi: ZipFile(nome).read(voce, pwd=b'password') · extractall(cartella, pwd=b'password')
cosa: `read`, `extract` e `extractall` accettano `pwd=` (in byte) per aprire uno ZIP cifrato con il vecchio schema ZipCrypto. Senza password dà `RuntimeError`.
cerca: zipfile password pwd cifrato encrypted protetto setpassword ZipCrypto decifrare Bad password
concetto: archivio.zip-password
livello: medio
vedi: archivi.rust-zip-password, archivi.py-zip-leggi

`zipfile` non legge gli ZIP con AES (7-Zip, WinZip), non sa crearne di protetti (servono `pyzipper` o `zip -P`) e con una password sbagliata dà «Bad password». In C#, Java e Go la libreria standard non gestisce gli ZIP con password.

```python prepara
from pathlib import Path

# Python non sa scrivere ZIP con password: questo ne contiene uno già pronto
# (segreto.txt, password «ciao»).
Path('protetto.zip').write_bytes(bytes.fromhex(
    '504b03041400010000000000215aed22eb53170000000b0000000b0000007365677265746f2e74'
    '78741053a207dfaa34578730ee089f83cc33b106afe31360fc504b010214001400010000000000'
    '215aed22eb53170000000b0000000b00000000000000000000000000000000007365677265746f'
    '2e747874504b0506000000000100010039000000400000000000'
))
```

```python
import zipfile

with zipfile.ZipFile('protetto.zip') as archivio:
    print(archivio.infolist()[0].flag_bits & 1)
    try:
        archivio.read('segreto.txt')
    except RuntimeError as errore:
        print(errore)
    print(archivio.read('segreto.txt', pwd=b'ciao').decode('utf-8'))
```

```uscita
1
File 'segreto.txt' is encrypted, password required for extraction
Codice 1234
```
