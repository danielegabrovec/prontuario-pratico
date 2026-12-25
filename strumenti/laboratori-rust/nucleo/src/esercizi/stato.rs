//! Operazioni sullo stato della vista.
use super::*;

/// Aggiungi una unità al primo articolo della copia locale.
pub(super) fn carico(s: &mut Scorta) -> String {
    let Some(p) = s.righe.first_mut() else { return "Nessuna riga".into() };
    if p.pezzi < 1_000_000 {
        p.pezzi += 1;
    }
    p.pezzi.to_string()
}

/// Prova a prelevare tre unità e conserva il valore esistente se non bastano.
pub(super) fn scarico(s: &mut Scorta) -> String {
    let Some(p) = s.righe.first_mut() else { return "Nessuna riga".into() };
    if p.pezzi < 3 {
        return "Scorta insufficiente".into();
    }
    p.pezzi -= 3;
    format!("Rimasti: {}", p.pezzi)
}

/// Calcola il prossimo codice e aggiungi un prodotto fisso una sola volta.
pub(super) fn nuovo(s: &mut Scorta) -> String {
    if s.righe.iter().any(|p| p.nome == "Righello") {
        return "Già presente".into();
    }
    let ultimo = s.righe.iter().map(|p| p.id).max().unwrap_or(0);
    let Some(id) = ultimo.checked_add(1) else { return "Codici esauriti".into() };
    s.righe.push(Prodotto { id, nome: "Righello".into(), pezzi: 1, centesimi: 150 });
    format!("Aggiunto: {id}")
}

/// Mantieni nella vista soltanto gli articoli disponibili e conta quelli rimossi.
pub(super) fn elimina(s: &mut Scorta) -> String {
    let prima = s.righe.len();
    s.righe.retain(|p| p.pezzi > 0);
    format!("Rimossi: {}", prima - s.righe.len())
}

/// Riduci il prezzo del primo prodotto del dieci per cento e arrotonda al centesimo più vicino.
pub(super) fn sconto(s: &mut Scorta) -> String {
    let Some(p) = s.righe.first_mut() else { return "Archivio vuoto".into() };
    p.centesimi = (p.centesimi * 9 + 5) / 10;
    euro(i128::from(p.centesimi))
}

/// Usa reverse per modificare l’ordine del vettore senza creare una seconda lista.
pub(super) fn inverti(s: &mut Scorta) -> String {
    s.righe.reverse();
    s.righe.first().map_or_else(|| "Vuoto".into(), |p| p.nome.clone())
}

/// Ruota le posizioni di un passo lasciando invariato il numero delle righe.
pub(super) fn rotazione(s: &mut Scorta) -> String {
    if s.righe.is_empty() {
        return "Vuoto".into();
    }
    s.righe.rotate_left(1);
    s.righe[0].nome.clone()
}

/// Rimuovi le righe dal vettore corrente senza cambiare la base di partenza.
pub(super) fn svuota(s: &mut Scorta) -> String {
    s.righe.clear();
    format!("{} righe", s.righe.len())
}
