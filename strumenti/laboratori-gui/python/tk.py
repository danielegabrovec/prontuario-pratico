"""Traduce il sottoinsieme del file Designer usato dal laboratorio in controlli ttk."""
import sys
import tkinter as tk
from tkinter import ttk
from xml.etree import ElementTree as ET
from ponte import Ponte, base, campi


def proprieta(nodo, nome):
    return nodo.findtext(f"property[@name='{nome}']/string", "")


class Vista:
    def __init__(self):
        self.root = tk.Tk()
        self.root.title("Scorte · Tkinter")
        self.root.geometry("790x560")
        self.root.minsize(630, 460)
        if "--prova" in sys.argv:
            self.root.withdraw()
        self.codice = 0
        self.controlli = {}
        self.valori = {}
        stile = ttk.Style(self.root)
        stile.configure("TButton", padding=8)
        stile.configure("Treeview", rowheight=32)
        schema = ET.parse(base/"viste/Scorte.ui").getroot()
        self.layout(self.root, schema.find("widget/layout"))

    def layout(self, padre, nodo):
        orizzontale = nodo.get("class") == "QHBoxLayout"
        pannello = ttk.Frame(padre, padding=4)
        pannello.pack(fill="both", expand=not orizzontale)
        for elemento in nodo.findall("item"):
            if elemento.find("layout") is not None:
                self.layout(pannello, elemento.find("layout"))
                continue
            definizione = elemento.find("widget")
            tipo, nome = definizione.get("class"), definizione.get("name")
            testo = proprieta(definizione, "text")
            if tipo == "QPushButton":
                w = ttk.Button(pannello, text=testo)
            elif tipo == "QTableWidget":
                w = ttk.Treeview(pannello, columns=("nome","pezzi","prezzo"),
                                 selectmode="browse", show="headings", height=5)
                for k, col in zip(w["columns"], definizione.findall("column")):
                    w.heading(k, text=proprieta(col, "text"))
                    w.column(k, width=150, stretch=True)
            else:
                valore = self.valori[nome] = tk.StringVar(value=testo)
                if tipo == "QLineEdit":
                    ttk.Label(pannello, text=proprieta(definizione,"accessibleName")).pack(side="left",padx=4)
                    w = ttk.Entry(pannello, textvariable=valore, width=12)
                else:
                    w = ttk.Label(pannello, textvariable=valore, wraplength=585,
                                  font=("Segoe UI", 18 if nome=="totale" else 10))
            self.controlli[nome] = w
            w.pack(side="left" if orizzontale else "top", padx=4, pady=4,
                   fill="both", expand=orizzontale or tipo=="QTableWidget")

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

    def leggi(self, k):
        return self.valori[k].get()

    def scrivi(self, k, v):
        self.valori[k].set(v)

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

    def attendi(self, valore):
        for w in self.controlli.values():
            w.state(["disabled" if valore else "!disabled"])
        if valore:
            self.scrivi("messaggio","Operazione in corso…")

    def premi(self, op, id):
        if op == "seleziona":
            elenco = self.controlli["elenco"]
            elenco.selection_set(str(id))
            elenco.event_generate("<ButtonRelease-1>")
        else:
            self.controlli[op].invoke()

    def dopo(self, fn, ms=12):
        self.root.after(ms,fn)

    def fine(self, codice):
        self.codice = codice
        self.root.quit()


vista = Vista()
ponte = Ponte(vista, "--prova" in sys.argv)
if ponte.prova:
    vista.dopo(lambda: vista.fine(3),20000)
vista.root.mainloop()
vista.root.destroy()
sys.exit(vista.codice)
