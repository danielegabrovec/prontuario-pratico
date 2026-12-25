mod esercizio;
mod sql;
mod odbc;
mod altri;
mod ricerca;
use axum::{Router,Json,extract::{Path,Query,Request,rejection::JsonRejection},http::{header,HeaderMap,StatusCode as Stato},
    middleware::{self,Next}, response::{IntoResponse,Response},routing::get};
use serde::{Deserialize,Serialize};
use std::env;
use tokio::task::spawn_blocking;

type Ris<T>=Result<T,Box<dyn std::error::Error+Send+Sync>>;
fn leggi(k:&str)->Ris<String>{Ok(env::var(format!("ATLANTE_{k}"))?)}
fn motore()->String{leggi("MOTORE").unwrap_or("sqlite".into())}

#[derive(Default,Serialize,Deserialize,Clone)]
struct Articolo {id:i32,nome:String,pezzi:i32,centesimi:i32,versione:String}
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Dati {id:i32,nome:String,pezzi:i32,centesimi:i32}
#[derive(PartialEq,Eq,Clone,Copy)]
enum Op {Crea,Modifica,Elimina}

fn valida(d:Dati)->Option<Articolo>{
    let nome=d.nome.trim().to_owned();
    if d.id<1 || !(1..=80).contains(&nome.chars().count()) || nome.chars().any(char::is_control)
        || !(0..=1000000).contains(&d.pezzi) || !(0..=100000000).contains(&d.centesimi){return None;}
    Some(Articolo{id:d.id,nome,pezzi:d.pezzi,centesimi:d.centesimi,
        versione:uuid::Uuid::new_v4().simple().to_string()})
}

async fn lista()->Ris<Vec<Articolo>>{
    match motore().as_str(){
        "sqlserver"=>spawn_blocking(odbc::lista).await?,
        "mongo"=>altri::documenti().await,
        "redis"=>spawn_blocking(altri::valori).await?,
        "supabase"=>altri::remoto(None).await,
        _=>sql::lista().await
    }
}

async fn scrivi(op:Op,p:Articolo,v:String)->Ris<bool>{
    match motore().as_str(){
        "sqlserver"=>spawn_blocking(move||odbc::scrivi(op,p,v)).await?,
        "mongo"=>altri::modifica_mongo(op,p,v).await,
        "redis"=>spawn_blocking(move||altri::modifica_redis(op,p,v)).await?,
        "supabase"=>Ok(altri::remoto(Some((op,p,v))).await?.len()==1),
        _=>sql::scrivi(op,p,v).await
    }
}

fn versione(headers:&HeaderMap)->Result<String,Stato>{
    let h=headers.get(header::IF_MATCH).ok_or(Stato::PRECONDITION_REQUIRED)?
        .to_str().map_err(|_|Stato::BAD_REQUEST)?;
    let v=h.strip_prefix('"').and_then(|s|s.strip_suffix('"')).ok_or(Stato::BAD_REQUEST)?;
    if v.len()!=32 || !v.chars().all(|c|c.is_ascii_hexdigit()&&!c.is_uppercase()){return Err(Stato::BAD_REQUEST);}
    Ok(v.to_owned())
}

fn risposta(p:Articolo,stato:Stato)->Response{
    (stato,[(header::ETAG,format!("\"{}\"",p.versione))],Json(p)).into_response()
}

async fn elenco(q:Result<Query<ricerca::Filtro>,axum::extract::rejection::QueryRejection>)->Result<Response,Stato>{
    let f=q.map_err(|_|Stato::UNPROCESSABLE_ENTITY)?.0;
    let tutte=lista().await.map_err(|_|Stato::SERVICE_UNAVAILABLE)?;
    let dati=ricerca::filtra(tutte,f).ok_or(Stato::UNPROCESSABLE_ENTITY)?;
    Ok(Json(dati).into_response())
}

async fn dettaglio(Path(id):Path<i32>)->Result<Response,Stato>{
    let tutte=lista().await.map_err(|_|Stato::SERVICE_UNAVAILABLE)?;
    let r=tutte.into_iter().find(|p|p.id==id).ok_or(Stato::NOT_FOUND)?;
    Ok(risposta(r,Stato::OK))
}

async fn crea(d:Result<Json<Dati>,JsonRejection>)->Result<Response,Stato>{
    let p=valida(d.map_err(|_|Stato::UNPROCESSABLE_ENTITY)?.0).ok_or(Stato::UNPROCESSABLE_ENTITY)?;
    let ok=scrivi(Op::Crea,p.clone(),String::new()).await.map_err(|_|Stato::SERVICE_UNAVAILABLE)?;
    if !ok{return Err(Stato::CONFLICT);}
    Ok(risposta(p,Stato::CREATED))
}

async fn modifica(Path(id):Path<i32>,h:HeaderMap,d:Result<Json<Dati>,JsonRejection>)->Result<Response,Stato>{
    let p=valida(d.map_err(|_|Stato::UNPROCESSABLE_ENTITY)?.0).ok_or(Stato::UNPROCESSABLE_ENTITY)?;
    if p.id!=id{return Err(Stato::BAD_REQUEST);}
    let ok=scrivi(Op::Modifica,p.clone(),versione(&h)?).await.map_err(|_|Stato::SERVICE_UNAVAILABLE)?;
    if !ok{return Err(Stato::PRECONDITION_FAILED);}
    Ok(risposta(p,Stato::OK))
}

async fn elimina(Path(id):Path<i32>,h:HeaderMap)->Result<Stato,Stato>{
    let p=Articolo{id,..Default::default()};
    let ok=scrivi(Op::Elimina,p,versione(&h)?).await.map_err(|_|Stato::SERVICE_UNAVAILABLE)?;
    Ok(if ok{Stato::NO_CONTENT}else{Stato::PRECONDITION_FAILED})
}

async fn autorizza(req:Request,next:Next)->Response{
    let chiave=leggi("API_KEY").unwrap_or_default();
    let mut r=if chiave.len()>=32 && req.headers().get("x-laboratorio").is_some_and(|h|h.as_bytes()==chiave.as_bytes()){
        next.run(req).await
    }else{Stato::UNAUTHORIZED.into_response()};
    r.headers_mut().insert(header::CACHE_CONTROL,header::HeaderValue::from_static("no-store"));
    r
}

#[tokio::main]
async fn main()->Ris<()>{
    sqlx::any::install_default_drivers();
    if env::args().any(|a|a=="--sqlx"){return esercizio::prova().await;}
    if env::args().any(|a|a=="--conta") {
        println!("{}",lista().await?.len());
        return Ok(());
    }
    let router=Router::new()
        .route("/articoli",get(elenco).post(crea))
        .route("/articoli/{id}",get(dettaglio).put(modifica).delete(elimina))
        .layer(middleware::from_fn(autorizza));
    let porta=leggi("HTTP").unwrap_or("58613".into()).parse::<u16>()?;
    let listener=tokio::net::TcpListener::bind(("127.0.0.1",porta)).await?;
    println!("http://{}",listener.local_addr()?);
    axum::serve(listener,router).await?;
    Ok(())
}
