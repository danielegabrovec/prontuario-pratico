use ponte::{Stato,Comando};
use std::cell::RefCell;
use std::rc::Rc;
slint::include_modules!();

fn mostra(ui:&Scorte,s:&Stato){
    ui.set_nome(s.nome.as_str().into());
    ui.set_pezzi(s.pezzi.as_str().into());
    ui.set_prezzo(s.prezzo.as_str().into());
    ui.set_filtro(s.filtro.as_str().into());
    ui.set_messaggio(s.messaggio.as_str().into());
    ui.set_totale(s.totale.as_str().into());
    let righe=s.righe.iter().map(|p|RigaVista{id:p.id,testo:p.titolo(s.id).into()}).collect::<Vec<_>>();
    ui.set_righe(slint::ModelRc::new(slint::VecModel::from(righe)));
    ui.set_attesa(false);
}

fn collega(ui:&Scorte,stato:Rc<RefCell<Stato>>){
    let debole=ui.as_weak();
    ui.on_comando(move|azione,id|{
        let Some(ui)=debole.upgrade() else{return};
        if ui.get_attesa(){return;}
        let mut s=stato.borrow().clone();
        s.nome=ui.get_nome().to_string();
        s.pezzi=ui.get_pezzi().to_string();
        s.prezzo=ui.get_prezzo().to_string();
        s.filtro=ui.get_filtro().to_string();
        let comando=Comando::nuovo(azione.as_str(),id,&s);
        ui.set_attesa(true);
        #[cfg(not(test))]
        {
            let ui=ui.as_weak();
            std::thread::spawn(move||{
                let prossimo=comando.esegui();
                let _=ui.upgrade_in_event_loop(move|ui|{
                    STATO.with(|b|*b.borrow_mut()=prossimo.clone());
                    mostra(&ui,&prossimo);
                });
            });
        }
        #[cfg(test)]
        {
            let prossimo=comando.esegui();
            mostra(&ui,&prossimo);
            *stato.borrow_mut()=prossimo;
        }
    });
}

thread_local!{static STATO:Rc<RefCell<Stato>>=Rc::new(RefCell::new(Stato::default()));}
fn main()->Result<(),slint::PlatformError>{
    let ui=Scorte::new()?;
    STATO.with(|s|collega(&ui,s.clone()));
    ui.invoke_comando("avvio".into(),0);
    ui.run()
}

#[test]
fn interazione(){
    i_slint_backend_testing::init_no_event_loop();
    let ui=Scorte::new().unwrap();
    let stato=Rc::new(RefCell::new(Stato::default()));
    collega(&ui,stato.clone());
    ui.show().unwrap();
    for passo in ponte::casi(){
        for(k,v) in &passo.campi{
            match k.as_str(){
                "filtro"=>ui.set_filtro(v.as_str().into()),"nome"=>ui.set_nome(v.as_str().into()),
                "prezzo"=>ui.set_prezzo(v.as_str().into()),"pezzi"=>ui.set_pezzi(v.as_str().into()),_=>unreachable!()
            }
        }
        if ["avvio","seleziona"].contains(&passo.azione.as_str()){
            ui.invoke_comando(passo.azione.as_str().into(),passo.codice);
        }else{
            let mut nome=passo.azione.clone();
            nome[..1].make_ascii_uppercase();
            let b=i_slint_backend_testing::ElementHandle::find_by_accessible_label(&ui,&nome).next().unwrap();
            b.mock_single_click(slint::platform::PointerEventButton::Left);
        }
        passo.verifica(&stato.borrow());
        assert_eq!(ui.get_pezzi().as_str(),stato.borrow().pezzi);
    }
}
