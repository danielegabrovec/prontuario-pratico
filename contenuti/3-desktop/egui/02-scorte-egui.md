---
argomento: scorte-egui
titolo: Scorte · egui
intro: Estrai Scorte desktop, segui AVVIO.md e lancia python avvia.py egui. Cerca Penna, correggi la quantità e verifica il totale dopo il salvataggio.
---

## Avviare una finestra con eframe {#scorte-avvio}
sintassi: run_native
cosa: Costruisci lo stato una volta e richiedi il caricamento iniziale.
cerca: egui rust scorte run_native avvio desktop database inventario gui
livello: medio
prova: compila

Il disegno successivo riusa la stessa istanza.

```rust
fn main()->eframe::Result{
    eframe::run_native("Scorte · egui",Default::default(),Box::new(|_|{
        let mut app=App::default();
        app.invia("avvio",0);
        Ok(Box::new(app))
    }))
}
```

## Filtrare con un campo a riga singola {#scorte-cerca}
sintassi: text_edit_singleline
cosa: Controlla nella stessa iterazione la risposta del campo e quella del pulsante.
cerca: egui rust scorte text_edit_singleline cerca desktop database inventario gui
livello: medio
prova: esegui

Salva il comando per eseguirlo a fine disegno.

```rust
ui.horizontal(|ui|{
    ui.label("Cerca");
    let ricerca=ui.text_edit_singleline(&mut s.filtro);
    if ui.button("Cerca").clicked() || (ricerca.lost_focus()&&ui.input(|i|i.key_pressed(egui::Key::Enter))){
        evento=Some(("cerca",0));
    }
    if ui.button("Tutti").clicked(){evento=Some(("tutti",0));}
});
```

## Selezionare una riga in ScrollArea {#scorte-elenco}
sintassi: selectable_label
cosa: Disegna una riga per prodotto e confronta gli ID per evidenziare quella attiva.
cerca: egui rust scorte selectable_label elenco desktop database inventario gui
livello: medio
prova: esegui

Mantieni lo scorrimento separato dai campi di modifica.

```rust
egui::ScrollArea::vertical().max_height(220.).show(ui,|ui|{
    for p in &s.righe{
        if ui.selectable_label(p.id==s.id,p.titolo(s.id)).clicked(){
            evento=Some(("seleziona",p.id));
        }
    }
});
```

## Disporre un editor con Grid {#scorte-editor}
sintassi: Grid::new
cosa: Abbina etichetta e campo nella stessa riga.
cerca: egui rust scorte grid new editor desktop database inventario gui
livello: medio
prova: esegui

Passa una stringa mutabile distinta a ogni editor per conservare le modifiche fra fotogrammi.

```rust
egui::Grid::new("editor").spacing([15.,12.]).show(ui,|ui|{
    for (etichetta,k) in [("Nome","nome"),("Pezzi","pezzi"),("Prezzo in euro","prezzo")]{
        ui.label(etichetta);
        ui.text_edit_singleline(s.testo(k));
        ui.end_row();
    }
});
```

## Raccogliere un comando per fotogramma {#scorte-azioni}
sintassi: Response::clicked
cosa: Memorizza l’azione mentre la vista usa i dati.
cerca: egui rust scorte response clicked azioni desktop database inventario gui
livello: medio
prova: esegui

Invia il comando dopo la chiusura del gruppo per liberare il prestito della bozza.

```rust
    ui.horizontal(|ui|{
        if ui.button("Annulla").clicked(){evento=Some(("annulla",0));}
        if ui.button("Rileggi").clicked(){evento=Some(("rileggi",0));}
        if ui.button("Salva").clicked(){evento=Some(("salva",0));}
    });
});
if self.attesa.is_some(){ui.spinner();}else{ui.label(&s.messaggio);}
if let Some((azione,id))=evento{self.invia(azione,id);}
```

## Aggiornare egui senza bloccare il disegno {#scorte-attesa}
sintassi: try_recv
cosa: Interroga il canale senza attesa e pianifica un nuovo disegno se il lavoro continua.
cerca: egui rust scorte try_recv attesa desktop database inventario gui
livello: medio
prova: esegui

Gestisci anche un mittente disconnesso.

```rust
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
```

## Provare il layout senza GPU {#scorte-test}
sintassi: Context::run_ui
cosa: Esegui il disegno dopo ogni comando fino alla risposta.
cerca: egui rust scorte context run_ui test desktop database inventario gui
livello: medio
prova: esegui

Il test copre stato e composizione della vista, senza simulare clic fisici.

```rust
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
```
