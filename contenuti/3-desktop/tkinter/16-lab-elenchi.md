---
argomento: lab-elenchi
titolo: Laboratorio · Elenchi e ricerca
intro: Filtra e aggiorna le righe senza perdere il dato originale.
---

## Filtrare un elenco mentre si scrive {#lab-filtro}
sintassi: dato.trace_add("write", aggiorna)
cosa: Aggiorna l’elenco senza perdere i nomi originali e mostra il numero di righe trovate.
cerca: Tkinter filtro ricerca live lista digitazione ttk
livello: medio
concetto: gui.filtro-elenco
prova: esegui

Scrivi AN, poi zz e cancella tutto. Il filtro confronta versioni normalizzate dei nomi e mantiene la grafia originale.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Filtrare un elenco mentre si scrive")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Campo").pack(anchor="w")
campo = ttk.Entry(pannello)
campo.pack(fill="x", pady=4)
dato = tk.StringVar(value=campo.get())
campo.configure(textvariable=dato)
elenco = tk.Listbox(pannello, height=5)
elenco.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, campo, dato, elenco
nomi = ["Anna", "Leo", "Gianni"]
def aggiorna(*_):
    q = campo.get().strip().casefold()
    righe = [n for n in nomi if q in n.casefold()]
    elenco.delete(0, "end")
    elenco.insert("end", *righe)
    esito.configure(text=str(len(righe)))
dato.trace_add("write", aggiorna)
```

```uscita
2
0
3
```

## Aggiungere un nome senza doppioni {#lab-aggiungi}
sintassi: azione.configure(command=aggiorna)
cosa: Aggiungi il nome soltanto se non è vuoto e non compare già nell’elenco.
cerca: Tkinter inserire lista duplicati aggiungere elemento ttk
livello: medio
concetto: gui.elenco
prova: esegui

Inserisci Ada, ADA e Leo. Il primo inserimento determina la grafia del nome.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Aggiungere un nome senza doppioni")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Campo").pack(anchor="w")
campo = ttk.Entry(pannello)
campo.pack(fill="x", pady=4)
campo.insert(0, "Ada")
elenco = tk.Listbox(pannello, height=5)
elenco.pack(fill="x", pady=4)
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, campo, elenco, azione
righe = []
def aggiorna(*_):
    nome = campo.get().strip()
    if nome and nome.casefold() not in {x.casefold() for x in righe}:
        righe.append(nome)
    elenco.delete(0, "end")
    elenco.insert("end", *righe)
    esito.configure(text=", ".join(righe))
azione.configure(command=aggiorna)
```

```uscita
Ada
Ada
Ada, Leo
```

## Togliere l’ultimo elemento {#lab-rimuovi}
sintassi: azione.configure(command=aggiorna)
cosa: Rimuovi l’ultima voce e aggiorna il controllo anche quando l’elenco è già vuoto.
cerca: Tkinter eliminare ultimo elemento rimuovere pop ttk
livello: medio
concetto: gui.elenco
prova: esegui

Premi Esegui tre volte. Il controllo della lista prima di pop evita IndexError.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Togliere l’ultimo elemento")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
elenco = tk.Listbox(pannello, height=5)
elenco.pack(fill="x", pady=4)
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, elenco, azione
righe = ["Ada", "Leo"]
def aggiorna(*_):
    if righe:
        righe.pop()
    elenco.delete(0, "end")
    elenco.insert("end", *righe)
    esito.configure(text=str(len(righe)))
azione.configure(command=aggiorna)
```

```uscita
1
0
0
```

## Alternare ordine crescente e decrescente {#lab-ordina}
sintassi: azione.configure(command=aggiorna)
cosa: Inverti il criterio a ogni clic conservando la sequenza originale.
cerca: Tkinter ordine alfabetico ordinare lista sort reverse ttk
livello: medio
concetto: gui.elenco
prova: esegui

Premi Esegui due volte. Il flag resta nel modulo e cambia dopo ogni ordinamento.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Alternare ordine crescente e decrescente")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
elenco = tk.Listbox(pannello, height=5)
elenco.pack(fill="x", pady=4)
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, elenco, azione
nomi = ["Leo", "Ugo", "Ada"]
inverso = False
def aggiorna(*_):
    global inverso
    righe = sorted(nomi, key=str.casefold, reverse=inverso)
    inverso = not inverso
    elenco.delete(0, "end")
    elenco.insert("end", *righe)
    esito.configure(text=", ".join(righe))
azione.configure(command=aggiorna)
```

```uscita
Ada, Leo, Ugo
Ugo, Leo, Ada
```

