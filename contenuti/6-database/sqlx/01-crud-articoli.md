---
argomento: crud-articoli
titolo: Dati · Operazioni con SQLx
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Configurare SQLx {#crud-apri}
sintassi: AnyConnection
cosa: Scegli SQLite, PostgreSQL o MySQL con la configurazione del processo.
cerca: sqlx rust crud orm apri anyconnection articoli
livello: medio
prova: esegui

Per SQLite gestisci il percorso Windows separatamente.

```rust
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
```

## Inserire un prodotto con SQLx {#crud-crea}
sintassi: query bind
cosa: Seleziona i segnaposto compatibili con il driver e lega tutti i valori.
cerca: sqlx rust crud orm crea query bind articoli
livello: medio
prova: esegui

La query è una costante.

```rust
Op::Crea => sqlx::query(if my {
    "INSERT INTO articoli(id,nome,pezzi,centesimi,versione) VALUES(?,?,?,?,?)"
} else {
    "INSERT INTO articoli(id,nome,pezzi,centesimi,versione) VALUES($1,$2,$3,$4,$5)"
}).bind(p.id).bind(&p.nome).bind(p.pezzi).bind(p.centesimi).bind(&p.versione),
```

## Leggere un prodotto con SQLx {#crud-leggi}
sintassi: query_as
cosa: Leggi le righe come tuple tipizzate e costruisci i record del dominio.
cerca: sqlx rust crud orm leggi query_as articoli
livello: medio
prova: esegui

Rilascia la connessione dopo la lettura.

```rust
pub async fn lista() -> Ris<Vec<Articolo>> {
    let mut db=apri().await?;
    type Riga=(i32,String,i32,i32,String);
    let righe=sqlx::query_as::<_,Riga>("SELECT id,nome,pezzi,centesimi,versione FROM articoli ORDER BY id")
        .fetch_all(&mut db).await?;
    db.close().await?;
    Ok(righe.into_iter().map(|(id,nome,pezzi,centesimi,versione)|
        Articolo{id,nome,pezzi,centesimi,versione}).collect())
}
```

## Aggiornare un prodotto con SQLx {#crud-modifica}
sintassi: rows_affected
cosa: Il programma prova due aggiornamenti con lo stesso token.
cerca: sqlx rust crud orm modifica rows_affected articoli
livello: medio
prova: esegui

Solo il primo deve modificare il saldo.

```rust
p.pezzi=3;
p.versione=v2.clone();
assert!(sql::scrivi(Op::Modifica,p.clone(),v1.clone()).await?);
assert!(!sql::scrivi(Op::Modifica,p.clone(),v1).await?);
```

## Eseguire il rollback con SQLx {#crud-annulla}
sintassi: rollback
cosa: Passa sempre la stessa transazione all’esecutore.
cerca: sqlx rust crud orm annulla rollback articoli
livello: medio
prova: esegui

Dopo il rollback chiudi e rileggi con una connessione diversa.

```rust
let mut db=sql::apri().await?;
let mut tx=db.begin().await?;
let cmd=sqlx::query("UPDATE articoli SET pezzi=99 WHERE id=20");
assert_eq!(cmd.execute(&mut *tx).await?.rows_affected(),1);
tx.rollback().await?;
db.close().await?;
assert!(sql::lista().await?.iter().any(|r|r.id==20&&r.pezzi==3));
```

## Eliminare un prodotto con SQLx {#crud-elimina}
sintassi: DELETE
cosa: L’esercizio elimina con la versione aggiornata.
cerca: sqlx rust crud orm elimina delete articoli
livello: medio
prova: esegui

Il controllo finale esclude la presenza del codice 20.

```rust
assert!(sql::scrivi(Op::Elimina,p,v2).await?);
assert!(!sql::lista().await?.iter().any(|r|r.id==20));
println!("SQLx OK");
```
