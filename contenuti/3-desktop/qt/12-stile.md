---
argomento: stile
titolo: Aspetto e temi
intro: Fogli di stile QSS, palette, stile Fusion, icone e tema scuro.
---

## Cambiare l’aspetto di un widget con QSS {#qss-widget}
sintassi: widget->setStyleSheet("proprietà: valore;")
cosa: I fogli di stile QSS somigliano al CSS. Su un solo widget si scrivono solo le proprietà; vale per lui e per i figli. Colori, bordi, margini e font sono i più usati.
cerca: setStyleSheet QSS stylesheet colore sfondo bordo padding font foglio CSS
concetto: gui.stile
livello: base
vedi: qt.qss-selettori

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QPushButton pulsante("Salva");
    pulsante.setStyleSheet("background-color: #2a7f62; color: white; padding: 6px 14px; border-radius: 4px;");
    QTextStream(stdout) << pulsante.styleSheet().contains("border-radius") << Qt::endl;
}
```

```uscita
1
```

## Applicare gli stili a tutta l’app con i selettori {#qss-selettori}
sintassi: app.setStyleSheet("QPushButton:hover { … } QLabel#titolo { … }")
cosa: Sull’applicazione si usano i selettori: per classe (`QPushButton`), per nome oggetto (`#titolo`), per stato (`:hover`, `:disabled`) o per proprietà. `setObjectName` dà il nome.
cerca: selettori QSS hover objectName proprietà dinamica stato disabled stile globale applicazione classe
livello: medio

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    app.setStyleSheet("QLabel#titolo { font-size: 20px; font-weight: bold; }"
                      "QPushButton:hover { background: #dde; }");
    QLabel titolo("Rubrica");
    titolo.setObjectName("titolo");
    QTextStream(stdout) << titolo.objectName() << " " << app.styleSheet().count('{') << Qt::endl;
}
```

```uscita
titolo 2
```

## Cambiare i colori con QPalette {#palette}
sintassi: QPalette palette; palette.setColor(ruolo, colore); widget.setPalette(palette)
cosa: La palette assegna un colore a ogni ruolo (sfondo, testo, selezione) e lascia allo stile il disegno dei controlli. Per cambiare tutta l’app usa `QApplication::setPalette`.
cerca: QPalette setPalette ruolo colore Window WindowText Base Highlight QColor sfondo testo selezione
livello: medio
vedi: qt.stile-fusion, qt.ricetta-tema-scuro

Gli stili nativi di Windows e macOS possono ignorare parte della palette: abbinala allo stile Fusion.

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QPalette palette;
    palette.setColor(QPalette::Window, QColor("#202020"));
    palette.setColor(QPalette::WindowText, Qt::white);
    QWidget finestra;
    finestra.setPalette(palette);
    QTextStream(stdout) << finestra.palette().color(QPalette::Window).name() << Qt::endl;
}
```

```uscita
#202020
```

## Scegliere lo stile grafico {#stile-fusion}
sintassi: QApplication::setStyle("Fusion")
cosa: Lo stile decide come si disegnano i widget. `Fusion` ha lo stesso aspetto ovunque e rispetta palette e QSS: è la base per un tema personalizzato. `QStyleFactory::keys()` elenca gli stili.
cerca: setStyle Fusion QStyleFactory stile Windows macOS aspetto uniforme multipiattaforma tema base
livello: medio

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QApplication::setStyle("Fusion");
    QTextStream(stdout) << QApplication::style()->objectName() << " "
                        << QStyleFactory::keys().contains("Fusion", Qt::CaseInsensitive) << Qt::endl;
}
```

```uscita
fusion 1
```

## Forzare il tema chiaro o scuro {#tema-scuro}
sintassi: app.styleHints()->setColorScheme(Qt::ColorScheme::Dark)
cosa: Dalla 6.8 puoi chiedere allo stile il tema scuro o chiaro; `unsetColorScheme()` torna a quello del sistema. `colorScheme()` dice quello attuale, anche se l’utente lo cambia a programma acceso.
cerca: dark mode tema scuro colorScheme styleHints chiaro light notte aspetto sistema QStyleHints
concetto: web.tema-scuro
livello: medio
da: Qt 6.8
prova: compila

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    app.styleHints()->setColorScheme(Qt::ColorScheme::Dark);
    QTextStream(stdout) << (app.styleHints()->colorScheme() == Qt::ColorScheme::Dark) << Qt::endl;
}
```

## Aggiungere un’icona a un pulsante {#icona-pulsante}
sintassi: pulsante.setIcon(QIcon(percorso)); style()->standardIcon(QStyle::SP_…)
cosa: Le icone standard del sistema stanno in `QStyle::SP_*` e non richiedono file. Per le tue usa `QIcon(":/salva.png")` con le risorse e `QIcon::fromTheme` per i temi Linux.
cerca: QIcon setIcon standardIcon QStyle SP icona pulsante immagine fromTheme risorsa grafica
livello: base
vedi: qt.qrc-usare

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QPushButton pulsante("Salva");
    pulsante.setIcon(pulsante.style()->standardIcon(QStyle::SP_DialogSaveButton));
    pulsante.setIconSize(QSize(20, 20));
    QTextStream(stdout) << !pulsante.icon().isNull() << " " << pulsante.iconSize().width() << Qt::endl;
}
```

```uscita
1 20
```
