use crate::{Articolo, Ris, Op, leggi};
use mongodb::{Client,bson::{doc,Document}};
use redis::Commands;
use std::time::Duration;

async fn mongo()->Ris<mongodb::Collection<Document>>{
    let porta:u16=leggi("PORTA")?.parse()?;
    let client=Client::with_uri_str(format!("mongodb://127.0.0.1:{porta}/?serverSelectionTimeoutMS=5000")).await?;
    Ok(client.database(&leggi("DB")?).collection("articoli"))
}

pub async fn documenti()->Ris<Vec<Articolo>>{
    let mut righe=mongo().await?.find(doc!{}).await?;
    let mut elenco=vec![];
    while righe.advance().await?{
        let r=righe.deserialize_current()?;
        elenco.push(Articolo{id:r.get_i32("id")?,nome:r.get_str("nome")?.to_owned(),
            pezzi:r.get_i32("pezzi")?,centesimi:r.get_i32("centesimi")?,versione:r.get_str("versione")?.to_owned()});
    }
    Ok(elenco)
}

pub async fn modifica_mongo(op:Op,p:Articolo,v:String)->Ris<bool>{
    let db=mongo().await?;
    let dati=doc!{"_id":p.id,"id":p.id,"nome":p.nome,"pezzi":p.pezzi,"centesimi":p.centesimi,"versione":p.versione};
    let filtro=doc!{"_id":p.id,"versione":v};
    match op {
        Op::Crea=>match db.insert_one(dati).await {
            Err(e) if e.to_string().contains("E11000")=>Ok(false),
            r=>{r?;Ok(true)}
        },
        Op::Modifica=>Ok(db.replace_one(filtro,dati).await?.matched_count==1),
        Op::Elimina=>Ok(db.delete_one(filtro).await?.deleted_count==1)
    }
}

fn cache()->Ris<redis::Connection>{
    let porta:u16=leggi("PORTA")?.parse()?;
    let db=redis::Client::open(format!("redis://127.0.0.1:{porta}/"))?
        .get_connection_with_timeout(Duration::from_secs(5))?;
    db.set_read_timeout(Some(Duration::from_secs(5)))?;
    Ok(db)
}

const CHIAVE:&str="inventario:v2";
pub fn valori()->Ris<Vec<Articolo>>{
    let righe:Vec<String>=cache()?.hvals(CHIAVE)?;
    Ok(righe.into_iter().map(|s|serde_json::from_str(&s)).collect::<Result<_,_>>()?)
}

pub fn modifica_redis(op:Op,p:Articolo,v:String)->Ris<bool>{
    let mut db=cache()?;
    let dati=serde_json::to_string(&p)?;
    if op==Op::Crea {return Ok(db.hset_nx(CHIAVE,p.id,dati)?);}
    let script=redis::Script::new(r#"
        local r=redis.call('HGET',KEYS[1],ARGV[1])
        if not r or cjson.decode(r).versione~=ARGV[2] then return 0 end
        if ARGV[3]=='1' then return redis.call('HDEL',KEYS[1],ARGV[1]) end
        redis.call('HSET',KEYS[1],ARGV[1],ARGV[4]); return 1
    "#);
    let n:i32=script.key(CHIAVE).arg(p.id).arg(v).arg(i32::from(op==Op::Elimina)).arg(dati).invoke(&mut db)?;
    Ok(n==1)
}

pub async fn remoto(modifica:Option<(Op,Articolo,String)>)->Ris<Vec<Articolo>>{
    use reqwest::Method;
    let porta:u16=leggi("PORTA")?.parse()?;
    let http=reqwest::Client::builder().timeout(Duration::from_secs(5))
        .redirect(reqwest::redirect::Policy::none()).build()?;
    let url=format!("http://127.0.0.1:{porta}/articoli");
    let mut crea=false;
    let richiesta=if let Some((op,p,v))=modifica{
        crea=op==Op::Crea;
        let verbo=match op{Op::Crea=>Method::POST,Op::Modifica=>Method::PATCH,Op::Elimina=>Method::DELETE};
        let mut req=http.request(verbo,url).header("Prefer","return=representation");
        if !crea {req=req.query(&[("id",format!("eq.{}",p.id)),("versione",format!("eq.{v}"))]);}
        if op!=Op::Elimina {req=req.json(&p);}
        req
    }else{http.get(url)};
    let r=richiesta.bearer_auth(leggi("SESSIONE")?).send().await?;
    if crea && r.status().as_u16()==409{return Ok(vec![]);}
    Ok(r.error_for_status()?.json().await?)
}
