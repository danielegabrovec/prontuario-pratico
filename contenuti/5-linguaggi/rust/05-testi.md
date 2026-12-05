---
argomento: testi
titolo: Testi (String e &str)
intro: Creare, cercare, tagliare e trasformare testi UTF-8 con String, &str e i metodi di str.
---

## Scegliere tra String e &str {#string-vs-str}
sintassi: String · &str
cosa: `String` possiede il testo ed è ridimensionabile. `&str` è una vista su testo di qualcun altro: i letterali sono `&str`. Le funzioni che leggono il testo prendono `&str`.
cerca: string str letterale posseduto prestito differenza owned E0308 expected String found
livello: base

Una `&String` si converte da sola in `&str`, quindi una funzione che chiede `&str` accetta entrambe.

```rust
let letterale: &str = "ciao";
let proprio: String = String::from("ciao");
let vista: &str = &proprio;
println!("{letterale} {proprio} {vista}");
```

```uscita
ciao ciao ciao
```

## Creare una String {#string-crea}
sintassi: String::new() · String::from(testo) · testo.to_string()
cosa: `String::new()` crea un testo vuoto. `String::from`, `to_string`, `to_owned` e `into` copiano un `&str` in una `String` nuova.
cerca: nuova stringa creare from to_string to_owned into new vuota copiare
livello: base

```rust
let a = String::new();
let b = String::from("Anna");
let c = "Marco".to_string();
let d = "Giulia".to_owned();
println!("[{a}] {b} {c} {d}");
```

```uscita
[] Anna Marco Giulia
```

## Aggiungere in fondo con push e push_str {#string-push}
sintassi: testo.push(carattere) · testo.push_str(testo) · testo += &str
cosa: `push` aggiunge un solo `char`, `push_str` un `&str`. Il testo deve essere `mut`; l’operatore `+=` fa la stessa cosa di `push_str`.
cerca: push push_str append aggiungere fondo accodare stringa mut
concetto: testo.concatena
livello: base

```rust
let mut testo = String::from("Ciao");
testo.push(',');
testo.push_str(" mondo");
testo += "!";
println!("{testo}");
```

```uscita
Ciao, mondo!
```

## Unire due testi {#string-concatena}
sintassi: String + &str · format!("{a}{b}")
cosa: L’operatore `+` vuole una `String` a sinistra e un `&str` a destra. La `String` di sinistra viene consumata: per non perderla usa `format!`.
cerca: concatenare unire stringhe operator format sommare E0369 cannot add &str to &str
concetto: testo.concatena
livello: base

`"Ciao" + "mondo"` non compila: sono due `&str`.

```rust
let nome = String::from("Anna");
let saluto = String::from("Ciao, ") + &nome + "!";
let altro = format!("{saluto} Come stai?");
println!("{altro}");
```

```uscita
Ciao, Anna! Come stai?
```

## Contare i byte di un testo {#string-len}
sintassi: testo.len()
cosa: Restituisce il numero di byte in UTF-8, non di caratteri. Le lettere accentate valgono più di un byte.
cerca: len lunghezza byte size strlen contare utf-8 grandezza
concetto: testo.lunghezza
livello: base
vedi: rust.string-chars-count

```rust
let nome = "Anna";
let citta = "Città";
println!("{} {}", nome.len(), citta.len());
```

```uscita
4 6
```

## Contare i caratteri di un testo {#string-chars-count}
sintassi: testo.chars().count()
cosa: Conta i caratteri Unicode (`char`). Scorre tutto il testo, quindi costa O(n). Un carattere con accento combinato può valere più di un `char`.
cerca: chars count lunghezza caratteri unicode lettere numero length
concetto: testo.lunghezza
livello: base

```rust
let citta = "Città";
println!("{} byte, {} caratteri", citta.len(), citta.chars().count());
```

```uscita
6 byte, 5 caratteri
```

## Verificare se un testo è vuoto {#string-vuoto}
sintassi: testo.is_empty()
cosa: Vero se il testo non ha neanche un byte. Un testo di soli spazi non è vuoto: togli prima gli spazi con `trim`.
cerca: vuoto is_empty stringa vuota controllare empty blank spazi
concetto: testo.vuoto
livello: base

