---
argomento: mag-prestito
titolo: Magazzino · Prestiti e ownership
intro: Laboratorio Rust del magazzino. Scarica il progetto Cargo per trovare il codice nel suo contesto e ripetere le verifiche.
---

## Leggere il nome senza copiarlo {#mag-primo}
sintassi: Vec::first
cosa: Usa un riferimento al primo elemento e prendi in prestito il nome come stringa.
cerca: rust rust magazzino first as_str riferimento ownership borrow
livello: medio
prova: esegui

first restituisce None con una raccolta vuota. La copia finale riguarda solo il testo da mostrare, non l’intera riga.

```rust
pub(super) fn primo(s: &mut Scorta) -> String {
    let nome = s.righe.first().map(|p| p.nome.as_str());
    nome.unwrap_or("Archivio vuoto").to_owned()
}
```

```uscita
Quaderno
```

## Modificare con un prestito mutabile {#mag-rinomina}
sintassi: Vec::first_mut
cosa: Modifica il primo prodotto senza trasferire la proprietà del vettore.
cerca: rust rust magazzino first_mut mutabile prestito modifica
livello: medio
prova: esegui

Il riferimento ottenuto con first_mut è esclusivo. La seconda esecuzione non aggiunge nuovamente il suffisso.

```rust
pub(super) fn rinomina(s: &mut Scorta) -> String {
    let Some(p) = s.righe.first_mut() else { return "Archivio vuoto".into() };
    if !p.nome.ends_with(" XL") {
        p.nome.push_str(" XL");
    }
    p.nome.clone()
}
```

```uscita
Quaderno XL
```

## Modificare una copia indipendente {#mag-copia}
sintassi: Clone::clone
cosa: Clona una riga, cambia il nome della copia e confrontalo con il nome originale.
cerca: rust rust magazzino clone copia string memoria
livello: medio
prova: esegui

Clone su una String copia i caratteri. Usa un prestito quando devi soltanto leggere il testo.

```rust
pub(super) fn copia(s: &mut Scorta) -> String {
    let Some(p) = s.righe.first() else { return "Archivio vuoto".into() };
    let mut copia = p.clone();
    copia.nome = "Campione".to_owned();
    format!("{} / {}", p.nome, copia.nome)
}
```

```uscita
Quaderno / Campione
```

## Spostare un elemento fuori dal vettore {#mag-estrae}
sintassi: Vec::pop
cosa: Preleva l’ultimo prodotto con pop e usa il nome della riga estratta.
cerca: rust rust magazzino pop move spostare ultimo vettore
livello: medio
prova: esegui

Dopo il trasferimento il vettore non contiene più quella riga. Ripeti fino a ottenere «Nessun prodotto».

```rust
pub(super) fn estrae(s: &mut Scorta) -> String {
    match s.righe.pop() {
        Some(p) => p.nome,
        None => "Nessun prodotto".into(),
    }
}
```

```uscita
Gomma
```

## Sostituire recuperando il valore precedente {#mag-sostituisci}
sintassi: replace
cosa: Inserisci un nuovo nome e conserva il vecchio senza clonarlo.
cerca: rust rust magazzino mem replace ownership string valore
livello: medio
prova: esegui

replace lascia sempre un valore valido al suo posto. Il valore restituito appartiene al chiamante.

```rust
pub(super) fn sostituisci(s: &mut Scorta) -> String {
    let Some(p) = s.righe.first_mut() else { return "Archivio vuoto".into() };
    let prima = std::mem::replace(&mut p.nome, "Agenda".into());
    format!("Prima: {prima}")
}
```

```uscita
Prima: Quaderno
```

## Scambiare due prodotti in sicurezza {#mag-scambio}
sintassi: Vec::swap
cosa: Controlla la lunghezza e scambia i primi due elementi della sequenza.
cerca: rust rust magazzino swap mutabile scambiare vettore
livello: medio
prova: esegui

Un secondo clic inverte lo scambio. swap prende indici validi, quindi verifica prima che siano presenti due righe.

```rust
pub(super) fn scambio(s: &mut Scorta) -> String {
    if s.righe.len() < 2 {
        return "Servono due prodotti".into();
    }
    s.righe.swap(0, 1);
    format!("{}, {}", s.righe[0].nome, s.righe[1].nome)
}
```

```uscita
Penna, Quaderno
```

## Prendere due prestiti mutabili distinti {#mag-separa}
sintassi: Vec::split_at_mut
cosa: Dividi la slice in due parti disgiunte per trasferire una unità tra le prime due righe.
cerca: rust rust magazzino split_at_mut borrow checker slice trasferimento
livello: medio
prova: esegui

La prova non scrive sul database. Interrompi il trasferimento se manca la scorta o la destinazione ha raggiunto il limite.

```rust
pub(super) fn separa(s: &mut Scorta) -> String {
    if s.righe.len() < 2 {
        return "Servono due prodotti".into();
    }
    let (a, b) = s.righe.split_at_mut(1);
    if a[0].pezzi > 0 && b[0].pezzi < 1_000_000 {
        a[0].pezzi -= 1;
        b[0].pezzi += 1;
    }
    format!("{} e {}", a[0].pezzi, b[0].pezzi)
}
```

```uscita
3 e 3
```

## Restituire una slice legata ai dati {#mag-durata}
sintassi: Option
cosa: Esplicita con un lifetime che il nome restituito proviene dall’elenco, non dalla chiave cercata.
cerca: rust rust magazzino lifetime riferimento stringa prestito durata
livello: medio
prova: esegui

Il prestito rimane valido mentre esiste la collezione di origine. La chiave può avere una durata diversa.

```rust
pub(super) fn durata(s: &mut Scorta) -> String {
    fn trova<'a>(righe: &'a [Prodotto], chiave: &str) -> Option<&'a str> {
        righe.iter().find(|p| p.nome == chiave).map(|p| p.nome.as_str())
    }
    trova(&s.righe, "Penna").unwrap_or("Assente").to_owned()
}
```

```uscita
Penna
```
