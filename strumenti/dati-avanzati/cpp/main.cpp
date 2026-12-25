#include <QCoreApplication>
#include <QSqlDatabase>
#include <QRegularExpression>
#include <QMap>
#include <iostream>
#include <stdexcept>

void prova(QSqlDatabase& db);
void provaHttp();
void provaDataApi();
QString env(const char* k) { return qEnvironmentVariable(k); }

int main(int argc,char **argv) {
    QCoreApplication app(argc,argv);
    int risultato=0;
    try {
        if (app.arguments().contains("--http")) {
            provaHttp();
        } else if (env("ATLANTE_MOTORE")=="supabase") {
            provaDataApi();
        } else {
            const QString m=env("ATLANTE_MOTORE");
            const QMap<QString,QString> driver{{"pg","QPSQL"},{"mysql","QMYSQL"},
                {"sqlite","QSQLITE"},{"sqlserver","QODBC"}};
            if(!driver.contains(m))return 2;
            auto db=QSqlDatabase::addDatabase(driver.value(m),"scrittura");
            if(m=="sqlite")db.setDatabaseName(env("ATLANTE_FILE"));
            else if(m=="sqlserver"){
                const auto n=env("ATLANTE_ISTANZA");
                if(!QRegularExpression("^[a-zA-Z0-9_]+$").match(n).hasMatch())return 2;
                db.setDatabaseName("Driver={ODBC Driver 17 for SQL Server};Server=(localdb)\\"+
                    n+";Database=tempdb;Trusted_Connection=Yes;");
            } else {
                db.setHostName("127.0.0.1");
                db.setPort(env("ATLANTE_PORTA").toInt());
                db.setUserName(env("ATLANTE_UTENTE"));
                db.setPassword(env("ATLANTE_PASSWORD"));
                db.setDatabaseName(env("ATLANTE_DB"));
            }
            if(!db.open())throw std::runtime_error("Connessione fallita");
            prova(db);
            db.close();
        }
        std::cout << "C++ OK\n";
    } catch (const std::exception& e){std::cerr<<e.what();risultato=1;}
    if(QSqlDatabase::contains("scrittura"))QSqlDatabase::removeDatabase("scrittura");
    return risultato;
}
