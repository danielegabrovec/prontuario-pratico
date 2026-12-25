---
argomento: mag-tipi
titolo: Magazzino · Tipi generici, trait e funzioni
intro: Laboratorio Rust del magazzino. Scarica il progetto Cargo per trovare il codice nel suo contesto e ripetere le verifiche.
---

## Restituire il primo elemento di qualsiasi tipo {#mag-generico}
sintassi: Option
cosa: Scrivi una funzione generica che accetta una slice e restituisce un riferimento facoltativo.
cerca: rust rust magazzino generics tipo generico slice
livello: medio
prova: esegui

Il compilatore deduce il tipo T dalla slice passata. Non è necessario richiedere Clone.

```rust
pub(super) fn generico(s: &mut Scorta) -> String {
    fn primo<T>(v: &[T]) -> Option<&T> {
        v.first()
    }
    primo(&s.righe).map_or_else(|| "Nessun prodotto".into(), |p| p.nome.clone())
}
```

```uscita
Quaderno
```

## Descrivere un prodotto con un trait {#mag-trait}
sintassi: Display
cosa: Definisci un comportamento che può essere implementato da tipi diversi.
cerca: rust rust magazzino trait impl metodo self
livello: medio
prova: esegui

Il metodo etichetta prende in prestito il prodotto. Il risultato è una nuova stringa indipendente.

```rust
pub(super) fn esempio_trait(s: &mut Scorta) -> String {
    trait Etichetta {
        fn etichetta(&self) -> String;
    }
    impl Etichetta for Prodotto {
        fn etichetta(&self) -> String {
            format!("{} · {}", self.id, self.nome)
        }
    }
    s.righe.first().map_or_else(|| "Vuoto".into(), Etichetta::etichetta)
}
```

```uscita
1 · Quaderno
```

## Usare un parametro con vincolo Display {#mag-vincolo}
sintassi: Display
cosa: Crea una funzione che accetta qualunque valore stampabile e lo circonda con parentesi.
cerca: rust rust magazzino display trait bound generic format
livello: medio
prova: esegui

Display è il vincolo necessario per usare il segnaposto senza il formato di debug.

```rust
pub(super) fn vincolo(s: &mut Scorta) -> String {
    fn indica<T: std::fmt::Display>(dato: T) -> String {
        format!("[{dato}]")
    }
    indica(s.righe.len())
}
```

```uscita
[3]
```

## Catturare una soglia in una closure {#mag-chiusura}
sintassi: Fn
cosa: Usa una variabile già disponibile per costruire un predicato da applicare a tutte le righe.
cerca: rust rust magazzino closure catturare soglia filter
livello: medio
prova: esegui

La closure legge la soglia senza modificarla. Cambia il valore da 3 a 1 e confronta il conteggio.

```rust
pub(super) fn chiusura(s: &mut Scorta) -> String {
    let soglia = 3;
    let da_ordinare = |p: &&Prodotto| p.pezzi < soglia;
    s.righe.iter().filter(da_ordinare).count().to_string()
}
```

```uscita
2
```

## Passare un criterio come argomento {#mag-funzione}
sintassi: Fn
cosa: Ricevi una funzione o una closure per scegliere il valore da sommare.
cerca: rust rust magazzino funzione ordine superiore fn map somma
livello: medio
prova: esegui

Prova a passare il prezzo invece dei pezzi. Il vincolo Fn consente di richiamare più volte la funzione senza modificarla.

```rust
pub(super) fn funzione(s: &mut Scorta) -> String {
    fn somma(v: &[Prodotto], leggi: impl Fn(&Prodotto) -> i64) -> i128 {
        v.iter().map(|p| i128::from(leggi(p))).sum()
    }
    somma(&s.righe, |p| p.pezzi).to_string()
}
```

```uscita
6
```

## Rappresentare lo stato con un enum {#mag-enum}
sintassi: Option
cosa: Distingui un prodotto assente da uno esaurito e da uno con pezzi disponibili.
cerca: rust rust magazzino enum match variante stato
livello: medio
prova: esegui

Le varianti rendono espliciti i tre esiti della ricerca. match obbliga a gestire ciascuno di essi.

```rust
enum Stato {
    Assente,
    Esaurito,
    Disponibile(i64),
}
let stato = match s.righe.iter().find(|p| p.id == 3) {
    None => Stato::Assente,
    Some(p) if p.pezzi == 0 => Stato::Esaurito,
    Some(p) => Stato::Disponibile(p.pezzi),
};
match stato {
    Stato::Assente => "Assente".into(),
    Stato::Esaurito => "Esaurito".into(),
    Stato::Disponibile(n) => format!("{n} pezzi"),
}
```

```uscita
Esaurito
```

## Creare un indice per codice con HashMap {#mag-mappa}
sintassi: hash_map::HashMap
cosa: Trasforma una sequenza di righe in coppie di codice e nome, poi cerca una chiave.
cerca: rust rust magazzino hashmap collect dizionario codice
livello: medio
prova: esegui

A parità di chiave una riga sostituisce la precedente. Il laboratorio usa identificatori unici.

```rust
pub(super) fn mappa(s: &mut Scorta) -> String {
    use std::collections::HashMap;
    let indice: HashMap<_, _> = s.righe.iter().map(|p| (p.id, p.nome.as_str())).collect();
    indice.get(&2).copied().unwrap_or("Assente").to_owned()
}
```

```uscita
Penna
```

## Verificare codici unici con HashSet {#mag-insieme}
sintassi: hash_set::HashSet
cosa: Inserisci i codici in un insieme e interrompi la verifica al primo doppione.
cerca: rust rust magazzino hashset doppioni insert all unicità
livello: medio
prova: esegui

insert restituisce false se l’elemento era già presente. L’insieme è locale a una singola esecuzione.

```rust
pub(super) fn insieme(s: &mut Scorta) -> String {
    use std::collections::HashSet;
    let mut visti = HashSet::new();
    let unici = s.righe.iter().all(|p| visti.insert(p.id));
    if unici { "Codici unici".into() } else { "Duplicato".into() }
}
```

```uscita
Codici unici
```
