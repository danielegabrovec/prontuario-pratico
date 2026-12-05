---
argomento: csv
titolo: CSV
intro: Tabelle in testo: separatori, virgolette, RFC 4180 e come leggerle e scriverle.
---

## Il formato CSV {#csv-base}
sintassi: campo,campo,campo
cosa: Un file CSV è una tabella in testo: un record per riga, i campi separati da virgola. La prima riga contiene di solito i nomi delle colonne. La regola scritta è la RFC 4180.
cerca: csv comma separated values tabella righe colonne intestazione rfc 4180 foglio excel
livello: base
prova: doc
vedi: formati.csv-virgolette, formati.csv-separatore

Il CSV non ha tipi: ogni campo è testo, e numeri e date vanno convertiti da chi legge.

```text
nome,cognome,email
Anna,Bianchi,anna@example.com
Marco,Conti,marco@example.com
```

## Campi con virgole o a capo {#csv-virgolette}
sintassi: "campo con , virgola"
cosa: Un campo che contiene il separatore, un a capo o le virgolette va chiuso tra virgolette doppie. Il contenuto tra le virgolette può quindi occupare più righe.
cerca: csv virgolette doppie campo virgola a capo quoting indirizzo racchiudere separatore
livello: base
prova: doc
vedi: formati.csv-apici-doppi

Un parser scritto con `split(',')` sbaglia su questi campi.

```text
nome,indirizzo
Anna Bianchi,"Via Roma 1, Milano"
Marco Conti,"Via
Verdi 2"
```

## Virgolette dentro un campo {#csv-apici-doppi}
sintassi: "testo con ""virgolette"""
cosa: In un campo tra virgolette, una virgoletta doppia si scrive raddoppiata. Non esiste la barra rovesciata come escape.
cerca: csv escape virgolette raddoppiate doppie apici quote carattere dentro campo
livello: medio
prova: doc
vedi: formati.csv-virgolette

Il campo letto da `Ha detto ""ciao""` vale `Ha detto "ciao"`.

```text
nome,frase
Anna,"Ha detto ""ciao"""
```

## Separatore punto e virgola {#csv-separatore}
sintassi: campo;campo;campo
cosa: Nei Paesi dove la virgola è il separatore dei decimali, come l’Italia, Excel salva i CSV con il punto e virgola. Chi legge deve conoscere il separatore: non si può dedurre in sicurezza.
cerca: csv punto e virgola separatore delimiter excel italiano decimali virgola tab tsv
livello: base
prova: doc
vedi: formati.csv-python-leggi, formati.powershell-import

Con la tabulazione come separatore il formato si chiama TSV.

```text
nome;prezzo
Libro;12,50
Quaderno;3,20
```

## Leggere un CSV in Python con DictReader {#csv-python-leggi}
sintassi: csv.DictReader(file, delimiter=';')
cosa: `csv.DictReader` legge ogni riga come dizionario con i nomi della prima riga. `delimiter` cambia il separatore e il modulo gestisce da solo virgolette e campi su più righe.
cerca: python csv dictreader reader delimiter leggere righe dizionario intestazione modulo csv
concetto: formato.csv-leggi
livello: base
prova: esegui
vedi: py.csv-leggi

Con un file apri con `open('file.csv', newline='', encoding='utf-8')`: il parametro `newline=''` è obbligatorio.

```python
import csv
import io

testo = 'nome;indirizzo\nAnna;"Via Roma 1; Milano"\nMarco;Via Verdi 2\n'
for riga in csv.DictReader(io.StringIO(testo), delimiter=';'):
    print(riga['nome'], '|', riga['indirizzo'])
```

```uscita
Anna | Via Roma 1; Milano
Marco | Via Verdi 2
```

## Scrivere un CSV in Python con csv.writer {#csv-python-scrivi}
sintassi: csv.writer(file).writerow(campi)
cosa: `csv.writer` mette le virgolette solo dove servono: se un campo contiene il separatore, le virgolette o un a capo. `writerow` scrive una riga, `writerows` molte.
cerca: python csv writer writerow writerows scrivere virgolette quoting dictwriter file esportare
concetto: formato.csv-scrivi
livello: base
prova: esegui
vedi: py.csv-scrivi

Per Excel scrivi il file con `encoding='utf-8-sig'`, che aggiunge il BOM e fa riconoscere gli accenti.

```python
import csv
import sys

scrittore = csv.writer(sys.stdout, lineterminator='\n')
scrittore.writerow(['nome', 'indirizzo'])
scrittore.writerow(['Anna', 'Via Roma 1, Milano'])
scrittore.writerow(['Marco', 'dice "ciao"'])
```

```uscita
nome,indirizzo
Anna,"Via Roma 1, Milano"
Marco,"dice ""ciao"""
```

## Leggere un CSV a mano in JavaScript {#js-a-mano}
sintassi: riga.split(',') non basta
cosa: `split(',')` rompe i campi con virgole dentro le virgolette. Serve un piccolo lettore che tenga conto di quando si è dentro le virgolette; per file veri usa una libreria.
cerca: javascript csv parse split virgola virgolette manuale campo trappola parser a mano
livello: avanzato
prova: esegui
vedi: node.csv-leggi

Questo lettore non gestisce i campi su più righe, che richiedono di leggere l’intero testo.

```js
const analizza = (riga) => {
  const campi = ['']
  let dentro = false
  for (let i = 0; i < riga.length; i++) {
    const c = riga[i]
    if (c === '"' && dentro && riga[i + 1] === '"') campi[campi.length - 1] += riga[i++]
    else if (c === '"') dentro = !dentro
    else if (c === ',' && !dentro) campi.push('')
    else campi[campi.length - 1] += c
  }
  return campi
}
const riga = 'Anna,"Via Roma 1, Milano",31'
console.log(riga.split(','))
console.log(analizza(riga))
```

```uscita
[ 'Anna', '"Via Roma 1', ' Milano"', '31' ]
[ 'Anna', 'Via Roma 1, Milano', '31' ]
```

## PowerShell: Import-Csv con separatore {#powershell-import}
sintassi: Import-Csv -Path file.csv -Delimiter ';'
cosa: `Import-Csv` legge un file CSV e restituisce un oggetto per riga, con una proprietà per colonna. `-Delimiter` indica il separatore. I valori sono sempre testo: converti con `[int]`.
cerca: powershell import-csv delimiter convertfrom-csv oggetti proprietà colonne where-object leggere csv
livello: base
prova: esegui
vedi: ps.importa-csv

```powershell
@('nome;eta', 'Anna;31', 'Marco;25') | Set-Content contatti.csv
$contatti = Import-Csv -Path contatti.csv -Delimiter ';'
$contatti.nome
$contatti | Where-Object { [int]$_.eta -gt 30 } | Select-Object -ExpandProperty nome
```

```uscita
Anna
Marco
Anna
```
