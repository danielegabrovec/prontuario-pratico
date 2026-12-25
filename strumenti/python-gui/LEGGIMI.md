# Laboratori di interfaccia in Python

Estrai l’intera cartella prima di eseguire un file. I 40 esercizi sono disponibili con Tkinter, PySide6 Widgets, PyQt6 e Qt Quick in QML con logica Python. Ogni versione usa controlli reali ed è verificata con gli stessi dati sintetici.

## Ambiente

Apri PowerShell nella cartella estratta. Le prove sono state eseguite su Windows con Python 3.13.17, Tk 8.6.15 e Qt 6.12.1. Usa una cartella con permessi di scrittura per l’esempio che salva una nota.

```powershell
python --version
python -m venv .venv
.\.venv\Scripts\python.exe -m tkinter
```

Chiudi la finestra dimostrativa di Tk. Per provare solo Tkinter non occorre installare pacchetti Qt. Per gli altri esempi installa i pacchetti nell’ambiente virtuale e verifica la versione.

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe avvia.py
```

La prima installazione richiede i pacchetti o una connessione a Internet. Per PySide6 e QML basta PySide6, per PyQt6 basta PyQt6. Il programma avvia un solo binding Qt per processo.

## Stesso esercizio, quattro finestre

Esegui una riga alla volta e chiudi la finestra prima della successiva.

```powershell
.\.venv\Scripts\python.exe avvia.py tkinter saluto
.\.venv\Scripts\python.exe avvia.py pyside saluto
.\.venv\Scripts\python.exe avvia.py pyqt saluto
.\.venv\Scripts\python.exe avvia.py qml saluto
```

Premi Esegui. Compare «Ciao Ada Rossi». Svuota il cognome e premi ancora. Compare «Completa i campi».

- In ogni cartella leggi prima vista.py e poi logica.py. Con QML il file vista.qml descrive l’aspetto e vista.py mette i controlli a disposizione di Python.
- Apri ESEMPI.md per gli altri nomi e per le prove da ripetere a mano.
- Per gli esempi SQL con database in memoria, archivio.py prepara la tabella e i contatti iniziali. Riaprendo la finestra i dati vengono ricreati.
- Con sql-riapri ogni clic aggiunge una nota dimostrativa al file note-demo.sqlite accanto a logica.py. Prova con dati inventati. La verifica automatica usa invece un percorso temporaneo.

## Controllare le uscite

```powershell
.\.venv\Scripts\python.exe avvia.py tkinter --verifica
.\.venv\Scripts\python.exe avvia.py --verifica
```

La prima riga prova 40 casi. La seconda esegue tutte le 160 varianti. Ogni riga JSON riporta l’uscita e l’eventuale errore. Con le sorgenti originali il codice di uscita è zero. Servono un ambiente grafico per Tk e i pacchetti dei framework selezionati.
