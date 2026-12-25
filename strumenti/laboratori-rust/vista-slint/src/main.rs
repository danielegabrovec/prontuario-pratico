//! Le proprietà sono il confine tra il modello e la vista dichiarativa.
use nucleo::banco::{Banco, Comando};
use std::cell::RefCell;
slint::include_modules!();

fn mostra(ui: &Magazzino, b: &Banco) {
    ui.set_posizione(b.posizione().into());
    ui.set_gruppo(b.caso().gruppo.into());
    ui.set_titolo(b.caso().titolo.into());
    ui.set_descrizione(b.caso().descrizione.into());
    ui.set_origine(b.origine.as_str().into());
    ui.set_righe(b.anteprima().into());
    ui.set_esito(b.esito.as_str().into());
    ui.set_clic(b.clic as i32);
}

fn collega(ui: &Magazzino, banco: Banco) {
    mostra(ui, &banco);
    let debole = ui.as_weak();
    let stato = RefCell::new(banco);
    ui.on_azione(move |id| {
        let comando = match id {
            0 => Comando::Indietro,
            1 => Comando::Avanti,
            2 => Comando::Esegui,
            3 => Comando::Ripristina,
            _ => return,
        };
        let Some(ui) = debole.upgrade() else { return };
        let mut b = stato.borrow_mut();
        b.esegui(comando);
        mostra(&ui, &b);
    });
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let banco = nucleo::client::avvio()?;
    let ui = Magazzino::new()?;
    collega(&ui, banco);
    ui.run()?;
    Ok(())
}

#[cfg(test)]
mod test {
    use super::*;

    #[test]
    fn interazione() {
        i_slint_backend_testing::init_no_event_loop();
        let ui = Magazzino::new().unwrap();
        collega(&ui, Banco::nuovo(nucleo::campione(), "Test".into()));
        ui.show().unwrap();
        let premi = |nome: &str| {
            let pulsante = i_slint_backend_testing::ElementHandle::find_by_accessible_label(&ui, nome)
                .next()
                .expect("Manca il pulsante indicato");
            pulsante.mock_single_click(slint::platform::PointerEventButton::Left);
        };
        for caso in nucleo::esercizi::CASI {
            assert_eq!(ui.get_titolo().as_str(), caso.titolo);
            premi("Esegui");
            assert_eq!(ui.get_esito().as_str(), caso.atteso);
            premi("Ripristina");
            assert_eq!(ui.get_clic(), 0);
            premi("Avanti");
        }
        premi("Indietro");
        assert_eq!(ui.get_posizione().as_str(), "40 / 40");
        ui.hide().unwrap();
    }
}
