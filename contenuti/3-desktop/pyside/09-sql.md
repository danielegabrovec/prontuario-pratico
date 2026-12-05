---
argomento: sql
titolo: Database SQL con QtSql
intro: Aprire un database SQLite, eseguire query, usare i parametri e collegare le tabelle alle viste con QSqlTableModel.
---

## Aprire un database SQLite {#sql-connetti}
sintassi: QSqlDatabase.addDatabase('QSQLITE') · setDatabaseName(file) · open()
cosa: Registra la connessione, indica il file (o `:memory:` per un database temporaneo in memoria) e la apre; `open()` dice se è riuscita.
cerca: QSqlDatabase addDatabase QSQLITE sqlite connessione open database file memory driver not loaded
concetto: dbcodice.connetti
livello: base
vedi: pyside.sql-crea-tabella, pyside.sql-sqlite3-modello, pyside.sql-errore, py.sqlite3-connetti

Crea prima un `QCoreApplication` (o un `QApplication`): senza, il driver non si carica, `isValid()` è `False` e `open()` manda in crash il programma. Se `open()` fallisce, `db.lastError().text()` spiega il motivo.

```python
from PySide6.QtCore import QCoreApplication
from PySide6.QtSql import QSqlDatabase

app = QCoreApplication([])
db = QSqlDatabase.addDatabase('QSQLITE')
db.setDatabaseName(':memory:')
if db.open():
    print('aperto', db.driverName(), db.databaseName())
db.close()
```

```uscita
aperto QSQLITE :memory:
```

## Creare una tabella {#sql-crea-tabella}
sintassi: QSqlQuery().exec(istruzione)
cosa: `QSqlQuery` esegue qualsiasi istruzione SQL sulla connessione aperta; `exec` restituisce `True` se è riuscita.
cerca: QSqlQuery exec create table crea tabella schema istruzione DDL tables
concetto: dbcodice.crea-tabella
livello: base
vedi: pyside.sql-connetti, pyside.sql-inserisci

`QSqlQuery()` senza argomenti usa la connessione predefinita, cioè quella creata con `addDatabase` senza un nome di connessione.

```python
from PySide6.QtCore import QCoreApplication
from PySide6.QtSql import QSqlDatabase, QSqlQuery

app = QCoreApplication([])
db = QSqlDatabase.addDatabase('QSQLITE')
db.setDatabaseName(':memory:')
db.open()
query = QSqlQuery()
ok = query.exec('CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, citta TEXT)')
print(ok, db.tables())
```

```uscita
True ['contatti']
```

## Inserire righe con i parametri {#sql-inserisci}
sintassi: query.prepare('INSERT … VALUES (:nome)') · query.bindValue(':nome', valore) · query.exec()
cosa: `prepare` fissa l’istruzione con segnaposto, `bindValue` li riempie a ogni giro: così il database non confonde i valori con il codice SQL.
cerca: prepare bindValue addBindValue segnaposto parametri insert inserire riga lastInsertId sql injection
concetto: dbcodice.inserisci
livello: base
vedi: pyside.sql-parametri

`lastInsertId()` restituisce l’id assegnato all’ultima riga inserita.

```python
from PySide6.QtCore import QCoreApplication
from PySide6.QtSql import QSqlDatabase, QSqlQuery

app = QCoreApplication([])
db = QSqlDatabase.addDatabase('QSQLITE')
db.setDatabaseName(':memory:')
db.open()
query = QSqlQuery()
query.exec('CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT, citta TEXT)')
query.prepare('INSERT INTO contatti (nome, citta) VALUES (:nome, :citta)')
for nome, citta in [('Anna Bianchi', 'Roma'), ('Marco Conti', 'Milano')]:
    query.bindValue(':nome', nome)
    query.bindValue(':citta', citta)
    query.exec()
print(query.numRowsAffected(), query.lastInsertId())
```

```uscita
1 2
```

## Leggere le righe di una query {#sql-leggi}
sintassi: query.exec('SELECT …') · while query.next(): query.value(colonna)
cosa: Dopo `exec` il cursore sta prima della prima riga: `next()` avanza e restituisce `False` alla fine; `value` legge una colonna per nome o per posizione.
cerca: select query next value leggere righe risultato cursore QSqlQuery record isNull iterare
concetto: dbcodice.interroga
livello: base

Un valore NULL arriva come testo vuoto: per distinguerlo usa `isNull(colonna)`.

```python
from PySide6.QtCore import QCoreApplication
from PySide6.QtSql import QSqlDatabase, QSqlQuery

app = QCoreApplication([])
db = QSqlDatabase.addDatabase('QSQLITE')
db.setDatabaseName(':memory:')
db.open()
query = QSqlQuery()
query.exec('CREATE TABLE contatti (nome TEXT, citta TEXT)')
query.exec("INSERT INTO contatti VALUES ('Anna Bianchi', 'Roma'), ('Sara Bruni', NULL)")
query.exec('SELECT nome, citta FROM contatti ORDER BY nome')
while query.next():
    print(query.value('nome'), query.value(1) or '-', query.isNull(1))
```

