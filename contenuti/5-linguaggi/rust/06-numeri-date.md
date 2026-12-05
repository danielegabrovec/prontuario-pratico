---
argomento: numeri-date
titolo: Numeri, matematica e date
intro: Metodi dei numeri, arrotondamenti, decimali, tempo con std::time, e le note su rand e chrono.
---

## Calcolare il valore assoluto {#num-abs}
sintassi: numero.abs() · a.abs_diff(b)
cosa: `abs` toglie il segno. `abs_diff` dà la distanza tra due interi senza rischio di overflow, anche con i tipi senza segno.
cerca: abs valore assoluto modulo segno distanza differenza abs_diff
concetto: numero.assoluto
livello: base

Un numero negativo scritto a mano va tra parentesi: `-7.abs()` si legge come `-(7.abs())`.

```rust
println!("{} {}", (-7_i32).abs(), (-2.5_f64).abs());
println!("{}", 3_u32.abs_diff(10));
```

```uscita
7 2.5
7
```

## Trovare il minimo e il massimo tra due valori {#num-min-max}
sintassi: a.min(b) · a.max(b) · std::cmp::max(a, b)
cosa: Restituiscono il più piccolo o il più grande tra due valori. Per i decimali `f64::max` ignora un eventuale `NaN`.
cerca: min max minimo massimo confrontare maggiore minore cmp tra due
concetto: numero.massimo
livello: base

```rust
let a: i32 = 4;
let b: i32 = 9;
println!("{} {}", a.min(b), a.max(b));
println!("{}", 2.5_f64.max(7.5));
println!("{}", std::cmp::max(3, 8));
```

```uscita
4 9
7.5
8
```

## Limitare un valore a un intervallo {#num-clamp}
sintassi: valore.clamp(minimo, massimo)
cosa: Se il valore è sotto il minimo restituisce il minimo, se è sopra il massimo restituisce il massimo, altrimenti lo lascia com’è.
cerca: clamp limitare intervallo range bloccare saturare minimo massimo restringere
concetto: numero.limita
livello: base

`clamp` va in panic se il minimo è maggiore del massimo.

```rust
let alto: i32 = 15;
let basso: i32 = -3;
println!("{} {}", alto.clamp(0, 10), basso.clamp(0, 10));
println!("{}", 0.75_f64.clamp(0.0, 1.0));
```

```uscita
10 0
0.75
```

## Elevare a potenza {#num-pow}
sintassi: n.pow(esponente) · x.powi(n) · x.powf(y)
cosa: `pow` è per gli interi e vuole un esponente `u32`. `powi` eleva un decimale a un esponente intero, `powf` a un esponente decimale.
cerca: pow potenza elevare quadrato esponente powi powf exp
concetto: numero.potenza
livello: base

```rust
println!("{}", 2_i32.pow(10));
println!("{}", 2.0_f64.powi(3));
println!("{}", 9.0_f64.powf(0.5));
```

```uscita
1024
8
3
```

## Calcolare la radice quadrata {#num-sqrt}
sintassi: x.sqrt() · n.isqrt()
cosa: `sqrt` lavora sui decimali e dà `NaN` per i numeri negativi. `isqrt` calcola la radice intera, arrotondata per difetto.
cerca: sqrt radice quadrata isqrt radice intera nan negativo cbrt
concetto: numero.radice
livello: base
da: Rust 1.84

```rust
println!("{}", 16.0_f64.sqrt());
println!("{}", (-4.0_f64).sqrt().is_nan());
println!("{}", 17_u32.isqrt());
```

```uscita
4
true
4
```

## Arrotondare al numero intero più vicino {#num-round}
sintassi: x.round() · x.round_ties_even()
cosa: `round` arrotonda al più vicino e allontana da zero la metà esatta (2.5 diventa 3, -2.5 diventa -3). `round_ties_even` manda la metà al numero pari.
cerca: round arrotondare intero vicino banker even ties arrotondamento
concetto: numero.arrotonda
livello: base

```rust
println!("{} {}", 2.5_f64.round(), (-2.5_f64).round());
println!("{}", 2.4_f64.round());
println!("{}", 2.5_f64.round_ties_even());
```

```uscita
3 -3
2
2
```

