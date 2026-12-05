---
argomento: py-openpyxl-base
titolo: Python openpyxl: leggere e scrivere
intro: openpyxl legge e scrive i file .xlsx, anche già esistenti. Si installa con `pip install openpyxl`. Non calcola le formule e non apre i vecchi .xls.
---

## Aprire un file Excel {#py-openpyxl-apri}
sintassi: openpyxl.load_workbook(percorso, data_only=False, read_only=False)
cosa: `load_workbook` apre un `.xlsx` e restituisce la cartella di lavoro. `sheetnames` elenca i fogli e `active` è il foglio attivo, quello che Excel mostra all’apertura.
cerca: openpyxl load_workbook aprire xlsx leggere excel workbook sheetnames active pip install
concetto: foglio.xlsx-leggi
livello: base
vedi: excel.go-excelize-apri, excel.cs-closedxml-apri, pandas.excel-nomi-fogli

```python
import openpyxl

wb = openpyxl.load_workbook('rubrica.xlsx')
print(wb.sheetnames)
print(wb.active.title)
```

```uscita
['Contatti', 'Chiamate']
Contatti
```

## Scegliere un foglio e conoscerne la dimensione {#py-openpyxl-fogli}
sintassi: wb['Nome'] · ws.dimensions · ws.max_row · ws.max_column
cosa: Un foglio si prende per nome come in un dizionario. `dimensions` dà l’intervallo occupato (`A1:I9`) e `max_row` e `max_column` l’ultima riga e colonna.
cerca: openpyxl worksheet foglio per nome dimensions max_row max_column dimensione intervallo usato
concetto: foglio.xlsx-fogli
livello: base

```python
import openpyxl

wb = openpyxl.load_workbook('rubrica.xlsx')
ws = wb['Contatti']
print(ws.title, ws.dimensions, ws.max_row, ws.max_column)
for foglio in wb:
    print(foglio.title, foglio.max_row)
```

```uscita
Contatti A1:I9 9 9
Contatti 9
Chiamate 9
```

## Leggere il valore di una cella {#py-openpyxl-cella}
sintassi: ws['B2'].value · ws.cell(row=2, column=2).value
cosa: Una cella si indica con le coordinate di Excel (`'B2'`) oppure con riga e colonna numerate da 1. Una cella vuota restituisce `None`.
cerca: openpyxl cella value coordinate ws.cell row column leggere valore cell None vuota
concetto: foglio.xlsx-cella
livello: base

```python
import openpyxl

ws = openpyxl.load_workbook('rubrica.xlsx')['Contatti']
print(ws['B2'].value, ws.cell(row=2, column=3).value)
print(ws['F6'].value, ws['E9'].value)
```

```uscita
Anna Bianchi
None None
```

## Scorrere le righe di un foglio {#py-openpyxl-righe}
sintassi: ws.iter_rows(min_row, max_row, min_col, max_col, values_only=True)
cosa: `iter_rows` restituisce una tupla per riga. Con `values_only=True` ottieni i valori invece degli oggetti cella; con `min_row=2` salti l’intestazione.
cerca: openpyxl iter_rows values_only righe ciclo scorrere min_row max_col tuple
concetto: foglio.xlsx-righe
livello: base

```python
import openpyxl

ws = openpyxl.load_workbook('rubrica.xlsx')['Contatti']
righe = list(ws.iter_rows(min_row=2, max_col=3, values_only=True))
print(len(righe))
print(righe[:2])
```

```uscita
8
[(1, 'Anna', 'Bianchi'), (2, 'Marco', 'Conti')]
```

## Leggere le righe come dizionari {#py-openpyxl-dizionari}
sintassi: intestazione, *righe = ws.values · dict(zip(intestazione, riga))
cosa: `ws.values` restituisce tutte le righe come tuple di valori. La prima è l’intestazione: abbinala ai valori con `zip` per avere un dizionario per riga.
cerca: openpyxl dizionari righe intestazione zip ws.values record colonne nomi lista dict
concetto: foglio.xlsx-record
livello: base
vedi: pandas.excel-leggi

```python
import openpyxl

ws = openpyxl.load_workbook('rubrica.xlsx')['Contatti']
intestazione, *righe = ws.values
contatti = [dict(zip(intestazione, riga)) for riga in righe]
print(len(contatti), contatti[0]['nome'], contatti[4]['citta'])
```

```uscita
8 Anna None
```

## Leggere una colonna intera {#py-openpyxl-colonna}
sintassi: ws.iter_cols(min_col, max_col, min_row, values_only=True) · ws['B']
cosa: `iter_cols` scorre per colonne: con `min_col=max_col` ottieni una sola tupla con tutti i valori di quella colonna. `ws['B']` dà invece le celle, intestazione compresa.
cerca: openpyxl iter_cols colonna intera valori lista colonna B tupla leggere colonna
livello: base

