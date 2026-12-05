---
argomento: ownership
titolo: Ownership e prestiti
intro: Spostamento, copia e clone, riferimenti & e &mut con le loro regole, slice e gli errori più comuni del borrow checker.
---

## Spostare un valore a un’altra variabile {#ownership-sposta}
sintassi: let b = a;
cosa: Ogni valore ha un solo proprietario: assegnare una `String` o un `Vec` a un’altra variabile ne sposta il possesso, e la variabile di partenza non si può più usare.
cerca: move spostamento ownership proprietario possesso assegnazione heap String Vec
concetto: oggetto.sposta
livello: base
vedi: rust.ownership-sposta-errore, rust.ownership-clone

Quando il proprietario esce dall’ambito, il valore viene liberato: niente garbage collector e niente doppie liberazioni.

```rust
let a = String::from("ciao");
let b = a;
println!("{b}");
```

```uscita
ciao
```

## Capire l’errore «borrow of moved value» {#ownership-sposta-errore}
sintassi: error[E0382]: borrow of moved value
cosa: Usare una variabile dopo averla spostata è l’errore più frequente di chi comincia: il compilatore indica dove è avvenuto lo spostamento.
cerca: E0382 moved value borrow of moved value uso dopo spostamento errore compilatore
livello: base
atteso: errore
vedi: rust.ownership-clone, rust.ownership-prestito

Le soluzioni sono tre: clonare il valore, passare un riferimento, oppure non usare più la variabile spostata.

```rust
let a = String::from("ciao");
let b = a;
println!("{a} {b}");
```

```uscita
error[E0382]: borrow of moved value: `a`
```

## Copiare i tipi semplici automaticamente {#ownership-copia}
sintassi: let y = x;  // x resta valido
cosa: I tipi piccoli che vivono nello stack (numeri, `bool`, `char`, tuple di questi) implementano `Copy`: l’assegnazione li duplica e l’originale resta utilizzabile.
cerca: Copy copia i32 bool char tuple stack tipi semplici assegnazione duplicare
livello: base
vedi: rust.ownership-sposta, rust.trait-derive-copy

`String` e `Vec` non sono `Copy`: possiedono memoria sull’heap e vanno spostati o clonati.

```rust
let x = 5;
let y = x;
println!("{x} {y}");
let t = (1, 2.5, 'a', true);
let u = t;
println!("{:?} {:?}", t, u);
```

```uscita
5 5
(1, 2.5, 'a', true) (1, 2.5, 'a', true)
```

## Duplicare un valore con clone {#ownership-clone}
sintassi: let copia = originale.clone();
cosa: `clone()` crea una copia indipendente, anche dei dati sull’heap: dopo averla fatta hai due proprietari separati.
cerca: clone duplicare copia vettore Vec String copia indipendente costo deep copy
concetto: oggetto.copia-profonda
livello: base
vedi: rust.ownership-sposta, rust.trait-derive-clone

Clonare costa tempo e memoria: se ti serve solo leggere, preferisci un riferimento.

```rust
let originale = vec![1, 2, 3];
let mut copia = originale.clone();
copia.push(4);
println!("{:?}", originale);
println!("{:?}", copia);
```

```uscita
[1, 2, 3]
[1, 2, 3, 4]
```

## Passare un valore a una funzione e riaverlo {#ownership-funzione}
sintassi: fn f(testo: String) -> String
cosa: Passare una `String` per valore la sposta nella funzione, che ne diventa proprietaria; per riaverla la funzione deve restituirla.
cerca: funzione parametro valore ownership sposta restituire possesso consumare argomento
livello: base
vedi: rust.ownership-prestito

Restituire il valore per ridarlo è scomodo: di solito si preferisce prestarlo con `&`.

```rust
fn consuma(testo: String) -> usize {
    testo.len()
}
fn passa_e_ridai(testo: String) -> String {
    println!("uso {testo}");
    testo
}
let nome = String::from("Anna");
let nome = passa_e_ridai(nome);
println!("{}", consuma(nome));
```

