---
argomento: qml
titolo: Cenni su QML e Qt Quick
intro: Solo il necessario per riconoscere il percorso alternativo ai widget: motore QML, file .qml, modulo CMake e classi C++ esposte.
---

## Avviare un’app QML da C++ {#qml-motore}
sintassi: QQmlApplicationEngine engine; engine.loadFromModule(uri, tipo)
cosa: Con QML la finestra è descritta in un file `.qml`. In C++ restano `QGuiApplication` (non `QApplication`) e un `QQmlApplicationEngine` che carica il tipo principale del modulo.
cerca: C++ Qt6 QQmlApplicationEngine loadFromModule QGuiApplication Qt Quick QML avvio main interfaccia dichiarativa
livello: medio
prova: fermo
vedi: qt.qml-modulo-cmake

`loadFromModule` esiste dalla 6.5; prima si usava `engine.load(QUrl(...))`.

```cpp
#include <QGuiApplication>
#include <QQmlApplicationEngine>

int main(int argc, char *argv[]) {
    QGuiApplication app(argc, argv);
    QQmlApplicationEngine engine;
    engine.loadFromModule("Rubrica", "Main");
    return app.exec();
}
```

## Un file QML minimo {#qml-file-minimo}
sintassi: ApplicationWindow { … } con elementi figli e proprietà
cosa: Un file QML descrive una gerarchia di elementi con le loro proprietà; i gestori `onClicked` contengono codice JavaScript. Il nome del file, `Main.qml`, diventa il nome del tipo.
cerca: QML ApplicationWindow Button onClicked proprietà elemento Quick Controls esempio finestra
livello: medio
prova: fermo

```text
// Main.qml
import QtQuick
import QtQuick.Controls

ApplicationWindow {
    visible: true
    width: 360; height: 200
    title: "Rubrica"

    Button {
        anchors.centerIn: parent
        text: "Saluta"
        onClicked: console.log("Ciao")
    }
}
```

## Registrare i file QML nel progetto CMake {#qml-modulo-cmake}
sintassi: qt_add_qml_module(target URI nome QML_FILES file.qml)
cosa: `qt_add_qml_module` crea un modulo QML con il nome `URI`, incorpora i file nell’eseguibile e genera le registrazioni dei tipi. L’`URI` è quello che passi a `loadFromModule`.
cerca: qt_add_qml_module QML_FILES URI Quick CMake modulo registrare file qml risorse
livello: medio
prova: fermo
vedi: qt.qml-motore

```cmake
cmake_minimum_required(VERSION 3.21)
project(Rubrica LANGUAGES CXX)

find_package(Qt6 REQUIRED COMPONENTS Quick)
qt_standard_project_setup(REQUIRES 6.8)

qt_add_executable(rubrica main.cpp)
qt_add_qml_module(rubrica URI Rubrica VERSION 1.0 QML_FILES Main.qml)
target_link_libraries(rubrica PRIVATE Qt6::Quick)
```

## Esporre una classe C++ a QML {#qml-classe-cpp}
sintassi: class Classe : public QObject { Q_OBJECT QML_ELEMENT Q_PROPERTY(…) };
cosa: `QML_ELEMENT` rende la classe un tipo QML (serve `qt_add_qml_module`). Le proprietà con `NOTIFY` si legano ai valori mostrati, i metodi `Q_INVOKABLE` si chiamano da QML.
cerca: QML_ELEMENT Q_PROPERTY Q_INVOKABLE NOTIFY esporre classe C++ QML backend proprietà metodo
livello: avanzato
prova: fermo

```cpp
#include <QtQml>

class Contatore : public QObject {
    Q_OBJECT
    QML_ELEMENT
    Q_PROPERTY(int valore READ valore NOTIFY valoreCambiato)
public:
    int valore() const { return m_valore; }
    Q_INVOKABLE void incrementa() { ++m_valore; emit valoreCambiato(); }
signals:
    void valoreCambiato();
private:
    int m_valore = 0;
};
```
