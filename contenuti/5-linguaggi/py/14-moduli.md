---
argomento: moduli
titolo: Moduli, pacchetti e ambienti
intro: import, pacchetti con __init__.py, venv, pip, requirements.txt, pyproject.toml, uv e ruff per formattare e controllare il codice.
---

## Importare un modulo {#import-modulo}
sintassi: import modulo
cosa: `import` carica un modulo e ne rende i nomi disponibili con il prefisso `modulo.`; il file viene eseguito una volta sola.
cerca: import modulo libreria standard math include require
concetto: modulo.importa
livello: base
vedi: py.import-nomi, py.import-alias

```python
import math

print(math.sqrt(16))
print(math.pi)
```

```uscita
4.0
3.141592653589793
```

## Importare solo alcuni nomi {#import-nomi}
sintassi: from modulo import nome1, nome2
cosa: `from … import` porta nel tuo codice i nomi scelti, che si usano senza il prefisso del modulo.
cerca: from import nomi singoli funzione specifica senza prefisso
concetto: modulo.importa-nome
livello: base
vedi: py.import-modulo

Evita `from modulo import *`: non si capisce più da dove arrivano i nomi.

```python
from math import ceil, floor

print(floor(2.7), ceil(2.1))
```

```uscita
2 3
```

## Importare con un altro nome {#import-alias}
sintassi: import modulo as alias   /   from modulo import nome as alias
cosa: `as` assegna un nome più corto o diverso, utile per moduli dal nome lungo o per evitare conflitti.
cerca: alias as rinominare abbreviazione conflitto nomi import
concetto: modulo.alias
livello: base

```python
import datetime as dt
from collections import Counter as Conta

print(dt.date(2027, 5, 3).isoformat())
print(Conta('banana').most_common(1))
```

```uscita
2027-05-03
[('a', 3)]
```

## Importare un file scritto da te {#import-file-proprio}
sintassi: import nome_file
cosa: Ogni file `.py` è un modulo: se sta nella stessa cartella dello script lo importi col nome del file, senza l’estensione.
cerca: modulo proprio file locale stessa cartella importare script
livello: base
vedi: py.modulo-name

Il nome del file deve essere un identificatore valido: niente trattini né spazi.

```text prepara
# file: utili.py
PREFISSO = '+39'

def formatta_telefono(numero):
    return f'{PREFISSO} {numero}'
```

```python
import utili

print(utili.formatta_telefono('333 000 0101'))
```

```uscita
+39 333 000 0101
```

## Distinguere esecuzione e importazione con __name__ {#modulo-name}
sintassi: if __name__ == '__main__': …
cosa: `__name__` vale `'__main__'` quando il file è eseguito direttamente e il nome del modulo quando è importato; il controllo evita di far partire il programma a ogni import.
cerca: __name__ __main__ main guard punto ingresso script modulo eseguito
livello: base
vedi: py.import-file-proprio

```text prepara
# file: utili.py
print('__name__ dentro il modulo:', __name__)

if __name__ == '__main__':
    print('eseguito direttamente')
```

```python
import utili

print('__name__ qui:', __name__)
```

```uscita
__name__ dentro il modulo: utili
__name__ qui: __main__
```

## Creare un pacchetto con __init__.py {#pacchetto-init}
sintassi: cartella/__init__.py
cosa: Una cartella con un file `__init__.py` è un pacchetto: i file dentro si importano con `pacchetto.modulo`.
cerca: package pacchetto cartella __init__ sottomoduli struttura progetto
concetto: modulo.pacchetto
livello: medio
vedi: py.pacchetto-relativo, py.pacchetto-riesporta

Il codice di `__init__.py` gira alla prima importazione del pacchetto; tienilo corto.

```text prepara
# file: rubrica/__init__.py
"""Pacchetto della rubrica."""
```

```text prepara
# file: rubrica/contatti.py
def nuovo(nome):
    return {'nome': nome}
```

```python
import rubrica
from rubrica import contatti

print(rubrica.__doc__)
print(contatti.nuovo('Anna'))
```

