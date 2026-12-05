---
argomento: ricette
titolo: Ricette pronte
intro: Dieci piccole applicazioni complete, da copiare e adattare. Ogni «Completo» simula l’uso (clic, testo scritto) e stampa il risultato.
---

## Rubrica con Treeview e SQLite {#ricetta-rubrica}
tipo: ricetta
cosa: Una rubrica con tabella, ricerca mentre scrivi, aggiunta ed eliminazione dei contatti, salvata in un database SQLite.
cerca: rubrica contatti treeview sqlite crud database tabella cerca aggiungi elimina applicazione
livello: medio
vedi: tkinter.treeview-colonne, tkinter.sqlite-treeview, tkinter.trace-add

### 1. Database e variabili
cosa: La connessione SQLite vive nella finestra; le `StringVar` collegano i campi al codice.

```python
self.db = sqlite3.connect(percorso)
self.db.execute('CREATE TABLE IF NOT EXISTS contatti '
                '(id INTEGER PRIMARY KEY, nome TEXT NOT NULL, telefono TEXT)')
self.ricerca = tk.StringVar()
```

### 2. Tabella e campi
cosa: Un `Treeview` con due colonne e, sotto, i campi per un nuovo contatto disposti con `grid`.

```python
self.tabella = ttk.Treeview(self, columns=('nome', 'telefono'), show='headings')
self.tabella.grid(row=1, column=0, columnspan=3, sticky='nsew')
```

### 3. Caricare e cercare
cosa: `carica` svuota la tabella e rilegge i contatti il cui nome contiene il testo cercato; `trace_add` la richiama a ogni lettera.

```python
cerca = f'%{self.ricerca.get()}%'
righe = self.db.execute('SELECT id, nome, telefono FROM contatti WHERE nome LIKE ?', (cerca,))
```

### 4. Aggiungere ed eliminare
cosa: Le query usano sempre il segnaposto `?`; dopo ogni modifica si conferma con `commit()` e si ricarica la tabella.

```python
self.db.execute('DELETE FROM contatti WHERE id = ?', (iid,))
self.db.commit()
```

### Completo

```python
import sqlite3
import tkinter as tk
from tkinter import ttk


class Rubrica(tk.Tk):
    def __init__(self, percorso=':memory:'):
        super().__init__()
        self.title('Rubrica')
        self.db = sqlite3.connect(percorso)
        self.db.execute('CREATE TABLE IF NOT EXISTS contatti '
                        '(id INTEGER PRIMARY KEY, nome TEXT NOT NULL, telefono TEXT)')
        self.ricerca = tk.StringVar()
        self.nome = tk.StringVar()
        self.telefono = tk.StringVar()
        self.costruisci()
        self.ricerca.trace_add('write', lambda *args: self.carica())
        self.protocol('WM_DELETE_WINDOW', self.chiudi)
        self.carica()

    def costruisci(self):
        ttk.Entry(self, textvariable=self.ricerca).grid(
            row=0, column=0, columnspan=3, sticky='ew', padx=8, pady=8)
        self.tabella = ttk.Treeview(self, columns=('nome', 'telefono'),
                                    show='headings', height=8)
        self.tabella.heading('nome', text='Nome')
        self.tabella.heading('telefono', text='Telefono')
        self.tabella.grid(row=1, column=0, columnspan=3, sticky='nsew', padx=8)
        ttk.Entry(self, textvariable=self.nome).grid(row=2, column=0, padx=8, pady=8)
        ttk.Entry(self, textvariable=self.telefono).grid(row=2, column=1)
        self.pulsante_aggiungi = ttk.Button(self, text='Aggiungi', command=self.aggiungi)
        self.pulsante_aggiungi.grid(row=2, column=2, padx=8)
        self.pulsante_elimina = ttk.Button(self, text='Elimina', command=self.elimina)
        self.pulsante_elimina.grid(row=3, column=2, padx=8, pady=(0, 8))
        self.columnconfigure(0, weight=1)
        self.rowconfigure(1, weight=1)

    def carica(self):
        self.tabella.delete(*self.tabella.get_children())
        cerca = f'%{self.ricerca.get()}%'
        righe = self.db.execute(
            'SELECT id, nome, telefono FROM contatti WHERE nome LIKE ? ORDER BY nome', (cerca,))
        for id_contatto, nome, telefono in righe:
            self.tabella.insert('', tk.END, iid=id_contatto, values=(nome, telefono))

    def aggiungi(self):
        nome = self.nome.get().strip()
        if not nome:
            return
        self.db.execute('INSERT INTO contatti (nome, telefono) VALUES (?, ?)',
                        (nome, self.telefono.get().strip()))
        self.db.commit()
        self.nome.set('')
        self.telefono.set('')
        self.carica()

    def elimina(self):
        for iid in self.tabella.selection():
            self.db.execute('DELETE FROM contatti WHERE id = ?', (iid,))
        self.db.commit()
        self.carica()

    def chiudi(self):
        self.db.close()
        self.destroy()


def nomi(app):
    return [app.tabella.item(i, 'values')[0] for i in app.tabella.get_children()]


app = Rubrica()
for nome, telefono in (('Marco Conti', '333 000 0102'), ('Anna Bianchi', '333 000 0101')):
    app.nome.set(nome)
    app.telefono.set(telefono)
    app.pulsante_aggiungi.invoke()
print(nomi(app))
app.ricerca.set('ann')
print(nomi(app))
app.ricerca.set('')
app.tabella.selection_set(app.tabella.get_children()[0])
app.pulsante_elimina.invoke()
print(nomi(app))
app.mainloop()
```

