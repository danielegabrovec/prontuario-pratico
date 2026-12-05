---
argomento: segnali-slot
titolo: Segnali e slot
intro: Il meccanismo con cui i widget si parlano: collegare un segnale a una funzione, crearne di propri e passare argomenti.
---

## Collegare un segnale a una funzione {#connect}
sintassi: oggetto.segnale.connect(funzione)
cosa: Ogni volta che il segnale parte, Qt chiama la funzione (lo «slot»): può essere una funzione, un metodo o una lambda.
cerca: connect segnale slot signal clicked callback evento gestore collegare handler
concetto: gui.clic
livello: base
vedi: pyside.segnale-widget, pyside.lambda

La funzione può accettare meno argomenti di quelli del segnale: PySide ignora quelli in più.

```python
import sys
from PySide6.QtWidgets import QApplication, QPushButton

app = QApplication(sys.argv)


def saluta():
    print('Ciao Anna')


pulsante = QPushButton('Saluta')
pulsante.clicked.connect(saluta)
pulsante.click()
```

```uscita
Ciao Anna
```

## Collegare un widget a un altro {#segnale-widget}
sintassi: widget1.segnale.connect(widget2.metodo)
cosa: Lo slot può essere un metodo di un altro widget: il valore del segnale passa direttamente, senza codice intermedio.
cerca: collegare widget slider progressbar setValue valueChanged setText textChanged sincronizzare
livello: base
vedi: pyside.connect

```python
import sys
from PySide6.QtCore import Qt
from PySide6.QtWidgets import QApplication, QProgressBar, QSlider

app = QApplication(sys.argv)
cursore = QSlider(Qt.Orientation.Horizontal)
barra = QProgressBar()
cursore.valueChanged.connect(barra.setValue)
cursore.setValue(30)
print(barra.value())
```

```uscita
30
```

## Dichiarare uno slot con @Slot {#slot-decoratore}
sintassi: @Slot(tipo) def metodo(self, argomento):
cosa: Il decoratore `@Slot` dichiara a Qt i tipi dello slot: non è obbligatorio, ma è più efficiente e serve per chiamare lo slot da QML o con `QMetaObject.invokeMethod`.
cerca: Slot decoratore decorator @Slot QObject metodo tipi argomenti risultato
livello: medio
vedi: pyside.segnale-proprio

Lo slot deve stare in una sottoclasse di `QObject`. Senza argomenti scrivi `@Slot()`.

```python
from PySide6.QtCore import QObject, Slot
from PySide6.QtWidgets import QApplication, QLineEdit


class Rubrica(QObject):
    @Slot(str)
    def aggiungi(self, nome):
        print('aggiunto', nome)


app = QApplication([])
rubrica = Rubrica()
campo = QLineEdit()
campo.textChanged.connect(rubrica.aggiungi)
campo.setText('Luca Ferri')
```

```uscita
aggiunto Luca Ferri
```

## Creare un segnale proprio {#segnale-proprio}
sintassi: nome = Signal(tipo) · self.nome.emit(valore)
cosa: Un segnale si dichiara come attributo di classe con `Signal`; `emit()` lo fa partire e chiama tutti gli slot collegati.
cerca: Signal segnale personalizzato custom emit QObject attributo classe notificare no attribute connect
concetto: gui.segnale-proprio
livello: base
vedi: pyside.segnale-argomenti, pyside.slot-decoratore

Il segnale va dichiarato nel corpo della classe, mai dentro `__init__`.

```python
from PySide6.QtCore import QObject, Signal


class Contatto(QObject):
    nome_cambiato = Signal(str)

    def imposta_nome(self, nome):
        self.nome_cambiato.emit(nome)


contatto = Contatto()
contatto.nome_cambiato.connect(lambda nome: print('nuovo nome:', nome))
contatto.imposta_nome('Marco Conti')
```

```uscita
nuovo nome: Marco Conti
```

## Segnali con più valori o tipi Python {#segnale-argomenti}
sintassi: Signal(str, int) · Signal(list) · Signal(object)
cosa: Un segnale può portare più valori; per liste, dizionari e oggetti propri dichiara `list`, `dict` oppure `object`.
cerca: Signal più argomenti list dict object tipo oggetto dizionario emit parametri multipli
livello: medio
vedi: pyside.segnale-proprio

```python
from PySide6.QtCore import QObject, Signal


class Rubrica(QObject):
    aggiunto = Signal(str, int)
    elenco = Signal(object)


rubrica = Rubrica()
rubrica.aggiunto.connect(lambda nome, posizione: print(nome, posizione))
rubrica.elenco.connect(lambda dati: print(dati['gruppo'], len(dati['nomi'])))
rubrica.aggiunto.emit('Sara Bruni', 4)
rubrica.elenco.emit({'gruppo': 'Lavoro', 'nomi': ['Sara', 'Paolo']})
```

