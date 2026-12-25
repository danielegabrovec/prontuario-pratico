use crate::{Articolo,Op,Ris,sql};
use sqlx::Connection;

pub async fn prova()->Ris<()> {
    let v1=uuid::Uuid::new_v4().simple().to_string();
    let v2=uuid::Uuid::new_v4().simple().to_string();
    let mut p=Articolo{id:20,nome:"Agenda".into(),pezzi:1,centesimi:125,versione:v1.clone()};
    assert!(sql::scrivi(Op::Crea,p.clone(),String::new()).await?);
    assert!(sql::lista().await?.iter().any(|r|r.id==20&&r.nome=="Agenda"));
    p.pezzi=3;
    p.versione=v2.clone();
    assert!(sql::scrivi(Op::Modifica,p.clone(),v1.clone()).await?);
    assert!(!sql::scrivi(Op::Modifica,p.clone(),v1).await?);

    let mut db=sql::apri().await?;
    let mut tx=db.begin().await?;
    let cmd=sqlx::query("UPDATE articoli SET pezzi=99 WHERE id=20");
    assert_eq!(cmd.execute(&mut *tx).await?.rows_affected(),1);
    tx.rollback().await?;
    db.close().await?;
    assert!(sql::lista().await?.iter().any(|r|r.id==20&&r.pezzi==3));
    assert!(sql::scrivi(Op::Elimina,p,v2).await?);
    assert!(!sql::lista().await?.iter().any(|r|r.id==20));
    println!("SQLx OK");
    Ok(())
}
