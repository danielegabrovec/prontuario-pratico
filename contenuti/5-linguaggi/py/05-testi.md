---
argomento: testi
titolo: Testi (stringhe)
intro: Creare, formattare, cercare e trasformare i testi con le f-string e i metodi di str, più html.escape per l’HTML.
---

## Capire che le stringhe non si modificano {#str-immutabile}
sintassi: nuovo = vecchio[:i] + nuovo_pezzo + vecchio[i + 1:]
cosa: Una `str` è immutabile: non puoi cambiare un carattere sul posto, ma puoi costruire un testo nuovo e riassegnarlo.
cerca: immutabile immutable TypeError item assignment modificare carattere stringa
livello: base

Tutti i metodi come `upper()` o `replace()` restituiscono un testo nuovo e lasciano intatto l’originale.

```python
nome = 'Anna'
try:
    nome[0] = 'E'
except TypeError as errore:
    print(errore)
nome = 'E' + nome[1:]
print(nome)
```

```uscita
'str' object does not support item assignment
Enna
```

## Inserire valori in un testo con le f-string {#str-fstring}
sintassi: f'testo {espressione}'
cosa: Una stringa che inizia con `f` calcola le espressioni tra graffe e le inserisce nel testo.
cerca: f-string interpolazione template formattare variabili stringa format literal stampare variabile
concetto: testo.interpola
livello: base
vedi: py.fstring-debug

Dentro le graffe va qualunque espressione: calcoli, chiamate di funzione, accesso a dizionari.

```python
nome, eta = 'Anna', 34
print(f'{nome} ha {eta} anni')
print(f'Tra un anno: {eta + 1}')
```

```uscita
Anna ha 34 anni
Tra un anno: 35
```

## Formattare i decimali con {:.2f} {#fstring-decimali}
sintassi: f'{valore:.Nf}'
cosa: Dopo i due punti si scrive il formato: `.2f` mostra due cifre decimali, arrotondando.
cerca: decimali arrotondare virgola mobile precisione float formato 2 cifre prezzo due cifre
livello: base

```python
prezzo = 9.5
print(f'{prezzo:.2f}')
print(f'{3.14159:.3f}', f'{2 / 3:.1f}')
```

```uscita
9.50
3.142 0.7
```

## Allineare e riempire un testo {#fstring-allinea}
sintassi: f'{valore:<larghezza} · {valore:>larghezza} · {valore:^larghezza}'
cosa: `<` allinea a sinistra, `>` a destra, `^` al centro in una larghezza fissa; un carattere prima del segno fa da riempimento.
cerca: allineamento larghezza colonne padding tabella formato riempire zeri incolonnare
livello: base

```python
nome = 'Anna'
print(f'[{nome:<8}] [{nome:>8}] [{nome:^8}]')
print(f'{7:03d}', f'{nome:*^10}')
```

```uscita
[Anna    ] [    Anna] [  Anna  ]
007 ***Anna***
```

## Separare le migliaia e scrivere le percentuali {#fstring-migliaia}
sintassi: f'{n:,}' · f'{n:_}' · f'{x:.1%}'
cosa: `,` e `_` inseriscono il separatore delle migliaia; `%` moltiplica per 100 e aggiunge il simbolo.
cerca: migliaia separatore percentuale formato numero grande virgola underscore punto
livello: medio
vedi: py.ricetta-euro-italiano

Il separatore `,` è sempre quello inglese. Per l’uso italiano guarda la ricetta sull’importo in euro.

```python
print(f'{1234567:,}')
print(f'{1234567:_}')
print(f'{0.256:.1%}')
```

```uscita
1,234,567
1_234_567
25.6%
```

## Usare il segno = in una f-string {#fstring-debug}
sintassi: f'{espressione=}'
cosa: Con `=` dopo l’espressione la f-string stampa il testo dell’espressione, un uguale e il suo valore; dopo l’`=` si può aggiungere un formato come `:.1f`.
cerca: f-string uguale espressione nome valore stampa formato = spazi specificatore
livello: medio
da: Python 3.8
vedi: py.str-fstring, py.debug-fstring-uguale