## Modulo con validazione dei campi {#ricetta-modulo}
tipo: ricetta
cosa: Un modulo con nome, email ed età che controlla i dati all’invio e mostra in rosso gli errori, uno per riga.
cerca: modulo form validazione email regex campo errore invio controllo dati input registrazione
concetto: gui.modulo
livello: medio
vedi: tkinter.grid, tkinter.messagebox-errore

### 1. I campi in griglia
cosa: Un ciclo crea etichetta e campo per ogni riga e conserva i campi in un dizionario.

```python
for riga, (chiave, testo) in enumerate(CAMPI):
    ttk.Label(self, text=testo).grid(row=riga, column=0, sticky='e')
    self.campi[chiave] = ttk.Entry(self)
    self.campi[chiave].grid(row=riga, column=1, pady=3)
```

### 2. Le regole
cosa: Ogni regola è un controllo semplice che aggiunge un messaggio alla lista degli errori.

```python
if not re.fullmatch(r'[^@\s]+@[^@\s]+\.\w+', email):
    errori.append('Email non valida')
```

### 3. Mostrare gli errori
cosa: Un’etichetta rossa mostra gli errori uniti da a capo; se non ce ne sono, i dati si possono usare.

```python
self.errore.config(text='\n'.join(errori))
return not errori
```

### Completo

```python
import re
import tkinter as tk
from tkinter import ttk

CAMPI = (('nome', 'Nome'), ('email', 'Email'), ('eta', 'Età'))


class Modulo(ttk.Frame):
    def __init__(self, genitore):
        super().__init__(genitore, padding=12)
        self.pack(fill='x')
        self.campi = {}
        for riga, (chiave, testo) in enumerate(CAMPI):
            ttk.Label(self, text=testo).grid(row=riga, column=0, sticky='e', padx=5)
            self.campi[chiave] = ttk.Entry(self, width=28)
            self.campi[chiave].grid(row=riga, column=1, pady=3)
        self.errore = ttk.Label(self, foreground='red')
        self.errore.grid(row=3, column=0, columnspan=2, pady=4)
        self.invia = ttk.Button(self, text='Invia', command=self.controlla)
        self.invia.grid(row=4, column=1, sticky='e')

    def scrivi(self, **valori):
        for chiave, valore in valori.items():
            self.campi[chiave].delete(0, tk.END)
            self.campi[chiave].insert(0, valore)

    def controlla(self):
        nome = self.campi['nome'].get().strip()
        email = self.campi['email'].get().strip()
        eta = self.campi['eta'].get().strip()
        errori = []
        if not nome:
            errori.append('Scrivi il nome')
        if not re.fullmatch(r'[^@\s]+@[^@\s]+\.\w+', email):
            errori.append('Email non valida')
        if not eta.isdigit() or not 0 < int(eta) < 120:
            errori.append('L’età va da 1 a 119')
        self.errore.config(text='\n'.join(errori))
        if not errori:
            print('Dati validi:', nome, email, int(eta))
        return not errori


radice = tk.Tk()
radice.title('Nuovo contatto')
modulo = Modulo(radice)
modulo.scrivi(nome='', email='anna@', eta='abc')
modulo.invia.invoke()
print(modulo.errore.cget('text').splitlines())
modulo.scrivi(nome='Anna Bianchi', email='anna@example.com', eta='34')
modulo.invia.invoke()
print(repr(modulo.errore.cget('text')))
radice.mainloop()
```

