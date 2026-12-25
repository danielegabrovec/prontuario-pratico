---
argomento: lab-eventi
titolo: Laboratorio · Eventi e stato
intro: Osserva il comportamento del programma dopo più cambiamenti.
---

## Contare i clic sul pulsante {#lab-contatore}
sintassi: azione.configure(command=aggiorna)
cosa: Mantieni il contatore tra un clic e il successivo.
cerca: Tkinter click clic incremento pulsante evento ttk
livello: medio
concetto: gui.clic
prova: esegui

Premi due volte Esegui. Se il valore fosse inizializzato nel gestore tornerebbe sempre a uno.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Contare i clic sul pulsante")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, azione
totale = 0
def aggiorna(*_):
    global totale
    totale += 1
    esito.configure(text=f"Totale: {totale}")
azione.configure(command=aggiorna)
```

```uscita
Totale: 1
Totale: 2
```

## Alternare due stati {#lab-alterna}
sintassi: azione.configure(command=aggiorna)
cosa: Usa un valore booleano per alternare due stati al clic senza leggere il testo dell’etichetta.
cerca: Tkinter stato booleano attiva disattiva pausa ttk
livello: medio
concetto: gui.clic
prova: esegui

Premi Esegui due volte. Il testo visualizzato è una conseguenza dello stato e può essere tradotto indipendentemente.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Alternare due stati")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, azione
attivo = False
def aggiorna(*_):
    global attivo
    attivo = not attivo
    esito.configure(text="Attivo" if attivo else "In pausa")
azione.configure(command=aggiorna)
```

```uscita
Attivo
In pausa
```

## Mostrare il valore precedente {#lab-annulla}
sintassi: azione.configure(command=aggiorna)
cosa: Conserva una copia del testo precedente e mostrala al clic senza alterare ciò che si sta scrivendo.
cerca: Tkinter stato cronologia valore precedente annulla ttk
livello: medio
concetto: gui.campo-testo
prova: esegui

Premi Esegui con Ada, poi con Nora e infine Ugo. La memoria contiene una sola versione precedente.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Mostrare il valore precedente")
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
precedente = "Nessun valore"
def aggiorna(*_):
    global precedente
    attuale = campo.get()
    risultato = precedente
    precedente = attuale
    esito.configure(text=risultato)
azione.configure(command=aggiorna)
```

```uscita
Nessun valore
Ada
Nora
```

## Comporre il riepilogo di un modulo {#lab-riepilogo}
sintassi: azione.configure(command=aggiorna)
cosa: Combina una casella di testo, un menu e una spunta in un’unica anteprima.
cerca: Tkinter form riepilogo checkbox scelta esportazione ttk
livello: medio
concetto: gui.modulo
prova: esegui

Mantieni il nome iniziale, scegli CSV e attiva la casella. L’esempio mostra soltanto il riepilogo e non genera file.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Comporre il riepilogo di un modulo")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Nome").pack(anchor="w")
nome = ttk.Entry(pannello)
nome.pack(fill="x", pady=4)
nome.insert(0, "Anna")
scelta = ttk.Combobox(pannello, state="readonly", values=["PDF","CSV"])
scelta.pack(fill="x", pady=4)
scelta.current(0)
scelto = tk.BooleanVar(value=False)
spunta = ttk.Checkbutton(pannello, text="Includi intestazione", variable=scelto)
spunta.pack(fill="x", pady=4)
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, nome, scelta, scelto, azione
def aggiorna(*_):
    extra = "con titolo" if scelto.get() else "senza titolo"
    esito.configure(text=f"{nome.get().strip()} · {scelta.get()} · {extra}")
azione.configure(command=aggiorna)
```

```uscita
Anna · PDF · senza titolo
Anna · CSV · con titolo
```

## Ripetere un testo un numero di volte {#lab-ripeti}
sintassi: azione.configure(command=aggiorna)
cosa: Usa una scelta limitata per stabilire il numero di ripetizioni del testo.
cerca: Tkinter ripetizioni menu testo opzione ttk
livello: medio
concetto: gui.menu-tendina
prova: esegui

Scegli 2, poi 3 e premi Esegui dopo ogni scelta. Le alternative del menu sono stringhe numeriche predefinite.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Ripetere un testo un numero di volte")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Campo").pack(anchor="w")
campo = ttk.Entry(pannello)
campo.pack(fill="x", pady=4)
campo.insert(0, "Ciao")
scelta = ttk.Combobox(pannello, state="readonly", values=["1","2","3"])
scelta.pack(fill="x", pady=4)
scelta.current(0)
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, campo, scelta, azione
def aggiorna(*_):
    volte = int(scelta.get())
    esito.configure(text=" · ".join([campo.get()] * volte))
azione.configure(command=aggiorna)
```

```uscita
Ciao · Ciao
Ciao · Ciao · Ciao
```

## Calcolare lo sconto da un cursore {#lab-percentuale}
sintassi: azione.configure(command=aggiorna)
cosa: Applica una percentuale scelta con il cursore a un prezzo dimostrativo di 80.
cerca: Tkinter sconto percentuale scala cursore slider ttk
livello: medio
concetto: gui.cursore
prova: esegui

Imposta 25 e poi 50. Per il calcolo contabile usa Decimal e definisci la regola di arrotondamento.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Calcolare lo sconto da un cursore")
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
    sconto = round(scala.get())
    netto = 80 * (100 - sconto) / 100
    esito.configure(text=f"{netto:.2f}".replace(".", ","))
azione.configure(command=aggiorna)
```

```uscita
60,00
40,00
```

## Mostrare il numero di parole in tempo reale {#lab-parole}
sintassi: dato.trace_add("write", aggiorna)
cosa: Aggiorna il numero di parole quando varia il contenuto del campo.
cerca: Tkinter contare parole modifica evento digitazione ttk
livello: medio
concetto: gui.campo-testo
prova: esegui

Scrivi Una prova separando le parole con più spazi, poi cancella. split senza argomenti non crea parole vuote.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Mostrare il numero di parole in tempo reale")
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
    esito.configure(text=str(len(campo.get().split())))
dato.trace_add("write", aggiorna)
```

```uscita
2
0
```

## Mostrare un’etichetta in base alla scelta {#lab-identita}
sintassi: azione.configure(command=aggiorna)
cosa: Cambia il saluto in base alla lingua scelta nel menu mantenendo invariato il nome.
cerca: Tkinter lingua etichetta saluto scelta menu ttk
livello: medio
concetto: gui.menu-tendina
prova: esegui

Premi Esegui in italiano e poi in inglese. Aggiungi un dizionario di traduzioni quando servono più lingue.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Mostrare un’etichetta in base alla scelta")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
scelta = ttk.Combobox(pannello, state="readonly", values=["Italiano","English"])
scelta.pack(fill="x", pady=4)
scelta.current(0)
ttk.Label(pannello, text="Nome").pack(anchor="w")
nome = ttk.Entry(pannello)
nome.pack(fill="x", pady=4)
nome.insert(0, "Ada")
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, scelta, nome, azione
def aggiorna(*_):
    saluto = "Ciao" if scelta.get() == "Italiano" else "Hello"
    esito.configure(text=f"{saluto}, {nome.get().strip()}!")
azione.configure(command=aggiorna)
```

```uscita
Ciao, Ada!
Hello, Ada!
```