## Mostrare due risultati alla volta {#lab-pagine}
sintassi: azione.configure(command=aggiorna)
cosa: Estrai una pagina con lo slicing e torna all’inizio dopo l’ultima voce.
cerca: Tkinter paginazione elenco pagina successiva slicing ttk
livello: medio
concetto: gui.elenco
prova: esegui

Premi tre volte. La seconda pagina ha una sola riga perché i nomi sono tre.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Mostrare due risultati alla volta")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
elenco = tk.Listbox(pannello, height=5)
elenco.pack(fill="x", pady=4)
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, elenco, azione
nomi = ["Ada", "Leo", "Nora"]
inizio = 0
def aggiorna(*_):
    global inizio
    righe = nomi[inizio:inizio + 2]
    inizio = 0 if inizio + 2 >= len(nomi) else inizio + 2
    elenco.delete(0, "end")
    elenco.insert("end", *righe)
    esito.configure(text=", ".join(righe))
azione.configure(command=aggiorna)
```

```uscita
Ada, Leo
Nora
Ada, Leo
```

## Ricavare etichette uniche {#lab-unici}
sintassi: azione.configure(command=aggiorna)
cosa: Separa le etichette alla virgola ed elimina i doppioni mantenendo l’ordine di inserimento.
cerca: Tkinter togliere doppioni lista virgola ordine ttk
livello: medio
concetto: gui.elenco
prova: esegui

Premi Esegui e poi inserisci B, , B, D. Gli elementi vuoti vengono scartati prima di costruire il dizionario.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Ricavare etichette uniche")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Campo").pack(anchor="w")
campo = ttk.Entry(pannello)
campo.pack(fill="x", pady=4)
campo.insert(0, "A, B, A, C")
elenco = tk.Listbox(pannello, height=5)
elenco.pack(fill="x", pady=4)
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, campo, elenco, azione
def aggiorna(*_):
    valori = [x.strip() for x in campo.get().split(",")]
    righe = list(dict.fromkeys(x for x in valori if x))
    elenco.delete(0, "end")
    elenco.insert("end", *righe)
    esito.configure(text=", ".join(righe))
azione.configure(command=aggiorna)
```

```uscita
A, B, C
B, D
```

## Trovare un elemento tramite codice {#lab-cerca-id}
sintassi: azione.configure(command=aggiorna)
cosa: Recupera il valore associato a una chiave testuale senza generare KeyError.
cerca: Tkinter dizionario codice chiave ricerca get ttk
livello: medio
concetto: gui.elenco
prova: esegui

Confronta 07 con 7. Il dizionario considera diverse le due stringhe.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Trovare un elemento tramite codice")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Campo").pack(anchor="w")
campo = ttk.Entry(pannello)
campo.pack(fill="x", pady=4)
campo.insert(0, "07")
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, campo, azione
nomi = {"07": "Ada", "09": "Leo"}
def aggiorna(*_):
    codice = campo.get().strip()
    esito.configure(text=nomi.get(codice, "Non trovato"))
azione.configure(command=aggiorna)
```

```uscita
Ada
Non trovato
```

## Contare le righe per categoria {#lab-raggruppa}
sintassi: azione.configure(command=aggiorna)
cosa: Conta le ripetizioni delle etichette separate da spazi e mostra il riepilogo ordinato.
cerca: Tkinter gruppi counter contare occorrenze categorie ttk
livello: medio
concetto: gui.elenco
prova: esegui

Premi Esegui, poi sostituisci tutto con B B B. A ogni richiesta viene costruito un nuovo conteggio.

```python prepara
import os
import tkinter as tk
from tkinter import ttk

finestra = tk.Tk()
if os.environ.get("ATLANTE_PROVA"):
    finestra.withdraw()
finestra.title("Contare le righe per categoria")
finestra.geometry("420x360")
pannello = ttk.Frame(finestra, padding=16)
pannello.pack(fill="both", expand=True)
ttk.Label(pannello, text="Campo").pack(anchor="w")
campo = ttk.Entry(pannello)
campo.pack(fill="x", pady=4)
campo.insert(0, "B A A")
elenco = tk.Listbox(pannello, height=5)
elenco.pack(fill="x", pady=4)
azione = ttk.Button(pannello, text="Esegui")
azione.pack(fill="x", pady=4)
esito = ttk.Label(pannello, wraplength=380)
esito.pack(fill="x", pady=4)
```

```python
from vista import esito, campo, elenco, azione
from collections import Counter
def aggiorna(*_):
    frequenze = Counter(campo.get().split())
    righe = [f"{k}: {v}" for k, v in sorted(frequenze.items())]
    elenco.delete(0, "end")
    elenco.insert("end", *righe)
    esito.configure(text=", ".join(righe))
azione.configure(command=aggiorna)
```

```uscita
A: 2, B: 1
B: 3
```
