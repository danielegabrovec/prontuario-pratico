---
argomento: mag-sqlx
titolo: Rust · SQLx con SQLite e PostgreSQL
intro: Laboratorio Rust del magazzino. Scarica il progetto Cargo per trovare il codice nel suo contesto e ripetere le verifiche.
---

## Scegliere SQLite oppure PostgreSQL {#mag-connessione}
sintassi: AnyPoolOptions::new().max_connections(limite)
cosa: Registra i driver SQLx e configura il pool in base all’URL della connessione.
cerca: dbcodice rust magazzino sqlite postgres sqlx connessione pool database
livello: medio
prova: compila

Il laboratorio usa una sola connessione per SQLite, anche quando il file è in memoria. Per PostgreSQL ne ammette fino a quattro.

```rust
pub async fn apri(url: &str) -> Result<AnyPool, sqlx::Error> {
    sqlx::any::install_default_drivers();
    // In memoria due connessioni SQLite creerebbero due database distinti.
    let limite = if url.starts_with("sqlite:") { 1 } else { 4 };
    let pool = AnyPoolOptions::new().max_connections(limite).connect(url).await?;
```

## Preparare la tabella del laboratorio {#mag-tabella}
sintassi: CREATE TABLE IF NOT EXISTS atlante_prodotti
cosa: Imponi una chiave primaria positiva, un nome univoco e intervalli validi per quantità e prezzo.
cerca: dbcodice rust magazzino schema database sqlite postgres crea tabella sqlx
livello: medio
prova: compila

L’istruzione crea una tabella solo se assente. Le modifiche successive a una tabella già esistente richiedono una migrazione.

```rust
sqlx::query(
    "CREATE TABLE IF NOT EXISTS atlante_prodotti (
    id BIGINT PRIMARY KEY NOT NULL CHECK(id>0),
    nome TEXT NOT NULL UNIQUE,
    pezzi BIGINT NOT NULL CHECK(pezzi BETWEEN 0 AND 1000000),
    centesimi BIGINT NOT NULL CHECK(centesimi BETWEEN 0 AND 100000000)
)",
)
.execute(&pool)
.await?;
```

## Trasformare una riga SQL in un prodotto {#mag-riga}
sintassi: query_as::<_, Riga>(...)
cosa: Dichiara i tipi della tupla nello stesso ordine delle colonne e assegna nomi di dominio nella conversione.
cerca: dbcodice rust magazzino riga tupla struct sqlx conversione
livello: medio
prova: compila

Il record è condiviso da API e interfacce. Un cambiamento nell’ordine della query richiede di verificare anche la conversione.

```rust
type Riga = (i64, String, i64, i64);

fn da_riga((id, nome, pezzi, centesimi): Riga) -> Prodotto {
    Prodotto { id, nome, pezzi, centesimi }
}
```

## Leggere tutte le righe con SQLx {#mag-lettura}
sintassi: fetch_all(pool).await
cosa: Ordina per codice e converti ogni tupla nel tipo usato dal servizio.
cerca: dbcodice rust magazzino select fetch_all query_as elenco prodotti
livello: medio
prova: compila

fetch_all raccoglie in memoria l’intero risultato. Con molti record prepara pagine più piccole.

```rust
pub async fn elenco(pool: &AnyPool) -> Result<Vec<Prodotto>, sqlx::Error> {
    let righe =
        sqlx::query_as::<_, Riga>("SELECT id,nome,pezzi,centesimi FROM atlante_prodotti ORDER BY id")
            .fetch_all(pool)
            .await?;
    Ok(righe.into_iter().map(da_riga).collect())
}
```

## Gestire una riga facoltativa {#mag-facoltativo}
sintassi: fetch_optional(pool).await
cosa: Collega un valore al segnaposto della query e distingui il caso assente dall’errore SQL.
cerca: dbcodice rust magazzino bind parametro select fetch_optional sqlx
livello: medio
prova: compila

Un’assenza restituisce Ok(None). Un errore di accesso invece viene propagato al chiamante.

```rust
pub async fn cerca(pool: &AnyPool, id: i64) -> Result<Option<Prodotto>, sqlx::Error> {
    let riga =
        sqlx::query_as::<_, Riga>("SELECT id,nome,pezzi,centesimi FROM atlante_prodotti WHERE id=$1")
            .bind(id)
            .fetch_optional(pool)
            .await?;
    Ok(riga.map(da_riga))
}
```

