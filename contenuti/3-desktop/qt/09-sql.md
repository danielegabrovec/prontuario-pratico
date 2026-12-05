---
argomento: sql
titolo: Database SQL con Qt
intro: Il modulo QtSql con SQLite: connessione, query con parametri, transazioni, errori e modelli per le viste.
---

## Aprire un database SQLite {#sql-connetti}
sintassi: QSqlDatabase::addDatabase("QSQLITE"); db.setDatabaseName(file); db.open()
cosa: `addDatabase` registra la connessione con il driver scelto. Per SQLite il nome è il percorso del file, oppure `:memory:` per un database che vive solo finché il programma gira.
cerca: QSqlDatabase addDatabase QSQLITE setDatabaseName open connessione sqlite memoria driver not loaded
concetto: dbcodice.connetti
livello: base
vedi: qt.sql-errore

Il modulo si collega con `Qt6::Sql` in CMake. Per chiudere: `db.close()`, poi `QSqlDatabase::removeDatabase(nome)` quando nessun `QSqlQuery` la usa più.

```cpp
#include <QtSql>

int main(int argc, char *argv[]) {
    QCoreApplication app(argc, argv);
    auto db = QSqlDatabase::addDatabase("QSQLITE");
    db.setDatabaseName(":memory:");
    if (!db.open()) {
        QTextStream(stdout) << db.lastError().text() << Qt::endl;
        return 1;
    }
    QTextStream(stdout) << db.driverName() << " " << db.isOpen() << Qt::endl;
}
```

```uscita
QSQLITE 1
```

## Creare una tabella {#sql-crea-tabella}
sintassi: QSqlQuery query; query.exec("CREATE TABLE …")
cosa: `QSqlQuery` esegue qualunque istruzione SQL con `exec`, che restituisce `false` in caso di errore. `db.tables()` elenca le tabelle esistenti.
cerca: QSqlQuery exec CREATE TABLE crea tabella schema tables elenco tabelle contatti
concetto: dbcodice.crea-tabella
livello: base

```cpp
#include <QtSql>

int main(int argc, char *argv[]) {
    QCoreApplication app(argc, argv);
    auto db = QSqlDatabase::addDatabase("QSQLITE");
    db.setDatabaseName(":memory:");
    db.open();
    QSqlQuery query;
    query.exec("CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, citta TEXT)");
    QTextStream(stdout) << db.tables().join(",") << Qt::endl;
}
```

```uscita
contatti
```

## Inserire una riga con valori in posizione {#sql-inserisci}
sintassi: query.prepare("INSERT … VALUES (?, ?)"); query.addBindValue(valore)
cosa: Con `prepare` e `addBindValue` i valori viaggiano separati dal testo SQL, quindi apostrofi e simboli non rompono la query. `lastInsertId()` dà la chiave della riga creata.
cerca: INSERT addBindValue prepare lastInsertId inserire riga valori segnaposto punto interrogativo id
concetto: dbcodice.inserisci
livello: base
vedi: qt.sql-parametri-nominati

```cpp
#include <QtSql>

int main(int argc, char *argv[]) {
    QCoreApplication app(argc, argv);
    auto db = QSqlDatabase::addDatabase("QSQLITE");
    db.setDatabaseName(":memory:");
    db.open();
    QSqlQuery query;
    query.exec("CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT, citta TEXT)");
    query.prepare("INSERT INTO contatti (nome, citta) VALUES (?, ?)");
    query.addBindValue("Anna");
    query.addBindValue("Roma");
    query.exec();
    QTextStream(stdout) << query.lastInsertId().toInt() << Qt::endl;
}
```

```uscita
1
```

## Usare parametri con nome {#sql-parametri-nominati}
sintassi: query.prepare("… WHERE citta = :citta"); query.bindValue(":citta", valore)
cosa: I segnaposto con nome rendono chiara la query e permettono di riusarla cambiando il valore. È la difesa contro le SQL injection: non unire mai il testo dell’utente alla query.
cerca: bindValue segnaposto nome :parametro prepare injection sicurezza query parametrizzata riuso
concetto: dbcodice.parametri
livello: base