## Arrotondare per difetto {#num-floor}
sintassi: x.floor() · x.trunc()
cosa: `floor` va al numero intero più basso, quindi -2.7 diventa -3. `trunc` taglia i decimali e va verso zero: -2.7 diventa -2.
cerca: floor trunc arrotondare per difetto troncare parte intera giù
concetto: numero.arrotonda-giu
livello: base

```rust
println!("{} {}", 2.7_f64.floor(), (-2.7_f64).floor());
println!("{} {}", 2.7_f64.trunc(), (-2.7_f64).trunc());
```

```uscita
2 -3
2 -2
```

## Arrotondare per eccesso {#num-ceil}
sintassi: x.ceil() · n.div_ceil(d)
cosa: `ceil` va al numero intero più alto. Per gli interi senza segno, `div_ceil` divide arrotondando per eccesso: serve per contare le pagine.
cerca: ceil arrotondare per eccesso soffitto div_ceil pagine su
concetto: numero.arrotonda-su
livello: base

```rust
println!("{} {}", 2.1_f64.ceil(), (-2.1_f64).ceil());
let pagine = 25_u32.div_ceil(10);
println!("{pagine}");
```

```uscita
3 -2
3
```

## Stampare un decimale con N cifre {#num-decimali}
sintassi: {:.2} · {:8.3} · {:e}
cosa: Nel formato `.N` indica i decimali da mostrare, con arrotondamento; un numero prima del punto è la larghezza. `{:e}` usa la notazione scientifica.
cerca: decimali precisione format cifre arrotondare stampa float .2 virgola
concetto: numero.decimali
livello: base

```rust
let pi = 3.14159265_f64;
println!("{:.2} {:.0} {:8.3}|", pi, pi, pi);
println!("{:e}", 1234.5_f64);
```

```uscita
3.14 3    3.142|
1.2345e3
```

## Dividere con resto positivo {#rem-euclid}
sintassi: a.div_euclid(b) · a.rem_euclid(b)
cosa: Con numeri negativi `/` e `%` arrotondano verso zero e il resto può essere negativo. `rem_euclid` dà sempre un resto da 0 a `b - 1`: va usato per indici circolari.
cerca: rem_euclid div_euclid modulo positivo resto negativo indice circolare euclidea
concetto: operatore.resto
livello: medio

```rust
let a: i32 = -7;
println!("{} {}", a / 2, a % 2);
println!("{} {}", a.div_euclid(2), a.rem_euclid(2));
println!("{}", (-1_i32).rem_euclid(7));
```

```uscita
-3 -1
-4 1
6
```

## Dividere per zero senza panic {#num-div-zero}
sintassi: a.checked_div(b) · x / 0.0
cosa: Con gli interi `a / 0` manda in panic il programma. `checked_div` restituisce `None`. Con i decimali la divisione per zero dà `inf` o `NaN`.
cerca: divisione per zero panic checked_div infinito nan inf errore divide by zero
livello: base

```rust
println!("{:?}", 10_i32.checked_div(0));
println!("{} {}", 1.0_f64 / 0.0, (0.0_f64 / 0.0).is_nan());
```

```uscita
None
inf true
```

## Confrontare due decimali {#f64-confronto}
sintassi: (a - b).abs() < tolleranza
cosa: I decimali in binario sono approssimati: `0.1 + 0.2` non è esattamente `0.3`. Per confrontarli si guarda se la differenza è più piccola di una tolleranza.
cerca: f64 float confronto epsilon uguaglianza 0.1 0.2 tolleranza precisione approssimazione
livello: base

`f64::EPSILON` va bene per valori vicini a 1: con numeri molto grandi o molto piccoli serve una tolleranza relativa.

```rust
let a = 0.1 + 0.2;
println!("{} {}", a == 0.3, a);
println!("{}", (a - 0.3_f64).abs() < f64::EPSILON);
```

```uscita
false 0.30000000000000004
true
```

## Ordinare dei decimali con total_cmp {#f64-total-cmp}
sintassi: a.total_cmp(&b)
cosa: `f64` non implementa `Ord` a causa di `NaN`, quindi `sort()` non compila. `total_cmp` dà un ordine totale: si passa a `sort_by`.
cerca: sort f64 total_cmp partial_cmp nan ordinare decimali float Ord ordine
livello: medio

