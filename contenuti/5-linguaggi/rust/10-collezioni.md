---
argomento: collezioni
titolo: Vec, HashMap, HashSet e altre collezioni
intro: Le collezioni della libreria standard: Vec, VecDeque, HashMap, BTreeMap, HashSet e i metodi per iterarle.
---

## Creare un vettore {#vec-crea}
sintassi: vec![a, b, c] · Vec::new() · vec![valore; n]
cosa: `vec!` crea un `Vec` con i valori indicati o con un valore ripetuto `n` volte. `Vec::new()` ne crea uno vuoto: serve un tipo, scritto o dedotto dopo.
cerca: vec vettore lista array dinamico creare nuovo new with_capacity elenco vec! macro
concetto: lista.crea
livello: base
vedi: rust.array-fisso

`Vec::with_capacity(n)` riserva subito lo spazio per `n` elementi. `vec![0; n]` richiede che il valore sia `Clone`.

```rust
let numeri = vec![1, 2, 3];
let vuoto: Vec<i32> = Vec::new();
let zeri = vec![0; 4];
println!("{numeri:?} {} {zeri:?}", vuoto.len());
```

```uscita
[1, 2, 3] 0 [0, 0, 0, 0]
```

## Contare gli elementi di un vettore {#vec-len}
sintassi: vettore.len() · vettore.is_empty()
cosa: `len` restituisce il numero di elementi (un `usize`), `is_empty` dice se ce ne sono zero.
cerca: len lunghezza contare elementi size count is_empty vuoto
concetto: lista.lunghezza
livello: base

```rust
let nomi = vec!["Anna", "Marco"];
println!("{} {}", nomi.len(), nomi.is_empty());
```

```uscita
2 false
```

## Leggere un elemento per posizione {#vec-indice}
sintassi: vettore[i] · vettore.get(i)
cosa: `vettore[i]` restituisce l’elemento ma manda in panic se l’indice è fuori limite. `get(i)` restituisce un `Option` e non può fallire.
cerca: indice posizione accesso get elemento index out of bounds panic leggere
concetto: lista.leggi
livello: base

L’indice è sempre un `usize`: un `i32` va convertito con `as usize`.

```rust
let v = vec![10, 20, 30];
println!("{}", v[1]);
println!("{:?} {:?}", v.get(2), v.get(9));
```

```uscita
20
Some(30) None
```

## Leggere il primo e l’ultimo elemento {#vec-ultimo}
sintassi: vettore.first() · vettore.last()
cosa: Restituiscono un `Option` con un riferimento al primo o all’ultimo elemento, oppure `None` se il vettore è vuoto.
cerca: first last primo ultimo elemento fine coda testa option
concetto: lista.ultimo
livello: base

```rust
let v = vec![10, 20, 30];
println!("{:?} {:?}", v.first(), v.last());
println!("{:?}", Vec::<i32>::new().last());
```

```uscita
Some(10) Some(30)
None
```

## Modificare un elemento {#vec-modifica}
sintassi: vettore[i] = valore · vettore.get_mut(i)
cosa: Il vettore deve essere `mut`. Con l’indice si assegna direttamente; con `get_mut` si ottiene un riferimento modificabile senza rischio di panic.
cerca: modificare cambiare elemento assegnare get_mut indice mut aggiornare
concetto: lista.modifica
livello: base

```rust
let mut v = vec![10, 20, 30];
v[0] = 99;
if let Some(x) = v.get_mut(1) {
    *x += 5;
}
println!("{v:?}");
```

```uscita
[99, 25, 30]
```

## Aggiungere in fondo a un vettore {#vec-push}
sintassi: vettore.push(valore)
cosa: Mette un valore alla fine; il vettore cresce da solo. Il vettore deve essere dichiarato `mut`.
cerca: push aggiungere fondo append coda inserire elemento E0596 cannot borrow as mutable
concetto: lista.aggiungi-fondo
livello: base

```rust
let mut nomi = vec!["Anna"];
nomi.push("Marco");
nomi.push("Giulia");
println!("{nomi:?}");
```

```uscita
["Anna", "Marco", "Giulia"]
```

## Inserire in una posizione {#vec-insert}
sintassi: vettore.insert(posizione, valore)
cosa: Inserisce il valore e sposta a destra quelli successivi. Con la posizione `0` inserisce all’inizio. Se la posizione supera la lunghezza va in panic.
cerca: insert inserire posizione indice inizio testa spostare elementi
concetto: lista.inserisci
livello: base

Inserire all’inizio di un `Vec` costa O(n): per aggiunte frequenti usa `VecDeque`.

