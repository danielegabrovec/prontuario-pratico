---
argomento: crud-api
titolo: Dati · CRUD e concorrenza
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Proteggere le operazioni HTTP {#crud-autorizza}
sintassi: X-Laboratorio
cosa: Invia la chiave temporanea in ogni richiesta.
cerca: axum rust crud api autorizza x laboratorio
livello: medio
prova: esegui

Il middleware avvolge tutto il router. Qui la chiave serve soltanto per la prova su loopback.

```rust
async fn autorizza(req:Request,next:Next)->Response{
    let chiave=leggi("API_KEY").unwrap_or_default();
    let mut r=if chiave.len()>=32 && req.headers().get("x-laboratorio").is_some_and(|h|h.as_bytes()==chiave.as_bytes()){
        next.run(req).await
    }else{Stato::UNAUTHORIZED.into_response()};
    r.headers_mut().insert(header::CACHE_CONTROL,header::HeaderValue::from_static("no-store"));
    r
}
```

## Rifiutare i campi non ammessi {#crud-valida}
sintassi: 422
cosa: Rifiuta un campo aggiunto dal chiamante e una quantità negativa.
cerca: axum rust crud api valida 422
livello: medio
prova: esegui

La struttura Dati usa deny_unknown_fields. La conversione in Articolo aggiunge una versione generata dal server.

```rust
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
```

## Creare un prodotto con versione {#crud-crea}
sintassi: POST /articoli
cosa: Crea il prodotto 4 per 333 centesimi.
cerca: axum rust crud api crea post articoli
livello: medio
prova: esegui

Il gestore distingue l’errore JSON dal conflitto. Un errore di accesso al database viene riportato come indisponibilità del servizio.

```rust
async fn crea(d:Result<Json<Dati>,JsonRejection>)->Result<Response,Stato>{
    let p=valida(d.map_err(|_|Stato::UNPROCESSABLE_ENTITY)?.0).ok_or(Stato::UNPROCESSABLE_ENTITY)?;
    let ok=scrivi(Op::Crea,p.clone(),String::new()).await.map_err(|_|Stato::SERVICE_UNAVAILABLE)?;
    if !ok{return Err(Stato::CONFLICT);}
    Ok(risposta(p,Stato::CREATED))
}
```

## Leggere la riga con il suo ETag {#crud-leggi}
sintassi: GET /articoli/4
cosa: Recupera la versione corrente prima della modifica.
cerca: axum rust crud api leggi get articoli 4
livello: medio
prova: esegui

Il parametro Path arriva già convertito in un intero. find termina alla prima corrispondenza nella copia letta dal motore.

```rust
async fn dettaglio(Path(id):Path<i32>)->Result<Response,Stato>{
    let tutte=lista().await.map_err(|_|Stato::SERVICE_UNAVAILABLE)?;
    let r=tutte.into_iter().find(|p|p.id==id).ok_or(Stato::NOT_FOUND)?;
    Ok(risposta(r,Stato::OK))
}
```

## Restituire una versione al client {#crud-etag}
sintassi: ETag
cosa: Restituisci la versione fra virgolette nella risposta.
cerca: axum rust crud api etag
livello: medio
prova: esegui

La tupla contiene stato, header e corpo JSON. L’etichetta viene ricavata prima di trasferire il prodotto alla risposta.

```rust
fn risposta(p:Articolo,stato:Stato)->Response{
    (stato,[(header::ETAG,format!("\"{}\"",p.versione))],Json(p)).into_response()
}
```

## Verificare la versione in ingresso {#crud-condizione}
sintassi: If-Match
cosa: Richiedi l’intestazione prima di aggiornare o eliminare.
cerca: axum rust crud api condizione if match
livello: medio
prova: esegui

Controlla i delimitatori con strip_prefix e strip_suffix. La versione è opaca per il chiamante.

```rust
fn versione(headers:&HeaderMap)->Result<String,Stato>{
    let h=headers.get(header::IF_MATCH).ok_or(Stato::PRECONDITION_REQUIRED)?
        .to_str().map_err(|_|Stato::BAD_REQUEST)?;
    let v=h.strip_prefix('"').and_then(|s|s.strip_suffix('"')).ok_or(Stato::BAD_REQUEST)?;
    if v.len()!=32 || !v.chars().all(|c|c.is_ascii_hexdigit()&&!c.is_uppercase()){return Err(Stato::BAD_REQUEST);}
    Ok(v.to_owned())
}
```

## Aggiornare solo la versione letta {#crud-modifica}
sintassi: PUT /articoli/4
cosa: Invia insieme il nuovo contenuto e la versione precedente.
cerca: axum rust crud api modifica put articoli 4
livello: medio
prova: esegui

La versione viene controllata dal driver nella stessa operazione. In caso di conflitto restituisci PRECONDITION_FAILED e rileggi il record.

```rust
async fn modifica(Path(id):Path<i32>,h:HeaderMap,d:Result<Json<Dati>,JsonRejection>)->Result<Response,Stato>{
    let p=valida(d.map_err(|_|Stato::UNPROCESSABLE_ENTITY)?.0).ok_or(Stato::UNPROCESSABLE_ENTITY)?;
    if p.id!=id{return Err(Stato::BAD_REQUEST);}
    let ok=scrivi(Op::Modifica,p.clone(),versione(&h)?).await.map_err(|_|Stato::SERVICE_UNAVAILABLE)?;
    if !ok{return Err(Stato::PRECONDITION_FAILED);}
    Ok(risposta(p,Stato::OK))
}
```

## Eliminare senza cancellare dati nuovi {#crud-elimina}
sintassi: DELETE /articoli/4
cosa: Confronta anche la versione prima di cancellare.
cerca: axum rust crud api elimina delete articoli 4
livello: medio
prova: esegui

La struttura temporanea contiene solo il codice utile al driver. Una versione superata restituisce 412.

```rust
async fn elimina(Path(id):Path<i32>,h:HeaderMap)->Result<Stato,Stato>{
    let p=Articolo{id,..Default::default()};
    let ok=scrivi(Op::Elimina,p,versione(&h)?).await.map_err(|_|Stato::SERVICE_UNAVAILABLE)?;
    Ok(if ok{Stato::NO_CONTENT}else{Stato::PRECONDITION_FAILED})
}
```
