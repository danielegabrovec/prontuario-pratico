---
argomento: variabili
titolo: Variabili, costanti e tipi
intro: let e mut, shadowing, costanti, tipi scalari, conversioni, tuple e array.
---

## Dichiarare una variabile {#let-base}
sintassi: let nome = valore;
cosa: `let` crea una variabile e le dà un valore. Il tipo viene dedotto dal compilatore.
cerca: let variabile dichiarare assegnare var immutabile binding
concetto: variabile.dichiara
livello: base
vedi: rust.let-mut

Di default una variabile non si può riassegnare: Rust ti obbliga a dichiarare esplicitamente ciò che cambia.

```rust
let nome = "Anna";
let eta = 34;
println!("{nome} ha {eta} anni");
```

```uscita
Anna ha 34 anni
```

## Dichiarare una variabile modificabile {#let-mut}
sintassi: let mut nome = valore;
cosa: Con `mut` la variabile si può riassegnare e modificare. Senza `mut` il compilatore rifiuta la seconda assegnazione.
cerca: mut mutabile modificabile riassegnare cambiare valore errore E0384
concetto: variabile.dichiara
livello: base

```rust
let mut contatore = 0;
contatore += 1;
contatore += 1;
println!("{contatore}");
```

```uscita
2
```

## Riusare un nome con lo shadowing {#shadowing}
sintassi: let x = x + 1;
cosa: Un nuovo `let` con lo stesso nome crea un’altra variabile che nasconde la precedente. Può anche cambiare il tipo.
cerca: shadowing ombra rinominare stesso nome ridichiarare cambiare tipo
livello: base

Con `mut` il tipo non può cambiare; con lo shadowing sì, e la variabile resta immutabile.

```rust
let testo = "42";
let testo: i32 = testo.parse().unwrap();
let testo = testo + 1;
println!("{testo}");
```

```uscita
43
```

## Definire una costante {#const-base}
sintassi: const NOME: tipo = valore;
cosa: Una costante ha il tipo sempre scritto, il valore noto in compilazione e, per convenzione, il nome in MAIUSCOLO. Può stare anche fuori dalle funzioni.
cerca: const costante immutabile maiuscolo globale valore fisso
concetto: variabile.costante
livello: base

```rust
const IVA: f64 = 0.22;
const MAX_CONTATTI: usize = 100;

let prezzo = 50.0;
println!("{:.2} (max {})", prezzo * (1.0 + IVA), MAX_CONTATTI);
```

```uscita
61.00 (max 100)
```

## Definire una variabile globale con static {#static-globale}
sintassi: static NOME: tipo = valore;
cosa: Una `static` vive per tutta la durata del programma e ha un indirizzo fisso in memoria. Per un semplice valore fisso di solito serve `const`.
cerca: static globale variabile statica programma indirizzo lifetime static mut
livello: medio

`static mut` si può leggere e scrivere solo dentro `unsafe`: evitala e usa i tipi atomici o un `Mutex`.

```rust
static NOME_APP: &str = "Rubrica";

fn main() {
    println!("{NOME_APP}");
}
```

```uscita
Rubrica
```

## Scegliere un tipo intero {#tipi-interi}
sintassi: i8 i16 i32 i64 i128 isize · u8 u16 u32 u64 u128 usize
cosa: `i` sono interi con segno, `u` senza segno; il numero è la dimensione in bit. Il predefinito è `i32`; per indici e lunghezze si usa `usize`.
cerca: integer interi i32 u8 u64 usize isize numeri segno bit dimensione
livello: base

```rust
let a: i32 = -5;
let b: u8 = 255;
let c: u64 = 10_000_000_000;
println!("{a} {b} {c}");
println!("{} {}", i32::MAX, u8::MIN);
```

```uscita
-5 255 10000000000
2147483647 0
```

## Usare decimali, booleani e caratteri {#tipi-scalari}
sintassi: f64 · f32 · bool · char
cosa: `f64` (predefinito) e `f32` per i decimali, `bool` per vero e falso, `char` per un singolo carattere Unicode scritto con apici singoli.
cerca: f64 f32 bool char float decimali booleano carattere unicode scalari
livello: base

Un `char` occupa sempre 4 byte, quindi può contenere anche `è` o un emoji.

```rust
let prezzo: f64 = 9.99;
let leggero: f32 = 0.1;
let attivo: bool = true;
let lettera: char = 'è';
println!("{prezzo} {leggero} {attivo} {lettera}");
println!("{}", std::mem::size_of::<char>());
```

