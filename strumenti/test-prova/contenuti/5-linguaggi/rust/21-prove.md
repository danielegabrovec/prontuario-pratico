---
argomento: prove
titolo: Prove dell’adattatore Rust
---

## Frammento con l’operatore ? {#t-frammento-ok}
cosa: Deve passare: con ? main restituisce un Result.
cerca: prova collaudo rust frammento operatore

```rust
use std::collections::HashMap;

let mut eta = HashMap::new();
eta.insert("Anna", "35".parse::<u32>()?);
println!("{:?}", eta.get("Anna"));
```

```uscita
Some(35)
```

## Tipi diversi {#t-errore-ko}
cosa: Deve fallire la compilazione.
cerca: prova collaudo rust errore

```rust
let eta: u32 = 35;
let testo: String = eta;
println!("{testo}");
```

## Crate serde_json {#t-crate-ok}
cosa: Deve passare: un crate esterno porta l’esempio nello spazio di lavoro Cargo.
cerca: prova collaudo rust cargo serde

```rust
use serde_json::json;

let contatto = json!({ "nome": "Anna" });
println!("{}", contatto["nome"]);
```

```uscita
"Anna"
```
