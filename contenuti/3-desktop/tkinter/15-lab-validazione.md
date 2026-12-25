---
argomento: lab-validazione
titolo: Laboratorio · Validazione dei dati
intro: Verifica numeri, date e campi vuoti prima di procedere.
---

## Accettare solo quantità positive {#lab-intero}
sintassi: azione.configure(command=aggiorna)
cosa: Distingui un intero valido, un valore fuori intervallo e un testo non convertibile.
cerca: Tkinter quantità positiva intero conversione errore ttk
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova 12, 0 e xyz. Cattura solo ValueError per non nascondere altri errori.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Accettare solo quantità positive")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Campo").pack(anchor="w")
campo = ttk.Entry(pannello)
campo.pack(fill="x", pady=4)
campo.insert(0, "12")
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, campo, azione
def aggiorna(*_):
    try:
        n = int(campo.get())
        testo = str(n) if n > 0 else "Non positiva"
    except ValueError:
        testo = "Non numerica"
    esito.configure(text=testo)
azione.configure(command=aggiorna)
```

```uscita
12
Non positiva
Non numerica
```

## Leggere un prezzo con la virgola {#lab-decimale}
sintassi: azione.configure(command=aggiorna)
cosa: Accetta prezzi positivi o nulli senza separatore delle migliaia e con al massimo due decimali.
cerca: Tkinter importi euro decimale prezzo formato italiano ttk
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova 12,50, poi 12.50 e infine 7. Decimal conserva i valori decimali senza passare per float.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Leggere un prezzo con la virgola")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Campo").pack(anchor="w")
campo = ttk.Entry(pannello)
campo.pack(fill="x", pady=4)
campo.insert(0, "12,50")
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, campo, azione
import re
from decimal import Decimal
def aggiorna(*_):
    s = campo.get().strip()
    if re.fullmatch(r"[0-9]+(?:,[0-9]{1,2})?", s):
        n = Decimal(s.replace(",", "."))
        testo = f"{n:.2f}".replace(".", ",")
    else:
        testo = "Formato errato"
    esito.configure(text=testo)
azione.configure(command=aggiorna)
```

```uscita
12,50
Formato errato
7,00
```

## Controllare una data italiana {#lab-data}
sintassi: azione.configure(command=aggiorna)
cosa: Controlla se il giorno inserito esiste nel calendario e trasformalo in una data ISO.
cerca: Tkinter data calendario validare anno bisestile giorno ttk
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova il 29 febbraio del 2024 e quello del 2025. La conversione controlla anche gli anni bisestili.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Controllare una data italiana")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Campo").pack(anchor="w")
campo = ttk.Entry(pannello)
campo.pack(fill="x", pady=4)
campo.insert(0, "29/02/2024")
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, campo, azione
from datetime import datetime
def aggiorna(*_):
    s = campo.get().strip()
    try:
        giorno = datetime.strptime(s, "%d/%m/%Y")
        testo = giorno.date().isoformat()
    except ValueError:
        testo = "Data non valida"
    esito.configure(text=testo)
azione.configure(command=aggiorna)
```

```uscita
2024-02-29
Data non valida
```

## Trasformare un orario in minuti {#lab-ora}
sintassi: azione.configure(command=aggiorna)
cosa: Calcola il numero di minuti trascorsi dalla mezzanotte.
cerca: Tkinter ore minuti orario validazione tempo ttk
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova 09:30 e poi 24:00. In questo formato la nuova giornata inizia alle 00:00.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Trasformare un orario in minuti")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Campo").pack(anchor="w")
campo = ttk.Entry(pannello)
campo.pack(fill="x", pady=4)
campo.insert(0, "09:30")
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, campo, azione
from datetime import datetime
def aggiorna(*_):
    try:
        ora = datetime.strptime(campo.get().strip(), "%H:%M")
        testo = str(ora.hour * 60 + ora.minute)
    except ValueError:
        testo = "Ora non valida"
    esito.configure(text=testo)
azione.configure(command=aggiorna)
```

