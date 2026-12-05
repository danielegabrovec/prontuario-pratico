---
argomento: ricette
titolo: Ricette pronte
intro: Le cose che si cercano più spesso in Rust, ognuna completa e da copiare.
---

## Convertire un testo in numero gestendo l’errore {#ricetta-leggi-numero}
tipo: ricetta
cosa: Converte un testo in `i32` restituendo un `Result`: toglie gli spazi, rifiuta il testo vuoto e trasforma l’errore di `parse` in un messaggio chiaro.
cerca: parse numero errore Result validare input utente conversione ParseIntError map_err
concetto: variabile.testo-in-numero
livello: base
vedi: rust.string-parse, rust.result-map-err

### 1. Pulire il testo
cosa: `trim` toglie spazi e a capo. Un testo vuoto si rifiuta subito con un messaggio.

```rust
let pulito = testo.trim();
if pulito.is_empty() {
    return Err(String::from("testo vuoto"));
}
```

### 2. Convertire e trasformare l’errore
cosa: `parse` restituisce `Result<i32, ParseIntError>`. Con `map_err` l’errore diventa il messaggio per l’utente.

```rust
pulito
    .parse::<i32>()
    .map_err(|e| format!("«{pulito}» non è un numero valido ({e})"))
```

### 3. Gestire l’esito
cosa: Un `match` sul `Result` separa il caso valido da quello sbagliato.

```rust
match leggi_numero("42") {
    Ok(n) => println!("{n}"),
    Err(messaggio) => println!("errore: {messaggio}"),
}
```

### Completo

```rust
fn leggi_numero(testo: &str) -> Result<i32, String> {
    let pulito = testo.trim();
    if pulito.is_empty() {
        return Err(String::from("testo vuoto"));
    }
    pulito
        .parse::<i32>()
        .map_err(|e| format!("«{pulito}» non è un numero valido ({e})"))
}

fn main() {
    for prova in ["42", "  -7 ", "3.5", "", "99999999999"] {
        match leggi_numero(prova) {
            Ok(n) => println!("{prova:?} -> {n}"),
            Err(messaggio) => println!("{prova:?} -> errore: {messaggio}"),
        }
    }
}
```

```uscita
"42" -> 42
"  -7 " -> -7
"3.5" -> errore: «3.5» non è un numero valido (invalid digit found in string)
"" -> errore: testo vuoto
"99999999999" -> errore: «99999999999» non è un numero valido (number too large to fit in target type)
```

## Leggere un numero dalla tastiera finché è valido {#ricetta-numero-tastiera}
tipo: ricetta
cosa: Chiede un numero, rilegge se l’utente scrive altro e si ferma se l’input finisce. Usa `Option` per segnalare la fine dell’input.
cerca: stdin read_line input tastiera numero ripetere validare ciclo loop flush prompt
concetto: avvio.leggi-input
livello: base
prova: compila
vedi: rust.stdin-riga

### 1. Mostrare la domanda e svuotare il buffer
cosa: `print!` non manda a capo e il testo può restare nel buffer: `flush` lo mostra subito.

```rust
print!("{domanda} ");
io::stdout().flush().ok()?;
```

### 2. Leggere una riga e riconoscere la fine
cosa: `read_line` restituisce 0 byte quando l’input è finito (Ctrl+D o Ctrl+Z). In quel caso si esce con `None`.

```rust
let mut riga = String::new();
if io::stdin().read_line(&mut riga).ok()? == 0 {
    return None;
}
```

### 3. Provare la conversione
cosa: Se `parse` riesce si restituisce il numero, altrimenti si avvisa e il ciclo riparte.

```rust
match riga.trim().parse() {
    Ok(n) => return Some(n),
    Err(_) => println!("Non è un numero, riprova."),
}
```

### Completo

```rust
use std::io::{self, Write};

fn chiedi_numero(domanda: &str) -> Option<i32> {
    loop {
        print!("{domanda} ");
        io::stdout().flush().ok()?;

        let mut riga = String::new();
        if io::stdin().read_line(&mut riga).ok()? == 0 {
            return None;
        }
        match riga.trim().parse() {
            Ok(n) => return Some(n),
            Err(_) => println!("Non è un numero, riprova."),
        }
    }
}

fn main() {
    match chiedi_numero("Quanti anni hai?") {
        Some(eta) => println!("L’anno prossimo ne avrai {}", eta + 1),
        None => println!("Nessun input."),
    }
}
```

