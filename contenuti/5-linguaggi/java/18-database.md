---
argomento: database
titolo: Database con JDBC
intro: JDBC dalla libreria standard; il driver del database (SQLite, PostgreSQL…) non è incluso, quindi gli esempi vengono solo compilati.
---

## Aggiungere il driver al classpath {#jdbc-driver}
sintassi: java -cp "app.jar:driver.jar" Classe
cosa: Il JDK contiene l’API JDBC ma non i driver: per usare SQLite o PostgreSQL metti il JAR del driver nel classpath o come dipendenza Maven.
cerca: driver JDBC jar classpath sqlite postgresql No suitable driver dipendenza
livello: medio
vedi: java.jdbc-connessione, java.modulo-classpath
prova: fermo

Se vedi «No suitable driver found for jdbc:…», il JAR del driver non è nel classpath oppure l’URL è sbagliato.

```bash
# scarica il JAR del driver (per esempio sqlite-jdbc) nella cartella lib/
javac -d out Rubrica.java
java -cp "out:lib/*" Rubrica
```

## Aprire e chiudere una connessione {#jdbc-connessione}
sintassi: DriverManager.getConnection(url)
cosa: `getConnection` apre la connessione dal suo URL JDBC; con `try` con risorse si chiude da sola anche in caso di errore.
cerca: DriverManager getConnection jdbc url connessione database connect close sqlite
concetto: dbcodice.connetti
livello: base
vedi: java.jdbc-query, java.jdbc-pool, dbcodice.java-apri
prova: compila

L’URL cambia con il database: `jdbc:sqlite:rubrica.db`, `jdbc:postgresql://localhost:5432/rubrica`.

```java
import java.sql.Connection;
import java.sql.DriverManager;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.db")) {
    System.out.println("Connesso: " + !conn.isClosed());
}
```

## Creare una tabella {#jdbc-crea-tabella}
sintassi: statement.execute("CREATE TABLE …")
cosa: `Statement.execute` esegue un’istruzione senza parametri, come `CREATE TABLE`, e non restituisce righe.
cerca: execute Statement createStatement CREATE TABLE DDL schema creare tabella
livello: base
vedi: java.jdbc-connessione, java.jdbc-inserisci, dbcodice.java-crea-tabella
prova: compila

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.db");
     Statement st = conn.createStatement()) {
    st.execute("CREATE TABLE IF NOT EXISTS gruppi (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE)");
}
```

## Leggere righe con una query {#jdbc-query}
sintassi: ResultSet righe = statement.executeQuery("SELECT …")
cosa: `executeQuery` restituisce un `ResultSet`: `next()` passa alla riga successiva e i `get…` leggono le colonne per nome o posizione.
cerca: executeQuery ResultSet next getString getInt SELECT leggere righe cursore
concetto: dbcodice.interroga
livello: base
vedi: java.jdbc-prepared, java.jdbc-null, dbcodice.java-tutte
prova: compila

Le posizioni delle colonne partono da 1, non da 0.

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.db");
     Statement st = conn.createStatement();
     ResultSet righe = st.executeQuery("SELECT nome, cognome FROM contatti ORDER BY nome")) {
    while (righe.next()) {
        System.out.println(righe.getString("nome") + " " + righe.getString("cognome"));
    }
}
```

## Passare parametri con PreparedStatement {#jdbc-prepared}
sintassi: conn.prepareStatement("… WHERE citta = ?")
cosa: I segnaposto `?` si riempiono con `setString`, `setInt`…: il driver protegge dalla SQL injection e gestisce i tipi.
cerca: PreparedStatement setString setInt parametri segnaposto sql injection query parametrica
concetto: dbcodice.parametri
livello: base
vedi: java.jdbc-query, java.jdbc-inserisci, dbcodice.java-per-id
prova: compila

Non costruire mai la query concatenando testo dell’utente: usa sempre i segnaposto.

```java
import java.sql.*;

String sql = "SELECT nome FROM contatti WHERE citta = ?";
try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.db");
     PreparedStatement st = conn.prepareStatement(sql)) {
    st.setString(1, "Milano");
    try (ResultSet righe = st.executeQuery()) {
        while (righe.next()) System.out.println(righe.getString(1));
    }
}
```

## Inserire una riga e leggere l’id generato {#jdbc-inserisci}
sintassi: conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)
cosa: `executeUpdate` esegue l’`INSERT`; con `RETURN_GENERATED_KEYS` `getGeneratedKeys()` dà l’id assegnato dal database.
cerca: INSERT executeUpdate getGeneratedKeys RETURN_GENERATED_KEYS id autoincrement inserire riga
concetto: dbcodice.inserisci
livello: medio
vedi: java.jdbc-prepared, java.jdbc-aggiorna, dbcodice.java-inserisci
prova: compila

```java
import java.sql.*;

String sql = "INSERT INTO contatti (nome, cognome) VALUES (?, ?)";
try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.db");
     PreparedStatement st = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
    st.setString(1, "Chiara");
    st.setString(2, "Neri");
    st.executeUpdate();
    try (ResultSet chiavi = st.getGeneratedKeys()) {
        if (chiavi.next()) System.out.println("nuovo id: " + chiavi.getLong(1));
    }
}
```

