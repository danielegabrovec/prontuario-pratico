---
argomento: mag-iteratori
titolo: Magazzino · Filtri, conteggi e ordinamenti
intro: Laboratorio Rust del magazzino. Scarica il progetto Cargo per trovare il codice nel suo contesto e ripetere le verifiche.
---

## Filtrare i prodotti disponibili {#mag-disponibili}
sintassi: Iterator::filter
cosa: Seleziona le righe con almeno un pezzo e raccogli i nomi senza modificarne l’ordine.
cerca: rust rust magazzino iter filter map disponibile scorta
livello: medio
prova: esegui

filter riceve un riferimento all’elemento dell’iteratore. Il vettore finale contiene riferimenti ai nomi.

```rust
pub(super) fn disponibili(s: &mut Scorta) -> String {
    let nomi: Vec<_> = s.righe.iter().filter(|p| p.pezzi > 0).map(|p| p.nome.as_str()).collect();
    nomi.join(", ")
}
```

```uscita
Quaderno, Penna
```

## Trovare il primo prodotto esaurito {#mag-esauriti}
sintassi: Iterator::find
cosa: Ferma la scansione alla prima quantità nulla e mostra il nome corrispondente.
cerca: rust rust magazzino find filtro esaurito zero
livello: medio
prova: esegui

find evita di costruire un elenco temporaneo quando interessa soltanto il primo risultato.

```rust
pub(super) fn esauriti(s: &mut Scorta) -> String {
    s.righe.iter().find(|p| p.pezzi == 0).map_or_else(|| "Nessun esaurito".into(), |p| p.nome.clone())
}
```

```uscita
Gomma
```

## Sommare le quantità con un iteratore {#mag-quantita}
sintassi: Iterator::sum
cosa: Somma il numero di pezzi di tutti i prodotti convertendo ogni quantità in un tipo più ampio.
cerca: rust rust magazzino sum quantità somma pezzi
livello: medio
prova: esegui

Il numero di articoli distinti è diverso dal numero totale di pezzi. Il campione ha tre righe e sei unità.

```rust
pub(super) fn quantita(s: &mut Scorta) -> String {
    let n: i128 = s.righe.iter().map(|p| i128::from(p.pezzi)).sum();
    n.to_string()
}
```

```uscita
6
```

## Calcolare il valore totale del magazzino {#mag-valore}
sintassi: Iterator::map
cosa: Moltiplica quantità e prezzo in centesimi per ogni riga e formatta il totale una sola volta.
cerca: rust rust magazzino valore totale euro importo centesimi
livello: medio
prova: esegui

Il Quaderno vale 1.000 centesimi e le penne 240. Il prodotto esaurito contribuisce con zero.

```rust
pub(super) fn valore(s: &mut Scorta) -> String {
    let totale = s.righe.iter().map(Prodotto::importo).sum();
    euro(totale)
}
```

```uscita
12,40 EUR
```

## Ordinare per nome senza perdere i dati {#mag-ordine}
sintassi: Vec::sort_by
cosa: Ordina le righe in memoria in base al nome e rileggi i valori nel nuovo ordine.
cerca: rust rust magazzino sort_by ordinamento alfabetico vettore
livello: medio
prova: esegui

L’ordinamento delle stringhe segue la loro rappresentazione e non le regole alfabetiche di una lingua specifica.

```rust
pub(super) fn ordine(s: &mut Scorta) -> String {
    s.righe.sort_by(|a, b| a.nome.cmp(&b.nome));
    s.righe.iter().map(|p| p.nome.as_str()).collect::<Vec<_>>().join(", ")
}
```

```uscita
Gomma, Penna, Quaderno
```

## Trovare la riga di valore maggiore {#mag-massimo}
sintassi: Iterator::max_by_key
cosa: Confronta le righe in base all’importo totale e restituisci il prodotto che vale di più.
cerca: rust rust magazzino max_by_key massimo importo valore
livello: medio
prova: esegui

Il prezzo unitario non determina il totale perché la quantità può cambiare. max_by_key sceglie l’ultimo elemento a parità di chiave.

```rust
pub(super) fn massimo(s: &mut Scorta) -> String {
    s.righe.iter().max_by_key(|p| p.importo()).map_or_else(|| "Nessun prodotto".into(), |p| p.nome.clone())
}
```

```uscita
Quaderno
```

## Estrarre la seconda pagina di risultati {#mag-pagine}
sintassi: Iterator::skip
cosa: Salta i primi due prodotti e seleziona fino a due righe successive.
cerca: rust rust magazzino skip take paginazione elenco
livello: medio
prova: esegui

La seconda pagina del campione ha una riga. L’ordine deve essere stabile prima di applicare skip e take.

```rust
pub(super) fn pagine(s: &mut Scorta) -> String {
    let pagina = s.righe.iter().skip(2).take(2);
    pagina.map(|p| p.nome.as_str()).collect::<Vec<_>>().join(", ")
}
```

```uscita
Gomma
```

## Raggruppare le righe per disponibilità {#mag-gruppi}
sintassi: Iterator::partition
cosa: Partiziona le righe in due vettori di riferimenti con una sola scansione.
cerca: rust rust magazzino partition raggruppare separare elementi
livello: medio
prova: esegui

Se servono solo i conteggi puoi evitare i vettori e usare fold con due contatori.

```rust
pub(super) fn gruppi(s: &mut Scorta) -> String {
    let (si, no): (Vec<_>, Vec<_>) = s.righe.iter().partition(|p| p.pezzi > 0);
    format!("{} disponibili, {} esauriti", si.len(), no.len())
}
```

```uscita
2 disponibili, 1 esauriti
```