## Contare le parole di un testo con HashMap {#ricetta-conta-parole}
tipo: ricetta
cosa: Normalizza ogni parola, la conta con `entry().or_insert()` e stampa le più frequenti, a parità in ordine alfabetico.
cerca: contare parole frequenza word count hashmap entry or_insert classifica più frequenti istogramma
concetto: mappa.conta
livello: medio
vedi: rust.map-entry

### 1. Pulire ogni parola
cosa: Si tolgono punteggiatura e maiuscole, così «Il» e «il.» contano come la stessa parola.

```rust
let pulita = parola
    .trim_matches(|c: char| !c.is_alphanumeric())
    .to_lowercase();
```

### 2. Contare con entry
cosa: `entry` cerca la chiave una volta sola; `or_insert(0)` la crea se manca e restituisce il contatore da incrementare.

```rust
*conteggio.entry(pulita).or_insert(0) += 1;
```

### 3. Ordinare per frequenza
cosa: Si passa la mappa a un vettore di coppie e si ordina per numero decrescente, poi per parola.

```rust
classifica.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(&b.0)));
```

### Completo

```rust
use std::collections::HashMap;

fn main() {
    let testo = "Il gatto e il cane. E il topo!";
    let mut conteggio: HashMap<String, usize> = HashMap::new();

    for parola in testo.split_whitespace() {
        let pulita = parola
            .trim_matches(|c: char| !c.is_alphanumeric())
            .to_lowercase();
        *conteggio.entry(pulita).or_insert(0) += 1;
    }

    let mut classifica: Vec<(String, usize)> = conteggio.into_iter().collect();
    classifica.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(&b.0)));

    for (parola, n) in classifica.iter().take(3) {
        println!("{parola}: {n}");
    }
}
```

```uscita
il: 3
e: 2
cane: 1
```

## Ordinare un vettore di struct per uno o più campi {#ricetta-ordina-struct}
tipo: ricetta
cosa: Ordina i contatti per cognome e poi per nome con `sort_by` e `then_with`, e per età decrescente con `Reverse`.
cerca: ordinare struct campo sort_by sort_by_key cmp then_with Reverse decrescente cognome più criteri
concetto: lista.ordina-per
livello: medio
vedi: rust.vec-sort-by-key

### 1. Ordinare per un campo numerico
cosa: `sort_by_key` accetta una funzione che estrae la chiave.

```rust
rubrica.sort_by_key(|c| c.eta);
```

### 2. Ordinare per più campi
cosa: `cmp` confronta il primo campo; se sono uguali `then_with` passa al secondo.

```rust
rubrica.sort_by(|a, b| a.cognome.cmp(&b.cognome).then_with(|| a.nome.cmp(&b.nome)));
```

### 3. Ordinare dal più grande
cosa: `Reverse` capovolge l’ordine di una chiave.

```rust
rubrica.sort_by_key(|c| Reverse(c.eta));
```

### Completo

```rust
use std::cmp::Reverse;

struct Contatto {
    nome: String,
    cognome: String,
    eta: u32,
}

fn contatto(nome: &str, cognome: &str, eta: u32) -> Contatto {
    Contatto {
        nome: nome.to_string(),
        cognome: cognome.to_string(),
        eta,
    }
}

fn main() {
    let mut rubrica = vec![
        contatto("Marco", "Conti", 38),
        contatto("Anna", "Bianchi", 34),
        contatto("Giulia", "Amato", 26),
        contatto("Luca", "Conti", 45),
    ];

    rubrica.sort_by(|a, b| a.cognome.cmp(&b.cognome).then_with(|| a.nome.cmp(&b.nome)));
    println!("per cognome e nome:");
    for c in &rubrica {
        println!("  {} {}", c.cognome, c.nome);
    }

    rubrica.sort_by_key(|c| Reverse(c.eta));
    println!("per età decrescente:");
    for c in &rubrica {
        println!("  {} ({})", c.nome, c.eta);
    }
}
```

```uscita
per cognome e nome:
  Amato Giulia
  Bianchi Anna
  Conti Luca
  Conti Marco
per età decrescente:
  Luca (45)
  Marco (38)
  Anna (34)
  Giulia (26)
```

