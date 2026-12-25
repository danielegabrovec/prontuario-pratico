use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Prodotto {
    pub id: i64,
    pub nome: String,
    pub pezzi: i64,
    pub centesimi: i64,
}

impl Prodotto {
    // Solo importi interi. La validazione limita anche il prodotto prezzo × pezzi.
    pub fn valida(mut self) -> Result<Self, &'static str> {
        self.nome = self.nome.trim().to_owned();
        if self.id < 1 {
            return Err("Codice non valido");
        }
        if !(1..=48).contains(&self.nome.chars().count()) || self.nome.chars().any(char::is_control) {
            return Err("Nome non valido");
        }
        if !(0..=1_000_000).contains(&self.pezzi) {
            return Err("Quantità non valida");
        }
        if !(0..=100_000_000).contains(&self.centesimi) {
            return Err("Prezzo non valido");
        }
        Ok(self)
    }

    pub fn importo(&self) -> i128 {
        i128::from(self.pezzi) * i128::from(self.centesimi)
    }
}

pub fn campione() -> Vec<Prodotto> {
    [(1, "Quaderno", 4, 250), (2, "Penna", 2, 120), (3, "Gomma", 0, 80)]
        .into_iter()
        .map(|(id, nome, pezzi, centesimi)| Prodotto { id, nome: nome.to_owned(), pezzi, centesimi })
        .collect()
}

pub fn euro(centesimi: i128) -> String {
    format!("{},{:02} EUR", centesimi / 100, centesimi % 100)
}

#[cfg(test)]
mod test {
    use super::*;
    #[test]
    fn validazione_e_importo() {
        let mut p = campione().remove(0);
        p.nome = "  Agenda  ".into();
        assert_eq!(p.clone().valida().unwrap().nome, "Agenda");
        assert_eq!(euro(p.importo()), "10,00 EUR");
        p.pezzi = -1;
        assert!(p.valida().is_err());
    }
}
