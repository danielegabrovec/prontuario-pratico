---
argomento: python-tar-compressione
titolo: Python: TAR e compressione (gzip, bz2, xz, zlib)
intro: `tarfile` impacchetta file e cartelle (TAR), `gzip`, `bz2` e `lzma` li comprimono: insieme danno `.tar.gz`, `.tar.bz2` e `.tar.xz`. `zlib` è il motore sotto gzip e ZIP.
---

## Creare un archivio tar.gz {#py-tar-crea}
sintassi: tarfile.open(nome, 'w:gz').add(percorso, arcname=nome_interno)
cosa: `add` aggiunge un file o un’intera cartella (in modo ricorsivo). Il modo `'w:gz'` comprime con gzip, `'w:bz2'` con bzip2, `'w:xz'` con xz, `'w'` non comprime.
cerca: tarfile tar gz creare archivio add arcname w:gz w:bz2 w:xz comprimere cartella
concetto: archivio.tar-crea
livello: base
vedi: bash.tar-crea, archivi.py-tar-elenca, archivi.cs-tar-crea, archivi.java-tar-crea, archivi.rust-tar-crea, archivi.go-tar-crea

Senza `arcname` il percorso interno è quello che passi: un percorso assoluto entra con le sue cartelle. Usa `arcname='.'` o un nome corto.

```python
import tarfile
from pathlib import Path

Path('progetto/src').mkdir(parents=True)
Path('progetto/leggimi.txt').write_text('ciao', encoding='utf-8')
Path('progetto/src/main.py').write_text('print(1)', encoding='utf-8')
with tarfile.open('progetto.tar.gz', 'w:gz') as archivio:
    archivio.add('progetto', arcname='progetto')
    print(sorted(archivio.getnames()))
```

```uscita
['progetto', 'progetto/leggimi.txt', 'progetto/src', 'progetto/src/main.py']
```

## Elencare il contenuto di un tar {#py-tar-elenca}
sintassi: tarfile.open(nome).getmembers() · membro.name · membro.size · membro.isdir()
cosa: `getmembers` restituisce un `TarInfo` per ogni voce, con nome, misura, permessi, proprietario e data. `getnames` dà solo i nomi. Il modo `'r:*'` riconosce da solo la compressione.
cerca: tarfile getmembers getnames TarInfo elencare contenuto tar isdir isfile size mode listare
concetto: archivio.tar-elenca
livello: base
vedi: bash.tar-elenca, archivi.py-tar-crea, archivi.cs-tar-elenca, archivi.rust-tar-elenca, archivi.go-tar-elenca

Aprire con `'r:gz'` un file che non è gzip dà `ReadError`; con `'r:*'` Python prova tutti i formati.

```python
import tarfile

with tarfile.open('archivio.tar.gz', 'r:*') as archivio:
    for membro in archivio.getmembers():
        tipo = 'cartella' if membro.isdir() else 'file'
        print(membro.name, membro.size, tipo)
```

```uscita
dati 0 cartella
immagini 0 cartella
leggimi.txt 90 file
dati/rubrica.csv 623 file
dati/nota.txt 43 file
immagini/logo.png 3582 file
```

## Estrarre un tar in sicurezza {#py-tar-estrai}
sintassi: archivio.extractall(cartella, filter='data')
cosa: Il filtro `'data'` rifiuta percorsi assoluti, `..` e link che escono dalla cartella, e toglie i permessi pericolosi. Da Python 3.14 è il filtro predefinito; in 3.12 e 3.13 va indicato.
cerca: tarfile extractall filter data sicuro path traversal estrarre decomprimere tar tar.gz FilterError
concetto: archivio.tar-estrai
livello: base
vedi: archivi.py-tar-filtro-sicurezza, archivi.py-shutil-archivio, archivi.cs-tar-estrai, archivi.rust-tar-estrai, archivi.go-tar-leggi

