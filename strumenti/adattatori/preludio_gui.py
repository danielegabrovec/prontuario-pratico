# Preludio delle prove degli esempi con finestre (strumenti/adattatori/python.mjs).
# Uso: python -I -X utf8 _preludio_gui.py <tk,qt> voce.py
# Prepara Tkinter e/o PySide6 in modo che NESSUNA finestra compaia sullo schermo e che il
# ciclo degli eventi termini da solo, poi esegue voce.py come programma principale.
#
# Regole per chi scrive gli esempi: _lavoro/PROVE-FRAMEWORK.md.
#   Tkinter: Tk() e Toplevel() nascosti (withdraw); mainloop() elabora gli eventi e i
#     richiami di after() in sospeso e ritorna (al massimo 1 s); messagebox, filedialog,
#     simpledialog e colorchooser stampano «[funzione] titolo: testo» e rispondono da soli.
#   PySide6: piattaforma «offscreen» (impostata dall’adattatore); app.exec() fa girare il
#     ciclo degli eventi per 1 s al massimo (prima, se l’esempio chiama app.quit()); i dialoghi
#     modali e le finestre di QMessageBox, QFileDialog, QInputDialog, QColorDialog stampano
#     «[Classe.metodo] titolo: testo» e rispondono da soli.
import os
import runpy
import sys
import time

LIMITE = 1.0  # secondi al massimo per un ciclo degli eventi
FILE_PREDEFINITO = 'contatti.txt'


def _stampa(nome, titolo=None, testo=None):
    parti = f'[{nome}]'
    if titolo:
        parti += f' {titolo}'
    if testo:
        parti += f': {testo}' if titolo else f' {testo}'
    print(parti, flush=True)


def _nome_file(opzioni, predefinito=FILE_PREDEFINITO):
    iniziale = opzioni.get('initialfile')
    return iniziale if iniziale else predefinito


# ─────────────────────────────── Tkinter ───────────────────────────────

