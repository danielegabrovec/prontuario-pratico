---
argomento: condizioni
titolo: Condizioni
intro: if come istruzione e come espressione, match con pattern e guardie, if let, let else e matches!.
---

## Eseguire codice se una condizione è vera {#if-base}
sintassi: if condizione { … }
cosa: Il blocco gira solo se la condizione è `true`. Le parentesi attorno alla condizione non servono e la condizione deve essere un `bool`.
cerca: if condizione se vero blocco controllo flusso E0308 mismatched types expected bool
concetto: condizione.se
livello: base

Rust non converte numeri o testi in booleani: `if n` non compila, scrivi `if n != 0`.

```rust
let eta = 20;
if eta >= 18 {
    println!("maggiorenne");
}
```

```uscita
maggiorenne
```

## Scegliere tra due strade {#if-else}
sintassi: if condizione { … } else { … }
cosa: Se la condizione è vera gira il primo blocco, altrimenti il secondo.
cerca: else altrimenti if else due rami alternativa ramo
concetto: condizione.se-altrimenti
livello: base

```rust
let punti = 4;
if punti >= 6 {
    println!("promosso");
} else {
    println!("da ripetere");
}
```

```uscita
da ripetere
```

## Scegliere tra più condizioni {#if-catena}
sintassi: if a { … } else if b { … } else { … }
cosa: Le condizioni si provano in ordine: gira il primo blocco la cui condizione è vera, gli altri vengono saltati.
cerca: else if catena elif più condizioni scaglioni fasce cascata
concetto: condizione.catena
livello: base

```rust
let voto = 75;
if voto >= 90 {
    println!("A");
} else if voto >= 70 {
    println!("B");
} else {
    println!("C");
}
```

```uscita
B
```

## Usare if come espressione {#if-espressione}
sintassi: let x = if condizione { a } else { b };
cosa: `if` produce un valore: è il ternario di Rust. Serve sempre `else` e i due rami devono avere lo stesso tipo. Niente punto e virgola dopo il valore.
cerca: ternario operatore condizionale espressione assegnare valore inline E0317 missing else clause
concetto: operatore.ternario
livello: base

```rust
let eta = 20;
let stato = if eta >= 18 { "adulto" } else { "minore" };
println!("{stato}");
```

```uscita
adulto
```

## Scegliere in base a un valore con match {#match-base}
sintassi: match valore { caso => risultato, _ => altro }
cosa: Confronta il valore con una serie di casi e gira il primo che corrisponde. Il compilatore pretende che i casi coprano tutti i valori: `_` prende tutto il resto.
cerca: match switch case scelta valore caso default pattern esaustivo E0004 non-exhaustive patterns
concetto: condizione.switch
livello: base

```rust
let giorno = 3;
let nome = match giorno {
    1 => "lunedì",
    2 => "martedì",
    3 => "mercoledì",
    _ => "altro",
};
println!("{nome}");
```

```uscita
mercoledì
```

## Raggruppare valori e intervalli in un match {#match-range}
sintassi: 1 | 2 => … · 3..=9 => …
cosa: Con `|` un ramo accetta più valori, con `a..=b` un intero intervallo. Funziona anche con i caratteri.
cerca: match range intervallo or più valori pattern alternativa a..=b
livello: base

```rust
let n = 4;
let tipo = match n {
    0 => "zero",
    1 | 2 => "poco",
    3..=9 => "medio",
    _ => "tanto",
};
println!("{tipo}");
```

```uscita
medio
```

## Aggiungere una guardia a un caso {#match-guardia}
sintassi: nome if condizione => …
cosa: Una guardia è un `if` dopo il pattern: il ramo vale solo se anche la condizione è vera. Il nome del pattern si può usare nella condizione.
cerca: guardia guard match if condizione pattern when filtro ramo
concetto: condizione.guardia
livello: medio

```rust
let temperatura = -3;
let stato = match temperatura {
    t if t < 0 => "gelo",
    0..=20 => "fresco",
    _ => "caldo",
};
println!("{stato}");
```

```uscita
gelo
```

## Scegliere in base alla forma di una tupla {#match-tupla}
sintassi: match (a, b) { (0, y) => …, (x, y) => … }
cosa: I pattern possono scomporre tuple, array e struct e dare un nome ai pezzi. Un nome nel pattern prende il valore, un letterale lo confronta.
cerca: match tupla destrutturare pattern coppia più valori combinazione forma
concetto: condizione.pattern-matching
livello: medio

```rust
let coppia = (3, 0);
match coppia {
    (0, 0) => println!("origine"),
    (x, 0) => println!("sull’asse x a {x}"),
    (0, y) => println!("sull’asse y a {y}"),
    (x, y) => println!("({x}, {y})"),
}
```

```uscita
sull’asse x a 3
```

## Confrontare due valori con Ordering {#match-ordering}
sintassi: match a.cmp(&b) { Ordering::Less => … }
cosa: `cmp` restituisce `Less`, `Equal` o `Greater`: un `match` sui tre casi evita di scrivere tre `if`.
cerca: ordering cmp less equal greater confronto tre casi minore maggiore uguale
livello: medio

