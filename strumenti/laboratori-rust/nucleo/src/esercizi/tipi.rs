//! Tipi generici, trait e funzioni.
use super::*;

/// Scrivi una funzione generica che accetta una slice e restituisce un riferimento facoltativo.
pub(super) fn generico(s: &mut Scorta) -> String {
    fn primo<T>(v: &[T]) -> Option<&T> {
        v.first()
    }
    primo(&s.righe).map_or_else(|| "Nessun prodotto".into(), |p| p.nome.clone())
}

/// Definisci un comportamento che può essere implementato da tipi diversi.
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

/// Crea una funzione che accetta qualunque valore stampabile e lo circonda con parentesi.
pub(super) fn vincolo(s: &mut Scorta) -> String {
    fn indica<T: std::fmt::Display>(dato: T) -> String {
        format!("[{dato}]")
    }
    indica(s.righe.len())
}

/// Usa una variabile già disponibile per costruire un predicato da applicare a tutte le righe.
pub(super) fn chiusura(s: &mut Scorta) -> String {
    let soglia = 3;
    let da_ordinare = |p: &&Prodotto| p.pezzi < soglia;
    s.righe.iter().filter(da_ordinare).count().to_string()
}

/// Ricevi una funzione o una closure per scegliere il valore da sommare.
pub(super) fn funzione(s: &mut Scorta) -> String {
    fn somma(v: &[Prodotto], leggi: impl Fn(&Prodotto) -> i64) -> i128 {
        v.iter().map(|p| i128::from(leggi(p))).sum()
    }
    somma(&s.righe, |p| p.pezzi).to_string()
}

/// Distingui un prodotto assente da uno esaurito e da uno con pezzi disponibili.
pub(super) fn esempio_enum(s: &mut Scorta) -> String {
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
}

/// Trasforma una sequenza di righe in coppie di codice e nome, poi cerca una chiave.
pub(super) fn mappa(s: &mut Scorta) -> String {
    use std::collections::HashMap;
    let indice: HashMap<_, _> = s.righe.iter().map(|p| (p.id, p.nome.as_str())).collect();
    indice.get(&2).copied().unwrap_or("Assente").to_owned()
}

/// Inserisci i codici in un insieme e interrompi la verifica al primo doppione.
pub(super) fn insieme(s: &mut Scorta) -> String {
    use std::collections::HashSet;
    let mut visti = HashSet::new();
    let unici = s.righe.iter().all(|p| visti.insert(p.id));
    if unici { "Codici unici".into() } else { "Duplicato".into() }
}
