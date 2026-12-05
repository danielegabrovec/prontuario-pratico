---
argomento: java-jdbc
titolo: Java con JDBC
intro: Le dieci operazioni di base con l’API JDBC del JDK: Connection, PreparedStatement e ResultSet. Serve il driver del database nel classpath.
---

## Aprire la connessione {#java-apri}
sintassi: DriverManager.getConnection(url) · DriverManager.getConnection(url, utente, password)
cosa: `getConnection` cerca fra i driver nel classpath quello che capisce l’URL (`jdbc:sqlite:`, `jdbc:postgresql:`, `jdbc:mariadb:`) e restituisce una `Connection`.
cerca: DriverManager getConnection Connection jdbc url driver classpath connessione sqlite postgresql
concetto: dbcodice.connetti
livello: medio
vedi: java.jdbc-connessione, dbcodice.cs-ado-apri
prova: compila

Il driver è un `.jar` a parte (per esempio `sqlite-jdbc`): senza, `getConnection` lancia «No suitable driver». Non serve più `Class.forName`.

```java
import java.sql.Connection;
import java.sql.DriverManager;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.db")) {
    System.out.println("aperta: " + !conn.isClosed());
}
```

## Creare la tabella {#java-crea-tabella}
sintassi: conn.createStatement().execute("CREATE TABLE …")
cosa: `Statement` esegue SQL fisso, senza parametri: va bene per `CREATE TABLE`. Per i comandi con valori si usa `PreparedStatement`.
cerca: Statement createStatement execute CREATE TABLE schema if not exists ddl inizializzare
concetto: dbcodice.crea-tabella
livello: base
vedi: java.jdbc-crea-tabella, dbcodice.cs-ado-crea-tabella
prova: compila

```java
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite::memory:");
     Statement st = conn.createStatement()) {
    st.execute("CREATE TABLE IF NOT EXISTS contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, telefono TEXT)");
}
```

## Inserire una riga con parametri {#java-inserisci}
sintassi: PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS); ps.setString(1, valore)
cosa: Ogni `?` si riempie con `setString`, `setInt`… numerando da 1. `getGeneratedKeys()` restituisce l’id assegnato dal database.
cerca: PreparedStatement setString executeUpdate getGeneratedKeys RETURN_GENERATED_KEYS insert parametri
concetto: dbcodice.inserisci
livello: medio
vedi: java.jdbc-inserisci, dbcodice.node-sqlite-inserisci
prova: compila