Senza `filter` Python 3.12 e 3.13 avvisano che il comportamento cambierà. `filter='fully_trusted'` ripristina il vecchio, pericoloso, solo per archivi tuoi.

```python
import tarfile
from pathlib import Path

with tarfile.open('archivio.tar.gz') as archivio:
    archivio.extractall('fuori', filter='data')
print(sorted(p.relative_to('fuori').as_posix() for p in Path('fuori').rglob('*') if p.is_file()))
```

```uscita
['dati/nota.txt', 'dati/rubrica.csv', 'immagini/logo.png', 'leggimi.txt']
```

## Leggere un file del tar senza estrarlo {#py-tar-leggi}
sintassi: archivio.extractfile(nome).read()
cosa: `extractfile` restituisce un file di byte per la voce richiesta (oppure `None` se è una cartella). Per accedere a un membro un tar compresso va letto dall’inizio: è lento su archivi grandi.
cerca: tarfile extractfile leggere file dentro tar senza estrarre byte membro KeyError getmember
concetto: archivio.tar-leggi
livello: base
vedi: archivi.py-zip-leggi, archivi.go-tar-leggi, archivi.bash-tar-leggi

Se il nome non esiste `extractfile` solleva `KeyError`. Per una cartella restituisce `None`: controlla prima con `isfile()`.

```python
import tarfile

with tarfile.open('archivio.tar.gz') as archivio:
    nota = archivio.extractfile('dati/nota.txt')
    print(nota.read().decode('utf-8').strip())
    print(archivio.extractfile('dati'))
```

```uscita
Tre gruppi, otto contatti, sette chiamate.
None
```

## Escludere dei file mentre si archivia {#py-tar-filtro}
sintassi: archivio.add(percorso, filter=funzione)
cosa: Il parametro `filter` è una funzione che riceve ogni `TarInfo`: restituiscilo per includerlo, restituisci `None` per saltarlo. Puoi anche cambiare nome e permessi prima di restituirlo.
cerca: tarfile add filter escludere ignorare file pyc node_modules gitignore TarInfo uid gid
livello: medio
concetto: archivio.tar-escludi
vedi: bash.tar-crea, archivi.bash-tar-escludi

Per un archivio riproducibile azzera anche `uid`, `gid`, `uname` e `mtime` nella stessa funzione.

```python
import tarfile
from pathlib import Path

Path('progetto/cache').mkdir(parents=True)
Path('progetto/main.py').write_text('print(1)', encoding='utf-8')
Path('progetto/cache/main.pyc').write_bytes(b'\x00')


def senza_cache(membro):
    return None if membro.name.endswith('.pyc') else membro


with tarfile.open('progetto.tar', 'w') as archivio:
    archivio.add('progetto', filter=senza_cache)
    print(sorted(archivio.getnames()))
```

```uscita
['progetto', 'progetto/cache', 'progetto/main.py']
```

## Comprimere e decomprimere byte con gzip {#py-gzip-memoria}
sintassi: gzip.compress(dati, compresslevel=9) · gzip.decompress(dati)
cosa: Le due funzioni lavorano sui byte in memoria: comode per una risposta HTTP o un campo di database. Il risultato comincia sempre con i due byte `1f 8b`.
cerca: gzip compress decompress byte memoria compresslevel magic number 1f8b comprimere testo stringa
concetto: archivio.gzip-memoria
livello: base
vedi: py.gzip-file, node.zlib-gzip-buffer, archivi.cs-gzip, archivi.java-gzip, archivi.go-gzip, archivi.rust-gzip

Un testo va prima convertito in byte (`.encode('utf-8')`). Il livello va da 0 (nessuna compressione) a 9.

```python
import gzip

testo = ('Anna Bianchi 333 000 0101\n' * 200).encode('utf-8')
compresso = gzip.compress(testo, compresslevel=9)
print(compresso[:2], len(compresso) < len(testo) // 10)
print(gzip.decompress(compresso) == testo)
```

```uscita
b'\x1f\x8b' True
True
```

