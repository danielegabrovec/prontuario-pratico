---
argomento: 05-rust
titolo: Prova 05-rust
---

## image {#r-image}
cosa: Immagini.
cerca: image rust

```rust
let im = image::open("foto.jpg")?;
println!("{}x{}", im.width(), im.height());
im.thumbnail(100, 100).save("mini.png")?;
```
