---
argomento: smart-pointer
titolo: Smart pointer
intro: Box, Rc, RefCell, Rc con RefCell, Weak, Cell, Cow e il trait Deref: i puntatori che possiedono i dati e gestiscono la memoria da soli.
---

## Mettere un valore sull’heap con Box {#box-valore}
sintassi: Box::new(valore) · *scatola
cosa: `Box<T>` sposta un valore sull’heap e ne è l’unico proprietario; con `*` si legge il contenuto e il valore viene liberato quando il `Box` esce dall’ambito.
cerca: Box new heap puntatore intelligente deref allocazione smart pointer scatola unique_ptr proprietario
concetto: oggetto.puntatore-proprietario
livello: base
vedi: rust.box-ricorsivo, rust.deref-implementa

Per un `i32` il `Box` non serve: si usa per dati molto grandi da spostare senza copiarli, per tipi ricorsivi e per i `dyn Trait`.

```rust
let numero = Box::new(42);
println!("{}", *numero + 1);
let grande = Box::new([0u8; 1000]);
println!("{}", grande.len());
```

```uscita
43
1000
```

## Definire un tipo ricorsivo con Box {#box-ricorsivo}
sintassi: enum Lista { Nodo(i32, Box<Lista>), Fine }
cosa: Un tipo che contiene se stesso avrebbe dimensione infinita: con un `Box` il campo ricorsivo è un puntatore di dimensione nota e il compilatore accetta la definizione.
cerca: tipo ricorsivo enum lista collegata albero Box recursive type infinite size E0072
livello: medio
vedi: rust.box-valore

Senza `Box` l’errore è «recursive type has infinite size» (E0072).

```rust
enum Lista {
    Nodo(i32, Box<Lista>),
    Fine,
}
use Lista::{Fine, Nodo};
fn somma(l: &Lista) -> i32 {
    match l {
        Nodo(v, resto) => v + somma(resto),
        Fine => 0,
    }
}
fn main() {
    let l = Nodo(1, Box::new(Nodo(2, Box::new(Fine))));
    println!("{}", somma(&l));
}
```

```uscita
3
```

## Condividere un valore con Rc {#rc-condiviso}
sintassi: Rc::new(valore) · Rc::clone(&rc) · Rc::strong_count(&rc)
cosa: `Rc` è un puntatore con conteggio dei riferimenti: ogni `Rc::clone` aggiunge un proprietario senza copiare i dati; il valore si libera quando l’ultimo `Rc` sparisce.
cerca: Rc clone strong_count reference counting condiviso proprietari thread-safe shared_ptr E0277
concetto: oggetto.conteggio-riferimenti
livello: medio
vedi: rust.rc-refcell, rust.thread-arc-mutex

`Rc` vale per un thread solo; tra thread si usa `Arc`. Il contenuto di un `Rc` è in sola lettura.

```rust
use std::rc::Rc;

let nome = Rc::new(String::from("Anna"));
let a = Rc::clone(&nome);
println!("{}", Rc::strong_count(&nome));
{
    let _b = Rc::clone(&nome);
    println!("{}", Rc::strong_count(&nome));
}
println!("{} {a}", Rc::strong_count(&nome));
```

```uscita
2
3
2 Anna
```

## Modificare un valore da un riferimento con RefCell {#refcell-mutabilita}
sintassi: RefCell::new(valore) · cella.borrow() · cella.borrow_mut()
cosa: `RefCell` sposta i controlli del borrow checker da compilazione a esecuzione («mutabilità interna»): puoi modificare il contenuto anche avendo solo un riferimento `&`.
cerca: RefCell borrow borrow_mut mutabilità interna interior mutability runtime check
livello: medio
vedi: rust.refcell-errore-runtime, rust.cell-contatore

Le regole sono le stesse (molti lettori o uno scrittore), ma una violazione provoca un panico invece di un errore del compilatore.

```rust
use std::cell::RefCell;

let lista = RefCell::new(vec![1, 2]);
lista.borrow_mut().push(3);
println!("{:?} {}", lista.borrow(), lista.borrow().len());
```

```uscita
[1, 2, 3] 3
```

## Capire il panico «already borrowed» {#refcell-errore-runtime}
sintassi: BorrowMutError · try_borrow_mut()
cosa: Chiedere `borrow_mut()` mentre un altro `borrow()` è ancora attivo manda il programma in panico: l’errore compare a runtime. `try_borrow_mut()` restituisce invece un `Result`.
cerca: RefCell already borrowed BorrowMutError panic try_borrow_mut doppio prestito runtime
livello: medio
atteso: errore
vedi: rust.refcell-mutabilita

Le guardie `Ref` e `RefMut` si rilasciano a fine ambito: tienile vive il meno possibile.

```rust
use std::cell::RefCell;

let cella = RefCell::new(5);
let _lettura = cella.borrow();
let _scrittura = cella.borrow_mut();
println!("non arrivo qui");
```

```uscita
already borrowed
```

