---
argomento: thread-timer
titolo: Timer e thread
intro: Eseguire codice a intervalli, rimandarlo, e spostare i lavori lunghi fuori dal thread dell’interfaccia comunicando con i segnali.
---

## Eseguire codice a intervalli regolari {#timer-ripeti}
sintassi: timer = QTimer() · timer.timeout.connect(funzione) · timer.start(millisecondi)
cosa: `QTimer` emette il segnale `timeout` a ogni intervallo; serve il ciclo degli eventi in esecuzione e `stop()` lo ferma.
cerca: QTimer timeout intervallo ripetere periodico setInterval start stop orologio polling aggiornare
concetto: web.timer
livello: base
vedi: pyside.timer-una-volta

Il timer deve restare in una variabile, altrimenti Python lo elimina e smette di scattare. La riga `singleShot(250, app.quit)` ferma l’esempio: un’app vera continua finché la chiude l’utente.

```python
from PySide6.QtCore import QTimer
from PySide6.QtWidgets import QApplication

app = QApplication([])
timer = QTimer()
timer.timeout.connect(lambda: print('tic'))
timer.start(100)
QTimer.singleShot(250, app.quit)
app.exec()
timer.stop()
```

```uscita
tic
tic
```

## Eseguire una funzione dopo un ritardo {#timer-una-volta}
sintassi: QTimer.singleShot(millisecondi, funzione)
cosa: Chiama la funzione una sola volta dopo il ritardo indicato, senza bloccare l’interfaccia come farebbe `time.sleep`.
cerca: singleShot ritardo dopo attesa delay una volta sleep rimandare differire QTimer pausa
concetto: asincrono.ritardo
livello: base
vedi: pyside.timer-ripeti

Mai `time.sleep()` nel thread dell’interfaccia: la finestra si congela per tutta la pausa. La riga `singleShot(150, app.quit)` serve solo a terminare l’esempio.

```python
from PySide6.QtCore import QTimer
from PySide6.QtWidgets import QApplication

app = QApplication([])
print('salvo tra poco')
QTimer.singleShot(100, lambda: print('salvato'))
QTimer.singleShot(150, app.quit)
app.exec()
```

```uscita
salvo tra poco
salvato
```

## Aspettare che l’utente smetta di scrivere {#timer-debounce}
sintassi: timer.setSingleShot(True) · campo.textChanged.connect(timer.start)
cosa: Un timer a colpo singolo che riparte a ogni tasto esegue la ricerca solo quando l’utente si ferma, non a ogni lettera.
cerca: debounce ricerca digitando textChanged setSingleShot ritardo filtro live evitare chiamate
livello: medio
vedi: pyside.filtro-proxy

Ogni nuovo `start()` riporta il conto alla rovescia all’inizio: lo slot parte una volta sola. Il `singleShot(150, app.quit)` finale serve solo a chiudere l’esempio.

```python
from PySide6.QtCore import QTimer
from PySide6.QtWidgets import QApplication, QLineEdit

app = QApplication([])
campo = QLineEdit()
timer = QTimer(singleShot=True, interval=50)
timer.timeout.connect(lambda: print('cerco', campo.text()))
campo.textChanged.connect(timer.start)
for testo in ('a', 'an', 'ann'):
    campo.setText(testo)
QTimer.singleShot(150, app.quit)
app.exec()
```

```uscita
cerco ann
```

## Eseguire codice in un thread con QThread {#thread-qthread}
sintassi: class Lavoro(QThread): def run(self): … · thread.start() · thread.wait()
cosa: Sovrascrivi `run()` in una sottoclasse di `QThread`: `start()` lo esegue in un thread separato e `wait()` aspetta che finisca.
cerca: QThread run start wait thread secondario sottoclasse isFinished background Destroyed while running
concetto: asincrono.thread
livello: medio
vedi: pyside.thread-worker, pyside.thread-segnale, py.thread-base

Chiama `start()`, mai `run()`: `run()` direttamente lo eseguirebbe nel thread corrente.

```python
from PySide6.QtCore import QThread
from PySide6.QtWidgets import QApplication


class Lavoro(QThread):
    def run(self):
        print('nel thread secondario')


app = QApplication([])
thread = Lavoro()
thread.start()
thread.wait()
print('finito', thread.isFinished())
```