```rust
let a = String::new();
let b = "  ";
println!("{} {}", a.is_empty(), b.is_empty());
println!("{}", b.trim().is_empty());
```

```uscita
true false
true
```

## Scorrere i caratteri {#string-chars}
sintassi: testo.chars()
cosa: Restituisce un iteratore sui caratteri Unicode. Con `.rev()`, `.enumerate()` e `.filter()` si compongono molte operazioni.
cerca: chars caratteri scorrere iterare lettere ciclo for ogni carattere
livello: base

```rust
for lettera in "Ciao".chars() {
    print!("{lettera}-");
}
println!();
```

```uscita
C-i-a-o-
```

## Scorrere i byte di un testo {#string-bytes}
sintassi: testo.bytes() · testo.as_bytes()
cosa: `as_bytes` dà la slice `&[u8]` dei byte UTF-8, `bytes()` un iteratore sugli stessi byte. Una lettera accentata occupa più byte.
cerca: bytes as_bytes byte utf-8 codifica esadecimale u8 slice
concetto: testo.codifica
livello: medio

```rust
let testo = "Aè";
println!("{:?}", testo.as_bytes());
let esa: Vec<String> = testo.bytes().map(|b| format!("{b:02x}")).collect();
println!("{}", esa.join(" "));
```

```uscita
[65, 195, 168]
41 c3 a8
```

## Conoscere la posizione di ogni carattere {#string-char-indices}
sintassi: testo.char_indices()
cosa: Restituisce coppie (posizione in byte, carattere). Serve per tagliare il testo senza spezzare una lettera.
cerca: char_indices posizione byte indici caratteri utf-8 offset enumerate
livello: medio

```rust
let coppie: Vec<(usize, char)> = "Città".char_indices().collect();
println!("{coppie:?}");
```

```uscita
[(0, 'C'), (1, 'i'), (2, 't'), (3, 't'), (4, 'à')]
```

## Dividere un testo in parti {#string-split}
sintassi: testo.split(separatore)
cosa: Restituisce un iteratore sulle parti separate da un carattere, da un testo o da una funzione. Con `collect` ottieni un `Vec<&str>`.
cerca: split dividere separatore csv virgola token parti spezzare
concetto: testo.dividi
livello: base

I campi vuoti restano: `"a,,b".split(',')` produce anche `""`.

```rust
let riga = "Anna,Marco,Giulia";
let nomi: Vec<&str> = riga.split(',').collect();
println!("{nomi:?}");
```

```uscita
["Anna", "Marco", "Giulia"]
```

## Dividere sugli spazi {#string-split-whitespace}
sintassi: testo.split_whitespace()
cosa: Divide su qualunque sequenza di spazi, tabulazioni e a capo, ignorando quelli all’inizio e alla fine: non produce parti vuote.
cerca: split_whitespace parole spazi tabulazione dividere parole contare
concetto: testo.dividi
livello: base

```rust
let frase = "  il   gatto \t dorme\n";
let parole: Vec<&str> = frase.split_whitespace().collect();
println!("{parole:?} {}", parole.len());
```

```uscita
["il", "gatto", "dorme"] 3
```

## Dividere al primo separatore {#string-split-once}
sintassi: testo.split_once(separatore)
cosa: Divide in due parti al primo separatore trovato e restituisce `Some((prima, dopo))`, oppure `None` se il separatore manca.
cerca: split_once chiave valore coppia primo separatore parsing uguale due punti
concetto: testo.dividi
livello: base

```rust
let coppia = "nome=Anna";
if let Some((chiave, valore)) = coppia.split_once('=') {
    println!("{chiave} -> {valore}");
}
println!("{:?}", "senza".split_once('='));
```

```uscita
nome -> Anna
None
```

## Dividere un testo in righe {#string-lines}
sintassi: testo.lines()
cosa: Restituisce un iteratore sulle righe, senza il terminatore: riconosce sia `\n` sia `\r\n`.
cerca: lines righe a capo newline dividere riga per riga splitlines
concetto: testo.righe
livello: base

