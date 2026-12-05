---
argomento: operatori
titolo: Operatori
intro: Aritmetica, confronti, logica, bit, gestione dell’overflow e intervalli. L’operatore ? sta nel file degli errori.
---

## Fare le operazioni aritmetiche {#aritmetici}
sintassi: a + b · a - b · a * b · a / b
cosa: Somma, sottrazione, prodotto e divisione. Tra interi la divisione tronca il decimale; i due operandi devono avere lo stesso tipo.
cerca: somma sottrazione moltiplicazione divisione aritmetica operatori intera E0277 cannot add f64
concetto: operatore.aritmetici
livello: base

Per mescolare interi e decimali converti prima con `as f64`.

```rust
let a = 17;
let b = 5;
println!("{} {} {} {}", a + b, a - b, a * b, a / b);
println!("{}", 17.0 / 5.0);
```

```uscita
22 12 85 3
3.4
```

## Calcolare il resto della divisione {#resto}
sintassi: a % b
cosa: L’operatore `%` dà il resto della divisione. Con numeri negativi il segno del resto segue quello del dividendo.
cerca: modulo resto percentuale divisione intera mod pari dispari remainder
concetto: operatore.resto
livello: base
vedi: rust.rem-euclid

```rust
println!("{}", 17 % 5);
println!("{}", -7 % 3);
```

```uscita
2
-1
```

## Confrontare due valori {#confronto}
sintassi: a == b · a != b · a < b · a >= b · a.cmp(&b)
cosa: Gli operatori di confronto restituiscono un `bool`. `cmp` restituisce invece un `Ordering` (`Less`, `Equal`, `Greater`).
cerca: confrontare uguale diverso maggiore minore cmp ordering E0277 can't compare integer float
concetto: operatore.confronto
livello: base

I due lati devono avere lo stesso tipo: `5 == 5.0` non compila.

```rust
let a = 5;
let b = 8;
println!("{} {} {}", a == b, a != b, a < b);
println!("{}", "anna" < "marco");
println!("{:?}", a.cmp(&b));
```

```uscita
false true true
true
Less
```

## Confrontare il contenuto di due valori {#uguaglianza-contenuto}
sintassi: a == b · std::ptr::eq(&a, &b)
cosa: `==` confronta il contenuto, anche per vettori e stringhe. Per sapere se due riferimenti puntano allo stesso oggetto in memoria si usa `std::ptr::eq`.
cerca: uguaglianza contenuto identità riferimento vec string equals deep confronto
concetto: operatore.uguaglianza-profonda
livello: medio

```rust
let a = vec![1, 2, 3];
let b = vec![1, 2, 3];
let c = String::from("ciao");
println!("{} {}", a == b, c == "ciao");
println!("{}", std::ptr::eq(&a, &b));
```

```uscita
true true
false
```

## Combinare condizioni con e, o, non {#logici}
sintassi: a && b · a || b · !a
cosa: `&&` è vero se lo sono entrambi, `||` se lo è almeno uno, `!` inverte. Valutano da sinistra e si fermano appena il risultato è certo.
cerca: and or not logici booleani congiunzione disgiunzione negazione cortocircuito
concetto: operatore.logici
livello: base

`&` e `|` su due `bool` esistono, ma valutano sempre entrambi i lati.

```rust
let eta = 20;
let socio = false;
println!("{}", eta >= 18 && socio);
println!("{}", eta >= 18 || socio);
println!("{}", !socio);
```

```uscita
false
true
true
```

## Operare sui singoli bit {#bit}
sintassi: a & b · a | b · a ^ b · !a · a << n · a >> n
cosa: AND, OR, XOR, negazione e scorrimento sui bit di un intero. Si stampano in binario con `{:b}`.
cerca: bit bitwise and or xor shift not binario maschera scorrimento
concetto: operatore.bit
livello: medio

Per i bit si usa `!` anche su interi; il `~` del C non esiste.

```rust
let a = 0b1100_u8;
let b = 0b1010_u8;
println!("{:04b} {:04b} {:04b}", a & b, a | b, a ^ b);
println!("{:08b} {}", !a, a << 2);
```

```uscita
1000 1110 0110
11110011 48
```

## Incrementare una variabile {#incrementa}
sintassi: n += 1 · n -= 1 · n *= 2 · n /= 2
cosa: Gli operatori composti aggiornano la variabile, che deve essere `mut`. Rust non ha `++` e `--`.
cerca: incremento decremento ++ -- += aumentare contatore plus equals mut
concetto: operatore.incrementa
livello: base

```rust
let mut n = 5;
n += 1;
n *= 3;
n -= 2;
println!("{n}");
```

```uscita
16
```

## Sommare controllando l’overflow {#checked-add}
sintassi: a.checked_add(b) · checked_sub · checked_mul
cosa: Restituisce `Some(risultato)` se il numero ci sta nel tipo, `None` se uscirebbe dai limiti. È il modo più esplicito di gestire l’overflow.
cerca: overflow checked_add checked_mul sicuro limiti intero option eccedere
concetto: numero.overflow
livello: base

```rust
let a: u8 = 250;
println!("{:?}", a.checked_add(5));
println!("{:?}", a.checked_add(10));
```

```uscita
Some(255)
None
```

## Sommare facendo ripartire da zero {#wrapping-add}
sintassi: a.wrapping_add(b) · a.overflowing_add(b)
cosa: `wrapping_add` ricomincia dal minimo quando supera il massimo. `overflowing_add` restituisce anche un booleano che dice se è successo.
cerca: wrapping overflowing modulo ciclico hash contatore giro intero
concetto: numero.overflow
livello: medio

Servono per hash, contatori e algoritmi in cui il giro completo è voluto.

```rust
let a: u8 = 250;
println!("{}", a.wrapping_add(10));
println!("{:?}", a.overflowing_add(10));
```

```uscita
4
(4, true)
```

## Sommare fermandosi al limite {#saturating-add}
sintassi: a.saturating_add(b) · a.saturating_sub(b)
cosa: Se il risultato esce dai limiti, resta al massimo o al minimo del tipo invece di andare in overflow.
cerca: saturating saturare limite massimo minimo clamp overflow sottrazione senza segno
concetto: numero.overflow
livello: medio

Con i tipi senza segno evita il classico errore `0 - 1`.

```rust
let a: u8 = 250;
println!("{}", a.saturating_add(10));
println!("{}", 5_u8.saturating_sub(10));
```

```uscita
255
0
```

## Capire l’overflow in debug e in release {#overflow-panic}
sintassi: a + b su interi
cosa: Con `cargo run` un’addizione che esce dai limiti fa terminare il programma con un panic. Con `--release` invece il risultato riparte da zero senza avvisare.
cerca: overflow panic attempt to add with overflow debug release integer errore aritmetico
livello: medio
atteso: errore

Se il caso può capitare, scegli esplicitamente `checked_`, `wrapping_` o `saturating_`.

```rust
let a: u8 = std::env::args().count() as u8 + 254;
let b = a + 1;
println!("{b}");
```

## Creare un intervallo con .. e ..= {#intervalli}
sintassi: inizio..fine · inizio..=fine
cosa: `a..b` esclude `b`, `a..=b` lo include. Un intervallo si scorre, si interroga con `contains` e si usa per ritagliare slice.
cerca: range intervallo esclusivo inclusivo contains .. ..= sequenza
livello: base
vedi: rust.for-intervallo

```rust
let escluso = 1..5;
let incluso = 1..=5;
println!("{:?} {:?}", escluso, incluso);
println!("{} {}", escluso.len(), incluso.contains(&5));
```

```uscita
1..5 1..=5
4 true
```
