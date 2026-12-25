#include "banco.hpp"
#include "ui_Magazzino.h"

void preparaWidget(QWidget& finestra, Banco& banco) {
    Ui::Magazzino ui;
    ui.setupUi(&finestra);
    finestra.resize(690,610);
    for(auto* pulsante:finestra.findChildren<QPushButton*>()) {
        QObject::connect(pulsante,&QPushButton::clicked,&banco,[pulsante,&banco] {
            banco.esegui(pulsante->objectName());
        });
    }
    QObject::connect(ui.ricerca,&QLineEdit::returnPressed,ui.cerca,&QPushButton::click);
    finestra.show();
}