```uscita
Sara Bruni 4
Lavoro 2
```

## Passare un argomento allo slot con lambda {#lambda}
sintassi: segnale.connect(lambda checked=False, x=valore: slot(x))
cosa: Una lambda aggiunge un argomento fisso allo slot; scrivi `x=valore` come predefinito per fissarlo al momento della connessione.
cerca: lambda argomento extra ciclo for late binding closure checked clicked parametro pulsanti
livello: medio
vedi: pyside.partial, py.fn-lambda

Senza il predefinito `n=nome`, tutte le lambda di un ciclo userebbero l’ultimo valore. Il primo argomento `checked` assorbe il booleano di `clicked`.

```python
import sys
from PySide6.QtWidgets import QApplication, QPushButton

app = QApplication(sys.argv)
pulsanti = []
for nome in ['Anna', 'Marco']:
    pulsante = QPushButton(nome)
    pulsante.clicked.connect(lambda checked=False, n=nome: print('scelto', n))
    pulsanti.append(pulsante)
for pulsante in pulsanti:
    pulsante.click()
```

```uscita
scelto Anna
scelto Marco
```

## Passare un argomento con functools.partial {#partial}
sintassi: segnale.connect(partial(funzione, valore))
cosa: `partial` fissa i primi argomenti della funzione: alternativa alla lambda, senza il problema del valore sbagliato nei cicli.
cerca: functools partial argomenti fissi slot connect applicazione parziale pulsante parametro
concetto: funzione.applicazione-parziale
livello: medio
vedi: pyside.lambda, py.fn-partial

Con `partial` il valore del segnale (qui `checked`) non arriva alla funzione: se ti serve, usa una lambda.

```python
import sys
from functools import partial
from PySide6.QtWidgets import QApplication, QPushButton

app = QApplication(sys.argv)


def scegli(nome):
    print('scelto', nome)


pulsante = QPushButton('Anna')
pulsante.clicked.connect(partial(scegli, 'Anna'))
pulsante.click()
```

```uscita
scelto Anna
```

## Scollegare un segnale {#disconnect}
sintassi: segnale.disconnect(funzione)
cosa: `disconnect` toglie il collegamento: la funzione non viene più chiamata. Senza argomenti toglie tutti gli slot del segnale.
cerca: disconnect scollegare rimuovere slot segnale disconnettere evitare chiamate doppie
livello: medio

Collegare due volte la stessa funzione la fa eseguire due volte: scollega prima di ricollegare.

```python
from PySide6.QtWidgets import QApplication, QPushButton

app = QApplication([])


def saluta():
    print('Ciao')


pulsante = QPushButton('Saluta')
pulsante.clicked.connect(saluta)
pulsante.click()
pulsante.clicked.disconnect(saluta)
pulsante.click()
print('fine')
```

```uscita
Ciao
fine
```

## Sospendere i segnali di un widget {#blocca-segnali}
sintassi: widget.blockSignals(True) · QSignalBlocker(widget)
cosa: Con i segnali bloccati il widget cambia senza avvisare nessuno: utile per riempire un campo da codice senza far scattare gli slot.
cerca: blockSignals QSignalBlocker sospendere segnali evitare ricorsione aggiornare senza notificare
livello: avanzato

`blockSignals` restituisce il valore precedente: rimetti sempre i segnali come erano.

```python
import sys
from PySide6.QtWidgets import QApplication, QLineEdit

app = QApplication(sys.argv)
campo = QLineEdit()
campo.textChanged.connect(lambda testo: print('cambiato:', testo))
campo.setText('Anna')
prima = campo.blockSignals(True)
campo.setText('Marco')
campo.blockSignals(prima)
campo.setText('Giulia')
```

```uscita
cambiato: Anna
cambiato: Giulia
```

## Sapere chi ha inviato il segnale {#sender}
sintassi: self.sender()
cosa: Dentro uno slot di un `QObject`, `sender()` restituisce l’oggetto che ha emesso il segnale: un solo slot serve più pulsanti.
cerca: sender mittente chi ha emesso più pulsanti stesso slot QObject.sender riconoscere
livello: avanzato
vedi: pyside.lambda

`sender()` funziona solo nei metodi di un `QObject`, non nelle funzioni normali.

```python
from PySide6.QtCore import QObject
from PySide6.QtWidgets import QApplication, QPushButton


class Gestore(QObject):
    def scelto(self):
        print('premuto', self.sender().text())


app = QApplication([])
gestore = Gestore()
for nome in ('Anna', 'Marco'):
    pulsante = QPushButton(nome)
    pulsante.clicked.connect(gestore.scelto)
    pulsante.click()
```

```uscita
premuto Anna
premuto Marco
```
