---
argomento: file
titolo: File e cartelle
intro: std::fs e std::io per leggere, scrivere, copiare e cercare file e cartelle; Path e PathBuf per i percorsi.
---

## Leggere un file intero {#fs-leggi-tutto}
sintassi: fs::read_to_string(percorso)
cosa: Legge tutto il file in una `String` (UTF-8) e restituisce un `io::Result`; con `.lines()` sulla stringa ottieni le righe.
cerca: read_to_string leggere contenuto file intero stringa UTF-8 std::fs io Result
concetto: file.leggi-tutto
livello: base
vedi: rust.fs-leggi-righe, rust.fs-scrivi

I percorsi relativi partono dalla cartella da cui lanci il programma, non da quella del sorgente. Gli esempi usano `?`: vanno dentro una funzione che restituisce un `Result`.

```rust
use std::fs;

fs::write("nota.txt", "Chiamare Anna")?;
let testo = fs::read_to_string("nota.txt")?;
println!("{testo}");
```

```uscita
Chiamare Anna
```

## Leggere un file riga per riga {#fs-leggi-righe}
sintassi: BufReader::new(file).lines()
cosa: `BufReader` legge a blocchi e `lines()` restituisce un iteratore di `io::Result<String>`, una riga alla volta, senza caricare tutto in memoria.
cerca: BufReader lines BufRead righe file grande riga per riga iteratore stream
concetto: file.leggi-righe
livello: base
vedi: rust.fs-leggi-tutto, rust.fs-scrivi-buffer

Il `\n` finale viene tolto da `lines()`; ogni riga è già un `Result` perché la lettura può fallire a metà.

```rust
use std::fs::{self, File};
use std::io::{BufRead, BufReader};

fs::write("nomi.txt", "Anna\nMarco\nGiulia\n")?;
let file = File::open("nomi.txt")?;
for riga in BufReader::new(file).lines() {
    println!("{}", riga?);
}
```

```uscita
Anna
Marco
Giulia
```

## Scrivere un file {#fs-scrivi}
sintassi: fs::write(percorso, contenuto)
cosa: Crea il file o lo sovrascrive con il contenuto indicato (testo o byte).
cerca: write scrivere salvare creare sovrascrivere file testo fs::write
concetto: file.scrivi
livello: base
vedi: rust.fs-aggiungi, rust.fs-scrivi-buffer

Se la cartella di destinazione non esiste, `write` restituisce un errore: creala prima con `create_dir_all`.

```rust
use std::fs;

fs::write("lista.txt", "Anna\nMarco\n")?;
fs::write("lista.txt", "Giulia\n")?;
println!("{}", fs::read_to_string("lista.txt")?.trim());
```

```uscita
Giulia
```

## Aggiungere in fondo a un file {#fs-aggiungi}
sintassi: OpenOptions::new().append(true).create(true).open(percorso)
cosa: `OpenOptions` decide come aprire il file: con `append(true)` ogni scrittura va in coda e `create(true)` lo crea se manca.
cerca: OpenOptions append accodare coda log aggiungere file writeln
concetto: file.aggiungi
livello: base
vedi: rust.fs-scrivi

Con `write(true)` al posto di `append(true)` si scriverebbe dall’inizio del file, sovrascrivendo.

```rust
use std::fs::{self, OpenOptions};
use std::io::Write;

fs::write("log.txt", "avvio\n")?;
let mut file = OpenOptions::new().append(true).create(true).open("log.txt")?;
writeln!(file, "operazione 1")?;
writeln!(file, "operazione 2")?;
print!("{}", fs::read_to_string("log.txt")?);
```

```uscita
avvio
operazione 1
operazione 2
```

## Scrivere tante righe con BufWriter {#fs-scrivi-buffer}
sintassi: BufWriter::new(File::create(percorso)?)
cosa: `BufWriter` raccoglie le scritture in un buffer e le manda al disco a blocchi: molto più veloce di scrivere riga per riga su un `File`.
cerca: BufWriter File::create writeln flush buffer scrittura veloce righe
concetto: file.scrivi
livello: medio
vedi: rust.fs-leggi-righe, rust.fs-aggiungi

Il buffer si svuota quando `BufWriter` esce dall’ambito, ma gli errori di quel momento vengono ignorati: chiama `flush()` per vederli.

