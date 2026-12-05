---
argomento: java-jdbc
titolo: Java con JDBC (esempi con SQLite)
intro: L’API JDBC del JDK: Connection, PreparedStatement e ResultSet. Serve il driver del database nel classpath. Dopo le operazioni di base (esempi con SQLite): record, valori NULL, date, batch, pagine, upsert, JSON, JOIN, vincoli, migrazioni e repository.
---

## Aprire la connessione {#java-apri}
sintassi: DriverManager.getConnection(url) · DriverManager.getConnection(url, utente, password)
cosa: `getConnection` cerca fra i driver nel classpath quello che capisce l’URL (`jdbc:sqlite:`, `jdbc:postgresql:`, `jdbc:mariadb:`) e restituisce una `Connection`.
cerca: DriverManager getConnection Connection jdbc url driver classpath connessione connettersi collegarsi sqlite postgresql
concetto: dbcodice.connetti
livello: base
vedi: java.jdbc-connessione, dbcodice.cs-ado-apri

Il driver è un `.jar` a parte (per esempio `sqlite-jdbc`): senza, `getConnection` lancia «No suitable driver». Non serve più `Class.forName`.

```java
import java.sql.Connection;
import java.sql.DriverManager;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.sqlite")) {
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

```java
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite::memory:");
     Statement st = conn.createStatement()) {
    st.execute("CREATE TABLE IF NOT EXISTS contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, telefono TEXT)");
    System.out.println("tabella pronta");
}
```

## Inserire una riga con parametri {#java-inserisci}
sintassi: PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS); ps.setString(1, valore)
cosa: Ogni `?` si riempie con `setString`, `setInt`… numerando da 1. `getGeneratedKeys()` restituisce l’id assegnato dal database.
cerca: PreparedStatement setString executeUpdate getGeneratedKeys RETURN_GENERATED_KEYS insert parametri query parametrizzata sql injection
concetto: dbcodice.inserisci
livello: base
vedi: java.jdbc-inserisci, dbcodice.node-sqlite-inserisci

Gli indici dei parametri partono da 1, non da 0.

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.sqlite");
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

```java
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.sqlite");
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
cerca: PreparedStatement setInt where id riga singola non trovata parametro injection query parametrizzata
concetto: dbcodice.parametri
livello: base
vedi: java.jdbc-prepared, dbcodice.sicurezza-injection

```java
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.sqlite");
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

```java
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.sqlite");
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

```java
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.sqlite");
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
livello: medio
vedi: java.jdbc-transazione, dbcodice.cs-ado-transazione

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.sqlite")) {
    conn.setAutoCommit(false);
    try (Statement st = conn.createStatement()) {
        st.executeUpdate("UPDATE contatti SET preferito = 1 WHERE id = 2");
        st.executeUpdate("UPDATE contatti SET preferito = 1 WHERE id = 4");
        conn.commit();
        System.out.println("confermato");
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
livello: base
vedi: dbcodice.cs-ado-errore, dbcodice.node-pg-errore

In PostgreSQL `getSQLState()` è affidabile; con SQLite vale `null` e serve `getErrorCode()` (19 = vincolo violato).

```java
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.SQLException;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.sqlite");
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

## Trasformare le righe in oggetti {#java-oggetti}
sintassi: while (rs.next()) lista.add(new Tipo(rs.getInt("id"), rs.getString("nome")))
cosa: Dentro il ciclo costruisci un `record` per ogni riga e lo aggiungi a una `List`: il resto del programma lavora con gli oggetti e non vede il `ResultSet`.
cerca: ResultSet record mapping DTO List classe riga oggetto getInt getString dominio
concetto: dbcodice.mappa-oggetti
livello: base
vedi: dbcodice.java-tutte, dbcodice.node-sqlite-oggetti

Il `ResultSet` si chiude con la `Connection`: non restituirlo mai da un metodo, restituisci la lista.

