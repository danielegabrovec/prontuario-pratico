use diesel::prelude::*;
use diesel::result::Error;
use std::env;
use libsqlite3_sys as _;

diesel::table! {
    articoli (id) {
        id -> Integer,
        nome -> Text,
        pezzi -> Integer,
        centesimi -> Integer,
        versione -> Text,
    }
}

fn main() -> Result<(),Box<dyn std::error::Error>> {
    use articoli::dsl as a;
    let db=&mut SqliteConnection::establish(&env::var("ATLANTE_FILE")?)?;
    diesel::sql_query("PRAGMA foreign_keys=ON").execute(db)?;
    let v1="11111111111111111111111111111111";
    let v2="22222222222222222222222222222222";
    diesel::insert_into(a::articoli)
        .values((a::id.eq(20),a::nome.eq("Agenda"),a::pezzi.eq(1),a::centesimi.eq(125),a::versione.eq(v1)))
        .execute(db)?;
    let nome:String=a::articoli.find(20).select(a::nome).first(db)?;
    assert_eq!(nome,"Agenda");
    let cambia=|db:&mut SqliteConnection|diesel::update(a::articoli.find(20).filter(a::versione.eq(v1)))
        .set((a::pezzi.eq(3),a::versione.eq(v2))).execute(db);
    assert_eq!(cambia(db)?,1);
    assert_eq!(cambia(db)?,0);

    let esito=db.transaction::<(),Error,_>(|conn|{
        diesel::update(a::articoli.find(20)).set(a::pezzi.eq(99)).execute(conn)?;
        Err(Error::RollbackTransaction)
    });
    assert!(matches!(esito,Err(Error::RollbackTransaction)));
    assert_eq!(a::articoli.find(20).select(a::pezzi).first::<i32>(db)?,3);
    let r=diesel::delete(a::articoli.find(20).filter(a::versione.eq(v2))).execute(db)?;
    assert_eq!(r,1);
    assert_eq!(a::articoli.find(20).count().get_result::<i64>(db)?,0);
    println!("Diesel OK");
    Ok(())
}