```rust
let testo = "uno\ndue\r\ntre";
for riga in testo.lines() {
    println!("> {riga}");
}
```

```uscita
> uno
> due
> tre
```

## Togliere gli spazi ai bordi {#string-trim}
sintassi: testo.trim() · trim_start() · trim_end()
cosa: Restituisce una vista senza spazi, tabulazioni e a capo all’inizio e alla fine. Non modifica il testo originale.
cerca: trim spazi bordi strip pulire whitespace start end rimuovere
concetto: testo.rimuovi-spazi
livello: base

```rust
let s = "  ciao mondo  ";
println!("[{}]", s.trim());
println!("[{}]", s.trim_start());
println!("[{}]", s.trim_end());
```

```uscita
[ciao mondo]
[ciao mondo  ]
[  ciao mondo]
```

## Togliere un prefisso o un suffisso {#string-strip-prefix}
sintassi: testo.strip_prefix(p) · strip_suffix(s) · trim_matches(c)
cosa: `strip_prefix` e `strip_suffix` tolgono un pezzo preciso e restituiscono `None` se non c’è. `trim_matches` toglie un carattere ripetuto.
cerca: strip_prefix strip_suffix prefisso suffisso estensione togliere trim_matches rimuovere
livello: base

```rust
let percorso = "/home/anna/";
println!("{:?}", percorso.strip_prefix("/home/"));
println!("{:?}", percorso.strip_suffix(".txt"));
println!("{}", "***ok***".trim_matches('*'));
```

```uscita
Some("anna/")
None
ok
```

## Sostituire una parte di un testo {#string-replace}
sintassi: testo.replace(cerca, con) · testo.replacen(cerca, con, n)
cosa: `replace` sostituisce tutte le occorrenze e restituisce una `String` nuova. `replacen` si ferma dopo `n` sostituzioni.
cerca: replace sostituire cambiare occorrenze replacen cercare e sostituire
concetto: testo.sostituisci
livello: base

```rust
let testo = "casa dolce casa";
println!("{}", testo.replace("casa", "tana"));
println!("{}", testo.replacen("casa", "tana", 1));
```

```uscita
tana dolce tana
tana dolce casa
```

## Verificare se un testo contiene un altro {#string-contains}
sintassi: testo.contains(cerca)
cosa: Vero se il testo contiene la parte cercata. Accetta un `&str`, un `char` o una funzione sul carattere.
cerca: contains contiene sottostringa includes cercare dentro substring pattern
concetto: testo.contiene
livello: base

```rust
let frase = "Il gatto dorme";
println!("{}", frase.contains("gatto"));
println!("{}", frase.contains('z'));
println!("{}", frase.contains(char::is_uppercase));
```

```uscita
true
false
true
```

## Verificare come inizia un testo {#string-starts-with}
sintassi: testo.starts_with(prefisso)
cosa: Vero se il testo comincia con il prefisso. Come `contains`, accetta anche un `char` o una funzione.
cerca: starts_with inizia prefisso comincia con startswith verifica inizio
concetto: testo.inizia-con
livello: base

```rust
let file = "relazione.pdf";
println!("{}", file.starts_with("rel"));
println!("{}", file.starts_with(char::is_numeric));
```

```uscita
true
false
```

## Verificare come finisce un testo {#string-ends-with}
sintassi: testo.ends_with(suffisso)
cosa: Vero se il testo finisce con il suffisso: pratico per controllare l’estensione di un file.
cerca: ends_with finisce suffisso estensione endswith termina verifica fine
concetto: testo.finisce-con
livello: base

```rust
let file = "relazione.pdf";
println!("{}", file.ends_with(".pdf"));
println!("{}", file.ends_with(".txt"));
```

```uscita
true
false
```

## Trovare la posizione di un testo {#string-find}
sintassi: testo.find(cerca) · testo.rfind(cerca)
cosa: Restituisce `Some(posizione in byte)` della prima occorrenza (`rfind` dell’ultima) oppure `None` se non c’è.
cerca: find rfind posizione indice indexOf cercare occorrenza byte option
concetto: testo.posizione
livello: base

```rust
let frase = "uno due uno";
println!("{:?} {:?}", frase.find("uno"), frase.rfind("uno"));
println!("{:?}", frase.find("tre"));
```