```java
import java.sql.*;
import java.util.*;

record Contatto(int id, String nome, String citta) {}

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.sqlite");
     Statement st = conn.createStatement();
     ResultSet rs = st.executeQuery("SELECT id, nome, citta FROM contatti WHERE id IN (1, 5) ORDER BY id")) {
    List<Contatto> contatti = new ArrayList<>();
    while (rs.next()) {
        contatti.add(new Contatto(rs.getInt("id"), rs.getString("nome"), rs.getString("citta")));
    }
    contatti.forEach(System.out::println);
}
```

```uscita
Contatto[id=1, nome=Anna, citta=Roma]
Contatto[id=5, nome=Sara, citta=null]
```

## Leggere una colonna che può essere NULL {#java-nullo}
sintassi: rs.wasNull() · rs.getObject("colonna")
cosa: `getInt` su un `NULL` restituisce 0, indistinguibile da uno zero vero: `wasNull()` dopo la lettura dice se era `NULL`. `getObject` restituisce invece direttamente `null`.
cerca: wasNull getObject Integer NULL valore mancante getInt zero nullable colonna facoltativa
concetto: dbcodice.valore-nullo
livello: base
vedi: dbcodice.java-oggetti

`getString` restituisce già `null` per una colonna vuota. Con alcuni driver `getObject(nome, Integer.class)` fa lo stesso, ma quello di SQLite lancia un errore su un `NULL`.

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.sqlite");
     Statement st = conn.createStatement();
     ResultSet rs = st.executeQuery("SELECT gruppo_id FROM contatti WHERE id = 8")) {
    rs.next();
    int semplice = rs.getInt("gruppo_id");
    boolean nullo = rs.wasNull();
    Object oggetto = rs.getObject("gruppo_id");
    System.out.println(semplice + " " + nullo + " " + oggetto);
}
```

```uscita
0 true null
```

## Salvare e leggere le date {#java-date}
sintassi: ps.setString(1, data.toString()) · LocalDate.parse(rs.getString(1))
cosa: SQLite non ha un tipo data: si salva il testo ISO `aaaa-mm-gg` di una `LocalDate` e lo si rilegge con `LocalDate.parse`. Con PostgreSQL e H2 si usano `setObject` e `getObject(…, LocalDate.class)`.
cerca: LocalDate setObject getObject date data nascita testo ISO 8601 java.time giorno
concetto: dbcodice.date
livello: medio
vedi: dbcodice.node-sqlite-date, dbcodice.java-pg-tipi

Il formato ISO si ordina e si confronta come una data vera, anche con `ORDER BY` e `BETWEEN`.

```java
import java.sql.*;
import java.time.LocalDate;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.sqlite")) {
    try (PreparedStatement ps = conn.prepareStatement("UPDATE contatti SET nato = ? WHERE id = 5")) {
        ps.setString(1, LocalDate.of(1996, 3, 9).toString());
        ps.executeUpdate();
    }
    try (Statement st = conn.createStatement(); ResultSet rs = st.executeQuery("SELECT nato FROM contatti WHERE id = 5")) {
        rs.next();
        LocalDate nato = LocalDate.parse(rs.getString(1));
        System.out.println(nato + " " + nato.getDayOfWeek());
    }
}
```

```uscita
1996-03-09 SATURDAY
```

## Inserire molte righe in un colpo solo {#java-blocchi}
sintassi: ps.addBatch() · int[] esiti = ps.executeBatch() · conn.setAutoCommit(false)
cosa: Con `addBatch` metti in coda un comando per ogni riga e `executeBatch` li spedisce insieme. Con `setAutoCommit(false)` e un solo `commit` si scrive su disco una volta sola.
cerca: addBatch executeBatch batch bulk insert inserimento massivo setAutoCommit commit migliaia righe
concetto: dbcodice.inserisci-blocchi
livello: medio
vedi: dbcodice.java-transazione, dbcodice.node-sqlite-blocchi

Per tabelle grandi manda il batch a gruppi di 500–1000 righe, per non riempire la memoria.

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.sqlite");
     PreparedStatement ps = conn.prepareStatement("INSERT INTO chiamate (contatto_id, giorno, minuti) VALUES (5, '2027-08-01', ?)")) {
    conn.setAutoCommit(false);
    for (int i = 1; i <= 1000; i++) {
        ps.setInt(1, i);
        ps.addBatch();
    }
    int[] esiti = ps.executeBatch();
    conn.commit();
    System.out.println("righe scritte: " + esiti.length);
}
```