```rust
let mut v: Vec<f64> = vec![2.5, -1.0, 9.75, 0.0];
v.sort_by(|a, b| a.total_cmp(b));
println!("{v:?}");
```

```uscita
[-1.0, 0.0, 2.5, 9.75]
```

## Verificare se un numero è pari {#num-pari}
sintassi: n % 2 == 0
cosa: Un intero è pari se il resto della divisione per 2 è zero. Con i numeri negativi il resto vale 0 o -1, quindi il controllo su `== 0` resta corretto.
cerca: pari dispari even odd resto modulo divisibile multiplo
concetto: numero.pari-dispari
livello: base

```rust
for n in [4, 7, -2] {
    let tipo = if n % 2 == 0 { "pari" } else { "dispari" };
    println!("{n}: {tipo}");
}
```

```uscita
4: pari
7: dispari
-2: pari
```

## Calcolare la media di un elenco {#num-media}
sintassi: elenco.iter().sum::<f64>() / elenco.len() as f64
cosa: Si somma con `sum` e si divide per il numero di elementi convertito in `f64`. Con l’elenco vuoto il risultato è `NaN`: controlla prima `is_empty`.
cerca: media average mean somma divisione voti elenco media aritmetica
concetto: numero.media
livello: base

```rust
let voti = [7.5, 8.0, 6.5, 9.0];
let somma: f64 = voti.iter().sum();
println!("{}", somma / voti.len() as f64);
```

```uscita
7.75
```

## Verificare se un testo è un numero {#num-valido}
sintassi: testo.parse::<f64>().is_ok()
cosa: Rust non ha una funzione `is_numeric` per i testi: si prova la conversione con `parse` e si guarda se è `Ok`.
cerca: numero valido isnumeric isdigit parse controllare testo numerico is_ok
concetto: numero.valido
livello: base

Anche `"inf"` e `"NaN"` sono accettati come `f64`: se non li vuoi, controlla `is_finite()` sul risultato.

```rust
for testo in ["42", "-3.5", "abc", ""] {
    println!("{testo:?}: {}", testo.parse::<f64>().is_ok());
}
```

```uscita
"42": true
"-3.5": true
"abc": false
"": false
```