## Togliere i doppioni mantenendo l’ordine {#ricetta-doppioni}
tipo: ricetta
cosa: Elimina i valori ripetuti da un elenco. Con un `HashSet` si tiene l’ordine di prima comparsa; con `sort` e `dedup` si ottiene un elenco ordinato.
cerca: doppioni duplicati unici distinct hashset dedup ordine prima comparsa togliere ripetuti
concetto: lista.unici
livello: base
vedi: rust.vec-dedup

### 1. Filtrare con un insieme
cosa: `insert` restituisce `false` se il valore c’era già: usato come filtro lascia passare solo la prima comparsa.

```rust
let mut visti = HashSet::new();
let uniche: Vec<&str> = citta.iter().copied().filter(|c| visti.insert(*c)).collect();
```

### 2. In alternativa, ordinare e deduplicare
cosa: `dedup` toglie solo i doppioni consecutivi, quindi si ordina prima.

```rust
let mut ordinate = citta.clone();
ordinate.sort();
ordinate.dedup();
```

### Completo

```rust
use std::collections::HashSet;

fn main() {
    let citta = vec!["Roma", "Milano", "Roma", "Torino", "Milano"];

    let mut visti = HashSet::new();
    let uniche: Vec<&str> = citta.iter().copied().filter(|c| visti.insert(*c)).collect();
    println!("mantenendo l’ordine: {uniche:?}");

    let mut ordinate = citta.clone();
    ordinate.sort();
    ordinate.dedup();
    println!("ordinate: {ordinate:?}");
}
```

```uscita
mantenendo l’ordine: ["Roma", "Milano", "Torino"]
ordinate: ["Milano", "Roma", "Torino"]
```

## Dividere una riga e leggerne i campi {#ricetta-dividi-riga}
tipo: ricetta
cosa: Spezza una riga separata da punti e virgola in campi, converte l’età, tratta la città come facoltativa e segnala le righe sbagliate.
cerca: split csv riga campi separatore parsing dividere stringa record Option
concetto: testo.dividi
livello: medio
vedi: rust.string-split

### 1. Dividere e togliere gli spazi
cosa: `split` produce i campi, `trim` pulisce ciascuno e `collect` li mette in un vettore.

```rust
let campi: Vec<&str> = riga.split(';').map(|c| c.trim()).collect();
```

### 2. Convertire l’età
cosa: `parse` può fallire: `map_err` trasforma l’errore in un messaggio e `?` esce dalla funzione.

```rust
let eta = campi[1]
    .parse::<u32>()
    .map_err(|_| format!("età non valida: {:?}", campi[1]))?;
```

### 3. Leggere un campo facoltativo
cosa: `get` restituisce `None` se il campo non c’è; `filter` scarta anche il campo vuoto.

```rust
let citta = campi
    .get(2)
    .filter(|c| !c.is_empty())
    .map(|c| c.to_string());
```

### Completo

```rust
struct Contatto {
    nome: String,
    eta: u32,
    citta: Option<String>,
}

fn leggi_riga(riga: &str) -> Result<Contatto, String> {
    let campi: Vec<&str> = riga.split(';').map(|c| c.trim()).collect();
    if campi.len() < 2 {
        return Err(format!("riga incompleta: {riga:?}"));
    }
    let eta = campi[1]
        .parse::<u32>()
        .map_err(|_| format!("età non valida: {:?}", campi[1]))?;
    let citta = campi
        .get(2)
        .filter(|c| !c.is_empty())
        .map(|c| c.to_string());
    Ok(Contatto {
        nome: campi[0].to_string(),
        eta,
        citta,
    })
}

fn main() {
    for riga in ["Anna; 34; Roma", "Marco;41;", "Luca", "Sara; x; Bari"] {
        match leggi_riga(riga) {
            Ok(c) => println!("{} ({}) {:?}", c.nome, c.eta, c.citta),
            Err(e) => println!("errore: {e}"),
        }
    }
}
```

```uscita
Anna (34) Some("Roma")
Marco (41) None
errore: riga incompleta: "Luca"
errore: età non valida: "x"
```

## Stampare una tabella con larghezza e precisione {#ricetta-tabella}
tipo: ricetta
cosa: Allinea a sinistra i testi e a destra i numeri con una larghezza di colonna decisa da una variabile, e mostra i prezzi con due decimali.
cerca: tabella colonne allineare larghezza precisione format padding decimali width$ formattare stampa
concetto: testo.riempi
livello: medio
vedi: rust.string-riempi, rust.num-decimali

