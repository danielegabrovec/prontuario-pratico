//! GPUI usa un albero dichiarativo Rust. Gli eventi inviano comandi al modello.
use gpui::{App,Bounds,Context,FocusHandle,KeyDownEvent,Window,WindowBounds,WindowOptions,
    div,prelude::*,px,rgb,size};
use ponte::{Stato,Comando,CAMPI};

struct Scorte {
    dati:Stato,
    attesa:bool,
    focus:FocusHandle,
    campo:usize,
    sostituisci:bool,
}

impl Scorte {
    fn nuova(cx:&mut Context<Self>)->Self{
        Self{dati:Stato::default(),attesa:false,focus:cx.focus_handle(),campo:0,sostituisci:true}
    }

    fn invia(&mut self,azione:&str,id:i32,cx:&mut Context<Self>){
        if self.attesa{return;}
        self.attesa=true;
        cx.notify();
        let comando=Comando::nuovo(azione,id,&self.dati);
        let lavoro=cx.background_executor().spawn(async move{comando.esegui()});
        cx.spawn(async move |vista,cx|{
            let dati=lavoro.await;
            let _=vista.update(cx,|v,cx|{
                if let Some(i)=CAMPI.iter().position(|k|*k==dati.campo){v.campo=i;}
                v.dati=dati;
                v.sostituisci=true;
                v.attesa=false;
                cx.notify();
            });
        }).detach();
    }

    fn digita(&mut self,evento:&KeyDownEvent,_:&mut Window,cx:&mut Context<Self>){
        if self.attesa{return;}
        let t=&evento.keystroke;
        let nome=CAMPI[self.campo];
        match t.key.as_str(){
            "tab"=>{self.campo=(self.campo+if t.modifiers.shift{3}else{1})%4;self.sostituisci=true;},
            "escape"=>self.invia("annulla",0,cx),
            "enter"=>self.invia(if self.campo==0{"cerca"}else{"salva"},0,cx),
            "s" if t.modifiers.control=>self.invia("salva",0,cx),
            "backspace"=>{
                let valore=self.dati.testo(nome);
                if self.sostituisci{valore.clear();}else{valore.pop();}
                self.sostituisci=false;
            },
            _=>if let Some(caratteri)=&t.key_char{
                if !caratteri.chars().any(char::is_control)&&!t.modifiers.control{
                    let valore=self.dati.testo(nome);
                    if self.sostituisci{valore.clear();}
                    if valore.chars().count()<80{valore.push_str(caratteri);}
                    self.sostituisci=false;
                }
            }
        }
        cx.notify();
    }

    fn tasto(&self,id:&'static str,titolo:&'static str,cx:&mut Context<Self>)->impl IntoElement{
        div().id(id).debug_selector(move||id.to_owned()).cursor_pointer()
            .bg(rgb(if id=="salva"{0x006655}else{0x194561})).text_color(rgb(0xffffff))
            .rounded_md().px_4().py_2().child(titolo)
            .on_click(cx.listener(move|v,_,_,cx|v.invia(id,0,cx)))
    }

    fn editor(&self,i:usize,etichetta:&str,valore:&str,cx:&mut Context<Self>)->impl IntoElement{
        div().id(CAMPI[i]).cursor_pointer().flex_1().px_3().py_2().rounded_md()
            .bg(rgb(if self.campo==i{0xccece5}else{0xffffff}))
            .child(format!("{etichetta}  ·  {valore}"))
            .on_click(cx.listener(move|v,_,f,cx|{
                f.focus(&v.focus,cx);
                v.campo=i;
                v.sostituisci=true;
                cx.notify();
            }))
    }
}

impl Render for Scorte {
    fn render(&mut self,_:&mut Window,cx:&mut Context<Self>)->impl IntoElement{
        let d=&self.dati;
        let barre=||div().flex().gap_2().flex_wrap();
        let righe=d.righe.iter().map(|p|{
            let id=p.id;
            div().id(("riga",id as usize)).debug_selector(move||format!("riga-{id}"))
                .bg(rgb(if d.id==id{0xccece5}else{0xffffff})).p_2().rounded_md()
                .cursor_pointer().child(p.titolo(d.id))
                .on_click(cx.listener(move|v,_,_,cx|v.invia("seleziona",id,cx)))
        }).collect::<Vec<_>>();
        div().id("scorte").track_focus(&self.focus).on_key_down(cx.listener(Self::digita))
            .size_full().flex().flex_col().p_5().gap_3().bg(rgb(0xf1f5fa)).text_color(rgb(0x152f4a))
            .child(div().text_xl().child(format!("Scorte  /  {}",d.totale)))
            .child(barre().child(self.editor(0,"Filtro",&d.filtro,cx))
                .child(self.tasto("cerca","Cerca",cx)).child(self.tasto("tutti","Tutti",cx)))
            .child(div().id("lista").flex_1().overflow_y_scroll().flex().flex_col().gap_1().children(righe))
            .child(barre().child(self.tasto("precedente","Precedente",cx))
                .child(self.tasto("successivo","Successivo",cx)))
            .child(barre().child(self.editor(1,"Nome",&d.nome,cx)).child(self.editor(2,"Pezzi",&d.pezzi,cx))
                .child(self.editor(3,"Euro",&d.prezzo,cx)))
            .child(div().text_sm().child("Clic o Tab per scegliere il campo. Digita per sostituire. Invio per confermare."))
            .child(barre().child(self.tasto("annulla","Annulla",cx)).child(self.tasto("rileggi","Rileggi",cx))
                .child(self.tasto("salva","Salva",cx)))
            .child(if self.attesa{"Operazione in corso…".to_owned()}else{d.messaggio.clone()})
    }
}

fn main(){
    gpui_platform::application().run(|cx:&mut App|{
        cx.on_window_closed(|cx,_|if cx.windows().is_empty(){cx.quit()}).detach();
        let opzioni=WindowOptions{
            window_bounds:Some(WindowBounds::Windowed(Bounds::centered(None,size(px(820.),px(600.)),cx))),
            window_min_size:Some(size(px(680.),px(490.))),..Default::default()
        };
        cx.open_window(opzioni,|f,cx|cx.new(|cx|{
            let mut vista=Scorte::nuova(cx);
            f.focus(&vista.focus,cx);
            vista.invia("avvio",0,cx);
            vista
        })).detach_and_log_err(cx);
        cx.activate(true);
    });
}

#[cfg(test)]
mod test{
    use super::*;
    #[gpui::test]
    fn interazione(cx:&mut gpui::TestAppContext){
        let (vista,ui)=cx.add_window_view(|_,cx|Scorte::nuova(cx));
        for passo in ponte::casi(){
            ui.update(|_,cx|vista.update(cx,|v,cx|{
                passo.imposta(&mut v.dati);
                if passo.azione=="avvio"{v.invia("avvio",0,cx);}
                cx.notify();
            }));
            ui.run_until_parked();
            if passo.azione!="avvio"{
                let selettore=if passo.azione=="seleziona"{"riga-2"}else{
                    ["precedente","successivo","annulla","rileggi","cerca","tutti","salva"]
                        .into_iter().find(|k|*k==passo.azione).unwrap()
                };
                let area=ui.debug_bounds(selettore).expect("Controllo assente");
                ui.simulate_click(area.center(),Default::default());
                ui.run_until_parked();
            }
            ui.update(|_,cx|passo.verifica(&vista.read(cx).dati));
        }
    }
}
