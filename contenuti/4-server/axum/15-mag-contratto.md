---
argomento: mag-contratto
titolo: Magazzino · Client e risposte di errore
intro: Dal comando di lettura alla gestione di un prelievo concorrente, con dati dimostrativi e verifiche ripetibili.
---

## Leggere l’API dalle due interfacce {#mag-client}
sintassi: reqwest::blocking::Client
cosa: Condividi tra i due client Rust una lettura iniziale con timeout, decodifica JSON e controllo di ogni riga.
cerca: axum rust magazzino rete client reqwest json gpui slint
livello: medio
prova: compila

Il client viene usato prima dell’apertura della finestra. Per aggiornamenti periodici esegui le richieste fuori dal ciclo grafico.

```rust
pub fn carica(porta: u16) -> Result<Vec<Prodotto>, Box<dyn Error>> {
    let client = reqwest::blocking::Client::builder()
        .timeout(Duration::from_secs(4))
        .redirect(reqwest::redirect::Policy::none())
        .no_proxy()
        .build()?;
    let righe = client
        .get(format!("http://127.0.0.1:{porta}/prodotti"))
        .send()?
        .error_for_status()?
        .json::<Vec<Prodotto>>()?;
    righe.into_iter().map(|p| p.valida().map_err(Into::into)).collect()
}
```

## Prelevare una quantità con POST {#mag-prelievo}
sintassi: POST /prodotti/{id}/prelievo
cosa: Convalida i pezzi prima della scrittura. Se il database non restituisce la riga, separa il codice assente dalla scorta insufficiente.
cerca: axum rust magazzino prelievo concorrenza scorta 409 post
livello: medio
prova: compila

Con quattro pezzi disponibili, invia due richieste da tre. La prima lascia un pezzo, la seconda riceve 409.

```rust
if d.pezzi <= 0 {
    return Err(Errore(StatusCode::UNPROCESSABLE_ENTITY, "Quantità non valida"));
}
if let Some(p) = archivio::preleva(&pool, id, d.pezzi).await? {
    return Ok(Json(p));
}
if archivio::cerca(&pool, id).await?.is_none() {
    return Err(assente());
}
Err(Errore(StatusCode::CONFLICT, "Scorta insufficiente"))
```

## Gestire una risposta di errore JSON {#mag-rifiuto}
sintassi: impl IntoResponse for Errore
cosa: Trasforma lo stato e il messaggio in una risposta JSON per gli errori definiti dal servizio.
cerca: axum rust magazzino json intoresponse errore statuscode risposta
livello: medio
prova: compila

Il campo errore è riservato ai messaggi del dominio. Gli errori automatici degli estrattori Axum possono invece usare una risposta testuale.

```rust
struct Errore(StatusCode, &'static str);

impl IntoResponse for Errore {
    fn into_response(self) -> Response {
        (self.0, Json(json!({"errore":self.1}))).into_response()
    }
}
```

## Verificare il rollback con un duplicato {#mag-prova-lotto}
sintassi: assert!(archivio::elenco(&pool).await?.is_empty())
cosa: Provoca un conflitto di nome nel secondo prodotto e controlla che non resti nemmeno il primo.
cerca: axum rust magazzino transazione test rollback duplicato importazione
livello: medio
prova: compila

Esegui poi un lotto valido e controlla il filtro. Confronta la prova in memoria con le istruzioni per verificare la persistenza dopo il riavvio.

```rust
#[tokio::test]
async fn importazione_atomica() {
    let pool = archivio::apri("sqlite::memory:").await.unwrap();
    let app = router(pool.clone());
    let mut dati = nucleo::campione();
    dati[1].nome = dati[0].nome.clone();
    assert_eq!(richiesta(&app, "POST", "/importa", json!(dati)).await.0, 409);
    assert!(archivio::elenco(&pool).await.unwrap().is_empty());
    assert_eq!(richiesta(&app, "POST", "/importa", json!(nucleo::campione())).await.0, 201);
    let (_, r) = richiesta(&app, "GET", "/prodotti?q=ENN&minimo=2", Value::Null).await;
    assert_eq!(r.as_array().unwrap().len(), 1);
    assert_eq!(r[0]["nome"], "Penna");
}
```
