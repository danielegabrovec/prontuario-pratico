#pragma once
#include <QObject>
#include <QProcess>
#include <QJsonArray>
#include <QJsonObject>
#include <QWidget>

class Finestra : public QObject {
    Q_OBJECT
    QObject* root;
    bool quick;
    QProcess processo;
    QJsonObject stato;
    QJsonArray casi;
    int indice=0;
    bool inCorso=false;
    QObject* campo(const QString& nome) const;
    void scrivi(const QString& nome,const QString& valore);
    void occupata(bool attesa);
    void mostra();
    void verifica();
    void errore();
public:
    Finestra(QObject* vista, bool qml, bool prova);
public slots:
    void invia(QString azione, int codice=0);
};
