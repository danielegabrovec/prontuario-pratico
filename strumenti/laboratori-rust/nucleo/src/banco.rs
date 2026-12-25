//! Una sola implementazione dei comandi per entrambe le interfacce.
use crate::{
    Prodotto,
    esercizi::{CASI, Caso, Scorta},
    euro,
};

#[derive(Clone, Copy)]
pub enum Comando {
    Indietro,
    Avanti,
    Esegui,
    Ripristina,
}

pub struct Banco {
    base: Vec<Prodotto>,
    copia: Scorta,
    pub origine: String,
    indice: usize,
    pub esito: String,
    pub clic: usize,
}

impl Banco {
    pub fn nuovo(dati: Vec<Prodotto>, origine: String) -> Self {
        Self {
            copia: Scorta { righe: dati.clone() },
            base: dati,
            origine,
            indice: 0,
            esito: "Premi Esegui".into(),
            clic: 0,
        }
    }
    pub fn caso(&self) -> &'static Caso {
        &CASI[self.indice]
    }
    pub fn posizione(&self) -> String {
        format!("{:02} / {}", self.indice + 1, CASI.len())
    }
    pub fn numero(&self) -> usize {
        self.indice + 1
    }

    pub fn seleziona(&mut self, id: &str) -> Result<(), &'static str> {
        self.indice = CASI.iter().position(|c| c.id == id).ok_or("Esercizio non trovato")?;
        self.esegui(Comando::Ripristina);
        Ok(())
    }

    pub fn esegui(&mut self, azione: Comando) {
        match azione {
            Comando::Esegui => {
                self.esito = (self.caso().esegui)(&mut self.copia);
                self.clic += 1;
                return;
            }
            Comando::Indietro => self.indice = (self.indice + CASI.len() - 1) % CASI.len(),
            Comando::Avanti => self.indice = (self.indice + 1) % CASI.len(),
            Comando::Ripristina => {}
        }
        self.copia.righe.clone_from(&self.base);
        self.esito = "Premi Esegui".into();
        self.clic = 0;
    }

    pub fn righe(&self) -> &[Prodotto] {
        &self.copia.righe
    }

    pub fn anteprima(&self) -> String {
        let righe = &self.copia.righe;
        if righe.is_empty() {
            return "Nessun prodotto".into();
        }
        let mut linee: Vec<_> = righe
            .iter()
            .take(4)
            .map(|p| {
                let nome: String = p.nome.chars().take(22).collect();
                format!("{} · {}     {} pz     {}", p.id, nome, p.pezzi, euro(p.centesimi.into()))
            })
            .collect();
        if righe.len() > 4 {
            linee.push(format!("Altri {} articoli", righe.len() - 4));
        }
        linee.join("\n")
    }
}

#[cfg(test)]
mod test {
    use super::*;
    #[test]
    fn tutti_i_casi() {
        let mut b = Banco::nuovo(crate::campione(), "Test".into());
        for caso in CASI {
            assert_eq!(b.caso().id, caso.id);
            b.esegui(Comando::Esegui);
            assert_eq!(b.esito, caso.atteso, "{}", caso.id);
            b.esegui(Comando::Ripristina);
            assert_eq!(b.copia.righe, crate::campione());
            b.esegui(Comando::Avanti);
        }
        assert_eq!(b.numero(), 1);
        b.esegui(Comando::Indietro);
        assert_eq!(b.numero(), CASI.len());
        b.seleziona("prestito-assente").unwrap_err();
        b.seleziona("valore").unwrap();
        b.esegui(Comando::Esegui);
        assert_eq!(b.esito, "12,40 EUR");
    }

    #[test]
    fn vuoto_e_ripetizione() {
        for righe in [vec![], vec![crate::campione().remove(0)], crate::campione()] {
            let mut b = Banco::nuovo(righe.clone(), "Test".into());
            for caso in CASI {
                for _ in 0..5 {
                    b.esegui(Comando::Esegui);
                }
                assert_eq!(b.clic, 5);
                if caso.id == "scarico" && righe.len() == 3 {
                    assert_eq!(b.esito, "Scorta insufficiente");
                }
                b.esegui(Comando::Avanti);
                assert_eq!(b.copia.righe, righe)
            }
        }
    }
}
