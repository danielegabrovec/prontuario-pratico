---
argomento: distribuzione
titolo: Interfacce da file e distribuzione
intro: Disegnare le finestre con Qt Designer, caricarle o convertirle in Python, e impacchettare l’app per chi non ha Python.
---

## Caricare un file .ui disegnato con Qt Designer {#ui-carica}
sintassi: QUiLoader().load(file) · finestra.nomeOggetto
cosa: Qt Designer salva la finestra in un file `.ui`; `QUiLoader` la costruisce a runtime e ogni widget è raggiungibile con il suo `objectName`.
cerca: QUiLoader ui Qt Designer file ui caricare interfaccia QtUiTools objectName designer runtime
livello: medio
vedi: pyside.uic-genera

Il file `.ui` va distribuito insieme al programma: se non vuoi dipendere da lui converti la finestra con `pyside6-uic`.

```xml prepara
file: finestra.ui
<?xml version="1.0" encoding="UTF-8"?>
<ui version="4.0">
 <class>Contatti</class>
 <widget class="QWidget" name="Contatti">
  <property name="windowTitle"><string>Rubrica</string></property>
  <layout class="QVBoxLayout" name="colonna">
   <item><widget class="QLineEdit" name="campoNome"/></item>
   <item>
    <widget class="QPushButton" name="pulsanteSalva">
     <property name="text"><string>Salva</string></property>
    </widget>
   </item>
  </layout>
 </widget>
</ui>
```

```python
import sys
from PySide6.QtCore import QFile
from PySide6.QtUiTools import QUiLoader
from PySide6.QtWidgets import QApplication

app = QApplication(sys.argv)
file = QFile('finestra.ui')
file.open(QFile.OpenModeFlag.ReadOnly)
finestra = QUiLoader().load(file)
file.close()
finestra.campoNome.setText('Anna Bianchi')
print(finestra.windowTitle(), finestra.pulsanteSalva.text())
```

```uscita
Rubrica Salva
```

## Convertire un file .ui in codice Python {#uic-genera}
sintassi: pyside6-uic finestra.ui -o ui_finestra.py
cosa: `pyside6-uic` trasforma il file di Qt Designer in una classe Python da importare: niente file `.ui` da distribuire.
cerca: pyside6-uic ui python convertire genera codice Designer Ui_ setupUi compilare interfaccia
concetto: build.compila
livello: medio
prova: fermo
vedi: pyside.ui-carica

Rigenera il file ogni volta che modifichi il `.ui` e non modificare a mano il codice prodotto.

```bash
pyside6-uic finestra.ui -o ui_finestra.py
```

## Includere immagini e icone nell’eseguibile {#rcc-risorse}
sintassi: pyside6-rcc risorse.qrc -o risorse_rc.py
cosa: `pyside6-rcc` compila un elenco di file (`.qrc`) in un modulo Python: importandolo, le risorse si leggono con il percorso `:/prefisso/file`.
cerca: pyside6-rcc qrc risorse resource compilare immagini icone incorporate percorso :/ modulo
livello: avanzato
prova: fermo

Dopo `import risorse_rc` l’icona si carica con `QIcon(':/icone/salva.png')`, ovunque stia il programma.

```bash
pyside6-rcc risorse.qrc -o risorse_rc.py
```

## Creare l’eseguibile con pyside6-deploy {#deploy-pyside6}
sintassi: pyside6-deploy main.py
cosa: Lo strumento ufficiale: usa Nuitka per produrre un eseguibile con Qt incluso e salva le scelte in `pysidedeploy.spec`.
cerca: pyside6-deploy deploy Nuitka eseguibile exe impacchettare distribuire pysidedeploy.spec standalone app
concetto: web.pacchetto-app
livello: medio
prova: fermo
vedi: pyside.deploy-pyinstaller

La prima esecuzione è lenta e richiede un compilatore C. Con `-c pysidedeploy.spec` si rifà la compilazione con le stesse opzioni.

```bash
pyside6-deploy main.py
```

## Creare l’eseguibile con PyInstaller {#deploy-pyinstaller}
sintassi: pyinstaller --onefile --windowed app.py
cosa: Alternativa diffusa: raccoglie Python, PySide6 e il codice in una cartella o in un solo file; `--windowed` nasconde la console.
cerca: pyinstaller onefile windowed exe eseguibile impacchettare distribuire dist build spec console
livello: medio
prova: fermo
vedi: pyside.deploy-pyside6

Senza `--onefile` ottieni una cartella che parte più in fretta. Prova sempre l’eseguibile su un computer senza Python.

```bash
pip install pyinstaller
pyinstaller --onefile --windowed app.py
```
