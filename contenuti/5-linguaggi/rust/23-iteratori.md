---
argomento: iteratori
titolo: Iteratori e closure
intro: iter, iter_mut e into_iter, adattatori e consumatori meno ovvi, collect in String e Result, le closure Fn, FnMut e FnOnce, implementare Iterator.
---

## Scegliere tra iter, iter_mut e into_iter {#iter-tre-forme}
sintassi: v.iter() · v.iter_mut() · v.into_iter()
cosa: `iter()` dà riferimenti `&T` e lascia il vettore intatto, `iter_mut()` dà `&mut T` per modificare sul posto, `into_iter()` sposta gli elementi fuori e consuma il vettore.
cerca: iter iter_mut into_iter riferimenti mutabili possesso consumare for &v &mut v differenza
livello: base
vedi: rust.for-elementi, rust.vec-iter-mut, rust.ownership-errore-ciclo

Il ciclo `for x in v` usa `into_iter`, `for x in &v` usa `iter`, `for x in &mut v` usa `iter_mut`.

```rust
let mut v = vec![1, 2, 3];
let somma: i32 = v.iter().sum();
v.iter_mut().for_each(|n| *n *= 10);
let testi: Vec<String> = v.into_iter().map(|n| n.to_string()).collect();
println!("{somma} {testi:?}");
```

```uscita
6 ["10", "20", "30"]
```

## Capire che gli iteratori sono pigri {#iter-pigro}
sintassi: adattatori (map, filter…) + consumatore (collect, sum…)
cosa: Gli adattatori come `map` non fanno niente da soli: il lavoro parte quando un consumatore (`collect`, `sum`, `for`) chiede i valori, uno alla volta.
cerca: lazy pigro iteratore adattatore consumatore collect valutazione lazy map
livello: medio
vedi: rust.vec-map, rust.vec-filter

Un iteratore creato e mai consumato produce l’avviso «unused iterator that must be used».

```rust
let v = vec![1, 2, 3];
let it = v.iter().map(|n| {
    println!("elaboro {n}");
    n * 2
});
println!("nessuna stampa finora");
let doppi: Vec<_> = it.collect();
println!("{:?}", doppi);
```

```uscita
nessuna stampa finora
elaboro 1
elaboro 2
elaboro 3
[2, 4, 6]
```

## Trasformare e scartare insieme con filter_map {#iter-filter-map}
sintassi: iteratore.filter_map(|x| Option)
cosa: `filter_map` applica una closure che restituisce `Option`: tiene i `Some` (con il valore dentro) e scarta i `None`. Con `parse().ok()` salta i testi non validi.
cerca: filter_map Option ok parse scartare errori None Some trasformare filtrare
livello: medio
vedi: rust.iter-collect-result, rust.vec-filter

Per fermarsi al primo errore invece di saltarlo, usa `collect::<Result<…>>()`.

```rust
let testi = ["12", "x", "7", ""];
let numeri: Vec<i32> = testi.iter().filter_map(|t| t.parse().ok()).collect();
println!("{:?}", numeri);
```

```uscita
[12, 7]
```

## Prendere o saltare elementi con take e skip {#iter-take-salta}
sintassi: iteratore.skip(n).take(m) · take_while(|x| …)
cosa: `skip(n)` scarta i primi `n` elementi e `take(m)` ne prende al massimo `m`: insieme danno una pagina; `take_while` si ferma alla prima condizione falsa.
cerca: take skip take_while skip_while paginazione primi elementi saltare pagina
livello: medio
vedi: rust.iter-step-by

Se l’iteratore ha meno elementi del previsto, `take` restituisce quelli che ci sono, senza errore.

```rust
let v: Vec<i32> = (1..=10).collect();
let pagina: Vec<_> = v.iter().skip(3).take(4).collect();
println!("{:?}", pagina);
let primi: Vec<_> = v.iter().take_while(|&&n| n < 4).collect();
println!("{:?}", primi);
```