### 1. Larghezza come variabile
cosa: `{:<larghezza$}` legge la larghezza dalla variabile `larghezza`. `<` allinea a sinistra, `>` a destra.

```rust
let larghezza = 12;
println!("{:<larghezza$} {:>4} {:>8}", "Prodotto", "Qtà", "Prezzo");
```

### 2. Numeri con due decimali
cosa: `{:>8.2}` riserva otto caratteri e mostra due decimali. Le variabili si possono scrivere dentro le graffe.

```rust
println!("{nome:<larghezza$} {quantita:>4} {prezzo:>8.2}");
```

### Completo

```rust
fn main() {
    let righe = [
        ("Pane", 3, 1.2),
        ("Latte", 12, 0.95),
        ("Olio extra", 1, 7.5),
    ];
    let larghezza = 12;

    println!("{:<larghezza$} {:>4} {:>8}", "Prodotto", "Qtà", "Prezzo");
    println!("{}", "-".repeat(larghezza + 14));

    let mut totale = 0.0;
    for (nome, quantita, prezzo) in righe {
        println!("{nome:<larghezza$} {quantita:>4} {prezzo:>8.2}");
        totale += quantita as f64 * prezzo;
    }
    println!("{:<larghezza$} {:>4} {totale:>8.2}", "Totale", "");
}
```

```uscita
Prodotto      Qtà   Prezzo
--------------------------
Pane            3     1.20
Latte          12     0.95
Olio extra      1     7.50
Totale               22.50
```

## Cercare in un vettore {#ricetta-cerca-vec}
tipo: ricetta
cosa: Mostra i modi di cercare in un `Vec`: presenza, posizione, primo elemento che rispetta una regola e filtro per testo parziale senza badare alle maiuscole.
cerca: cercare vec contains position find filter any trovare elemento ricerca testo parziale
concetto: lista.trova
livello: base
vedi: rust.vec-find, rust.vec-position

### 1. C’è o non c’è
cosa: `contains` risponde con un booleano; il valore si passa per riferimento.

```rust
println!("{}", nomi.contains(&"Luca"));
```

### 2. In che posizione
cosa: `position` restituisce `Some(indice)` oppure `None`.

```rust
println!("{:?}", nomi.iter().position(|&n| n == "Giulia"));
```

### 3. Il primo che rispetta una regola
cosa: `find` restituisce un `Option` con il riferimento all’elemento.

```rust
println!("{:?}", nomi.iter().find(|n| n.len() > 4));
```

### 4. Tutti quelli che contengono un testo
cosa: Si converte in minuscolo e si usa `contains` con un `&str`.

```rust
let con_ar: Vec<&&str> = nomi
    .iter()
    .filter(|n| n.to_lowercase().contains("ar"))
    .collect();
```

### Completo

```rust
fn main() {
    let nomi = vec!["Anna", "Marco", "Giulia", "Luca", "Sara"];

    println!("{}", nomi.contains(&"Luca"));
    println!("{:?}", nomi.iter().position(|&n| n == "Giulia"));
    println!("{:?}", nomi.iter().find(|n| n.len() > 4));

    let con_ar: Vec<&&str> = nomi
        .iter()
        .filter(|n| n.to_lowercase().contains("ar"))
        .collect();
    println!("{con_ar:?}");
    println!("{}", nomi.iter().any(|n| n.starts_with('S')));
}
```

```uscita
true
Some(2)
Some("Marco")
["Marco", "Sara"]
true
```

## Raggruppare e contare per categoria {#ricetta-raggruppa-citta}
tipo: ricetta
cosa: Raggruppa i nomi per città con `BTreeMap` (chiavi già ordinate) e stampa quanti sono in ogni gruppo.
cerca: raggruppare group by categoria città conteggio btreemap entry or_default join gruppi
concetto: lista.raggruppa
livello: medio
vedi: rust.vec-raggruppa

### 1. Creare la mappa dei gruppi
cosa: Ogni chiave (la città) ha come valore un vettore di nomi.

```rust
let mut per_citta: BTreeMap<&str, Vec<&str>> = BTreeMap::new();
```

### 2. Aggiungere ogni elemento al suo gruppo
cosa: `entry(chiave).or_default()` crea il vettore vuoto se serve e lo restituisce modificabile.