## Scrivere un numero in esadecimale o binario {#num-radix}
sintassi: {:x} · {:b} · {:o} · {:#x} · i32::from_str_radix(testo, base)
cosa: `{:x}`, `{:o}` e `{:b}` stampano in base 16, 8 e 2. Il cancelletto aggiunge il prefisso. `from_str_radix` fa il percorso inverso.
cerca: esadecimale binario ottale hex base radix formato from_str_radix prefisso
livello: base

```rust
println!("{:x} {:X} {:o} {:b}", 255, 255, 8, 5);
println!("{:#x} {:#010b}", 255, 5);
println!("{:?}", i32::from_str_radix("ff", 16));
```

```uscita
ff FF 10 101
0xff 0b00000101
Ok(255)
```

## Misurare il tempo di esecuzione {#time-instant}
sintassi: let t = Instant::now(); t.elapsed()
cosa: `Instant` è un orologio che avanza sempre, adatto a misurare quanto dura un pezzo di codice. `elapsed()` restituisce una `Duration`.
cerca: instant elapsed misurare tempo cronometro benchmark durata prestazioni timer
concetto: data.misura-tempo
livello: base

Non serve a leggere l’ora: per quello c’è `SystemTime`.

```rust
use std::time::Instant;

let inizio = Instant::now();
let somma: u64 = (1..=1_000_000).sum();
let durata = inizio.elapsed();
println!("{somma}");
println!("{}", durata.as_secs_f64() < 5.0);
```

```uscita
500000500000
true
```

## Lavorare con le durate {#time-duration}
sintassi: Duration::from_secs(n) · d.as_millis() · d.as_secs_f64()
cosa: `Duration` rappresenta un intervallo di tempo. Si crea con `from_secs`, `from_millis`, … e si legge con `as_secs`, `as_millis`, `as_secs_f64`.
cerca: duration durata secondi millisecondi intervallo tempo from_secs as_millis
livello: base

```rust
use std::time::Duration;

let d = Duration::from_millis(2500);
println!("{} {} {}", d.as_secs(), d.as_millis(), d.as_secs_f64());
println!("{:?}", d + Duration::from_secs(1));
```

```uscita
2 2500 2.5
3.5s
```

## Leggere il timestamp Unix {#time-unix}
sintassi: SystemTime::now().duration_since(UNIX_EPOCH)
cosa: Dà il tempo trascorso dal 1° gennaio 1970. `as_secs()` restituisce i secondi, `as_millis()` i millisecondi.
cerca: timestamp unix epoch secondi systemtime now ora attuale 1970
concetto: data.timestamp
livello: base

```rust
use std::time::{SystemTime, UNIX_EPOCH};

let adesso = SystemTime::now().duration_since(UNIX_EPOCH).unwrap();
println!("{}", adesso.as_secs() > 1_700_000_000);
```

```uscita
true
```

## Fermare il programma per un po’ {#time-sleep}
sintassi: std::thread::sleep(durata)
cosa: Sospende il thread corrente per il tempo indicato. Il tempo effettivo può essere un po’ più lungo.
cerca: sleep pausa attendere ritardo thread aspettare delay millisecondi secondi Duration
concetto: data.pausa
livello: base
vedi: rust.thread-spawn, tokio.tempo-sleep

Gli altri thread continuano a lavorare. In codice `async` non usare `thread::sleep`: blocca il thread del runtime; esiste `tokio::time::sleep`.

```rust
use std::{thread, time::Duration};

thread::sleep(Duration::from_millis(50));
println!("fatto");
```

```uscita
fatto
```

## Generare un numero casuale con rand {#rand-numero}
sintassi: rand::random::<f64>()
cosa: La libreria standard non ha numeri casuali: serve il crate `rand`. `rand::random()` restituisce un valore casuale del tipo richiesto; per un `f64` è tra 0 e 1.
cerca: random casuale rand crate numero a caso float generatore
concetto: numero.casuale
livello: base
prova: fermo
vedi: rust.rand-intervallo

Aggiungi il crate con `cargo add rand` (versione 0.10, `rand = "0.10"` in `Cargo.toml`).

```rust
let x: f64 = rand::random();
let lancio: bool = rand::random();
println!("{x} {lancio}");
```

## Generare un intero casuale in un intervallo {#rand-intervallo}
sintassi: rng.random_range(a..=b)
cosa: `random_range` accetta un intervallo, anche inclusivo, e restituisce un valore uniforme. Il generatore si ottiene con `rand::rng()`.
cerca: random_range intervallo dado casuale rand rng RngExt gen_range E0599 numero
concetto: numero.casuale-intervallo
livello: base
prova: fermo

Dalla versione 0.9 di `rand` il vecchio `gen_range` si chiama `random_range`; dalla 0.10 il metodo sta nel trait `RngExt` (prima `Rng`): se manca l’`use`, l’errore è E0599.

```rust
use rand::RngExt;

let mut rng = rand::rng();
let dado = rng.random_range(1..=6);
println!("{dado}");
```

## Scegliere un elemento a caso {#rand-scegli}
sintassi: elenco.choose(&mut rng)
cosa: `choose` restituisce un `Option` con un riferimento a un elemento scelto a caso: `None` se l’elenco è vuoto. Serve il trait `IndexedRandom`.
cerca: choose elemento casuale scegliere a caso rand indexedrandom estrarre
concetto: lista.elemento-casuale
livello: medio
prova: fermo

```rust
use rand::seq::IndexedRandom;

let nomi = ["Anna", "Marco", "Giulia"];
let scelto = nomi.choose(&mut rand::rng());
println!("{scelto:?}");
```

## Mescolare un elenco {#rand-mescola}
sintassi: elenco.shuffle(&mut rng)
cosa: `shuffle` rimescola l’elenco sul posto con l’algoritmo di Fisher-Yates. L’elenco deve essere `mut`; serve il trait `SliceRandom`.
cerca: shuffle mescolare rimescolare mazzo carte casuale rand SliceRandom ordine
concetto: lista.mescola
livello: medio
prova: fermo

```rust
use rand::seq::SliceRandom;

let mut mazzo = vec![1, 2, 3, 4, 5];
mazzo.shuffle(&mut rand::rng());
println!("{mazzo:?}");
```

## Ottenere la data di oggi con chrono {#chrono-oggi}
sintassi: chrono::Local::now().date_naive()
cosa: La libreria standard non ha un tipo per le date di calendario: serve il crate `chrono`. `Local::now()` dà data e ora locali, `date_naive()` la sola data.
cerca: chrono data oggi adesso now local date_naive calendario ora attuale
concetto: data.oggi
livello: base
prova: fermo

Aggiungi il crate con `cargo add chrono` (`chrono = "0.4"` in `Cargo.toml`).

```rust
use chrono::Local;

let adesso = Local::now();
let oggi = adesso.date_naive();
println!("{adesso}");
println!("{oggi}");
```

## Creare una data con chrono {#chrono-crea}
sintassi: NaiveDate::from_ymd_opt(anno, mese, giorno)
cosa: Restituisce `Some(data)` se la data esiste e `None` se è impossibile, per esempio il 30 febbraio.
cerca: chrono creare data from_ymd_opt naivedate anno mese giorno costruire
concetto: data.crea
livello: base
prova: fermo

```rust
use chrono::NaiveDate;

let chiamata = NaiveDate::from_ymd_opt(2027, 5, 3).unwrap();
println!("{chiamata}");
println!("{:?}", NaiveDate::from_ymd_opt(2027, 2, 30));
```

## Leggere una data da un testo con chrono {#chrono-leggi}
sintassi: NaiveDate::parse_from_str(testo, formato)
cosa: Interpreta il testo secondo un formato con `%d`, `%m`, `%Y` e restituisce un `Result`.
cerca: chrono parse_from_str leggere data testo formato strptime convertire stringa
concetto: data.leggi
livello: base
prova: fermo

```rust
use chrono::NaiveDate;

let data = NaiveDate::parse_from_str("12/05/1990", "%d/%m/%Y");
println!("{data:?}");
println!("{}", NaiveDate::parse_from_str("ieri", "%d/%m/%Y").is_err());
```

## Scrivere una data in un testo con chrono {#chrono-formatta}
sintassi: data.format("%d/%m/%Y")
cosa: `format` usa i codici di strftime: `%d` giorno, `%m` mese, `%Y` anno, `%H:%M` ore e minuti. Il risultato si stampa con `{}`.
cerca: chrono format strftime formattare data testo %d %m %Y stampare
concetto: data.formatta
livello: base
prova: fermo

I nomi di mesi e giorni escono in inglese: per l’italiano serve la feature `unstable-locales`.

```rust
use chrono::NaiveDate;

let data = NaiveDate::from_ymd_opt(2027, 5, 3).unwrap();
println!("{}", data.format("%d/%m/%Y"));
println!("{}", data.format("%Y-%m-%d"));
```

## Aggiungere giorni a una data con chrono {#chrono-aggiungi}
sintassi: data + Days::new(n)
cosa: Somma un numero di giorni di calendario a una `NaiveDate`. Per i mesi esiste `Months::new(n)`.
cerca: chrono aggiungere giorni data somma days months scadenza calendario futuro
concetto: data.aggiungi
livello: base
prova: fermo

```rust
use chrono::{Days, NaiveDate};

let data = NaiveDate::from_ymd_opt(2027, 5, 3).unwrap();
let scadenza = data + Days::new(30);
println!("{scadenza}");
```

## Calcolare la differenza tra due date con chrono {#chrono-differenza}
sintassi: fine.signed_duration_since(inizio).num_days()
cosa: La sottrazione tra due date dà una `TimeDelta`: `num_days()` la legge in giorni, `num_weeks()` in settimane. Il segno è negativo se la prima data è precedente.
cerca: chrono differenza giorni date signed_duration_since timedelta intervallo giorni tra
concetto: data.differenza
livello: base
prova: fermo

```rust
use chrono::NaiveDate;

let inizio = NaiveDate::from_ymd_opt(2027, 5, 3).unwrap();
let fine = NaiveDate::from_ymd_opt(2027, 7, 2).unwrap();
println!("{}", fine.signed_duration_since(inizio).num_days());
```
