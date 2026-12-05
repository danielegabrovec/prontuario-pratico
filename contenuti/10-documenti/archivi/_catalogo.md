---
catalogo: archivi
titolo: Archivi e compressione
descrizione: Creare, elencare ed estrarre archivi ZIP e TAR, comprimere con gzip, bzip2, xz e Brotli, in Python, JavaScript, C#, Java, Rust, Go e da riga di comando, con zip slip e bombe di decompressione.
---

## Scheda

| Voce | Valore |
|---|---|
| Python | `zipfile`, `tarfile`, `gzip`, `bz2`, `lzma`, `zlib` e `shutil` della libreria standard |
| JavaScript e TypeScript | `node:zlib` (gzip, deflate, Brotli) più `jszip` 3.10 e `fflate` 0.8 per i file ZIP |
| C# e Java | C#: `System.IO.Compression` (`ZipFile`, `GZipStream`) e `System.Formats.Tar`, nel .NET 10; Java: `java.util.zip` più Apache Commons Compress 1.28 per i TAR |
| Rust e Go | Rust: crate `zip` 9, `flate2` 1.1, `tar` 0.4, `bzip2` 0.6 e `walkdir` 2 per le cartelle; Go: `archive/zip`, `archive/tar`, `compress/gzip` della libreria standard |
| Riga di comando | `tar`, `gzip`, `xz` in Bash; `Compress-Archive` e `Expand-Archive` in PowerShell |
| Formati | ZIP (indice finale, accesso casuale) · TAR (solo contenitore) · gzip, bzip2, xz (comprimono un solo flusso: con TAR danno `.tar.gz`, `.tar.bz2`, `.tar.xz`) |
| Sicurezza | zip slip (nomi con `..`), bombe di decompressione, link simbolici nei TAR: non estrarre mai senza controllare. ZIP con password: Python li legge (solo ZipCrypto), il crate `zip` di Rust li crea e li legge con AES, C# Java e Go no; esempi su `archivio.zip` e `archivio.tar.gz` (6 voci) |
| Versione collaudata | Python 3.13, Node 24, .NET 10, Java 25, Rust 1.100, Go 1.27 |

## Fonti

- [zipfile di Python](https://docs.python.org/3/library/zipfile.html)
- [tarfile di Python](https://docs.python.org/3/library/tarfile.html)
- [shutil: operazioni sugli archivi](https://docs.python.org/3/library/shutil.html#archiving-operations)
- [node:zlib](https://nodejs.org/api/zlib.html)
- [JSZip](https://stuk.github.io/jszip/)
- [fflate](https://github.com/101arrowz/fflate)
- [System.IO.Compression](https://learn.microsoft.com/dotnet/api/system.io.compression)
- [System.Formats.Tar](https://learn.microsoft.com/dotnet/api/system.formats.tar)
- [java.util.zip](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/zip/package-summary.html)
- [Apache Commons Compress](https://commons.apache.org/proper/commons-compress/)
- [Crate zip](https://docs.rs/zip/)
- [Crate flate2](https://docs.rs/flate2/)
- [Crate tar](https://docs.rs/tar/)
- [Crate walkdir](https://docs.rs/walkdir/)
- [archive/zip di Go](https://pkg.go.dev/archive/zip)
- [archive/tar di Go](https://pkg.go.dev/archive/tar)
- [compress/gzip di Go](https://pkg.go.dev/compress/gzip)
- [Compress-Archive di PowerShell](https://learn.microsoft.com/powershell/module/microsoft.powershell.archive/compress-archive)
- [Manuale di GNU tar](https://www.gnu.org/software/tar/manual/)
