---
argomento: scorte-rust
titolo: Scorte · Ponte fra Rust e Python
intro: Apri il laboratorio Scorte desktop e segui la bozza dalla finestra fino alla conferma nell’archivio.
---

## Descrivere una riga di inventario con Serde {#scorte-riga}
sintassi: Riga
cosa: Conserva i numeri visualizzati come testo e la chiave come intero.
cerca: ponte fra rust e python scorte riga desktop database inventario gui
livello: medio
prova: esegui

Il metodo titolo aggiunge il segno di selezione a una sola riga.

```rust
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
```

## Restituire un riferimento al campo attivo {#scorte-campo}
sintassi: &mut String
cosa: Risolvi il nome interno in un riferimento mutabile.
cerca: ponte fra rust e python scorte mut string campo desktop database inventario
livello: medio
prova: esegui

I nomi ammessi provengono dall’elenco CAMPI del programma.

```rust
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
```

## Creare un comando con stato facoltativo {#scorte-comando}
sintassi: Option
cosa: All’avvio la sessione crea il primo stato.
cerca: ponte fra rust e python scorte option comando desktop database inventario gui
livello: medio
prova: esegui

Per gli altri comandi conserva una copia della bozza con la sua versione.

```rust
impl Comando {
    pub fn nuovo(azione:&str,codice:i32,stato:&Stato)->Self {
        Self{azione:azione.into(),codice,stato:(azione!="avvio").then(||stato.clone())}
    }
```

## Comunicare con Python da Rust {#scorte-json}
sintassi: Command::new
cosa: Scrivi il comando come JSON su un canale dedicato.
cerca: ponte fra rust e python scorte command new json desktop database inventario
livello: medio
prova: esegui

Il processo riceve l’input senza interpolazione in un comando di shell.

```rust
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
```
