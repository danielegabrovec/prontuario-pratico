---
argomento: mag-errori
titolo: Magazzino · Option, Result e validazione
intro: Laboratorio Rust del magazzino. Scarica il progetto Cargo per trovare il codice nel suo contesto e ripetere le verifiche.
---

## Cercare un codice che può mancare {#mag-trova}
sintassi: Option::map
cosa: Cerca il prodotto con codice 2 e trasforma la riga trovata in una breve descrizione.
cerca: rust rust magazzino option find map assente ricerca id
livello: medio
prova: esegui

map non viene eseguito se find restituisce None. Fornisci il messaggio alternativo con unwrap_or_else.

```rust
pub(super) fn trova(s: &mut Scorta) -> String {
    s.righe
        .iter()
        .find(|p| p.id == 2)
        .map(|p| format!("{} · {}", p.nome, p.pezzi))
        .unwrap_or_else(|| "Codice assente".to_owned())
}
```

```uscita
Penna · 2
```

## Convertire None in un errore leggibile {#mag-manca}
sintassi: Option::ok_or
cosa: Usa ok_or per passare da un prodotto facoltativo a un Result con un messaggio preciso.
cerca: rust rust magazzino ok_or errore option result
livello: medio
prova: esegui

Il codice 99 manca nei dati di esempio. Prova a sostituirlo con 1 per vedere il ramo di successo.

```rust
pub(super) fn manca(s: &mut Scorta) -> String {
    let esito = s.righe.iter().find(|p| p.id == 99).ok_or("Codice assente");
    match esito {
        Ok(p) => p.nome.clone(),
        Err(messaggio) => messaggio.into(),
    }
}
```

```uscita
Codice assente
```

## Convertire il codice di una riga {#mag-numero}
sintassi: str::parse
cosa: Converti una chiave ricevuta come testo in un intero. Scarta gli spazi prima di interpretare i caratteri.
cerca: rust rust magazzino parse trim intero errore stringa
livello: medio
prova: esegui

Il tipo i64 è indicato esplicitamente. Un testo come 2a entra nel ramo Err.

```rust
pub(super) fn numero(s: &mut Scorta) -> String {
    match " 2 ".trim().parse::<i64>() {
        Ok(id) => s.righe.iter().find(|p| p.id == id).map_or_else(|| "Assente".into(), |p| p.nome.clone()),
        Err(_) => "Codice non numerico".into(),
    }
}
```

```uscita
Penna
```

## Propagare un errore con il punto interrogativo {#mag-propaga}
sintassi: Result::map_err
cosa: Combina una conversione fallibile e una ricerca, restituendo errori diversi in un’unica funzione.
cerca: rust rust magazzino result punto interrogativo map_err propagare
livello: medio
prova: esegui

Il punto interrogativo esce dalla funzione interna al primo errore. Con dati validi ottieni la quantità.

```rust
pub(super) fn propaga(s: &mut Scorta) -> String {
    fn leggi(s: &Scorta, testo: &str) -> Result<i64, &'static str> {
        let id = testo.parse::<i64>().map_err(|_| "ID non numerico")?;
        let p = s.righe.iter().find(|p| p.id == id).ok_or("ID assente")?;
        Ok(p.pezzi)
    }
    leggi(s, "1").map(|n| format!("{n} pezzi")).unwrap_or_else(String::from)
}
```

```uscita
4 pezzi
```

## Rifiutare una quantità negativa {#mag-valida}
sintassi: Result
cosa: Riusa la regola del modello sul valore modificato prima di sostituire i dati effettivi.
cerca: rust rust magazzino validazione negativo result quantità
livello: medio
prova: esegui

L’API richiama la stessa validazione. Qui la copia iniziale evita di alterare la riga in caso di errore.

```rust
pub(super) fn valida(s: &mut Scorta) -> String {
    let Some(mut p) = s.righe.first().cloned() else { return "Nessun prodotto".into() };
    p.pezzi = -1;
    match p.valida() {
        Ok(_) => "Valido".into(),
        Err(m) => m.to_owned(),
    }
}
```

```uscita
Quantità non valida
```

## Dividere solo quando il divisore è valido {#mag-prezzo}
sintassi: i128::checked_div
cosa: Calcola il prezzo medio ponderato in centesimi interi evitando la divisione per zero.
cerca: rust rust magazzino checked_div media divisione zero controllo
livello: medio
prova: esegui

La divisione tra interi tronca i decimali. Prima di mostrare una media monetaria reale definisci la regola di arrotondamento.

```rust
pub(super) fn prezzo(s: &mut Scorta) -> String {
    let valore: i128 = s.righe.iter().map(Prodotto::importo).sum();
    let pezzi: i128 = s.righe.iter().map(|p| i128::from(p.pezzi)).sum();
    valore.checked_div(pezzi).map_or_else(|| "Scorta vuota".into(), |n| format!("{n} centesimi"))
}
```

```uscita
206 centesimi
```

## Leggere un elemento senza uscire dai limiti {#mag-seleziona}
sintassi: Vec::get
cosa: Chiedi il quarto elemento della sequenza con get e gestisci il risultato facoltativo.
cerca: rust rust magazzino get bounds indice sicuro opzione
livello: medio
prova: esegui

Il campione contiene tre righe. L’indice 3 sarebbe fuori dai limiti se accedessi direttamente al vettore.

```rust
pub(super) fn seleziona(s: &mut Scorta) -> String {
    s.righe.get(3).map_or_else(|| "Riga assente".into(), |p| p.nome.clone())
}
```

```uscita
Riga assente
```

## Validare tutte le righe con collect {#mag-verifica}
sintassi: Iterator::collect
cosa: Raccogli una sequenza di Result in un solo risultato che contiene il vettore se tutte le righe sono valide.
cerca: rust rust magazzino collect result vettore validare tutti
livello: medio
prova: esegui

La raccolta si ferma al primo errore. Il vettore originale resta disponibile per la correzione.

```rust
pub(super) fn verifica(s: &mut Scorta) -> String {
    let esito: Result<Vec<_>, _> = s.righe.iter().cloned().map(Prodotto::valida).collect();
    match esito {
        Ok(v) => format!("{} validi", v.len()),
        Err(m) => m.into(),
    }
}
```

```uscita
3 validi
```
