---
argomento: lifetime
titolo: Lifetime
intro: Le annotazioni 'a nelle funzioni e nelle struct, le regole di elisione, 'static e gli errori tipici sulla durata dei riferimenti.
---

## Dichiarare la durata dei riferimenti con 'a {#lifetime-funzione}
sintassi: fn f<'a>(a: &'a str, b: &'a str) -> &'a str
cosa: La lifetime `'a` lega la durata del riferimento restituito a quella dei parametri: il risultato non può vivere più a lungo del più breve dei due.
cerca: lifetime annotazione 'a durata riferimento parametro generico funzione longest
livello: medio
vedi: rust.lifetime-elisione, rust.lifetime-errore-mancante

L’annotazione non allunga la vita di nessun dato: descrive soltanto una relazione che il compilatore verifica.

```rust
fn il_piu_lungo<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}
let x = String::from("Anna");
let y = "Bianchi";
println!("{}", il_piu_lungo(&x, y));
```

```uscita
Bianchi
```

## Capire l’errore «missing lifetime specifier» {#lifetime-errore-mancante}
sintassi: error[E0106]: missing lifetime specifier
cosa: Con due riferimenti in ingresso e uno in uscita il compilatore non sa da quale dei due dipende il risultato: devi dirlo con una lifetime.
cerca: E0106 missing lifetime specifier expected named lifetime parameter errore
livello: medio
atteso: errore
vedi: rust.lifetime-funzione

Il messaggio suggerisce la correzione: aggiungere `<'a>` e annotare i riferimenti coinvolti.

```rust
fn il_piu_lungo(a: &str, b: &str) -> &str {
    if a.len() >= b.len() { a } else { b }
}
println!("{}", il_piu_lungo("Anna", "Bianchi"));
```

```uscita
error[E0106]: missing lifetime specifier
```

## Capire l’errore «does not live long enough» {#lifetime-errore-dangling}
sintassi: error[E0597]: `x` does not live long enough
cosa: Un riferimento non può sopravvivere al dato a cui punta: se il dato esce dall’ambito prima dell’ultimo uso del riferimento, il compilatore blocca il programma.
cerca: E0597 does not live long enough dangling reference riferimento pendente ambito
livello: medio
atteso: errore
vedi: rust.lifetime-errore-locale

In C e C++ lo stesso codice compila e produce un comportamento indefinito: in Rust è un errore.

```rust
let risultato;
{
    let breve = String::from("breve");
    risultato = &breve;
}
println!("{risultato}");
```

```uscita
error[E0597]: `breve` does not live long enough
```

## Capire l’errore sul riferimento a un locale {#lifetime-errore-locale}
sintassi: error[E0515]: cannot return reference to local variable
cosa: Una funzione non può restituire un riferimento a qualcosa che crea lei stessa: il dato muore alla fine della funzione. Restituisci il valore posseduto, per esempio `String`.
cerca: E0515 cannot return reference to local variable restituire riferimento locale String
livello: medio
atteso: errore
vedi: rust.lifetime-errore-dangling, rust.lifetime-static

Cambia il tipo di ritorno da `&String` a `String`: il chiamante diventa proprietario.

```rust
fn saluto() -> &'static String {
    let testo = String::from("ciao");
    &testo
}
println!("{}", saluto());
```

```uscita
error[E0515]: cannot return reference to local variable `testo`
```

## Scrivere meno lifetime grazie all’elisione {#lifetime-elisione}
sintassi: fn f(x: &T) -> &T
cosa: Il compilatore deduce le lifetime con tre regole: ogni riferimento in ingresso ne riceve una; se ce n’è una sola passa a tutte le uscite; con `&self` le uscite prendono quella di `self`.
cerca: elision elisione regole lifetime omettere inferite self un solo parametro
livello: medio
vedi: rust.lifetime-funzione

Se le regole non bastano (due riferimenti in ingresso, nessun `self`) devi scrivere le lifetime a mano.

```rust
fn prima_parola(testo: &str) -> &str {
    testo.split(' ').next().unwrap_or("")
}
println!("{}", prima_parola("ciao mondo"));
```

```uscita
ciao
```

