---
argomento: segnali-slot
titolo: Segnali e slot
intro: Collegare gli eventi alle funzioni con connect, scrivere segnali propri, scollegare e scegliere il tipo di connessione.
---

## Collegare un segnale a uno slot {#connect-membro}
sintassi: QObject::connect(mittente, &Classe::segnale, ricevitore, &Classe::slot)
cosa: È la forma moderna di `connect`: il compilatore controlla nomi e tipi. Qui lo spostamento del cursore aggiorna il selettore numerico.
cerca: connect segnale slot puntatore a membro valueChanged setValue collegare mittente ricevitore
livello: base
vedi: qt.connect-lambda, qt.connect-vecchia-sintassi

```cpp
#include <QApplication>
#include <QSlider>
#include <QSpinBox>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QSlider cursore(Qt::Horizontal);
    QSpinBox selettore;
    QObject::connect(&cursore, &QSlider::valueChanged, &selettore, &QSpinBox::setValue);
    cursore.setValue(70);
    QTextStream(stdout) << selettore.value() << Qt::endl;
}
```

```uscita
70
```

## Reagire a un clic con una lambda {#connect-lambda}
sintassi: QObject::connect(pulsante, &QPushButton::clicked, [cattura] { … })
cosa: Una lambda al posto dello slot tiene il codice accanto al collegamento. Le variabili usate dentro vanno catturate: per riferimento se devono cambiare.
cerca: lambda clicked clic pulsante cattura capture funzione anonima evento click contatore
concetto: gui.clic
livello: base
vedi: qt.connect-membro

Una lambda catturata per riferimento non deve sopravvivere alla variabile: se il pulsante dura più del contatore, cattura per valore o usa un membro.

```cpp
#include <QApplication>
#include <QPushButton>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QPushButton pulsante("Aggiungi");
    int clic = 0;
    QObject::connect(&pulsante, &QPushButton::clicked, [&clic] { ++clic; });
    pulsante.click();
    pulsante.click();
    QTextStream(stdout) << "clic: " << clic << Qt::endl;
}
```

```uscita
clic: 2
```

## Usare una funzione membro come slot {#slot-membro}
sintassi: QObject::connect(mittente, &Classe::segnale, oggetto, &MiaClasse::funzione)
cosa: Con i puntatori a membro qualunque funzione membro, anche non dichiarata come slot, può ricevere un segnale. Fra thread diversi gira nel thread del ricevitore.
cerca: slot funzione membro public slots ricevitore oggetto metodo classe QObject collegare metodo
livello: base
vedi: qt.connect-membro

La parola `slots` serve solo se vuoi collegare con la vecchia sintassi a stringhe o chiamare lo slot da QML.

```cpp
#include <QtWidgets>

class Agenda : public QObject {
public:
    void salva() { QTextStream(stdout) << "agenda salvata" << Qt::endl; }
};

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QPushButton pulsante;
    Agenda agenda;
    QObject::connect(&pulsante, &QPushButton::clicked, &agenda, &Agenda::salva);
    pulsante.click();
}
```

```uscita
agenda salvata
```

## Dichiarare un segnale proprio {#segnale-proprio}
sintassi: class Classe : public QObject { Q_OBJECT signals: void segnale(tipo); };
cosa: Un segnale si dichiara nella sezione `signals:` di una classe con `Q_OBJECT` e non si implementa: lo scrive il moc. Lo si lancia con `emit`.
cerca: signals emit Q_OBJECT segnale proprio personalizzato lanciare emettere moc classe
concetto: gui.segnale-proprio
livello: medio
vedi: qt.q-object-cmake

Il file con `Q_OBJECT` deve passare dal moc: in un solo `.cpp` finisci con `#include "main.moc"`.

```cpp
#include <QObject>
#include <QTextStream>

class Contatto : public QObject {
    Q_OBJECT
signals:
    void nomeCambiato(const QString &nome);
};

int main() {
    Contatto contatto;
    QObject::connect(&contatto, &Contatto::nomeCambiato, [](const QString &n) { QTextStream(stdout) << n << Qt::endl; });
    emit contatto.nomeCambiato("Anna");
}
#include "main.moc"
```

```uscita
Anna
```

## Far lavorare moc con CMake {#q-object-cmake}
sintassi: qt_standard_project_setup()
cosa: Ogni classe con `Q_OBJECT` va letta dal moc, che genera il codice dei segnali. `qt_standard_project_setup()` accende `AUTOMOC`: le intestazioni dell’eseguibile vengono elaborate da sole.
cerca: moc automoc Q_OBJECT vtable undefined reference meta oggetti CMAKE_AUTOMOC errore linker header
livello: medio
prova: sintassi
vedi: qt.segnale-proprio, qt.cmake-minimo

Se compare «undefined reference to vtable for Classe», l’header con `Q_OBJECT` non è tra i sorgenti del target o manca `AUTOMOC`; dopo aver aggiunto il file rilancia la configurazione di CMake.

```cpp prepara
// file: contatto.h
#pragma once
#include <QObject>

class Contatto : public QObject {
    Q_OBJECT
signals:
    void nomeCambiato(const QString &nome);
};
```

```cpp prepara
#include "contatto.h"

int main() {
    Contatto contatto;
}
```

