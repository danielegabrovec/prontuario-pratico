"""Logica Python indipendente dal binding. Prezzi in centesimi."""
from dataclasses import dataclass, replace
import re


@dataclass(frozen=True)
class Prodotto:
    nome: str
    pezzi: int
    costo: int


def euro(c):
    return f"{c // 100},{c % 100:02d}"


def numero(s):
    if not re.fullmatch("[0-9]+", s):
        return None
    s = s.lstrip("0") or "0"
    if len(s) <= 7 and int(s) <= 1_000_000:
        return int(s)


def prezzo(s):
    intero, virgola, decimali = s.partition(",")
    n = numero(intero)
    if n is None or (virgola and not re.fullmatch("[0-9]{1,2}", decimali)):
        return None
    c = 100 * n + int(decimali.ljust(2, "0"))
    if c <= 100_000_000:
        return c


class Banco:
    def __init__(self, vista):
        self.v = vista
        self.ripristina()

    def ripristina(self):
        self.tutte = [Prodotto("Quaderno", 4, 250), Prodotto("Penna", 2, 120), Prodotto("Gomma", 0, 80)]
        self.precedente = None
        self.pulisci()
        self.mostra("Pronto")

    def pulisci(self):
        self.aperto = None
        self.conferma = False
        for campo in (self.v.nome, self.v.pezzi, self.v.prezzo, self.v.ricerca):
            campo.clear()
        self.visibili = self.tutte.copy()

    def mostra(self, messaggio):
        self.v.elenco.clear()
        for p in self.visibili:
            self.v.elenco.addItem(f"{p.nome}   ·   {p.pezzi} × {euro(p.costo)} EUR")
        totale = sum(p.pezzi * p.costo for p in self.visibili)
        self.v.totale.setText(f"Magazzino   /   {len(self.visibili)}   ·   {euro(totale)} EUR")
        self.v.esito.setText(messaggio)

    def esegui(self, op):
        if op != "elimina":
            self.conferma = False
        if op == "tutti":
            self.pulisci()
            self.mostra("Tutti i prodotti")
        elif op == "annulla":
            if self.precedente is None:
                return self.mostra("Nessuna modifica")
            self.tutte, self.precedente = self.precedente, None
            self.pulisci()
            self.mostra("Modifica annullata")
        elif op == "ordina":
            self.visibili.sort(key=lambda p: p.nome)
            self.mostra("Ordine per nome")
        elif op in ("cerca", "apri", "esauriti"):
            filtro = self.v.ricerca.text().strip()
            self.pulisci()
            self.v.ricerca.setText(filtro)
            self.visibili = [p for p in self.tutte if filtro.casefold() in p.nome.casefold()
                             and (op != "esauriti" or p.pezzi == 0)]
            if not self.visibili:
                return self.mostra("Nessun risultato")
            if op != "apri":
                return self.mostra("Filtro applicato")
            if len(self.visibili) != 1:
                return self.mostra("Restringi la ricerca")
            p = self.aperto = self.visibili[0]
            self.v.nome.setText(p.nome)
            self.v.pezzi.setText(str(p.pezzi))
            self.v.prezzo.setText(euro(p.costo))
            self.mostra("Prodotto aperto")
        else:
            self.mostra(self.modifica(op))

    def modifica(self, op):
        p = self.aperto
        if op != "aggiungi" and p is None:
            return "Apri un prodotto"
        if op == "elimina":
            if not self.conferma:
                self.conferma = True
                return "Premi ancora Elimina per confermare"
            self.precedente = self.tutte.copy()
            self.tutte.remove(p)
            self.pulisci()
            return "Eliminato"
        n = numero(self.v.pezzi.text().strip())
        if n is None:
            return "Quantità non valida"
        if op == "preleva":
            if not 0 < n <= p.pezzi:
                return "Prelievo non valido"
            self.precedente = self.tutte.copy()
            self.tutte[self.tutte.index(p)] = replace(p, pezzi=p.pezzi - n)
            self.pulisci()
            return "Prelievo registrato"
        c = prezzo(self.v.prezzo.text().strip())
        if c is None:
            return "Prezzo non valido"
        nome = self.v.nome.text().strip()
        nuovo = op == "aggiungi"
        if nuovo and len(self.tutte) >= 1000:
            return "Limite raggiunto"
        if any((nuovo or x != p) and x.nome.casefold() == nome.casefold() for x in self.tutte):
            return "Nome già presente"
        if not nome or len(nome.encode()) > 120 or re.search(r"[\r\n\t]", nome):
            return "Nome non valido"
        self.precedente = self.tutte.copy()
        riga = Prodotto(nome, n, c)
        if nuovo:
            self.tutte.append(riga)
        else:
            self.tutte[self.tutte.index(p)] = riga
        self.pulisci()
        return "Aggiunto" if nuovo else "Modificato"
