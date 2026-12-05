---
argomento: rust-zip-flate2-tar
titolo: Rust: zip, flate2, tar e bzip2
intro: Rust non ha archivi nella libreria standard: si usano i crate `zip` (ZIP), `flate2` (gzip e deflate), `tar` (TAR) e `bzip2`. Si combinano: un `.tar.gz` è un `tar::Builder` che scrive su un `GzEncoder`.
---

## Creare un archivio ZIP {#rust-zip-crea}
sintassi: ZipWriter::new(file) · zip.start_file(nome, opzioni)? · zip.write_all(byte)? · zip.finish()?
cosa: `start_file` apre una nuova voce con il nome interno e le opzioni (metodo di compressione); poi scrivi i byte con `write_all`. `finish` chiude l’archivio scrivendo l’indice.
cerca: rust zip crate ZipWriter start_file SimpleFileOptions CompressionMethod Deflated finish creare zip comprimere
concetto: archivio.zip-crea
livello: base
vedi: archivi.py-zip-crea, archivi.js-zip-crea, archivi.cs-zip-crea, archivi.java-zip-crea, archivi.go-zip-crea

Senza `finish()` l’indice non viene scritto e lo ZIP risulta illeggibile. Per una cartella vuota c’è `add_directory`.

```rust
use std::fs::File;
use std::io::Write;
use zip::write::SimpleFileOptions;
use zip::{CompressionMethod, ZipArchive, ZipWriter};

let mut zip = ZipWriter::new(File::create("copia.zip")?);
let opzioni = SimpleFileOptions::default().compression_method(CompressionMethod::Deflated);
zip.start_file("dati/rubrica.csv", opzioni)?;
zip.write_all(b"id,nome\n1,Anna\n")?;
zip.start_file("leggimi.txt", opzioni)?;
zip.write_all(b"Una copia della rubrica.")?;
zip.finish()?;
println!("{}", ZipArchive::new(File::open("copia.zip")?)?.len());
```

```uscita
2
```

## Elencare le voci con le misure {#rust-zip-elenca}
sintassi: ZipArchive::new(file)? · archivio.by_index(i)? · voce.name() · voce.size() · voce.compressed_size()
cosa: `len()` dà il numero di voci; `by_index(i)` restituisce una `ZipFile` con nome, misura originale e misura compressa. `is_dir()` distingue le cartelle.
cerca: rust zip ZipArchive by_index name size compressed_size is_dir elencare contenuto len voci
concetto: archivio.zip-elenca
livello: base
vedi: archivi.py-zip-elenca, archivi.js-zip-elenca, archivi.cs-zip-elenca, archivi.java-zip-elenca, archivi.go-zip-elenca

`by_index` prende `&mut self`: l’archivio va dichiarato `let mut`. `name()` restituisce un `Result` e può contenere `..`: per scrivere su disco usa `enclosed_name()`.

```rust
use std::fs::File;
use zip::ZipArchive;

let mut archivio = ZipArchive::new(File::open("archivio.zip")?)?;
for i in 0..archivio.len() {
    let voce = archivio.by_index(i)?;
    println!("{} {} {}", voce.name()?, voce.size(), voce.compressed_size());
}
```

```uscita
dati/ 0 0
immagini/ 0 0
leggimi.txt 90 79
dati/rubrica.csv 623 315
dati/nota.txt 43 43
immagini/logo.png 3582 3496
```

## Leggere una voce senza estrarla {#rust-zip-leggi}
sintassi: archivio.by_name(nome)? · read_to_string(&mut testo)?
cosa: `by_name` restituisce la voce se esiste (altrimenti un errore `FileNotFound`); la `ZipFile` implementa `Read`, quindi la leggi con `read_to_string` o `read_to_end`.
cerca: rust zip by_name read_to_string read_to_end leggere file dentro zip senza estrarre FileNotFound
concetto: archivio.zip-leggi
livello: base
vedi: archivi.py-zip-leggi, archivi.js-zip-leggi, archivi.cs-zip-leggi, archivi.java-zip-leggi, archivi.go-zip-leggi

La voce prende in prestito l’archivio: finisci di leggerla prima di chiamare un altro metodo.

```rust
use std::fs::File;
use std::io::Read;
use zip::ZipArchive;

let mut archivio = ZipArchive::new(File::open("archivio.zip")?)?;
let mut testo = String::new();
archivio.by_name("dati/nota.txt")?.read_to_string(&mut testo)?;
println!("{}", testo.trim());
println!("{}", archivio.by_name("manca.txt").is_err());
```

```uscita
Tre gruppi, otto contatti, sette chiamate.
true
```

