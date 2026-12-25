#include <QSqlQuery>
#include <QVariant>
#include <QUuid>
#include <stdexcept>

static void controlla(bool ok) {
    if(!ok)throw std::runtime_error("Verifica della transazione o del saldo fallita");
}
static int scrivi(QSqlDatabase& db,const QString& sql,const QVariantList& valori) {
    QSqlQuery q(db);
    controlla(q.prepare(sql));
    for(const auto& v:valori)q.addBindValue(v);
    controlla(q.exec());
    return q.numRowsAffected();
}

static int saldo(QSqlDatabase& db,int id) {
    QSqlQuery q(db);
    controlla(q.prepare("SELECT pezzi FROM articoli WHERE id=?"));
    q.addBindValue(id);
    controlla(q.exec());
    return q.next()?q.value(0).toInt():-1;
}

void prova(QSqlDatabase& db) {
    const auto v1=QUuid::createUuid().toRfc4122().toHex();
    const auto v2=QUuid::createUuid().toRfc4122().toHex();
    const auto prima=QString::fromLatin1(v1),dopo=QString::fromLatin1(v2);
    controlla(scrivi(db,"INSERT INTO articoli(id,nome,pezzi,centesimi,versione) VALUES(?,?,?,?,?)",
                      {20,"Agenda",1,125,prima})==1);
    controlla(saldo(db,20)==1);
    const QString query="UPDATE articoli SET pezzi=?,versione=? WHERE id=? AND versione=?";
    controlla(scrivi(db,query,{3,dopo,20,prima})==1);
    controlla(scrivi(db,query,{8,dopo,20,prima})==0);

    controlla(db.transaction());
    try {
        controlla(scrivi(db,query,{99,prima,20,dopo})==1);
        controlla(saldo(db,20)==99);
    } catch (...) {
        db.rollback();
        throw;
    }
    controlla(db.rollback());
    controlla(saldo(db,20)==3);
    controlla(scrivi(db,"DELETE FROM articoli WHERE id=? AND versione=?",{20,dopo})==1);
    controlla(saldo(db,20)==-1);
}