```rust
per_citta.entry(citta).or_default().push(nome);
```

### Completo

```rust
use std::collections::BTreeMap;

fn main() {
    let contatti = [
        ("Anna", "Roma"),
        ("Marco", "Milano"),
        ("Luca", "Milano"),
        ("Davide", "Roma"),
        ("Elena", "Bologna"),
    ];

    let mut per_citta: BTreeMap<&str, Vec<&str>> = BTreeMap::new();
    for (nome, citta) in contatti {
        per_citta.entry(citta).or_default().push(nome);
    }

    for (citta, nomi) in &per_citta {
        println!("{citta} ({}): {}", nomi.len(), nomi.join(", "));
    }
}
```

```uscita
Bologna (1): Elena
Milano (2): Marco, Luca
Roma (2): Anna, Davide
```

## Leggere un file di testo riga per riga {#ricetta-file-righe}
tipo: ricetta
cosa: Crea un piccolo file, lo apre con `BufReader` e ne scorre le righe numerandole e saltando quelle vuote.
cerca: file riga per riga BufReader lines lettura testo fs File open
concetto: file.leggi-righe
livello: base

### 1. Aprire il file con un lettore bufferizzato
cosa: `File::open` apre il file; `BufReader` lo legge a blocchi, più efficiente della lettura a byte.

```rust
let file = File::open("contatti.txt")?;
let lettore = BufReader::new(file);
```

### 2. Scorrere le righe
cosa: `lines()` restituisce un `Result<String>` per ogni riga, senza l’a capo finale.

```rust
for (numero, riga) in lettore.lines().enumerate() {
    let riga = riga?;
    println!("{}: {riga}", numero + 1);
}
```

### Completo

```rust
use std::fs::{self, File};
use std::io::{self, BufRead, BufReader};

fn main() -> io::Result<()> {
    fs::write("contatti.txt", "Anna\nMarco\n\nGiulia\n")?;

    let file = File::open("contatti.txt")?;
    for (numero, riga) in BufReader::new(file).lines().enumerate() {
        let riga = riga?;
        if riga.is_empty() {
            continue;
        }
        println!("{}: {riga}", numero + 1);
    }

    fs::remove_file("contatti.txt")
}
```

```uscita
1: Anna
2: Marco
4: Giulia
```

## Calcolare media, minimo e massimo {#ricetta-statistiche}
tipo: ricetta
cosa: Una funzione restituisce media, minimo e massimo di un elenco di decimali, o `None` se l’elenco è vuoto, evitando la divisione per zero.
cerca: media minimo massimo statistiche f64 fold sum elenco vuoto tuple
concetto: numero.media
livello: medio
vedi: rust.num-media

### 1. Escludere l’elenco vuoto
cosa: Con zero elementi la media non esiste: si restituisce `None`.

```rust
if voti.is_empty() {
    return None;
}
```

### 2. Minimo e massimo con fold
cosa: I `f64` non hanno `Ord`, quindi niente `iter().max()`: si parte da infinito e si tiene il più piccolo o il più grande.

```rust
let min = voti.iter().copied().fold(f64::INFINITY, f64::min);
let max = voti.iter().copied().fold(f64::NEG_INFINITY, f64::max);
```

### Completo

```rust
fn statistiche(voti: &[f64]) -> Option<(f64, f64, f64)> {
    if voti.is_empty() {
        return None;
    }
    let somma: f64 = voti.iter().sum();
    let min = voti.iter().copied().fold(f64::INFINITY, f64::min);
    let max = voti.iter().copied().fold(f64::NEG_INFINITY, f64::max);
    Some((somma / voti.len() as f64, min, max))
}

fn main() {
    match statistiche(&[7.5, 8.0, 6.5, 9.0]) {
        Some((media, min, max)) => println!("media {media:.2}, min {min}, max {max}"),
        None => println!("nessun voto"),
    }
    println!("{:?}", statistiche(&[]));
}
```

```uscita
media 7.75, min 6.5, max 9
None
```

## Controllare se una frase è un palindromo {#ricetta-palindromo}
sintassi: lettere.iter().eq(lettere.iter().rev())
cosa: Tiene solo lettere e cifre, le porta in minuscolo e confronta la sequenza con la sua inversa.
cerca: palindromo palindroma frase reverse eq alfanumerico specchio simmetrica
livello: base

