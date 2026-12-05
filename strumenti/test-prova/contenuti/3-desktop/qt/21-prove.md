---
argomento: prove
titolo: Prove dell’adattatore Qt
---

## Finestra con segnali, dialogo e ciclo degli eventi {#t-finestra-ok}
cosa: Deve passare: Q_OBJECT senza main.moc, clic simulato, timer, dialogo modale che si chiude da solo, app.exec() che termina.
cerca: prova collaudo qt finestra segnali exec

```cpp
#include <QApplication>
#include <QDebug>
#include <QLabel>
#include <QMessageBox>
#include <QPushButton>
#include <QTimer>

class Contatore : public QObject {
    Q_OBJECT
public:
    int valore = 0;
public slots:
    void incrementa() { qDebug() << "valore" << ++valore; }
};

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QLabel etichetta("Ciao, Anna");
    etichetta.show();
    Contatore contatore;
    QPushButton bottone("Più");
    QObject::connect(&bottone, &QPushButton::clicked, &contatore, &Contatore::incrementa);
    bottone.click();
    QTimer::singleShot(100, [] { qInfo() << "timer"; });
    QMessageBox::information(nullptr, "Rubrica", "Contatto salvato");
    qDebug().noquote() << etichetta.text();
    return app.exec();
}
```

```uscita
valore 1
timer
Ciao, Anna
```

## Frammento con una funzione {#t-frammento-ok}
cosa: Deve passare: niente main, la funzione resta fuori, il resto va in main con app; SQLite in memoria.
cerca: prova collaudo qt frammento sqlite

```cpp
#include <QSqlDatabase>
#include <QSqlQuery>

QString saluto(const QString &nome) {
    return QStringLiteral("Ciao, %1").arg(nome);
}

auto db = QSqlDatabase::addDatabase("QSQLITE");
db.setDatabaseName(":memory:");
db.open();
QSqlQuery q("SELECT 40 + 2");
q.next();
qDebug() << q.value(0).toInt() << saluto("Marco").toStdString().c_str();
```

```uscita
42 Ciao, Marco
```

## CMake trova Qt {#t-cmake-ok}
cosa: Deve passare: l’adattatore cmake nel catalogo qt configura con Qt 6.
cerca: prova collaudo qt cmake find_package
prova: compila

```cmake
cmake_minimum_required(VERSION 3.21)
project(rubrica LANGUAGES CXX)
find_package(Qt6 REQUIRED COMPONENTS Widgets)
message(STATUS "Qt ${Qt6_VERSION}")
```

## Errore di compilazione {#t-compila-ko}
cosa: Deve fallire: metodo inesistente di QString.
cerca: prova collaudo qt errore compilazione

```cpp
QString nome = "Anna";
qDebug() << nome.lunghezza();
```
