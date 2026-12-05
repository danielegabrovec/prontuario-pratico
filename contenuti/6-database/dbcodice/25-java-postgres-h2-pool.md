---
argomento: java-postgres-h2-pool
titolo: Java con PostgreSQL, MariaDB, H2 e HikariCP (JDBC)
intro: JDBC con altri database: gli URL e i tipi di PostgreSQL, il COPY, il tempo massimo di una query, MariaDB, H2 in memoria per i test e il pool di connessioni HikariCP. Gli URL arrivano da variabili d’ambiente.
---

## Collegarsi a PostgreSQL {#java-pg-connetti}
sintassi: DriverManager.getConnection("jdbc:postgresql://host:5432/database?user=…&password=…")
cosa: L’URL `jdbc:postgresql://…` sceglie il driver di PostgreSQL. Utente e password possono stare nell’URL o essere passati come secondo e terzo argomento.
cerca: jdbc:postgresql DriverManager getConnection URL PostgreSQL driver connessione connettersi collegarsi getMetaData versione
concetto: dbcodice.connetti
livello: base
vedi: dbcodice.java-apri, dbcodice.node-pg-apri

L’URL qui viene dalla variabile d’ambiente `PG_JDBC_URL`: indirizzo e password non vanno scritti nel sorgente.

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection(System.getenv("PG_JDBC_URL"))) {
    DatabaseMetaData meta = conn.getMetaData();
    System.out.println(meta.getDatabaseProductName() + " " + meta.getDatabaseMajorVersion());
}
```

```uscita
PostgreSQL 18
```

## Inserire una riga e ottenere l’id {#java-pg-inserisci}
sintassi: INSERT … RETURNING id · ps.executeQuery()
cosa: In PostgreSQL l’`INSERT` con `RETURNING id` si esegue come una query: `executeQuery` restituisce un `ResultSet` con l’id assegnato, più semplice e preciso di `getGeneratedKeys`.
cerca: RETURNING executeQuery getGeneratedKeys insert id generato identity serial sequenza
concetto: dbcodice.inserisci
livello: base
vedi: dbcodice.java-inserisci, dbcodice.node-pg-inserisci

`RETURN_GENERATED_KEYS` con PostgreSQL restituisce tutte le colonne della riga, non solo l’id.

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection(System.getenv("PG_JDBC_URL"));
     PreparedStatement ps = conn.prepareStatement("INSERT INTO contatti (nome, citta) VALUES (?, ?) RETURNING id")) {
    ps.setString(1, "Irene");
    ps.setString(2, "Genova");
    try (ResultSet rs = ps.executeQuery()) {
        rs.next();
        System.out.println("id nuovo: " + rs.getInt(1));
    }
}
```

```uscita
id nuovo: 9
```

## Leggere date, booleani e valori NULL {#java-pg-tipi}
sintassi: rs.getObject("nato", LocalDate.class) · rs.getBoolean("preferito") · ps.setObject(1, data)
cosa: PostgreSQL ha tipi veri: `date` si legge come `LocalDate` con `getObject(colonna, LocalDate.class)`, che restituisce `null` per i valori mancanti. `boolean` si legge con `getBoolean`.
cerca: LocalDate getObject date boolean timestamp java.time NULL setObject tipo data nascita
concetto: dbcodice.date
livello: medio
vedi: dbcodice.java-date, dbcodice.java-nullo

`getDate` e `java.sql.Date` sono la vecchia API: oggi si usano i tipi di `java.time`.

```java
import java.sql.*;
import java.time.LocalDate;

try (Connection conn = DriverManager.getConnection(System.getenv("PG_JDBC_URL"));
     Statement st = conn.createStatement();
     ResultSet rs = st.executeQuery("SELECT nome, nato, preferito FROM contatti WHERE id IN (1, 5) ORDER BY id")) {
    while (rs.next()) {
        LocalDate nato = rs.getObject("nato", LocalDate.class);
        System.out.println(rs.getString("nome") + " " + nato + " " + rs.getBoolean("preferito"));
    }
}
```