```uscita
[4, 5, 6, 7]
[1, 2, 3]
```

## Saltare con un passo fisso usando step_by {#iter-step-by}
sintassi: (inizio..fine).step_by(passo)
cosa: `step_by(n)` prende un elemento ogni `n`, partendo dal primo: con `rev()` davanti scende invece di salire.
cerca: step_by passo intervallo salto ogni n elementi range pari scendere
livello: base
vedi: rust.iter-take-salta, rust.intervallo-sequenza

Il passo deve essere maggiore di zero, altrimenti c’è un panico.

```rust
let pari: Vec<u32> = (0..10).step_by(2).collect();
let discesa: Vec<u32> = (0..=10).rev().step_by(5).collect();
println!("{:?} {:?}", pari, discesa);
```

```uscita
[0, 2, 4, 6, 8] [10, 5, 0]
```

## Unire due sequenze con chain {#iter-chain}
sintassi: a.iter().chain(b.iter())
cosa: `chain` collega due iteratori in uno: prima gli elementi del primo, poi quelli del secondo, senza copiare niente.
cerca: chain concatenare unire iteratori due sequenze append extend in coda
livello: base
vedi: rust.vec-extend

Per aggiungere elementi a un vettore esistente c’è `extend`.

```rust
let a = [1, 2];
let b = [3, 4];
let tutti: Vec<_> = a.iter().chain(b.iter()).collect();
println!("{:?}", tutti);
```

```uscita
[1, 2, 3, 4]
```

## Appiattire liste annidate con flat_map {#iter-flat-map}
sintassi: iteratore.flatten() · iteratore.flat_map(|x| sotto_iteratore)
cosa: `flatten` toglie un livello di annidamento; `flat_map` applica una closure che restituisce un iteratore e unisce tutti i risultati in uno solo.
cerca: flat_map flatten appiattire annidate liste di liste chars concatenare risultati
concetto: lista.appiattisci
livello: medio
vedi: rust.vec-matrice

`flatten` funziona anche con `Option` e `Result`: scarta i `None` e gli `Err`.

```rust
let gruppi = vec![vec!["Anna", "Marco"], vec!["Sara"]];
let tutti: Vec<_> = gruppi.iter().flatten().collect();
let lettere: Vec<char> = ["ab", "cd"].iter().flat_map(|s| s.chars()).collect();
println!("{:?} {:?}", tutti, lettere);
```

```uscita
["Anna", "Marco", "Sara"] ['a', 'b', 'c', 'd']
```

## Dividere gli elementi in due gruppi con partition {#iter-partition}
sintassi: iteratore.partition(|x| condizione)
cosa: `partition` restituisce due collezioni: nella prima gli elementi per cui la closure dà `true`, nella seconda gli altri.
cerca: partition dividere due gruppi true false separare pari dispari tupla collezioni
livello: medio
vedi: rust.vec-filter

Il tipo delle due collezioni va indicato nell’annotazione.

```rust
let numeri = [1, 2, 3, 4, 5, 6];
let (pari, dispari): (Vec<i32>, Vec<i32>) = numeri.iter().partition(|&&n| n % 2 == 0);
println!("{:?} {:?}", pari, dispari);
```

```uscita
[2, 4, 6] [1, 3, 5]
```

## Separare le coppie in due vettori con unzip {#iter-unzip}
sintassi: iteratore_di_coppie.unzip()
cosa: `unzip` è l’inverso di `zip`: da un iteratore di coppie `(a, b)` costruisce due collezioni, una con i primi elementi e una con i secondi.
cerca: unzip separare coppie tuple due vettori inverso zip colonne
livello: medio
vedi: rust.for-zip

Come per `partition`, il tipo delle due collezioni va dichiarato.