## Calcolatrice con i quattro operatori {#ricetta-calcolatrice}
tipo: ricetta
cosa: Tastierino a griglia con schermo: somma, sottrazione, moltiplicazione e divisione tra due numeri alla volta, con il tasto C per azzerare.
cerca: calcolatrice calculator tastierino griglia operazioni somma divisione schermo pulsanti lambda
livello: medio
vedi: tkinter.grid, tkinter.evento-command-argomenti

### 1. I tasti in griglia
cosa: Un solo ciclo crea tutti i pulsanti; riga e colonna escono dalla posizione con `//` e `%`.

```python
for i, tasto in enumerate(TASTI):
    pulsante = ttk.Button(self, text=tasto, width=5, command=lambda t=tasto: self.premi(t))
    pulsante.grid(row=1 + i // 4, column=i % 4, padx=2, pady=2)
```

### 2. Cifre e operatori
cosa: Una cifra si accoda al numero sullo schermo; un operatore calcola il risultato precedente e ricorda la nuova operazione.

```python
if tasto.isdigit():
    self.schermo.set(tasto if self.nuovo else self.schermo.get() + tasto)
```

### 3. Il calcolo
cosa: Un dizionario di funzioni evita una catena di `if`; la divisione per zero mostra «Errore».

```python
OPERAZIONI = {'+': operator.add, '-': operator.sub, '*': operator.mul, '/': operator.truediv}
```

### Completo

```python
import operator
import tkinter as tk
from tkinter import ttk

TASTI = ['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', 'C', '=', '+']
OPERAZIONI = {'+': operator.add, '-': operator.sub, '*': operator.mul, '/': operator.truediv}


class Calcolatrice(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title('Calcolatrice')
        self.schermo = tk.StringVar(value='0')
        self.azzera()
        ttk.Label(self, textvariable=self.schermo, anchor='e', font=('Segoe UI', 20)).grid(
            row=0, column=0, columnspan=4, sticky='ew', padx=8, pady=8)
        self.pulsanti = {}
        for i, tasto in enumerate(TASTI):
            pulsante = ttk.Button(self, text=tasto, width=5,
                                  command=lambda t=tasto: self.premi(t))
            pulsante.grid(row=1 + i // 4, column=i % 4, padx=2, pady=2)
            self.pulsanti[tasto] = pulsante

    def azzera(self):
        self.schermo.set('0')
        self.memoria = None
        self.operatore = None
        self.nuovo = True

    def premi(self, tasto):
        if tasto.isdigit():
            self.schermo.set(tasto if self.nuovo else self.schermo.get() + tasto)
            self.nuovo = False
        elif tasto == 'C':
            self.azzera()
        else:
            if self.calcola():
                self.operatore = None if tasto == '=' else tasto
                self.nuovo = True

    def calcola(self):
        valore = float(self.schermo.get())
        if self.memoria is not None and self.operatore:
            try:
                valore = OPERAZIONI[self.operatore](self.memoria, valore)
            except ZeroDivisionError:
                self.azzera()
                self.schermo.set('Errore')
                return False
            self.schermo.set(f'{valore:g}')
        self.memoria = valore
        return True


app = Calcolatrice()
for sequenza in ('7+5=', '12/4=', 'C5/0=', 'C9-10='):
    for tasto in sequenza:
        app.pulsanti[tasto].invoke()
    print(sequenza, '->', app.schermo.get())
app.mainloop()
```

## Elenco con ricerca mentre si scrive {#ricetta-ricerca}
tipo: ricetta
cosa: Una `Listbox` con i nomi della rubrica che si restringe a ogni lettera scritta nel campo di ricerca, senza distinguere maiuscole e minuscole.
cerca: ricerca filtro listbox elenco cerca live autocompletamento filtrare lista entry trace
concetto: gui.filtro-elenco
livello: base
vedi: tkinter.trace-add, tkinter.listbox-selezione

### 1. La lista completa
cosa: I dati originali restano in una lista Python; la `Listbox` ne mostra solo una parte.

```python
NOMI = ['Anna Bianchi', 'Marco Conti', 'Giulia Amato']
```

