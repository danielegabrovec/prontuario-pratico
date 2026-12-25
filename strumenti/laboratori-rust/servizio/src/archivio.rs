//! Una struttura dati, due driver SQL. Le query sono costanti e i valori sono parametri.
use nucleo::Prodotto;
use sqlx::{AnyPool, any::AnyPoolOptions};

type Riga = (i64, String, i64, i64);

fn da_riga((id, nome, pezzi, centesimi): Riga) -> Prodotto {
    Prodotto { id, nome, pezzi, centesimi }
}

pub async fn apri(url: &str) -> Result<AnyPool, sqlx::Error> {
    sqlx::any::install_default_drivers();
    // In memoria due connessioni SQLite creerebbero due database distinti.
    let limite = if url.starts_with("sqlite:") { 1 } else { 4 };
    let pool = AnyPoolOptions::new().max_connections(limite).connect(url).await?;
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
    Ok(pool)
}

pub async fn elenco(pool: &AnyPool) -> Result<Vec<Prodotto>, sqlx::Error> {
    let righe =
        sqlx::query_as::<_, Riga>("SELECT id,nome,pezzi,centesimi FROM atlante_prodotti ORDER BY id")
            .fetch_all(pool)
            .await?;
    Ok(righe.into_iter().map(da_riga).collect())
}

pub async fn cerca(pool: &AnyPool, id: i64) -> Result<Option<Prodotto>, sqlx::Error> {
    let riga =
        sqlx::query_as::<_, Riga>("SELECT id,nome,pezzi,centesimi FROM atlante_prodotti WHERE id=$1")
            .bind(id)
            .fetch_optional(pool)
            .await?;
    Ok(riga.map(da_riga))
}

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

pub async fn elimina(pool: &AnyPool, id: i64) -> Result<bool, sqlx::Error> {
    let esito = sqlx::query("DELETE FROM atlante_prodotti WHERE id=$1").bind(id).execute(pool).await?;
    Ok(esito.rows_affected() == 1)
}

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