```rust
let contatti = [("Anna", 36), ("Marco", 40)];
let (nomi, eta): (Vec<&str>, Vec<i32>) = contatti.iter().copied().unzip();
println!("{:?} {:?}", nomi, eta);
```

```uscita
["Anna", "Marco"] [36, 40]
```

## Leggere l’n-esimo o l’ultimo con nth e last {#iter-nth-last}
sintassi: iteratore.nth(n) · iteratore.last()
cosa: `nth(n)` restituisce l’elemento in posizione `n` (da 0) come `Option`, consumando quelli prima; `last()` restituisce l’ultimo percorrendo tutto l’iteratore.
cerca: nth last n-esimo ultimo elemento posizione Option consumare iteratore
livello: medio
vedi: rust.vec-ultimo

Su vettori e slice sono più veloci `v.get(n)` e `v.last()`: non percorrono niente.

```rust
let nomi = ["Anna", "Marco", "Giulia", "Luca"];
println!("{:?}", nomi.iter().nth(2));
println!("{:?}", nomi.iter().last());
println!("{:?}", nomi.iter().nth(9));
```

```uscita
Some("Giulia")
Some("Luca")
None
```

## Guardare l’elemento successivo con peekable {#iter-peekable}
sintassi: let mut it = iteratore.peekable(); it.peek()
cosa: `peekable()` aggiunge `peek()`, che mostra il prossimo elemento senza consumarlo: è la base dei piccoli analizzatori di testo.
cerca: peekable peek lookahead analizzatore lexer parser prossimo elemento senza consumare
livello: avanzato
vedi: rust.while-let

`peek()` restituisce un riferimento: se devi continuare a usare `it`, copia il valore prima.

```rust
let mut it = "123+45".chars().peekable();
let mut numero = String::new();
while let Some(c) = it.peek() {
    if !c.is_ascii_digit() {
        break;
    }
    numero.push(it.next().unwrap());
}
println!("{numero} resta {:?}", it.next());
```

```uscita
123 resta Some('+')
```

## Scegliere il massimo con max_by_key {#iter-max-by-key}
sintassi: iteratore.max_by_key(|x| chiave) · min_by_key(|x| chiave)
cosa: `max_by_key` e `min_by_key` scelgono l’elemento con la chiave più grande o più piccola; restituiscono un `Option`, perché l’iteratore può essere vuoto.
cerca: max_by_key min_by_key massimo minimo chiave più lungo più grande max_by total_cmp
livello: medio
vedi: rust.vec-max

I `f64` non sono `Ord` (per colpa di NaN): usa `max_by(|a, b| a.total_cmp(b))`.

```rust
let nomi = ["Anna", "Marco", "Giulia"];
let piu_lungo = nomi.iter().max_by_key(|n| n.len());
let piu_corto = nomi.iter().min_by_key(|n| n.len());
println!("{:?} {:?}", piu_lungo, piu_corto);
```

```uscita
Some("Giulia") Some("Anna")
```

## Calcolare totali progressivi con scan {#iter-scan}
sintassi: iteratore.scan(iniziale, |stato, x| Some(valore))
cosa: `scan` è un `fold` che emette a ogni passo un valore: la closure aggiorna lo stato e restituisce `Some(risultato)`, oppure `None` per fermarsi.
cerca: scan somma cumulativa progressiva totale parziale running total stato accumulatore
livello: avanzato
vedi: rust.vec-fold

Restituendo `None` dalla closure l’iteratore termina in anticipo.

```rust
let incassi = [10, 20, 5, 15];
let progressivi: Vec<i32> = incassi
    .iter()
    .scan(0, |totale, &x| {
        *totale += x;
        Some(*totale)
    })
    .collect();
println!("{:?}", progressivi);
```

```uscita
[10, 30, 35, 50]
```