```uscita
Pacchetto della rubrica.
{'nome': 'Anna'}
```

## Importare dentro un pacchetto con i punti {#pacchetto-relativo}
sintassi: from .modulo import nome   /   from . import modulo
cosa: Un punto indica la cartella del file corrente, due punti quella sopra: gli import relativi funzionano solo dentro un pacchetto.
cerca: import relativo punto from . pacchetto fratelli modulo vicino
livello: medio
vedi: py.pacchetto-init

```text prepara
# file: rubrica/__init__.py
```

```text prepara
# file: rubrica/telefoni.py
PREFISSO = '+39'
```

```text prepara
# file: rubrica/contatti.py
from .telefoni import PREFISSO

def con_prefisso(numero):
    return f'{PREFISSO} {numero}'
```

```python
from rubrica.contatti import con_prefisso

print(con_prefisso('333 000 0102'))
```

```uscita
+39 333 000 0102
```

## Riesportare nomi da __init__.py {#pacchetto-riesporta}
sintassi: from .modulo import nome   (dentro __init__.py)
cosa: Importando i nomi in `__init__.py` gli utenti scrivono `from rubrica import nuovo` senza conoscere i file interni.
cerca: riesportare reexport api pubblica pacchetto __init__ __all__ facciata
concetto: modulo.riesporta
livello: medio
vedi: py.pacchetto-init

```text prepara
# file: rubrica/__init__.py
from .contatti import nuovo

__all__ = ['nuovo']
```

```text prepara
# file: rubrica/contatti.py
def nuovo(nome):
    return {'nome': nome}
```

```python
from rubrica import nuovo

print(nuovo('Marco'))
```

```uscita
{'nome': 'Marco'}
```

## Decidere cosa esporta import * con __all__ {#modulo-all}
sintassi: __all__ = ['nome1', 'nome2']
cosa: `__all__` elenca i nomi pubblici di un modulo: sono gli unici portati da `from modulo import *`.
cerca: __all__ import star asterisco nomi pubblici esportare export
concetto: modulo.esporta
livello: medio
vedi: py.pacchetto-riesporta

```text prepara
# file: strumenti.py
__all__ = ['pubblica']

def pubblica():
    return 'visibile'

def interna():
    return 'non esportata con *'
```

```python
from strumenti import *

print(pubblica())
print('interna' in dir())
```

```uscita
visibile
False
```

## Importare un modulo dal suo nome {#modulo-dinamico}
sintassi: importlib.import_module('nome')
cosa: `import_module` carica un modulo partendo da una stringa: serve per plugin e per scegliere il modulo a runtime.
cerca: importlib import dinamico plugin stringa nome modulo runtime __import__
concetto: modulo.importa-dinamico
livello: avanzato

```python
import importlib

nome = 'json'
modulo = importlib.import_module(nome)
print(modulo.dumps({'a': 1}))
```

```uscita
{"a": 1}
```

## Aggiungere una cartella ai percorsi di import {#modulo-sys-path}
sintassi: sys.path.insert(0, 'cartella')
cosa: Python cerca i moduli nelle cartelle di `sys.path`: aggiungendone una puoi importare file che stanno altrove.
cerca: sys.path PYTHONPATH percorso ricerca moduli ModuleNotFoundError cartella
livello: avanzato

Per un uso stabile meglio installare il progetto con `pip install -e .` che modificare `sys.path`.

```python
import sys
from pathlib import Path

Path('lib').mkdir()
Path('lib/extra.py').write_text('VALORE = 42\n')
sys.path.insert(0, 'lib')
import extra

print(extra.VALORE)
```

```uscita
42
```

## Creare un ambiente virtuale {#venv-crea}
sintassi: python -m venv cartella
cosa: Crea una cartella `.venv` con un Python isolato, così i pacchetti di un progetto non si mescolano con quelli degli altri.
cerca: venv virtualenv ambiente virtuale isolato progetto virtual environment
concetto: build.ambiente-virtuale
livello: base
prova: fermo
vedi: py.venv-attiva, py.pip-install

