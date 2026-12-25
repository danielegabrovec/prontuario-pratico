---
argomento: banco-designer
titolo: Magazzino · Designer e controlli
intro: Laboratorio Qt 6. Apri il progetto allegato per seguire i passaggi nel contesto e ripetere le verifiche.
---

## Disporre i campi in Qt Designer {#banco-griglia}
sintassi: QGridLayout
cosa: Apri Magazzino.ui in Designer e osserva la griglia del filtro.
cerca: qt widgets cpp magazzino QGridLayout griglia designer e controlli
livello: medio
prova: compila

Il campo occupa cinque colonne. Nel pannello delle proprietà controlla objectName e accessibleName prima di salvare.

```xml
<layout class="QGridLayout" name="griglia">
 <item row="0" column="0" colspan="5"><widget class="QLabel" name="totale"/></item>
 <item row="1" column="0" colspan="5"><widget class="QLineEdit" name="ricerca">
  <property name="placeholderText"><string>Cerca per nome e usa Apri su un solo risultato</string></property>
  <property name="accessibleName"><string>Cerca per nome e usa Apri su un solo risultato</string></property>
 </widget></item>
 <item row="2" column="0"><widget class="QPushButton" name="cerca">
  <property name="text"><string>Cerca</string></property>
 </widget></item>
```

## Distinguere azioni e focus {#banco-stile}
sintassi: QWidget.setStyleSheet
cosa: Usa il foglio di stile della finestra sui pulsanti.
cerca: qt widgets cpp magazzino QWidget setStyleSheet stile designer e controlli
livello: medio
prova: compila

L’identificatore seleziona un solo controllo. Prova il bordo della tastiera passando da un tasto al successivo con Tab.

```xml
QWidget { background: #f0f5fa; color: #172f49; font-size: 15px; }
QLineEdit, QListWidget { background: white; border: 1px solid #97aabd; border-radius: 5px; padding: 8px; }
QListWidget::item { padding: 7px; }
QPushButton { background: #214663; color: white; border: 2px solid transparent; border-radius: 6px; padding: 8px; }
QPushButton#aggiungi { background: #006755; }
QPushButton#elimina { background: #963045; }
QPushButton:focus, QLineEdit:focus { border: 2px solid #e29b19; }
QPushButton:hover { background: #28618c; }
QLabel#totale { font-size: 22px; font-weight: bold; padding: 8px; }
QLabel#esito { color: #124e48; padding: 6px; }
```

## Trovare un controllo per nome {#banco-oggetto}
sintassi: QObject.findChild
cosa: Leggi e scrivi la proprietà text in entrambe le interfacce.
cerca: qt widgets cpp magazzino QObject findChild oggetto designer e controlli
livello: medio
prova: compila

Se il controllo manca, l’eccezione riporta il nome da cercare nel file della vista.

```cpp
QObject* Banco::campo(const QString& chiave) const {
    auto* oggetto=vista->findChild<QObject*>(chiave);
    if(!oggetto)throw std::runtime_error("Controllo assente: "+chiave.toStdString());
    return oggetto;
}
QString Banco::testo(const QString& chiave) const {
    return campo(chiave)->property("text").toString().trimmed();
}
void Banco::scrivi(const QString& chiave,const QString& valore) {
    campo(chiave)->setProperty("text",valore);
}
```

## Dichiarare lo slot del gestore {#banco-slot}
sintassi: QObject
cosa: Esponi il comando al sistema di segnali e slot di Qt.
cerca: qt widgets cpp magazzino QObject slot designer e controlli
livello: medio
prova: compila

La classe contiene Q_OBJECT. Il codice generato da moc rende esegui accessibile al collegamento dalla vista QML.

```cpp
public:
    explicit Banco(QObject* radice);
    void carica(atlante::Righe dati);
    bool verifica();
public slots:
    void esegui(QString op);
};
```

## Salvare una schermata di controllo {#banco-immagine}
sintassi: QQuickWindow.grabWindow
cosa: Avvia il programma con --foto prova.png per controllare la vista.
cerca: qt widgets cpp magazzino QQuickWindow grabWindow immagine designer e controlli
livello: medio
prova: compila

Il timer lascia il tempo di disegnare la finestra. Controlla l’esito di save prima di usare il file.

```cpp
QTimer::singleShot(240,&app,[&]{
    if(args.contains("--foto")) {
        auto path=args.value(args.indexOf("--foto")+1);
        bool ok=qml?qobject_cast<QQuickWindow*>(root)->grabWindow().save(path)
                   :finestra.grab().save(path);
        app.exit(ok?0:1);
    } else if(args.contains("--verifica"))app.exit(banco.verifica()?0:1);
});
```

## Confrontare le righe visibili {#banco-assert}
sintassi: QListWidget.count
cosa: Esegui --verifica e confronta i valori dopo ogni gesto.
cerca: qt widgets cpp magazzino QListWidget count assert designer e controlli
livello: medio
prova: compila

Il programma controlla sia la prima riga sia il conteggio. Le differenze riportano caso, campo, lettura e valore atteso.

```cpp
auto* elenco=campo("elenco");
auto* lista=qobject_cast<QListWidget*>(elenco);
const auto righe=elenco->property("model").toStringList();
const int n=lista?lista->count():elenco->property("count").toInt();
const auto prima=n?(lista?lista->item(0)->text():righe.value(0)):QString{};
const auto attesi=caso["attesi"].toObject();
for(auto it=attesi.begin();it!=attesi.end();++it) {
    const QString letto=it.key()=="prima"?prima.section("   ·   ",0,0):
        it.key()=="righe"?QString::number(n):testo(it.key());
    if(letto!=it.value().toString()) {
        qCritical()<<caso["id"]<<it.key()<<letto<<it.value();
        return false;
    }
}
```