```uscita
Anna 1990-05-12 true
Sara null false
```

## Cercare con una lista usando un array {#java-pg-array}
sintassi: conn.createArrayOf("integer", valori) · WHERE id = ANY(?) · ps.setArray(1, array)
cosa: PostgreSQL accetta un array come un solo parametro: `= ANY(?)` sostituisce la lista `IN (?, ?, …)` con un segnaposto unico, qualunque sia il numero di valori.
cerca: createArrayOf setArray ANY array parametro lista IN elenco id PostgreSQL
concetto: dbcodice.lista-in
livello: medio
vedi: dbcodice.java-lista-in, dbcodice.sicurezza-lista-in

Il primo argomento di `createArrayOf` è il nome del tipo PostgreSQL degli elementi: `integer`, `text`, `uuid`.

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection(System.getenv("PG_JDBC_URL"));
     PreparedStatement ps = conn.prepareStatement("SELECT nome FROM contatti WHERE id = ANY(?) ORDER BY id")) {
    ps.setArray(1, conn.createArrayOf("integer", new Integer[] {1, 3, 6}));
    try (ResultSet rs = ps.executeQuery()) {
        while (rs.next()) System.out.println(rs.getString(1));
    }
}
```

```uscita
Anna
Giulia
Paolo
```

## Salvare e interrogare una colonna jsonb {#java-pg-jsonb}
sintassi: INSERT … VALUES (?::jsonb) · dati ->> 'chiave' · dati @> '{…}'
cosa: Il JSON passa come stringa con un cast `?::jsonb` nel testo SQL. Nel database è binario e indicizzabile: `->>` estrae un campo come testo e `@>` cerca i documenti che lo contengono.
cerca: jsonb cast ?::jsonb json colonna operatore ->> @> contiene documento JSON PostgreSQL
concetto: dbcodice.json
livello: medio
vedi: dbcodice.java-json, dbcodice.node-pg-json

Senza il cast PostgreSQL rifiuta il parametro di testo per una colonna `jsonb`.

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection(System.getenv("PG_JDBC_URL"));
     Statement st = conn.createStatement()) {
    st.execute("CREATE TEMP TABLE eventi (dati jsonb)");
    try (PreparedStatement ps = conn.prepareStatement("INSERT INTO eventi VALUES (?::jsonb)")) {
        ps.setString(1, "{\"tipo\": \"riunione\", \"ore\": 2}");
        ps.executeUpdate();
    }
    try (ResultSet rs = st.executeQuery("SELECT dati ->> 'tipo' FROM eventi WHERE dati @> '{\"ore\": 2}'")) {
        rs.next();
        System.out.println(rs.getString(1));
    }
}
```

```uscita
riunione
```

## Caricare molte righe con COPY {#java-pg-copy}
sintassi: conn.unwrap(PGConnection.class).getCopyAPI().copyIn("COPY t (c) FROM STDIN WITH (FORMAT csv)", lettore)
cosa: `CopyManager` manda a PostgreSQL un flusso CSV in un solo comando: è il modo più veloce di caricare migliaia di righe. Restituisce quante ne ha scritte.
cerca: CopyManager copyIn PGConnection COPY FROM STDIN CSV bulk insert caricamento massivo getCopyAPI
concetto: dbcodice.inserisci-blocchi
livello: avanzato
vedi: dbcodice.java-blocchi, dbcodice.node-pg-blocchi

Con testo che contiene virgole o a capo usa una libreria CSV per scrivere le righe: i campi vanno tra virgolette.

