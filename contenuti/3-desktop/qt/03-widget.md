---
argomento: widget
titolo: Widget di base
intro: Etichette, pulsanti, campi di testo, caselle, elenchi a tendina, numeri, date e schede.
---

## Mostrare un testo con QLabel {#etichetta-testo}
sintassi: QLabel etichetta(testo); etichetta.setText(testo);
cosa: `QLabel` mostra un testo non modificabile. `setAlignment` lo posiziona nello spazio che il layout gli dà.
cerca: QLabel etichetta testo setText allineamento alignment scritta label
concetto: gui.etichetta
livello: base
vedi: qt.etichetta-immagine

```cpp
#include <QApplication>
#include <QLabel>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QLabel etichetta("Nome:");
    etichetta.setText("Nome del contatto:");
    etichetta.setAlignment(Qt::AlignCenter);
    QTextStream(stdout) << etichetta.text() << Qt::endl;
}
```

```uscita
Nome del contatto:
```

## Mostrare un’immagine in una QLabel {#etichetta-immagine}
sintassi: etichetta.setPixmap(QPixmap(percorso))
cosa: Una `QLabel` può mostrare un `QPixmap`. Qui il pixmap è creato e riempito a mano; con un file scrivi `QPixmap("foto.png")` o un percorso di risorsa `":/foto.png"`.
cerca: QPixmap immagine foto setPixmap png jpg scaled icona label
concetto: gui.immagine
livello: base
vedi: qt.qrc-usare

Se il file non esiste il pixmap resta vuoto e non c’è nessun errore: controlla `isNull()`.

```cpp
#include <QApplication>
#include <QLabel>
#include <QPixmap>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QPixmap immagine(64, 48);
    immagine.fill(Qt::blue);
    QLabel etichetta;
    etichetta.setPixmap(immagine);
    QTextStream(stdout) << etichetta.pixmap().width() << "x" << etichetta.pixmap().height() << Qt::endl;
}
```

```uscita
64x48
```

## Creare un pulsante {#pulsante-crea}
sintassi: QPushButton pulsante(testo); pulsante.setEnabled(false);
cosa: `QPushButton` è il pulsante classico. Disabilitato non risponde al mouse e si disegna in grigio; `setCheckable(true)` lo trasforma in un interruttore.
cerca: QPushButton pulsante bottone button setEnabled disabilitare checkable interruttore
concetto: gui.pulsante
livello: base
vedi: qt.connect-lambda

```cpp
#include <QApplication>
#include <QPushButton>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QPushButton pulsante("Salva");
    pulsante.setEnabled(false);
    pulsante.setCheckable(true);
    QTextStream(stdout) << pulsante.text() << " " << pulsante.isEnabled() << " " << pulsante.isCheckable() << Qt::endl;
}
```

```uscita
Salva 0 1
```

## Campo di testo con suggerimento {#campo-testo}
sintassi: campo.setPlaceholderText(testo); campo.text()
cosa: `QLineEdit` è il campo su una riga. Il segnaposto compare finché il campo è vuoto e sparisce appena si scrive. `text()` restituisce quello che c’è scritto.
cerca: QLineEdit campo testo placeholder segnaposto text input riga setMaxLength
concetto: gui.campo-testo
livello: base
vedi: qt.campo-password, qt.validatore-intero

```cpp
#include <QApplication>
#include <QLineEdit>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QLineEdit campo;
    campo.setPlaceholderText("Cerca un contatto");
    campo.setMaxLength(20);
    campo.setText("Anna Bianchi");
    QTextStream(stdout) << campo.text() << " | " << campo.placeholderText() << Qt::endl;
}
```

```uscita
Anna Bianchi | Cerca un contatto
```

## Nascondere i caratteri di una password {#campo-password}
sintassi: campo.setEchoMode(QLineEdit::Password)
cosa: Con `QLineEdit::Password` il campo mostra dei pallini al posto dei caratteri; `text()` restituisce comunque il testo vero.
cerca: password echo mode nascondere asterischi pallini segreto QLineEdit
livello: base

```cpp
#include <QApplication>
#include <QLineEdit>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QLineEdit campo;
    campo.setEchoMode(QLineEdit::Password);
    campo.setText("segreto");
    QTextStream(stdout) << (campo.echoMode() == QLineEdit::Password) << " " << campo.text() << Qt::endl;
}
```

```uscita
1 segreto
```

