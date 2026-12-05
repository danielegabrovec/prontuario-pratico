---
argomento: prove
titolo: Prove dell’adattatore per Tauri
---

## Comando richiamabile dal frontend {#t-comando-ok}
cosa: Deve passare: compilato davvero con il crate tauri (non eseguito).
cerca: prova collaudo tauri comando

```rust
#[tauri::command]
fn saluta(nome: &str) -> String {
    format!("Ciao {nome}")
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![saluta])
        .run(tauri::generate_context!())
        .expect("errore nell’avvio");
}
```

## Chiamata dal frontend {#t-invoke-ok}
cosa: Deve passare il controllo dei tipi con @tauri-apps/api.
cerca: prova collaudo tauri invoke typescript

```ts
import { invoke } from '@tauri-apps/api/core'

const saluto = await invoke<string>('saluta', { nome: 'Anna' })
console.log(saluto)
```
