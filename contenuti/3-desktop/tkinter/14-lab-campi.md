---
argomento: lab-campi
titolo: Laboratorio · Campi e controlli
intro: Leggi i valori dai controlli e modifica il testo in base alle scelte.
---

## Salutare con nome e cognome {#lab-saluto}
sintassi: azione.configure(command=aggiorna)
cosa: Leggi due campi al clic, elimina gli spazi esterni e mostra il saluto solo con dati completi.
cerca: Tkinter saluto nome cognome input trim ttk
livello: base
concetto: gui.modulo
prova: esegui

Premi Esegui e poi ripeti cancellando il cognome. Un campo di soli spazi va considerato vuoto.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Salutare con nome e cognome")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Nome").pack(anchor="w")
nome = ttk.Entry(pannello)
nome.pack(fill="x", pady=4)
nome.insert(0, " Ada ")
ttk.Label(pannello, text="Cognome").pack(anchor="w")
cognome = ttk.Entry(pannello)
cognome.pack(fill="x", pady=4)
cognome.insert(0, "Rossi")
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, nome, cognome, azione
def aggiorna(*_):
    n = nome.get().strip()
    c = cognome.get().strip()
    esito.configure(text=f"Ciao {n} {c}" if n and c else "Completa i campi")
azione.configure(command=aggiorna)
```

```uscita
Ciao Ada Rossi
Completa i campi
```

## Eliminare gli spazi superflui {#lab-testo}
sintassi: azione.configure(command=aggiorna)
cosa: Ricostruisci il nome separando le parole con un solo spazio.
cerca: Tkinter spazi multipli nome trim split ttk
livello: base
concetto: gui.campo-testo
prova: esegui

Premi Esegui. Confronta il risultato con strip(), che lascia invariati gli spazi interni.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Eliminare gli spazi superflui")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Campo").pack(anchor="w")
campo = ttk.Entry(pannello)
campo.pack(fill="x", pady=4)
campo.insert(0, " Ada   Maria ")
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, campo, azione
def aggiorna(*_):
    esito.configure(text=" ".join(campo.get().split()))
azione.configure(command=aggiorna)
```

```uscita
Ada Maria
```

## Contare i caratteri mentre si scrive {#lab-lunghezza}
sintassi: dato.trace_add("write", aggiorna)
cosa: Aggiorna il contatore a ogni modifica del testo senza usare un pulsante.
cerca: Tkinter digitazione textChanged trace_add lunghezza caratteri ttk
livello: base
concetto: gui.campo-testo
prova: esegui

Scrivi Ada e poi cancella tutto. Il conteggio considera i punti di codice Unicode e può differire dal numero di simboli visibili.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Contare i caratteri mentre si scrive")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Campo").pack(anchor="w")
campo = ttk.Entry(pannello)
campo.pack(fill="x", pady=4)
dato = tk.StringVar(value=campo.get())
campo.configure(textvariable=dato)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, campo, dato
def aggiorna(*_):
    esito.configure(text=str(len(campo.get())))
dato.trace_add("write", aggiorna)
```

```uscita
3
0
```

## Contare le righe non vuote {#lab-multiriga}
sintassi: azione.configure(command=aggiorna)
cosa: Elimina dal conteggio le righe vuote o contenenti solo spazi.
cerca: Tkinter text editor multiriga righe ttk
livello: base
concetto: gui.area-testo
prova: esegui

Premi Esegui, poi sostituisci tutto con spazi e ripeti. Con Tkinter end-1c esclude il ritorno a capo finale aggiunto dal widget.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Contare le righe non vuote")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
note = tk.Text(pannello, height=4)
note.pack(fill="x", pady=4)
note.insert("1.0", "Prima\n\nSeconda")
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, note, azione
def aggiorna(*_):
    righe = note.get("1.0", "end-1c").splitlines()
    esito.configure(text=str(sum(bool(r.strip()) for r in righe)))
azione.configure(command=aggiorna)
```

```uscita
2
0
```

## Svuotare il campo e verificare il valore {#lab-svuota}
sintassi: azione.configure(command=aggiorna)
cosa: Elimina il contenuto del controllo e leggi la nuova lunghezza.
cerca: Tkinter svuotare cancellare clear entry testo ttk
livello: base
concetto: gui.campo-testo
prova: esegui

Premi Esegui. La casella resta disponibile per il prossimo inserimento.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Svuotare il campo e verificare il valore")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Campo").pack(anchor="w")
campo = ttk.Entry(pannello)
campo.pack(fill="x", pady=4)
campo.insert(0, "Ada")
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, campo, azione
def aggiorna(*_):
    campo.delete(0, "end")
    esito.configure(text=str(len(campo.get())))
azione.configure(command=aggiorna)
```

```uscita
0
```

## Verificare la conferma {#lab-spunta}
sintassi: azione.configure(command=aggiorna)
cosa: Controlla se è stata selezionata la casella prima di procedere.
cerca: Tkinter checkbox checkbutton booleano conferma ttk
livello: base
concetto: gui.casella-spunta
prova: esegui

Premi Esegui, attiva la casella e ripeti. La spunta ha uno stato booleano separato dal testo del controllo.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Verificare la conferma")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
scelto = tk.BooleanVar(value=False)
spunta = ttk.Checkbutton(pannello, text="Ho letto il riepilogo", variable=scelto)
spunta.pack(fill="x", pady=4)
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, scelto, azione
def aggiorna(*_):
    esito.configure(text="Confermato" if scelto.get() else "Conferma richiesta")
azione.configure(command=aggiorna)
```

```uscita
Conferma richiesta
Confermato
```

## Leggere la scelta di un menu {#lab-menu}
sintassi: azione.configure(command=aggiorna)
cosa: Mostra il testo corrispondente all’opzione selezionata.
cerca: Tkinter combobox qcombobox menu tendina scelta ttk
livello: base
concetto: gui.menu-tendina
prova: esegui

Prova il primo e il secondo formato. L’indice parte da zero, mentre la stringa restituita è quella visibile.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Leggere la scelta di un menu")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
scelta = ttk.Combobox(pannello, state="readonly", values=["PDF","CSV","JSON"])
scelta.pack(fill="x", pady=4)
scelta.current(0)
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, scelta, azione
def aggiorna(*_):
    esito.configure(text="Formato: " + scelta.get())
azione.configure(command=aggiorna)
```

```uscita
Formato: PDF
Formato: CSV
```

## Mostrare il valore di un cursore {#lab-scala}
sintassi: azione.configure(command=aggiorna)
cosa: Leggi una posizione compresa tra zero e cento e aggiungi il simbolo di percentuale.
cerca: Tkinter slider scala scale percentuale ttk
livello: base
concetto: gui.cursore
prova: esegui

Sposta il cursore prima a 25 e poi a 100. Per una verifica esatta il laboratorio imposta i valori dal codice.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Mostrare il valore di un cursore")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
scala = ttk.Scale(pannello, from_=0, to=100, orient="horizontal")
scala.pack(fill="x", pady=4)
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, scala, azione
def aggiorna(*_):
    valore = round(scala.get())
    esito.configure(text=f"{valore}%")
azione.configure(command=aggiorna)
```

```uscita
25%
100%
```
