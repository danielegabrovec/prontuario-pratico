---
argomento: banco-transazioni
titolo: Magazzino · Query e transazioni
intro: Laboratorio Qt 6. Apri il progetto allegato per seguire i passaggi nel contesto e ripetere le verifiche.
---

## Passare i parametri a una query {#banco-parametri}
sintassi: QSqlQuery.addBindValue
cosa: Associa i valori nell’ordine dei segnaposto SQL.
cerca: qt widgets cpp magazzino QSqlQuery addBindValue parametri query e transazioni
livello: medio
prova: compila

Prova un nome con apostrofo. Il driver riceve il valore separatamente dal testo della query.

```cpp
static void parametri(QSqlQuery& q, const Prodotto& p) {
    if (!valido(p)) throw std::runtime_error("Prodotto non valido");
    q.addBindValue(QString::fromStdString(p.nome));
    q.addBindValue(qlonglong(p.pezzi));
    q.addBindValue(qlonglong(p.centesimi));
    q.addBindValue(qlonglong(p.id));
    controlla(q.exec(),q);
}
```

## Inserire una riga con Qt SQL {#banco-insert}
sintassi: QSqlQuery.prepare
cosa: Prepara una INSERT con quattro parametri.
cerca: qt widgets cpp magazzino QSqlQuery prepare insert query e transazioni
livello: medio
prova: compila

Il codice è l’ultimo parametro. La funzione parametri controlla i valori ed esegue la query.

```cpp
void Archivio::aggiungi(const Prodotto& p) {
    QSqlQuery q(db);
    controlla(q.prepare("INSERT INTO atlante_qt(nome,pezzi,centesimi,id) VALUES (?,?,?,?)"),q);
    parametri(q,p);
}
```

## Controllare le righe aggiornate {#banco-update}
sintassi: QSqlQuery.numRowsAffected
cosa: Modifica un prodotto tramite la sua chiave primaria.
cerca: qt widgets cpp magazzino QSqlQuery numRowsAffected update query e transazioni
livello: medio
prova: compila

Una modifica senza righe interessate genera un errore. Con alcuni driver riscrivere gli stessi valori può produrre zero.

```cpp
void Archivio::aggiorna(const Prodotto& p) {
    QSqlQuery q(db);
    controlla(q.prepare("UPDATE atlante_qt SET nome=?, pezzi=?, centesimi=? WHERE id=?"),q);
    parametri(q,p);
    if (q.numRowsAffected()!=1) throw std::runtime_error("Nessuna modifica");
}
```

## Eliminare per identificativo {#banco-delete}
sintassi: QSqlQuery.exec
cosa: Cancella soltanto il prodotto con il codice indicato.
cerca: qt widgets cpp magazzino QSqlQuery exec delete query e transazioni
livello: medio
prova: compila

La prova controlla che una riga sia stata davvero rimossa. Non interpolare il codice nel testo SQL.

```cpp
void Archivio::elimina(Intero id) {
    QSqlQuery q(db);
    controlla(q.prepare("DELETE FROM atlante_qt WHERE id=?"),q);
    q.addBindValue(qlonglong(id));
    controlla(q.exec(),q);
    if(q.numRowsAffected()!=1)throw std::runtime_error("Riga assente");
}
```

## Leggere una SELECT ordinata {#banco-select}
sintassi: QSqlQuery.next
cosa: Scorri i risultati per ricostruire il vettore dei prodotti.
cerca: qt widgets cpp magazzino QSqlQuery next select query e transazioni
livello: medio
prova: compila

Controlla anche lastError a fine lettura. Il limite di mille righe mantiene la somma entro i 64 bit.

```cpp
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
```

## Annullare un lotto SQL con rollback {#banco-rollback}
sintassi: QSqlDatabase.transaction
cosa: Esegui più inserimenti come un’unica transazione.
cerca: qt widgets cpp magazzino QSqlDatabase transaction rollback query e transazioni
livello: medio
prova: compila

Una seconda riga duplicata deve annullare anche la prima. Il blocco catch rilancia l’eccezione dopo il rollback.

```cpp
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
```

## Prelevare senza scendere sotto zero {#banco-atomico}
sintassi: QSqlQuery.numRowsAffected
cosa: Sottrai i pezzi solo se il saldo è sufficiente.
cerca: qt widgets cpp magazzino QSqlQuery numRowsAffected atomico query e transazioni
livello: medio
prova: compila

La condizione sull’ultima quantità fa parte della stessa UPDATE. Il risultato distingue il successo dal rifiuto.

```cpp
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
```

## Controllare la persistenza {#banco-riapri}
sintassi: Archivio.leggi
cosa: Riapri l’archivio dopo il collaudo CRUD.
cerca: qt widgets cpp magazzino Archivio leggi riapri query e transazioni
livello: medio
prova: compila

Il prelievo di tre quaderni lascia un quaderno e due penne. Il totale deve essere 4,90 euro.

```cpp
    a.aggiungi({4,"Caffè d'orzo",3,99});
    verifica(a.leggi().at(3).nome=="Caffè d'orzo","Accenti e apostrofo");
    a.aggiorna({4,"Agenda",1,350});
    verifica(a.leggi().at(3).centesimi==350,"Aggiornamento");
    a.elimina(4);
    verifica(a.leggi().size()==3,"Eliminazione");
    verifica(a.preleva(1,3)&&!a.preleva(1,3)&&!a.preleva(1,-1),"Disponibilità");
}
Archivio riaperto(driver);
riaperto.apri(db,porta);
auto r=riaperto.leggi();
verifica(r.size()==3 && r.front().pezzi==1 && valore(r)==490,"Persistenza e somma");
std::cout<<driver.toStdString()<<" | CRUD | rollback | UTF-8 | riapertura | 4,90 EUR\n";
```