```java
import java.io.StringReader;
import java.sql.*;
import org.postgresql.PGConnection;

StringBuilder righe = new StringBuilder();
for (int i = 1; i <= 1000; i++) righe.append("5,2027-08-01,").append(i).append('\n');
try (Connection conn = DriverManager.getConnection(System.getenv("PG_JDBC_URL"))) {
    long scritte = conn.unwrap(PGConnection.class).getCopyAPI()
        .copyIn("COPY chiamate (contatto_id, giorno, minuti) FROM STDIN WITH (FORMAT csv)", new StringReader(righe.toString()));
    System.out.println("righe copiate: " + scritte);
}
```

```uscita
righe copiate: 1000
```

## Inserire oppure aggiornare {#java-pg-upsert}
sintassi: INSERT … ON CONFLICT (colonna) DO UPDATE SET … RETURNING id
cosa: `ON CONFLICT` decide cosa fare se la riga c’è già. Con `DO UPDATE … RETURNING id` ottieni l’id sia che la riga sia nuova sia che esistesse, senza una seconda query.
cerca: ON CONFLICT DO UPDATE DO NOTHING upsert excluded RETURNING merge id esistente
concetto: dbcodice.upsert
livello: medio
vedi: dbcodice.java-upsert, dbcodice.node-pg-upsert

Con `DO NOTHING` il `RETURNING` non restituisce righe quando c’è il conflitto: serve `DO UPDATE` per avere sempre l’id.

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection(System.getenv("PG_JDBC_URL"));
     PreparedStatement ps = conn.prepareStatement(
         "INSERT INTO gruppi (nome) VALUES (?) ON CONFLICT (nome) DO UPDATE SET nome = excluded.nome RETURNING id")) {
    ps.setString(1, "Amici");
    try (ResultSet rs = ps.executeQuery()) {
        rs.next();
        System.out.println("id di Amici: " + rs.getInt(1));
    }
}
```

```uscita
id di Amici: 2
```

## Riconoscere il vincolo violato in PostgreSQL {#java-pg-vincolo}
sintassi: catch (PSQLException e) → e.getSQLState() · e.getServerErrorMessage().getConstraint()
cosa: Lo `SQLState` è standard (`23505` per `UNIQUE`, `23503` per chiave esterna, `23502` per `NOT NULL`). `PSQLException` aggiunge il nome del vincolo violato, utile per un messaggio preciso.
cerca: PSQLException SQLState 23505 getServerErrorMessage getConstraint unique violation duplicate key errore
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.java-vincolo, dbcodice.node-pg-errore

Confronta lo `SQLState`, non il testo del messaggio: il testo cambia con la lingua e con la versione.

```java
import java.sql.*;
import org.postgresql.util.PSQLException;

try (Connection conn = DriverManager.getConnection(System.getenv("PG_JDBC_URL"));
     Statement st = conn.createStatement()) {
    st.executeUpdate("INSERT INTO gruppi (nome) VALUES ('Amici')");
} catch (PSQLException e) {
    System.out.println(e.getSQLState() + " su " + e.getServerErrorMessage().getConstraint());
}
```

```uscita
23505 su gruppi_nome_key
```

## Riusare le connessioni con HikariCP {#java-pool-hikari}
sintassi: new HikariDataSource(config) · pool.getConnection()
cosa: HikariCP tiene aperte alcune connessioni e le presta: `getConnection()` ne dà una, `close()` la rimette nel pool invece di chiuderla davvero. Aprire una connessione ogni volta costa molto.
cerca: HikariCP HikariConfig HikariDataSource setMaximumPoolSize pool connessioni DataSource getConnection
concetto: dbcodice.pool
livello: medio
vedi: dbcodice.java-apri, dbcodice.node-pg-pool

Crea il `HikariDataSource` una volta sola all’avvio del programma e chiudilo alla fine: è lui il pool, non va ricreato a ogni richiesta.

```java
import com.zaxxer.hikari.*;
import java.sql.*;