```rust
use std::fs::{self, File};
use std::io::{BufWriter, Write};

let mut scrittore = BufWriter::new(File::create("elenco.txt")?);
for nome in ["Anna", "Marco", "Giulia"] {
    writeln!(scrittore, "{nome}")?;
}
scrittore.flush()?;
println!("{} byte", fs::metadata("elenco.txt")?.len());
```

```uscita
18 byte
```

## Leggere e scrivere un file binario {#fs-binario}
sintassi: fs::read(percorso) → Vec<u8> · fs::write(percorso, byte)
cosa: `fs::read` legge il file come vettore di byte e `fs::write` accetta anche slice e array di `u8`: va bene per immagini, archivi e formati binari.
cerca: read bytes binario Vec<u8> immagine file binario write byte array
concetto: file.leggi-binario
livello: medio
vedi: rust.fs-leggi-tutto

Per convertire i byte in testo usa `String::from_utf8(byte)`, che restituisce un errore se non sono UTF-8 valido.

```rust
use std::fs;

fs::write("dati.bin", [0u8, 1, 2, 255])?;
let byte = fs::read("dati.bin")?;
println!("{:?} ({} byte)", byte, byte.len());
```

```uscita
[0, 1, 2, 255] (4 byte)
```

## Verificare se un file esiste {#fs-esiste}
sintassi: Path::new(percorso).exists()
cosa: `exists()` dice se il percorso esiste; `is_file()` e `is_dir()` distinguono un file da una cartella.
cerca: exists is_file is_dir try_exists esistenza controllare file presente Path
concetto: file.esiste
livello: base
vedi: rust.fs-cartella-esiste, rust.fs-metadata, rust.fs-elimina

`exists()` restituisce `false` anche quando non può controllare (permessi): per distinguere i casi usa `try_exists()`.

```rust
use std::fs;
use std::path::Path;

println!("{}", Path::new("rubrica.csv").exists());
fs::write("rubrica.csv", "Anna;Roma")?;
println!("{}", Path::new("rubrica.csv").exists());
println!("{}", Path::new("rubrica.csv").is_file());
println!("{}", Path::new(".").is_dir());
```

```uscita
false
true
true
true
```

## Conoscere la dimensione di un file {#fs-metadata}
sintassi: fs::metadata(percorso)?.len()
cosa: `metadata` restituisce le informazioni del file: `len()` è la dimensione in byte, poi `is_file()`, `is_dir()`, `modified()` e i permessi.
cerca: metadata len dimensione size byte modified data modifica permessi readonly
concetto: file.dimensione
livello: base
vedi: rust.fs-esiste

Per i collegamenti simbolici `metadata` segue il link; `symlink_metadata` guarda il link stesso.

```rust
use std::fs;

fs::write("nota.txt", "Chiamare Anna")?;
let info = fs::metadata("nota.txt")?;
println!("{} byte", info.len());
println!("file: {}, cartella: {}", info.is_file(), info.is_dir());
println!("sola lettura: {}", info.permissions().readonly());
```

```uscita
13 byte
file: true, cartella: false
sola lettura: false
```

## Copiare un file {#fs-copia}
sintassi: fs::copy(origine, destinazione)
cosa: Copia il contenuto (e i permessi) e restituisce il numero di byte copiati; se la destinazione esiste la sovrascrive.
cerca: copy copiare duplicare file destinazione sovrascrive byte copiati
concetto: file.copia
livello: base
vedi: rust.fs-sposta

`copy` lavora solo sui file: per copiare una cartella devi visitarla e copiare i file uno per uno.

```rust
use std::fs;

fs::write("a.txt", "Anna")?;
let copiati = fs::copy("a.txt", "b.txt")?;
println!("{copiati} byte copiati");
println!("{}", fs::read_to_string("b.txt")?);
```

```uscita
4 byte copiati
Anna
```

## Spostare o rinominare un file {#fs-sposta}
sintassi: fs::rename(origine, destinazione)
cosa: Sposta o rinomina un file o una cartella; se la destinazione esiste già (e sono dello stesso tipo) viene sostituita.
cerca: rename spostare rinominare move cambiare nome file cartella
concetto: file.sposta
livello: base
vedi: rust.fs-copia

