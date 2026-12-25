#include "archivio.hpp"
#include <QSqlQuery>
#include <QSqlError>
#include <QVariant>
#include <QUuid>
#include <QRegularExpression>
#include <stdexcept>

namespace atlante {
static void controlla(bool ok,const QSqlQuery& q) {
    if (!ok) throw std::runtime_error(q.lastError().text().toStdString());
}

Archivio::Archivio(const QString& driver) :
    db(QSqlDatabase::addDatabase(driver,QUuid::createUuid().toString(QUuid::WithoutBraces))) {
    if (!db.isValid()) throw std::runtime_error("Driver Qt SQL non disponibile: "+driver.toStdString());
}
Archivio::~Archivio() {
    const auto nome=db.connectionName();
    db.close();
    db=QSqlDatabase();
    QSqlDatabase::removeDatabase(nome);
}

void Archivio::apri(const QString& destinazione,int porta) {
    if (db.driverName()=="QSQLITE") {
        db.setDatabaseName(destinazione);
    } else if (db.driverName()=="QODBC") {
        if (!QRegularExpression("^[A-Za-z0-9_]+$").match(destinazione).hasMatch())
            throw std::runtime_error("Nome LocalDB non valido");
        db.setDatabaseName("Driver={ODBC Driver 17 for SQL Server};Server=(localdb)\\"
            +destinazione+";Database=tempdb;Trusted_Connection=Yes;");
    } else {
        db.setHostName("127.0.0.1");
        db.setPort(porta);
        db.setDatabaseName(destinazione);
        db.setUserName(qEnvironmentVariable("ATLANTE_UTENTE"));
        db.setPassword(qEnvironmentVariable("ATLANTE_PASSWORD"));
    }
    if (!db.open()) throw std::runtime_error(db.lastError().text().toStdString());
    if (!db.tables().contains("atlante_qt", Qt::CaseInsensitive)) {
        const QString tipo=db.driverName()=="QODBC"?"NVARCHAR(120)":"VARCHAR(120)";
        QSqlQuery q(db);
        controlla(q.exec("CREATE TABLE atlante_qt (id BIGINT PRIMARY KEY, nome "+tipo+
            " NOT NULL UNIQUE, pezzi BIGINT NOT NULL CHECK(pezzi>=0), centesimi BIGINT NOT NULL CHECK(centesimi>=0))"),q);
    }
}

static void parametri(QSqlQuery& q, const Prodotto& p) {
    if (!valido(p)) throw std::runtime_error("Prodotto non valido");
    q.addBindValue(QString::fromStdString(p.nome));
    q.addBindValue(qlonglong(p.pezzi));
    q.addBindValue(qlonglong(p.centesimi));
    q.addBindValue(qlonglong(p.id));
    controlla(q.exec(),q);
}

void Archivio::aggiungi(const Prodotto& p) {
    QSqlQuery q(db);
    controlla(q.prepare("INSERT INTO atlante_qt(nome,pezzi,centesimi,id) VALUES (?,?,?,?)"),q);
    parametri(q,p);
}

void Archivio::aggiorna(const Prodotto& p) {
    QSqlQuery q(db);
    controlla(q.prepare("UPDATE atlante_qt SET nome=?, pezzi=?, centesimi=? WHERE id=?"),q);
    parametri(q,p);
    if (q.numRowsAffected()!=1) throw std::runtime_error("Nessuna modifica");
}

void Archivio::elimina(Intero id) {
    QSqlQuery q(db);
    controlla(q.prepare("DELETE FROM atlante_qt WHERE id=?"),q);
    q.addBindValue(qlonglong(id));
    controlla(q.exec(),q);
    if(q.numRowsAffected()!=1)throw std::runtime_error("Riga assente");
}

Righe Archivio::leggi() const {
    QSqlQuery q(db);
    controlla(q.exec("SELECT id,nome,pezzi,centesimi FROM atlante_qt ORDER BY id"),q);
    Righe righe;
    while(q.next()){
        Prodotto p{q.value(0).toLongLong(),q.value(1).toString().toStdString(),
                   q.value(2).toLongLong(),q.value(3).toLongLong()};
        if (!valido(p)||righe.size()>=1000)throw std::runtime_error("Archivio fuori dai limiti del laboratorio");
        righe.push_back(std::move(p));
    }
    if(q.lastError().isValid())throw std::runtime_error(q.lastError().text().toStdString());
    return righe;
}

void Archivio::lotto(const Righe& righe) {
    if(!db.transaction())throw std::runtime_error(db.lastError().text().toStdString());
    try {
        for(const auto& p:righe)aggiungi(p);
        if(!db.commit())throw std::runtime_error(db.lastError().text().toStdString());
    } catch(...) {
        db.rollback();
        throw;
    }
}

bool Archivio::preleva(Intero id,Intero quantita) {
    if(quantita<=0)return false;
    QSqlQuery q(db);
    controlla(q.prepare("UPDATE atlante_qt SET pezzi=pezzi-? WHERE id=? AND pezzi>=?"),q);
    q.addBindValue(qlonglong(quantita));
    q.addBindValue(qlonglong(id));
    q.addBindValue(qlonglong(quantita));
    controlla(q.exec(),q);
    return q.numRowsAffected()==1;
}
} // namespace atlante