```rust
let mut v = vec![1, 2, 4];
v.insert(2, 3);
v.insert(0, 0);
println!("{v:?}");
```

```uscita
[0, 1, 2, 3, 4]
```

## Togliere l’ultimo elemento {#vec-pop}
sintassi: vettore.pop()
cosa: Toglie e restituisce l’ultimo elemento come `Some(valore)`, oppure `None` se il vettore è vuoto.
cerca: pop togliere ultimo rimuovere fondo stack pila estrarre
concetto: lista.rimuovi-fondo
livello: base

```rust
let mut v = vec![1, 2, 3];
println!("{:?}", v.pop());
println!("{v:?}");
println!("{:?}", Vec::<i32>::new().pop());
```

```uscita
Some(3)
[1, 2]
None
```

## Rimuovere un elemento per posizione {#vec-remove}
sintassi: vettore.remove(i) · vettore.swap_remove(i)
cosa: `remove` toglie l’elemento e sposta a sinistra i successivi. `swap_remove` è più veloce ma mette al suo posto l’ultimo elemento, cambiando l’ordine.
cerca: remove rimuovere posizione indice eliminare elemento swap_remove togliere
concetto: lista.rimuovi-posizione
livello: base

```rust
let mut v = vec!['a', 'b', 'c', 'd'];
let tolto = v.remove(1);
println!("{tolto} {v:?}");
let veloce = v.swap_remove(0);
println!("{veloce} {v:?}");
```

```uscita
b ['a', 'c', 'd']
a ['d', 'c']
```

## Rimuovere tutti gli elementi con un certo valore {#vec-retain}
sintassi: vettore.retain(|x| condizione)
cosa: Mantiene solo gli elementi per cui la condizione è vera e scarta gli altri, modificando il vettore sul posto.
cerca: retain rimuovere valore filtrare sul posto eliminare tutti occorrenze
concetto: lista.rimuovi-valore
livello: base

```rust
let mut v = vec![1, 2, 3, 2, 4];
v.retain(|&x| x != 2);
println!("{v:?}");
```

```uscita
[1, 3, 4]
```

## Aggiungere più elementi insieme {#vec-extend}
sintassi: vettore.extend(iterabile) · vettore.append(&mut altro)
cosa: `extend` accoda tutti gli elementi di un array, un vettore o un iteratore. `append` sposta quelli di un altro `Vec` e lo lascia vuoto.
cerca: extend append unire concatenare accodare aggiungere molti vettori
concetto: lista.unisci
livello: base

```rust
let mut a = vec![1, 2];
a.extend([3, 4]);
let mut b = vec![5];
a.append(&mut b);
println!("{a:?} {b:?}");
```

```uscita
[1, 2, 3, 4, 5] []
```

## Verificare se un vettore contiene un valore {#vec-contains}
sintassi: vettore.contains(&valore)
cosa: Vero se almeno un elemento è uguale al valore cercato. Il valore va passato per riferimento.
cerca: contains contiene includes presente cercare appartiene vettore
concetto: lista.contiene
livello: base

```rust
let nomi = vec!["Anna", "Marco"];
println!("{}", nomi.contains(&"Anna"));
println!("{}", nomi.contains(&"Zoe"));
```

```uscita
true
false
```

## Trovare la posizione di un valore {#vec-position}
sintassi: vettore.iter().position(|x| condizione)
cosa: Restituisce `Some(indice)` del primo elemento che rispetta la condizione, `None` se nessuno la rispetta.
cerca: position indice posizione indexOf trovare cercare primo
concetto: lista.cerca-posizione
livello: base

```rust
let nomi = vec!["Anna", "Marco", "Giulia"];
println!("{:?}", nomi.iter().position(|&n| n == "Marco"));
println!("{:?}", nomi.iter().position(|&n| n == "Zoe"));
```

```uscita
Some(1)
None
```

## Trovare il primo elemento che rispetta una regola {#vec-find}
sintassi: vettore.iter().find(|x| condizione)
cosa: Restituisce un `Option` con il riferimento al primo elemento che soddisfa la condizione.
cerca: find trovare primo elemento condizione cercare predicato option
concetto: lista.trova
livello: base

```rust
let eta = vec![15, 22, 31, 18];
let primo = eta.iter().find(|&&e| e >= 18);
println!("{primo:?}");
```

```uscita
Some(22)
```

## Tenere solo gli elementi che servono {#vec-filter}
sintassi: vettore.iter().filter(|x| condizione).collect()
cosa: `filter` lascia passare gli elementi che rispettano la condizione; `collect` li raccoglie in un nuovo `Vec`. L’originale non cambia.
cerca: filter filtrare selezionare condizione iteratore collect nuovo vettore
concetto: lista.filtra
livello: base