Tra due dischi diversi `rename` può fallire: in quel caso copia il file e poi eliminalo.

```rust
use std::fs;
use std::path::Path;

fs::write("bozza.txt", "Anna")?;
fs::rename("bozza.txt", "definitivo.txt")?;
println!("{}", Path::new("bozza.txt").exists());
println!("{}", Path::new("definitivo.txt").exists());
```

```uscita
false
true
```

## Eliminare un file {#fs-elimina}
sintassi: fs::remove_file(percorso)
cosa: Cancella il file in modo definitivo, senza passare dal cestino; restituisce un errore se il file non esiste.
cerca: remove_file cancellare eliminare rimuovere file delete NotFound
concetto: file.elimina
livello: base
vedi: rust.fs-esiste, rust.fs-elimina-cartella

A differenza di altri linguaggi, eliminare un file che non c’è è un errore: ignoralo con `let _ = fs::remove_file(...)`.

```rust
use std::fs;
use std::path::Path;

fs::write("temp.txt", "x")?;
fs::remove_file("temp.txt")?;
println!("{}", Path::new("temp.txt").exists());
println!("{}", fs::remove_file("temp.txt").is_err());
```

```uscita
false
true
```

## Creare una cartella {#fs-crea-cartella}
sintassi: fs::create_dir(percorso)
cosa: Crea una sola cartella: il padre deve già esistere e la cartella no, altrimenti restituisce un errore (`NotFound` o `AlreadyExists`).
cerca: create_dir mkdir creare cartella directory nuova AlreadyExists singola
concetto: cartella.crea
livello: base
vedi: rust.fs-crea-cartelle, rust.fs-errore-apertura

Per ignorare l’errore di una cartella già presente controlla `e.kind() == ErrorKind::AlreadyExists`, oppure usa `create_dir_all`.

```rust
use std::fs;
use std::io::ErrorKind;

fs::create_dir("archivio")?;
match fs::create_dir("archivio") {
    Err(e) if e.kind() == ErrorKind::AlreadyExists => println!("esiste già"),
    _ => println!("creata di nuovo"),
}
println!("{}", fs::create_dir("a/b/c").is_err());
```

```uscita
esiste già
true
```

## Creare cartelle annidate {#fs-crea-cartelle}
sintassi: fs::create_dir_all(percorso)
cosa: Crea la cartella e tutte quelle intermedie mancanti; se esiste già non fa niente. `create_dir` invece crea un livello solo e fallisce se esiste.
cerca: create_dir_all create_dir mkdir -p cartella annidata sottocartelle creare
concetto: cartella.crea-annidata
livello: base
vedi: rust.fs-elenca

Chiamalo prima di scrivere un file in una cartella che potrebbe non esistere.

```rust
use std::fs;
use std::path::Path;

fs::create_dir_all("archivio/2027/luglio")?;
println!("{}", Path::new("archivio/2027/luglio").is_dir());
fs::create_dir_all("archivio/2027/luglio")?;
println!("{}", fs::create_dir("archivio").is_err());
```

```uscita
true
true
```

## Verificare se un percorso è una cartella {#fs-cartella-esiste}
sintassi: Path::new(percorso).is_dir()
cosa: `is_dir()` restituisce `true` solo se il percorso esiste ed è una cartella; per un file normale o un percorso che non c’è restituisce `false`, senza errori.
cerca: is_dir cartella esiste directory exists is_file verificare tipo metadata
concetto: cartella.esiste
livello: base
vedi: rust.fs-esiste, rust.fs-crea-cartella

Come `exists()`, risponde `false` anche quando non può controllare. `fs::metadata(percorso)?.is_dir()` restituisce invece l’errore.

```rust
use std::fs;
use std::path::Path;

fs::create_dir("dati")?;
fs::write("nota.txt", "x")?;
for nome in ["dati", "nota.txt", "manca"] {
    println!("{nome} {}", Path::new(nome).is_dir());
}
```

```uscita
dati true
nota.txt false
manca false
```

## Elencare il contenuto di una cartella {#fs-elenca}
sintassi: fs::read_dir(cartella)
cosa: Restituisce un iteratore di `io::Result<DirEntry>`, uno per ogni voce della cartella; l’ordine dipende dal sistema, quindi ordina se ti serve.
cerca: read_dir DirEntry file_name elencare contenuto cartella ls dir sort
concetto: cartella.elenca
livello: base
vedi: rust.fs-elenca-estensione, rust.fs-visita