## Estrarre uno ZIP in una cartella {#rust-zip-estrai}
sintassi: archivio.extract(cartella)? · voce.enclosed_name()
cosa: `extract` scompatta tutto nella cartella, creandola se serve, e dà errore per i nomi che ne uscirebbero. Per un controllo voce per voce `enclosed_name()` dà `None` se il percorso è pericoloso.
cerca: rust zip extract enclosed_name zip slip path traversal estrarre decomprimere scompattare cartella
concetto: archivio.zip-estrai
livello: base
vedi: archivi.py-zip-estrai, archivi.js-zip-estrai, archivi.cs-zip-estrai, archivi.java-zip-estrai, archivi.go-zip-estrai

Anche con `extract` controlla la misura totale prima di scrivere: protegge dalla zip slip ma non dalle bombe di decompressione.

```rust
use std::fs::File;
use zip::ZipArchive;

let mut archivio = ZipArchive::new(File::open("archivio.zip")?)?;
archivio.extract("fuori")?;
println!("{}", std::fs::read_to_string("fuori/dati/nota.txt")?.trim());
let voce = archivio.by_index(2)?;
println!("{:?}", voce.enclosed_name());
```

```uscita
Tre gruppi, otto contatti, sette chiamate.
Some("leggimi.txt")
```

## Comprimere e decomprimere con gzip {#rust-gzip}
sintassi: GzEncoder::new(file, Compression::default()) · GzDecoder::new(file) · io::copy
cosa: `flate2` offre codificatori e decodificatori che avvolgono un `Write` o un `Read`. `io::copy` sposta i dati a blocchi, senza caricare l’intero file.
cerca: rust flate2 GzEncoder GzDecoder gzip comprimere decomprimere file io::copy Compression stream
concetto: file.comprimi
livello: base
vedi: archivi.py-gzip-flusso, archivi.js-gzip-flusso, archivi.cs-gzip, archivi.java-gzip, archivi.go-gzip

Ricordati di chiamare `finish()` sull’encoder: scrive l’ultimo blocco e il CRC.

```rust
use flate2::read::GzDecoder;
use flate2::write::GzEncoder;
use flate2::Compression;
use std::fs::File;
use std::io;

std::fs::write("registro.log", "evento\n".repeat(10000))?;
let mut sorgente = File::open("registro.log")?;
let mut gzip = GzEncoder::new(File::create("registro.log.gz")?, Compression::best());
io::copy(&mut sorgente, &mut gzip)?;
gzip.finish()?;
let copiati = io::copy(&mut GzDecoder::new(File::open("registro.log.gz")?), &mut io::sink())?;
println!("{copiati}");
```

```uscita
70000
```

## Comprimere byte in memoria {#rust-gzip-memoria}
sintassi: GzEncoder::new(Vec::new(), livello) · encoder.write_all(byte)? · encoder.finish()?
cosa: Scrivendo su un `Vec<u8>` comprimi in memoria: `finish()` restituisce il vettore con i byte gzip. Per decomprimere, `GzDecoder::new(&byte[..])` e `read_to_end`.
cerca: rust flate2 GzEncoder Vec byte memoria comprimere in memory read_to_end finish ZlibEncoder
concetto: archivio.gzip-memoria
livello: avanzato
vedi: archivi.py-gzip-memoria, archivi.js-fflate-gzip, archivi.java-gzip

`ZlibEncoder` e `DeflateEncoder` hanno la stessa interfaccia e producono gli altri due formati.

```rust
use flate2::read::GzDecoder;
use flate2::write::GzEncoder;
use flate2::Compression;
use std::io::{Read, Write};

let testo = "Anna Bianchi 333 000 0101\n".repeat(200);
let mut encoder = GzEncoder::new(Vec::new(), Compression::best());
encoder.write_all(testo.as_bytes())?;
let compresso = encoder.finish()?;
let mut indietro = String::new();
GzDecoder::new(&compresso[..]).read_to_string(&mut indietro)?;
println!("{:02x?} {} {}", &compresso[..2], compresso.len() < testo.len() / 10, indietro == testo);
```

```uscita
[1f, 8b] true true
```

## Creare un archivio tar.gz {#rust-tar-crea}
sintassi: tar::Builder::new(GzEncoder) · costruttore.append_dir_all(nome_interno, cartella)?
cosa: `append_dir_all` aggiunge una cartella in modo ricorsivo con il nome interno scelto; `append_path` e `append_data` aggiungono singoli file o byte. Alla fine chiudi sia il Builder sia l’encoder.
cerca: rust tar Builder append_dir_all append_path append_data GzEncoder creare tar gz archivio tgz
concetto: archivio.tar-crea
livello: base
vedi: archivi.py-tar-crea, archivi.cs-tar-crea, archivi.java-tar-crea, archivi.go-tar-crea

`into_inner()` termina il TAR e restituisce l’encoder: chiama poi `finish()` su di esso.