```python
import openpyxl

ws = openpyxl.load_workbook('rubrica.xlsx')['Contatti']
nomi = next(ws.iter_cols(min_col=2, max_col=2, min_row=2, values_only=True))
print(nomi[:3])
print([c.value for c in ws['B']][:2])
```

```uscita
('Anna', 'Marco', 'Giulia')
['nome', 'Anna']
```

## Leggere un intervallo di celle {#py-openpyxl-intervallo}
sintassi: ws['B2:C3'] · ws['A1:A5']
cosa: Una sezione tra due coordinate restituisce una tupla di righe, ognuna con le sue celle. Per ogni cella leggi `.value`, `.row` e `.column`.
cerca: openpyxl intervallo range celle B2:C3 sezione rettangolo coordinate slicing
livello: base

```python
import openpyxl

ws = openpyxl.load_workbook('rubrica.xlsx')['Contatti']
for riga in ws['B2:C3']:
    print([c.value for c in riga])
```

```uscita
['Anna', 'Bianchi']
['Marco', 'Conti']
```

## Cercare un valore nel foglio {#py-openpyxl-cerca}
sintassi: for riga in ws.iter_rows(): for cella in riga: if cella.value == … → cella.coordinate
cosa: Non esiste una funzione di ricerca: si scorrono le celle e si confrontano i valori. `coordinate` restituisce l’indirizzo come lo scrive Excel.
cerca: openpyxl cercare valore cella find coordinate trovare testo foglio ciclo
concetto: foglio.xlsx-cerca
livello: medio

```python
import openpyxl

ws = openpyxl.load_workbook('rubrica.xlsx')['Contatti']
for riga in ws.iter_rows():
    for cella in riga:
        if cella.value == 'Luca':
            print(cella.coordinate, cella.row, cella.column)
```

```uscita
B5 5 2
```

## Sommare una colonna in Python {#py-openpyxl-somma}
sintassi: sum(riga[3] for riga in ws.iter_rows(min_row=2, max_row=8, values_only=True))
cosa: openpyxl non calcola nulla: i totali si fanno in Python sui valori letti. Limita le righe per escludere la riga con la formula.
cerca: openpyxl somma colonna sum totale calcolare valori minuti chiamate aggregare
livello: base
vedi: excel.py-openpyxl-formule-valori

```python
import openpyxl

ws = openpyxl.load_workbook('rubrica.xlsx')['Chiamate']
minuti = [riga[3] for riga in ws.iter_rows(min_row=2, max_row=8, values_only=True)]
print(sum(minuti), max(minuti))
```

```uscita
78 25
```

## Leggere il risultato delle formule {#py-openpyxl-formule-valori}
sintassi: load_workbook(file, data_only=True)
cosa: Per impostazione predefinita una cella con formula restituisce il testo della formula. Con `data_only=True` ottieni l’ultimo valore calcolato da Excel e salvato nel file.
cerca: openpyxl data_only formula valore calcolato cache cached value None formula risultato
concetto: foglio.formula-valore
livello: medio
vedi: excel.trappole-formule-non-calcolate, pandas.excel-formule

Se il file è stato creato da un programma e mai aperto in Excel, il valore salvato manca e ottieni `None`.

```python
import openpyxl

formula = openpyxl.load_workbook('rubrica.xlsx')['Chiamate']
valore = openpyxl.load_workbook('rubrica.xlsx', data_only=True)['Chiamate']
print(formula['D9'].value, valore['D9'].value)
```

```uscita
=SUM(D2:D8) 78
```

## Leggere il valore di una cella unita {#py-openpyxl-unite-leggi}
sintassi: ws.merged_cells.ranges · ws.cell(intervallo.min_row, intervallo.min_col).value
cosa: In un intervallo unito il valore sta solo nella cella in alto a sinistra: le altre sono `MergedCell` e restituiscono `None`. Per avere il valore su ogni cella, leggi quella d’angolo.
cerca: openpyxl merged_cells MergedCell celle unite valore None leggere intervallo unito titolo centrato
concetto: foglio.unite-leggi
livello: medio
vedi: excel.py-openpyxl-unisci

```python
import openpyxl

wb = openpyxl.Workbook()
ws = wb.active
ws['A1'] = 'Rubrica'
ws.merge_cells('A1:C1')
print(ws['A1'].value, ws['B1'].value, type(ws['B1']).__name__)
for intervallo in ws.merged_cells.ranges:
    print(intervallo, ws.cell(intervallo.min_row, intervallo.min_col).value)
```

```uscita
Rubrica None MergedCell
A1:C1 Rubrica
```