Per usarlo come tecnica di debug guarda la voce collegata; qui conta la sintassi: gli spazi attorno all’`=` si conservano.

```python
x = 42
prezzo = 9.456
print(f'{x=}')
print(f'{x * 2 = }')
print(f'{prezzo=:.1f}')
```

```uscita
x=42
x * 2 = 84
prezzo=9.5
```

## Formattare con str.format {#str-format}
sintassi: 'testo {} {nome}'.format(valori, nome=valore)
cosa: Le graffe si riempiono per posizione, per indice o per nome; è il modo di formattare usato prima delle f-string.
cerca: format stringa segnaposto posizionali nominati vecchio metodo placeholder
livello: base
vedi: py.str-fstring

Serve ancora quando il modello è dato in un testo preso da un file o da una variabile.

```python
print('{} ha {} anni'.format('Anna', 34))
print('{1} {0}'.format('mondo', 'Ciao'))
print('{nome}: {voto:.1f}'.format(nome='Anna', voto=8.5))
```

```uscita
Anna ha 34 anni
Ciao mondo
Anna: 8.5
```

## Riempire un modello con un dizionario {#str-format-map}
sintassi: modello.format_map(dizionario)
cosa: Riempie i segnaposto con le chiavi di un dizionario, senza dover scrivere `**dizionario` nella chiamata.
cerca: format_map dizionario modello segnaposto template chiavi nome campo
livello: medio

Una chiave mancante solleva `KeyError`.

```python
dati = {'nome': 'Anna', 'citta': 'Roma'}
modello = '{nome} abita a {citta}'
print(modello.format_map(dati))
```

```uscita
Anna abita a Roma
```

## Usare un modello con string.Template {#str-template}
sintassi: Template('Ciao $nome').substitute(nome=valore)
cosa: Un modello semplice con segnaposto `$nome`, adatto a testi scritti da altri: `safe_substitute` lascia intatti i segnaposto mancanti.
cerca: Template string substitute safe_substitute dollaro segnaposto modello utente
livello: medio

```python
from string import Template

modello = Template('Ciao $nome, il tuo codice è $codice')
print(modello.substitute(nome='Anna', codice=1234))
print(modello.safe_substitute(nome='Marco'))
```

```uscita
Ciao Anna, il tuo codice è 1234
Ciao Marco, il tuo codice è $codice
```

## Unire due testi {#str-concatena}
sintassi: a + b · a * n
cosa: `+` concatena due testi, `*` ripete un testo; non si possono sommare testo e numero senza convertire.
cerca: concatenare unire accodare stringhe plus ripetere moltiplicare testo
concetto: testo.concatena
livello: base

```python
nome = 'Anna' + ' ' + 'Bianchi'
print(nome)
print('-' * 10)
```

```uscita
Anna Bianchi
----------
```

## Contare i caratteri di un testo {#str-len}
sintassi: len(testo)
cosa: Restituisce il numero di caratteri Unicode, spazi compresi, non il numero di byte.
cerca: lunghezza len length size caratteri contare numero lettere
concetto: testo.lunghezza
livello: base

```python
print(len('Ciao'), len(''), len('città'))
```

```uscita
4 0 5
```

## Convertire in maiuscolo {#str-upper}
sintassi: testo.upper()
cosa: Restituisce una copia del testo con tutte le lettere maiuscole.
cerca: maiuscole uppercase upper tutto maiuscolo capslock convertire
concetto: testo.maiuscolo
livello: base

```python
print('Anna Bianchi'.upper())
```

```uscita
ANNA BIANCHI
```

## Convertire in minuscolo {#str-lower}
sintassi: testo.lower() · testo.casefold()
cosa: Restituisce una copia in minuscolo; `casefold()` è più aggressivo e adatto ai confronti senza distinzione di maiuscole.
cerca: minuscole lowercase lower casefold confronto insensibile maiuscole
concetto: testo.minuscolo
livello: base