```rust
use flate2::write::GzEncoder;
use flate2::Compression;
use std::fs::File;
use tar::Builder;

std::fs::create_dir_all("progetto/src")?;
std::fs::write("progetto/leggimi.txt", "ciao")?;
std::fs::write("progetto/src/lib.rs", "pub fn uno() {}")?;
let gzip = GzEncoder::new(File::create("progetto.tar.gz")?, Compression::default());
let mut tar = Builder::new(gzip);
tar.append_dir_all("progetto", "progetto")?;
tar.into_inner()?.finish()?;
println!("{}", std::fs::metadata("progetto.tar.gz")?.len() > 0);
```

```uscita
true
```

## Elencare il contenuto di un tar.gz {#rust-tar-elenca}
sintassi: Archive::new(GzDecoder::new(file)).entries()? · voce.path()? · voce.header().size()?
cosa: `entries()` restituisce un iteratore sulle voci in ordine: ognuna ha il percorso (`path()`), l’intestazione con la misura e il tipo, e si può leggere come uno `Read`.
cerca: rust tar Archive entries path header size GzDecoder elencare contenuto tar gz
concetto: archivio.tar-elenca
livello: medio
vedi: archivi.py-tar-elenca, archivi.cs-tar-elenca, archivi.java-tar-elenca, archivi.go-tar-elenca

L’iteratore consuma lo stream: per rileggere le voci riapri il file.

```rust
use flate2::read::GzDecoder;
use std::fs::File;
use tar::Archive;

let mut archivio = Archive::new(GzDecoder::new(File::open("archivio.tar.gz")?));
for voce in archivio.entries()? {
    let voce = voce?;
    println!("{} {}", voce.path()?.display(), voce.header().size()?);
}
```

```uscita
dati/ 0
immagini/ 0
leggimi.txt 90
dati/rubrica.csv 623
dati/nota.txt 43
immagini/logo.png 3582
```

## Estrarre un tar.gz in modo sicuro {#rust-tar-estrai}
sintassi: Archive::new(GzDecoder::new(file)).unpack(cartella)?
cosa: `unpack` scrive tutte le voci nella cartella e scarta i percorsi assoluti e i `..`. Per il controllo voce per voce usa `entries()` con `unpack_in(cartella)`, che dà `false` per un percorso pericoloso.
cerca: rust tar unpack unpack_in estrarre decomprimere scompattare tar gz cartella path traversal
concetto: archivio.tar-estrai
livello: medio
vedi: archivi.py-tar-estrai, archivi.cs-tar-estrai, archivi.java-tar-elenca, archivi.go-tar-leggi

Anche i collegamenti simbolici dentro il TAR possono essere un problema: ignorali o rifiutali per archivi non fidati.

```rust
use flate2::read::GzDecoder;
use std::fs::File;
use tar::Archive;

let mut archivio = Archive::new(GzDecoder::new(File::open("archivio.tar.gz")?));
archivio.unpack("daTar")?;
println!("{}", std::fs::read_to_string("daTar/dati/nota.txt")?.trim());
```

```uscita
Tre gruppi, otto contatti, sette chiamate.
```

## Comprimere con bzip2 {#rust-bzip2}
sintassi: BzEncoder::new(Vec::new(), Compression::best()) · BzDecoder::new(byte)
cosa: Il crate `bzip2` ha la stessa interfaccia di `flate2`: `BzEncoder` e `BzDecoder` avvolgono un `Write` o un `Read`. Comprime meglio di gzip, ma più lentamente.
cerca: rust bzip2 BzEncoder BzDecoder bz2 comprimere decomprimere tar.bz2 bzip2 crate Compression
concetto: archivio.formati
livello: avanzato
vedi: archivi.py-bz2-xz

Per xz (LZMA) esistono i crate `liblzma` e `xz2`, che si appoggiano alla libreria C `liblzma`.

```rust
use bzip2::read::BzDecoder;
use bzip2::write::BzEncoder;
use bzip2::Compression;
use std::io::{Read, Write};

let testo = "Anna Bianchi, Marco Conti\n".repeat(500);
let mut encoder = BzEncoder::new(Vec::new(), Compression::best());
encoder.write_all(testo.as_bytes())?;
let compresso = encoder.finish()?;
let mut indietro = String::new();
BzDecoder::new(&compresso[..]).read_to_string(&mut indietro)?;
println!("{:?} {} {}", &compresso[..3], compresso.len() < testo.len() / 20, indietro == testo);
```

```uscita
[66, 90, 104] true true
```