```rust
fn palindroma(frase: &str) -> bool {
    let lettere: Vec<char> = frase
        .chars()
        .filter(|c| c.is_alphanumeric())
        .flat_map(|c| c.to_lowercase())
        .collect();
    lettere.iter().eq(lettere.iter().rev())
}

fn main() {
    println!("{}", palindroma("I topi non avevano nipoti"));
    println!("{}", palindroma("Rust"));
}
```

```uscita
true
false
```

## Trasformare un titolo in uno slug {#ricetta-slug}
sintassi: titolo.split(|c| !c.is_alphanumeric())
cosa: Porta il titolo in minuscolo, lo divide su tutto ciò che non è lettera o cifra, scarta i pezzi vuoti e li unisce con un trattino.
cerca: slug url indirizzo titolo trattini minuscolo permalink seo normalizzare
concetto: testo.slug
livello: medio

Le lettere accentate restano com’erano: per toglierle serve un crate esterno.

```rust
fn slug(titolo: &str) -> String {
    let minuscolo = titolo.to_lowercase();
    let parole: Vec<&str> = minuscolo
        .split(|c: char| !c.is_alphanumeric())
        .filter(|p| !p.is_empty())
        .collect();
    parole.join("-")
}

fn main() {
    println!("{}", slug("  Il Libro: Rust Pratico!  "));
}
```

```uscita
il-libro-rust-pratico
```

## Stampare i numeri da 1 a 15 con FizzBuzz {#ricetta-fizzbuzz}
sintassi: match (n % 3, n % 5) { … }
cosa: Per i multipli di 3 stampa Fizz, per quelli di 5 Buzz, per entrambi FizzBuzz. Il `match` su una tupla di resti rende i quattro casi leggibili.
cerca: fizzbuzz multipli 3 5 match tupla esercizio classico colloquio
livello: base

```rust
fn main() {
    for n in 1..=15 {
        match (n % 3, n % 5) {
            (0, 0) => println!("FizzBuzz"),
            (0, _) => println!("Fizz"),
            (_, 0) => println!("Buzz"),
            _ => println!("{n}"),
        }
    }
}
```

```uscita
1
2
Fizz
4
Buzz
Fizz
7
8
Fizz
Buzz
11
Fizz
13
14
FizzBuzz
```

## Contare le vocali di una frase {#ricetta-conta-vocali}
sintassi: frase.chars().filter(|c| "aeiouAEIOU".contains(*c)).count()
cosa: Scorre i caratteri, tiene quelli che compaiono nel testo delle vocali e li conta.
cerca: vocali contare lettere filter chars count frase consonanti
livello: base

Le vocali accentate vanno aggiunte al testo delle vocali, altrimenti non vengono contate.

```rust
let frase = "Il gatto dorme sul divano";
let vocali = frase.chars().filter(|c| "aeiouAEIOU".contains(*c)).count();
println!("{vocali}");
```

```uscita
9
```

## Sommare i numeri contenuti in un testo {#ricetta-somma-testo}
sintassi: testo.split_whitespace().filter_map(|p| p.parse().ok()).sum()
cosa: Divide il testo in parole, converte quelle che sono numeri e ignora le altre: `filter_map` scarta i `None` prodotti da `ok()`.
cerca: somma numeri testo filter_map parse ok ignorare errori split_whitespace estrarre
livello: medio

```rust
let testo = "10 20 abc 30";
let totale: i32 = testo
    .split_whitespace()
    .filter_map(|p| p.parse::<i32>().ok())
    .sum();
println!("{totale}");
```

```uscita
60
```

## Leggere gli argomenti e sommarli {#ricetta-somma-argomenti}
sintassi: env::args().skip(1)
cosa: Salta il nome del programma, converte gli argomenti in numeri e, se non ce ne sono, stampa un messaggio d’uso.
cerca: argomenti riga di comando args skip uso somma programma cli parametri filter_map
livello: base
vedi: rust.argomenti-programma

```rust
use std::env;

fn main() {
    let numeri: Vec<f64> = env::args().skip(1).filter_map(|a| a.parse().ok()).collect();
    if numeri.is_empty() {
        println!("uso: somma numero numero …");
        return;
    }
    println!("somma = {}", numeri.iter().sum::<f64>());
}
```

```uscita
uso: somma numero numero …
```
