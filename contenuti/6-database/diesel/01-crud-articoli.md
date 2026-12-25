---
argomento: crud-articoli
titolo: Dati · Operazioni con Diesel
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Configurare Diesel {#crud-apri}
sintassi: SqliteConnection
cosa: Apri la connessione e attiva le chiavi esterne.
cerca: diesel rust crud orm apri sqliteconnection articoli
livello: medio
prova: esegui

I due token costanti rendono ripetibile la singola prova su dati isolati.

```rust
fn main() -> Result<(),Box<dyn std::error::Error>> {
    use articoli::dsl as a;
    let db=&mut SqliteConnection::establish(&env::var("ATLANTE_FILE")?)?;
    diesel::sql_query("PRAGMA foreign_keys=ON").execute(db)?;
    let v1="11111111111111111111111111111111";
    let v2="22222222222222222222222222222222";
```

## Inserire un prodotto con Diesel {#crud-crea}
sintassi: insert_into
cosa: La tupla di assegnazioni genera la INSERT.
cerca: diesel rust crud orm crea insert_into articoli
livello: medio
prova: esegui

La colonna del reparto usa il valore predefinito.

```rust
diesel::insert_into(a::articoli)
    .values((a::id.eq(20),a::nome.eq("Agenda"),a::pezzi.eq(1),a::centesimi.eq(125),a::versione.eq(v1)))
    .execute(db)?;
```

## Leggere un prodotto con Diesel {#crud-leggi}
sintassi: first
cosa: Seleziona solo il nome per il codice richiesto.
cerca: diesel rust crud orm leggi first articoli
livello: medio
prova: esegui

Il tipo String specifica il valore letto.

```rust
let nome:String=a::articoli.find(20).select(a::nome).first(db)?;
assert_eq!(nome,"Agenda");
```

## Aggiornare un prodotto con Diesel {#crud-modifica}
sintassi: update
cosa: Aggiungi alla chiave un filtro di versione.
cerca: diesel rust crud orm modifica update articoli
livello: medio
prova: esegui

Il comando restituisce il numero di righe interessate.

```rust
let cambia=|db:&mut SqliteConnection|diesel::update(a::articoli.find(20).filter(a::versione.eq(v1)))
    .set((a::pezzi.eq(3),a::versione.eq(v2))).execute(db);
assert_eq!(cambia(db)?,1);
assert_eq!(cambia(db)?,0);
```

## Eseguire il rollback con Diesel {#crud-annulla}
sintassi: RollbackTransaction
cosa: Restituisci esplicitamente RollbackTransaction per annullare la modifica.
cerca: diesel rust crud orm annulla rollbacktransaction articoli
livello: medio
prova: esegui

Il test richiede proprio questo esito.

```rust
let esito=db.transaction::<(),Error,_>(|conn|{
    diesel::update(a::articoli.find(20)).set(a::pezzi.eq(99)).execute(conn)?;
    Err(Error::RollbackTransaction)
});
assert!(matches!(esito,Err(Error::RollbackTransaction)));
assert_eq!(a::articoli.find(20).select(a::pezzi).first::<i32>(db)?,3);
```

## Eliminare un prodotto con Diesel {#crud-elimina}
sintassi: delete
cosa: Eliminare con Diesel.
cerca: diesel rust crud orm elimina delete articoli
livello: medio
prova: esegui

Verifica che una sola riga sia stata rimossa e che la chiave non risulti più presente.

```rust
let r=diesel::delete(a::articoli.find(20).filter(a::versione.eq(v2))).execute(db)?;
assert_eq!(r,1);
assert_eq!(a::articoli.find(20).count().get_result::<i64>(db)?,0);
println!("Diesel OK");
```