```uscita
Anna Bianchi Roma False
Sara Bruni - True
```

## Cercare con un parametro {#sql-parametri}
sintassi: query.prepare('… WHERE citta = ?') · query.addBindValue(valore)
cosa: Con `?` e `addBindValue` passi il valore cercato separato dalla query: è il modo sicuro di usare un testo scritto dall’utente.
cerca: where filtro parametro addBindValue segnaposto ricerca citta sicurezza injection prepared statement
concetto: dbcodice.parametri
livello: base
vedi: pyside.sql-inserisci, py.sqlite3-parametri

Non costruire mai la query con `f'… {testo}'`: un testo come `' OR 1=1` ne cambierebbe il significato.

```python
from PySide6.QtCore import QCoreApplication
from PySide6.QtSql import QSqlDatabase, QSqlQuery

app = QCoreApplication([])
db = QSqlDatabase.addDatabase('QSQLITE')
db.setDatabaseName(':memory:')
db.open()
query = QSqlQuery()
query.exec('CREATE TABLE contatti (nome TEXT, citta TEXT)')
query.exec("INSERT INTO contatti VALUES ('Anna Bianchi', 'Roma'), ('Marco Conti', 'Milano'), ('Luca Ferri', 'Milano')")
query.prepare('SELECT nome FROM contatti WHERE citta = ? ORDER BY nome')
query.addBindValue('Milano')
query.exec()
while query.next():
    print(query.value(0))
```

```uscita
Luca Ferri
Marco Conti
```

## Aggiornare righe con una query preparata {#sql-aggiorna}
sintassi: query.prepare('UPDATE … SET colonna = ? WHERE …') · query.addBindValue(valore) · query.numRowsAffected()
cosa: Si prepara l’`UPDATE` con i segnaposto, si passano i valori nell’ordine e `numRowsAffected()` dice quante righe sono cambiate.
cerca: UPDATE aggiornare modificare riga prepare addBindValue numRowsAffected WHERE righe cambiate
concetto: dbcodice.aggiorna
livello: base
vedi: pyside.sql-parametri, pyside.sql-elimina, pyside.sql-errore, py.sqlite3-aggiorna, qt.sql-aggiorna-elimina

Senza `WHERE` l’`UPDATE` cambia tutte le righe della tabella.

```python
from PySide6.QtCore import QCoreApplication
from PySide6.QtSql import QSqlDatabase, QSqlQuery

app = QCoreApplication([])
db = QSqlDatabase.addDatabase('QSQLITE')
db.setDatabaseName(':memory:')
db.open()
query = QSqlQuery()
query.exec('CREATE TABLE contatti (nome TEXT, citta TEXT)')
query.exec("INSERT INTO contatti VALUES ('Anna Bianchi', 'Roma'), ('Marco Conti', 'Milano')")
query.prepare('UPDATE contatti SET citta = ? WHERE nome = ?')
query.addBindValue('Napoli')
query.addBindValue('Anna Bianchi')
query.exec()
print(query.numRowsAffected())
```

```uscita
1
```

## Eliminare righe con una query preparata {#sql-elimina}
sintassi: query.prepare('DELETE FROM … WHERE …') · query.addBindValue(valore) · query.exec()
cosa: `DELETE` toglie le righe che soddisfano il `WHERE`; con il segnaposto il valore cercato resta separato dal testo SQL.
cerca: DELETE eliminare cancellare riga prepare addBindValue numRowsAffected WHERE rimuovere
concetto: dbcodice.elimina
livello: base
vedi: pyside.sql-aggiorna, pyside.sql-transazione, py.sqlite3-elimina, qt.sql-aggiorna-elimina

Senza `WHERE` il `DELETE` svuota la tabella: per sicurezza prova prima la stessa condizione con una `SELECT`.

```python
from PySide6.QtCore import QCoreApplication
from PySide6.QtSql import QSqlDatabase, QSqlQuery

app = QCoreApplication([])
db = QSqlDatabase.addDatabase('QSQLITE')
db.setDatabaseName(':memory:')
db.open()
query = QSqlQuery()
query.exec('CREATE TABLE contatti (nome TEXT, citta TEXT)')
query.exec("INSERT INTO contatti VALUES ('Anna Bianchi', 'Roma'), ('Marco Conti', 'Milano')")
query.prepare('DELETE FROM contatti WHERE citta = ?')
query.addBindValue('Milano')
query.exec()
print(query.numRowsAffected())
```

```uscita
1
```