```python
print('Anna BIANCHI'.lower())
print('Straße'.casefold() == 'STRASSE'.casefold())
```

```uscita
anna bianchi
True
```

## Mettere le iniziali maiuscole {#str-title}
sintassi: testo.title() · testo.capitalize() · testo.swapcase()
cosa: `title()` mette maiuscola ogni parola, `capitalize()` solo la prima lettera del testo, `swapcase()` inverte i casi.
cerca: title capitalize iniziali maiuscole nome proprio swapcase prima lettera
concetto: testo.iniziale-maiuscola
livello: base

`title()` tratta l’apostrofo come separatore: `"l'anno"` diventa `"L'Anno"`.

```python
print('anna maria bianchi'.title())
print('anna maria'.capitalize())
print('Anna'.swapcase())
```

```uscita
Anna Maria Bianchi
Anna maria
aNNA
```

## Togliere gli spazi ai bordi {#str-strip}
sintassi: testo.strip() · testo.lstrip() · testo.rstrip()
cosa: Elimina spazi, tabulazioni e a capo all’inizio e alla fine; con un argomento elimina quei caratteri.
cerca: trim spazi bianchi strip lstrip rstrip pulire bordi whitespace
concetto: testo.rimuovi-spazi
livello: base

`strip('ab')` toglie ogni carattere dell’insieme `a`, `b` dai bordi, non la sequenza intera `ab`.

```python
testo = '  ciao  '
print(f'[{testo.strip()}] [{testo.lstrip()}] [{testo.rstrip()}]')
print('--ciao--'.strip('-'))
```

```uscita
[ciao] [ciao  ] [  ciao]
ciao
```

## Verificare se un testo ne contiene un altro {#str-contiene}
sintassi: pezzo in testo
cosa: L’operatore `in` dice se il pezzo compare nel testo; distingue maiuscole e minuscole.
cerca: contains includes cercare sottostringa presente in testo substring
concetto: testo.contiene
livello: base

```python
print('Rom' in 'Roma', 'rom' in 'Roma')
print('rom' in 'Roma'.lower())
```

```uscita
True False
True
```

## Verificare come inizia un testo {#str-startswith}
sintassi: testo.startswith(prefisso)
cosa: Restituisce `True` se il testo comincia con il prefisso; accetta anche una tupla di prefissi alternativi.
cerca: startswith prefisso inizia con comincia tupla controllo inizio
concetto: testo.inizia-con
livello: base

```python
print('report.csv'.startswith('report'))
print('foto.png'.startswith(('img', 'foto')))
```

```uscita
True
True
```

## Verificare come finisce un testo {#str-endswith}
sintassi: testo.endswith(suffisso)
cosa: Restituisce `True` se il testo termina con il suffisso; con una tupla controlla più estensioni in una volta.
cerca: endswith suffisso finisce con estensione fine controllo file tupla
concetto: testo.finisce-con
livello: base

```python
print('foto.png'.endswith('.png'))
print('FOTO.JPG'.lower().endswith(('.png', '.jpg')))
```

```uscita
True
True
```

## Trovare la posizione di un testo {#str-find}
sintassi: testo.find(pezzo) · testo.index(pezzo)
cosa: Restituisce l’indice della prima occorrenza; se manca `find` dà `-1`, mentre `index` solleva `ValueError`.
cerca: find index posizione indice cercare indexOf rfind sottostringa trovare
concetto: testo.posizione
livello: base

```python
testo = 'ciao mondo'
print(testo.find('mondo'), testo.find('xyz'))
try:
    testo.index('xyz')
except ValueError as errore:
    print(errore)
```

```uscita
5 -1
substring not found
```

## Contare le occorrenze in un testo {#str-count}
sintassi: testo.count(pezzo)
cosa: Conta quante volte il pezzo compare senza sovrapposizioni.
cerca: count occorrenze contare quante volte lettere ripetizioni sottostringa
concetto: testo.conta-occorrenze
livello: base

