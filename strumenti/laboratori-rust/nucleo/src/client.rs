//! Una lettura prima di aprire la finestra. Nessuna chiamata nel ciclo di disegno.
use super::{Prodotto, campione};
use std::{error::Error, time::Duration};

pub fn carica(porta: u16) -> Result<Vec<Prodotto>, Box<dyn Error>> {
    let client = reqwest::blocking::Client::builder()
        .timeout(Duration::from_secs(4))
        .redirect(reqwest::redirect::Policy::none())
        .no_proxy()
        .build()?;
    let righe = client
        .get(format!("http://127.0.0.1:{porta}/prodotti"))
        .send()?
        .error_for_status()?
        .json::<Vec<Prodotto>>()?;
    righe.into_iter().map(|p| p.valida().map_err(Into::into)).collect()
}

pub fn avvio() -> Result<crate::banco::Banco, Box<dyn Error>> {
    let mut args = std::env::args().skip(1);
    let mut porta = None;
    let mut caso = None;
    let mut solo_lettura = false;
    while let Some(op) = args.next() {
        let valore = args.next().ok_or("Manca il valore dell'opzione")?;
        match op.as_str() {
            "--api" | "--leggi" => {
                porta = Some(valore.parse::<u16>()?);
                solo_lettura = op == "--leggi";
            }
            "--caso" => caso = Some(valore),
            _ => return Err("Opzioni: --caso NOME, --api PORTA, --leggi PORTA".into()),
        }
    }
    let (dati, origine) = match porta {
        Some(p) => (carica(p)?, format!("Copia locale · API {p}")),
        None => (campione(), "Dati di esempio".to_owned()),
    };
    if solo_lettura {
        for p in dati {
            println!("{} | {} | {} | {}", p.id, p.nome, p.pezzi, p.centesimi);
        }
        std::process::exit(0)
    }
    let mut banco = crate::banco::Banco::nuovo(dati, origine);
    if let Some(id) = caso {
        banco.seleziona(&id)?;
    }
    Ok(banco)
}
