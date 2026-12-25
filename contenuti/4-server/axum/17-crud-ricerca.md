---
argomento: crud-ricerca
titolo: Dati · Filtri e archivi
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Combinare filtri e paginazione {#crud-filtri}
sintassi: minimo massimo dopo limite
cosa: Filtra per quantità e riprendi dal codice precedente.
cerca: axum rust crud api filtri minimo massimo dopo limite ricerca
livello: medio
prova: esegui

I valori opzionali ricevono i predefiniti nel dominio. Un limite fuori intervallo produce None.

```rust
pub fn filtra(mut righe:Vec<Articolo>,f:Filtro)->Option<Vec<Articolo>>{
    let q=pulisci(&f.q.unwrap_or_default());
    let modo=f.modo.as_deref().unwrap_or("prefisso");
    let (min,max)=(f.minimo.unwrap_or(0),f.massimo.unwrap_or(1000000));
    let dopo=f.dopo.unwrap_or(0);
    let limite=f.limite.unwrap_or(20);
    if min<0 || max<min || max>1000000 || dopo<0 || q.chars().count()>80 || !(1..=100).contains(&limite)
        || !matches!(modo,"prefisso"|"contiene"|"simile"|"parole"){return None;}
```

## Cercare anche senza accenti {#crud-normalizza}
sintassi: Unicode NFD
cosa: Cerca CAFFE nel nome Caffè.
cerca: axum rust crud api normalizza unicode nfd ricerca
livello: medio
prova: esegui

La catena di iteratori costruisce una nuova stringa. La normalizzazione non modifica il nome memorizzato.

```rust
fn pulisci(s:&str)->String{
    s.trim().to_lowercase().nfd().filter(|c|!is_combining_mark(*c)).collect()
}
```

## Calcolare la distanza di Levenshtein {#crud-distanza}
sintassi: Levenshtein
cosa: Confronta pena con penna.
cerca: axum rust crud api distanza levenshtein ricerca
livello: medio
prova: esegui

Il vettore dei caratteri della seconda parola consente di accedere alla colonna corrente senza indicizzare la stringa per byte.

```rust
fn distanza(a:&str,b:&str)->usize{
    let y:Vec<char>=b.chars().collect();
    let mut riga:Vec<usize>=(0..=y.len()).collect();
    for (i,c) in a.chars().enumerate(){
        let mut nuova=vec![i+1];
        for (j,d) in y.iter().enumerate(){
            nuova.push((nuova[j]+1).min(riga[j+1]+1).min(riga[j]+usize::from(c!=*d)));
        }
        riga=nuova;
    }
    riga[y.len()]
}
```

## Selezionare la modalità di ricerca {#crud-cerca}
sintassi: prefisso contiene simile parole
cosa: Scegli una ricerca per prefisso, sottostringa, parole o distanza massima uno.
cerca: axum rust crud api cerca prefisso contiene simile parole ricerca
livello: medio
prova: esegui

retain esclude le righe non pertinenti prima del sort e del limite. Il risultato viene restituito in ordine di ID.

```rust
    righe.retain(|p|{
        if p.id<=dopo || !(min..=max).contains(&p.pezzi){return false;}
        let nome=pulisci(&p.nome);
        match modo{
            "simile"=>distanza(&nome,&q)<=1,
            "contiene"=>nome.contains(&q),
            "parole"=>q.split_whitespace().all(|t|nome.split_whitespace().any(|w|w==t)),
            _=>nome.starts_with(&q)
        }
    });
    righe.sort_by_key(|p|p.id);
    righe.truncate(limite);
    Some(righe)
}
```

## Legare i parametri della scrittura {#crud-sql}
sintassi: UPDATE WHERE versione
cosa: Proteggi ogni modifica con codice e versione nella stessa istruzione SQL.
cerca: axum rust crud api sql update where versione ricerca
livello: medio
prova: esegui

SQLx usa marcatori posizionali diversi fra MySQL e PostgreSQL. Mantieni lo stesso ordine quando colleghi i parametri.

```rust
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
```

## Sostituire un documento MongoDB {#crud-mongo}
sintassi: replaceOne
cosa: Usa la versione nel filtro di sostituzione del singolo documento.
cerca: axum rust crud api mongo replaceone ricerca
livello: medio
prova: esegui

Il client costruisce un filtro BSON. La scrittura condizionata riguarda un solo documento.

```rust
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
```

## Confrontare e scrivere in Redis {#crud-redis}
sintassi: HSETNX EVAL
cosa: Crea il campo solo se assente e modifica con uno script Lua.
cerca: axum rust crud api redis hsetnx eval ricerca
livello: medio
prova: esegui

Lo script riceve l’ID come campo dell’hash. Il programma passa separatamente il comando di cancellazione.

```rust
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
```

## Scrivere con la Data API di Supabase {#crud-supabase}
sintassi: PostgREST Prefer
cosa: Applica il filtro per ID e versione alla richiesta.
cerca: axum rust crud api supabase postgrest prefer ricerca
livello: medio
prova: esegui

Il costruttore della richiesta mantiene distinti i filtri e il corpo. La cancellazione non invia il prodotto come JSON.

```rust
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
```