```rust
let numeri = vec![1, 2, 3, 4, 5, 6];
let pari: Vec<i32> = numeri.iter().filter(|&&n| n % 2 == 0).copied().collect();
println!("{pari:?}");
```

```uscita
[2, 4, 6]
```

## Trasformare ogni elemento {#vec-map}
sintassi: vettore.iter().map(|x| espressione).collect()
cosa: `map` applica una funzione a ogni elemento e `collect` raccoglie i risultati in un nuovo vettore.
cerca: map trasformare convertire ogni elemento iteratore collect applicare funzione
concetto: lista.trasforma
livello: base

```rust
let nomi = vec!["anna", "marco"];
let grandi: Vec<String> = nomi.iter().map(|n| n.to_uppercase()).collect();
println!("{grandi:?}");
```

```uscita
["ANNA", "MARCO"]
```

## Sommare gli elementi {#vec-sum}
sintassi: vettore.iter().sum::<T>() · .product::<T>()
cosa: `sum` somma tutti gli elementi, `product` li moltiplica. Il tipo del risultato va indicato con il turbofish o con l’annotazione della variabile.
cerca: sum somma totale product prodotto addizionare elementi iteratore
concetto: lista.somma
livello: base

```rust
let v = vec![3, 4, 5];
let somma: i32 = v.iter().sum();
let prodotto: i32 = v.iter().product();
println!("{somma} {prodotto}");
```

```uscita
12 60
```

## Ridurre un vettore a un solo valore {#vec-fold}
sintassi: vettore.iter().fold(iniziale, |acc, x| …)
cosa: `fold` parte da un valore iniziale e lo aggiorna con ogni elemento: il risultato dell’ultimo giro è il risultato finale.
cerca: fold reduce ridurre accumulatore accumulare aggregare valore iniziale
concetto: lista.riduci
livello: medio

```rust
let parole = vec!["uno", "due", "tre"];
let lunghezza = parole.iter().fold(0, |acc, p| acc + p.len());
println!("{lunghezza}");
```

```uscita
9
```

## Contare gli elementi che rispettano una regola {#vec-count}
sintassi: vettore.iter().filter(|x| condizione).count()
cosa: Si filtra e si conta quanti elementi sono rimasti.
cerca: count contare quanti condizione filtrare occorrenze elementi regola
concetto: lista.conta
livello: base

```rust
let voti = vec![5, 8, 6, 9, 4];
let promossi = voti.iter().filter(|&&v| v >= 6).count();
println!("{promossi}");
```

```uscita
3
```

## Trovare l’elemento più grande o più piccolo {#vec-max}
sintassi: vettore.iter().max() · .min() · .max_by_key(|x| …)
cosa: Restituiscono un `Option` con l’elemento massimo o minimo. `max_by_key` confronta una proprietà calcolata. Per i `f64` serve `max_by` con `total_cmp`.
cerca: max min massimo minimo più grande più piccolo max_by_key elemento estremo
concetto: lista.massimo
livello: base

```rust
let v = vec![3, 9, 2];
println!("{:?} {:?}", v.iter().max(), v.iter().min());
let nomi = vec!["Anna", "Giulia", "Elena"];
println!("{:?}", nomi.iter().max_by_key(|n| n.len()));
```

```uscita
Some(9) Some(2)
Some("Giulia")
```

## Ordinare un vettore {#vec-sort}
sintassi: vettore.sort() · vettore.sort_by(|a, b| a.cmp(b))
cosa: `sort` ordina sul posto in modo crescente e stabile. Con `sort_by` e un confronto personalizzato si ottiene l’ordine inverso o un criterio diverso.
cerca: sort ordinare crescente decrescente sort_by ordine sul posto sorted stabile
concetto: lista.ordina
livello: base
vedi: rust.f64-total-cmp

I `f64` non hanno un ordine totale: usa `sort_by(|a, b| a.total_cmp(b))`.

```rust
let mut v = vec![3, 1, 2];
v.sort();
println!("{v:?}");
v.sort_by(|a, b| b.cmp(a));
println!("{v:?}");
```

```uscita
[1, 2, 3]
[3, 2, 1]
```

## Ordinare per un campo o una proprietà {#vec-sort-by-key}
sintassi: vettore.sort_by_key(|x| chiave)
cosa: Ordina secondo una chiave calcolata su ogni elemento, per esempio la lunghezza o il campo di una struct. A parità di chiave l’ordine originale si mantiene.
cerca: sort_by_key ordinare per campo chiave criterio lunghezza struct key
concetto: lista.ordina-per
livello: base

