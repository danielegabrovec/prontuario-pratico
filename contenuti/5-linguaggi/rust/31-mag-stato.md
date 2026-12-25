---
argomento: mag-stato
titolo: Magazzino · Operazioni sullo stato della vista
intro: Laboratorio Rust del magazzino. Scarica il progetto Cargo per trovare il codice nel suo contesto e ripetere le verifiche.
---

## Incrementare la quantità disponibile {#mag-carico}
sintassi: Vec::first_mut
cosa: Aggiungi una unità al primo articolo della copia locale.
cerca: rust rust magazzino carico aumento quantità limite
livello: medio
prova: esegui

Ogni pressione ripete la modifica. Il ripristino ricrea lo stato iniziale senza scrivere nel database.

```rust
pub(super) fn carico(s: &mut Scorta) -> String {
    let Some(p) = s.righe.first_mut() else { return "Nessuna riga".into() };
    if p.pezzi < 1_000_000 {
        p.pezzi += 1;
    }
    p.pezzi.to_string()
}
```

```uscita
5
```

## Scalare solo i pezzi disponibili {#mag-scarico}
sintassi: Vec::first_mut
cosa: Prova a prelevare tre unità e conserva il valore esistente se non bastano.
cerca: rust rust magazzino scarico prelievo controllare quantità
livello: medio
prova: esegui

Alla prima pressione resta una unità. Alla seconda compare «Scorta insufficiente».

```rust
pub(super) fn scarico(s: &mut Scorta) -> String {
    let Some(p) = s.righe.first_mut() else { return "Nessuna riga".into() };
    if p.pezzi < 3 {
        return "Scorta insufficiente".into();
    }
    p.pezzi -= 3;
    format!("Rimasti: {}", p.pezzi)
}
```

```uscita
Rimasti: 1
```

## Inserire una riga se il nome è libero {#mag-nuovo}
sintassi: Vec::push
cosa: Calcola il prossimo codice e aggiungi un prodotto fisso una sola volta.
cerca: rust rust magazzino inserire push univoco nuovo articolo
livello: medio
prova: esegui

Il controllo locale evita un secondo inserimento dalla finestra. Per scritture concorrenti serve il vincolo nel database.

```rust
pub(super) fn nuovo(s: &mut Scorta) -> String {
    if s.righe.iter().any(|p| p.nome == "Righello") {
        return "Già presente".into();
    }
    let ultimo = s.righe.iter().map(|p| p.id).max().unwrap_or(0);
    let Some(id) = ultimo.checked_add(1) else { return "Codici esauriti".into() };
    s.righe.push(Prodotto { id, nome: "Righello".into(), pezzi: 1, centesimi: 150 });
    format!("Aggiunto: {id}")
}
```

```uscita
Aggiunto: 4
```

## Rimuovere le righe a quantità zero {#mag-elimina}
sintassi: Vec::retain
cosa: Mantieni nella vista soltanto gli articoli disponibili e conta quelli rimossi.
cerca: rust rust magazzino retain eliminare esauriti filtro
livello: medio
prova: esegui

Alla seconda pressione il conteggio delle rimozioni è zero. Il contenuto dell’API resta invariato.

```rust
pub(super) fn elimina(s: &mut Scorta) -> String {
    let prima = s.righe.len();
    s.righe.retain(|p| p.pezzi > 0);
    format!("Rimossi: {}", prima - s.righe.len())
}
```

```uscita
Rimossi: 1
```

## Applicare lo sconto al prezzo unitario {#mag-sconto}
sintassi: i128
cosa: Riduci il prezzo del primo prodotto del dieci per cento e arrotonda al centesimo più vicino.
cerca: rust rust magazzino sconto percentuale arrotondamento prezzo
livello: medio
prova: esegui

Il prezzo è non negativo. Aggiungere cinque prima della divisione per dieci arrotonda verso l’alto a metà centesimo.

```rust
pub(super) fn sconto(s: &mut Scorta) -> String {
    let Some(p) = s.righe.first_mut() else { return "Archivio vuoto".into() };
    p.centesimi = (p.centesimi * 9 + 5) / 10;
    euro(i128::from(p.centesimi))
}
```

```uscita
2,25 EUR
```

## Invertire l’ordine delle righe {#mag-inverti}
sintassi: Vec::reverse
cosa: Usa reverse per modificare l’ordine del vettore senza creare una seconda lista.
cerca: rust rust magazzino reverse invertire vettore ordine
livello: medio
prova: esegui

Il primo articolo della copia diventa l’ultimo. Ripeti per tornare alla situazione precedente.

```rust
pub(super) fn inverti(s: &mut Scorta) -> String {
    s.righe.reverse();
    s.righe.first().map_or_else(|| "Vuoto".into(), |p| p.nome.clone())
}
```

```uscita
Gomma
```

## Portare in fondo la prima riga {#mag-rotazione}
sintassi: Vec::rotate_left
cosa: Ruota le posizioni di un passo lasciando invariato il numero delle righe.
cerca: rust rust magazzino rotate_left ruotare primo ultimo
livello: medio
prova: esegui

La guardia sul vettore vuoto evita di ruotare di una posizione una sequenza di lunghezza zero.

```rust
pub(super) fn rotazione(s: &mut Scorta) -> String {
    if s.righe.is_empty() {
        return "Vuoto".into();
    }
    s.righe.rotate_left(1);
    s.righe[0].nome.clone()
}
```

```uscita
Penna
```

## Svuotare la copia di lavoro {#mag-svuota}
sintassi: Vec::clear
cosa: Rimuovi le righe dal vettore corrente senza cambiare la base di partenza.
cerca: rust rust magazzino clear svuotare ripristinare stato
livello: medio
prova: esegui

Premi Ripristina per recuperare lo stato iniziale. Questo comando locale non invia richieste DELETE.

```rust
pub(super) fn svuota(s: &mut Scorta) -> String {
    s.righe.clear();
    format!("{} righe", s.righe.len())
}
```

```uscita
0 righe
```
