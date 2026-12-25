//! Vista GPUI. Il dominio conserva lo stato e qui disegniamo soltanto i dati.
use gpui::{App, Bounds, Context, Window, WindowBounds, WindowOptions, div, prelude::*, px, rgb, size};
use nucleo::banco::{Banco, Comando};

struct Magazzino {
    banco: Banco,
}

impl Magazzino {
    fn azione(&mut self, comando: Comando, cx: &mut Context<Self>) {
        self.banco.esegui(comando);
        cx.notify();
    }

    fn pulsante(
        &self,
        id: &'static str,
        testo: &'static str,
        comando: Comando,
        cx: &mut Context<Self>,
    ) -> impl IntoElement {
        let primario = matches!(comando, Comando::Esegui);
        div()
            .id(id)
            .debug_selector(move || id.to_owned())
            .px_4()
            .py_2()
            .rounded_md()
            .cursor_pointer()
            .bg(rgb(if primario { 0x116c68 } else { 0xe3ebf7 }))
            .text_color(rgb(if primario { 0xffffff } else { 0x193b67 }))
            .hover(move |d| d.bg(rgb(if primario { 0x0d5651 } else { 0xd2e1f4 })))
            .child(testo)
            .on_click(cx.listener(move |vista, _, _, cx| vista.azione(comando, cx)))
    }
}

impl Render for Magazzino {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let stato = &self.banco;
        let caso = stato.caso();
        let testa = div()
            .flex()
            .justify_between()
            .items_center()
            .bg(rgb(0x153765))
            .text_color(rgb(0xffffff))
            .px_6()
            .py_4()
            .child("Prontuario  /  Rust  /  GPUI")
            .child(stato.posizione());
        let dati = div()
            .bg(rgb(0xffffff))
            .rounded_lg()
            .p_4()
            .flex()
            .flex_col()
            .gap_1()
            .child(div().text_sm().text_color(rgb(0x116c68)).child(stato.origine.clone()))
            .children(stato.anteprima().lines().map(|r| div().child(r.to_owned())));
        let risultato = div()
            .flex()
            .flex_col()
            .gap_1()
            .rounded_lg()
            .bg(rgb(0xd8f2eb))
            .text_color(rgb(0x0b554a))
            .p_4()
            .child(div().text_sm().child(format!("Risultato · {} esecuzioni", stato.clic)))
            .child(div().text_lg().child(stato.esito.clone()));
        let comandi = div()
            .flex()
            .flex_wrap()
            .gap_2()
            .child(self.pulsante("prima", "Indietro", Comando::Indietro, cx))
            .child(self.pulsante("dopo", "Avanti", Comando::Avanti, cx))
            .child(self.pulsante("esegui", "Esegui", Comando::Esegui, cx))
            .child(self.pulsante("ripristina", "Ripristina", Comando::Ripristina, cx));
        let contenuto = div()
            .id("lezione")
            .flex_1()
            .overflow_y_scroll()
            .flex()
            .flex_col()
            .p_6()
            .gap_3()
            .child(div().text_sm().text_color(rgb(0x1559ad)).child(caso.gruppo))
            .child(div().text_xl().child(caso.titolo))
            .child(caso.descrizione)
            .child(dati)
            .child(risultato)
            .child(comandi)
            .child(div().text_sm().text_color(rgb(0x52667c)).child(
                "Le modifiche restano nella copia locale. Cambiando esercizio riparti dai dati iniziali.",
            ));
        div()
            .size_full()
            .flex()
            .flex_col()
            .bg(rgb(0xf1f6fc))
            .text_color(rgb(0x172f4a))
            .child(testa)
            .child(contenuto)
    }
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let banco = nucleo::client::avvio()?;
    gpui_platform::application().run(move |cx: &mut App| {
        cx.on_window_closed(|cx, _| {
            if cx.windows().is_empty() {
                cx.quit()
            }
        })
        .detach();
        let bounds = Bounds::centered(None, size(px(780.), px(670.)), cx);
        let opzioni = WindowOptions {
            window_bounds: Some(WindowBounds::Windowed(bounds)),
            window_min_size: Some(size(px(540.), px(550.))),
            ..Default::default()
        };
        cx.open_window(opzioni, move |_, cx| cx.new(|_| Magazzino { banco })).detach_and_log_err(cx);
        cx.activate(true);
    });
    Ok(())
}

#[cfg(test)]
mod test {
    use super::*;
    use gpui::TestAppContext;

    #[gpui::test]
    fn interazione(cx: &mut TestAppContext) {
        let (vista, ui) =
            cx.add_window_view(|_, _| Magazzino { banco: Banco::nuovo(nucleo::campione(), "Test".into()) });
        for caso in nucleo::esercizi::CASI {
            for id in ["esegui", "ripristina", "dopo"] {
                let area = ui.debug_bounds(id).expect("Pulsante non disegnato");
                ui.simulate_click(area.center(), Default::default());
                ui.run_until_parked();
                ui.update(|_, cx| {
                    let b = &vista.read(cx).banco;
                    if id == "esegui" {
                        assert_eq!(b.esito, caso.atteso, "{}", caso.id);
                    }
                    if id == "ripristina" {
                        assert_eq!(b.clic, 0);
                    }
                });
            }
        }
        let area = ui.debug_bounds("prima").unwrap();
        ui.simulate_click(area.center(), Default::default());
        ui.update(|_, cx| assert_eq!(vista.read(cx).banco.numero(), 40));
    }
}