`file_name()` restituisce un `OsString`: convertilo con `to_string_lossy()` per ottenere un testo.

```rust
use std::fs;

fs::create_dir_all("docs")?;
fs::write("docs/b.md", "2")?;
fs::write("docs/a.txt", "1")?;
let mut nomi: Vec<String> = fs::read_dir("docs")?
    .map(|voce| voce.unwrap().file_name().to_string_lossy().into_owned())
    .collect();
nomi.sort();
println!("{nomi:?}");
```

```uscita
["a.txt", "b.md"]
```

## Cercare i file con una certa estensione {#fs-elenca-estensione}
sintassi: percorso.extension().is_some_and(|e| e == "txt")
cosa: Rust non ha il glob nella libreria standard: scorri `read_dir` e filtra con `extension()`. Per i modelli come `*.txt` esiste il crate `glob`.
cerca: extension filtrare estensione glob *.txt cercare file modello pattern
concetto: cartella.cerca-modello
livello: medio
vedi: rust.fs-elenca

`extension()` restituisce `None` per i file senza estensione e non include il punto.

```rust
use std::fs;

fs::create_dir_all("docs")?;
fs::write("docs/a.txt", "1")?;
fs::write("docs/b.md", "2")?;
for voce in fs::read_dir("docs")? {
    let percorso = voce?.path();
    if percorso.extension().is_some_and(|e| e == "txt") {
        println!("{}", percorso.file_name().unwrap().to_string_lossy());
    }
}
```

```uscita
a.txt
```

## Visitare anche le sottocartelle {#fs-visita}
sintassi: fn visita(cartella: &Path, …) con read_dir ricorsivo
cosa: La libreria standard non visita le sottocartelle da sola: si scrive una funzione ricorsiva che richiama se stessa per ogni cartella. Per i casi seri c’è il crate `walkdir`.
cerca: ricorsivo ricorsione sottocartelle walkdir visita albero cartelle tutti i file
concetto: cartella.visita
livello: medio
vedi: rust.fs-elenca

Attento ai collegamenti simbolici che formano cicli: `walkdir` li gestisce, la versione a mano no.

```bash prepara
mkdir -p docs/vecchi
echo 1 > docs/a.txt
echo 2 > docs/vecchi/b.txt
```

```rust
use std::{fs, path::Path};
fn visita(cartella: &Path, nomi: &mut Vec<String>) {
    for voce in fs::read_dir(cartella).unwrap() {
        let percorso = voce.unwrap().path();
        if percorso.is_dir() {
            visita(&percorso, nomi);
        } else {
            nomi.push(percorso.file_name().unwrap().to_string_lossy().to_string());
        }
    }
}
let mut nomi = Vec::new();
visita(Path::new("docs"), &mut nomi);
nomi.sort();
println!("{nomi:?}");
```

```uscita
["a.txt", "b.txt"]
```

## Eliminare una cartella con il contenuto {#fs-elimina-cartella}
sintassi: fs::remove_dir_all(percorso) · fs::remove_dir(percorso)
cosa: `remove_dir_all` cancella la cartella e tutto ciò che contiene; `remove_dir` funziona solo se la cartella è vuota.
cerca: remove_dir_all remove_dir cancellare cartella ricorsivo rm -rf eliminare
concetto: cartella.elimina
livello: base
vedi: rust.fs-elimina

L’eliminazione è definitiva e senza conferma: controlla bene il percorso prima di chiamarla.

```rust
use std::fs;
use std::path::Path;

fs::create_dir_all("tmp/sotto")?;
fs::write("tmp/sotto/a.txt", "1")?;
fs::remove_dir_all("tmp")?;
println!("{}", Path::new("tmp").exists());
```

```uscita
false
```