```python
print('banana'.count('a'), 'banana'.count('an'))
print('aaaa'.count('aa'))
```

```uscita
3 2
2
```

## Estrarre una parte di un testo {#str-slice}
sintassi: testo[inizio:fine:passo]
cosa: Lo slicing prende i caratteri da `inizio` incluso a `fine` escluso; gli indici negativi contano dal fondo.
cerca: slice sottostringa substring estrarre fetta porzione indici negativi passo
concetto: testo.sottostringa
livello: base

Se un limite manca vale l’inizio o la fine; uno slice fuori misura non dà errore.

```python
testo = 'Programmazione'
print(testo[0:4], testo[:3], testo[-5:])
print(testo[::2])
```

```uscita
Prog Pro zione
Pormain
```

## Leggere un carattere per posizione {#str-carattere}
sintassi: testo[indice]
cosa: Restituisce il carattere alla posizione data, a partire da 0; l’indice `-1` è l’ultimo carattere.
cerca: indice carattere charAt posizione lettera primo ultimo negativo
concetto: testo.carattere
livello: base

Un indice fuori misura solleva `IndexError`.

```python
testo = 'Roma'
print(testo[0], testo[-1], testo[2])
```

```uscita
R a m
```

## Dividere un testo in parti {#str-split}
sintassi: testo.split(separatore, massimo)
cosa: Spezza il testo a ogni separatore e restituisce una lista; senza argomento divide sugli spazi, ignorando quelli ripetuti.
cerca: split dividere separare spezzare token virgola parole csv lista
concetto: testo.dividi
livello: base
vedi: py.str-partition

```python
print('Anna,Marco,Giulia'.split(','))
print('uno  due   tre'.split())
print('a-b-c-d'.split('-', 2))
```

```uscita
['Anna', 'Marco', 'Giulia']
['uno', 'due', 'tre']
['a', 'b', 'c-d']
```

## Dividere un testo in righe {#str-splitlines}
sintassi: testo.splitlines()
cosa: Spezza il testo a ogni a capo, qualunque sia la convenzione del sistema, e non lascia una riga vuota finale.
cerca: splitlines righe newline a capo dividere linee riga per riga lista
concetto: testo.righe
livello: base

```python
testo = 'prima\nseconda\r\nterza\n'
print(testo.splitlines())
```

```uscita
['prima', 'seconda', 'terza']
```

## Unire gli elementi di una lista in un testo {#str-join}
sintassi: separatore.join(iterabile)
cosa: Il metodo si chiama sul separatore e concatena tutti gli elementi, che devono essere già testi.
cerca: join unire elementi lista separatore virgola concatenare implode
concetto: testo.unisci-lista
livello: base

Con numeri convertili prima: `'-'.join(str(n) for n in numeri)`.

```python
nomi = ['Anna', 'Marco', 'Giulia']
print(', '.join(nomi))
print('-'.join(str(n) for n in [1, 2, 3]))
```

```uscita
Anna, Marco, Giulia
1-2-3
```

## Sostituire una parte di un testo {#str-replace}
sintassi: testo.replace(vecchio, nuovo, massimo)
cosa: Sostituisce tutte le occorrenze, o le prime `massimo` se lo indichi, e restituisce un testo nuovo.
cerca: replace sostituire cambiare rimpiazzare tutte occorrenze testo
concetto: testo.sostituisci
livello: base

`replace` cerca testo esatto: per modelli e jolly usa `re.sub`.

```python
print('a-a-a'.replace('a', 'b'))
print('a-a-a'.replace('a', 'b', 2))
```

```uscita
b-b-b
b-b-a
```

## Rovesciare un testo {#str-rovescia}
sintassi: testo[::-1]
cosa: Uno slice con passo `-1` legge il testo dall’ultimo carattere al primo.
cerca: reverse invertire rovesciare stringa al contrario slicing palindromo
concetto: testo.inverti
livello: base

```python
print('Marco'[::-1])
print(''.join(reversed('Marco')))
```