```cpp
#include <QtSql>

int main(int argc, char *argv[]) {
    QCoreApplication app(argc, argv);
    auto db = QSqlDatabase::addDatabase("QSQLITE");
    db.setDatabaseName(":memory:");
    db.open();
    QSqlQuery query;
    query.exec("CREATE TABLE contatti (nome TEXT, citta TEXT)");
    query.exec("INSERT INTO contatti VALUES ('Anna', 'Roma'), ('Marco', 'Milano'), ('Luca', 'Milano')");
    query.prepare("SELECT nome FROM contatti WHERE citta = :citta ORDER BY nome");
    query.bindValue(":citta", "Milano");
    query.exec();
    while (query.next()) QTextStream(stdout) << query.value("nome").toString() << Qt::endl;
}
```

```uscita
Luca
Marco
```

## Leggere le righe di un risultato {#sql-leggi-righe}
sintassi: while (query.next()) { query.value(colonna) }
cosa: Dopo `exec` il cursore sta prima della prima riga: `next()` avanza e restituisce `false` alla fine. `value` accetta il numero o il nome della colonna e restituisce un `QVariant`.
cerca: QSqlQuery next value select leggere righe risultato cursore QVariant colonne ciclo while
concetto: dbcodice.interroga
livello: base

```cpp
#include <QtSql>

int main(int argc, char *argv[]) {
    QCoreApplication app(argc, argv);
    auto db = QSqlDatabase::addDatabase("QSQLITE");
    db.setDatabaseName(":memory:");
    db.open();
    QSqlQuery query;
    query.exec("CREATE TABLE contatti (nome TEXT, citta TEXT)");
    query.exec("INSERT INTO contatti VALUES ('Anna', 'Roma'), ('Marco', 'Milano')");
    query.exec("SELECT nome, citta FROM contatti ORDER BY nome");
    while (query.next())
        QTextStream(stdout) << query.value(0).toString() << " " << query.value("citta").toString() << Qt::endl;
}
```

```uscita
Anna Roma
Marco Milano
```

## Modificare ed eliminare righe {#sql-aggiorna-elimina}
sintassi: query.exec("UPDATE …"); query.numRowsAffected()
cosa: Per `UPDATE` e `DELETE` interessa quante righe sono cambiate: lo dice `numRowsAffected()`. Zero significa che la condizione non ha trovato niente.
cerca: UPDATE DELETE numRowsAffected modificare eliminare righe aggiornare cancellare contatto condizione WHERE
concetto: dbcodice.aggiorna
livello: base
vedi: pyside.sql-aggiorna, pyside.sql-elimina

```cpp
#include <QtSql>

int main(int argc, char *argv[]) {
    QCoreApplication app(argc, argv);
    auto db = QSqlDatabase::addDatabase("QSQLITE");
    db.setDatabaseName(":memory:");
    db.open();
    QSqlQuery query;
    query.exec("CREATE TABLE contatti (nome TEXT, citta TEXT)");
    query.exec("INSERT INTO contatti VALUES ('Anna', 'Roma'), ('Marco', 'Milano'), ('Luca', 'Milano')");
    query.exec("UPDATE contatti SET citta = 'Torino' WHERE citta = 'Milano'");
    QTextStream(stdout) << query.numRowsAffected() << " ";
    query.exec("DELETE FROM contatti WHERE nome = 'Anna'");
    QTextStream(stdout) << query.numRowsAffected() << Qt::endl;
}
```

```uscita
2 1
```

## Raggruppare più scritture in una transazione {#sql-transazione}
sintassi: db.transaction(); … db.commit(); oppure db.rollback()
cosa: Con `transaction` le modifiche successive valgono solo se arrivi a `commit`; `rollback` le annulla tutte. In più una transazione rende molto più veloci gli inserimenti in serie.
cerca: transaction commit rollback transazione annullare atomico QSqlDatabase inserimenti in serie velocità
concetto: dbcodice.transazione
livello: medio