```uscita
righe scritte: 1000
```

## Leggere i risultati a pagine {#java-pagina}
sintassi: SELECT … ORDER BY … LIMIT ? OFFSET ?
cosa: `LIMIT` dice quante righe e `OFFSET` quante saltarne. Il salto è `(pagina - 1) * dimensione`; senza `ORDER BY` l’ordine non è garantito e le pagine si mescolano.
cerca: LIMIT OFFSET paginazione pagina dimensione salta righe elenco lungo PreparedStatement
concetto: dbcodice.pagina
livello: base
vedi: dbcodice.node-sqlite-pagina

`LIMIT` e `OFFSET` accettano il segnaposto `?` come ogni altro valore.

```java
import java.sql.*;

int pagina = 2, dimensione = 3;
try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.sqlite");
     PreparedStatement ps = conn.prepareStatement("SELECT nome FROM contatti ORDER BY nome LIMIT ? OFFSET ?")) {
    ps.setInt(1, dimensione);
    ps.setInt(2, (pagina - 1) * dimensione);
    try (ResultSet rs = ps.executeQuery()) {
        while (rs.next()) System.out.println(rs.getString(1));
    }
}
```

```uscita
Giulia
Luca
Marco
```

## Inserire oppure aggiornare {#java-upsert}
sintassi: INSERT … ON CONFLICT (colonna) DO UPDATE SET c = excluded.c
cosa: Se la riga con quella chiave esiste la aggiorna, altrimenti la inserisce: un solo comando, senza una `SELECT` prima. `excluded` è la riga che si tentava di inserire.
cerca: upsert ON CONFLICT DO UPDATE excluded merge INSERT OR REPLACE duplicato
concetto: dbcodice.upsert
livello: medio
vedi: dbcodice.node-sqlite-upsert

In PostgreSQL la sintassi è la stessa; in MariaDB si scrive `ON DUPLICATE KEY UPDATE`.

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.sqlite");
     PreparedStatement ps = conn.prepareStatement(
         "INSERT INTO contatti (id, nome, telefono) VALUES (?, 'Nuovo', '333 999 0000') "
         + "ON CONFLICT (id) DO UPDATE SET telefono = excluded.telefono")) {
    for (int id : new int[] {1, 9}) {
        ps.setInt(1, id);
        ps.executeUpdate();
    }
    try (Statement st = conn.createStatement(); ResultSet rs = st.executeQuery("SELECT nome || ' ' || telefono FROM contatti WHERE id IN (1, 9) ORDER BY id")) {
        while (rs.next()) System.out.println(rs.getString(1));
    }
}
```

```uscita
Anna 333 999 0000
Nuovo 333 999 0000
```

## Salvare e interrogare una colonna JSON {#java-json}
sintassi: json_extract(colonna, '$.chiave')
cosa: SQLite salva il JSON come testo e lo interroga con `json_extract`, usabile in `WHERE` e `ORDER BY`. Da Java il documento passa come una normale stringa.
cerca: json_extract JSON colonna testo documento campo percorso $.chiave json_each
concetto: dbcodice.json
livello: medio
vedi: dbcodice.node-sqlite-json, dbcodice.java-pg-jsonb

Per costruire il testo JSON da un oggetto usa una libreria (Jackson, Gson): non incollare i valori a mano.

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite::memory:");
     Statement st = conn.createStatement()) {
    st.execute("CREATE TABLE eventi (id INTEGER PRIMARY KEY, dati TEXT NOT NULL)");
    st.execute("""
        INSERT INTO eventi (dati) VALUES ('{"tipo":"riunione","ore":2}'), ('{"tipo":"pranzo","ore":1}')""");
    try (ResultSet rs = st.executeQuery("SELECT json_extract(dati, '$.tipo') FROM eventi WHERE json_extract(dati, '$.ore') >= 2")) {
        rs.next();
        System.out.println(rs.getString(1));
    }
}
```

```uscita
riunione
```