var config = new HikariConfig();
config.setJdbcUrl(System.getenv("PG_JDBC_URL"));
config.setMaximumPoolSize(5);
try (HikariDataSource pool = new HikariDataSource(config);
     Connection conn = pool.getConnection();
     Statement st = conn.createStatement();
     ResultSet rs = st.executeQuery("SELECT count(*) FROM contatti")) {
    rs.next();
    System.out.println("contatti: " + rs.getInt(1));
}
```

```uscita
contatti: 8
```

## Usare H2 in memoria per i test {#java-h2-memoria}
sintassi: DriverManager.getConnection("jdbc:h2:mem:nome;MODE=PostgreSQL")
cosa: H2 è un database tutto in Java che vive in memoria: nasce con la connessione e sparisce alla chiusura. Perfetto per i test, senza server. `MODE=PostgreSQL` ne imita la sintassi.
cerca: H2 jdbc:h2:mem in memoria test database embedded MODE PostgreSQL DB_CLOSE_DELAY
concetto: dbcodice.connetti
livello: base
vedi: dbcodice.java-apri

Per tenere vivo il database anche dopo la chiusura della connessione aggiungi `;DB_CLOSE_DELAY=-1` all’URL.

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection("jdbc:h2:mem:prova;MODE=PostgreSQL");
     Statement st = conn.createStatement()) {
    st.execute("CREATE TABLE contatti (id INT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY, nome VARCHAR(50) NOT NULL)");
    st.execute("INSERT INTO contatti (nome) VALUES ('Anna'), ('Marco')");
    try (ResultSet rs = st.executeQuery("SELECT COUNT(*) FROM contatti")) {
        rs.next();
        System.out.println("contatti: " + rs.getInt(1));
    }
}
```

```uscita
contatti: 2
```

## Collegarsi a MariaDB con JDBC {#java-mariadb-connetti}
sintassi: DriverManager.getConnection("jdbc:mariadb://host:3306/database?user=…&password=…")
cosa: L’URL `jdbc:mariadb://…` sceglie il driver di MariaDB (MariaDB Connector/J). Per MySQL si usa `jdbc:mysql://…` con il driver di MySQL: il codice JDBC che segue è lo stesso.
cerca: jdbc:mariadb mariadb connector mysql DriverManager getConnection URL driver connessione connettersi collegarsi
concetto: dbcodice.connetti
livello: base
vedi: dbcodice.java-pg-connetti, dbcodice.node-mysql-apri

L’URL qui viene dalla variabile d’ambiente `MARIADB_JDBC_URL`: indirizzo e password non vanno scritti nel sorgente. In MariaDB i segnaposto sono `?` e l’upsert è `ON DUPLICATE KEY UPDATE`.

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection(System.getenv("MARIADB_JDBC_URL"));
     Statement st = conn.createStatement();
     ResultSet rs = st.executeQuery("SELECT COUNT(*) FROM contatti")) {
    rs.next();
    System.out.println(conn.getMetaData().getDatabaseProductName() + ": " + rs.getInt(1) + " contatti");
}
```

## Dare un tempo massimo a una query in JDBC {#java-timeout}
sintassi: statement.setQueryTimeout(secondi) · catch (SQLException e) { e.getSQLState() }
cosa: `setQueryTimeout` fa annullare la query dopo i secondi indicati: il driver la ferma e lancia una `SQLException` (SQLState `57014` in PostgreSQL). Vale per `Statement` e `PreparedStatement`.
cerca: setQueryTimeout timeout query lenta SQLException 57014 pg_sleep tempo massimo interrompere annullare Statement
concetto: dbcodice.timeout
livello: medio
vedi: dbcodice.node-pg-timeout, dbcodice.cs-pg-timeout

Il valore 0 vuol dire nessun limite. Il tempo massimo di attesa sulla rete si regola a parte, con l’opzione `socketTimeout` nell’URL.

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection(System.getenv("PG_JDBC_URL"));
     Statement st = conn.createStatement()) {
    st.setQueryTimeout(1);
    st.execute("SELECT pg_sleep(3)");
} catch (SQLException e) {
    System.out.println(e.getSQLState());
}
```