```cmake
cmake_minimum_required(VERSION 3.21)
project(Rubrica LANGUAGES CXX)

find_package(Qt6 REQUIRED COMPONENTS Core)
qt_standard_project_setup()

qt_add_executable(rubrica main.cpp contatto.h)
target_link_libraries(rubrica PRIVATE Qt6::Core)
```

## Scollegare un segnale {#disconnect}
sintassi: QObject::disconnect(connessione)
cosa: `connect` restituisce un `QMetaObject::Connection`: conservalo e passalo a `disconnect` per interrompere il collegamento. Il segnale poi si può ancora emettere, ma nessuno lo riceve.
cerca: disconnect scollegare interrompere connessione QMetaObject::Connection rimuovere collegamento
livello: medio

```cpp
#include <QApplication>
#include <QPushButton>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QPushButton pulsante;
    int clic = 0;
    auto collegamento = QObject::connect(&pulsante, &QPushButton::clicked, [&clic] { ++clic; });
    pulsante.click();
    QObject::disconnect(collegamento);
    pulsante.click();
    QTextStream(stdout) << clic << Qt::endl;
}
```

```uscita
1
```

## Eseguire uno slot più tardi con QueuedConnection {#connessione-coda}
sintassi: QObject::connect(mittente, segnale, ricevitore, slot, Qt::QueuedConnection)
cosa: Con `Qt::QueuedConnection` lo slot non parte subito: la chiamata finisce nella coda degli eventi del ricevitore ed è eseguita quando il ciclo gira. Serve fra thread diversi e per rimandare.
cerca: QueuedConnection AutoConnection DirectConnection tipo connessione asincrona thread coda eventi
livello: avanzato
vedi: qt.thread-aggiorna-gui

Fra thread diversi `AutoConnection` sceglie già la coda da sola.

```cpp
#include <QCoreApplication>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QCoreApplication app(argc, argv);
    QTextStream out(stdout);
    QObject oggetto;
    QObject::connect(&oggetto, &QObject::objectNameChanged, &app, [&out](const QString &nome) {
        out << "ricevuto " << nome << Qt::endl;
        QCoreApplication::quit();
    }, Qt::QueuedConnection);
    oggetto.setObjectName("Anna");
    out << "prima del ciclo" << Qt::endl;
    app.exec();
}
```

```uscita
prima del ciclo
ricevuto Anna
```

## Bloccare i segnali per un momento {#blocca-segnali}
sintassi: QSignalBlocker blocco(oggetto);
cosa: `QSignalBlocker` impedisce a un oggetto di emettere segnali finché esiste. Serve quando riempi un widget da codice e non vuoi far scattare i collegamenti.
cerca: blockSignals QSignalBlocker bloccare silenziare segnali impostare valore senza evento ricorsione
livello: medio

```cpp
#include <QApplication>
#include <QSpinBox>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QSpinBox numero;
    int scatti = 0;
    QObject::connect(&numero, &QSpinBox::valueChanged, [&scatti] { ++scatti; });
    { QSignalBlocker blocco(&numero); numero.setValue(5); }
    numero.setValue(8);
    QTextStream(stdout) << scatti << " " << numero.value() << Qt::endl;
}
```

```uscita
1 8
```

## Collegare a uno slot con meno parametri {#slot-meno-parametri}
sintassi: QObject::connect(mittente, &Classe::segnale, ricevitore, &Altra::slotSenzaArgomenti)
cosa: Lo slot può ricevere meno argomenti del segnale: quelli in più vengono scartati, a partire dall’ultimo. Non può riceverne di più né di tipi incompatibili.
cerca: parametri argomenti segnale slot meno ignorare valueChanged sovraccarico compatibile
livello: medio

```cpp
#include <QtWidgets>

struct Contatore : QObject {
    int totale = 0;
    void incrementa() { ++totale; }
};

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QSpinBox numero;
    Contatore contatore;
    QObject::connect(&numero, &QSpinBox::valueChanged, &contatore, &Contatore::incrementa);
    numero.setValue(3); numero.setValue(4);
    QTextStream(stdout) << contatore.totale << Qt::endl;
}
```

```uscita
2
```

## Collegare con la vecchia sintassi SIGNAL e SLOT {#connect-vecchia-sintassi}
sintassi: QObject::connect(mittente, SIGNAL(segnale(int)), ricevitore, SLOT(slot(int)))
cosa: Le macro `SIGNAL` e `SLOT` identificano i membri per nome in forma di stringa. Funzionano ancora, ma un errore di battitura si scopre solo a runtime con un avviso in console.
cerca: SIGNAL SLOT macro stringa vecchia sintassi qt4 legacy codice vecchio migrare connect
livello: medio
vedi: qt.connect-membro

Fra le parentesi vanno solo i tipi, senza nomi di parametro, `const` o `&`: scrivi `SIGNAL(textChanged(QString))`. Nel codice nuovo preferisci i puntatori a membro.

```cpp
#include <QApplication>
#include <QSlider>
#include <QSpinBox>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QSlider cursore(Qt::Horizontal);
    QSpinBox selettore;
    QObject::connect(&cursore, SIGNAL(valueChanged(int)), &selettore, SLOT(setValue(int)));
    cursore.setValue(7);
    QTextStream(stdout) << selettore.value() << Qt::endl;
}
```

```uscita
7
```
