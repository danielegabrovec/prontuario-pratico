---
argomento: 05-rust
titolo: Prova 05-rust
---

## zip flate2 tar {#r-zip}
cosa: Archivi.
cerca: zip rust

```rust
use std::io::Read;

let mut z = zip::ZipArchive::new(std::fs::File::open("archivio.zip")?)?;
println!("{}", z.len());
let mut s = String::new();
z.by_name("leggimi.txt")?.read_to_string(&mut s)?;
println!("{}", s.lines().next().unwrap());
let gz = flate2::read::GzDecoder::new(std::fs::File::open("archivio.tar.gz")?);
println!("{}", tar::Archive::new(gz).entries()?.count());
```
