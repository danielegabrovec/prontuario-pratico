---
argomento: banco-vista
titolo: Magazzino · Finestra e filtri
intro: Laboratorio Qt 6. Apri il progetto allegato per seguire i passaggi nel contesto e ripetere le verifiche.
---

## Caricare la finestra {#banco-avvio}
sintassi: QWidget
cosa: Apri il progetto e individua dove nasce la vista.
cerca: qt widgets cpp magazzino QWidget avvio finestra e filtri
livello: medio
prova: compila

uic genera Ui::Magazzino dal file Designer. setupUi crea i controlli nella finestra ricevuta.

```cpp
void preparaWidget(QWidget& finestra, Banco& banco) {
    Ui::Magazzino ui;
    ui.setupUi(&finestra);
    finestra.resize(690,610);
```

## Collegare un pulsante al filtro {#banco-filtro}
sintassi: QObject.connect
cosa: Cerca penn e verifica il prezzo delle due penne.
cerca: qt widgets cpp magazzino QObject connect filtro finestra e filtri
livello: medio
prova: compila

La connessione usa un puntatore al segnale e cattura il pulsante corrente. Invio nella ricerca attiva lo stesso tasto.

```cpp
for(auto* pulsante:finestra.findChildren<QPushButton*>()) {
    QObject::connect(pulsante,&QPushButton::clicked,&banco,[pulsante,&banco] {
        banco.esegui(pulsante->objectName());
    });
}
QObject::connect(ui.ricerca,&QLineEdit::returnPressed,ui.cerca,&QPushButton::click);
```

## Compilare i campi del prodotto {#banco-apertura}
sintassi: QObject.setProperty
cosa: Scrivi PEN nella ricerca e premi Apri.
cerca: qt widgets cpp magazzino QObject setProperty apertura finestra e filtri
livello: medio
prova: compila

Solo un risultato univoco può essere aperto. Il prezzo viene mostrato con due cifre dopo la virgola.

```cpp
if(visibili.size()!=1)return mostra("Restringi la ricerca");
const auto& p=visibili.front();
aperto=p.id;
scrivi("nome",QString::fromStdString(p.nome));
scrivi("pezzi",QString::number(p.pezzi));
scrivi("prezzo",QString::fromStdString(euro(p.centesimi)));
mostra("Prodotto aperto");
```

## Isolare gli articoli esauriti {#banco-esauriti}
sintassi: QString.contains
cosa: Premi Esauriti per vedere la gomma con zero pezzi.
cerca: qt widgets cpp magazzino QString contains esauriti finestra e filtri
livello: medio
prova: compila

Il filtro del nome resta attivo insieme a quello delle quantità. Tutti azzera entrambi.

```cpp
const auto filtro=testo("ricerca");
pulisci();
scrivi("ricerca",filtro);
std::erase_if(visibili,[&](const Prodotto& p) {
    return (op=="esauriti" && p.pezzi!=0)
        || !QString::fromStdString(p.nome).contains(filtro,Qt::CaseInsensitive);
});
if(visibili.empty())return mostra("Nessun risultato");
if(op!="apri")return mostra("Filtro applicato");
```

## Visualizzare la lista ordinata {#banco-ordine}
sintassi: QListWidget.addItems
cosa: Ordina i nomi e verifica che la gomma appaia per prima.
cerca: qt widgets cpp magazzino QListWidget addItems ordine finestra e filtri
livello: medio
prova: compila

La vista mostra le righe già ordinate dal gestore. Confronta la lista popolata esplicitamente con un delegato per elemento.

```cpp
void Banco::mostra(const QString& messaggio) {
    QStringList righe;
    for(const auto& p:visibili) {
        righe << QString::fromStdString(p.nome)+"   ·   "+QString::number(p.pezzi)
              +" × "+QString::fromStdString(euro(p.centesimi))+" EUR";
    }
    auto* elenco=campo("elenco");
    if(auto* lista=qobject_cast<QListWidget*>(elenco)) {
        lista->clear();
        lista->addItems(righe);
    } else elenco->setProperty("model",righe);
```

## Inserire una nuova riga {#banco-nuovo}
sintassi: Prodotto
cosa: Aggiungi tre agende al prezzo unitario di 1,5 euro.
cerca: qt widgets cpp magazzino Prodotto nuovo finestra e filtri
livello: medio
prova: compila

Le modifiche avvengono in memoria. Ogni inserimento conserva la copia precedente per un possibile annullamento.

```cpp
if(id>2147483647)return "Limite raggiunto";
Prodotto riga{id,nome.toStdString(),*n,*costo};
if(!valido(riga))return "Nome non valido";
precedente=tutte;
if(nuovo)tutte.push_back(riga);
else *it=riga;
pulisci();
return nuovo?"Aggiunto":"Modificato";
```