## Raggruppare le modifiche in una transazione {#sql-transazione}
sintassi: db.transaction() · db.commit() · db.rollback()
cosa: Le modifiche fatte dopo `transaction()` diventano definitive solo con `commit()`; `rollback()` le annulla tutte.
cerca: transaction commit rollback transazione annullare modifiche atomico QSqlDatabase tutto o niente
concetto: dbcodice.transazione
livello: medio

Per molti inserimenti la transazione è anche molto più veloce: il database scrive su disco una volta sola.

```python
from PySide6.QtCore import QCoreApplication
from PySide6.QtSql import QSqlDatabase, QSqlQuery

app = QCoreApplication([])
db = QSqlDatabase.addDatabase('QSQLITE')
db.setDatabaseName(':memory:')
db.open()
query = QSqlQuery()
query.exec('CREATE TABLE contatti (nome TEXT)')
db.transaction()
query.exec("INSERT INTO contatti VALUES ('Luca Ferri')")
db.rollback()
query.exec('SELECT COUNT(*) FROM contatti')
query.next()
print(query.value(0))
```

```uscita
0
```

## Capire perché una query è fallita {#sql-errore}
sintassi: if not query.exec(…): query.lastError().text() · db.lastError()
cosa: `exec()` restituisce `False` se la query fallisce e non lancia eccezioni: il motivo sta in `lastError()`, con `databaseText()` per il messaggio del database.
cerca: lastError exec False errore query databaseText QSqlError no such table fallita sqlite
concetto: dbcodice.errore
livello: base
vedi: pyside.sql-connetti, pyside.sql-aggiorna, py.sqlite3-connetti, qt.sql-errore

Controlla sempre il valore restituito da `exec()` e da `open()`: un errore ignorato si nota solo più tardi, come una tabella vuota.

```python
from PySide6.QtCore import QCoreApplication
from PySide6.QtSql import QSqlDatabase, QSqlQuery

app = QCoreApplication([])
db = QSqlDatabase.addDatabase('QSQLITE')
db.setDatabaseName(':memory:')
db.open()
query = QSqlQuery()
if not query.exec('SELECT nome FROM inesistente'):
    errore = query.lastError()
    print('query fallita:', errore.databaseText())
print(query.exec('SELECT 1'), query.lastError().isValid())
```

```uscita
query fallita: no such table: inesistente
True False
```

## Collegare una tabella alla vista {#sql-modello-tabella}
sintassi: QSqlTableModel(db=db) · setTable(nome) · setFilter(condizione) · select()
cosa: `QSqlTableModel` è un modello già pronto per una tabella: lo dai a una `QTableView` e la tabella si può leggere e modificare.
cerca: QSqlTableModel setTable select setFilter modello tabella database vista submitAll QTableView
livello: medio
vedi: pyside.vista-tabella, pyside.filtro-proxy

Con `setEditStrategy(QSqlTableModel.EditStrategy.OnManualSubmit)` le modifiche restano in memoria fino a `submitAll()`.

```python
from PySide6.QtCore import QCoreApplication
from PySide6.QtSql import QSqlDatabase, QSqlQuery, QSqlTableModel

app = QCoreApplication([])
db = QSqlDatabase.addDatabase('QSQLITE')
db.setDatabaseName(':memory:')
db.open()
query = QSqlQuery()
query.exec('CREATE TABLE contatti (nome TEXT, citta TEXT)')
query.exec("INSERT INTO contatti VALUES ('Anna Bianchi', 'Roma'), ('Marco Conti', 'Milano')")
modello = QSqlTableModel(db=db)
modello.setTable('contatti')
modello.setFilter("citta = 'Milano'")
modello.select()
print(modello.rowCount(), modello.record(0).value('nome'))
```

```uscita
1 Marco Conti
```

## Usare sqlite3 e un modello Qt {#sql-sqlite3-modello}
sintassi: sqlite3.connect(file) · QStandardItemModel · appendRow([…])
cosa: In alternativa a QtSql leggi i dati con il modulo `sqlite3` della libreria standard e li metti in un `QStandardItemModel` per la vista.
cerca: sqlite3 libreria standard modello QStandardItemModel caricare righe tabella alternativa QtSql
livello: medio
vedi: pyside.modello-standard, py.sqlite3-fetchall

Così il resto del programma non dipende da QtSql e il database si può provare anche senza Qt.

```python
import sqlite3
from PySide6.QtGui import QStandardItem, QStandardItemModel

connessione = sqlite3.connect(':memory:')
connessione.execute('CREATE TABLE contatti (nome TEXT, citta TEXT)')
connessione.execute("INSERT INTO contatti VALUES ('Anna Bianchi', 'Roma'), ('Marco Conti', 'Milano')")
modello = QStandardItemModel(0, 2)
for riga in connessione.execute('SELECT nome, citta FROM contatti'):
    modello.appendRow([QStandardItem(valore) for valore in riga])
print(modello.rowCount(), modello.item(1, 1).text())
```

```uscita
2 Milano
```