```uscita
uso Anna
4
```

## Prestare un valore in lettura con & {#ownership-prestito}
sintassi: fn f(testo: &str) · f(&valore)
cosa: Un riferimento `&` presta il valore senza spostarlo: la funzione lo legge e il proprietario continua a usarlo.
cerca: borrow prestito riferimento & immutabile lettura reference borrowing
livello: base
vedi: rust.ownership-prestito-mut, rust.ownership-regole

Come parametro scrivi `&str` invece di `&String`: accetta sia stringhe letterali sia `String`.

```rust
fn lunghezza(testo: &str) -> usize {
    testo.len()
}
let nome = String::from("Anna");
println!("{}", lunghezza(&nome));
println!("{nome}");
```

```uscita
4
Anna
```

## Prestare un valore in modifica con &mut {#ownership-prestito-mut}
sintassi: fn f(testo: &mut String) · f(&mut valore)
cosa: Un riferimento `&mut` permette di modificare il valore preso in prestito; la variabile originale deve essere dichiarata `mut`.
cerca: &mut riferimento mutabile prestito modifica mut reference modificare parametro
livello: base
vedi: rust.ownership-regole, rust.ownership-errore-due-mut

Dentro la funzione si scrive sul valore con i metodi (`push_str`) o con `*testo = …`.

```rust
fn aggiungi_saluto(testo: &mut String) {
    testo.push_str(", benvenuta");
}
let mut nome = String::from("Anna");
aggiungi_saluto(&mut nome);
println!("{nome}");
```

```uscita
Anna, benvenuta
```

## Conoscere le regole sui prestiti {#ownership-regole}
sintassi: molti & oppure un solo &mut
cosa: In un dato momento puoi avere molti riferimenti `&` oppure uno solo `&mut`, mai insieme. Un prestito dura fino al suo ultimo utilizzo, non fino alla fine dell’ambito.
cerca: regole borrow checker NLL un solo mutabile data race prestiti
livello: medio
vedi: rust.ownership-errore-due-mut, rust.ownership-errore-mut-e-ref

La regola impedisce le corse sui dati già in compilazione: nessun lettore vede un valore mentre cambia.

```rust
let mut v = vec![1, 2, 3];
let a = &v;
let b = &v;
println!("{} {}", a.len(), b.len());
let m = &mut v;
m.push(4);
println!("{:?}", v);
```

```uscita
3 3
[1, 2, 3, 4]
```

## Capire l’errore «more than once at a time» {#ownership-errore-due-mut}
sintassi: error[E0499]: cannot borrow as mutable more than once
cosa: Due riferimenti `&mut` vivi insieme sullo stesso valore non sono ammessi: il compilatore li rifiuta anche se non c’è nessun thread.
cerca: E0499 due mutabili cannot borrow as mutable more than once
livello: medio
atteso: errore
vedi: rust.ownership-regole

Per risolvere finisci di usare il primo riferimento prima di crearne un secondo, oppure restringi l’ambito con le graffe.

```rust
let mut testo = String::from("ciao");
let a = &mut testo;
let b = &mut testo;
a.push('!');
b.push('?');
```

```uscita
error[E0499]: cannot borrow `testo` as mutable more than once at a time
```

## Capire l’errore su lettura e modifica insieme {#ownership-errore-mut-e-ref}
sintassi: error[E0502]: cannot borrow as mutable because it is also borrowed as immutable
cosa: Mentre esiste un riferimento in lettura non puoi modificare il valore: `push` potrebbe spostare il vettore in memoria e lasciare il riferimento a un indirizzo non valido.
cerca: E0502 immutable mutable borrow push vettore riferimento invalidato iteratore modificare
livello: medio
atteso: errore
vedi: rust.ownership-regole

Succede spesso modificando una collezione mentre la si scorre: raccogli prima le modifiche, poi applicale.

```rust
let mut v = vec![1, 2, 3];
let primo = &v[0];
v.push(4);
println!("{primo}");
```

```uscita
error[E0502]: cannot borrow `v` as mutable because it is also borrowed as immutable
```