### 2. Filtrare
cosa: La funzione svuota la `Listbox` e inserisce solo i nomi che contengono il testo cercato.

```python
testo = ricerca.get().casefold()
for nome in NOMI:
    if testo in nome.casefold():
        elenco.insert(tk.END, nome)
```

### 3. Collegare il campo
cosa: `trace_add('write', …)` richiama il filtro a ogni modifica del campo; un’etichetta mostra quanti nomi restano.

```python
ricerca.trace_add('write', lambda *args: filtra())
```

### Completo

```python
import tkinter as tk
from tkinter import ttk

NOMI = ['Anna Bianchi', 'Marco Conti', 'Giulia Amato', 'Luca Ferri',
        'Sara Bruni', 'Paolo Galli', 'Elena Costa', 'Davide Marini']

radice = tk.Tk()
radice.title('Cerca nella rubrica')
ricerca = tk.StringVar()
conteggio = tk.StringVar()
scelto = tk.StringVar(value='Nessuno')

ttk.Entry(radice, textvariable=ricerca).pack(fill='x', padx=10, pady=(10, 4))
elenco = tk.Listbox(radice, height=8, exportselection=False)
elenco.pack(fill='both', expand=True, padx=10)
ttk.Label(radice, textvariable=conteggio).pack(anchor='w', padx=10)
ttk.Label(radice, textvariable=scelto).pack(anchor='w', padx=10, pady=(0, 10))


def filtra():
    testo = ricerca.get().casefold()
    elenco.delete(0, tk.END)
    for nome in NOMI:
        if testo in nome.casefold():
            elenco.insert(tk.END, nome)
    conteggio.set(f'{elenco.size()} di {len(NOMI)} contatti')


def al_cambio_selezione(evento):
    posizioni = elenco.curselection()
    if posizioni:
        scelto.set('Scelto: ' + elenco.get(posizioni[0]))


ricerca.trace_add('write', lambda *args: filtra())
elenco.bind('<<ListboxSelect>>', al_cambio_selezione)
filtra()
print(conteggio.get())
ricerca.set('AN')
print(elenco.get(0, tk.END), conteggio.get())
elenco.selection_set(0)
radice.update()
elenco.event_generate('<<ListboxSelect>>')
print(scelto.get())
radice.mainloop()
```

## Conto alla rovescia con avvio e stop {#ricetta-conto-rovescia}
tipo: ricetta
cosa: Un timer in minuti e secondi con i pulsanti Avvia e Ferma, costruito con `after` e `after_cancel`.
cerca: timer conto rovescia countdown cronometro after_cancel avvia stop minuti secondi tempo scaduto
concetto: web.timer
livello: medio
vedi: tkinter.after-ripeti, tkinter.after-cancel

Con `INTERVALLO = 100` il timer corre dieci volte più veloce, così la prova finisce presto: per secondi veri scrivi `1000`. La riga `app.after(700, app.quit)` serve solo alla prova.

### 1. Il tempo come numero
cosa: Si conservano i secondi rimasti come intero; il testo `mm:ss` si ricava solo per mostrarlo.

```python
minuti, secondi = divmod(self.rimasti, 60)
self.testo.set(f'{minuti:02d}:{secondi:02d}')
```

### 2. Il tic
cosa: Ogni tic toglie un secondo e, se il tempo non è finito, programma il successivo. Si conserva l’identificatore di `after`.

```python
self.rimasti -= 1
self.timer = self.after(INTERVALLO, self.tic)
```

### 3. Avvia e ferma
cosa: Prima di avviare si annulla l’eventuale timer in corso, così due clic su Avvia non raddoppiano la velocità.

```python
if self.timer:
    self.after_cancel(self.timer)
```

### Completo