```uscita
Some(0) Some(8)
None
```

## Convertire in maiuscolo {#string-maiuscolo}
sintassi: testo.to_uppercase()
cosa: Restituisce una `String` nuova tutta maiuscola, con le regole Unicode: `ß` diventa `SS`.
cerca: maiuscolo uppercase to_uppercase maiuscole convertire upper capslock
concetto: testo.maiuscolo
livello: base

Per il solo ASCII c’è `to_ascii_uppercase`, che non cambia la lunghezza.

```rust
println!("{}", "Straße".to_uppercase());
println!("{}", "anna".to_uppercase());
```

```uscita
STRASSE
ANNA
```

## Convertire in minuscolo {#string-minuscolo}
sintassi: testo.to_lowercase()
cosa: Restituisce una `String` nuova tutta minuscola, con le regole Unicode.
cerca: minuscolo lowercase to_lowercase minuscole convertire lower
concetto: testo.minuscolo
livello: base

```rust
println!("{}", "ÀNNA Conti".to_lowercase());
```

```uscita
ànna conti
```

## Confrontare ignorando le maiuscole {#string-confronto-ignora}
sintassi: a.eq_ignore_ascii_case(b)
cosa: Confronta due testi senza distinguere maiuscole e minuscole, ma solo per le lettere ASCII. Per Unicode converti entrambi con `to_lowercase`.
cerca: case insensitive confronto maiuscole minuscole eq_ignore_ascii_case uguali ignorare
livello: base

```rust
let a = "Roma";
let b = "ROMA";
println!("{}", a.eq_ignore_ascii_case(b));
println!("{}", a.to_lowercase() == b.to_lowercase());
```

```uscita
true
true
```

## Convertire un testo in numero {#string-parse}
sintassi: testo.parse::<tipo>()
cosa: Restituisce un `Result`: `Ok(numero)` se il testo è valido, `Err` altrimenti. Il tipo si indica con il turbofish o con l’annotazione della variabile.
cerca: parse stringa in numero intero decimale converte atoi Result errore
concetto: variabile.testo-in-numero
livello: base

Spazi e a capo non sono ammessi: chiama prima `trim()`.

```rust
let a: i32 = "42".parse().unwrap();
let b = "3.5".parse::<f64>().unwrap();
println!("{a} {b}");
println!("{:?}", "abc".parse::<i32>());
println!("{:?}", " 7".parse::<i32>().is_err());
```

```uscita
42 3.5
Err(ParseIntError { kind: InvalidDigit })
true
```

## Estrarre una parte di un testo per byte {#string-slice-byte}
sintassi: &testo[inizio..fine]
cosa: Una slice con intervallo prende i byte da `inizio` a `fine` escluso. Gli indici sono byte, non caratteri.
cerca: slice sottostringa substring intervallo byte parte estrarre indici taglio
concetto: testo.sottostringa
livello: base
vedi: rust.string-get, rust.string-slice-utf8

```rust
let testo = "Buongiorno";
println!("{}", &testo[0..3]);
println!("{}", &testo[3..]);
```

```uscita
Buo
ngiorno
```

## Capire perché una slice può andare in panic {#string-slice-utf8}
sintassi: &testo[a..b]
cosa: Se un indice cade nel mezzo di un carattere multibyte il programma va in panic. In «Città» la `à` occupa i byte 4 e 5, quindi `0..5` la spezza.
cerca: panic char boundary utf-8 slice errore byte index taglio
livello: medio
atteso: errore

Se gli indici arrivano da fuori usa `get` o `char_indices`.

```rust
let citta = "Città";
println!("{}", &citta[0..5]);
```

## Tagliare in sicurezza con get {#string-get}
sintassi: testo.get(inizio..fine) · testo.is_char_boundary(i)
cosa: `get` restituisce `None` invece di andare in panic se l’intervallo esce dal testo o spezza un carattere.
cerca: get slice sicura option char boundary is_char_boundary taglio utf-8 senza panic
livello: medio

```rust
let citta = "Città";
println!("{:?}", citta.get(0..4));
println!("{:?}", citta.get(0..5));
println!("{}", citta.is_char_boundary(5));
```

