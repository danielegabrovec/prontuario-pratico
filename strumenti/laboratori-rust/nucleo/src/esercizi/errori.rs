//! Option, Result e validazione.
use super::*;

/// Cerca il prodotto con codice 2 e trasforma la riga trovata in una breve descrizione.
pub(super) fn trova(s: &mut Scorta) -> String {
    s.righe
        .iter()
        .find(|p| p.id == 2)
        .map(|p| format!("{} · {}", p.nome, p.pezzi))
        .unwrap_or_else(|| "Codice assente".to_owned())
}

/// Usa ok_or per passare da un prodotto facoltativo a un Result con un messaggio preciso.
pub(super) fn manca(s: &mut Scorta) -> String {
    let esito = s.righe.iter().find(|p| p.id == 99).ok_or("Codice assente");
    match esito {
        Ok(p) => p.nome.clone(),
        Err(messaggio) => messaggio.into(),
    }
}

/// Converti una chiave ricevuta come testo in un intero. Scarta gli spazi prima di interpretare i caratteri.
pub(super) fn numero(s: &mut Scorta) -> String {
    match " 2 ".trim().parse::<i64>() {
        Ok(id) => s.righe.iter().find(|p| p.id == id).map_or_else(|| "Assente".into(), |p| p.nome.clone()),
        Err(_) => "Codice non numerico".into(),
    }
}

/// Combina una conversione fallibile e una ricerca, restituendo errori diversi in un’unica funzione.
pub(super) fn propaga(s: &mut Scorta) -> String {
    fn leggi(s: &Scorta, testo: &str) -> Result<i64, &'static str> {
        let id = testo.parse::<i64>().map_err(|_| "ID non numerico")?;
        let p = s.righe.iter().find(|p| p.id == id).ok_or("ID assente")?;
        Ok(p.pezzi)
    }
    leggi(s, "1").map(|n| format!("{n} pezzi")).unwrap_or_else(String::from)
}

/// Riusa la regola del modello sul valore modificato prima di sostituire i dati effettivi.
pub(super) fn valida(s: &mut Scorta) -> String {
    let Some(mut p) = s.righe.first().cloned() else { return "Nessun prodotto".into() };
    p.pezzi = -1;
    match p.valida() {
        Ok(_) => "Valido".into(),
        Err(m) => m.to_owned(),
    }
}

/// Calcola il prezzo medio ponderato in centesimi interi evitando la divisione per zero.
pub(super) fn prezzo(s: &mut Scorta) -> String {
    let valore: i128 = s.righe.iter().map(Prodotto::importo).sum();
    let pezzi: i128 = s.righe.iter().map(|p| i128::from(p.pezzi)).sum();
    valore.checked_div(pezzi).map_or_else(|| "Scorta vuota".into(), |n| format!("{n} centesimi"))
}

/// Chiedi il quarto elemento della sequenza con get e gestisci il risultato facoltativo.
pub(super) fn seleziona(s: &mut Scorta) -> String {
    s.righe.get(3).map_or_else(|| "Riga assente".into(), |p| p.nome.clone())
}

/// Raccogli una sequenza di Result in un solo risultato che contiene il vettore se tutte le righe sono valide.
pub(super) fn verifica(s: &mut Scorta) -> String {
    let esito: Result<Vec<_>, _> = s.righe.iter().cloned().map(Prodotto::valida).collect();
    match esito {
        Ok(v) => format!("{} validi", v.len()),
        Err(m) => m.into(),
    }
}