```uscita
9.99 0.1 true è
4
```

## Lasciare dedurre il tipo {#tipo-inferito}
sintassi: let x = valore;
cosa: Il compilatore deduce il tipo dal valore e da come lo usi dopo. Un intero diventa `i32`, un decimale `f64`.
cerca: inferenza tipo dedotto auto var inferire compilatore
concetto: variabile.tipo-inferito
livello: base

```rust
let a = 5;
let b = 2.5;
let mut elenco = Vec::new();
elenco.push(7u8);
println!("{a} {b} {elenco:?}");
```

```uscita
5 2.5 [7]
```

## Indicare il tipo in modo esplicito {#tipo-annotato}
sintassi: let x: tipo = v · 5u8 · "5".parse::<i32>()
cosa: Il tipo si può scrivere dopo i due punti, come suffisso del numero o nel turbofish `::<>` quando il compilatore non riesce a dedurlo.
cerca: annotazione tipo turbofish suffisso esplicito parse generico type annotation
livello: base

```rust
let grande: u64 = 5_000_000_000;
let piccolo = 200u8;
let numero = "42".parse::<i32>().unwrap();
let altro: i32 = "7".parse().unwrap();
println!("{grande} {piccolo} {numero} {altro}");
```

```uscita
5000000000 200 42 7
```

## Conoscere il tipo di un valore {#tipo-di}
sintassi: std::any::type_name::<T>()
cosa: Restituisce il nome del tipo come testo, utile per capire che cosa ha dedotto il compilatore. Il formato non è garantito stabile: usalo solo per diagnosticare.
cerca: type_name tipo di typeof typeid conoscere ispezionare tipo dedotto
concetto: variabile.tipo-di
livello: medio

```rust
fn tipo_di<T>(_: &T) -> &'static str {
    std::any::type_name::<T>()
}

fn main() {
    println!("{}", tipo_di(&5));
    println!("{}", tipo_di(&2.5));
    println!("{}", tipo_di(&"ciao"));
}
```

```uscita
i32
f64
&str
```

## Convertire un numero con as {#cast-as}
sintassi: valore as tipo
cosa: `as` converte tra tipi numerici senza errori: un decimale perde la parte frazionaria (e se è fuori intervallo si ferma al massimo o al minimo), un intero troppo grande viene troncato ai byte bassi.
cerca: cast as conversione numero troncare i32 u8 f64 char arrotondare
concetto: variabile.converti-tipo
livello: base
vedi: rust.try-from, rust.from-into

Non segnala mai un overflow: se il valore potrebbe non starci, usa `try_from`.

```rust
let a = 3.99_f64;
let b = a as i32;
let c = -1_i32 as u8;
let d = 300_i32 as u8;
let e = 65_u8 as char;
println!("{b} {c} {d} {e}");
```

```uscita
3 255 44 A
```

## Convertire senza perdere dati con From e Into {#from-into}
sintassi: Tipo::from(valore) · valore.into()
cosa: `From` converte quando non si può perdere informazione (da `u8` a `u32`, da `&str` a `String`). `into()` è la stessa conversione vista dal valore.
cerca: from into conversione sicura allargare string u32 trait senza perdita
concetto: variabile.converti-tipo
livello: base

```rust
let piccolo: u8 = 200;
let grande: u32 = u32::from(piccolo);
let ancora: i64 = grande.into();
let testo = String::from("ciao");
let altro: String = "mondo".into();
println!("{grande} {ancora} {testo} {altro}");
```

```uscita
200 200 ciao mondo
```

## Convertire con controllo usando try_from {#try-from}
sintassi: Tipo::try_from(valore)
cosa: Restituisce `Ok` se il valore ci sta nel tipo di arrivo, `Err` se andrebbe perso. È il modo sicuro di restringere un intero.
cerca: try_from try_into restringere intero overflow conversione controllata u8 errore
concetto: variabile.converti-tipo
livello: base

```rust
let grande: i32 = 300;
let r1 = u8::try_from(grande);
let r2 = u8::try_from(100_i32);
println!("{} {:?}", r1.is_err(), r2);
```

```uscita
true Ok(100)
```

## Convertire un numero in testo {#numero-in-testo}
sintassi: valore.to_string()
cosa: Trasforma un numero (o qualunque tipo con Display) in `String`. Per controllare i decimali usa `format!`.
cerca: to_string stringa numero in testo convertire intero decimale tostring
concetto: variabile.numero-in-testo
livello: base