## Inserire un nome con apostrofo {#mag-inserisci}
sintassi: query(...).bind(&p.nome)
cosa: Associa separatamente i quattro valori della riga al comando di inserimento.
cerca: dbcodice rust magazzino insert bind sqlx sqlite postgresql parametri
livello: medio
prova: compila

Il nome Quaderno d’arte si passa al driver senza concatenarlo al testo SQL. La prova in rete comprende anche un apostrofo ASCII.

```rust
pub async fn inserisci(pool: &AnyPool, p: &Prodotto) -> Result<(), sqlx::Error> {
    sqlx::query("INSERT INTO atlante_prodotti(id,nome,pezzi,centesimi) VALUES ($1,$2,$3,$4)")
        .bind(p.id)
        .bind(&p.nome)
        .bind(p.pezzi)
        .bind(p.centesimi)
        .execute(pool)
        .await?;
    Ok(())
}
```

## Controllare le righe aggiornate {#mag-modifica}
sintassi: rows_affected() == 1
cosa: Aggiorna i campi del prodotto corrispondente all’identificatore. Restituisci un booleano al gestore.
cerca: dbcodice rust magazzino update sqlx righe modificate condizione
livello: medio
prova: compila

Il confronto con uno è possibile perché la chiave è univoca. Prova anche un codice assente.

```rust
pub async fn sostituisci(pool: &AnyPool, p: &Prodotto) -> Result<bool, sqlx::Error> {
    let esito = sqlx::query("UPDATE atlante_prodotti SET nome=$1,pezzi=$2,centesimi=$3 WHERE id=$4")
        .bind(&p.nome)
        .bind(p.pezzi)
        .bind(p.centesimi)
        .bind(p.id)
        .execute(pool)
        .await?;
    Ok(esito.rows_affected() == 1)
}
```

## Verificare la cancellazione per ID {#mag-elimina}
sintassi: DELETE FROM atlante_prodotti WHERE id=$1
cosa: Rimuovi una riga in base al codice e comunica al chiamante se era presente.
cerca: dbcodice rust magazzino delete rimuovere id sqlx parametro
livello: medio
prova: compila

Usa il database del laboratorio. Una seconda eliminazione dello stesso articolo restituisce false.

```rust
pub async fn elimina(pool: &AnyPool, id: i64) -> Result<bool, sqlx::Error> {
    let esito = sqlx::query("DELETE FROM atlante_prodotti WHERE id=$1").bind(id).execute(pool).await?;
    Ok(esito.rows_affected() == 1)
}
```

## Prelevare senza rendere negativa la scorta {#mag-scorta}
sintassi: UPDATE … WHERE pezzi >= $1 RETURNING …
cosa: Controlla la disponibilità ed esegui la sottrazione nella stessa istruzione. Leggi la nuova quantità dalla riga modificata.
cerca: dbcodice rust magazzino update atomico concorrenza scorta prelievo sqlx
livello: medio
prova: compila

Due richieste possono leggere lo stesso valore iniziale. La condizione nell’UPDATE resta valida nel momento in cui avviene la modifica.

```rust
pub async fn preleva(pool: &AnyPool, id: i64, n: i64) -> Result<Option<Prodotto>, sqlx::Error> {
    // La condizione e la modifica appartengono alla stessa istruzione.
    let riga = sqlx::query_as::<_, Riga>(
        "UPDATE atlante_prodotti SET pezzi=pezzi-$1 WHERE id=$2 AND pezzi >= $1 AND $1 > 0
         RETURNING id,nome,pezzi,centesimi",
    )
    .bind(n)
    .bind(id)
    .fetch_optional(pool)
    .await?;
    Ok(riga.map(da_riga))
}
```

## Confermare il lotto solo a fine ciclo {#mag-transazione}
sintassi: pool.begin().await e tx.commit().await
cosa: Passa la stessa transazione a tutte le scritture e confermala dopo l’ultimo inserimento riuscito.
cerca: dbcodice rust magazzino transazione rollback begin commit sqlite postgresql
livello: medio
prova: compila

Se una query fallisce, il punto interrogativo esce dalla funzione. La transazione non confermata viene annullata da SQLx.

```rust
pub async fn lotto(pool: &AnyPool, prodotti: &[Prodotto]) -> Result<(), sqlx::Error> {
    let mut tx = pool.begin().await?;
    for p in prodotti {
        sqlx::query("INSERT INTO atlante_prodotti(id,nome,pezzi,centesimi) VALUES ($1,$2,$3,$4)")
            .bind(p.id)
            .bind(&p.nome)
            .bind(p.pezzi)
            .bind(p.centesimi)
            .execute(&mut *tx)
            .await?;
    }
    tx.commit().await
}
```
