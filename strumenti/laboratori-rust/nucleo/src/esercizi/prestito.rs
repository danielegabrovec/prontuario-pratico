//! Prestiti e ownership.
use super::*;

/// Usa un riferimento al primo elemento e prendi in prestito il nome come stringa.
pub(super) fn primo(s: &mut Scorta) -> String {
    let nome = s.righe.first().map(|p| p.nome.as_str());
    nome.unwrap_or("Archivio vuoto").to_owned()
}

/// Modifica il primo prodotto senza trasferire la proprietà del vettore.
pub(super) fn rinomina(s: &mut Scorta) -> String {
    let Some(p) = s.righe.first_mut() else { return "Archivio vuoto".into() };
    if !p.nome.ends_with(" XL") {
        p.nome.push_str(" XL");
    }
    p.nome.clone()
}

/// Clona una riga, cambia il nome della copia e confrontalo con il nome originale.
pub(super) fn copia(s: &mut Scorta) -> String {
    let Some(p) = s.righe.first() else { return "Archivio vuoto".into() };
    let mut copia = p.clone();
    copia.nome = "Campione".to_owned();
    format!("{} / {}", p.nome, copia.nome)
}

/// Preleva l’ultimo prodotto con pop e usa il nome della riga estratta.
pub(super) fn estrae(s: &mut Scorta) -> String {
    match s.righe.pop() {
        Some(p) => p.nome,
        None => "Nessun prodotto".into(),
    }
}

/// Inserisci un nuovo nome e conserva il vecchio senza clonarlo.
pub(super) fn sostituisci(s: &mut Scorta) -> String {
    let Some(p) = s.righe.first_mut() else { return "Archivio vuoto".into() };
    let prima = std::mem::replace(&mut p.nome, "Agenda".into());
    format!("Prima: {prima}")
}

/// Controlla la lunghezza e scambia i primi due elementi della sequenza.
pub(super) fn scambio(s: &mut Scorta) -> String {
    if s.righe.len() < 2 {
        return "Servono due prodotti".into();
    }
    s.righe.swap(0, 1);
    format!("{}, {}", s.righe[0].nome, s.righe[1].nome)
}

/// Dividi la slice in due parti disgiunte per trasferire una unità tra le prime due righe.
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

/// Esplicita con un lifetime che il nome restituito proviene dall’elenco, non dalla chiave cercata.
pub(super) fn durata(s: &mut Scorta) -> String {
    fn trova<'a>(righe: &'a [Prodotto], chiave: &str) -> Option<&'a str> {
        righe.iter().find(|p| p.nome == chiave).map(|p| p.nome.as_str())
    }
    trova(&s.righe, "Penna").unwrap_or("Assente").to_owned()
}