## Leggere una data {#py-openpyxl-leggi-data}
sintassi: cella.value (datetime) · cella.is_date · cella.number_format
cosa: Excel salva le date come numeri; openpyxl le restituisce come `datetime` quando il formato della cella è una data. Se il formato è sbagliato ottieni invece un numero.
cerca: openpyxl data datetime is_date number_format leggere data cella seriale numero giorni
concetto: foglio.xlsx-data-leggi
livello: base
vedi: excel.trappole-date-seriali

```python
import openpyxl

ws = openpyxl.load_workbook('rubrica.xlsx')['Contatti']
nato = ws['I2'].value
print(nato, type(nato).__name__)
print(ws['I2'].number_format, ws['I2'].is_date)
```

```uscita
1990-05-12 00:00:00 datetime
yyyy-mm-dd True
```

## Creare un file Excel nuovo {#py-openpyxl-nuovo}
sintassi: wb = openpyxl.Workbook() · ws['A1'] = valore · wb.save(percorso)
cosa: `Workbook()` crea una cartella con un foglio. Assegni i valori alle celle e salvi con `save`. Il nome del foglio si cambia con `ws.title`.
cerca: openpyxl Workbook nuovo creare xlsx save scrivere cella title salvare file
concetto: foglio.xlsx-scrivi
livello: base

```python
import openpyxl

wb = openpyxl.Workbook()
ws = wb.active
ws.title = 'Contatti'
ws['A1'] = 'nome'
ws['B1'] = 'citta'
ws.cell(row=2, column=1, value='Anna')
ws['B2'] = 'Roma'
wb.save('nuovo.xlsx')
print(openpyxl.load_workbook('nuovo.xlsx')['Contatti']['B2'].value)
```

```uscita
Roma
```

## Aggiungere righe in fondo {#py-openpyxl-append}
sintassi: ws.append(lista | dizionario)
cosa: `append` scrive una riga dopo l’ultima occupata. Accetta una lista (dalla colonna A), una tupla o un dizionario con le lettere di colonna come chiavi.
cerca: openpyxl append aggiungere riga in fondo lista dizionario scrivere righe max_row
concetto: foglio.xlsx-aggiungi-riga
livello: base

```python
import openpyxl

wb = openpyxl.Workbook()
ws = wb.active
ws.append(['nome', 'citta', 'preferito'])
ws.append(['Anna', 'Roma', True])
ws.append({'A': 'Marco', 'C': False})
print(ws.max_row, [c.value for c in ws[3]])
```

```uscita
3 ['Marco', None, False]
```

## Aggiungere, copiare ed eliminare fogli {#py-openpyxl-fogli-gestione}
sintassi: wb.create_sheet(titolo, indice) · wb.copy_worksheet(ws) · del wb[titolo] · wb.move_sheet(ws, offset)
cosa: `create_sheet` aggiunge un foglio (in fondo o nella posizione indicata); `copy_worksheet` duplica un foglio della stessa cartella. Con `del` lo elimini.
cerca: openpyxl create_sheet copy_worksheet del foglio eliminare copiare spostare move_sheet rinominare
concetto: foglio.xlsx-aggiungi-foglio
livello: base

`copy_worksheet` copia solo dentro la stessa cartella di lavoro.

```python
import openpyxl

wb = openpyxl.load_workbook('rubrica.xlsx')
wb.create_sheet('Appunti', 0)
copia = wb.copy_worksheet(wb['Contatti'])
copia.title = 'Copia'
del wb['Chiamate']
print(wb.sheetnames)
```

```uscita
['Appunti', 'Contatti', 'Copia']
```

## Modificare un file esistente {#py-openpyxl-modifica}
sintassi: wb = load_workbook(file) · cella.value = nuovo · wb.save(altro_nome)
cosa: Apri il file, cambia le celle e salva. Salvando con un altro nome conservi l’originale. Grafici e immagini dell’originale possono andare persi: prova sempre su una copia.
cerca: openpyxl modificare file esistente aggiornare celle load_workbook save sovrascrivere modifica
concetto: foglio.xlsx-modifica
livello: base

Se il file è aperto in Excel, il salvataggio sullo stesso nome fallisce con `PermissionError`.

```python
import openpyxl

wb = openpyxl.load_workbook('rubrica.xlsx')
ws = wb['Contatti']
for riga in ws.iter_rows(min_row=2):
    if riga[5].value == 'Roma':
        riga[5].value = 'Roma (RM)'
wb.save('rubrica-modificata.xlsx')
nuovo = openpyxl.load_workbook('rubrica-modificata.xlsx')['Contatti']
print(nuovo['F2'].value, nuovo['F9'].value)
```

```uscita
Roma (RM) Roma (RM)
```

## Inserire ed eliminare righe e colonne {#py-openpyxl-inserisci-righe}
sintassi: ws.insert_rows(indice, quante) · ws.delete_rows(indice, quante) · ws.insert_cols(…)
cosa: Sposta i valori verso il basso o a sinistra. Le formule e gli intervalli che li citano non vengono aggiornati: openpyxl non li ricalcola.
cerca: openpyxl insert_rows delete_rows insert_cols delete_cols inserire eliminare righe colonne spostare
livello: medio