## Accettare solo numeri in un campo {#validatore-intero}
sintassi: campo.setValidator(new QIntValidator(min, max, campo))
cosa: Un validatore impedisce di digitare caratteri non validi. `hasAcceptableInput()` dice se il testo attuale è un valore completo e nell’intervallo.
cerca: QIntValidator validatore numeri intero intervallo hasAcceptableInput QDoubleValidator solo cifre
concetto: gui.validazione-campo
livello: base
vedi: qt.validatore-regex

`setText` aggira il validatore: usa `hasAcceptableInput()` per controllare anche quel caso.

```cpp
#include <QApplication>
#include <QIntValidator>
#include <QLineEdit>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QLineEdit eta;
    eta.setValidator(new QIntValidator(0, 120, &eta));
    eta.setText("42");
    QTextStream(stdout) << eta.hasAcceptableInput() << " ";
    eta.setText("150");
    QTextStream(stdout) << eta.hasAcceptableInput() << Qt::endl;
}
```

```uscita
1 0
```

## Validare un testo con un’espressione regolare {#validatore-regex}
sintassi: new QRegularExpressionValidator(QRegularExpression(modello), padre)
cosa: Il validatore con regex accetta solo testi che corrispondono al modello: serve per email, codici fiscali, targhe.
cerca: QRegularExpressionValidator regex email validatore modello QRegularExpression espressione regolare
concetto: gui.validazione-campo
livello: medio
vedi: qt.validatore-intero

```cpp
#include <QApplication>
#include <QLineEdit>
#include <QRegularExpression>
#include <QRegularExpressionValidator>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QLineEdit email;
    email.setValidator(new QRegularExpressionValidator(QRegularExpression("^[^@\\s]+@[^@\\s]+\\.[a-z]{2,}$"), &email));
    email.setText("anna@example.com");
    QTextStream(stdout) << email.hasAcceptableInput() << " ";
    email.setText("anna@");
    QTextStream(stdout) << email.hasAcceptableInput() << Qt::endl;
}
```

```uscita
1 0
```

## Scrivere su più righe con QPlainTextEdit {#area-testo}
sintassi: area.appendPlainText(testo); area.toPlainText()
cosa: `QPlainTextEdit` è l’area di testo semplice: veloce anche con migliaia di righe. Per testo formattato o HTML usa `QTextEdit`.
cerca: QPlainTextEdit QTextEdit area testo multiriga appendPlainText toPlainText note log
concetto: gui.area-testo
livello: base

```cpp
#include <QApplication>
#include <QPlainTextEdit>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QPlainTextEdit note;
    note.appendPlainText("Prima riga");
    note.appendPlainText("Seconda riga");
    note.setReadOnly(true);
    QTextStream(stdout) << note.toPlainText() << Qt::endl;
}
```

```uscita
Prima riga
Seconda riga
```

## Casella di spunta {#casella-spunta}
sintassi: QCheckBox casella(testo); casella.isChecked()
cosa: `QCheckBox` è una scelta sì o no. `setChecked` la imposta da codice; il segnale `toggled(bool)` avvisa quando cambia.
cerca: QCheckBox casella spunta checkbox isChecked setChecked toggled booleano preferito
concetto: gui.casella-spunta
livello: base

```cpp
#include <QApplication>
#include <QCheckBox>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QCheckBox preferito("Contatto preferito");
    QTextStream(stdout) << preferito.isChecked() << " ";
    preferito.setChecked(true);
    QTextStream(stdout) << preferito.isChecked() << Qt::endl;
}
```

```uscita
0 1
```

## Scegliere una sola opzione con i radio button {#scelta-singola}
sintassi: QButtonGroup gruppo; gruppo.addButton(radio, id); gruppo.checkedId()
cosa: I `QRadioButton` con lo stesso genitore sono già esclusivi. `QButtonGroup` aggiunge un identificatore numerico per ciascuno e `checkedId()` dice quale è scelto.
cerca: QRadioButton radio button QButtonGroup esclusiva scelta opzione checkedId gruppo
concetto: gui.scelta-singola
livello: base

```cpp
#include <QApplication>
#include <QButtonGroup>
#include <QRadioButton>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QRadioButton famiglia("Famiglia"), amici("Amici");
    QButtonGroup gruppo;
    gruppo.addButton(&famiglia, 1);
    gruppo.addButton(&amici, 2);
    amici.setChecked(true);
    QTextStream(stdout) << gruppo.checkedId() << " " << gruppo.checkedButton()->text() << Qt::endl;
}
```

```uscita
2 Amici
```

