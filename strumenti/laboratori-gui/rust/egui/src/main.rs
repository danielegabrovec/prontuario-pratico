use eframe::egui;
use ponte::{Stato,Comando};
use std::sync::mpsc::{channel,Receiver};
use std::time::Duration;

#[derive(Default)]
struct App {
    stato:Stato,
    attesa:Option<Receiver<Stato>>
}

impl App {
    fn invia(&mut self,azione:&str,id:i32){
        if self.attesa.is_some(){return;}
        let (tx,rx)=channel();
        let comando=Comando::nuovo(azione,id,&self.stato);
        self.attesa=Some(rx);
        std::thread::spawn(move||{let _=tx.send(comando.esegui());});
    }

    fn disegna(&mut self,ui:&mut egui::Ui){
        if let Some(rx)=&self.attesa{
            match rx.try_recv(){
                Ok(stato)=>{self.stato=stato;self.attesa=None;}
                Err(std::sync::mpsc::TryRecvError::Disconnected)=>{
                    self.stato.messaggio="Operazione interrotta".into();self.attesa=None;
                }
                _=>ui.ctx().request_repaint_after(Duration::from_millis(32))
            }
        }
        let mut evento=None;
        let s=&mut self.stato;
        ui.heading(format!("Scorte  /  {}",s.totale));
        ui.add_space(12.);
        ui.add_enabled_ui(self.attesa.is_none(),|ui|{
            ui.horizontal(|ui|{
                ui.label("Cerca");
                let ricerca=ui.text_edit_singleline(&mut s.filtro);
                if ui.button("Cerca").clicked() || (ricerca.lost_focus()&&ui.input(|i|i.key_pressed(egui::Key::Enter))){
                    evento=Some(("cerca",0));
                }
                if ui.button("Tutti").clicked(){evento=Some(("tutti",0));}
            });
            ui.separator();
            egui::ScrollArea::vertical().max_height(220.).show(ui,|ui|{
                for p in &s.righe{
                    if ui.selectable_label(p.id==s.id,p.titolo(s.id)).clicked(){
                        evento=Some(("seleziona",p.id));
                    }
                }
            });
            ui.horizontal(|ui|{
                if ui.button("Precedente").clicked(){evento=Some(("precedente",0));}
                if ui.button("Successivo").clicked(){evento=Some(("successivo",0));}
            });
            ui.separator();
            egui::Grid::new("editor").spacing([15.,12.]).show(ui,|ui|{
                for (etichetta,k) in [("Nome","nome"),("Pezzi","pezzi"),("Prezzo in euro","prezzo")]{
                    ui.label(etichetta);
                    ui.text_edit_singleline(s.testo(k));
                    ui.end_row();
                }
            });
            ui.horizontal(|ui|{
                if ui.button("Annulla").clicked(){evento=Some(("annulla",0));}
                if ui.button("Rileggi").clicked(){evento=Some(("rileggi",0));}
                if ui.button("Salva").clicked(){evento=Some(("salva",0));}
            });
        });
        if self.attesa.is_some(){ui.spinner();}else{ui.label(&s.messaggio);}
        if let Some((azione,id))=evento{self.invia(azione,id);}
    }
}

impl eframe::App for App {
    fn ui(&mut self,ui:&mut egui::Ui,_:&mut eframe::Frame){
        egui::CentralPanel::default().show(ui,|ui|self.disegna(ui));
    }
}

fn main()->eframe::Result{
    eframe::run_native("Scorte · egui",Default::default(),Box::new(|_|{
        let mut app=App::default();
        app.invia("avvio",0);
        Ok(Box::new(app))
    }))
}

#[test]
fn interazione(){
    let ctx=egui::Context::default();
    let mut app=App::default();
    for passo in ponte::casi(){
        passo.imposta(&mut app.stato);
        app.invia(&passo.azione,passo.codice);
        for _ in 0..400{
            let mut disegno=ctx.run_ui(Default::default(),|ctx|{
                egui::CentralPanel::default().show(ctx,|ui|app.disegna(ui));
            });
            // Il test calcola il layout senza inviare texture alla GPU.
            disegno.textures_delta.clear();
            if app.attesa.is_none(){break;}
            std::thread::sleep(Duration::from_millis(10));
        }
        passo.verifica(&app.stato);
    }
}