```uscita
Some("Citt")
None
false
```

## Prendere le prime lettere per caratteri {#string-take-chars}
sintassi: testo.chars().skip(n).take(m).collect::<String>()
cosa: Per tagliare contando i caratteri e non i byte si passa dall’iteratore `chars`: `skip` salta, `take` prende, `collect` ricostruisce la `String`.
cerca: substring caratteri take skip primi n lettere unicode collect sottostringa
concetto: testo.sottostringa
livello: base

```rust
let testo = "Città di Roma";
let inizio: String = testo.chars().take(5).collect();
let resto: String = testo.chars().skip(6).collect();
println!("{inizio}|{resto}");
```

```uscita
Città|di Roma
```

## Leggere un carattere per posizione {#string-nth}
sintassi: testo.chars().nth(i)
cosa: Non si può scrivere `testo[i]`: si passa da `chars().nth(i)`, che restituisce `Option<char>`, oppure da `as_bytes()[i]` per un testo ASCII.
cerca: carattere posizione indice nth chars charAt accesso lettera i-esima
concetto: testo.carattere
livello: base

```rust
let testo = "Rustacean";
println!("{:?} {:?}", testo.chars().nth(0), testo.chars().nth(20));
println!("{:?}", testo.chars().last());
println!("{}", testo.as_bytes()[1] as char);
```

```uscita
Some('R') None
Some('n')
u
```

## Invertire un testo {#string-inverti}
sintassi: testo.chars().rev().collect::<String>()
cosa: Scorre i caratteri al contrario e li raccoglie in una nuova `String`. Funziona con le lettere accentate, ma non con gli accenti combinati.
cerca: invertire reverse rovesciare stringa contrario palindromo rev
concetto: testo.inverti
livello: base

```rust
let testo = "Anna Bianchi";
let inverso: String = testo.chars().rev().collect();
println!("{inverso}");
```

```uscita
ihcnaiB annA
```

## Unire gli elementi con un separatore {#string-join}
sintassi: elenco.join(separatore)
cosa: Unisce gli elementi di un array o di un `Vec` di testi mettendo il separatore in mezzo. Per i numeri convertili prima in testo.
cerca: join unire elenco separatore concatenare virgola implode lista stringhe
concetto: testo.unisci-lista
livello: base

```rust
let nomi = ["Anna", "Marco", "Giulia"];
println!("{}", nomi.join(", "));
let numeri = vec![1, 2, 3];
let testi: Vec<String> = numeri.iter().map(|n| n.to_string()).collect();
println!("{}", testi.join("-"));
```

```uscita
Anna, Marco, Giulia
1-2-3
```

## Ripetere un testo {#string-repeat}
sintassi: testo.repeat(n)
cosa: Restituisce una `String` con il testo ripetuto `n` volte: comodo per righe di separazione e rientri.
cerca: repeat ripetere moltiplicare stringa linea trattini separatore n volte
livello: base

```rust
println!("{}", "ab".repeat(3));
println!("{}", "-".repeat(12));
```

```uscita
ababab
------------
```

## Scrivere un testo su più righe {#string-multiriga}
sintassi: "riga\nriga" · "riga \ continua" · r"testo grezzo"
cosa: Un letterale può contenere a capo veri. Un `\` a fine riga unisce la riga alla successiva togliendo i rientri. Con `r"…"` o `r#"…"#` le barre e le virgolette non vanno protette.
cerca: multilinea raw string testo grezzo a capo continuazione backslash virgolette heredoc
concetto: testo.multiriga
livello: base

```rust
let a = "prima riga
seconda riga";
let b = "una \
         sola riga";
let c = r"C:\cartella\file";
let d = r#"dice "ciao""#;
println!("{a}\n{b}\n{c}\n{d}");
```

```uscita
prima riga
seconda riga
una sola riga
C:\cartella\file
dice "ciao"
```