```python
import tkinter as tk
from tkinter import ttk

INTERVALLO = 100  # millisecondi: scrivi 1000 per secondi veri


class ContoAllaRovescia(tk.Tk):
    def __init__(self, secondi):
        super().__init__()
        self.title('Timer')
        self.rimasti = secondi
        self.timer = None
        self.testo = tk.StringVar()
        ttk.Label(self, textvariable=self.testo, font=('Segoe UI', 28)).pack(padx=30, pady=15)
        self.avvia = ttk.Button(self, text='Avvia', command=self.parti)
        self.avvia.pack(side='left', padx=10, pady=10)
        self.ferma = ttk.Button(self, text='Ferma', command=self.stop)
        self.ferma.pack(side='right', padx=10, pady=10)
        self.mostra()

    def mostra(self):
        minuti, secondi = divmod(self.rimasti, 60)
        self.testo.set(f'{minuti:02d}:{secondi:02d}')

    def parti(self):
        self.stop()
        self.timer = self.after(INTERVALLO, self.tic)

    def stop(self):
        if self.timer:
            self.after_cancel(self.timer)
            self.timer = None

    def tic(self):
        self.rimasti -= 1
        self.mostra()
        if self.rimasti > 0:
            self.timer = self.after(INTERVALLO, self.tic)
        else:
            self.timer = None
            self.testo.set('Scaduto')


app = ContoAllaRovescia(75)
print(app.testo.get())
app.rimasti = 3
app.mostra()
app.avvia.invoke()
app.after(700, app.quit)  # solo per la prova: ferma il ciclo dopo 0,7 s
app.mainloop()
print(app.testo.get(), app.timer)
```

## Lista di cose da fare salvata in JSON {#ricetta-cose-da-fare}
tipo: ricetta
cosa: Aggiungi e togli attività con un campo e due pulsanti; la lista si salva in un file JSON alla chiusura e si ricarica all’avvio.
cerca: todo cose da fare lista attività json salvare caricare persistenza promemoria
livello: medio
vedi: tkinter.json-salva, tkinter.chiusura-protocollo

### 1. Caricare all’avvio
cosa: Se il file esiste lo legge, altrimenti parte con una lista vuota.

```python
if os.path.exists(FILE):
    with open(FILE, encoding='utf-8') as file:
        cose = json.load(file)
```

### 2. Aggiungere e togliere
cosa: Aggiungere scrive in fondo alla `Listbox`; togliere cancella la voce selezionata.

```python
self.lista.insert(tk.END, testo)
self.lista.delete(self.lista.curselection()[0])
```

### 3. Salvare alla chiusura
cosa: `protocol('WM_DELETE_WINDOW', …)` permette di salvare prima di chiudere.

```python
json.dump(list(self.lista.get(0, tk.END)), file, ensure_ascii=False)
```

### Completo

```python
import json
import os
import tkinter as tk
from tkinter import ttk

FILE = 'cose-da-fare.json'


class CoseDaFare(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title('Cose da fare')
        self.campo = ttk.Entry(self)
        self.campo.pack(fill='x', padx=10, pady=(10, 4))
        self.campo.bind('<Return>', lambda evento: self.aggiungi())
        self.lista = tk.Listbox(self, height=8)
        self.lista.pack(fill='both', expand=True, padx=10)
        barra = ttk.Frame(self)
        barra.pack(pady=8)
        self.pulsante_aggiungi = ttk.Button(barra, text='Aggiungi', command=self.aggiungi)
        self.pulsante_aggiungi.pack(side='left', padx=4)
        self.pulsante_togli = ttk.Button(barra, text='Togli', command=self.togli)
        self.pulsante_togli.pack(side='left', padx=4)
        if os.path.exists(FILE):
            with open(FILE, encoding='utf-8') as file:
                self.lista.insert(tk.END, *json.load(file))
        self.protocol('WM_DELETE_WINDOW', self.chiudi)

    def aggiungi(self):
        testo = self.campo.get().strip()
        if testo:
            self.lista.insert(tk.END, testo)
            self.campo.delete(0, tk.END)

    def togli(self):
        for posizione in reversed(self.lista.curselection()):
            self.lista.delete(posizione)

    def chiudi(self):
        with open(FILE, 'w', encoding='utf-8') as file:
            json.dump(list(self.lista.get(0, tk.END)), file, ensure_ascii=False)
        self.destroy()


prima = CoseDaFare()
for attivita in ('Chiamare Marco Conti', 'Comprare il pane', 'Preparare la riunione'):
    prima.campo.insert(0, attivita)
    prima.pulsante_aggiungi.invoke()
prima.lista.selection_set(1)
prima.pulsante_togli.invoke()
prima.chiudi()

seconda = CoseDaFare()
print(seconda.lista.get(0, tk.END))
seconda.mainloop()
```

## Schermata di accesso prima dell’app {#ricetta-accesso}
tipo: ricetta
cosa: Una finestra di accesso modale con nome utente e password: se i dati sono giusti si apre la finestra principale, altrimenti compare un messaggio.
cerca: login accesso password utente autenticazione finestra modale toplevel wait_window deiconify credenziali
livello: medio
vedi: tkinter.toplevel-modale, tkinter.entry-password