```rust
let mut nomi = vec!["Giulia", "Zoe", "Marco"];
nomi.sort_by_key(|n| n.len());
println!("{nomi:?}");
```

```uscita
["Zoe", "Marco", "Giulia"]
```

## Invertire l’ordine {#vec-reverse}
sintassi: vettore.reverse() · vettore.iter().rev()
cosa: `reverse` inverte il vettore sul posto. `iter().rev()` lo percorre al contrario senza modificarlo.
cerca: reverse rev invertire rovesciare ordine inverso contrario
concetto: lista.inverti
livello: base

```rust
let mut v = vec![1, 2, 3];
v.reverse();
println!("{v:?}");
let al_contrario: Vec<i32> = v.iter().rev().copied().collect();
println!("{al_contrario:?}");
```

```uscita
[3, 2, 1]
[1, 2, 3]
```

## Estrarre una parte del vettore {#vec-slice}
sintassi: &vettore[a..b] · vettore.get(a..b)
cosa: Un intervallo produce una slice, cioè una vista senza copia. `a..b` esclude `b`. Con indici non validi l’operatore va in panic, `get` restituisce `None`.
cerca: slice fetta sottolista intervallo range parte vettore sottoinsieme
concetto: lista.fetta
livello: base

```rust
let v = vec![10, 20, 30, 40, 50];
println!("{:?} {:?} {:?}", &v[1..3], &v[..2], &v[3..]);
println!("{:?}", v.get(3..9));
```

```uscita
[20, 30] [10, 20] [40, 50]
None
```

## Copiare un vettore {#vec-clone}
sintassi: vettore.clone()
cosa: `clone` crea una copia indipendente di tutti gli elementi. Assegnare con `=` invece sposta il vettore: l’originale non è più utilizzabile.
cerca: clone copia duplicare copiare vettore indipendente deep copy E0382 moved value
concetto: lista.copia
livello: base

```rust
let a = vec![1, 2, 3];
let mut b = a.clone();
b.push(4);
println!("{a:?} {b:?}");
```

```uscita
[1, 2, 3] [1, 2, 3, 4]
```

## Togliere i doppioni {#vec-dedup}
sintassi: vettore.dedup()
cosa: `dedup` toglie i valori uguali **consecutivi**. Per eliminare tutti i doppioni si ordina prima il vettore; per mantenere l’ordine originale si usa un `HashSet`.
cerca: dedup doppioni duplicati unici distinct togliere ripetuti sort
concetto: lista.unici
livello: base

```rust
let mut v = vec![3, 1, 3, 2, 1];
v.sort();
v.dedup();
println!("{v:?}");
```

```uscita
[1, 2, 3]
```

## Dividere un vettore in blocchi {#vec-chunks}
sintassi: vettore.chunks(n)
cosa: Restituisce un iteratore su slice di al massimo `n` elementi: l’ultima può essere più corta. Utile per impaginare.
cerca: chunks blocchi pagine dividere gruppi impaginazione paginazione partizionare
concetto: lista.pagina
livello: medio

```rust
let v = [1, 2, 3, 4, 5];
for blocco in v.chunks(2) {
    println!("{blocco:?}");
}
```

```uscita
[1, 2]
[3, 4]
[5]
```

## Guardare gruppi di elementi vicini {#vec-windows}
sintassi: vettore.windows(n)
cosa: Restituisce tutte le finestre scorrevoli di `n` elementi consecutivi, che si sovrappongono. Serve per medie mobili e confronti tra vicini.
cerca: windows finestra scorrevole elementi consecutivi vicini media mobile sliding
concetto: lista.finestre
livello: medio

```rust
let v = [1, 2, 3, 4, 5];
let somme: Vec<i32> = v.windows(3).map(|w| w.iter().sum()).collect();
println!("{somme:?}");
```

```uscita
[6, 9, 12]
```

## Svuotare o accorciare un vettore {#vec-clear}
sintassi: vettore.clear() · vettore.truncate(n) · vettore.drain(a..b)
cosa: `clear` toglie tutto, `truncate` tiene solo i primi `n` elementi, `drain` toglie un intervallo e lo restituisce come iteratore.
cerca: clear truncate drain svuotare accorciare tagliare rimuovere intervallo
livello: medio

```rust
let mut v = vec![1, 2, 3, 4, 5];
v.truncate(3);
let tolti: Vec<i32> = v.drain(..2).collect();
println!("{tolti:?} {v:?}");
v.clear();
println!("{}", v.is_empty());
```

