---
argomento: scorte-tkinter
titolo: Scorte · Tkinter
intro: Estrai Scorte desktop, segui AVVIO.md e lancia python avvia.py tkinter. Cerca Penna, correggi la quantità e verifica il totale dopo il salvataggio.
---

## Caricare un layout XML in Tkinter {#scorte-avvio}
sintassi: ET.parse
cosa: Leggi lo schema di Qt Designer e traduci soltanto i controlli previsti.
cerca: tkinter python scorte et parse avvio desktop database inventario gui
livello: medio
prova: esegui

Lo stesso file alimenta anche i due esempi Widgets.

```python
stile = ttk.Style(self.root)
stile.configure("TButton", padding=8)
stile.configure("Treeview", rowheight=32)
schema = ET.parse(base/"viste/Scorte.ui").getroot()
self.layout(self.root, schema.find("widget/layout"))
```

## Collegare la ricerca con StringVar {#scorte-cerca}
sintassi: ttk.Entry
cosa: Conserva una variabile per nome di campo.
cerca: tkinter python scorte ttk entry cerca desktop database inventario gui
livello: medio
prova: esegui

Modificando filtro cambi il testo visibile senza avviare subito una query.

```python
else:
    valore = self.valori[nome] = tk.StringVar(value=testo)
    if tipo == "QLineEdit":
        ttk.Label(pannello, text=proprieta(definizione,"accessibleName")).pack(side="left",padx=4)
        w = ttk.Entry(pannello, textvariable=valore, width=12)
    else:
        w = ttk.Label(pannello, textvariable=valore, wraplength=585,
                      font=("Segoe UI", 18 if nome=="totale" else 10))
```

## Selezionare per chiave in Treeview {#scorte-elenco}
sintassi: selection_set
cosa: Usa il codice come iid e rendi visibile la riga attiva.
cerca: tkinter python scorte selection_set elenco desktop database inventario gui
livello: medio
prova: esegui

Cerca PEN e verifica che la prima riga conservi il codice 2.

```python
def mostra(self, stato):
    for k in (*campi, "totale", "messaggio"):
        self.scrivi(k,stato[k])
    elenco = self.controlli["elenco"]
    elenco.delete(*elenco.get_children())
    for p in stato["righe"]:
        elenco.insert("", "end", iid=str(p["id"]), values=(p["nome"],p["pezzi"],p["prezzo"]))
    if stato["id"]:
        elenco.selection_set(str(stato["id"]))
        elenco.see(str(stato["id"]))
    if stato["campo"]:
        self.controlli[stato["campo"]].focus_set()
```

## Leggere e riscrivere il testo di Entry {#scorte-editor}
sintassi: StringVar.get
cosa: Lascia il prezzo in forma testuale durante la modifica.
cerca: tkinter python scorte stringvar get editor desktop database inventario gui
livello: medio
prova: esegui

Il dominio distingue la virgola decimale da una bozza incompleta.

```python
def leggi(self, k):
    return self.valori[k].get()

def scrivi(self, k, v):
    self.valori[k].set(v)
```

## Collegare pulsanti, Invio ed Esc {#scorte-azioni}
sintassi: bind
cosa: Fissa il nome del pulsante quando crei la callback.
cerca: tkinter python scorte bind azioni desktop database inventario gui
livello: medio
prova: esegui

In questo modo ogni clic mantiene la propria azione anche dopo il ciclo.

```python
def collega(self, invia):
    for k, w in self.controlli.items():
        if isinstance(w, ttk.Button):
            w.configure(command=lambda op=k: invia(op))
    elenco = self.controlli["elenco"]
    def apri(_):
        if elenco.selection():
            invia("seleziona",int(elenco.selection()[0]))
    elenco.bind("<ButtonRelease-1>", apri)
    elenco.bind("<Return>", apri)
    self.controlli["filtro"].bind("<Return>", lambda _: invia("cerca"))
    self.root.bind("<Control-s>", lambda _: invia("salva"))
    self.root.bind("<Escape>", lambda _: invia("annulla"))
```

## Sospendere i comandi durante la lettura {#scorte-attesa}
sintassi: ttk.Widget.state
cosa: Disabilita i controlli finché il lavoro è in corso.
cerca: tkinter python scorte ttk widget state attesa desktop database inventario gui
livello: medio
prova: esegui

Riabilitali anche in caso di errore per consentire la rilettura.

```python
def attendi(self, valore):
    for w in self.controlli.values():
        w.state(["disabled" if valore else "!disabled"])
    if valore:
        self.scrivi("messaggio","Operazione in corso…")
```

## Provare i comandi senza usare il mouse {#scorte-test}
sintassi: event_generate
cosa: Genera l’evento di selezione e invoca i pulsanti veri.
cerca: tkinter python scorte event_generate test desktop database inventario gui
livello: medio
prova: esegui

Il test esegue il codice collegato dalla vista.

```python
def premi(self, op, id):
    if op == "seleziona":
        elenco = self.controlli["elenco"]
        elenco.selection_set(str(id))
        elenco.event_generate("<ButtonRelease-1>")
    else:
        self.controlli[op].invoke()
```
