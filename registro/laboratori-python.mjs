// Simboli propri dei controlli, con i nomi completi presenti negli indici.
const famiglie=[
  ['tkinter.ttk.Entry.get','QtWidgets.QLineEdit.text','QtQuick.Controls.TextField.text'],
  ['tkinter.StringVar.trace_add','QtWidgets.QLineEdit.textChanged','QtQuick.Controls.TextField.textChanged'],
  ['tkinter.ttk.Button.invoke','QtWidgets.QAbstractButton.clicked','QtQuick.Controls.Button.clicked'],
  ['tkinter.Listbox.insert','QtWidgets.QListWidget.addItems','QtQuick.ListView.model'],
  ['tkinter.ttk.Checkbutton.invoke','QtWidgets.QAbstractButton.isChecked','QtQuick.Controls.CheckBox.checked'],
  ['tkinter.ttk.Combobox.get','QtWidgets.QComboBox.currentText','QtQuick.Controls.ComboBox.currentText'],
  ['tkinter.ttk.Scale.get','QtWidgets.QAbstractSlider.value','QtQuick.Controls.Slider.value'],
  ['tkinter.Text.get','QtWidgets.QPlainTextEdit.toPlainText','QtQuick.Controls.TextArea.text']
]
const operazioni=[
  'saluto testo svuota intero decimale data ora codice intervallo obbligatori soglia cerca-id annulla sql-inserisci sql-leggi sql-modifica sql-riapri',
  'lunghezza parole filtro',
  'contatore alterna sql-rollback',
  'aggiungi rimuovi ordina pagine unici raggruppa sql-elenco sql-ricerca',
  'spunta sql-elimina',
  'menu riepilogo ripeti identita',
  'scala percentuale',
  'multiriga'
]
export const legamiPython={}
for(const [i,riga] of operazioni.entries()){
  for(const k of riga.split(' ')){
    for(const [cat,via] of Object.entries({tkinter:0,pyside:1,pyqt:1,qml:2})){
      legamiPython[cat+'.lab-'+k]=famiglie[i][via]
    }
  }
}
for(const [k,n] of Object.entries({esempio:'FastAPI.get',stato:'FastAPI.get',filtro:'FastAPI.get',
  limite:'Query',percorso:'Path',alias:'Query',header:'Header',router:'APIRouter',
  crea:'FastAPI.post',vincolo:'FastAPI.post',output:'FastAPI.get',errore:'HTTPException',
  dipendenza:'Depends',aggiorna:'FastAPI.patch',sostituisci:'FastAPI.put',elimina:'FastAPI.delete',conflitto:'HTTPException',pagine:'Query',sqlite:'HTTPException',schema:'FastAPI.openapi'})){
  legamiPython['fastapi.'+k]='fastapi.'+n
}
for(const k of ['saluto','rotta','parametri','modello','scelta','elenco','handler','codifica','validazione','cerca']){
  legamiPython['razor.'+k]='Microsoft.AspNetCore.Mvc.RazorPages.PageModel'+(k==='validazione'?'.ModelState':'')
}