```uscita
[1, 2] [3]
true
```

## Creare una tabella a due dimensioni {#vec-matrice}
sintassi: vec![vec![valore; colonne]; righe]
cosa: Una griglia è un vettore di vettori: `griglia[riga][colonna]` legge e scrive una cella. Il valore ripetuto viene clonato per ogni riga.
cerca: matrice griglia tabella due dimensioni 2d vec di vec righe colonne
livello: base

```rust
let mut griglia = vec![vec![0; 3]; 2];
griglia[1][2] = 7;
println!("{griglia:?}");
println!("{}", griglia[1][2]);
```

```uscita
[[0, 0, 0], [0, 0, 7]]
7
```

## Modificare tutti gli elementi con iter_mut {#vec-iter-mut}
sintassi: for x in vettore.iter_mut() { *x … }
cosa: `iter_mut` presta ogni elemento in modo modificabile. Per cambiare il valore si passa dal riferimento con `*`.
cerca: iter_mut modificare ogni elemento mutabile ciclo aggiornare tutti dereferenziare
livello: base

```rust
let mut v = vec![1, 2, 3];
for n in v.iter_mut() {
    *n *= 2;
}
println!("{v:?}");
```

```uscita
[2, 4, 6]
```

## Cercare in un elenco ordinato {#vec-binary-search}
sintassi: elenco.binary_search(&valore)
cosa: Cerca in un elenco già ordinato dimezzando ogni volta l’intervallo. Restituisce `Ok(posizione)` se trova il valore, `Err(posizione)` dove andrebbe inserito.
cerca: binary_search ricerca binaria dicotomica ordinato posizione inserimento logaritmica
livello: medio

```rust
let v = [1, 3, 5, 7, 9];
println!("{:?} {:?}", v.binary_search(&7), v.binary_search(&4));
```

```uscita
Ok(3) Err(2)
```

## Raccogliere un iteratore in una collezione {#iter-collect}
sintassi: iteratore.collect::<Collezione>()
cosa: `collect` trasforma un iteratore in `Vec`, `HashSet`, `HashMap`, `String` e altro: il tipo di arrivo si indica con l’annotazione o con il turbofish.
cerca: collect raccogliere iteratore vec hashset hashmap string convertire trasformare in
livello: base

```rust
use std::collections::HashSet;

let parole = vec!["uno", "due", "uno"];
let unici: HashSet<&str> = parole.iter().copied().collect();
let testo: String = parole.iter().map(|p| p.len().to_string()).collect();
let lunghezze: Vec<usize> = parole.iter().map(|p| p.len()).collect();
println!("{} {testo} {lunghezze:?}", unici.len());
```

```uscita
2 333 [3, 3, 3]
```

## Raggruppare gli elementi per un criterio {#vec-raggruppa}
sintassi: mappa.entry(chiave).or_default().push(elemento)
cosa: Si scorre l’elenco e per ogni elemento si aggiunge il valore al vettore della sua chiave. `BTreeMap` stampa i gruppi in ordine.
cerca: raggruppare group by gruppi chiave categoria btreemap entry or_default
concetto: lista.raggruppa
livello: medio

```rust
use std::collections::BTreeMap;

let contatti = [("Anna", "Roma"), ("Marco", "Milano"), ("Davide", "Roma")];
let mut per_citta: BTreeMap<&str, Vec<&str>> = BTreeMap::new();
for (nome, citta) in contatti {
    per_citta.entry(citta).or_default().push(nome);
}
println!("{per_citta:?}");
```

```uscita
{"Milano": ["Marco"], "Roma": ["Anna", "Davide"]}
```

## Usare una coda con inserimento ai due capi {#vecdeque-base}
sintassi: VecDeque::new() · push_front · push_back · pop_front
cosa: `VecDeque` aggiunge e toglie in modo veloce sia all’inizio sia in fondo: è la scelta giusta per code e finestre scorrevoli.
cerca: vecdeque coda deque queue push_front pop_front doppia estremità fifo
concetto: lista.aggiungi-inizio
livello: medio

```rust
use std::collections::VecDeque;

let mut coda = VecDeque::new();
coda.push_back(2);
coda.push_back(3);
coda.push_front(1);
println!("{coda:?}");
println!("{:?} {:?}", coda.pop_front(), coda.pop_back());
```

```uscita
[1, 2, 3]
Some(1) Some(3)
```