Gli indici dei parametri partono da 1, non da 0.

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.db");
     PreparedStatement ps = conn.prepareStatement(
         "INSERT INTO contatti (nome, telefono) VALUES (?, ?)", Statement.RETURN_GENERATED_KEYS)) {
    ps.setString(1, "Anna");
    ps.setString(2, "333 000 0101");
    ps.executeUpdate();
    try (ResultSet chiavi = ps.getGeneratedKeys()) {
        if (chiavi.next()) System.out.println("id nuovo: " + chiavi.getInt(1));
    }
}
```

## Leggere tutte le righe {#java-tutte}
sintassi: ResultSet rs = st.executeQuery(sql); while (rs.next()) { rs.getString("nome") }
cosa: `executeQuery` restituisce un cursore: `next()` passa alla riga successiva e vale `false` alla fine. Le colonne si leggono per nome o per posizione.
cerca: ResultSet executeQuery next getString getInt leggere righe select elenco cursore
concetto: dbcodice.interroga
livello: base
vedi: java.jdbc-query, dbcodice.cs-ado-tutte
prova: compila

```java
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.db");
     Statement st = conn.createStatement();
     ResultSet rs = st.executeQuery("SELECT nome, citta FROM contatti ORDER BY nome")) {
    while (rs.next()) {
        System.out.println(rs.getString("nome") + " (" + rs.getString("citta") + ")");
    }
}
```

## Leggere una riga per id {#java-per-id}
sintassi: ps.setInt(1, id); ResultSet rs = ps.executeQuery(); rs.next()
cosa: Con un `PreparedStatement` il valore viaggia separato dal testo SQL. `rs.next()` è `false` se non c’è nessuna riga con quell’id.
cerca: PreparedStatement setInt where id riga singola next false non trovata parametro injection
concetto: dbcodice.parametri
livello: base
vedi: java.jdbc-prepared, dbcodice.sicurezza-injection
prova: compila

```java
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.db");
     PreparedStatement ps = conn.prepareStatement("SELECT nome, telefono FROM contatti WHERE id = ?")) {
    ps.setInt(1, 3);
    try (ResultSet rs = ps.executeQuery()) {
        System.out.println(rs.next() ? rs.getString("nome") : "non trovato");
    }
}
```

## Aggiornare una riga {#java-aggiorna}
sintassi: int righe = ps.executeUpdate()
cosa: `executeUpdate` esegue `INSERT`, `UPDATE`, `DELETE` e restituisce il numero di righe toccate: 0 se l’id non esiste.
cerca: executeUpdate update modifica righe modificate set where aggiornare PreparedStatement
concetto: dbcodice.aggiorna
livello: base
vedi: java.jdbc-aggiorna, dbcodice.cs-ado-aggiorna
prova: compila

```java
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.db");
     PreparedStatement ps = conn.prepareStatement("UPDATE contatti SET citta = ? WHERE id = ?")) {
    ps.setString(1, "Torino");
    ps.setInt(2, 5);
    System.out.println("modificate: " + ps.executeUpdate());
}
```

## Eliminare una riga {#java-elimina}
sintassi: ps = conn.prepareStatement("DELETE FROM … WHERE id = ?"); ps.executeUpdate()
cosa: `DELETE` si esegue con `executeUpdate`, come `UPDATE`: il risultato è il numero di righe eliminate. Senza `WHERE` svuota la tabella.
cerca: delete cancella rimuovi righe executeUpdate where eliminare PreparedStatement
concetto: dbcodice.elimina
livello: base
vedi: java.jdbc-elimina, dbcodice.cs-ado-elimina
prova: compila

```java
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.db");
     PreparedStatement ps = conn.prepareStatement("DELETE FROM contatti WHERE id = ?")) {
    ps.setInt(1, 8);
    System.out.println("eliminate: " + ps.executeUpdate());
}
```

## Fare più scritture tutto o niente {#java-transazione}
sintassi: conn.setAutoCommit(false); … conn.commit() | conn.rollback()
cosa: Di norma ogni comando si conferma da solo. Con `setAutoCommit(false)` le scritture restano in sospeso fino a `commit()`; `rollback()` le annulla.
cerca: setAutoCommit commit rollback transazione atomica tutto o niente SQLException
concetto: dbcodice.transazione
livello: avanzato
vedi: java.jdbc-transazione, dbcodice.cs-ado-transazione
prova: compila

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.db")) {
    conn.setAutoCommit(false);
    try (Statement st = conn.createStatement()) {
        st.executeUpdate("UPDATE contatti SET preferito = 1 WHERE id = 2");
        st.executeUpdate("UPDATE contatti SET preferito = 1 WHERE id = 4");
        conn.commit();
    } catch (SQLException e) {
        conn.rollback();
        throw e;
    }
}
```

## Gestire l’errore del database {#java-errore}
sintassi: catch (SQLException e) { e.getSQLState(), e.getErrorCode(), e.getMessage() }
cosa: Ogni errore JDBC è una `SQLException`. `getSQLState()` dà il codice standard di cinque caratteri (`23505` valore doppio), `getErrorCode()` quello del driver.
cerca: SQLException getSQLState getErrorCode getMessage errore eccezione try catch vincolo
concetto: dbcodice.errore
livello: medio
vedi: dbcodice.cs-ado-errore, dbcodice.node-pg-errore
prova: compila

In PostgreSQL `getSQLState()` è affidabile; con SQLite conviene leggere anche `getErrorCode()`.

```java
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.SQLException;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.db");
     PreparedStatement ps = conn.prepareStatement("INSERT INTO gruppi (nome) VALUES (?)")) {
    ps.setString(1, "Famiglia");
    ps.executeUpdate();
} catch (SQLException e) {
    System.out.println(e.getSQLState() + " " + e.getErrorCode());
    System.out.println(e.getMessage());
}
```

## Chiudere le risorse {#java-chiudi}
sintassi: try (Connection conn = …; PreparedStatement ps = …; ResultSet rs = …) { … }
cosa: `try` con risorse chiude in ordine inverso `ResultSet`, `Statement` e `Connection` anche se esce un’eccezione. Dimenticarlo lascia connessioni aperte sul server.
cerca: try-with-resources close AutoCloseable chiudere connessione statement resultset rilasciare leak
concetto: dbcodice.chiudi
livello: base
vedi: dbcodice.cs-ado-chiudi, dbcodice.sicurezza-chiudere
prova: compila

Chiudere la `Connection` chiude anche i suoi `Statement`, ma farlo a mano evita sorprese con un pool.

```java
import java.sql.Connection;
import java.sql.DriverManager;

Connection copia;
try (Connection conn = DriverManager.getConnection("jdbc:sqlite::memory:")) {
    copia = conn;
    System.out.println("dentro il blocco: chiusa = " + conn.isClosed());
}
System.out.println("dopo il blocco: chiusa = " + copia.isClosed());
```