```uscita
nel thread secondario
finito True
```

## Spostare un oggetto in un thread (worker) {#thread-worker}
sintassi: oggetto.moveToThread(thread) · thread.started.connect(oggetto.esegui)
cosa: Il modello consigliato per i lavori lunghi: un `QObject` «lavoratore» sposta il suo codice in un `QThread`, che parte con `started`.
cerca: moveToThread worker lavoratore QThread lavoro lungo Cannot move objects with a parent
concetto: gui.lavoro-lungo
livello: medio
vedi: pyside.thread-segnale, pyside.barra-progresso, pyside.ric-lavoro-progresso

Il lavoratore non deve avere un genitore. Avvisa l’interfaccia con segnali: un widget non si tocca mai dal thread secondario.

```python
from PySide6.QtCore import QObject, QThread


class Lavoratore(QObject):
    def esegui(self):
        print('nel thread secondario:', QThread.currentThread() is thread)


thread = QThread()
lavoratore = Lavoratore()
lavoratore.moveToThread(thread)
thread.started.connect(lavoratore.esegui)
thread.start()
thread.quit()
thread.wait()
```

```uscita
nel thread secondario: True
```

## Mandare dati dal thread all’interfaccia {#thread-segnale}
sintassi: class Lavoro(QThread): risultato = Signal(tipo) · self.risultato.emit(valore)
cosa: Il thread emette un segnale; Qt lo consegna nel thread dell’interfaccia, dove puoi aggiornare i widget senza rischi.
cerca: Signal thread emit aggiornare interfaccia widget safe queued connection different thread
livello: medio
vedi: pyside.thread-worker

Collega il segnale a un metodo di un widget (come `etichetta.setText`): Qt lo esegue nel thread del widget. Serve il ciclo degli eventi: qui `processEvents()` consegna il messaggio.

```python
from PySide6.QtCore import QCoreApplication, QThread, Signal


class Lettore(QThread):
    letto = Signal(str)
    def run(self):
        self.letto.emit('Anna Bianchi')


app = QCoreApplication([])
thread = Lettore()
thread.letto.connect(lambda nome: print('ricevuto', nome))
thread.start()
thread.wait()
app.processEvents()
```

```uscita
ricevuto Anna Bianchi
```

## Eseguire compiti con QThreadPool {#thread-pool}
sintassi: class Compito(QRunnable): def run(self): … · QThreadPool().start(compito)
cosa: `QThreadPool` riusa un gruppo di thread: ogni `QRunnable` è un compito breve e il pool decide quanti eseguirne insieme.
cerca: QThreadPool QRunnable pool thread compito parallelo waitForDone globalInstance start lavori
livello: avanzato
vedi: pyside.thread-qthread

`QThreadPool.globalInstance()` è il pool condiviso dell’app; `waitForDone()` aspetta la fine di tutti i compiti.

```python
from PySide6.QtCore import QRunnable, QThreadPool


class Compito(QRunnable):
    def __init__(self, nome):
        super().__init__()
        self.nome = nome

    def run(self):
        print('elaboro', self.nome)


pool = QThreadPool()
pool.start(Compito('Anna Bianchi'))
pool.waitForDone()
```

```uscita
elaboro Anna Bianchi
```

## Eseguire un programma esterno con QProcess {#thread-processo}
sintassi: QProcess().start(programma, [argomenti]) · readAllStandardOutput()
cosa: `QProcess` avvia un altro programma senza bloccare l’interfaccia e ne raccoglie l’output; `waitForFinished()` aspetta se serve.
cerca: QProcess start waitForFinished readAllStandardOutput processo esterno comando eseguire programma finished exitCode
concetto: processo.cattura-output
livello: medio
vedi: py.subprocess-output, pyside.ric-processo-output

Per non bloccare la finestra collega il segnale `finished` invece di chiamare `waitForFinished()`.

```python
import sys
from PySide6.QtCore import QProcess

processo = QProcess()
processo.start(sys.executable, ['-c', "print('ciao da Python')"])
processo.waitForFinished()
uscita = bytes(processo.readAllStandardOutput()).decode().strip()
print(uscita, processo.exitCode())
```

```uscita
ciao da Python 0
```