def prepara_tk():
    import tkinter as tk
    from tkinter import colorchooser, filedialog, messagebox, simpledialog

    stato = {'fermo': False}
    nascondi = tk.Wm.wm_withdraw

    def avvolgi_init(classe):
        originale = classe.__init__

        def init(self, *a, **k):
            originale(self, *a, **k)
            nascondi(self)
        classe.__init__ = init

    avvolgi_init(tk.Tk)
    avvolgi_init(tk.Toplevel)

    # niente che possa mostrare una finestra
    niente = lambda self, *a, **k: None  # noqa: E731
    for nome in ('wm_deiconify', 'deiconify', 'wm_iconify', 'iconify', 'grab_set', 'grab_set_global'):
        for classe in (tk.Wm, tk.Misc):
            if nome in classe.__dict__:
                setattr(classe, nome, niente)
    stato_originale = tk.Wm.wm_state

    def wm_state(self, newstate=None):
        if newstate is None or newstate in ('withdrawn', 'iconic'):
            return stato_originale(self, newstate) if newstate is None else nascondi(self)
        return None
    tk.Wm.wm_state = tk.Wm.state = wm_state

    def ciclo(w, finche=lambda: True):
        stato['fermo'] = False
        fine = time.monotonic() + LIMITE
        while not stato['fermo'] and finche():
            try:
                w.update()
                in_sospeso = w.tk.call('after', 'info')
            except tk.TclError:
                break  # finestra distrutta
            if not in_sospeso or time.monotonic() > fine:
                break
            time.sleep(0.01)

    def radice(w):
        return w if w is not None else tk._default_root

    tk.Misc.mainloop = lambda self, n=0: ciclo(self)
    tk.mainloop = lambda n=0: ciclo(tk._default_root) if tk._default_root else None
    quit_originale = tk.Misc.quit

    def quit(self):
        stato['fermo'] = True
        try:
            quit_originale(self)
        except tk.TclError:
            pass
    tk.Misc.quit = quit

    def aggiorna(self, *a, **k):
        try:
            self.update()
        except tk.TclError:
            pass
    tk.Misc.wait_window = aggiorna
    tk.Misc.wait_variable = tk.Misc.waitvar = aggiorna
    tk.Misc.wait_visibility = aggiorna

    # finestre di dialogo: stampano e rispondono da sole
    def finto(nome, risposta):
        def f(title=None, message=None, **opzioni):
            _stampa(nome, title, message)
            return risposta
        return f
    for nome, risposta in (('showinfo', 'ok'), ('showwarning', 'ok'), ('showerror', 'ok'), ('askquestion', 'yes'),
                           ('askokcancel', True), ('askyesno', True), ('askyesnocancel', True), ('askretrycancel', True)):
        setattr(messagebox, nome, finto(nome, risposta))

    def file_finto(nome, risposta):
        def f(**opzioni):
            _stampa(nome, opzioni.get('title'))
            return risposta(opzioni)
        return f
    filedialog.askopenfilename = file_finto('askopenfilename', lambda o: _nome_file(o))
    filedialog.asksaveasfilename = file_finto('asksaveasfilename', lambda o: _nome_file(o))
    filedialog.askopenfilenames = file_finto('askopenfilenames', lambda o: (_nome_file(o),))
    filedialog.askdirectory = file_finto('askdirectory', lambda o: o.get('initialdir') or '.')

    def apri(o, modo):
        nome = _nome_file(o)
        if 'r' in modo and not os.path.exists(nome):
            return None
        return open(nome, modo, encoding=None if 'b' in modo else 'utf-8')
    filedialog.askopenfile = lambda mode='r', **o: (_stampa('askopenfile', o.get('title')), apri(o, mode))[1]
    filedialog.asksaveasfile = lambda mode='w', **o: (_stampa('asksaveasfile', o.get('title')), apri(o, mode))[1]

    def chiedi(nome, predefinito):
        def f(title=None, prompt=None, **opzioni):
            _stampa(nome, title, prompt)
            return opzioni.get('initialvalue', predefinito)
        return f
    simpledialog.askstring = chiedi('askstring', 'Anna Bianchi')
    simpledialog.askinteger = chiedi('askinteger', 1)
    simpledialog.askfloat = chiedi('askfloat', 1.0)

    def askcolor(color=None, **opzioni):
        _stampa('askcolor', opzioni.get('title'))
        return ((51, 102, 204), '#3366cc')
    colorchooser.askcolor = askcolor


# ─────────────────────────────── PySide6 ───────────────────────────────