```uscita
ocraM
ocraM
```

## Verificare se un testo è vuoto {#str-vuoto}
sintassi: not testo · not testo.strip()
cosa: Un testo vuoto vale `False` nelle condizioni; con `strip()` consideri vuoto anche quello fatto solo di spazi.
cerca: vuoto empty blank isEmpty stringa nulla spazi controllare lunghezza zero
concetto: testo.vuoto
livello: base

```python
for t in ['', '  ', 'ok']:
    print(repr(t), not t, not t.strip())
```

```uscita
'' True True
'  ' False True
'ok' False False
```

## Scrivere un testo su più righe {#str-multilinea}
sintassi: """testo su più righe"""
cosa: Tre virgolette doppie o singole racchiudono un testo che può andare a capo; gli a capo fanno parte del testo.
cerca: multiriga multiline triple virgolette righe a capo heredoc testo lungo
concetto: testo.multiriga
livello: base

Per spezzare solo il codice senza mettere a capo nel testo, affianca due stringhe tra parentesi: `('uno ' 'due')`.

```python
testo = """Prima riga
Seconda riga"""
print(testo)
print(len(testo.splitlines()))
```

```uscita
Prima riga
Seconda riga
2
```

## Scrivere un testo senza sequenze di escape {#str-raw}
sintassi: r'testo con \ barre'
cosa: Con il prefisso `r` la barra rovesciata resta una barra normale: comoda per percorsi di Windows e per le espressioni regolari.
cerca: raw string barra rovesciata backslash escape percorso windows regex r prefisso
livello: base

Una stringa raw non può terminare con una sola barra rovesciata.

```python
print(r'C:\nuova\tabella')
print('C:\\nuova')
```

```uscita
C:\nuova\tabella
C:\nuova
```

## Passare da carattere a codice e viceversa {#str-ord-chr}
sintassi: ord(carattere) · chr(codice)
cosa: `ord` restituisce il codice Unicode di un carattere, `chr` il carattere che corrisponde a un codice.
cerca: ord chr codice carattere ascii unicode lettera numero code point
livello: medio

```python
print(ord('A'), chr(66), ord('è'))
print([chr(c) for c in range(97, 102)])
```

```uscita
65 B 232
['a', 'b', 'c', 'd', 'e']
```

## Convertire un testo in byte e viceversa {#str-codifica}
sintassi: testo.encode('utf-8') · byte.decode('utf-8')
cosa: `encode` trasforma il testo in `bytes` con una codifica; `decode` fa il percorso inverso. UTF-8 è la scelta normale.
cerca: encode decode utf-8 bytes codifica byte latin-1 caratteri accentati
concetto: testo.codifica
livello: medio

```python
byte = 'città'.encode('utf-8')
print(byte, len(byte))
print(byte.decode('utf-8'))
```

```uscita
b'citt\xc3\xa0' 6
città
```

## Normalizzare le lettere accentate {#str-normalizza}
sintassi: unicodedata.normalize('NFC', testo)
cosa: Una lettera accentata può essere un solo carattere (NFC) o lettera più accento (NFD): normalizzando i confronti diventano affidabili.
cerca: unicodedata normalize NFC NFD unicode accenti confronto composta scomposta
livello: avanzato
vedi: py.ricetta-togli-accenti

```python
import unicodedata

a = 'è'
b = unicodedata.normalize('NFD', a)
print(len(a), len(b), a == b)
print(unicodedata.normalize('NFC', b) == a)
```

```uscita
1 2 False
True
```

## Togliere un prefisso o un suffisso {#str-removeprefix}
sintassi: testo.removeprefix(prefisso) · testo.removesuffix(suffisso)
cosa: Toglie il prefisso o il suffisso esatto solo se presente; a differenza di `strip` non lavora su insiemi di caratteri.
cerca: removeprefix removesuffix togliere prefisso suffisso estensione rimuovere inizio fine
livello: medio
da: Python 3.9