## Allineare e riempire un testo {#string-riempi}
sintassi: {:>8} · {:<8} · {:^8} · {:*>8} · {:08.3}
cosa: Dopo i due punti: larghezza e allineamento (`<` sinistra, `>` destra, `^` centro). Un carattere prima dell’allineamento è il riempimento; `0` riempie i numeri di zeri.
cerca: pad padding allineare colonne larghezza riempimento tabella format zeri
concetto: testo.riempi
livello: base

```rust
println!("[{:>8}]", "Anna");
println!("[{:<8}]", "Anna");
println!("[{:^8}]", "Anna");
println!("[{:*>8}]", 42);
println!("[{:08.3}]", 3.14159);
```

```uscita
[    Anna]
[Anna    ]
[  Anna  ]
[******42]
[0003.142]
```

## Mettere in maiuscolo la prima lettera {#string-iniziale-maiuscola}
sintassi: testo.chars() + to_uppercase()
cosa: Si separa il primo carattere, lo si converte in maiuscolo e si riattacca il resto con `as_str()`. Gestisce anche le iniziali accentate.
cerca: capitalize iniziale maiuscola prima lettera title case primo carattere uppercase
concetto: testo.iniziale-maiuscola
livello: medio

```rust
fn maiuscola(testo: &str) -> String {
    let mut lettere = testo.chars();
    match lettere.next() {
        Some(prima) => prima.to_uppercase().collect::<String>() + lettere.as_str(),
        None => String::new(),
    }
}

fn main() {
    println!("{} {}", maiuscola("anna"), maiuscola("èlia"));
}
```

```uscita
Anna Èlia
```

## Contare quante volte compare un testo {#string-matches}
sintassi: testo.matches(cerca).count()
cosa: `matches` produce un iteratore sulle occorrenze non sovrapposte; con `count` ottieni quante sono.
cerca: matches count occorrenze contare quante volte ripetizioni sottostringa frequenza
concetto: testo.conta-occorrenze
livello: base

```rust
let testo = "la casa e la cassa";
println!("{}", testo.matches("la").count());
println!("{}", testo.matches('a').count());
```

```uscita
2
6
```

## Accorciare un testo con i puntini {#string-accorcia}
sintassi: testo.chars().take(n).collect::<String>()
cosa: Se il testo supera la lunghezza massima si prendono i primi caratteri e si aggiunge il carattere dei puntini. Il conteggio è in caratteri, non in byte.
cerca: troncare accorcia ellipsis puntini truncate tagliare lunghezza massima anteprima
concetto: testo.accorcia
livello: medio

```rust
fn accorcia(testo: &str, max: usize) -> String {
    if testo.chars().count() <= max {
        return testo.to_string();
    }
    let corto: String = testo.chars().take(max - 1).collect();
    format!("{corto}…")
}

fn main() {
    println!("{}", accorcia("Una descrizione lunga", 10));
}
```

```uscita
Una descr…
```

## Controllare un carattere {#char-metodi}
sintassi: c.is_alphabetic() · c.is_numeric() · c.to_digit(10)
cosa: Un `char` ha metodi per sapere se è una lettera, una cifra o uno spazio, e `to_digit` lo converte in numero.
cerca: char lettera cifra spazio is_alphabetic is_numeric to_digit is_whitespace controllare carattere
livello: base

```rust
let c = 'x';
println!("{} {}", c.is_alphabetic(), '7'.is_numeric());
println!("{} {}", ' '.is_whitespace(), c.is_ascii_lowercase());
println!("{:?}", '7'.to_digit(10));
```

```uscita
true true
true true
Some(7)
```

## Costruire una String da byte UTF-8 {#string-from-utf8}
sintassi: String::from_utf8(byte)
cosa: Converte un `Vec<u8>` in `String` e restituisce un errore se i byte non sono UTF-8 valido.
cerca: from_utf8 byte vec u8 decodifica utf-8 stringa da byte lossy
concetto: testo.codifica
livello: medio

Con `String::from_utf8_lossy` i byte non validi diventano il carattere di sostituzione invece di dare errore.

```rust
let byte = vec![72, 105, 0xC3, 0xA8];
let testo = String::from_utf8(byte).unwrap();
println!("{testo}");
println!("{}", String::from_utf8(vec![0xFF, 0x41]).is_err());
```

```uscita
Hiè
true
```
