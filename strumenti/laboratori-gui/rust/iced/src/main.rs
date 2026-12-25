use iced::{Element,Task,Length};
use iced::widget::{button,text_input,column,row,text,scrollable,container};
use ponte::{Stato,Comando};

#[derive(Default)]
struct Scorte {stato:Stato,attesa:bool}
#[derive(Clone,Debug)]
enum Evento {
    Testo(&'static str,String),
    Azione(&'static str,i32),
    Ricevuto(Stato)
}

impl Scorte {
    fn avvio()->(Self,Task<Evento>){
        let mut app=Self::default();
        let lettura=app.aggiorna(Evento::Azione("avvio",0));
        (app,lettura)
    }

    fn aggiorna(&mut self,evento:Evento)->Task<Evento>{
        match evento {
            Evento::Ricevuto(stato)=>{self.stato=stato;self.attesa=false;}
            Evento::Testo(nome,valore) if !self.attesa=>*self.stato.testo(nome)=valore,
            Evento::Azione(op,id) if !self.attesa=>{
                self.attesa=true;
                let comando=Comando::nuovo(op,id,&self.stato);
                return Task::perform(async move {
                    tokio::task::spawn_blocking(move||comando.esegui()).await.expect("Lavoro interrotto")
                },Evento::Ricevuto);
            }
            _=>()
        }
        Task::none()
    }

    fn vista(&self)->Element<'_,Evento>{
        let s=&self.stato;
        let tasto=|titolo:&'static str,op|button(titolo).padding(10)
            .on_press_maybe((!self.attesa).then_some(Evento::Azione(op,0)));
        let editor=|k,etichetta:&'static str,valore:&String|{
            let campo=text_input(etichetta,valore).padding(10);
            if self.attesa{campo}else{campo.on_input(move|v|Evento::Testo(k,v))}
        };
        let elenco=column(s.righe.iter().map(|p|{
            button(text(p.titolo(s.id))).width(Length::Fill).padding(9)
                .on_press_maybe((!self.attesa).then_some(Evento::Azione("seleziona",p.id))).into()
        })).spacing(5);
        let pannello=column![
            text(format!("Scorte  /  {}",s.totale)).size(26),
            row![editor("filtro","Nome prodotto",&s.filtro).on_submit(Evento::Azione("cerca",0)),
                 tasto("Cerca","cerca"),tasto("Tutti","tutti")].spacing(8),
            scrollable(elenco).height(170),
            row![tasto("Precedente","precedente"),tasto("Successivo","successivo")].spacing(8),
            text("Nome, pezzi e prezzo unitario"),
            row![editor("nome","Nome",&s.nome),editor("pezzi","Pezzi",&s.pezzi),
                 editor("prezzo","Euro",&s.prezzo)].spacing(8),
            row![tasto("Annulla","annulla"),tasto("Rileggi","rileggi"),tasto("Salva","salva")].spacing(8),
            text(if self.attesa{"Operazione in corso…"}else{&s.messaggio})
        ].spacing(12);
        container(scrollable(pannello)).padding(18).into()
    }
}

fn main()->iced::Result {
    iced::application(Scorte::avvio,Scorte::aggiorna,Scorte::vista)
        .title("Scorte · iced").window_size((760.,560.)).run()
}

#[test]
fn interazione(){
    let mut app=Scorte::default();
    for passo in ponte::casi(){
        for(k,v) in &passo.campi{
            let campo=*ponte::CAMPI.iter().find(|x|**x==k).unwrap();
            let _=app.aggiorna(Evento::Testo(campo,v.clone()));
        }
        let comando=Comando::nuovo(&passo.azione,passo.codice,&app.stato);
        let _=app.aggiorna(Evento::Ricevuto(comando.esegui()));
        let _=app.vista();
        passo.verifica(&app.stato);
    }
}
