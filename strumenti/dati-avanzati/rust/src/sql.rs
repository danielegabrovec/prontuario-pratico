use crate::{Articolo, Ris, Op, leggi};
use sqlx::{AnyConnection, Connection};

pub async fn apri() -> Ris<AnyConnection> {
    let motore = leggi("MOTORE")?;
    let url = if motore == "sqlite" {
        let percorso=leggi("FILE")?.replace('\\',"/").replace('%',"%25").replace('#',"%23").replace('?',"%3F");
        format!("sqlite:{percorso}?mode=rw")
    } else {
        let protocollo = if motore=="pg" {"postgres"} else {"mysql"};
        let mut u = reqwest::Url::parse(&format!("{}://127.0.0.1",protocollo))?;
        u.set_port(Some(leggi("PORTA")?.parse()?)).map_err(|_|"Porta non valida")?;
        u.set_username(&leggi("UTENTE")?).map_err(|_|"Utente non valido")?;
        if let Ok(p)=leggi("PASSWORD"){u.set_password(Some(&p)).map_err(|_|"Password non valida")?;}
        u.set_path(&leggi("DB")?);
        u.to_string()
    };
    Ok(AnyConnection::connect(&url).await?)
}

pub async fn lista() -> Ris<Vec<Articolo>> {
    let mut db=apri().await?;
    type Riga=(i32,String,i32,i32,String);
    let righe=sqlx::query_as::<_,Riga>("SELECT id,nome,pezzi,centesimi,versione FROM articoli ORDER BY id")
        .fetch_all(&mut db).await?;
    db.close().await?;
    Ok(righe.into_iter().map(|(id,nome,pezzi,centesimi,versione)|
        Articolo{id,nome,pezzi,centesimi,versione}).collect())
}

pub async fn scrivi(op:Op,p:Articolo,v:String) -> Ris<bool> {
    let mut db=apri().await?;
    let my=leggi("MOTORE")?=="mysql";
    let query=match op {
        Op::Crea => sqlx::query(if my {
            "INSERT INTO articoli(id,nome,pezzi,centesimi,versione) VALUES(?,?,?,?,?)"
        } else {
            "INSERT INTO articoli(id,nome,pezzi,centesimi,versione) VALUES($1,$2,$3,$4,$5)"
        }).bind(p.id).bind(&p.nome).bind(p.pezzi).bind(p.centesimi).bind(&p.versione),
        Op::Modifica => sqlx::query(if my {
            "UPDATE articoli SET nome=?,pezzi=?,centesimi=?,versione=? WHERE id=? AND versione=?"
        } else {
            "UPDATE articoli SET nome=$1,pezzi=$2,centesimi=$3,versione=$4 WHERE id=$5 AND versione=$6"
        }).bind(&p.nome).bind(p.pezzi).bind(p.centesimi).bind(&p.versione).bind(p.id).bind(v),
        Op::Elimina => sqlx::query(if my {
            "DELETE FROM articoli WHERE id=? AND versione=?"
        } else {
            "DELETE FROM articoli WHERE id=$1 AND versione=$2"
        }).bind(p.id).bind(v)
    };
    let esito=query.execute(&mut db).await;
    db.close().await?;
    match esito {
        Err(e) if op==Op::Crea && e.as_database_error().is_some_and(|e|e.is_unique_violation())=>Ok(false),
        r=>Ok(r?.rows_affected()==1)
    }
}
