//! Filtri, conteggi e ordinamenti.
use super::*;

/// Seleziona le righe con almeno un pezzo e raccogli i nomi senza modificarne l’ordine.
pub(super) fn disponibili(s: &mut Scorta) -> String {
    let nomi: Vec<_> = s.righe.iter().filter(|p| p.pezzi > 0).map(|p| p.nome.as_str()).collect();
    nomi.join(", ")
}

/// Ferma la scansione alla prima quantità nulla e mostra il nome corrispondente.
pub(super) fn esauriti(s: &mut Scorta) -> String {
    s.righe.iter().find(|p| p.pezzi == 0).map_or_else(|| "Nessun esaurito".into(), |p| p.nome.clone())
}

/// Somma il numero di pezzi di tutti i prodotti convertendo ogni quantità in un tipo più ampio.
pub(super) fn quantita(s: &mut Scorta) -> String {
    let n: i128 = s.righe.iter().map(|p| i128::from(p.pezzi)).sum();
    n.to_string()
}

/// Moltiplica quantità e prezzo in centesimi per ogni riga e formatta il totale una sola volta.
pub(super) fn valore(s: &mut Scorta) -> String {
    let totale = s.righe.iter().map(Prodotto::importo).sum();
    euro(totale)
}

/// Ordina le righe in memoria in base al nome e rileggi i valori nel nuovo ordine.
pub(super) fn ordine(s: &mut Scorta) -> String {
    s.righe.sort_by(|a, b| a.nome.cmp(&b.nome));
    s.righe.iter().map(|p| p.nome.as_str()).collect::<Vec<_>>().join(", ")
}

/// Confronta le righe in base all’importo totale e restituisci il prodotto che vale di più.
pub(super) fn massimo(s: &mut Scorta) -> String {
    s.righe.iter().max_by_key(|p| p.importo()).map_or_else(|| "Nessun prodotto".into(), |p| p.nome.clone())
}

/// Salta i primi due prodotti e seleziona fino a due righe successive.
pub(super) fn pagine(s: &mut Scorta) -> String {
    let pagina = s.righe.iter().skip(2).take(2);
    pagina.map(|p| p.nome.as_str()).collect::<Vec<_>>().join(", ")
}

/// Partiziona le righe in due vettori di riferimenti con una sola scansione.
pub(super) fn gruppi(s: &mut Scorta) -> String {
    let (si, no): (Vec<_>, Vec<_>) = s.righe.iter().partition(|p| p.pezzi > 0);
    format!("{} disponibili, {} esauriti", si.len(), no.len())
}
