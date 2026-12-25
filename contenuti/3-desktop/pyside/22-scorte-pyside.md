---
argomento: scorte-pyside
titolo: Scorte · PySide6 Widgets
intro: Estrai Scorte desktop, segui AVVIO.md e lancia python avvia.py pyside. Cerca Penna, correggi la quantità e verifica il totale dopo il salvataggio.
---

## Aprire Scorte.ui con QUiLoader {#scorte-avvio}
sintassi: QUiLoader.load
cosa: Carica il file dal percorso del progetto.
cerca: pyside6 widgets python scorte quiloader load avvio desktop database inventario gui
livello: medio
prova: esegui

La finestra si adatta alla larghezza disponibile distribuendo lo spazio fra le colonne.

```python
self.root = QUiLoader().load(str(base/"viste/Scorte.ui"))
self.root.resize(790,560)
self.root.elenco.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)
self.root.elenco.verticalHeader().hide()
self.root.show()
```

## Filtrare con Invio o con il pulsante {#scorte-cerca}
sintassi: returnPressed
cosa: Collega il campo filtro e il pulsante Cerca allo stesso comando.
cerca: pyside6 widgets python scorte returnpressed cerca desktop database inventario gui
livello: medio
prova: esegui

Prova anche un nome assente e poi premi Tutti.

```python
for tasto in self.root.findChildren(QPushButton):
    nome = tasto.objectName()
    if nome:
        tasto.clicked.connect(lambda attivo=False, k=nome: invia(k))
self.root.filtro.returnPressed.connect(self.root.cerca.click)
self.root.elenco.cellClicked.connect(self.seleziona)
self.root.elenco.cellActivated.connect(self.seleziona)
```

## Riempire e selezionare una QTableWidget {#scorte-elenco}
sintassi: QTableWidgetItem
cosa: Svuota la vecchia selezione prima di disegnare le righe.
cerca: pyside6 widgets python scorte qtablewidgetitem elenco desktop database inventario gui
livello: medio
prova: esegui

Recupera la riga corrente confrontando gli ID.

```python
tabella = self.root.elenco
tabella.setRowCount(len(self.righe))
tabella.clearSelection()
for i, p in enumerate(self.righe):
    for j, k in enumerate(("nome","pezzi","prezzo")):
        tabella.setItem(i,j,QTableWidgetItem(p[k]))
    if p["id"] == stato["id"]:
        tabella.selectRow(i)
```

## Leggere i campi per objectName {#scorte-editor}
sintassi: QObject.property
cosa: Mantieni stabili i nomi del file UI.
cerca: pyside6 widgets python scorte qobject property editor desktop database inventario gui
livello: medio
prova: esegui

Il ponte legge il testo con la stessa interfaccia usata dalla vista QML.

```python
def controllo(self, k):
    return self.root.findChild(QObject,k)

def leggi(self, k):
    return self.controllo(k).property("text")

def scrivi(self, k, v):
    self.controllo(k).setProperty("text",v)
```

## Instradare Salva e Annulla in PySide6 {#scorte-azioni}
sintassi: clicked.connect
cosa: Cattura il nome del pulsante nel parametro di default.
cerca: pyside6 widgets python scorte clicked connect azioni desktop database inventario gui
livello: medio
prova: esegui

Il primo argomento del segnale può contenere lo stato di spunta.

```python
def collega(self, invia):
    if self.qml:
        self.root.comando.connect(invia)
    else:
        for tasto in self.root.findChildren(QPushButton):
            nome = tasto.objectName()
            if nome:
                tasto.clicked.connect(lambda attivo=False, k=nome: invia(k))
```

## Bloccare la finestra durante un comando {#scorte-attesa}
sintassi: setEnabled
cosa: Disabilita la finestra Widgets mentre il ponte lavora.
cerca: pyside6 widgets python scorte setenabled attesa desktop database inventario gui
livello: medio
prova: esegui

Il messaggio esplicito spiega il motivo dell’attesa.

```python
def attendi(self, valore):
    if self.qml:
        self.root.setProperty("attesa",valore)
    else:
        self.root.setEnabled(not valore)
    if valore:
        self.scrivi("messaggio","Operazione in corso…")
```

## Provare una selezione dopo il filtro {#scorte-test}
sintassi: cellClicked.emit
cosa: Risolvi il codice in un indice soltanto al momento del clic.
cerca: pyside6 widgets python scorte cellclicked emit test desktop database inventario gui
livello: medio
prova: esegui

La posizione di Penna cambia dopo la ricerca.

```python
def premi(self, k, id):
    if k == "seleziona":
        if self.qml:
            self.root.comando.emit(k,id)
        else:
            riga = next(i for i,p in enumerate(self.righe) if p["id"]==id)
            self.root.elenco.cellClicked.emit(riga,0)
    else:
        self.controllo(k).click()
```