## Condividere e modificare con Rc e RefCell {#rc-refcell}
sintassi: Rc<RefCell<T>>
cosa: Unendo `Rc` (più proprietari) e `RefCell` (modifica da un riferimento) più parti del programma possono leggere e scrivere lo stesso dato, in un thread solo.
cerca: Rc RefCell condiviso mutabile grafo albero più proprietari modificare stato condiviso
livello: avanzato
vedi: rust.rc-condiviso, rust.refcell-mutabilita

Tra thread la combinazione è `Arc<Mutex<T>>`.

```rust
use std::cell::RefCell;
use std::rc::Rc;

let carrello = Rc::new(RefCell::new(Vec::new()));
let altro = Rc::clone(&carrello);
carrello.borrow_mut().push("pane");
altro.borrow_mut().push("latte");
println!("{:?}", carrello.borrow());
```

```uscita
["pane", "latte"]
```

## Evitare i cicli tra Rc con Weak {#weak-genitore}
sintassi: Rc::downgrade(&rc) · weak.upgrade()
cosa: `Weak` è un riferimento che non tiene vivo il valore: `upgrade()` restituisce `Some(Rc)` finché esiste. Serve per i collegamenti all’indietro (figlio verso genitore) senza cicli che non si liberano.
cerca: Weak downgrade upgrade ciclo di riferimenti memory leak albero genitore weak_count
livello: avanzato
vedi: rust.rc-refcell

Due `Rc` che si puntano a vicenda non vengono mai liberati: uno dei due versi deve essere `Weak`.

```rust
use std::cell::RefCell;
use std::rc::{Rc, Weak};

struct Nodo {
    nome: String,
    genitore: RefCell<Weak<Nodo>>,
}
let radice = Rc::new(Nodo { nome: "radice".into(), genitore: RefCell::new(Weak::new()) });
let figlio = Rc::new(Nodo { nome: "figlio".into(), genitore: RefCell::new(Weak::new()) });
*figlio.genitore.borrow_mut() = Rc::downgrade(&radice);
println!("{:?}", figlio.genitore.borrow().upgrade().map(|g| g.nome.clone()));
println!("{} {}", Rc::strong_count(&radice), Rc::weak_count(&radice));
```

```uscita
Some("radice")
1 1
```

## Copiare solo quando serve con Cow {#cow-str}
sintassi: Cow::Borrowed(&dato) · Cow::Owned(dato)
cosa: `Cow` (clone on write) contiene o un riferimento o un valore posseduto: una funzione restituisce il testo originale se non deve cambiarlo e alloca una `String` solo quando lo modifica.
cerca: Cow clone on write Borrowed Owned std::borrow evitare allocazioni str String
livello: avanzato
vedi: rust.box-valore

`into_owned()` ricava sempre una `String` posseduta, clonando solo se il `Cow` era `Borrowed`.

```rust
use std::borrow::Cow;

fn senza_spazi(testo: &str) -> Cow<'_, str> {
    if testo.contains(' ') {
        Cow::Owned(testo.replace(' ', "_"))
    } else {
        Cow::Borrowed(testo)
    }
}
println!("{}", senza_spazi("ciao"));
println!("{}", senza_spazi("ciao mondo"));
println!("{}", matches!(senza_spazi("ciao"), Cow::Borrowed(_)));
```

```uscita
ciao
ciao_mondo
true
```

## Modificare valori semplici con Cell {#cell-contatore}
sintassi: Cell::new(valore) · cella.get() · cella.set(nuovo)
cosa: `Cell` permette di cambiare un valore `Copy` (numeri, `bool`) da un riferimento condiviso, senza prestiti: `get` ne legge una copia e `set` lo sostituisce.
cerca: Cell get set mutabilità interna contatore Copy closure condivisa senza mut
livello: avanzato
vedi: rust.refcell-mutabilita

È più semplice e veloce di `RefCell`, ma non permette di prendere un riferimento al contenuto.

```rust
use std::cell::Cell;

let contatore = Cell::new(0);
let incrementa = || contatore.set(contatore.get() + 1);
incrementa();
incrementa();
println!("{}", contatore.get());
```

```uscita
2
```

## Creare un puntatore proprio con Deref {#deref-implementa}
sintassi: impl Deref for Tipo { type Target = T; fn deref(&self) -> &T }
cosa: Implementando `Deref` il tuo tipo si comporta come un riferimento: `*valore` restituisce il contenuto e i metodi del contenuto si chiamano direttamente (deref coercion).
cerca: Deref DerefMut deref coercion Target newtype puntatore proprio * operatore
livello: avanzato
vedi: rust.box-valore

Usa `Deref` solo per tipi che sono davvero puntatori: per tutto il resto una funzione di accesso è più chiara.

```rust
use std::ops::Deref;

struct Scatola<T>(T);
impl<T> Deref for Scatola<T> {
    type Target = T;
    fn deref(&self) -> &T {
        &self.0
    }
}
let s = Scatola(String::from("ciao"));
println!("{} {}", s.len(), *s);
```

```uscita
4 ciao
```
