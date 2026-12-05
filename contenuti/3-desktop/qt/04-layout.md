---
argomento: layout
titolo: Layout
intro: Disporre i widget in colonna, in riga, in griglia o in modulo, con spaziature, stretch e divisori.
---

## Disporre i widget in colonna {#layout-colonna}
sintassi: auto *layout = new QVBoxLayout(finestra); layout->addWidget(widget);
cosa: `QVBoxLayout` mette i widget uno sotto l’altro. Passando la finestra al costruttore il layout viene installato su di essa e i widget aggiunti diventano suoi figli.
cerca: QVBoxLayout colonna verticale layout addWidget impilare uno sotto l’altro
concetto: gui.layout-colonna
livello: base
vedi: qt.layout-riga, qt.layout-annidati

Non chiamare `delete` sui widget aggiunti a un layout: li possiede la finestra.

```cpp
#include <QApplication>
#include <QLabel>
#include <QPushButton>
#include <QTextStream>
#include <QVBoxLayout>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QWidget finestra;
    auto *layout = new QVBoxLayout(&finestra);
    layout->addWidget(new QLabel("Rubrica"));
    layout->addWidget(new QPushButton("Aggiungi"));
    QTextStream(stdout) << layout->count() << Qt::endl;
}
```

```uscita
2
```

## Disporre i widget in riga {#layout-riga}
sintassi: auto *layout = new QHBoxLayout(finestra); layout->addWidget(widget);
cosa: `QHBoxLayout` allinea i widget da sinistra a destra. È il layout tipico per una riga di pulsanti o per un campo con il suo pulsante.
cerca: QHBoxLayout riga orizzontale layout affiancare pulsanti uno accanto all’altro
concetto: gui.layout-riga
livello: base
vedi: qt.layout-colonna

```cpp
#include <QApplication>
#include <QHBoxLayout>
#include <QLineEdit>
#include <QPushButton>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QWidget finestra;
    auto *layout = new QHBoxLayout(&finestra);
    layout->addWidget(new QLineEdit);
    layout->addWidget(new QPushButton("Cerca"));
    QTextStream(stdout) << layout->count() << " " << layout->indexOf(finestra.findChild<QPushButton *>()) << Qt::endl;
}
```

```uscita
2 1
```

## Disporre i widget in una griglia {#layout-griglia}
sintassi: griglia->addWidget(widget, riga, colonna)
cosa: `QGridLayout` mette ogni widget in una cella indicata da riga e colonna, a partire da 0. Le celle vuote restano vuote.
cerca: QGridLayout griglia tabella righe colonne cella addWidget disposizione tastierino
concetto: gui.layout-griglia
livello: base
vedi: qt.griglia-span

```cpp
#include <QApplication>
#include <QGridLayout>
#include <QPushButton>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QWidget finestra;
    auto *griglia = new QGridLayout(&finestra);
    for (int n = 0; n < 6; ++n)
        griglia->addWidget(new QPushButton(QString::number(n + 1)), n / 3, n % 3);
    QTextStream(stdout) << griglia->rowCount() << "x" << griglia->columnCount() << Qt::endl;
}
```

```uscita
2x3
```

## Far occupare più celle a un widget {#griglia-span}
sintassi: griglia->addWidget(widget, riga, colonna, righeOccupate, colonneOccupate)
cosa: Gli ultimi due argomenti fanno estendere il widget su più righe o colonne. `getItemPosition` rilegge posizione ed estensione.
cerca: QGridLayout span rowSpan columnSpan unire celle colspan estendere colonne righe
livello: medio
vedi: qt.layout-griglia

```cpp
#include <QApplication>
#include <QGridLayout>
#include <QPushButton>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QWidget finestra;
    auto *griglia = new QGridLayout(&finestra);
    griglia->addWidget(new QPushButton("Titolo"), 0, 0, 1, 3);
    int riga, colonna, righe, colonne;
    griglia->getItemPosition(0, &riga, &colonna, &righe, &colonne);
    QTextStream(stdout) << riga << " " << colonna << " " << righe << " " << colonne << Qt::endl;
}
```

```uscita
0 0 1 3
```

## Creare un modulo con QFormLayout {#layout-modulo}
sintassi: modulo->addRow(etichetta, campo)
cosa: `QFormLayout` allinea in due colonne etichetta e campo e adatta il disegno allo stile della piattaforma. Con un testo come etichetta crea da solo la `QLabel`.
cerca: QFormLayout modulo form addRow etichetta campo righe dati anagrafica
concetto: gui.modulo
livello: base
vedi: qt.ricetta-modulo

```cpp
#include <QApplication>
#include <QFormLayout>
#include <QLabel>
#include <QLineEdit>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QWidget finestra;
    auto *modulo = new QFormLayout(&finestra);
    auto *nome = new QLineEdit;
    modulo->addRow("Nome:", nome);
    modulo->addRow("Email:", new QLineEdit);
    QTextStream(stdout) << modulo->rowCount() << " " << qobject_cast<QLabel *>(modulo->labelForField(nome))->text() << Qt::endl;
}
```

```uscita
2 Nome:
```