## Creare una mappa {#map-crea}
sintassi: HashMap::new() · HashMap::from([(chiave, valore), …])
cosa: `HashMap` associa chiavi a valori. Si trova in `std::collections`: va importato con `use`. L’ordine di iterazione non è definito.
cerca: hashmap dizionario mappa dict chiave valore creare new from collections
concetto: mappa.crea
livello: base

```rust
use std::collections::HashMap;

let mut telefoni = HashMap::new();
telefoni.insert("Anna", "333 000 0101");
telefoni.insert("Marco", "333 000 0102");
println!("{}", telefoni.len());
```

```uscita
2
```

## Aggiungere o cambiare una voce {#map-insert}
sintassi: mappa.insert(chiave, valore)
cosa: Inserisce la coppia. Se la chiave esisteva già sostituisce il valore e restituisce quello vecchio come `Some`; altrimenti restituisce `None`.
cerca: insert aggiungere inserire modificare sovrascrivere voce chiave valore put
concetto: mappa.scrivi
livello: base

```rust
use std::collections::HashMap;

let mut eta = HashMap::new();
eta.insert("Anna", 33);
let vecchio = eta.insert("Anna", 34);
println!("{vecchio:?} {:?}", eta.get("Anna"));
```

```uscita
Some(33) Some(34)
```

## Leggere un valore dalla mappa {#map-get}
sintassi: mappa.get(&chiave) · mappa[&chiave]
cosa: `get` restituisce `Some(&valore)` o `None`. L’indicizzazione `mappa[chiave]` restituisce il valore ma va in panic se la chiave manca.
cerca: get leggere valore chiave mappa lookup accesso option indicizzazione
concetto: mappa.leggi
livello: base

```rust
use std::collections::HashMap;

let telefoni = HashMap::from([("Anna", "333 000 0101")]);
println!("{:?}", telefoni.get("Anna"));
println!("{:?}", telefoni.get("Zoe"));
println!("{}", telefoni["Anna"]);
```

```uscita
Some("333 000 0101")
None
333 000 0101
```

## Leggere con un valore di riserva {#map-get-riserva}
sintassi: mappa.get(&chiave).copied().unwrap_or(riserva)
cosa: Se la chiave manca si usa un valore predefinito. `copied()` (o `cloned()`) toglie il riferimento prima di `unwrap_or`.
cerca: valore predefinito default get unwrap_or chiave mancante riserva fallback
concetto: mappa.leggi-riserva
livello: base

```rust
use std::collections::HashMap;

let telefoni = HashMap::from([("Anna", "333 000 0101")]);
let numero = telefoni.get("Zoe").copied().unwrap_or("sconosciuto");
println!("{numero}");
```

```uscita
sconosciuto
```

## Verificare se esiste una chiave {#map-contains-key}
sintassi: mappa.contains_key(&chiave)
cosa: Vero se la chiave è presente nella mappa, indipendentemente dal valore.
cerca: contains_key esiste chiave presente verificare has key mappa
concetto: mappa.contiene-chiave
livello: base

```rust
use std::collections::HashMap;

let telefoni = HashMap::from([("Anna", "333 000 0101")]);
println!("{}", telefoni.contains_key("Anna"));
println!("{}", telefoni.contains_key("Zoe"));
```

```uscita
true
false
```

## Rimuovere una voce dalla mappa {#map-remove}
sintassi: mappa.remove(&chiave)
cosa: Toglie la voce e restituisce il valore come `Some`, oppure `None` se la chiave non c’era.
cerca: remove rimuovere eliminare cancellare chiave voce mappa delete
concetto: mappa.rimuovi
livello: base

```rust
use std::collections::HashMap;

let mut m = HashMap::from([("a", 1), ("b", 2)]);
println!("{:?} {:?}", m.remove("a"), m.remove("z"));
println!("{}", m.len());
```

```uscita
Some(1) None
1
```

## Scorrere chiavi e valori {#map-scorri}
sintassi: for (chiave, valore) in &mappa { … }
cosa: Il ciclo restituisce le coppie in ordine non definito, che può cambiare a ogni esecuzione. Per un ordine stabile si raccolgono le coppie in un vettore e si ordina, o si usa `BTreeMap`.
cerca: iterare scorrere mappa coppie chiave valore for iter ordine hashmap
concetto: mappa.scorri
livello: base

```rust
use std::collections::HashMap;

let m = HashMap::from([("Anna", 34), ("Marco", 41)]);
let mut coppie: Vec<_> = m.iter().collect();
coppie.sort();
for (nome, eta) in coppie {
    println!("{nome}: {eta}");
}
```

```uscita
Anna: 34
Marco: 41
```