## Contare e raggruppare nel database {#java-conta}
sintassi: SELECT colonna, COUNT(*) FROM t GROUP BY colonna HAVING COUNT(*) > n
cosa: Contare nel database è molto più veloce che leggere tutte le righe e contarle in Java. `GROUP BY` raggruppa, `HAVING` filtra i gruppi.
cerca: COUNT GROUP BY HAVING aggregazione raggruppare statistiche conteggio per città SUM
concetto: dbcodice.aggregazione
livello: base
vedi: dbcodice.node-sqlite-conta

`COUNT(*)` conta le righe, `COUNT(colonna)` solo quelle con la colonna non `NULL`.

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.sqlite");
     Statement st = conn.createStatement();
     ResultSet rs = st.executeQuery("SELECT citta, COUNT(*) FROM contatti GROUP BY citta HAVING COUNT(*) > 1 ORDER BY citta")) {
    while (rs.next()) {
        System.out.println(rs.getString(1) + ": " + rs.getInt(2));
    }
}
```

```uscita
Milano: 2
Roma: 2
```

## Leggere dati di due tabelle con un JOIN {#java-join}
sintassi: SELECT … FROM a LEFT JOIN b ON b.id = a.b_id
cosa: `JOIN` unisce le righe di due tabelle in una query. Con `LEFT JOIN` i contatti senza gruppo restano nell’elenco e le colonne del gruppo arrivano `null`.
cerca: JOIN LEFT JOIN INNER JOIN unire tabelle chiave esterna gruppo_id relazione
concetto: dbcodice.relazione
livello: base
vedi: dbcodice.node-sqlite-join

Con un `INNER JOIN` Davide, che non ha gruppo, sparirebbe dal risultato.

```java
import java.sql.*;

String sql = "SELECT c.nome, g.nome FROM contatti c LEFT JOIN gruppi g ON g.id = c.gruppo_id WHERE c.id IN (1, 8) ORDER BY c.id";
try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.sqlite");
     Statement st = conn.createStatement();
     ResultSet rs = st.executeQuery(sql)) {
    while (rs.next()) {
        String gruppo = rs.getString(2);
        System.out.println(rs.getString(1) + " - " + (gruppo != null ? gruppo : "nessun gruppo"));
    }
}
```

```uscita
Anna - Famiglia
Davide - nessun gruppo
```

## Riconoscere il vincolo violato {#java-vincolo}
sintassi: catch (SQLException e) → e.getSQLState() · ((SQLiteException) e).getResultCode()
cosa: `SQLException` ha uno `SQLState` standard (`23505` in PostgreSQL per `UNIQUE`, `23503` per una chiave esterna). Il driver SQLite aggiunge `getResultCode()` con il codice preciso.
cerca: SQLException SQLState getErrorCode getResultCode SQLiteException SQLITE_CONSTRAINT_UNIQUE 23505 doppione
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.java-errore, dbcodice.node-sqlite-vincolo

Su PostgreSQL e MariaDB confronta `getSQLState()`; il codice del driver è specifico di ogni database.

```java
import java.sql.*;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.sqlite");
     Statement st = conn.createStatement()) {
    st.executeUpdate("INSERT INTO gruppi (nome) VALUES ('Amici')");
} catch (org.sqlite.SQLiteException e) {
    System.out.println(e.getResultCode().name());
}
```

```uscita
SQLITE_CONSTRAINT_UNIQUE
```

## Cercare con una lista di valori {#java-lista-in}
sintassi: "… IN (" + String.join(", ", Collections.nCopies(n, "?")) + ")"
cosa: JDBC non accetta una lista come singolo parametro: costruisci tanti `?` quanti sono i valori e li riempi uno per uno. Nel testo SQL finiscono solo i segnaposto, mai i valori.
cerca: IN lista segnaposto nCopies join array elenco id parametri PreparedStatement setInt
concetto: dbcodice.lista-in
livello: medio
vedi: dbcodice.sicurezza-lista-in

PostgreSQL ha una scorciatoia: `= ANY(?)` con `conn.createArrayOf("integer", …)`.

```java
import java.sql.*;
import java.util.*;

