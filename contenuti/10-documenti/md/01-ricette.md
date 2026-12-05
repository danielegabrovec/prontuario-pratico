---
argomento: ricette
titolo: Ricette: dal Markdown ai contatti
intro: Tre compiti completi che uniscono più formati: una nota Markdown in pagina HTML, la rubrica CSV in un file vCard, un contatto in un codice QR. Le voci singole per ogni linguaggio sono negli altri file.
---

## Convertire una nota Markdown in una pagina HTML {#r-nota-in-pagina}
tipo: ricetta
cosa: Dalla nota con front matter alla pagina completa: titolo e autore dall’intestazione, corpo convertito con tabelle e codice, tutto dentro un modello HTML e salvato in un file.
cerca: nota markdown pagina html sito statico template front matter converti file
livello: medio
vedi: md.py-markdown-file, md.py-front-matter-meta, md.js-matter-leggi

### 1. Leggere la nota e il front matter
cosa: L’estensione `meta` toglie l’intestazione dal testo e la mette in `Meta`: i valori sono liste, si prende il primo.

```python
md = markdown.Markdown(extensions=['meta', 'tables', 'fenced_code', 'toc'])
corpo = md.convert(Path('nota.md').read_text(encoding='utf-8'))
titolo = html.escape(md.Meta['titolo'][0])
```

### 2. Mettere il corpo in un modello di pagina
cosa: Il Markdown dà un frammento: titolo e autore si inseriscono nel modello. I testi che vengono dall’intestazione passano da `html.escape`.

```python
pagina = f'<html lang="it"><head><title>{titolo}</title></head><body>{corpo}</body></html>'
```

### 3. Salvare e controllare
cosa: Si scrive il file e si controlla che titoli e tabella ci siano.

```python
Path('nota.html').write_text(pagina, encoding='utf-8')
print(pagina.count('<h2'), '<table>' in pagina)
```

### Completo

```python
import html
from pathlib import Path

import markdown

md = markdown.Markdown(extensions=['meta', 'tables', 'fenced_code', 'toc'])
corpo = md.convert(Path('nota.md').read_text(encoding='utf-8'))
titolo = html.escape(md.Meta['titolo'][0])
autore = html.escape(md.Meta['autore'][0])
pagina = f'''<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <title>{titolo}</title>
</head>
<body>
  <p class="autore">Di {autore}</p>
{corpo}
</body>
</html>
'''
Path('nota.html').write_text(pagina, encoding='utf-8')
print(titolo, '|', autore)
print(pagina.count('<h2'), '<table>' in pagina, 'language-python' in pagina)
```

```uscita
Nota di prova | Anna Bianchi
3 True True
```

## Convertire la rubrica CSV in un file vCard {#r-rubrica-vcard}
tipo: ricetta
cosa: Ogni riga di `rubrica.csv` diventa una scheda vCard con nome, telefono, email, gruppo e data di nascita. I campi vuoti non si scrivono. Il file si importa in telefono o programma di posta.
cerca: csv vcf vcard rubrica esportare contatti importare telefono outlook google contatti convertire
livello: medio
vedi: md.py-vcf-crea, md.py-vcf-leggi

### 1. Leggere la rubrica CSV
cosa: `DictReader` dà ogni riga come dizionario con le colonne dell’intestazione. Un campo mancante è una stringa vuota.

```python
with open('rubrica.csv', encoding='utf-8', newline='') as f:
    contatti = list(csv.DictReader(f))
```

### 2. Creare la scheda con i campi obbligatori
cosa: Il nome (`n`) e il nome completo (`fn`) sono obbligatori in ogni vCard; il telefono ha il tipo `CELL`.

```python
scheda = vobject.vCard()
scheda.add('n').value = vobject.vcard.Name(family=c['cognome'], given=c['nome'])
scheda.add('fn').value = f"{c['nome']} {c['cognome']}"
```

### 3. Aggiungere solo i campi presenti
cosa: Email, gruppo e data di nascita possono mancare: si aggiungono solo se il campo non è vuoto.

```python
if c['email']:
    scheda.add('email').value = c['email']
```

### Completo

```python
import csv

import vobject

with open('rubrica.csv', encoding='utf-8', newline='') as f:
    contatti = list(csv.DictReader(f))

schede = []
for c in contatti:
    scheda = vobject.vCard()
    scheda.add('n').value = vobject.vcard.Name(family=c['cognome'], given=c['nome'])
    scheda.add('fn').value = f"{c['nome']} {c['cognome']}"
    telefono = scheda.add('tel')
    telefono.value = c['telefono']
    telefono.type_param = 'CELL'
    if c['email']:
        scheda.add('email').value = c['email']
    if c['gruppo']:
        scheda.add('categories').value = [c['gruppo']]
    if c['nato']:
        scheda.add('bday').value = c['nato']
    schede.append(scheda.serialize())

with open('rubrica.vcf', 'w', encoding='utf-8', newline='') as f:
    f.write(''.join(schede))

with open('rubrica.vcf', encoding='utf-8') as f:
    lette = list(vobject.readComponents(f.read()))
print(len(lette), lette[0].fn.value, lette[-1].fn.value, hasattr(lette[-1], 'email'))
```

```uscita
8 Anna Bianchi Davide Marini False
```

## Creare il codice QR di un contatto {#r-qr-contatto}
tipo: ricetta
cosa: Un codice QR con dentro una scheda vCard: chi lo inquadra con il telefono può salvare il contatto. Si costruisce la scheda, si trasforma in testo e si passa a `qrcode`.
cerca: qr contatto vcard biglietto da visita scansione telefono salvare rubrica codice stampa
livello: medio
vedi: md.py-qr-png, md.py-vcf-crea

### 1. Costruire la scheda
cosa: Meno campi ci sono, più il codice resta semplice da leggere: nome, telefono ed email bastano.

```python
scheda = vobject.vCard()
scheda.add('n').value = vobject.vcard.Name(family='Bianchi', given='Anna')
scheda.add('fn').value = 'Anna Bianchi'
```

### 2. Trasformarla in testo e in codice
cosa: `serialize` dà il testo della vCard; `qrcode.make` lo mette nel codice.

```python
testo = scheda.serialize()
immagine = qrcode.make(testo)
```

### Completo

```python
import qrcode
import vobject

scheda = vobject.vCard()
scheda.add('n').value = vobject.vcard.Name(family='Bianchi', given='Anna')
scheda.add('fn').value = 'Anna Bianchi'
scheda.add('tel').value = '333 000 0101'
scheda.add('email').value = 'anna@example.com'
testo = scheda.serialize()

immagine = qrcode.make(testo)
immagine.save('qr-anna.png')
print(testo.splitlines()[0], testo.count('\n') + 1, immagine.size[0] == immagine.size[1])
```

```uscita
BEGIN:VCARD 8 True
```