## Capire l’errore «assign twice to immutable» {#ownership-errore-immutabile}
sintassi: error[E0384]: cannot assign twice to immutable variable
cosa: Le variabili sono immutabili di default: per cambiarle serve `let mut`. Lo stesso vale per `&mut`: un riferimento mutabile richiede una variabile `mut`.
cerca: E0384 E0596 immutable assign twice mut variabile immutabile modificare let mut
livello: base
atteso: errore
vedi: rust.ownership-prestito-mut

Se prendi `&mut` di una variabile non `mut` l’errore è E0596: la correzione è la stessa, aggiungere `mut`.

```rust
let x = 5;
x = 6;
println!("{x}");
```

```uscita
error[E0384]: cannot assign twice to immutable variable `x`
```

## Capire l’errore «cannot move out of index» {#ownership-errore-spostare-vec}
sintassi: error[E0507]: cannot move out of index of Vec
cosa: `v[0]` non può spostare una `String` fuori dal vettore, che resterebbe con un buco: prendi un riferimento (`&v[0]`) o una copia (`.clone()`).
cerca: E0507 cannot move out of index Vec String spostare elemento
livello: medio
atteso: errore
vedi: rust.ownership-clone, rust.ownership-prestito

Per togliere davvero l’elemento dal vettore usa `remove(0)` o `swap_remove(0)`.

```rust
let nomi = vec![String::from("Anna"), String::from("Marco")];
let primo = nomi[0];
println!("{primo}");
```

```uscita
error[E0507]: cannot move out of index of `Vec<String>`
```

## Capire perché un ciclo for consuma il vettore {#ownership-errore-ciclo}
sintassi: for x in v (consuma) · for x in &v (presta)
cosa: `for nome in nomi` chiama `into_iter()` e sposta il vettore nel ciclo; per usarlo ancora dopo scorri un riferimento: `for nome in &nomi`.
cerca: for loop into_iter moved value ciclo consuma vettore E0382 iterare riferimento
livello: base
atteso: errore
vedi: rust.ownership-sposta-errore

Per modificare gli elementi mentre scorri usa `for x in &mut v`.

```rust
let nomi = vec![String::from("Anna"), String::from("Marco")];
for nome in nomi {
    println!("{nome}");
}
println!("{}", nomi.len());
```

```uscita
error[E0382]: borrow of moved value: `nomi`
```

## Prendere una parte di un array con le slice {#ownership-slice}
sintassi: &testo[inizio..fine] · &array[inizio..fine]
cosa: Una slice è un riferimento a un pezzo contiguo di una `String` o di un array: non copia i dati. L’intervallo include l’inizio ed esclude la fine.
cerca: slice &str &[T] intervallo range fetta sottostringa porzione array riferimento
livello: base
vedi: rust.ownership-slice-funzione

Gli indici di una `&str` sono byte: tagliare in mezzo a una lettera accentata manda il programma in panico.

```rust
let testo = String::from("Anna Bianchi");
let nome = &testo[0..4];
let numeri = [10, 20, 30, 40, 50];
let meta = &numeri[1..4];
println!("{nome} {:?} {}", meta, meta.len());
```

```uscita
Anna [20, 30, 40] 3
```

## Accettare vettori e array con un parametro slice {#ownership-slice-funzione}
sintassi: fn f(valori: &[i32])
cosa: Un parametro `&[T]` accetta un vettore, un array o un pezzo di entrambi: è più flessibile di `&Vec<T>` e non sposta niente.
cerca: parametro slice &[i32] &Vec generico accettare vettore array funzione riferimento
livello: medio
vedi: rust.ownership-slice, rust.ownership-prestito

Lo stesso vale per il testo: `&str` al posto di `&String`.

```rust
fn somma(valori: &[i32]) -> i32 {
    valori.iter().sum()
}
let v = vec![1, 2, 3];
let a = [4, 5];
println!("{} {} {}", somma(&v), somma(&a), somma(&v[1..]));
```

```uscita
6 9 5
```