List<Integer> ids = List.of(1, 3, 6);
String segnaposto = String.join(", ", Collections.nCopies(ids.size(), "?"));
try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.sqlite");
     PreparedStatement ps = conn.prepareStatement("SELECT nome FROM contatti WHERE id IN (" + segnaposto + ") ORDER BY id")) {
    for (int i = 0; i < ids.size(); i++) ps.setInt(i + 1, ids.get(i));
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

## Applicare le migrazioni mancanti {#java-migrazioni}
sintassi: PRAGMA user_version · PRAGMA user_version = n
cosa: In SQLite il numero di versione dello schema sta nel database (`user_version`). All’avvio leggi la versione e applichi, in ordine, solo le migrazioni dopo quel numero.
cerca: migrazioni schema versione user_version PRAGMA ALTER TABLE aggiornare database Flyway Liquibase
concetto: dbcodice.migrazione
livello: avanzato
vedi: dbcodice.sicurezza-migrazioni

`PRAGMA user_version = n` non accetta parametri: il numero va nel testo, ed è sicuro perché lo calcoli tu. Per progetti grandi esistono Flyway e Liquibase.

```java
import java.sql.*;
import java.util.List;

List<String> migrazioni = List.of("CREATE TABLE note (id INTEGER PRIMARY KEY, testo TEXT)", "ALTER TABLE note ADD COLUMN autore TEXT");
try (Connection conn = DriverManager.getConnection("jdbc:sqlite::memory:");
     Statement st = conn.createStatement()) {
    int versione = 0;
    try (ResultSet rs = st.executeQuery("PRAGMA user_version")) { rs.next(); versione = rs.getInt(1); }
    for (int i = versione; i < migrazioni.size(); i++) {
        st.execute(migrazioni.get(i));
        st.execute("PRAGMA user_version = " + (i + 1));
    }
    try (ResultSet rs = st.executeQuery("PRAGMA user_version")) { rs.next(); System.out.println("versione " + rs.getInt(1)); }
}
```

```uscita
versione 2
```

## Incapsulare l’accesso ai dati in un repository {#java-repository}
sintassi: class ContattiRepository { Optional<Contatto> trova(int id) · List<Contatto> perCitta(String citta) }
cosa: Una classe sola contiene tutto l’SQL di una tabella e restituisce oggetti Java: il resto del programma non scrive SQL e il database si può cambiare in un punto solo.
cerca: repository pattern DAO accesso ai dati classe incapsulare persistenza Optional
concetto: dbcodice.repository
livello: medio
vedi: dbcodice.java-oggetti, dbcodice.node-sqlite-repository

La connessione arriva dal costruttore: la apre e la chiude chi crea il repository.

```java prepara
record Contatto(int id, String nome, String citta) {}

static class ContattiRepository {
    private final Connection conn;

    ContattiRepository(Connection conn) { this.conn = conn; }

    Optional<Contatto> trova(int id) throws SQLException {
        try (PreparedStatement ps = conn.prepareStatement("SELECT id, nome, citta FROM contatti WHERE id = ?")) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(leggi(rs)) : Optional.empty();
            }
        }
    }

    List<Contatto> perCitta(String citta) throws SQLException {
        try (PreparedStatement ps = conn.prepareStatement("SELECT id, nome, citta FROM contatti WHERE citta = ? ORDER BY id")) {
            ps.setString(1, citta);
            try (ResultSet rs = ps.executeQuery()) {
                List<Contatto> elenco = new ArrayList<>();
                while (rs.next()) elenco.add(leggi(rs));
                return elenco;
            }
        }
    }

    private static Contatto leggi(ResultSet rs) throws SQLException {
        return new Contatto(rs.getInt("id"), rs.getString("nome"), rs.getString("citta"));
    }
}
```

```java
import java.sql.*;
import java.util.*;

try (Connection conn = DriverManager.getConnection("jdbc:sqlite:rubrica.sqlite")) {
    ContattiRepository repo = new ContattiRepository(conn);
    System.out.println(repo.trova(3).map(Contatto::nome).orElse("non trovato"));
    System.out.println(repo.trova(99).isPresent());
    System.out.println(repo.perCitta("Roma").stream().map(Contatto::nome).toList());
}
```

```uscita
Giulia
false
[Anna, Davide]
```