## Comprimere un file grande a blocchi {#py-gzip-flusso}
sintassi: shutil.copyfileobj(sorgente, destinazione)
cosa: `copyfileobj` copia a blocchi da un file all’altro: con `gzip.open` in scrittura comprimi un file di qualunque dimensione senza caricarlo tutto in memoria.
cerca: gzip copyfileobj stream flusso file grande comprimere a blocchi memoria shutil decomprimere
concetto: file.comprimi
livello: medio
vedi: py.gzip-file, archivi.cs-gzip, archivi.java-gzip, archivi.go-gzip, archivi.rust-gzip

Per decomprimere inverti i ruoli: `gzip.open(nome, 'rb')` come sorgente e un file normale come destinazione.

```python
import gzip
import shutil
from pathlib import Path

Path('registro.log').write_text('evento\n' * 10000, encoding='utf-8')
with open('registro.log', 'rb') as sorgente, gzip.open('registro.log.gz', 'wb') as destinazione:
    shutil.copyfileobj(sorgente, destinazione)
with gzip.open('registro.log.gz', 'rb') as sorgente, open('copia.log', 'wb') as destinazione:
    shutil.copyfileobj(sorgente, destinazione)
print(Path('copia.log').read_bytes() == Path('registro.log').read_bytes())
```

```uscita
True
```

## Usare bzip2 e xz {#py-bz2-xz}
sintassi: bz2.compress(dati) · lzma.compress(dati) · bz2.open(nome, 'rt') · lzma.open(nome, 'rt')
cosa: `bz2` e `lzma` (formato xz) hanno la stessa interfaccia di `gzip`. Comprimono di più ma sono più lenti: xz è la scelta per distribuire file che si scaricano spesso.
cerca: bz2 lzma xz bzip2 comprimere formato confronto tar.xz tar.bz2 compress decompress open
concetto: archivio.formati
livello: medio
vedi: archivi.py-gzip-memoria, archivi.rust-bzip2, archivi.java-zip-crea

Per i dati già compressi (immagini, video) nessuno dei tre porta vantaggi.

```python
import bz2
import gzip
import lzma

testo = ('Anna Bianchi, Marco Conti, Giulia Amato\n' * 500).encode('utf-8')
for nome, comprimi, decomprimi in (
    ('gzip', gzip.compress, gzip.decompress),
    ('bz2', bz2.compress, bz2.decompress),
    ('xz', lzma.compress, lzma.decompress),
):
    pacchetto = comprimi(testo)
    print(nome, len(pacchetto) < len(testo) // 20, decomprimi(pacchetto) == testo)
```

```uscita
gzip True True
bz2 True True
xz True True
```

## Comprimere con zlib e calcolare il CRC {#py-zlib}
sintassi: zlib.compress(dati, livello) · zlib.crc32(dati) · zlib.compressobj(wbits=-15)
cosa: `zlib` produce il flusso `deflate` usato da PNG, ZIP e HTTP. `crc32` e `adler32` calcolano checksum veloci; con `wbits=-15` ottieni il deflate «grezzo», senza intestazione.
cerca: zlib compress decompress crc32 adler32 deflate wbits compressobj raw checksum flusso intestazione
livello: avanzato
vedi: node.zlib-crc32, archivi.py-gzip-memoria

`gzip` è `deflate` più un’intestazione e un CRC: le due forme non sono intercambiabili. Il CRC non protegge da manomissioni: usa `hashlib` per l’integrità.

```python
import zlib

dati = b'abc' * 100
con_intestazione = zlib.compress(dati, 9)
oggetto = zlib.compressobj(wbits=-15)
grezzo = oggetto.compress(dati) + oggetto.flush()
print(con_intestazione[:1], len(grezzo) < len(con_intestazione))
print(zlib.decompress(grezzo, -15) == dati, zlib.crc32(b'ciao'))
```

```uscita
b'x' True
True 3996799345
```