### 1. Nascondere la finestra principale
cosa: Finché l’utente non ha fatto l’accesso la finestra principale resta nascosta con `withdraw()`.

```python
radice = tk.Tk()
radice.withdraw()
```

### 2. Il dialogo modale
cosa: Un `Toplevel` con `grab_set()` blocca il resto; `wait_window()` ferma il programma finché non si chiude.

```python
dialogo = Accesso(radice, UTENTI)
radice.wait_window(dialogo)
```

### 3. Verificare e proseguire
cosa: Se la password corrisponde il dialogo salva il nome e si chiude; il programma principale controlla `autenticato` e mostra la finestra.

```python
if dialogo.autenticato:
    radice.deiconify()
```

### Completo

```python
import tkinter as tk
from tkinter import ttk

UTENTI = {'anna': 'segreta'}  # in un programma vero: mai password in chiaro, salva un hash


class Accesso(tk.Toplevel):
    def __init__(self, genitore, utenti):
        super().__init__(genitore)
        self.title('Accesso')
        self.utenti = utenti
        self.autenticato = None
        ttk.Label(self, text='Utente').grid(row=0, column=0, padx=8, pady=6, sticky='e')
        self.utente = ttk.Entry(self)
        self.utente.grid(row=0, column=1, padx=8)
        ttk.Label(self, text='Password').grid(row=1, column=0, padx=8, sticky='e')
        self.password = ttk.Entry(self, show='*')
        self.password.grid(row=1, column=1, padx=8)
        self.messaggio = ttk.Label(self, foreground='red')
        self.messaggio.grid(row=2, column=0, columnspan=2)
        self.entra = ttk.Button(self, text='Entra', command=self.verifica)
        self.entra.grid(row=3, column=1, sticky='e', padx=8, pady=8)
        self.bind('<Return>', lambda evento: self.verifica())
        self.grab_set()
        self.utente.focus_set()

    def verifica(self):
        nome = self.utente.get().strip()
        if self.utenti.get(nome) == self.password.get():
            self.autenticato = nome
            self.destroy()
        else:
            self.messaggio.config(text='Utente o password errati')
            self.password.delete(0, tk.END)


def prova_utente():
    dialogo.utente.insert(0, 'anna')
    dialogo.password.insert(0, 'sbagliata')
    dialogo.entra.invoke()
    print(dialogo.messaggio.cget('text'))
    dialogo.password.insert(0, 'segreta')
    dialogo.entra.invoke()


radice = tk.Tk()
radice.withdraw()
dialogo = Accesso(radice, UTENTI)
prova_utente()  # simula l’utente: nel programma vero togli questa riga
if dialogo.winfo_exists():
    radice.wait_window(dialogo)
if dialogo.autenticato:
    radice.deiconify()
    ttk.Label(radice, text=f'Benvenuta, {dialogo.autenticato}', padding=30).pack()
    print('Accesso riuscito:', dialogo.autenticato)
radice.mainloop()
```

## Convertitore di temperatura in tempo reale {#ricetta-convertitore}
tipo: ricetta
cosa: Scrivi un valore, scegli da una `Combobox` la conversione e il risultato si aggiorna a ogni modifica, ignorando i testi non numerici.
cerca: convertitore temperatura celsius fahrenheit kelvin combobox unità conversione tempo reale trace
livello: base
vedi: tkinter.combobox, tkinter.evento-combobox

### 1. Le conversioni
cosa: Un dizionario associa a ogni scelta una funzione: aggiungere una conversione significa aggiungere una riga.

```python
CONVERSIONI = {'Celsius → Fahrenheit': lambda c: c * 9 / 5 + 32}
```

### 2. Valore e scelta
cosa: Il campo e la `Combobox` condividono la stessa funzione `aggiorna`: la prima con `trace_add`, la seconda con `<<ComboboxSelected>>`.

```python
self.valore.trace_add('write', lambda *args: self.aggiorna())
self.scelta.bind('<<ComboboxSelected>>', lambda evento: self.aggiorna())
```

### 3. Testi non validi
cosa: `float()` solleva `ValueError` con un campo vuoto o con lettere: si mostra un trattino invece di fermarsi.

```python
try:
    numero = float(self.valore.get().replace(',', '.'))
except ValueError:
    self.risultato.set('–')
    return
```

