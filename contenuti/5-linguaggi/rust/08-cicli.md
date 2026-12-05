---
argomento: cicli
titolo: Cicli
intro: loop, while, for su intervalli e collezioni, break, continue ed etichette.
---

## Ripetere per un numero di volte {#for-intervallo}
sintassi: for i in 0..n { … }
cosa: `for` scorre un intervallo: `0..3` produce 0, 1, 2 (esclude l’ultimo), `0..=3` produce 0, 1, 2, 3. Se la variabile non serve, chiamala `_`.
cerca: for ciclo ripetere n volte range intervallo contatore iterazioni
concetto: ciclo.per
livello: base
vedi: rust.intervalli

```rust
for i in 0..3 {
    println!("giro {i}");
}
```

```uscita
giro 0
giro 1
giro 2
```

## Generare una sequenza di numeri {#intervallo-sequenza}
sintassi: (a..=b).rev() · (a..b).step_by(passo)
cosa: Un intervallo è già un iteratore: `rev` lo percorre al contrario, `step_by` salta, `collect` lo trasforma in `Vec`.
cerca: range sequenza step_by rev collect intervallo passo numeri generare
concetto: ciclo.intervallo
livello: base

```rust
let su: Vec<i32> = (1..=5).collect();
let pari: Vec<i32> = (0..10).step_by(2).collect();
let giu: Vec<i32> = (1..=3).rev().collect();
println!("{su:?} {pari:?} {giu:?}");
```

```uscita
[1, 2, 3, 4, 5] [0, 2, 4, 6, 8] [3, 2, 1]
```

## Scorrere gli elementi di una raccolta {#for-elementi}
sintassi: for elemento in &raccolta { … }
cosa: Con `&raccolta` il ciclo presta gli elementi e la raccolta resta utilizzabile dopo. Con `raccolta` senza `&` la consuma; con `&mut raccolta` permette di modificare gli elementi.
cerca: foreach scorrere vec iterare elementi riferimento prestito E0382 borrow moved value into_iter
concetto: ciclo.per-ogni
livello: base

```rust
let nomi = vec!["Anna", "Marco", "Giulia"];
for nome in &nomi {
    println!("Ciao, {nome}");
}
println!("{}", nomi.len());
```

```uscita
Ciao, Anna
Ciao, Marco
Ciao, Giulia
3
```

## Scorrere con l’indice {#for-enumerate}
sintassi: for (i, elemento) in raccolta.iter().enumerate() { … }
cosa: `enumerate` affianca a ogni elemento la sua posizione, a partire da 0. È preferibile a un ciclo su `0..len()` con l’indicizzazione.
cerca: enumerate indice posizione contatore for index numerare elemento coppia
concetto: ciclo.per-indice
livello: base

```rust
for (i, nome) in ["Anna", "Marco"].iter().enumerate() {
    println!("{}: {nome}", i + 1);
}
```

```uscita
1: Anna
2: Marco
```

## Scorrere due raccolte insieme {#for-zip}
sintassi: a.iter().zip(b.iter())
cosa: `zip` accoppia gli elementi di due iteratori; si ferma quando finisce il più corto.
cerca: zip coppie due liste parallelo accoppiare insieme iteratori combinare
concetto: ciclo.coppie
livello: base

```rust
let nomi = ["Anna", "Marco"];
let citta = ["Roma", "Milano"];
for (nome, luogo) in nomi.iter().zip(citta.iter()) {
    println!("{nome} abita a {luogo}");
}
```

```uscita
Anna abita a Roma
Marco abita a Milano
```

## Ripetere finché una condizione è vera {#while-base}
sintassi: while condizione { … }
cosa: Controlla la condizione prima di ogni giro e si ferma quando diventa falsa. Se è falsa fin dall’inizio il blocco non gira mai.
cerca: while finché ciclo condizione ripetere fino a quando
concetto: ciclo.finche
livello: base

```rust
let mut n = 1;
while n < 100 {
    n *= 2;
}
println!("{n}");
```

```uscita
128
```

## Ripetere all’infinito e restituire un valore {#loop-break-valore}
sintassi: let x = loop { … break valore; };
cosa: `loop` gira senza fine finché non incontra `break`. Un `break` con un valore fa diventare il ciclo un’espressione.
cerca: loop infinito break valore ciclo senza fine ritorno espressione
livello: base

```rust
let mut tentativi = 0;
let risultato = loop {
    tentativi += 1;
    if tentativi * tentativi > 50 {
        break tentativi;
    }
};
println!("{risultato}");
```

```uscita
8
```

## Ripetere almeno una volta {#loop-almeno-una}
sintassi: loop { …; if !condizione { break; } }
cosa: Rust non ha il `do … while`. Si scrive un `loop` con il test alla fine: il corpo gira sempre almeno una volta.
cerca: do while almeno una volta loop break fine ciclo post condizione
concetto: ciclo.fai-finche
livello: base

```rust
let mut n = 10;
loop {
    println!("passo con n = {n}");
    n += 1;
    if n > 5 {
        break;
    }
}
```

```uscita
passo con n = 10
```

## Uscire da un ciclo {#ciclo-break}
sintassi: break
cosa: Interrompe subito il ciclo più interno e passa all’istruzione dopo.
cerca: break uscire interrompere fermare ciclo terminare
concetto: ciclo.interrompi
livello: base

```rust
for n in 1..=10 {
    if n * n > 20 {
        println!("stop a {n}");
        break;
    }
}
```

```uscita
stop a 5
```

## Saltare all’iterazione successiva {#ciclo-continue}
sintassi: continue
cosa: Salta il resto del corpo e riparte dal giro successivo.
cerca: continue saltare iterazione successiva prossimo giro ignorare
concetto: ciclo.continua
livello: base

```rust
for n in 1..=6 {
    if n % 2 == 0 {
        continue;
    }
    println!("dispari: {n}");
}
```

```uscita
dispari: 1
dispari: 3
dispari: 5
```

## Uscire da più cicli annidati con un’etichetta {#ciclo-etichetta}
sintassi: 'nome: for … { … break 'nome; }
cosa: Un’etichetta con apice dà un nome a un ciclo; `break 'nome` o `continue 'nome` agiscono su quel ciclo e non sul più interno.
cerca: etichetta label break continue cicli annidati uscire esterno goto
livello: medio

```rust
'righe: for riga in 1..=3 {
    for colonna in 1..=3 {
        if riga * colonna == 4 {
            println!("trovato {riga}x{colonna}");
            break 'righe;
        }
    }
}
```

```uscita
trovato 2x2
```

## Ripetere finché c’è un valore con while let {#while-let}
sintassi: while let Some(x) = espressione { … }
cosa: Il ciclo gira finché il pattern corrisponde: tipico con `pop()` su un vettore o con `next()` su un iteratore.
cerca: while let pop pila stack option iteratore next finché valore svuotare
livello: medio

```rust
let mut pila = vec![1, 2, 3];
while let Some(cima) = pila.pop() {
    println!("tolto {cima}");
}
```

```uscita
tolto 3
tolto 2
tolto 1
```