## Guardare i valori di una catena con inspect {#iter-inspect}
sintassi: iteratore.inspect(|x| println!("{x}"))
cosa: `inspect` lascia passare ogni elemento invariato ma esegue una closure su di esso: è il `println!` da infilare in mezzo a una catena di adattatori per capire che cosa succede.
cerca: inspect debug catena adattatori stampare elementi diagnostica pipeline
livello: medio
vedi: rust.dbg-macro, rust.iter-pigro

Come gli altri adattatori è pigro: stampa solo quando un consumatore percorre l’iteratore.

```rust
let somma: i32 = [1, 2, 3, 4]
    .iter()
    .inspect(|n| println!("entra {n}"))
    .filter(|&&n| n % 2 == 0)
    .inspect(|n| println!("passa {n}"))
    .sum();
println!("somma {somma}");
```

```uscita
entra 1
entra 2
passa 2
entra 3
entra 4
passa 4
somma 6
```

## Generare una sequenza con from_fn {#iter-from-fn}
sintassi: std::iter::from_fn(|| Option)
cosa: `from_fn` crea un iteratore da una closure che restituisce `Some(valore)` a ogni chiamata e `None` alla fine: la closure tiene lo stato.
cerca: from_fn generatore generator sequenza infinita fibonacci closure stato iteratore
concetto: ciclo.generatore
livello: avanzato
vedi: rust.iter-successors, rust.iter-implementa

Una sequenza infinita va sempre limitata con `take` o `take_while`.

```rust
let mut a = 0u64;
let mut b = 1u64;
let fibonacci = std::iter::from_fn(move || {
    let corrente = a;
    (a, b) = (b, a + b);
    Some(corrente)
});
println!("{:?}", fibonacci.take(8).collect::<Vec<_>>());
```

```uscita
[0, 1, 1, 2, 3, 5, 8, 13]
```

## Generare dal valore precedente con successors {#iter-successors}
sintassi: std::iter::successors(Some(inizio), |&x| Option)
cosa: `successors` parte da un valore e calcola ogni elemento da quello prima; la sequenza finisce quando la closure restituisce `None`, per esempio con `checked_mul`.
cerca: successors sequenza potenze progressione geometrica checked_mul iter generare dal precedente
livello: avanzato
vedi: rust.iter-from-fn

`checked_mul` restituisce `None` all’overflow: la sequenza si ferma da sola, senza panico.

```rust
let potenze: Vec<u32> = std::iter::successors(Some(1u32), |&n| n.checked_mul(10)).collect();
println!("{:?}", potenze);
```

```uscita
[1, 10, 100, 1000, 10000, 100000, 1000000, 10000000, 100000000, 1000000000]
```

## Restituire iteratori di tipo diverso con dyn {#iter-box-dyn}
sintassi: fn f() -> Box<dyn Iterator<Item = T>>
cosa: `impl Iterator` ammette un solo tipo concreto; se i rami restituiscono iteratori diversi si usa `Box<dyn Iterator>`, che costa una allocazione e una chiamata indiretta.
cerca: Box dyn Iterator restituire iteratori diversi trait object rami
livello: avanzato
vedi: rust.impl-trait-ritorno, rust.dyn-box-vettore

Se i rami hanno lo stesso tipo tieni `impl Iterator`: è più veloce.

```rust
fn numeri(pari: bool) -> Box<dyn Iterator<Item = u32>> {
    if pari {
        Box::new((0..10).filter(|n| n % 2 == 0))
    } else {
        Box::new((0..10).rev())
    }
}
println!("{:?}", numeri(true).collect::<Vec<_>>());
println!("{:?}", numeri(false).take(3).collect::<Vec<_>>());
```

```uscita
[0, 2, 4, 6, 8]
[9, 8, 7]
```

## Raccogliere caratteri e testi in una String {#iter-collect-stringa}
sintassi: iteratore.collect::<String>() · slice.join(separatore)
cosa: Un iteratore di `char` o di `&str` si raccoglie in una `String` con `collect`; per unire con un separatore si usa `join` sulla slice.
cerca: collect String char join unire testi caratteri separatore chars rev stringa
livello: base
vedi: rust.iter-collect, rust.string-join