### Completo

```python
import tkinter as tk
from tkinter import ttk

CONVERSIONI = {
    'Celsius → Fahrenheit': lambda c: c * 9 / 5 + 32,
    'Fahrenheit → Celsius': lambda f: (f - 32) * 5 / 9,
    'Celsius → Kelvin': lambda c: c + 273.15,
}


class Convertitore(ttk.Frame):
    def __init__(self, genitore):
        super().__init__(genitore, padding=12)
        self.pack()
        self.valore = tk.StringVar()
        self.risultato = tk.StringVar(value='–')
        ttk.Entry(self, textvariable=self.valore, width=12).grid(row=0, column=0, padx=4)
        self.scelta = ttk.Combobox(self, values=list(CONVERSIONI), state='readonly', width=22)
        self.scelta.current(0)
        self.scelta.grid(row=0, column=1, padx=4)
        ttk.Label(self, textvariable=self.risultato, font=('Segoe UI', 14)).grid(
            row=1, column=0, columnspan=2, pady=8)
        self.valore.trace_add('write', lambda *args: self.aggiorna())
        self.scelta.bind('<<ComboboxSelected>>', lambda evento: self.aggiorna())

    def aggiorna(self):
        try:
            numero = float(self.valore.get().replace(',', '.'))
        except ValueError:
            self.risultato.set('–')
            return
        risultato = CONVERSIONI[self.scelta.get()](numero)
        self.risultato.set(f'{risultato:.1f}')


radice = tk.Tk()
radice.title('Temperatura')
convertitore = Convertitore(radice)
convertitore.valore.set('100')
print(convertitore.risultato.get())
convertitore.scelta.set('Fahrenheit → Celsius')
convertitore.scelta.event_generate('<<ComboboxSelected>>')
print(convertitore.risultato.get())
convertitore.valore.set('abc')
print(convertitore.risultato.get())
radice.mainloop()
```

## Barra di avanzamento con lavoro in un thread {#ricetta-avanzamento}
tipo: ricetta
cosa: Un lavoro lungo gira in un thread e comunica i progressi attraverso una coda; la finestra resta reattiva e la barra avanza.
cerca: progressbar thread queue avanzamento lavoro lungo background non blocca interfaccia elaborazione coda
concetto: gui.lavoro-lungo
livello: avanzato
vedi: tkinter.thread-queue, tkinter.progressbar, py.thread-queue

La riga `app.after(900, app.quit)` serve solo alla prova: in un’app vera la finestra resta aperta finché la chiude l’utente.

### 1. Il lavoro nel thread
cosa: Il thread non tocca mai i widget: mette nella coda messaggi semplici (`'avanza'`, `'fine'`).

```python
for passo in range(1, 5):
    time.sleep(0.05)
    self.coda.put(('avanza', passo * 25))
```

### 2. Avviare
cosa: Il pulsante si disabilita (niente doppio avvio), parte il thread e si programma la prima lettura della coda.

```python
self.avvia.state(['disabled'])
threading.Thread(target=self.lavoro, daemon=True).start()
self.after(50, self.controlla)
```

### 3. Leggere la coda
cosa: `controlla` svuota la coda senza bloccare e si richiama con `after` finché non arriva `'fine'`.

```python
tipo, valore = self.coda.get_nowait()
```

### Completo

```python
import queue
import threading
import time
import tkinter as tk
from tkinter import ttk


class Elaborazione(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title('Elaborazione')
        self.coda = queue.Queue()
        self.barra = ttk.Progressbar(self, maximum=100, length=240)
        self.barra.pack(padx=20, pady=(20, 8))
        self.stato = ttk.Label(self, text='Pronto')
        self.stato.pack()
        self.avvia = ttk.Button(self, text='Avvia', command=self.parti)
        self.avvia.pack(pady=12)

    def parti(self):
        self.avvia.state(['disabled'])
        self.barra['value'] = 0
        self.stato.config(text='Elaboro…')
        threading.Thread(target=self.lavoro, daemon=True).start()
        self.after(50, self.controlla)

    def lavoro(self):
        for passo in range(1, 5):
            time.sleep(0.05)
            self.coda.put(('avanza', passo * 25))
        self.coda.put(('fine', 'Elaborati 4 contatti'))

    def controlla(self):
        try:
            while True:
                tipo, valore = self.coda.get_nowait()
                if tipo == 'avanza':
                    self.barra['value'] = valore
                else:
                    self.stato.config(text=valore)
                    self.avvia.state(['!disabled'])
                    return
        except queue.Empty:
            pass
        self.after(50, self.controlla)


app = Elaborazione()
app.avvia.invoke()
app.after(900, app.quit)  # solo per la prova: ferma il ciclo dopo 0,9 s
app.mainloop()
print(app.stato.cget('text'), app.barra['value'])
```