```cpp
#include <QtSql>

int main(int argc, char *argv[]) {
    QCoreApplication app(argc, argv);
    auto db = QSqlDatabase::addDatabase("QSQLITE");
    db.setDatabaseName(":memory:");
    db.open();
    QSqlQuery query;
    query.exec("CREATE TABLE contatti (nome TEXT)");
    db.transaction();
    query.exec("INSERT INTO contatti VALUES ('Anna'), ('Marco')");
    db.rollback();
    query.exec("SELECT COUNT(*) FROM contatti"); query.next();
    QTextStream(stdout) << query.value(0).toInt() << Qt::endl;
}
```

```uscita
0
```

## Capire perché una query è fallita {#sql-errore}
sintassi: query.exec() == false → query.lastError().text()
cosa: Una query sbagliata non lancia eccezioni: `exec` restituisce `false` e il motivo sta in `lastError()`. `databaseText()` dà il messaggio del database, `text()` quello unito al messaggio del driver.
cerca: lastError QSqlError exec false errore query databaseText driverText messaggio sintassi sbagliata
concetto: dbcodice.errore
livello: base
vedi: pyside.sql-errore

```cpp
#include <QtSql>

int main(int argc, char *argv[]) {
    QCoreApplication app(argc, argv);
    auto db = QSqlDatabase::addDatabase("QSQLITE");
    db.setDatabaseName(":memory:");
    db.open();
    QSqlQuery query;
    bool riuscita = query.exec("SELEC nome FROM contatti");
    QTextStream(stdout) << riuscita << " " << query.lastError().databaseText() << Qt::endl;
}
```

```uscita
0 near "SELEC": syntax error
```

## Leggere e scrivere una tabella con QSqlTableModel {#sql-modello-tabella}
sintassi: QSqlTableModel modello; modello.setTable("contatti"); modello.select()
cosa: Il modello legge e scrive una tabella senza scrivere SQL: `setFilter` aggiunge la condizione WHERE e `setSort` l’ordinamento. Passato a un `QTableView` rende la tabella modificabile.
cerca: QSqlTableModel setTable select setFilter setSort submitAll modello tabella modificabile vista database
concetto: dbcodice.modello
livello: medio
vedi: qt.sql-modello-query

```cpp
#include <QtSql>

int main(int argc, char *argv[]) {
    QCoreApplication app(argc, argv);
    auto db = QSqlDatabase::addDatabase("QSQLITE");
    db.setDatabaseName(":memory:"); db.open();
    QSqlQuery query;
    query.exec("CREATE TABLE contatti (nome TEXT, citta TEXT)");
    query.exec("INSERT INTO contatti VALUES ('Anna', 'Roma'), ('Marco', 'Milano'), ('Luca', 'Milano')");
    QSqlTableModel modello;
    modello.setTable("contatti");
    modello.setFilter("citta = 'Milano'");
    modello.select();
    QTextStream(stdout) << modello.rowCount() << " " << modello.data(modello.index(0, 0)).toString() << Qt::endl;
}
```

```uscita
2 Marco
```

## Mostrare una query con QSqlQueryModel {#sql-modello-query}
sintassi: modello.setQuery("SELECT …"); modello.setHeaderData(colonna, Qt::Horizontal, titolo)
cosa: `QSqlQueryModel` è un modello di sola lettura costruito da una `SELECT` qualsiasi, anche con join e raggruppamenti. Va bene per i report.
cerca: QSqlQueryModel setQuery select report sola lettura join intestazioni setHeaderData tabella risultato
livello: medio
vedi: qt.sql-modello-tabella

```cpp
#include <QtSql>

int main(int argc, char *argv[]) {
    QCoreApplication app(argc, argv);
    auto db = QSqlDatabase::addDatabase("QSQLITE");
    db.setDatabaseName(":memory:");
    db.open();
    QSqlQuery query;
    query.exec("CREATE TABLE contatti (nome TEXT, citta TEXT)");
    query.exec("INSERT INTO contatti VALUES ('Anna', 'Roma'), ('Marco', 'Milano'), ('Luca', 'Milano')");
    QSqlQueryModel modello;
    modello.setQuery("SELECT citta, COUNT(*) AS totale FROM contatti GROUP BY citta ORDER BY citta");
    QTextStream(stdout) << modello.rowCount() << " " << modello.record(1).value("totale").toInt() << Qt::endl;
}
```

```uscita
2 1
```