## Comprimere un’intera cartella {#rust-zip-cartella}
sintassi: WalkDir::new(cartella) · zip.start_file(nome, opzioni)? · zip.write_all(byte)?
cosa: Il crate `zip` non scorre le cartelle da solo: usa `walkdir` per visitare tutti i file e aggiungi ognuno con il percorso relativo, scritto con `/`.
cerca: rust zip walkdir comprimere cartella ricorsiva directory intera strip_prefix zippare sottocartelle
concetto: archivio.zip-cartella
livello: base
vedi: archivi.py-zip-cartella, archivi.js-zip-cartella, archivi.cs-zip-cartella, archivi.java-zip-cartella, archivi.go-zip-cartella

Servono i crate `zip` e `walkdir` (`cargo add zip walkdir`). Su Windows i percorsi hanno `\`: sostituiscili con `/`, altrimenti lo ZIP ha nomi non portabili.

```rust
use std::{fs, io::Write};
use walkdir::WalkDir;
use zip::{write::SimpleFileOptions, ZipArchive, ZipWriter};

fs::create_dir_all("progetto/src")?;
fs::write("progetto/src/lib.rs", "pub fn uno() {}")?;
let mut zip = ZipWriter::new(fs::File::create("progetto.zip")?);
for voce in WalkDir::new("progetto").into_iter().filter_map(Result::ok).filter(|v| v.file_type().is_file()) {
    let nome = voce.path().strip_prefix("progetto")?.to_string_lossy().replace('\\', "/");
    zip.start_file(nome, SimpleFileOptions::default())?;
    zip.write_all(&fs::read(voce.path())?)?;
}
zip.finish()?;
let archivio = ZipArchive::new(fs::File::open("progetto.zip")?)?;
println!("{:?}", archivio.file_names().flatten().collect::<Vec<_>>());
```

```uscita
["src/lib.rs"]
```

## Aggiungere un file a uno ZIP esistente {#rust-zip-aggiungi}
sintassi: ZipWriter::new_append(file)? · zip.start_file(nome, opzioni)? · zip.finish()?
cosa: `new_append` apre uno ZIP già esistente (il file va aperto in lettura e scrittura) e aggiunge voci in coda, senza ricomprimere le altre. Alla fine chiama `finish`.
cerca: rust zip new_append aggiungere file zip esistente OpenOptions aggiornare modificare start_file
concetto: archivio.zip-aggiungi
livello: medio
vedi: archivi.py-zip-aggiungi, archivi.js-zip-aggiungi, archivi.cs-zip-aggiungi, archivi.java-zip-fs, archivi.go-zip-aggiungi

Non puoi sostituire né togliere una voce: aggiungere un nome già presente dà errore. Per cancellare devi riscrivere lo ZIP.

```rust
use std::fs::{self, OpenOptions};
use std::io::Write;
use zip::write::SimpleFileOptions;
use zip::{ZipArchive, ZipWriter};

fs::copy("archivio.zip", "copia.zip")?;
let file = OpenOptions::new().read(true).write(true).open("copia.zip")?;
let mut zip = ZipWriter::new_append(file)?;
zip.start_file("dati/nuovo.txt", SimpleFileOptions::default())?;
zip.write_all(b"aggiunto dopo")?;
zip.finish()?;
let archivio = ZipArchive::new(fs::File::open("copia.zip")?)?;
println!("{} {:?}", archivio.len(), archivio.file_names().flatten().last());
```

```uscita
7 Some("dati/nuovo.txt")
```

## Creare e aprire uno ZIP con password AES {#rust-zip-password}
sintassi: SimpleFileOptions::default().with_aes_encryption(AesMode::Aes256, password) · by_name_decrypt(nome, password)
cosa: Con `with_aes_encryption` ogni voce scritta è cifrata con AES; per leggerla serve `by_name_decrypt` (o `by_index_decrypt`) con la stessa password, in byte. Senza password `by_name` dà errore.
cerca: rust zip password AES encryption by_name_decrypt cifrare proteggere zip cifrato AesMode decifrare
concetto: archivio.zip-password
livello: avanzato
vedi: archivi.py-zip-password

Funziona con la feature `aes-crypto`, già attiva di default. Gli ZIP con AES si aprono con 7-Zip e WinZip, non con lo strumento «Estrai» di Windows.

```rust
use std::io::{Read, Write};
use zip::write::SimpleFileOptions;
use zip::{AesMode, ZipArchive, ZipWriter};

let opzioni = SimpleFileOptions::default().with_aes_encryption(AesMode::Aes256, "ciao");
let mut zip = ZipWriter::new(std::fs::File::create("protetto.zip")?);
zip.start_file("segreto.txt", opzioni)?;
zip.write_all(b"Codice 1234")?;
zip.finish()?;
let mut archivio = ZipArchive::new(std::fs::File::open("protetto.zip")?)?;
println!("{}", archivio.by_name("segreto.txt").is_err());
let mut testo = String::new();
archivio.by_name_decrypt("segreto.txt", b"ciao")?.read_to_string(&mut testo)?;
println!("{testo}");
```

```uscita
true
Codice 1234
```