## Blocco note con menu File {#ricetta-blocco-note}
tipo: ricetta
cosa: Un editor di testo con i menu Nuovo, Apri, Salva ed Esci, la scorciatoia Ctrl+S e un asterisco nel titolo quando ci sono modifiche non salvate.
cerca: blocco note editor testo text apri salva modificato asterisco notepad edit_modified
livello: avanzato
vedi: tkinter.menu-barra, tkinter.filedialog-salva, tkinter.menu-scorciatoie

### 1. L’area di testo e la barra dei menu
cosa: Un `Text` con scorrimento e una barra dei menu con le quattro voci del menu File.

```python
self.testo = tk.Text(self, wrap='word', undo=True)
menu_file.add_command(label='Salva', accelerator='Ctrl+S', command=self.salva)
```

### 2. Sapere se ci sono modifiche
cosa: L’evento `<<Modified>>` parte alla prima modifica; il gestore ricorda il fatto in una variabile e riabilita il flag con `edit_modified(False)`.

```python
self.testo.bind('<<Modified>>', self.segna_modifica)
```

### 3. Aprire e salvare
cosa: I metodi accettano un percorso; se manca chiedono a `filedialog` dove aprire o salvare.

```python
percorso = percorso or filedialog.asksaveasfilename(defaultextension='.txt')
```

### Completo

```python
import tkinter as tk
from tkinter import filedialog


class BloccoNote(tk.Tk):
    def __init__(self):
        super().__init__()
        self.percorso = None
        self.modificato = False
        self.testo = tk.Text(self, wrap='word', undo=True, width=60, height=15)
        self.testo.pack(fill='both', expand=True)
        self.testo.bind('<<Modified>>', self.segna_modifica)
        barra = tk.Menu(self)
        self.config(menu=barra)
        menu_file = tk.Menu(barra, tearoff=False)
        barra.add_cascade(label='File', menu=menu_file)
        menu_file.add_command(label='Nuovo', command=self.nuovo)
        menu_file.add_command(label='Apri…', command=self.apri)
        menu_file.add_command(label='Salva', accelerator='Ctrl+S', command=self.salva)
        menu_file.add_separator()
        menu_file.add_command(label='Esci', command=self.destroy)
        self.bind('<Control-s>', lambda evento: self.salva())
        self.aggiorna_titolo()

    def aggiorna_titolo(self):
        nome = self.percorso or 'Senza nome'
        self.title(('* ' if self.modificato else '') + nome)

    def segna_modifica(self, evento=None):
        if self.testo.edit_modified():
            self.modificato = True
            self.testo.edit_modified(False)
            self.aggiorna_titolo()

    def nuovo(self):
        self.testo.delete('1.0', tk.END)
        self.percorso = None
        self.modificato = False
        self.testo.edit_modified(False)
        self.aggiorna_titolo()

    def apri(self, percorso=None):
        percorso = percorso or filedialog.askopenfilename(filetypes=[('Testo', '*.txt')])
        if percorso:
            with open(percorso, encoding='utf-8') as file:
                contenuto = file.read()
            self.nuovo()
            self.testo.insert('1.0', contenuto)
            self.percorso = percorso
            self.update_idletasks()
            self.modificato = False
            self.testo.edit_modified(False)
            self.aggiorna_titolo()

    def salva(self, percorso=None):
        percorso = percorso or self.percorso or filedialog.asksaveasfilename(
            defaultextension='.txt')
        if percorso:
            with open(percorso, 'w', encoding='utf-8') as file:
                file.write(self.testo.get('1.0', 'end-1c'))
            self.percorso = percorso
            self.modificato = False
            self.aggiorna_titolo()


app = BloccoNote()
app.testo.insert('1.0', 'Chiamare Anna Bianchi')
app.update()
print(app.title())
app.salva('nota.txt')
print(app.title())
app.nuovo()
app.apri('nota.txt')
print(app.testo.get('1.0', 'end-1c'), '|', app.title())
app.mainloop()
```
