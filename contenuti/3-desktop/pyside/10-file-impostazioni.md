---
argomento: file-impostazioni
titolo: Impostazioni, percorsi e file
intro: Ricordare le scelte dell’utente con QSettings, trovare le cartelle giuste del sistema e leggere e scrivere file con pathlib.
---

## Salvare le impostazioni con QSettings {#settings-scrivi}
sintassi: QSettings(file, QSettings.Format.IniFormat) · setValue(chiave, valore) · value(chiave, predefinito)
cosa: `QSettings` conserva coppie chiave-valore tra un avvio e l’altro; `value` restituisce il predefinito se la chiave non esiste.
cerca: QSettings impostazioni preferenze configurazione salvare ini setValue value sync registro tema
concetto: gui.impostazioni
livello: base
vedi: pyside.settings-tipi, pyside.settings-finestra

Senza argomenti `QSettings()` usa il registro di Windows o i file del sistema; con un file `.ini` sai sempre dove stanno i dati. Una lista con un solo elemento torna come semplice testo.

```python
from PySide6.QtCore import QSettings

impostazioni = QSettings('rubrica.ini', QSettings.Format.IniFormat)
impostazioni.setValue('tema', 'scuro')
impostazioni.setValue('ultimi', ['Anna Bianchi', 'Marco Conti'])
impostazioni.sync()
print(impostazioni.value('tema'), impostazioni.value('ultimi'))
print(impostazioni.value('lingua', 'it'))
```

```uscita
scuro ['Anna Bianchi', 'Marco Conti']
it
```

## Leggere un’impostazione con il tipo giusto {#settings-tipi}
sintassi: impostazioni.value(chiave, predefinito, type=int)
cosa: Rileggendo un file `.ini` i numeri e i booleani possono tornare come testo: il parametro `type` li converte.
cerca: QSettings value type int bool tipo conversione numero booleano stringa true false
livello: medio
vedi: pyside.settings-scrivi

Senza `type=bool`, il valore `'false'` letto da un file è un testo non vuoto, quindi vero in un `if`.

```python
from PySide6.QtCore import QSettings

impostazioni = QSettings('rubrica.ini', QSettings.Format.IniFormat)
impostazioni.setValue('zoom', 120)
impostazioni.setValue('anteprima', False)
zoom = impostazioni.value('zoom', 100, type=int)
anteprima = impostazioni.value('anteprima', True, type=bool)
print(zoom + 10, anteprima)
```

```uscita
130 False
```

## Raggruppare le chiavi {#settings-gruppi}
sintassi: impostazioni.beginGroup(nome) · impostazioni.endGroup()
cosa: I gruppi mettono un prefisso alle chiavi (`finestra/larghezza`): servono a tenere in ordine le impostazioni di parti diverse dell’app.
cerca: beginGroup endGroup gruppo sezione prefisso chiavi allKeys childKeys childGroups ordine QSettings
livello: medio

Ricorda sempre `endGroup()`: le chiavi scritte dopo finirebbero nello stesso gruppo.

```python
from PySide6.QtCore import QSettings

impostazioni = QSettings('rubrica.ini', QSettings.Format.IniFormat)
impostazioni.clear()
impostazioni.beginGroup('finestra')
impostazioni.setValue('larghezza', 800)
impostazioni.endGroup()
print(impostazioni.allKeys(), impostazioni.childGroups())
print(impostazioni.value('finestra/larghezza', type=int))
```

```uscita
['finestra/larghezza'] ['finestra']
800
```

## Ricordare dimensione e posizione della finestra {#settings-finestra}
sintassi: finestra.saveGeometry() · finestra.restoreGeometry(dati)
cosa: `saveGeometry` produce i byte che descrivono posizione e dimensione; salvali in `QSettings` e ripristinali all’avvio con `restoreGeometry`.
cerca: saveGeometry restoreGeometry geometria finestra posizione dimensione ricordare chiusura avvio saveState QByteArray
livello: medio
vedi: pyside.settings-scrivi, pyside.chiusura-conferma

Di solito si salva nel `closeEvent` e si ripristina nel costruttore. Per barre e pannelli di una `QMainWindow` esistono `saveState` e `restoreState`.

```python
import sys
from PySide6.QtCore import QSettings
from PySide6.QtWidgets import QApplication, QWidget

app = QApplication(sys.argv)
impostazioni = QSettings('rubrica.ini', QSettings.Format.IniFormat)
finestra = QWidget()
finestra.resize(500, 300)
finestra.show()
impostazioni.setValue('geometria', finestra.saveGeometry())
nuova = QWidget()
nuova.restoreGeometry(impostazioni.value('geometria'))
print(nuova.width(), nuova.height())
```

```uscita
500 300
```

## Trovare la cartella dei dati dell’app {#percorsi-standard}
sintassi: QStandardPaths.writableLocation(QStandardPaths.StandardLocation.AppDataLocation)
cosa: Restituisce la cartella giusta del sistema per i dati dell’app, costruita con il nome impostato con `setApplicationName`.
cerca: QStandardPaths writableLocation AppDataLocation cartella dati AppData percorso documenti home cache
concetto: web.cartella-dati-app
livello: base
vedi: pyside.file-json

La cartella può non esistere ancora: crea con `Path.mkdir(parents=True, exist_ok=True)`. Con `setOrganizationName` il percorso aggiunge un livello.

```python
from pathlib import Path
from PySide6.QtCore import QCoreApplication, QStandardPaths

app = QCoreApplication([])
app.setApplicationName('Rubrica')
posizione = QStandardPaths.StandardLocation.AppDataLocation
cartella = Path(QStandardPaths.writableLocation(posizione))
print(cartella.name)
```

```uscita
Rubrica
```

## Salvare e leggere dati in un file JSON {#file-json}
sintassi: Path.write_text(json.dumps(dati)) · json.loads(Path.read_text())
cosa: Per i dati dell’app un file JSON con `pathlib` è quasi sempre sufficiente: leggibile, senza librerie in più e facile da correggere a mano.
cerca: json pathlib write_text read_text salvare dati file mkdir parents cartella rubrica leggere
concetto: file.scrivi-json
livello: base
vedi: pyside.percorsi-standard, py.json-file-scrivi

L’esempio lavora in una cartella temporanea; in un’app vera il file sta nella cartella dei dati.

```python
import json
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as base:
    file = Path(base) / 'rubrica' / 'contatti.json'
    file.parent.mkdir(parents=True, exist_ok=True)
    contatti = [{'nome': 'Anna Bianchi', 'gruppo': 'Famiglia'}]
    file.write_text(json.dumps(contatti), encoding='utf-8')
    letti = json.loads(file.read_text(encoding='utf-8'))
    print(file.name, letti[0]['nome'])
```

```uscita
contatti.json Anna Bianchi
```

## Trasformare un percorso in un indirizzo QUrl {#url-percorso}
sintassi: QUrl.fromLocalFile(percorso) · QDesktopServices.openUrl(url)
cosa: `QUrl.fromLocalFile` converte un percorso in un indirizzo `file://`; passato a `QDesktopServices.openUrl` apre il file con il programma predefinito.
cerca: QUrl fromLocalFile QDesktopServices openUrl apri file programma predefinito browser link esterno toLocalFile
livello: medio

`openUrl` serve anche per i siti web: `QUrl('https://example.com')` si apre nel browser di sistema.

```python
from PySide6.QtCore import QUrl

url = QUrl.fromLocalFile('/contatti/rubrica.csv')
print(url.toString())
print(url.fileName(), url.isLocalFile())
```

```uscita
file:///contatti/rubrica.csv
rubrica.csv True
```