`join` è un metodo delle slice di stringhe, non degli iteratori: raccogli prima in un `Vec<String>`.

```rust
let lettere = ['R', 'u', 's', 't'];
let parola: String = lettere.iter().collect();
let al_contrario: String = "ciao".chars().rev().collect();
let unite = ["Anna", "Marco"].join(", ");
println!("{parola} {al_contrario} {unite}");
```

```uscita
Rust oaic Anna, Marco
```

## Raccogliere in un Result e fermarsi all’errore {#iter-collect-result}
sintassi: iteratore.collect::<Result<Vec<T>, E>>()
cosa: Se la closure restituisce `Result`, `collect` produce `Ok(Vec)` con tutti i valori, oppure il primo `Err` incontrato.
cerca: collect Result Vec primo errore parse tutti ok sequenza fallibile Option
livello: medio
vedi: rust.iter-filter-map, rust.result-punto-domanda

Funziona uguale con `Option`: `collect::<Option<Vec<_>>>()` dà `None` al primo `None`.

```rust
let buoni: Result<Vec<i32>, _> = "1 2 3".split(' ').map(str::parse::<i32>).collect();
let cattivi: Result<Vec<i32>, _> = "1 x 3".split(' ').map(str::parse::<i32>).collect();
println!("{:?}", buoni);
println!("{:?}", cattivi);
```

```uscita
Ok([1, 2, 3])
Err(ParseIntError { kind: InvalidDigit })
```

## Passare una closure con Fn, FnMut e FnOnce {#iter-closure-fn}
sintassi: fn f<F: Fn(i32) -> i32>(f: F) · FnMut · FnOnce
cosa: `Fn` legge soltanto ciò che cattura, `FnMut` lo modifica, `FnOnce` lo consuma e si può chiamare una volta sola. Il compilatore sceglie il tratto più permissivo che serve.
cerca: closure Fn FnMut FnOnce cattura parametro funzione generica move callback
livello: medio
vedi: rust.closure-cattura, rust.fn-impl-fn

Una funzione che accetta `FnOnce` accetta anche le closure `Fn` e `FnMut`; il contrario no.

```rust
fn applica<F: Fn(i32) -> i32>(f: F, x: i32) -> i32 {
    f(x)
}
fn ripeti<F: FnMut()>(mut f: F) {
    f();
    f();
}
let moltiplicatore = 3;
println!("{}", applica(|x| x * moltiplicatore, 5));
let mut contatore = 0;
ripeti(|| contatore += 1);
let spostata = String::from("addio");
let consuma = move || spostata;
println!("{contatore} {}", consuma());
```

```uscita
15
2 addio
```

## Implementare Iterator per un tipo proprio {#iter-implementa}
sintassi: impl Iterator for Tipo { type Item = T; fn next(&mut self) -> Option<T> }
cosa: Serve solo il metodo `next`: restituisce `Some(valore)` finché ci sono elementi e poi `None`. Tutti gli adattatori (`map`, `filter`, `sum`…) arrivano gratis.
cerca: impl Iterator next Item implementare iteratore proprio struct Some None adattatori gratis
concetto: ciclo.iterabile
livello: avanzato
vedi: rust.trait-tipo-associato, rust.iter-pigro

Per far funzionare `for x in tipo` implementa anche `IntoIterator`, oppure passa l’iteratore già pronto.

```rust
struct Conto(u32);
impl Iterator for Conto {
    type Item = u32;
    fn next(&mut self) -> Option<u32> {
        self.0 += 1;
        (self.0 <= 4).then_some(self.0 * 10)
    }
}
let valori: Vec<u32> = Conto(0).collect();
println!("{valori:?} / {}", Conto(0).sum::<u32>());
```

```uscita
[10, 20, 30, 40] / 100
```