## Aggiornare righe {#jdbc-aggiorna}
sintassi: int modificate = st.executeUpdate()
cosa: `executeUpdate` restituisce quante righe sono state modificate: se è 0 la `WHERE` non ha trovato niente.
cerca: UPDATE executeUpdate righe modificate aggiornare contatore PreparedStatement
concetto: dbcodice.aggiorna
livello: base
vedi: java.jdbc-elimina, java.jdbc-transazione, dbcodice.java-aggiorna
prova: compila

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.db");
     PreparedStatement st = conn.prepareStatement("UPDATE contatti SET citta = ? WHERE id = ?")) {
    st.setString(1, "Firenze");
    st.setInt(2, 5);
    int modificate = st.executeUpdate();
    System.out.println(modificate + " riga modificata");
}
```

## Eliminare righe {#jdbc-elimina}
sintassi: DELETE FROM tabella WHERE … con executeUpdate
cosa: Anche `DELETE` si lancia con `executeUpdate`; il valore restituito è il numero di righe eliminate.
cerca: DELETE executeUpdate eliminare cancellare righe WHERE PreparedStatement
concetto: dbcodice.elimina
livello: base
vedi: java.jdbc-aggiorna, dbcodice.java-elimina
prova: compila

Senza `WHERE` cancelli tutte le righe della tabella.

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.db");
     PreparedStatement st = conn.prepareStatement("DELETE FROM chiamate WHERE contatto_id = ?")) {
    st.setInt(1, 8);
    System.out.println(st.executeUpdate() + " righe eliminate");
}
```

## Eseguire più operazioni in una transazione {#jdbc-transazione}
sintassi: conn.setAutoCommit(false); … conn.commit(); conn.rollback()
cosa: Con l’autocommit spento le modifiche diventano definitive solo con `commit()`; se qualcosa fallisce `rollback()` le annulla tutte.
cerca: transazione commit rollback setAutoCommit atomicità JDBC annullare
concetto: dbcodice.transazione
livello: medio
vedi: java.jdbc-batch, dbcodice.java-transazione
prova: compila

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.db")) {
    conn.setAutoCommit(false);
    try (PreparedStatement st = conn.prepareStatement("UPDATE chiamate SET minuti = minuti + ? WHERE id = ?")) {
        st.setInt(1, 5);
        st.setInt(2, 1);
        st.executeUpdate();
        conn.commit();
    } catch (SQLException e) {
        conn.rollback();
        throw e;
    }
}
```

## Inserire molte righe in un colpo solo {#jdbc-batch}
sintassi: st.addBatch(); st.executeBatch()
cosa: `addBatch` accumula le operazioni e `executeBatch` le manda insieme al database: è molto più veloce di tanti `executeUpdate`.
cerca: addBatch executeBatch inserimento massivo bulk insert prestazioni molte righe
livello: medio
vedi: java.jdbc-transazione
prova: compila

Metti il batch dentro una transazione: o entra tutto o niente.

```java
import java.sql.*;
import java.util.List;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.db");
     PreparedStatement st = conn.prepareStatement("INSERT INTO gruppi (nome) VALUES (?)")) {
    for (String nome : List.of("Palestra", "Scuola", "Vicini")) {
        st.setString(1, nome);
        st.addBatch();
    }
    int[] esiti = st.executeBatch();
    System.out.println(esiti.length + " inserimenti");
}
```

## Leggere una colonna che può essere NULL {#jdbc-null}
sintassi: righe.getString("citta") · righe.wasNull()
cosa: `getString` restituisce `null` per un valore mancante, mentre `getInt` restituisce 0: dopo la lettura `wasNull()` dice se era `NULL`.
cerca: NULL wasNull getObject getInt valore mancante colonna null JDBC Integer
livello: medio
vedi: java.jdbc-query
prova: compila

Per un intero che può mancare leggi con `getObject("colonna", Integer.class)`: ottieni `null` invece di 0.

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.db");
     Statement st = conn.createStatement();
     ResultSet righe = st.executeQuery("SELECT nome, gruppo_id FROM contatti")) {
    while (righe.next()) {
        Integer gruppo = righe.getObject("gruppo_id", Integer.class);
        System.out.println(righe.getString("nome") + ": " + (gruppo == null ? "nessun gruppo" : gruppo));
    }
}
```

## Riusare connessioni con un pool {#jdbc-pool}
sintassi: HikariDataSource origine = new HikariDataSource(configurazione)
cosa: Aprire una connessione costa: un pool come HikariCP ne tiene alcune pronte e le presta; `close()` le restituisce al pool.
cerca: pool connessioni HikariCP DataSource HikariConfig prestazioni connection pool
concetto: dbcodice.pool
livello: avanzato
vedi: java.jdbc-connessione
prova: fermo

HikariCP è una libreria esterna: va aggiunta come dipendenza Maven o Gradle.

```java
import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import java.sql.Connection;

HikariConfig configurazione = new HikariConfig();
configurazione.setJdbcUrl("jdbc:postgresql://localhost:5432/rubrica");
configurazione.setMaximumPoolSize(5);
try (HikariDataSource origine = new HikariDataSource(configurazione);
     Connection conn = origine.getConnection()) {
    System.out.println(conn.isValid(2));
}
```
