#include <QCoreApplication>
#include <QSqlDatabase>
#include <QSqlQuery>
#include <QMap>
#include <QVariant>
#include <QNetworkAccessManager>
#include <QNetworkReply>
#include <QJsonDocument>
#include <QJsonArray>
#include <QJsonObject>
#include <QRegularExpression>
#include <iostream>
#include <stdexcept>

QString env(const char* k) {
    return qEnvironmentVariable(k);
}

void configura(QSqlDatabase& db, const QString& motore) {
    if (motore == "sqlite") {
        db.setConnectOptions("QSQLITE_OPEN_READONLY");
        db.setDatabaseName(env("ATLANTE_FILE"));
    } else if (motore == "sqlserver") {
        const auto nome = env("ATLANTE_ISTANZA");
        if (!QRegularExpression("^[a-zA-Z0-9_]+$").match(nome).hasMatch())
            throw std::runtime_error("Istanza non valida");
        db.setDatabaseName("Driver={ODBC Driver 17 for SQL Server};Server=(localdb)\\" +
                           nome + ";Database=tempdb;Trusted_Connection=Yes;");
    } else {
        db.setHostName("127.0.0.1");
        db.setPort(env("ATLANTE_PORTA").toInt());
        db.setDatabaseName(env("ATLANTE_DB"));
        db.setUserName(env("ATLANTE_UTENTE"));
        db.setPassword(env("ATLANTE_PASSWORD"));
    }
    if (!db.open()) throw std::runtime_error("Apertura non riuscita");
}

QString cerca(QSqlDatabase& db, int id) {
    QSqlQuery q(db);
    if (!q.prepare("SELECT nome FROM atlante_prodotti WHERE id=?"))
        throw std::runtime_error("Preparazione non riuscita");
    q.addBindValue(id);
    if (!q.exec()) throw std::runtime_error("Query non riuscita");
    return q.next() ? q.value(0).toString() : "assente";
}

int supabase(QCoreApplication& app, int id) {
    QNetworkAccessManager rete;
    QNetworkRequest req(QUrl(QString("http://127.0.0.1:58421/rest/v1/scorte_atlante?select=nome&id=eq.%1").arg(id)));
    req.setTransferTimeout(5000);
    req.setAttribute(QNetworkRequest::RedirectPolicyAttribute,QNetworkRequest::ManualRedirectPolicy);
    req.setRawHeader("apikey", qgetenv("ATLANTE_PUBBLICA"));
    req.setRawHeader("Authorization", "Bearer " + qgetenv("ATLANTE_SESSIONE"));
    auto* reply = rete.get(req);
    QObject::connect(reply,&QNetworkReply::finished,&app,[&]{
        reply->deleteLater();
        if (reply->attribute(QNetworkRequest::HttpStatusCodeAttribute).toInt()!=200) {
            app.exit(1);
            return;
        }
        const auto doc = QJsonDocument::fromJson(reply->readAll());
        if (!doc.isArray()) { app.exit(2); return; }
        const auto righe = doc.array();
        std::cout << (righe.isEmpty() ? "assente" : righe.first().toObject()["nome"].toString().toStdString()) << '\n';
        app.quit();
    });
    return app.exec();
}

int main(int argc, char** argv) {
    QCoreApplication app(argc,argv);
    const auto motore = env("ATLANTE_MOTORE");
    if (motore == "supabase") return supabase(app,2);
    const QMap<QString,QString> driver{{"pg","QPSQL"},{"mysql","QMYSQL"},
        {"sqlite","QSQLITE"},{"sqlserver","QODBC"}};
    if (!driver.contains(motore)) return 2;
    int risultato = 0;
    try {
        auto db = QSqlDatabase::addDatabase(driver.value(motore),"prova");
        configura(db,motore);
        std::cout << cerca(db,2).toStdString() << '\n';
        db.close();
    } catch (const std::exception& e) {std::cerr << e.what(); risultato = 1;}
    QSqlDatabase::removeDatabase("prova");
    return risultato;
}