## Elencare le chiavi {#map-chiavi}
sintassi: mappa.keys()
cosa: Restituisce un iteratore sulle chiavi. Per usarle più volte si raccolgono in un vettore con `collect`.
cerca: keys chiavi elencare mappa lista chiavi collect
concetto: mappa.chiavi
livello: base

```rust
use std::collections::HashMap;

let m = HashMap::from([("Anna", 34), ("Marco", 41)]);
let mut chiavi: Vec<_> = m.keys().collect();
chiavi.sort();
println!("{chiavi:?}");
```

```uscita
["Anna", "Marco"]
```

## Elencare i valori {#map-valori}
sintassi: mappa.values() · mappa.values_mut()
cosa: Restituisce un iteratore sui valori. Con `values_mut` si possono anche modificare.
cerca: values valori elencare mappa sum totale values_mut iteratore
concetto: mappa.valori
livello: base

```rust
use std::collections::HashMap;

let m = HashMap::from([("Anna", 34), ("Marco", 41)]);
let totale: i32 = m.values().sum();
println!("{totale}");
```

```uscita
75
```

## Contare le occorrenze con entry {#map-entry}
sintassi: *mappa.entry(chiave).or_insert(0) += 1
cosa: `entry` cerca la chiave una sola volta: `or_insert(0)` la crea con 0 se manca e restituisce un riferimento modificabile al valore, che si incrementa con `*`.
cerca: entry or_insert contare occorrenze frequenza conteggio contatore istogramma counter
concetto: mappa.conta
livello: medio

```rust
use std::collections::HashMap;

let parole = ["sole", "luna", "sole", "stella", "sole"];
let mut conteggio = HashMap::new();
for parola in parole {
    *conteggio.entry(parola).or_insert(0) += 1;
}
println!("{} {}", conteggio["sole"], conteggio["luna"]);
```

```uscita
3 1
```

## Creare o aggiornare una voce con entry {#map-entry-default}
sintassi: mappa.entry(k).or_default() · .and_modify(|v| …).or_insert(valore)
cosa: `or_default` crea il valore predefinito del tipo (un vettore vuoto, uno zero…). `and_modify` agisce solo se la chiave c’era già, `or_insert_with` solo se mancava.
cerca: entry or_default and_modify or_insert_with aggiornare creare voce upsert gruppi
livello: medio

```rust
use std::collections::HashMap;

let mut gruppi: HashMap<&str, Vec<&str>> = HashMap::new();
gruppi.entry("Amici").or_default().push("Giulia");
gruppi.entry("Amici").or_default().push("Sara");
gruppi
    .entry("Lavoro")
    .and_modify(|v| v.push("Luca"))
    .or_insert_with(|| vec!["Marco"]);
println!("{:?} {:?}", gruppi["Amici"], gruppi["Lavoro"]);
```

```uscita
["Giulia", "Sara"] ["Marco"]
```

## Creare una mappa da coppie {#map-da-coppie}
sintassi: HashMap::from([(k, v), …]) · iteratore.collect::<HashMap<_, _>>()
cosa: `from` crea la mappa da un array di coppie. `collect` fa lo stesso partendo da un iteratore, per esempio dallo `zip` di due elenchi.
cerca: from collect coppie zip creare mappa da array liste tuple costruire
concetto: mappa.da-coppie
livello: base

```rust
use std::collections::HashMap;

let nomi = ["Anna", "Marco"];
let eta = [34, 41];
let da_array = HashMap::from([("Anna", 34), ("Marco", 41)]);
let da_zip: HashMap<&str, i32> = nomi.into_iter().zip(eta).collect();
println!("{}", da_array == da_zip);
```

```uscita
true
```

## Unire due mappe {#map-extend}
sintassi: mappa.extend(altra)
cosa: Aggiunge tutte le coppie dell’altra mappa. Se una chiave è in entrambe vince il valore dell’ultima mappa.
cerca: extend unire merge fondere due mappe combinare sovrascrivere chiavi
concetto: mappa.unisci
livello: base

```rust
use std::collections::HashMap;

let mut a = HashMap::from([("x", 1), ("y", 2)]);
let b = HashMap::from([("y", 20), ("z", 30)]);
a.extend(b);
let mut coppie: Vec<_> = a.into_iter().collect();
coppie.sort();
println!("{coppie:?}");
```

```uscita
[("x", 1), ("y", 20), ("z", 30)]
```

## Usare una mappa con le chiavi ordinate {#btreemap-base}
sintassi: BTreeMap::new()
cosa: `BTreeMap` ha la stessa interfaccia di `HashMap` ma mantiene le chiavi in ordine: l’iterazione e la stampa sono prevedibili, ma l’accesso è un po’ più lento.
cerca: btreemap mappa ordinata chiavi ordinate sorted map ordine alfabetico
concetto: mappa.ordinata
livello: base

