---
argomento: banco-connessioni
titolo: Magazzino · Qt SQL e driver
intro: Laboratorio Qt 6. Apri il progetto allegato per seguire i passaggi nel contesto e ripetere le verifiche.
---

## Elencare i driver Qt SQL {#banco-driver}
sintassi: QSqlDatabase.drivers
cosa: Avvia prova-servizi con --driver prima di aprire una connessione.
cerca: qt widgets cpp magazzino QSqlDatabase drivers driver qt sql e driver
livello: medio
prova: compila

La presenza del plugin non garantisce il caricamento delle librerie client. Prova anche una connessione locale.

```cpp
if(args.contains("--driver")){
    std::cout<<QSqlDatabase::drivers().join(" ").toStdString()<<'\n';
    return 0;
}
```

## Dare un nome alla connessione {#banco-connessione}
sintassi: QSqlDatabase.addDatabase
cosa: Crea una connessione distinta per ogni archivio.
cerca: qt widgets cpp magazzino QSqlDatabase addDatabase connessione qt sql e driver
livello: medio
prova: compila

Un identificatore univoco evita di sostituire la connessione predefinita durante le prove.

```cpp
Archivio::Archivio(const QString& driver) :
    db(QSqlDatabase::addDatabase(driver,QUuid::createUuid().toString(QUuid::WithoutBraces))) {
    if (!db.isValid()) throw std::runtime_error("Driver Qt SQL non disponibile: "+driver.toStdString());
}
```

## Rilasciare la connessione SQL {#banco-chiudi}
sintassi: QSqlDatabase.removeDatabase
cosa: Chiudi il database prima di rimuovere la voce dal registro.
cerca: qt widgets cpp magazzino QSqlDatabase removeDatabase chiudi qt sql e driver
livello: medio
prova: compila

Lascia terminare tutte le query prima della distruzione dell’archivio. Anche il riferimento al database deve essere liberato.

```cpp
Archivio::~Archivio() {
    const auto nome=db.connectionName();
    db.close();
    db=QSqlDatabase();
    QSqlDatabase::removeDatabase(nome);
}
```

## Aprire un file SQLite temporaneo {#banco-sqlite}
sintassi: QTemporaryDir
cosa: Crea un database locale senza server con QSQLITE.
cerca: qt widgets cpp magazzino QTemporaryDir sqlite qt sql e driver
livello: medio
prova: compila

La cartella temporanea resta valida per tutta la prova e viene rimossa all’uscita dal blocco.

```cpp
if(args.contains("--sqlite")){
    QTemporaryDir d;
    verifica(d.isValid(),"Cartella temporanea");
    collaudo("QSQLITE",d.filePath("collaudo.sqlite"),0);
```

## Collegare SQL Server LocalDB con ODBC {#banco-sqlserver}
sintassi: QSqlDatabase.setDatabaseName
cosa: Imposta QODBC con autenticazione integrata su un’istanza di prova.
cerca: qt widgets cpp magazzino QSqlDatabase setDatabaseName sqlserver qt sql e driver
livello: medio
prova: compila

Il nome accetta lettere, numeri e trattino basso. La tabella di collaudo vive in tempdb sull’istanza dedicata.

```cpp
} else if (db.driverName()=="QODBC") {
    if (!QRegularExpression("^[A-Za-z0-9_]+$").match(destinazione).hasMatch())
        throw std::runtime_error("Nome LocalDB non valido");
    db.setDatabaseName("Driver={ODBC Driver 17 for SQL Server};Server=(localdb)\\"
        +destinazione+";Database=tempdb;Trusted_Connection=Yes;");
```

## Configurare PostgreSQL e MySQL {#banco-postgres}
sintassi: QSqlDatabase.setHostName
cosa: Seleziona QPSQL o QMYSQL e passa una porta locale e credenziali temporanee.
cerca: qt widgets cpp magazzino QSqlDatabase setHostName postgres qt sql e driver
livello: medio
prova: compila

Le credenziali arrivano dall’ambiente del processo. Per MySQL verifica la disponibilità di libmysql e del relativo plugin.

```cpp
    db.setHostName("127.0.0.1");
    db.setPort(porta);
    db.setDatabaseName(destinazione);
    db.setUserName(qEnvironmentVariable("ATLANTE_UTENTE"));
    db.setPassword(qEnvironmentVariable("ATLANTE_PASSWORD"));
}
if (!db.open()) throw std::runtime_error(db.lastError().text().toStdString());
```

## Creare la tabella dei prodotti {#banco-schema}
sintassi: QSqlDatabase.tables
cosa: Prepara una tabella con chiave primaria e nome univoco.
cerca: qt widgets cpp magazzino QSqlDatabase tables schema qt sql e driver
livello: medio
prova: compila

Con SQL Server scegli NVARCHAR per conservare gli accenti. Salva il prezzo in centesimi interi.

```cpp
if (!db.tables().contains("atlante_qt", Qt::CaseInsensitive)) {
    const QString tipo=db.driverName()=="QODBC"?"NVARCHAR(120)":"VARCHAR(120)";
    QSqlQuery q(db);
    controlla(q.exec("CREATE TABLE atlante_qt (id BIGINT PRIMARY KEY, nome "+tipo+
        " NOT NULL UNIQUE, pezzi BIGINT NOT NULL CHECK(pezzi>=0), centesimi BIGINT NOT NULL CHECK(centesimi>=0))"),q);
}
```
