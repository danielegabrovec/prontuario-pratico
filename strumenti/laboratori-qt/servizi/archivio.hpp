#pragma once
#include "prodotti.hpp"
#include <QSqlDatabase>
#include <QString>

namespace atlante {
// rimuovi la connessione solo dopo aver distrutto tutti gli oggetti query.
class Archivio {
public:
    explicit Archivio(const QString& driver);
    ~Archivio();
    Archivio(const Archivio&)=delete;
    Archivio& operator=(const Archivio&)=delete;
    void apri(const QString& destinazione, int porta=0);
    void aggiungi(const Prodotto& riga);
    void aggiorna(const Prodotto& riga);
    void elimina(Intero id);
    Righe leggi() const;
    void lotto(const Righe& righe);
    bool preleva(Intero id,Intero quantita);
private:
    QSqlDatabase db;
};
}