```rust
let eta = 34;
let testo = eta.to_string();
let prezzo = 9.5_f64.to_string();
println!("{testo} {prezzo} {}", testo.len());
```

```uscita
34 9.5 2
```

## Raggruppare valori in una tupla {#tupla-base}
sintassi: (a, b, c) · tupla.0
cosa: Una tupla tiene insieme un numero fisso di valori di tipi diversi. Si leggono per posizione con `.0`, `.1`, …
cerca: tupla tuple coppia raggruppare valori indice posizione pair
concetto: variabile.tupla
livello: base

```rust
let contatto = ("Anna", 34, true);
println!("{} {}", contatto.0, contatto.1);
let coppia: (i32, f64) = (1, 2.5);
println!("{coppia:?}");
```

```uscita
Anna 34
(1, 2.5)
```

## Estrarre valori da una tupla o da un array {#destruttura}
sintassi: let (a, b) = tupla; let [x, .., z] = array;
cosa: Un pattern a sinistra del `let` spacchetta la struttura in più variabili. `_` ignora un valore, `..` ignora quelli in mezzo.
cerca: destrutturare destructuring spacchettare pattern tupla array unpack
concetto: variabile.destruttura
livello: base

```rust
let (nome, eta, _) = ("Anna", 34, true);
let [primo, .., ultimo] = [1, 2, 3, 4];
println!("{nome} {eta} {primo} {ultimo}");
```

```uscita
Anna 34 1 4
```

## Creare un array di dimensione fissa {#array-fisso}
sintassi: [valore, …] · [valore; n]
cosa: Un array ha lunghezza fissa, parte del tipo (`[i32; 3]`). `[0; 5]` crea cinque elementi uguali. Per una lista che cresce usa `Vec`.
cerca: array dimensione fissa [T; N] vettore stack lunghezza ripetuto
livello: base
vedi: rust.vec-crea

```rust
let giorni = [31, 28, 31];
let zeri = [0; 5];
println!("{} {:?} {}", giorni.len(), zeri, giorni[1]);
```

```uscita
3 [0, 0, 0, 0, 0] 28
```

## Conoscere i limiti di un tipo {#limiti-tipi}
sintassi: i32::MAX · u8::MIN · f64::EPSILON
cosa: Ogni tipo numerico ha le costanti `MIN` e `MAX` che danno il valore più basso e più alto rappresentabile.
cerca: max min limite massimo minimo intero overflow i32 costante f64
livello: base

```rust
println!("{} {}", i8::MIN, i8::MAX);
println!("{} {}", u32::MAX, i64::MAX);
println!("{:e}", f64::MAX);
```

```uscita
-128 127
4294967295 9223372036854775807
1.7976931348623157e308
```

## Scrivere numeri in basi diverse {#letterali-numerici}
sintassi: 1_000 · 0xff · 0o17 · 0b1010 · b'A'
cosa: Il trattino basso separa le cifre, i prefissi `0x`, `0o`, `0b` danno esadecimale, ottale e binario; `b'A'` è il valore del byte.
cerca: esadecimale binario ottale separatore migliaia letterale numerico hex byte
livello: base

```rust
let milione = 1_000_000;
let esa = 0xff;
let ottale = 0o17;
let binario = 0b1010;
let byte = b'A';
println!("{milione} {esa} {ottale} {binario} {byte}");
```

```uscita
1000000 255 15 10 65
```

## Usare un blocco come espressione {#blocco-espressione}
sintassi: let y = { istruzioni; valore };
cosa: Un blocco `{ … }` produce il valore dell’ultima riga se non ha il punto e virgola. Le variabili create dentro non esistono fuori.
cerca: blocco scope ambito espressione valore ultima riga graffe visibilità
livello: base

```rust
let x = 1;
let y = {
    let x = 2;
    x * 10
};
println!("{x} {y}");
```

```uscita
1 20
```

## Usare il tipo unit {#tipo-unit}
sintassi: ()
cosa: `()` è il tipo senza informazione, con un solo valore. Lo restituiscono le funzioni che non ritornano niente e le istruzioni terminate da punto e virgola.
cerca: unit void tipo vuoto parentesi tonde niente ritorno nessun valore
livello: medio

```rust
let niente = ();
let esito: () = println!("ciao");
println!("{:?} {:?}", niente, esito);
```

```uscita
ciao
() ()
```
