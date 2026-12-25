use nucleo::{
    campione,
    esercizi::{CASI, Scorta},
};

fn main() {
    let nome = std::env::args().nth(1);
    if nome.as_deref() == Some("--traccia") {
        traccia();
        return;
    }
    let mut trovati = 0;
    for caso in CASI {
        if nome.as_deref().is_none_or(|id| id == caso.id) {
            let mut s = Scorta { righe: campione() };
            let esito = (caso.esegui)(&mut s);
            assert_eq!(esito, caso.atteso, "{}", caso.id);
            println!("{}\t{}", caso.id, esito);
            trovati += 1;
        }
    }
    if trovati == 0 {
        eprintln!("Caso sconosciuto. Ometti il nome per ottenere l'elenco.");
        std::process::exit(2)
    }
}

// Il lettore offline riproduce questi dati senza ricostruire il calcolo in JavaScript.
fn traccia() {
    use nucleo::banco::{Banco, Comando};
    use serde_json::json;
    let mut banco = Banco::nuovo(campione(), "Campione".into());
    let mut esiti = serde_json::Map::new();
    for caso in CASI {
        banco.seleziona(caso.id).unwrap();
        let mut passi = vec![json!({"righe": banco.righe(), "testo": banco.esito})];
        for comando in [Comando::Esegui, Comando::Esegui, Comando::Ripristina] {
            banco.esegui(comando);
            passi.push(json!({"righe": banco.righe(), "testo": banco.esito}));
        }
        assert_eq!(passi[1]["testo"], caso.atteso);
        assert_eq!(passi[0], passi[3]);
        esiti.insert(caso.id.into(), json!(passi));
    }
    println!("{}", serde_json::Value::Object(esiti));
}