```python
print('ID-0042'.removeprefix('ID-'))
print('foto.png'.removesuffix('.png'))
```

```uscita
0042
foto
```

## Riempire un testo fino a una larghezza {#str-pad}
sintassi: testo.zfill(n) · testo.ljust(n) · testo.rjust(n) · testo.center(n, car)
cosa: Allunga il testo fino a `n` caratteri aggiungendo zeri, spazi o il carattere scelto.
cerca: zfill ljust rjust center padding riempire zeri larghezza fissa allineare
concetto: testo.riempi
livello: medio
vedi: py.fstring-allinea

```python
print('7'.zfill(3), 'Anna'.ljust(6) + '|', 'Anna'.rjust(6), 'Anna'.center(8, '*'))
```

```uscita
007 Anna  |   Anna **Anna**
```

## Accorciare un testo lungo con i puntini {#str-accorcia}
sintassi: textwrap.shorten(testo, width=n, placeholder='...')
cosa: Tronca il testo a una lunghezza massima senza spezzare le parole e aggiunge i puntini in fondo.
cerca: accorciare troncare abbreviare puntini ellipsis textwrap shorten anteprima
concetto: testo.accorcia
livello: medio

Con una `slice` come `testo[:17] + '...'` il taglio può cadere a metà di una parola.

```python
import textwrap

frase = 'Una frase molto lunga da accorciare'
print(textwrap.shorten(frase, width=20, placeholder='...'))
```

```uscita
Una frase molto...
```

## Controllare di che caratteri è fatto un testo {#str-controlli}
sintassi: testo.isdigit() · isalpha() · isalnum() · isspace()
cosa: Restituiscono `True` se tutti i caratteri sono cifre, lettere, lettere o cifre, spazi; un testo vuoto dà `False`.
cerca: isdigit isalpha isalnum isspace validare solo cifre solo lettere controllo
livello: base
vedi: py.ricetta-leggi-numero

`'3.5'.isdigit()` è `False`: il punto non è una cifra. Per validare numeri usa `try` con `float()`.

```python
print('2027'.isdigit(), 'Anna'.isalpha(), 'A1'.isalnum(), ' '.isspace())
print('3.5'.isdigit(), ''.isalpha())
```

```uscita
True True True True
False False
```

## Dividere un testo alla prima occorrenza {#str-partition}
sintassi: testo.partition(separatore)  ·  testo.rpartition(separatore)
cosa: Divide il testo in tre parti: prima del separatore, il separatore, dopo; se manca, la prima parte è tutto il testo e le altre sono vuote. Comodo per «chiave=valore».
cerca: partition rpartition prima occorrenza chiave valore uguale separatore tupla
livello: medio
vedi: py.str-split

A differenza di `split` restituisce sempre tre elementi, quindi si scompatta senza controlli.

```python
riga = 'citta=Roma=centro'
chiave, _, valore = riga.partition('=')
print(chiave, valore)
print('senza uguale'.partition('='))
print('file.tar.gz'.rpartition('.'))
```

```uscita
citta Roma=centro
('senza uguale', '', '')
('file.tar', '.', 'gz')
```

## Mostrare un testo nell’HTML in sicurezza {#html-escape}
sintassi: html.escape(testo)  ·  html.unescape(testo)
cosa: Sostituisce `<`, `>`, `&` e le virgolette con le entità HTML: il testo scritto da un utente viene mostrato come testo e non eseguito come codice (XSS).
cerca: html escape xss entità sanificare input utente caratteri speciali unescape
concetto: sicurezza.escape-html
livello: medio
vedi: py.str-replace

Con `quote=False` le virgolette restano com’erano; il valore predefinito serve quando scrivi dentro un attributo HTML.

```python
import html

commento = '<script>alert("ciao")</script> & altro'
sicuro = html.escape(commento)
print(sicuro)
print(html.unescape(sicuro) == commento)
```

```uscita
&lt;script&gt;alert(&quot;ciao&quot;)&lt;/script&gt; &amp; altro
True
```