Aggiungi `.venv` al `.gitignore`: non si versiona.

```bash
python -m venv .venv
```

## Attivare l’ambiente virtuale {#venv-attiva}
sintassi: source .venv/bin/activate
cosa: Dopo l’attivazione `python` e `pip` puntano all’ambiente del progetto; `deactivate` torna a quello di sistema.
cerca: activate attivare venv Activate.ps1 windows linux macos deactivate
livello: base
prova: fermo
vedi: py.venv-crea

Su Windows in PowerShell il comando è `.venv\Scripts\Activate.ps1`.

```bash
source .venv/bin/activate
python --version
deactivate
```

## Installare un pacchetto con pip {#pip-install}
sintassi: python -m pip install nome
cosa: Scarica il pacchetto da PyPI e lo installa nell’ambiente attivo; `--upgrade` lo aggiorna, `pip uninstall` lo toglie.
cerca: pip install pacchetto PyPI scaricare dipendenza uninstall upgrade ModuleNotFoundError No module named
concetto: build.aggiungi-dipendenza
livello: base
prova: fermo
vedi: py.pip-requirements

Scrivere `python -m pip` invece di `pip` garantisce di usare il pip dell’interprete giusto.

```bash
python -m pip install requests
python -m pip install --upgrade requests
python -m pip uninstall requests
```

## Salvare le dipendenze in requirements.txt {#pip-requirements}
sintassi: pip freeze > requirements.txt   /   pip install -r requirements.txt
cosa: `freeze` scrive i pacchetti installati con le versioni; `install -r` li reinstalla identici su un altro computer.
cerca: requirements.txt freeze dipendenze versioni riprodurre ambiente lista lock
concetto: build.blocca-versioni
livello: base
prova: fermo
vedi: py.pyproject-base

```bash
python -m pip freeze > requirements.txt
python -m pip install -r requirements.txt
```

## Descrivere il progetto con pyproject.toml {#pyproject-base}
sintassi: [project] name, version, dependencies
cosa: `pyproject.toml` è il file standard che dichiara nome, versione, dipendenze ed eventuali comandi del progetto.
cerca: pyproject toml progetto dipendenze build metadati packaging setuptools
concetto: build.configurazione
livello: medio
vedi: py.pip-requirements

Con un `pyproject.toml` il comando `pip install .` installa il progetto, e `pip install -e .` lo installa in modalità modificabile.

```toml
[project]
name = "rubrica"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = ["requests>=2.31"]

[project.scripts]
rubrica = "rubrica.cli:main"
```

## Gestire progetto e ambiente con uv {#uv-base}
sintassi: uv init · uv add pacchetto · uv run comando
cosa: `uv` è un gestore esterno, molto veloce, che crea l’ambiente, installa le dipendenze e aggiorna `pyproject.toml` con pochi comandi.
cerca: uv astral gestore pacchetti venv pip alternativa veloce lockfile
concetto: build.crea-progetto
livello: medio
prova: fermo
vedi: py.venv-crea, py.pyproject-base

Non fa parte di Python: si installa a parte e sostituisce `venv` e `pip` negli usi più comuni.

```bash
uv init rubrica
uv add requests
uv run python app.py
```

## Formattare e controllare il codice con ruff {#ruff-base}
sintassi: ruff format file.py  ·  ruff check --fix file.py
cosa: `ruff` è uno strumento esterno molto veloce: `format` riscrive il codice con uno stile uniforme (come `black`), `check` segnala errori e problemi di stile e con `--fix` corregge quelli sicuri.
cerca: ruff black flake8 formattare lint formatter stile controllo codice pylint
concetto: build.formatta
livello: medio
prova: sintassi
vedi: py.avvio-pep8, py.pyproject-base

Non fa parte di Python: si installa con `python -m pip install ruff`. Le regole si scelgono in `pyproject.toml`, alla voce `[tool.ruff]`.

```bash
python -m pip install ruff
ruff format .
ruff check --fix .
```