## Annidare un layout in un altro {#layout-annidati}
sintassi: layout->addLayout(altroLayout)
cosa: Un layout può contenere altri layout: una colonna con una riga di pulsanti in fondo è il caso più comune. `addLayout` ne prende possesso.
cerca: addLayout layout annidati nidificare riga dentro colonna composizione pulsanti sotto
livello: base
vedi: qt.layout-colonna, qt.layout-riga

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QWidget finestra;
    auto *colonna = new QVBoxLayout(&finestra);
    colonna->addWidget(new QPlainTextEdit);
    auto *pulsanti = new QHBoxLayout;
    pulsanti->addWidget(new QPushButton("Annulla"));
    pulsanti->addWidget(new QPushButton("Salva"));
    colonna->addLayout(pulsanti);
    QTextStream(stdout) << colonna->count() << " " << pulsanti->count() << Qt::endl;
}
```

```uscita
2 2
```

## Regolare margini e spazio tra i widget {#layout-spaziature}
sintassi: layout->setSpacing(px); layout->setContentsMargins(sx, su, dx, giu)
cosa: `setSpacing` fissa la distanza fra i widget, `setContentsMargins` quella dal bordo della finestra. Metti 0 per un layout compatto.
cerca: setSpacing setContentsMargins margini padding distanza spazio bordo layout compatto
livello: base

```cpp
#include <QApplication>
#include <QTextStream>
#include <QVBoxLayout>
#include <QWidget>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QWidget finestra;
    auto *layout = new QVBoxLayout(&finestra);
    layout->setSpacing(12);
    layout->setContentsMargins(8, 4, 8, 4);
    QTextStream(stdout) << layout->spacing() << " " << layout->contentsMargins().left() << " " << layout->contentsMargins().top() << Qt::endl;
}
```

```uscita
12 8 4
```

## Spingere i widget da una parte con addStretch {#layout-stretch}
sintassi: layout->addStretch()
cosa: `addStretch` inserisce uno spazio elastico che assorbe lo spazio libero. Messo prima dei pulsanti li spinge a destra, messo dopo li tiene a sinistra.
cerca: addStretch spazio elastico spacer allineare destra sinistra spingere pulsanti QSpacerItem
livello: base
vedi: qt.layout-fattore-stretch

```cpp
#include <QApplication>
#include <QHBoxLayout>
#include <QPushButton>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QWidget finestra;
    auto *riga = new QHBoxLayout(&finestra);
    riga->addStretch();
    riga->addWidget(new QPushButton("Annulla"));
    riga->addWidget(new QPushButton("Salva"));
    QTextStream(stdout) << riga->count() << " " << (riga->itemAt(0)->spacerItem() != nullptr) << Qt::endl;
}
```

```uscita
3 1
```

## Dividere lo spazio con i fattori di stretch {#layout-fattore-stretch}
sintassi: layout->addWidget(widget, stretch)
cosa: Il secondo argomento di `addWidget` è un peso: con `1` e `3` il secondo widget riceve il triplo dello spazio in più. Il peso predefinito è 0.
cerca: stretch factor proporzione peso larghezza setStretch addWidget spazio relativo rapporto
concetto: gui.layout-stretch
livello: medio
vedi: qt.layout-stretch

```cpp
#include <QApplication>
#include <QHBoxLayout>
#include <QListWidget>
#include <QTextEdit>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QWidget finestra;
    auto *riga = new QHBoxLayout(&finestra);
    riga->addWidget(new QListWidget, 1);
    riga->addWidget(new QTextEdit, 3);
    QTextStream(stdout) << riga->stretch(0) << ":" << riga->stretch(1) << Qt::endl;
}
```

```uscita
1:3
```

## Dividere la finestra con un QSplitter {#splitter}
sintassi: QSplitter divisore(Qt::Horizontal); divisore.addWidget(widget)
cosa: `QSplitter` mette due o più widget affiancati con una maniglia che l’utente trascina. `setSizes` fissa le larghezze iniziali e `saveState` le conserva fra una sessione e l’altra.
cerca: QSplitter divisore maniglia trascinare pannelli setSizes saveState ridimensionare lista dettaglio
livello: medio

```cpp
#include <QApplication>
#include <QListWidget>
#include <QSplitter>
#include <QTextEdit>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QSplitter divisore(Qt::Horizontal);
    divisore.addWidget(new QListWidget);
    divisore.addWidget(new QTextEdit);
    divisore.setSizes({100, 300});
    divisore.resize(400, 200);
    QTextStream(stdout) << divisore.count() << " " << (divisore.orientation() == Qt::Horizontal) << Qt::endl;
}
```

```uscita
2 1
```

## Fissare o limitare la dimensione di un widget {#dimensione-fissa}
sintassi: widget->setFixedSize(l, a) · setMinimumWidth(px) · setMaximumHeight(px)
cosa: I limiti minimo e massimo valgono anche dentro un layout. Con `setFixedSize` il widget non cambia più misura; con un solo limite resta elastico dall’altro lato.
cerca: setFixedSize setMinimumWidth setMaximumHeight dimensione minima massima ridimensionare finestra non ridimensionabile
livello: base

```cpp
#include <QApplication>
#include <QPushButton>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QPushButton pulsante("Salva");
    pulsante.setMinimumWidth(120);
    pulsante.setFixedHeight(32);
    QTextStream(stdout) << pulsante.minimumWidth() << " " << pulsante.minimumHeight() << " " << pulsante.maximumHeight() << Qt::endl;
}
```

```uscita
120 32 32
```
