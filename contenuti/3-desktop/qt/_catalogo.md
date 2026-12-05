---
catalogo: qt
titolo: Qt 6 in C++
descrizione: Libreria C++ per applicazioni con finestre: widget, layout, segnali e slot, modelli e viste, database SQL, file, thread e distribuzione.
---

## Scheda

| Voce | Valore |
|---|---|
| Linguaggio | C++17 o successivo; gli esempi usano C++ moderno con `connect` a puntatori a membro |
| Moduli usati | Core, Gui, Widgets, Sql, Concurrent (più Qml e Quick solo come cenni) |
| Sistema di costruzione | CMake: `find_package(Qt6 REQUIRED COMPONENTS Widgets)` e `qt_add_executable` |
| Estensione dei file | `.cpp` e `.h`; `.ui` per Qt Designer, `.qrc` per le risorse |
| Eseguire il progetto | `cmake -S . -B build`, poi `cmake --build build` e `build/rubrica` |
| Segnali e slot | classi con `Q_OBJECT`: il compilatore di meta-oggetti (moc) gira da solo con CMake |
| Come leggere gli esempi | ogni esempio è un programma completo con `main`; l’uscita si stampa con `QTextStream(stdout)` |
| Versione collaudata | Qt 6.12 (MinGW 64 bit), CMake 4 |

## Fonti

- [Documentazione di Qt 6](https://doc.qt.io/qt-6/)
- [Elenco delle classi](https://doc.qt.io/qt-6/classes.html)
- [Segnali e slot](https://doc.qt.io/qt-6/signalsandslots.html)
- [Modelli e viste](https://doc.qt.io/qt-6/model-view-programming.html)
- [Qt e CMake](https://doc.qt.io/qt-6/cmake-manual.html)
- [Distribuire app Qt su Windows](https://doc.qt.io/qt-6/windows-deployment.html)