def prepara_qt():
    from PySide6 import QtCore, QtGui, QtWidgets

    exec_originale = QtCore.QCoreApplication.exec

    def exec_limitato(*a):
        app = QtCore.QCoreApplication.instance()
        if app is None:
            return 0
        # exit() e non quit(): una finestra può rifiutare quit() (closeEvent ignorato)
        QtCore.QTimer.singleShot(int(LIMITE * 1000), lambda: QtCore.QCoreApplication.exit(0))
        return exec_originale()
    for classe in (QtCore.QCoreApplication, QtGui.QGuiApplication, QtWidgets.QApplication):
        for nome in ('exec', 'exec_'):
            if nome in classe.__dict__:
                setattr(classe, nome, staticmethod(exec_limitato))

    # dialoghi modali: si chiudono da soli con «OK» appena partiti
    dialogo_exec = QtWidgets.QDialog.exec

    def exec_dialogo(self):
        QtCore.QTimer.singleShot(0, self.accept)
        return dialogo_exec(self)
    QtWidgets.QDialog.exec = exec_dialogo
    if 'exec_' in QtWidgets.QDialog.__dict__:
        QtWidgets.QDialog.exec_ = exec_dialogo

    Pulsante = QtWidgets.QMessageBox.StandardButton

    def messaggio_exec(self):
        _stampa('QMessageBox', self.windowTitle(), self.text())
        predefinito = self.defaultButton()
        return int(self.standardButton(predefinito).value) if predefinito else int(Pulsante.Ok.value)
    QtWidgets.QMessageBox.exec = messaggio_exec

    def messaggio(nome, risposta):
        def f(parent=None, title='', text='', *a, **k):
            _stampa(f'QMessageBox.{nome}', title, text)
            return risposta
        return staticmethod(f)
    for nome, risposta in (('information', Pulsante.Ok), ('warning', Pulsante.Ok), ('critical', Pulsante.Ok),
                           ('question', Pulsante.Yes)):
        setattr(QtWidgets.QMessageBox, nome, messaggio(nome, risposta))
    QtWidgets.QMessageBox.about = staticmethod(lambda parent=None, title='', text='': _stampa('QMessageBox.about', title, text))
    QtWidgets.QMessageBox.aboutQt = staticmethod(lambda parent=None, title='': _stampa('QMessageBox.aboutQt', title))

    def file_dialogo(nome, risposta):
        def f(parent=None, caption='', dir='', filter='', *a, **k):
            _stampa(f'QFileDialog.{nome}', caption)
            scelto = os.path.basename(dir) if dir and os.path.splitext(dir)[1] else FILE_PREDEFINITO
            return risposta(scelto, filter.split(';;')[0] if filter else '', dir)
        return staticmethod(f)
    QtWidgets.QFileDialog.getOpenFileName = file_dialogo('getOpenFileName', lambda s, f, d: (s, f))
    QtWidgets.QFileDialog.getSaveFileName = file_dialogo('getSaveFileName', lambda s, f, d: (s, f))
    QtWidgets.QFileDialog.getOpenFileNames = file_dialogo('getOpenFileNames', lambda s, f, d: ([s], f))
    QtWidgets.QFileDialog.getExistingDirectory = file_dialogo('getExistingDirectory', lambda s, f, d: d or '.')

    def input_dialogo(nome, risposta):
        def f(parent=None, title='', label='', *a, **k):
            _stampa(f'QInputDialog.{nome}', title, label)
            return risposta(a, k), True
        return staticmethod(f)
    QtWidgets.QInputDialog.getText = input_dialogo('getText', lambda a, k: k.get('text') or (a[1] if len(a) > 1 and a[1] else 'Anna Bianchi'))
    QtWidgets.QInputDialog.getMultiLineText = input_dialogo('getMultiLineText', lambda a, k: k.get('text') or (a[0] if a else 'Anna Bianchi'))
    QtWidgets.QInputDialog.getInt = input_dialogo('getInt', lambda a, k: k.get('value', a[0] if a else 0))
    QtWidgets.QInputDialog.getDouble = input_dialogo('getDouble', lambda a, k: k.get('value', a[0] if a else 0.0))
    QtWidgets.QInputDialog.getItem = input_dialogo('getItem', lambda a, k: (k.get('items', a[0] if a else ['']) or [''])[k.get('current', a[1] if len(a) > 1 else 0)])

    def colore(*a, **k):
        _stampa('QColorDialog.getColor', k.get('title') or (a[2] if len(a) > 2 else None))
        return QtGui.QColor('#3366cc')
    QtWidgets.QColorDialog.getColor = staticmethod(colore)


# ─────────────────────────────── avvio ───────────────────────────────

def main():
    modi = sys.argv[1].split(',')
    voce = sys.argv[2]
    if 'tk' in modi:
        prepara_tk()
    if 'qt' in modi:
        prepara_qt()
    sys.argv = [voce]
    try:
        runpy.run_path(voce, run_name='__main__')
    except (SystemExit, KeyboardInterrupt):
        raise
    except BaseException as errore:
        # traceback dalla prima riga dell’esempio: senza il preludio e runpy
        import traceback
        tb = errore.__traceback__
        while tb is not None and os.path.basename(tb.tb_frame.f_code.co_filename) != voce:
            tb = tb.tb_next
        traceback.print_exception(type(errore), errore, tb or errore.__traceback__)
        sys.exit(1)


main()
