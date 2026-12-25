---
argomento: servizi-spring
titolo: API · Spring Boot
intro: Estrai il laboratorio Backend e segui AVVIO.md. Prova node avvia.mjs spring e apri il collegamento locale mostrato nella console.
---

## Collegare Spring Boot a SQLite con JDBC {#servizi-connessione}
sintassi: spring.datasource.url
cosa: Apri in lettura e scrittura un file esistente e abilita le chiavi esterne.
cerca: spring boot java api backend datasource url connessione sqlite crud database scorte
livello: medio
prova: esegui

Il pool limita le connessioni, ma SQLite ammette comunque un solo scrittore alla volta.

```java
var file = Path.of(System.getenv("ATLANTE_FILE")).toAbsolutePath();
if (!Files.isRegularFile(file) || System.getenv("ATLANTE_API_KEY").length() < 32)
    throw new IllegalStateException("Prepara archivio e chiave");
var app = new SpringApplication(Inventario.class);
app.setDefaultProperties(Map.of(
    "server.address", "127.0.0.1",
    "server.port", System.getenv("ATLANTE_HTTP"),
    "spring.datasource.url", "jdbc:sqlite:" + file.toUri().toASCIIString()
        + "?mode=rw&busy_timeout=5000&foreign_keys=on&transaction_mode=IMMEDIATE",
    "spring.datasource.hikari.maximum-pool-size", "4",
    "spring.sql.init.mode", "never",
    "spring.main.banner-mode", "off"));
app.run(args);
```

## Mappare una riga SQL su un record Java {#servizi-modello}
sintassi: RowMapper
cosa: Centralizza la proiezione delle cinque colonne e leggi i valori per nome.
cerca: spring boot java api backend rowmapper modello sqlite crud database scorte
livello: medio
prova: esegui

La stessa funzione costruisce gli oggetti per la lista e per il dettaglio.

```java
@Repository
class Deposito {
    private final JdbcTemplate db;
    private static final String SELECT = "SELECT id,nome,pezzi,centesimi,versione FROM articoli ";
    private static final RowMapper<Articolo> RIGA = (r,n) -> new Articolo(
        r.getInt("id"), r.getString("nome"), r.getInt("pezzi"),
        r.getInt("centesimi"), r.getString("versione"));

    Deposito(JdbcTemplate db) { this.db = db; }
```

## Associare il controller alla risorsa REST {#servizi-rotte}
sintassi: @RequestMapping
cosa: Assegna il percorso comune alla classe e inietta il deposito nel costruttore.
cerca: spring boot java api backend requestmapping rotte sqlite crud database scorte
livello: medio
prova: esegui

I metodi aggiungono soltanto la parte specifica della rotta.

```java
@RestController
@RequestMapping("/articoli")
class Risorsa {
    private final Deposito db;
    Risorsa(Deposito db) { this.db=db; }
```

## Filtrare le richieste prima del controller {#servizi-accesso}
sintassi: OncePerRequestFilter
cosa: Imposta no-store e confronta i byte della chiave temporanea.
cerca: spring boot java api backend onceperrequestfilter accesso sqlite crud database scorte
livello: medio
prova: esegui

In assenza di credenziali interrompi la catena prima che venga aperta una transazione.

```java
@Override
protected void doFilterInternal(HttpServletRequest richiesta, HttpServletResponse risposta,
                                FilterChain catena) throws ServletException, IOException {
    risposta.setHeader("Cache-Control", "no-store");
    var valore = richiesta.getHeader("X-Laboratorio");
    if (valore == null || !MessageDigest.isEqual(chiave, valore.getBytes(StandardCharsets.UTF_8))) {
        risposta.setStatus(401);
        return;
    }
    catena.doFilter(richiesta, risposta);
}
```

## Scorrere una ricerca con JdbcTemplate {#servizi-filtro}
sintassi: queryForStream
cosa: Lega cursore e soglie con parametri separati.
cerca: spring boot java api backend queryforstream filtro sqlite crud database scorte
livello: medio
prova: esegui