```python
import openpyxl

wb = openpyxl.Workbook()
ws = wb.active
for n in range(1, 6):
    ws.append([n])
ws.insert_rows(2)
ws.delete_rows(5, 2)
print([riga[0] for riga in ws.values])
```

```uscita
[1, None, 2, 3]
```

## Scrivere una data {#py-openpyxl-scrivi-data}
sintassi: ws['A1'] = date(…) · ws['A1'].number_format = 'dd/mm/yyyy'
cosa: Assegna un oggetto `date` o `datetime`: openpyxl lo salva come numero seriale. Il formato con cui Excel lo mostra si imposta con `number_format`, in codici inglesi (`dd/mm/yyyy`).
cerca: openpyxl scrivere data date datetime number_format dd/mm/yyyy formato data excel cella
concetto: foglio.xlsx-data
livello: base
vedi: excel.trappole-date-seriali

```python
from datetime import date

import openpyxl

wb = openpyxl.Workbook()
ws = wb.active
ws['A1'] = date(2027, 5, 3)
ws['A1'].number_format = 'dd/mm/yyyy'
wb.save('date.xlsx')
cella = openpyxl.load_workbook('date.xlsx').active['A1']
print(cella.value, cella.number_format)
```

```uscita
2027-05-03 00:00:00 dd/mm/yyyy
```

## Leggere l’ultima riga con dati {#py-openpyxl-ultima-riga}
sintassi: max(c.row for c in ws['A'] if c.value is not None)
cosa: `max_row` conta anche le righe che hanno solo uno stile: un foglio con tre dati e una cella formattata più in basso dichiara molte righe. Cerca l’ultima cella con un valore.
cerca: openpyxl max_row ultima riga righe vuote conteggio sbagliato ultima cella dati formattate
livello: medio

```python
import openpyxl

wb = openpyxl.Workbook()
ws = wb.active
for n in range(3):
    ws.append([n])
ws['A10'].number_format = '0.00'
print(ws.max_row, max(c.row for c in ws['A'] if c.value is not None))
```

```uscita
10 3
```

## Leggere un file grande in sola lettura {#py-openpyxl-sola-lettura}
sintassi: load_workbook(file, read_only=True) · wb.close()
cosa: Con `read_only=True` le righe arrivano a flusso e la memoria resta bassa. Si legge solo con `iter_rows` e `values`, non si scrive e il file va chiuso con `close()`.
cerca: openpyxl read_only file grandi memoria streaming veloce close iter_rows ReadOnlyWorksheet
concetto: foglio.xlsx-flusso
livello: avanzato

```python
import openpyxl

wb = openpyxl.load_workbook('rubrica.xlsx', read_only=True)
ws = wb['Contatti']
righe = sum(1 for _ in ws.iter_rows(min_row=2, values_only=True))
wb.close()
print(righe)
```

```uscita
8
```

## Scrivere un file grande in sola scrittura {#py-openpyxl-solo-scrittura}
sintassi: openpyxl.Workbook(write_only=True) · wb.create_sheet(titolo) · ws.append(riga)
cosa: In modalità `write_only` le righe vanno su disco man mano: si usa solo `append`, e non si può rileggere né modificare il foglio. Serve per decine di migliaia di righe.
cerca: openpyxl write_only scrivere file grandi memoria append streaming veloce righe molte
concetto: foglio.xlsx-scrivi-flusso
livello: avanzato

```python
import openpyxl

wb = openpyxl.Workbook(write_only=True)
ws = wb.create_sheet('Numeri')
ws.append(['n', 'quadrato'])
for n in range(1, 1001):
    ws.append([n, n * n])
wb.save('grande.xlsx')
ws = openpyxl.load_workbook('grande.xlsx', read_only=True)['Numeri']
print(sum(1 for _ in ws.iter_rows()))
```

```uscita
1001
```

## Impostare autore e titolo del documento {#py-openpyxl-proprieta}
sintassi: wb.properties.creator · wb.properties.title · wb.properties.subject
cosa: Le proprietà del documento (autore, titolo, oggetto, parole chiave) si leggono e si scrivono con `wb.properties`. Excel le mostra in File, Informazioni.
cerca: openpyxl properties creator title autore titolo metadati proprietà documento subject
livello: medio

```python
import openpyxl

wb = openpyxl.Workbook()
wb.properties.creator = 'Prontuario Pratico'
wb.properties.title = 'Rubrica'
wb.save('proprieta.xlsx')
p = openpyxl.load_workbook('proprieta.xlsx').properties
print(p.creator, p.title)
```

```uscita
Prontuario Pratico Rubrica
```
