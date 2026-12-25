//! Contratto condiviso da egui, iced, GPUI, Slint e Tauri. Nessuna dipendenza grafica.
use serde::{Deserialize,Serialize};
use std::io::Write;
use std::process::{Command,Stdio};
use std::{env,fs};
use std::path::PathBuf;

#[derive(Clone,Debug,Serialize,Deserialize,Default)]
pub struct Riga {
    pub id:i32,
    pub nome:String,
    pub pezzi:String,
    pub prezzo:String,
}

impl Riga {
    pub fn titolo(&self, attivo:i32)->String{
        let segno=if attivo==self.id{"●"}else{"  "};
        format!("{}  {}  ·  {} pz  ·  {} EUR",segno,self.nome,self.pezzi,self.prezzo)
    }
}

#[derive(Clone,Debug,Serialize,Deserialize,Default)]
#[serde(default)]
pub struct Stato {
    pub id:i32,
    pub nome:String,
    pub pezzi:String,
    pub prezzo:String,
    pub filtro:String,
    pub totale:String,
    pub messaggio:String,
    pub esito:String,
    pub righe:Vec<Riga>,
    pub originale:serde_json::Value,
    pub versione:String,
    pub applicato:String,
    pub campo:String,
}

pub const CAMPI:[&str;4]=["filtro","nome","pezzi","prezzo"];
impl Stato {
    pub fn testo(&mut self, nome:&str)->&mut String{
        match nome{
            "filtro"=>&mut self.filtro,"nome"=>&mut self.nome,
            "pezzi"=>&mut self.pezzi,"prezzo"=>&mut self.prezzo,
            _=>panic!("Campo non previsto")
        }
    }
}

#[derive(Clone,Debug,Serialize,Deserialize)]
pub struct Comando {
    pub azione:String,
    pub codice:i32,
    pub stato:Option<Stato>
}

impl Comando {
    pub fn nuovo(azione:&str,codice:i32,stato:&Stato)->Self {
        Self{azione:azione.into(),codice,stato:(azione!="avvio").then(||stato.clone())}
    }
    pub fn richiesta(&self)->Result<Stato,String>{
        let mut cmd=Command::new(env::var("SCORTE_PYTHON").unwrap_or("python".to_owned()));
        #[cfg(windows)] {
            use std::os::windows::process::CommandExt;
            cmd.creation_flags(0x08000000);
        }
        let mut figlio=cmd.current_dir(radice()).args(["-B","motore/sessione.py"])
            .stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::null())
            .spawn().map_err(|_|"Controlla il percorso di Python")?;
        let json=serde_json::to_vec(self).map_err(|_|"Comando non valido")?;
        let scrittura=figlio.stdin.take().ok_or("Canale assente")?.write_all(&json);
        let esito=figlio.wait_with_output().map_err(|_|"Processo interrotto")?;
        if scrittura.is_err()||!esito.status.success(){return Err("Controlla Python e la cartella di avvio".into());}
        serde_json::from_slice(&esito.stdout).map_err(|_|"Risposta non valida".into())
    }
    pub fn esegui(self)->Stato{
        self.richiesta().unwrap_or_else(|messaggio|Stato{
            messaggio,esito:"errore".into(),..self.stato.unwrap_or_default()
        })
    }
}

pub fn radice()->PathBuf{
    env::var_os("SCORTE_ROOT").map(PathBuf::from).unwrap_or_else(||PathBuf::from("."))
}

#[derive(Deserialize)]
pub struct Caso {
    pub azione:String,
    #[serde(default)]
    pub codice:i32,
    pub campi:std::collections::BTreeMap<String,String>,
    atteso:serde_json::Value
}

impl Caso {
    pub fn verifica(&self,stato:&Stato) {
        let dati=serde_json::to_value(stato).unwrap();
        for (k,v) in self.atteso.as_object().unwrap(){
            assert_eq!(dati[k],*v,"{} {}",self.azione,k);
        }
    }
    pub fn imposta(&self,s:&mut Stato) {
        for (k,v) in &self.campi{*s.testo(k)=v.clone();}
    }
}

pub fn casi()->Vec<Caso>{
    assert!(env::var_os("SCORTE_FILE").is_some() && env::var_os("ATLANTE_HTTP").is_none(),"Prova locale isolata richiesta");
    let file=fs::read(radice().join("prove/casi.json")).expect("Mancano i casi");
    serde_json::from_slice(&file).expect("Casi non validi")
}