## Unire le parti di un percorso {#fs-percorso-unisci}
sintassi: Path::new(a).join(b) · percorso_buf.push(parte)
cosa: `join` e `push` aggiungono una parte con il separatore giusto per il sistema (`\` su Windows, `/` altrove); `PathBuf` è la versione che possiedi e puoi modificare.
cerca: join push PathBuf Path unire percorso separatore slash backslash costruire
concetto: percorso.unisci
livello: base
vedi: rust.fs-percorso-parti

Se la parte aggiunta è un percorso assoluto, sostituisce tutto quello che c’era prima.

```rust
use std::path::{Path, PathBuf};

let percorso = Path::new("dati").join("2027").join("rubrica.csv");
println!("{}", percorso.to_string_lossy().replace('\\', "/"));
let mut p = PathBuf::from("dati");
p.push("archivio");
p.push("vecchi.csv");
println!("{}", p.to_string_lossy().replace('\\', "/"));
```

```uscita
dati/2027/rubrica.csv
dati/archivio/vecchi.csv
```

## Scomporre un percorso nelle parti {#fs-percorso-parti}
sintassi: p.file_name() · p.file_stem() · p.extension() · p.parent()
cosa: I metodi di `Path` estraggono nome, nome senza estensione, estensione e cartella contenitrice, senza toccare il disco. Restituiscono `Option`.
cerca: file_name file_stem extension parent estensione nome file cartella padre scomporre
concetto: percorso.scomponi
livello: base
vedi: rust.fs-percorso-unisci

Le stringhe sono `OsStr`: stampale con `{:?}` o convertile con `to_str()` e `to_string_lossy()`.

```rust
use std::path::Path;

let p = Path::new("dati/rubrica.csv");
println!("{:?}", p.file_name().unwrap());
println!("{:?}", p.file_stem().unwrap());
println!("{:?}", p.extension().unwrap());
println!("{:?}", p.parent().unwrap());
```

```uscita
"rubrica.csv"
"rubrica"
"csv"
"dati"
```

## Distinguere l’errore «file non trovato» {#fs-errore-apertura}
sintassi: Err(e) if e.kind() == ErrorKind::NotFound
cosa: `io::Error::kind()` restituisce il tipo di errore: così gestisci a parte il file mancante e lasci passare gli altri problemi, come i permessi.
cerca: ErrorKind NotFound PermissionDenied io::Error kind File::open errore apertura file
concetto: errore.tipo-specifico
livello: medio
vedi: rust.fs-leggi-tutto

Il testo dell’errore dipende dal sistema operativo; `kind()` è lo stesso ovunque.

```rust
use std::fs::File;
use std::io::ErrorKind;

match File::open("manca.txt") {
    Ok(_) => println!("aperto"),
    Err(e) if e.kind() == ErrorKind::NotFound => println!("il file non esiste"),
    Err(e) => println!("altro errore: {e}"),
}
```

```uscita
il file non esiste
```

## Conoscere la cartella corrente e quella temporanea {#fs-cartella-corrente}
sintassi: env::current_dir() · env::temp_dir()
cosa: `current_dir` è la cartella da cui gira il programma, da cui partono i percorsi relativi; `temp_dir` è la cartella temporanea del sistema.
cerca: current_dir temp_dir cartella corrente lavoro temporanea env cwd pwd
concetto: cartella.corrente
livello: base
uscita: varia
vedi: rust.fs-percorso-unisci

`env::set_current_dir` esiste ma cambia lo stato di tutto il processo: meglio costruire percorsi assoluti.

```rust
use std::env;

let corrente = env::current_dir()?;
println!("{}", corrente.display());
println!("{}", env::temp_dir().display());
```

## Creare un file solo se non esiste {#fs-crea-nuovo}
sintassi: OpenOptions::new().write(true).create_new(true).open(percorso)
cosa: Con `create_new(true)` il file viene creato solo se non c’è già; altrimenti l’errore è di tipo `AlreadyExists`, così non sovrascrivi niente per errore.
cerca: create_new OpenOptions esclusivo non sovrascrivere AlreadyExists esiste già lock
concetto: file.crea-esclusivo
livello: medio
vedi: rust.fs-aggiungi, rust.fs-errore-apertura

Controllo e creazione sono un’unica operazione: è più sicuro di `exists()` seguito da `File::create`.

```rust
use std::fs::OpenOptions;
use std::io::{ErrorKind, Write};

let mut file = OpenOptions::new().write(true).create_new(true).open("unico.txt")?;
writeln!(file, "creato")?;
match OpenOptions::new().write(true).create_new(true).open("unico.txt") {
    Err(e) if e.kind() == ErrorKind::AlreadyExists => println!("esiste già"),
    _ => println!("creato di nuovo"),
}
```

```uscita
esiste già
```

## Leggere e cambiare la data di modifica {#fs-data-modifica}
sintassi: fs::metadata(percorso)?.modified() · file.set_modified(istante)
cosa: `modified()` restituisce l’ultima modifica come `SystemTime`; `set_modified` (su un file aperto in scrittura) la cambia. Per mostrarla come data leggibile serve il crate `chrono`.
cerca: modified set_modified SystemTime UNIX_EPOCH data modifica ultima modifica mtime timestamp duration_since
concetto: file.data-modifica
livello: base
vedi: rust.fs-metadata

`duration_since(UNIX_EPOCH)` dà i secondi dal 1970; fallisce solo per date precedenti.

```rust
use std::fs::{self, OpenOptions};
use std::time::{Duration, UNIX_EPOCH};

fs::write("nota.txt", "x")?;
let file = OpenOptions::new().write(true).open("nota.txt")?;
file.set_modified(UNIX_EPOCH + Duration::from_secs(1_800_000_000))?;
let modifica = fs::metadata("nota.txt")?.modified()?;
println!("{}", modifica.duration_since(UNIX_EPOCH)?.as_secs());
```

```uscita
1800000000
```

## Rendere un file di sola lettura {#fs-sola-lettura}
sintassi: permessi.set_readonly(true) · fs::set_permissions(percorso, permessi)
cosa: Con il permesso di sola lettura ogni scrittura fallisce con `PermissionDenied`; per riscrivere il file rimetti `set_readonly(false)`.
cerca: set_readonly set_permissions Permissions PermissionDenied sola lettura proteggere readonly permessi
concetto: file.sola-lettura
livello: base
vedi: rust.fs-metadata, rust.fs-errore-apertura

Su Unix `set_readonly(false)` apre la scrittura a tutti: per controllare i permessi con precisione c’è `PermissionsExt::set_mode`.

```rust
use std::fs;
use std::io::ErrorKind;

fs::write("fisso.txt", "originale")?;
let mut permessi = fs::metadata("fisso.txt")?.permissions();
permessi.set_readonly(true);
fs::set_permissions("fisso.txt", permessi.clone())?;
match fs::write("fisso.txt", "modificato") {
    Err(e) if e.kind() == ErrorKind::PermissionDenied => println!("sola lettura"),
    _ => println!("scritto"),
}
permessi.set_readonly(false);
fs::set_permissions("fisso.txt", permessi)?;
println!("{}", fs::read_to_string("fisso.txt")?);
```

```uscita
sola lettura
originale
```

## Scrivere un file in modo atomico {#fs-scrittura-atomica}
sintassi: fs::rename(temporaneo, destinazione)
cosa: Scrivi in un file temporaneo accanto alla destinazione, chiama `sync_all` e poi `rename`: chi legge vede sempre il file vecchio o quello nuovo, mai uno a metà.
cerca: scrittura atomica rename sync_all temporaneo crash file corrotto salvataggio sicuro sostituire
concetto: file.scrittura-atomica
livello: avanzato
vedi: rust.fs-sposta, rust.fs-temporaneo

`rename` è atomico solo se origine e destinazione stanno sullo stesso disco: per questo il file temporaneo va nella stessa cartella.

```rust
use std::fs::{self, File};
use std::io::{self, Write};

fn salva(percorso: &str, testo: &str) -> io::Result<()> {
    let temporaneo = format!("{percorso}.tmp");
    let mut file = File::create(&temporaneo)?;
    file.write_all(testo.as_bytes())?;
    file.sync_all()?;
    fs::rename(&temporaneo, percorso)
}
salva("config.txt", "versione 1\n")?;
salva("config.txt", "versione 2\n")?;
print!("{}", fs::read_to_string("config.txt")?);
println!("{}", std::path::Path::new("config.txt.tmp").exists());
```

```uscita
versione 2
false
```

## Ottenere un percorso assoluto e pulito {#fs-canonico}
sintassi: fs::canonicalize(percorso) · std::path::absolute(percorso)
cosa: `canonicalize` risolve `.`, `..` e i collegamenti simbolici ma richiede che il file esista; `absolute` rende il percorso assoluto senza toccare il disco.
cerca: canonicalize absolute assoluto normalizzare .. realpath percorso canonico symlink is_absolute
concetto: percorso.normalizza
livello: base
vedi: rust.fs-percorso-unisci, rust.fs-cartella-corrente

Su Windows `canonicalize` restituisce un percorso con prefisso `\\?\`: per confrontarlo usa `ends_with` e non il testo.

```rust
use std::fs;

fs::create_dir_all("a/b")?;
fs::write("a/c.txt", "x")?;
let canonico = fs::canonicalize("a/b/../c.txt")?;
println!("{}", canonico.is_absolute());
println!("{}", canonico.ends_with("a/c.txt"));
println!("{}", std::path::absolute("a/b/../c.txt")?.is_absolute());
```

```uscita
true
true
true
```

## Calcolare un percorso relativo {#fs-relativo}
sintassi: percorso.strip_prefix(base)
cosa: `strip_prefix` toglie la base dal percorso e restituisce un errore se il percorso non ne fa parte. Per risalire con i `..` serve il crate `pathdiff`.
cerca: strip_prefix relativo base percorso relativo prefisso togliere cartella
concetto: percorso.relativo
livello: medio
vedi: rust.fs-percorso-parti, rust.fs-canonico

Il confronto è per componenti, non per testo: `"progetto"` non è prefisso di `"progetto2/a.rs"`.

```rust
use std::path::Path;

let file = Path::new("progetto/src/app.rs");
println!("{:?}", file.strip_prefix("progetto"));
println!("{}", file.strip_prefix("altro").is_err());
println!("{}", Path::new("progetto2/a.rs").starts_with("progetto"));
```

```uscita
Ok("src/app.rs")
true
false
```

## Cambiare l’estensione di un file {#fs-estensione}
sintassi: percorso.with_extension("nuova") · percorso.with_file_name("nome")
cosa: `with_extension` sostituisce l’estensione (con `""` la toglie) e `with_file_name` cambia tutto il nome; restituiscono un nuovo `PathBuf` e non toccano il disco.
cerca: with_extension with_file_name set_extension estensione cambiare rinominare togliere suffisso csv txt
concetto: percorso.cambia-estensione
livello: base
vedi: rust.fs-percorso-parti, rust.fs-sposta

Per rinominare davvero il file passa il risultato a `fs::rename`.

```rust
use std::path::Path;

let p = Path::new("dati/report.csv");
for nuovo in [p.with_extension("txt"), p.with_extension(""), p.with_file_name("nuovo.md")] {
    println!("{}", nuovo.to_string_lossy().replace('\\', "/"));
}
```

```uscita
dati/report.txt
dati/report
dati/nuovo.md
```

## Trovare la cartella personale dell’utente {#fs-cartella-utente}
sintassi: env::var_os("USERPROFILE").or_else(|| env::var_os("HOME"))
cosa: La libreria standard non ha una funzione sicura per la cartella personale: si leggono le variabili d’ambiente (`USERPROFILE` su Windows, `HOME` altrove). Il crate `dirs` fa di più.
cerca: home cartella utente profilo USERPROFILE HOME var_os documenti dirs tilde
concetto: percorso.cartella-utente
livello: base
vedi: rust.fs-cartella-corrente

`var_os` restituisce un `OsString` e non fallisce su nomi non UTF-8, a differenza di `var`.

```rust
use std::env;
use std::path::PathBuf;

let casa = env::var_os("USERPROFILE").or_else(|| env::var_os("HOME")).map(PathBuf::from);
println!("{}", casa.as_ref().is_some_and(|p| p.is_dir()));
```

```uscita
true
```

## Calcolare la dimensione di una cartella {#fs-dimensione-cartella}
sintassi: funzione ricorsiva con read_dir e metadata().len()
cosa: Rust non ha una funzione per la dimensione di una cartella: si visita l’albero con una funzione che richiama se stessa e si sommano le dimensioni dei file.
cerca: dimensione cartella totale byte ricorsivo read_dir metadata len peso du spazio occupato
concetto: cartella.dimensione
livello: base
vedi: rust.fs-metadata, rust.fs-visita

```bash prepara
mkdir -p dati/sotto
head -c 100 /dev/zero > dati/a.bin
head -c 50 /dev/zero > dati/sotto/b.bin
```

```rust
use std::{fs, io, path::Path};

fn dimensione(cartella: &Path) -> io::Result<u64> {
    let mut totale = 0;
    for voce in fs::read_dir(cartella)? {
        let voce = voce?;
        let meta = voce.metadata()?;
        totale += if meta.is_dir() { dimensione(&voce.path())? } else { meta.len() };
    }
    Ok(totale)
}
println!("{} byte", dimensione(Path::new("dati"))?);
```

```uscita
150 byte
```

## Copiare una cartella con il contenuto {#fs-copia-cartella}
sintassi: funzione ricorsiva con create_dir_all, read_dir e fs::copy
cosa: `fs::copy` lavora solo sui file: per copiare una cartella si crea la destinazione e si ripete lo stesso lavoro per ogni voce, scendendo nelle sottocartelle.
cerca: copiare cartella ricorsivo copy directory cp -r read_dir create_dir_all albero
concetto: cartella.copia
livello: medio
vedi: rust.fs-copia, rust.fs-visita

Per i casi seri c’è il crate `fs_extra`; con collegamenti simbolici la versione a mano può girare in tondo.

```bash prepara
mkdir -p origine/sotto
echo 1 > origine/a.txt
echo 2 > origine/sotto/b.txt
```

```rust
use std::{fs, io, path::Path};
fn copia(da: &Path, a: &Path) -> io::Result<()> {
    fs::create_dir_all(a)?;
    fs::read_dir(da)?.try_for_each(|voce| {
        let percorso = voce?.path();
        let nuovo = a.join(percorso.file_name().unwrap());
        if percorso.is_dir() {
            copia(&percorso, &nuovo)
        } else {
            fs::copy(&percorso, &nuovo).map(|_| ())
        }
    })
}
copia(Path::new("origine"), Path::new("copia"))?;
println!("{}", Path::new("copia/sotto/b.txt").exists());
```

```uscita
true
```

## Creare un file temporaneo a mano {#fs-temporaneo}
sintassi: env::temp_dir().join(nome_unico)
cosa: La libreria standard non crea file temporanei: si costruisce un nome unico nella cartella temporanea (per esempio con l’id del processo) e si cancella il file alla fine.
cerca: temp_dir tempfile temporaneo tmp file provvisorio nome unico process::id cancellare
concetto: file.temporaneo
livello: base
vedi: rust.fs-cartella-corrente, rust.fs-scrittura-atomica

Un nome basato solo sull’id del processo non è sicuro contro chi lo indovina: per dati sensibili usa `tempfile`.

```rust
use std::{env, fs, process};

let temp = env::temp_dir().join(format!("rubrica-{}.tmp", process::id()));
fs::write(&temp, "provvisorio")?;
println!("{}", fs::read_to_string(&temp)?);
fs::remove_file(&temp)?;
println!("{}", temp.exists());
```

```uscita
provvisorio
false
```

## Distinguere file e cartelle mentre elenchi {#fs-elenca-tipo}
sintassi: voce.file_type()?.is_dir() · voce.metadata()?.len()
cosa: Ogni `DirEntry` di `read_dir` conosce già il proprio tipo e le proprie informazioni, senza dover riaprire il percorso.
cerca: DirEntry file_type is_dir metadata len read_dir elencare tipo file cartella dimensione sort
concetto: cartella.elenca
livello: medio
vedi: rust.fs-elenca, rust.fs-visita

`read_dir` non garantisce un ordine: raccogli le voci in un `Vec` e ordinale come qui.

```rust
use std::fs;

fs::create_dir_all("docs/sotto")?;
fs::write("docs/a.txt", "abc")?;
let mut voci = fs::read_dir("docs")?.collect::<Result<Vec<_>, _>>()?;
voci.sort_by_key(|voce| voce.file_name());
for voce in voci {
    let nome = voce.file_name();
    if voce.file_type()?.is_dir() {
        println!("{}: cartella", nome.to_string_lossy());
    } else {
        println!("{}: file, {} byte", nome.to_string_lossy(), voce.metadata()?.len());
    }
}
```

```uscita
a.txt: file, 3 byte
sotto: cartella
```
