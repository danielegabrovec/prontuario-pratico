use crate::{Articolo, Ris, Op, leggi};
use odbc_api::{ConnectionOptions,Cursor,Environment,IntoParameter};

fn dsn() -> Ris<String> {
    let nome=leggi("ISTANZA")?;
    if !nome.chars().all(|c|c.is_ascii_alphanumeric()||c=='_'){return Err("Istanza non valida".into());}
    Ok(format!(r"Driver={{ODBC Driver 17 for SQL Server}};Server=(localdb)\{nome};Database=tempdb;Trusted_Connection=yes;"))
}

pub fn lista() -> Ris<Vec<Articolo>> {
    let env=Environment::new()?;
    let db=env.connect_with_connection_string(&dsn()?,ConnectionOptions::default())?;
    let mut c=db.execute("SELECT id,nome,pezzi,centesimi,versione FROM articoli",(),Some(5))?
        .ok_or("Cursore non disponibile")?;
    let mut righe=vec![];
    while let Some(mut r)=c.next_row()? {
        let mut p=Articolo::default();
        r.get_data(1,&mut p.id)?;
        let mut nome=Vec::new();
        r.get_wide_text(2,&mut nome)?;
        p.nome=String::from_utf16(&nome)?;
        r.get_data(3,&mut p.pezzi)?;
        r.get_data(4,&mut p.centesimi)?;
        let mut v=Vec::new();
        r.get_text(5,&mut v)?;
        p.versione=String::from_utf8(v)?;
        righe.push(p);
    }
    Ok(righe)
}

pub fn scrivi(op:Op,p:Articolo,v:String)->Ris<bool>{
    let env=Environment::new()?;
    let db=env.connect_with_connection_string(&dsn()?,ConnectionOptions::default())?;
    let mut stmt=db.preallocate()?;
    let risultato=match op {
        Op::Crea=>stmt.execute("INSERT INTO articoli(id,nome,pezzi,centesimi,versione) VALUES(?,?,?,?,?)",
            (&p.id,&p.nome.into_parameter(),&p.pezzi,&p.centesimi,&p.versione.into_parameter())),
        Op::Modifica=>stmt.execute("UPDATE articoli SET nome=?,pezzi=?,centesimi=?,versione=? WHERE id=? AND versione=?",
            (&p.nome.into_parameter(),&p.pezzi,&p.centesimi,&p.versione.into_parameter(),&p.id,&v.into_parameter())),
        Op::Elimina=>stmt.execute("DELETE FROM articoli WHERE id=? AND versione=?",(&p.id,&v.into_parameter()))
    }.map(drop);
    if let Err(e)=risultato {
        if op==Op::Crea && e.to_string().contains("23000"){return Ok(false);}
        return Err(e.into())
    }
    Ok(stmt.row_count()?==Some(1))
}