## Tenere un riferimento dentro una struct {#lifetime-struct}
sintassi: struct Nome<'a> { campo: &'a str }
cosa: Una struct che contiene un riferimento ha bisogno di una lifetime: la struct non può vivere più a lungo del dato a cui punta.
cerca: struct lifetime riferimento campo &str 'a struct con riferimenti prestito
livello: medio
vedi: rust.lifetime-metodo, rust.lifetime-anonima

Se non vuoi gestire le lifetime, il campo può possedere il dato: `String` al posto di `&str`.

```rust
struct Estratto<'a> {
    testo: &'a str,
}
let articolo = String::from("Rust è sicuro. Ed è veloce.");
let primo = articolo.split('.').next().unwrap();
let e = Estratto { testo: primo };
println!("{}", e.testo);
```

```uscita
Rust è sicuro
```

## Scrivere i metodi di una struct con lifetime {#lifetime-metodo}
sintassi: impl<'a> Nome<'a> { fn f(&self) -> &'a str }
cosa: L’`impl` ripete la lifetime della struct. Un metodo può restituire `&'a str` (vive quanto il dato originale) oppure, per elisione, un riferimento legato a `&self`.
cerca: impl lifetime metodo struct riferimento restituire 'a self durata dato originale
livello: avanzato
vedi: rust.lifetime-struct

Restituire `&'a str` è più permissivo: il risultato può sopravvivere alla struct.

```rust
struct Estratto<'a> {
    testo: &'a str,
}
impl<'a> Estratto<'a> {
    fn prima_parola(&self) -> &'a str {
        self.testo.split(' ').next().unwrap_or("")
    }
}
let e = Estratto { testo: "ciao mondo" };
println!("{}", e.prima_parola());
```

```uscita
ciao
```

## Lasciar dedurre la lifetime con '_ {#lifetime-anonima}
sintassi: Tipo<'_> · impl Tipo<'_>
cosa: La lifetime anonima `'_` dice «una lifetime qualsiasi, deducila tu»: rende evidente che un tipo contiene un riferimento senza inventare un nome.
cerca: lifetime anonima '_ elided placeholder Tipo<'_> deduzione impl firma
livello: avanzato
vedi: rust.lifetime-struct, rust.lifetime-elisione

Dalla edizione 2018 si scrive `Estratto<'_>`; ometterla del tutto (`Estratto`) è sconsigliato.

```rust
struct Estratto<'a> {
    testo: &'a str,
}
fn estrai(testo: &str) -> Estratto<'_> {
    Estratto { testo: testo.trim() }
}
println!("{}", estrai("  Anna  ").testo);
```

```uscita
Anna
```

## Usare la lifetime 'static {#lifetime-static}
sintassi: &'static str · T: 'static
cosa: `'static` indica un dato valido per tutta l’esecuzione: i letterali stringa, le costanti e le `static`. Come vincolo (`T: 'static`) significa «non contiene riferimenti a dati locali».
cerca: static 'static letterale stringa costante vincolo thread spawn
livello: medio
vedi: rust.lifetime-errore-locale

`String` soddisfa `T: 'static` perché possiede i suoi dati: per questo si può spostare in un thread.

```rust
const SALUTO: &str = "ciao";
static NOME: &str = "Rubrica";
let letterale: &'static str = "testo nel binario";
println!("{SALUTO} {NOME} {letterale}");
```

```uscita
ciao Rubrica testo nel binario
```

## Usare due lifetime diverse {#lifetime-piu}
sintassi: fn f<'a, 'b>(a: &'a str, b: &'b str) -> &'a str
cosa: Con lifetime separate il risultato dipende solo da uno dei parametri: l’altro può terminare prima senza problemi.
cerca: due lifetime 'a 'b indipendenti più lifetime parametri durate diverse
livello: avanzato
vedi: rust.lifetime-funzione

Usa lifetime distinte solo quando serve davvero: nella maggior parte dei casi una sola è più chiara.

```rust
fn primo<'a, 'b>(a: &'a str, _b: &'b str) -> &'a str {
    a
}
let esterno = String::from("Anna");
let risultato;
{
    let interno = String::from("Marco");
    risultato = primo(&esterno, &interno);
}
println!("{risultato}");
```

```uscita
Anna
```