```rust
use std::collections::BTreeMap;

let mut m = BTreeMap::new();
m.insert("Marco", 41);
m.insert("Anna", 34);
m.insert("Giulia", 26);
println!("{m:?}");
println!("{:?}", m.first_key_value());
```

```uscita
{"Anna": 34, "Giulia": 26, "Marco": 41}
Some(("Anna", 34))
```

## Creare un insieme {#set-crea}
sintassi: HashSet::new() · HashSet::from([a, b, c])
cosa: `HashSet` contiene valori senza ripetizioni. I doppioni scritti nell’array iniziale vengono scartati.
cerca: hashset insieme set unici senza ripetizioni creare collections
concetto: insieme.crea
livello: base

```rust
use std::collections::HashSet;

let amici: HashSet<&str> = HashSet::from(["Giulia", "Sara", "Giulia"]);
println!("{}", amici.len());
```

```uscita
2
```

## Verificare l’appartenenza a un insieme {#set-contains}
sintassi: insieme.contains(&valore)
cosa: Vero se il valore è nell’insieme. È molto più veloce di `contains` su un vettore.
cerca: contains appartenenza membro in presente insieme set verificare
concetto: insieme.contiene
livello: base

```rust
use std::collections::HashSet;

let amici = HashSet::from(["Giulia", "Sara"]);
println!("{} {}", amici.contains("Sara"), amici.contains("Marco"));
```

```uscita
true false
```

## Aggiungere a un insieme {#set-insert}
sintassi: insieme.insert(valore)
cosa: Aggiunge il valore e restituisce `true`. Se c’era già non cambia niente e restituisce `false`.
cerca: insert aggiungere insieme set inserire nuovo elemento bool
concetto: insieme.aggiungi
livello: base

```rust
use std::collections::HashSet;

let mut s = HashSet::new();
println!("{} {}", s.insert(5), s.insert(5));
println!("{}", s.len());
```

```uscita
true false
1
```

## Rimuovere da un insieme {#set-remove}
sintassi: insieme.remove(&valore)
cosa: Toglie il valore e restituisce `true` se c’era, `false` altrimenti.
cerca: remove rimuovere togliere insieme set eliminare valore
concetto: insieme.rimuovi
livello: base

```rust
use std::collections::HashSet;

let mut s = HashSet::from([1, 2, 3]);
println!("{} {}", s.remove(&2), s.remove(&2));
println!("{}", s.len());
```

```uscita
true false
2
```

## Unire due insiemi {#set-unione}
sintassi: a.union(&b)
cosa: Restituisce un iteratore sugli elementi presenti in almeno uno dei due insiemi. L’ordine non è definito: ordina prima di stampare.
cerca: union unione insiemi unire combinare set tutti elementi
concetto: insieme.unione
livello: base

```rust
use std::collections::HashSet;

let a = HashSet::from([1, 2, 3]);
let b = HashSet::from([2, 3, 4]);
let mut unione: Vec<_> = a.union(&b).collect();
unione.sort();
println!("{unione:?}");
```

```uscita
[1, 2, 3, 4]
```

## Trovare gli elementi in comune tra due insiemi {#set-intersezione}
sintassi: a.intersection(&b)
cosa: Restituisce un iteratore sugli elementi presenti in entrambi gli insiemi.
cerca: intersection intersezione comuni insiemi set elementi condivisi
concetto: insieme.intersezione
livello: base

```rust
use std::collections::HashSet;

let a = HashSet::from([1, 2, 3]);
let b = HashSet::from([2, 3, 4]);
let mut comuni: Vec<_> = a.intersection(&b).collect();
comuni.sort();
println!("{comuni:?}");
```

```uscita
[2, 3]
```

## Trovare gli elementi presenti solo in un insieme {#set-differenza}
sintassi: a.difference(&b)
cosa: Restituisce gli elementi di `a` che non sono in `b`. L’operazione non è simmetrica: `symmetric_difference` dà quelli presenti in uno solo dei due.
cerca: difference differenza insiemi set sottrazione symmetric_difference solo in
concetto: insieme.differenza
livello: base

```rust
use std::collections::HashSet;

let a = HashSet::from([1, 2, 3]);
let b = HashSet::from([2, 3, 4]);
let mut solo_a: Vec<_> = a.difference(&b).collect();
solo_a.sort();
println!("{solo_a:?}");
```

```uscita
[1]
```