## Menu a tendina con QComboBox {#menu-tendina}
sintassi: combo.addItems(elenco); combo.currentText()
cosa: `QComboBox` mostra una voce scelta da un elenco. `currentIndex()` e `currentText()` dicono quale; `addItem(testo, dato)` associa un valore nascosto a ogni voce.
cerca: QComboBox combo tendina dropdown select addItems currentText currentIndex scelta elenco
concetto: gui.menu-tendina
livello: base

```cpp
#include <QApplication>
#include <QComboBox>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QComboBox gruppo;
    gruppo.addItems({"Famiglia", "Amici", "Lavoro"});
    gruppo.setCurrentIndex(2);
    QTextStream(stdout) << gruppo.currentText() << " " << gruppo.currentIndex() << " " << gruppo.count() << Qt::endl;
}
```

```uscita
Lavoro 2 3
```

## Scegliere un numero con QSpinBox {#selettore-numero}
sintassi: QSpinBox spin; spin.setRange(min, max); spin.setValue(n)
cosa: `QSpinBox` limita il valore a un intervallo e mostra le frecce per cambiarlo. `setSuffix` aggiunge un’unità; per i decimali c’è `QDoubleSpinBox`.
cerca: QSpinBox numero intero intervallo setRange setValue setSuffix QDoubleSpinBox frecce
concetto: gui.selettore-numero
livello: base

```cpp
#include <QApplication>
#include <QSpinBox>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QSpinBox eta;
    eta.setRange(0, 120);
    eta.setSuffix(" anni");
    eta.setValue(200);
    QTextStream(stdout) << eta.value() << " | " << eta.text() << Qt::endl;
}
```

```uscita
120 | 120 anni
```

## Scegliere un valore con un cursore {#cursore}
sintassi: QSlider cursore(Qt::Horizontal); cursore.setRange(min, max)
cosa: `QSlider` fa scegliere un intero trascinando. Il segnale `valueChanged(int)` parte a ogni spostamento; per sentire solo il rilascio usa `sliderReleased`.
cerca: QSlider cursore slider barra scorrimento valore orizzontale verticale setValue
concetto: gui.cursore
livello: base
vedi: qt.connect-membro

```cpp
#include <QApplication>
#include <QSlider>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QSlider volume(Qt::Horizontal);
    volume.setRange(0, 100);
    volume.setValue(40);
    QTextStream(stdout) << volume.value() << Qt::endl;
}
```

```uscita
40
```

## Scegliere una data con QDateEdit {#data-scelta}
sintassi: QDateEdit data; data.setDate(QDate(anno, mese, giorno))
cosa: `QDateEdit` è un campo per le date; con `setCalendarPopup(true)` si apre un calendario. `date()` restituisce un `QDate` da formattare con `toString`.
cerca: QDateEdit data calendario QDate calendarPopup setDisplayFormat nascita giorno
livello: base

```cpp
#include <QApplication>
#include <QDate>
#include <QDateEdit>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QDateEdit nato;
    nato.setCalendarPopup(true);
    nato.setDate(QDate(1990, 5, 12));
    QTextStream(stdout) << nato.date().toString("dd/MM/yyyy") << Qt::endl;
}
```

```uscita
12/05/1990
```

## Mostrare l’avanzamento con QProgressBar {#barra-progresso}
sintassi: QProgressBar barra; barra.setRange(0, 100); barra.setValue(n)
cosa: Mostra una percentuale. Con `setRange(0, 0)` diventa una barra indeterminata che scorre, utile quando non sai quanto manca.
cerca: QProgressBar barra progresso avanzamento percentuale setValue caricamento indeterminata
concetto: gui.progresso
livello: base
vedi: qt.concurrent-watcher

```cpp
#include <QApplication>
#include <QProgressBar>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QProgressBar barra;
    barra.setRange(0, 100);
    barra.setValue(65);
    QTextStream(stdout) << barra.value() << " " << barra.text() << Qt::endl;
}
```

```uscita
65 65%
```

## Organizzare i contenuti in schede {#schede}
sintassi: schede.addTab(widget, titolo)
cosa: `QTabWidget` mostra un widget alla volta e una linguetta per ciascuno. `currentChanged(int)` avvisa del cambio di scheda.
cerca: QTabWidget schede tab linguette addTab setCurrentIndex pagine tabText
concetto: gui.schede
livello: base

```cpp
#include <QApplication>
#include <QLabel>
#include <QTabWidget>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QTabWidget schede;
    schede.addTab(new QLabel("Dati"), "Dati");
    schede.addTab(new QLabel("Note"), "Note");
    schede.setCurrentIndex(1);
    QTextStream(stdout) << schede.count() << " " << schede.tabText(schede.currentIndex()) << Qt::endl;
}
```

```uscita
2 Note
```