Applica la corrispondenza testuale prima del limite e chiudi lo stream anche quando hai già abbastanza risultati.

```java
List<Articolo> elenco(Filtro f) {
    var sql = SELECT+"WHERE id>? AND pezzi BETWEEN ? AND ? ORDER BY id";
    try (var righe = db.queryForStream(sql, RIGA, f.dopo(), f.minimo(), f.massimo())) {
        return righe.filter(f::accetta).limit(f.limite()).toList();
    }
}
```

## Recuperare una riga con JdbcTemplate {#servizi-lettura}
sintassi: JdbcTemplate.query
cosa: La chiave primaria seleziona al massimo una riga.
cerca: spring boot java api backend jdbctemplate query lettura sqlite crud database scorte
livello: medio
prova: esegui

Se lo stream è vuoto solleva un rifiuto 404 invece di restituire un oggetto con campi fittizi.

```java
Articolo leggi(int id) {
    return db.query(SELECT+"WHERE id=?",RIGA,id).stream().findFirst()
        .orElseThrow(() -> new Rifiuto(404));
}
```

## Inserire senza sostituire una riga esistente {#servizi-creazione}
sintassi: ON CONFLICT DO NOTHING
cosa: Ignora esclusivamente il conflitto sulla chiave primaria.
cerca: spring boot java api backend on conflict do nothing creazione sqlite crud
livello: medio
prova: esegui

Il metodo distingue il nuovo inserimento dal duplicato attraverso il numero di righe scritte.

```java
@Transactional
public void crea(Articolo p) {
    int n = db.update("INSERT INTO articoli(id,nome,pezzi,centesimi,versione) "+
        "VALUES (?,?,?,?,?) ON CONFLICT(id) DO NOTHING",
        p.id(),p.nome(),p.pezzi(),p.centesimi(),p.versione());
    if (n!=1) throw new Rifiuto(409);
}
```

## Aggiornare con una transazione Spring {#servizi-modifica}
sintassi: @Transactional
cosa: Usa la vecchia versione nella clausola WHERE e la nuova nel SET.
cerca: spring boot java api backend transactional modifica sqlite crud database scorte
livello: medio
prova: esegui

L’eccezione applicativa è unchecked e interrompe la transazione se il conteggio non è uno.

```java
@Transactional
public void modifica(Articolo p, String attesa) {
    int n = db.update("UPDATE articoli SET nome=?,pezzi=?,centesimi=?,versione=? "+
            "WHERE id=? AND versione=?",
            p.nome(),p.pezzi(),p.centesimi(),p.versione(),p.id(),attesa);
    if (n!=1) throw new Rifiuto(412);
}
```

## Proteggere DELETE con JDBC {#servizi-elimina}
sintassi: JdbcTemplate.update
cosa: Associa due parametri alla cancellazione e conta le righe.
cerca: spring boot java api backend jdbctemplate update elimina sqlite crud database scorte
livello: medio
prova: esegui

Dopo la ricreazione dello stesso ID il token della vecchia riga non è più valido.

```java
@Transactional
public void elimina(int id, String attesa) {
    int n = db.update("DELETE FROM articoli WHERE id=? AND versione=?",id,attesa);
    if (n!=1) throw new Rifiuto(412);
}
```

## Inviare una risposta HTTP con ETag in Java {#servizi-risposta}
sintassi: ResponseEntity.eTag
cosa: Costruisci la risposta a partire dal record scritto o letto.
cerca: spring boot java api backend responseentity etag risposta sqlite crud database scorte
livello: medio
prova: esegui

Il costruttore HTTP prepara il validatore di versione e il convertitore JSON serializza il corpo.

```java
private ResponseEntity<Articolo> risposta(int stato,Articolo p) {
    return ResponseEntity.status(stato).eTag(p.versione()).body(p);
}
```