```uscita
570
Ora non valida
```

## Conservare gli zeri iniziali {#lab-codice}
sintassi: azione.configure(command=aggiorna)
cosa: Convalida un identificatore testuale di quattro cifre ASCII senza convertirlo in un numero.
cerca: Tkinter codice numerico cifre zeri iniziali ttk
livello: medio
concetto: gui.validazione-campo
prova: esegui

Inserisci 0042, 42 e 00A2. La conversione in int farebbe perdere gli zeri iniziali.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Conservare gli zeri iniziali")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Campo").pack(anchor="w")
campo = ttk.Entry(pannello)
campo.pack(fill="x", pady=4)
campo.insert(0, "0042")
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, campo, azione
def aggiorna(*_):
    codice = campo.get().strip()
    valido = len(codice) == 4 and codice.isascii() and codice.isdigit()
    esito.configure(text=codice if valido else "Servono quattro cifre")
azione.configure(command=aggiorna)
```

```uscita
0042
Servono quattro cifre
Servono quattro cifre
```

## Limitare un numero tra minimo e massimo {#lab-intervallo}
sintassi: azione.configure(command=aggiorna)
cosa: Riporta un intero nell’intervallo da 1 a 10 e mostra il valore adottato.
cerca: Tkinter range limite massimo minimo numero ttk
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova -2, 4 e 15. Il campo mantiene il dato originale per rendere evidente la correzione.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Limitare un numero tra minimo e massimo")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Campo").pack(anchor="w")
campo = ttk.Entry(pannello)
campo.pack(fill="x", pady=4)
campo.insert(0, "-2")
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, campo, azione
def aggiorna(*_):
    try:
        valore = min(10, max(1, int(campo.get())))
        testo = str(valore)
    except ValueError:
        testo = "Numero richiesto"
    esito.configure(text=testo)
azione.configure(command=aggiorna)
```

```uscita
1
4
10
```

## Segnalare quali campi mancano {#lab-obbligatori}
sintassi: azione.configure(command=aggiorna)
cosa: Raccogli in un solo messaggio tutti i dati obbligatori ancora da compilare.
cerca: Tkinter campi obbligatori errori form modulo ttk
livello: medio
concetto: gui.validazione-campo
prova: esegui

Premi Esegui prima senza dati, poi con Leo e infine aggiungi Pisa. Ogni pressione ricostruisce l’elenco.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Segnalare quali campi mancano")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Nome").pack(anchor="w")
nome = ttk.Entry(pannello)
nome.pack(fill="x", pady=4)
ttk.Label(pannello, text="Citta").pack(anchor="w")
citta = ttk.Entry(pannello)
citta.pack(fill="x", pady=4)
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, nome, citta, azione
def aggiorna(*_):
    valori = {"nome": nome.get(), "città": citta.get()}
    mancanti = [k for k, v in valori.items() if not v.strip()]
    esito.configure(text=", ".join(mancanti) if mancanti else "Completo")
azione.configure(command=aggiorna)
```

```uscita
nome, città
città
Completo
```

## Controllare la lunghezza minima {#lab-soglia}
sintassi: azione.configure(command=aggiorna)
cosa: Indica quanti caratteri servono ancora per raggiungere il minimo richiesto.
cerca: Tkinter minimo lunghezza caratteri validare ttk
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova ab, Ada e infine svuota la casella. Gli spazi alle estremità non contribuiscono alla lunghezza.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Controllare la lunghezza minima")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Campo").pack(anchor="w")
campo = ttk.Entry(pannello)
campo.pack(fill="x", pady=4)
campo.insert(0, "ab")
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, campo, azione
def aggiorna(*_):
    mancanti = max(0, 3 - len(campo.get().strip()))
    esito.configure(text=f"Mancano: {mancanti}" if mancanti else "Valido")
azione.configure(command=aggiorna)
```

```uscita
Mancano: 1
Valido
Mancano: 3
```