```rust
use std::cmp::Ordering;

let a = 5;
let b = 8;
match a.cmp(&b) {
    Ordering::Less => println!("minore"),
    Ordering::Equal => println!("uguale"),
    Ordering::Greater => println!("maggiore"),
}
```

```uscita
minore
```

## Dare un nome al valore con @ {#match-binding}
sintassi: nome @ intervallo => …
cosa: Con `@` il ramo verifica un pattern (per esempio un intervallo) e allo stesso tempo conserva il valore in una variabile.
cerca: binding at pattern @ match intervallo nome valore catturare
livello: avanzato

```rust
let eta = 15;
match eta {
    n @ 0..=17 => println!("minorenne di {n} anni"),
    n => println!("{n} anni"),
}
```

```uscita
minorenne di 15 anni
```

## Eseguire un blocco se il valore ha una certa forma {#if-let}
sintassi: if let Some(x) = opzione { … } else { … }
cosa: È un `match` con un solo ramo che interessa. Se il pattern corrisponde, le variabili sono disponibili nel blocco.
cerca: if let option some pattern match singolo scartare valore presente
concetto: condizione.pattern-matching
livello: base

```rust
let telefono: Option<&str> = Some("333 000 0101");
if let Some(numero) = telefono {
    println!("chiama {numero}");
} else {
    println!("manca il numero");
}
```

```uscita
chiama 333 000 0101
```

## Uscire subito se il valore non va bene: let else {#let-else}
sintassi: let Some(x) = valore else { return … };
cosa: Se il pattern corrisponde, le variabili restano utilizzabili dopo il `let`. Altrimenti gira il blocco `else`, che deve uscire con `return`, `break`, `continue` o `panic!`.
cerca: let else guardia uscita anticipata early return pattern option risparmiare annidamento
concetto: condizione.uscita-anticipata
livello: medio
da: Rust 1.65

```rust
fn primo_numero(testo: &str) -> i32 {
    let Some(prima) = testo.split_whitespace().next() else {
        return -1;
    };
    prima.parse().unwrap_or(-1)
}

fn main() {
    println!("{} {}", primo_numero("42 abc"), primo_numero("   "));
}
```

```uscita
42 -1
```

## Combinare if let e condizioni con let chain {#let-chain}
sintassi: if let Some(x) = a && x > 3 { … }
cosa: Nell’edizione 2024 un `if` può concatenare con `&&` più `let` e condizioni normali, evitando `if` annidati.
cerca: let chains if let && concatenare condizioni annidati edizione 2024 pattern
livello: medio
da: Rust 1.88

```rust
let eta: Option<u32> = Some(20);
if let Some(e) = eta
    && e >= 18
{
    println!("maggiorenne ({e})");
}
```

```uscita
maggiorenne (20)
```

## Verificare un pattern con matches! {#matches-macro}
sintassi: matches!(valore, pattern if guardia)
cosa: Restituisce un `bool`: vero se il valore corrisponde al pattern, con una guardia facoltativa. Evita un `match` che restituisce `true` e `false`.
cerca: matches macro pattern bool verificare forma enum option controllo
livello: base

```rust
let voto = Some(8);
println!("{}", matches!(voto, Some(n) if n >= 6));
println!("{}", matches!('x', 'a'..='f' | 'x'));
```

```uscita
true
true
```

## Verificare che ognuno rispetti la regola {#condizione-tutti}
sintassi: elenco.iter().all(|x| condizione)
cosa: Vero se la condizione vale per tutti gli elementi; si ferma al primo che non la rispetta. Su un elenco vuoto è vero.
cerca: all tutti ogni every verificare regola elementi iteratore predicato
concetto: condizione.tutti
livello: base

```rust
let voti = [7, 8, 6, 9];
println!("{}", voti.iter().all(|&v| v >= 6));
println!("{}", voti.iter().all(|&v| v >= 8));
```

```uscita
true
false
```

## Verificare che almeno uno la rispetti {#condizione-qualcuno}
sintassi: elenco.iter().any(|x| condizione)
cosa: Vero se almeno un elemento rispetta la condizione; si ferma al primo trovato. Su un elenco vuoto è falso.
cerca: any qualcuno almeno uno some esiste verificare iteratore predicato
concetto: condizione.qualcuno
livello: base

```rust
let nomi = ["Anna", "Marco", "Giulia"];
println!("{}", nomi.iter().any(|n| n.starts_with('M')));
println!("{}", nomi.iter().any(|n| n.is_empty()));
```

```uscita
true
false
```

## Controllare il contenuto di un Option {#option-is-some-and}
sintassi: opzione.is_some_and(|x| …) · opzione.is_none_or(|x| …)
cosa: `is_some_and` è vero se c’è un valore e rispetta la condizione. `is_none_or` è vero se manca oppure se rispetta la condizione.
cerca: is_some_and is_none_or option controllare valore condizione presente assente
livello: medio
da: Rust 1.82

```rust
let eta: Option<u32> = Some(20);
println!("{}", eta.is_some_and(|e| e >= 18));
println!("{}", None::<u32>.is_none_or(|e| e >= 18));
```

```uscita
true
true
```
