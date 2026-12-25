#pragma once
#include "prodotti.hpp"
#include <QObject>
#include <QStringList>
#include <QWidget>

class Banco : public QObject {
    Q_OBJECT
    QObject* vista;
    atlante::Righe tutte;
    atlante::Righe visibili;
    std::optional<atlante::Righe> precedente;
    atlante::Intero aperto=0;
    bool conferma=false;
    QObject* campo(const QString& chiave) const;
    QString testo(const QString& chiave) const;
    void scrivi(const QString& chiave, const QString& valore);
    void mostra(const QString& messaggio);
    void pulisci();
    QString modifica(QString op);
public:
    explicit Banco(QObject* radice);
    void carica(atlante::Righe dati);
    bool verifica();
public slots:
    void esegui(QString op);
};

void preparaWidget(QWidget& finestra, Banco& banco);
