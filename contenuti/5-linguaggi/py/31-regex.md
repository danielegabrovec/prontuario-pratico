---
argomento: regex
titolo: Espressioni regolari con re
intro: Le funzioni, i flag e i costrutti più usati del modulo re, oltre le basi di search, findall e sub.
---

## Controllare l’inizio del testo con re.match {#re-match}
sintassi: re.match(modello, testo)
cosa: `match` cerca il modello solo all’inizio del testo, non in un punto qualsiasi: restituisce l’oggetto di corrispondenza oppure `None`.
cerca: match inizio testo prefisso re.match search differenza None corrispondenza
concetto: regex.inizio
livello: base
vedi: py.re-search, py.re-fullmatch, regex.py-search-match

`match` non richiede che il modello arrivi fino in fondo: per quello c’è `fullmatch`.

```python
import re

print(re.match(r'\d+', '123abc').group())
print(re.match(r'\d+', 'abc123'))
```

```uscita
123
None
```

## Scorrere le corrispondenze con finditer {#re-finditer}
sintassi: re.finditer(modello, testo)
cosa: Restituisce un iteratore di oggetti di corrispondenza: per ognuno hai i gruppi e la posizione (`start()`, `end()`, `span()`), cosa che `findall` non dà.
cerca: finditer iteratore posizione span start end corrispondenze oggetti match gruppi
livello: base
vedi: py.re-findall

```python
import re

testo = 'Anna: 12 minuti, Marco: 4 minuti, Giulia: 25 minuti'
for m in re.finditer(r'(\w+): (\d+)', testo):
    print(m.group(1), m.group(2), m.span())
```

```uscita
Anna 12 (0, 8)
Marco 4 (17, 25)
Giulia 25 (34, 44)
```

## Richiamare i gruppi per nome nella sostituzione {#re-sub-nomi}
sintassi: re.sub(r'(?P<nome>…)', r'\g<nome>', testo)
cosa: Nella stringa di sostituzione `\g<nome>` richiama un gruppo con nome e `\g<1>` uno numerato: serve a riordinare le parti di un testo.
cerca: sub gruppo nome \g sostituzione riordinare data backreference nominato
livello: medio
vedi: py.re-sub

Usa `\g<1>` quando il numero è seguito da una cifra: `\10` vorrebbe dire gruppo 10.

```python
import re

data = '2027-05-03'
modello = r'(?P<anno>\d{4})-(?P<mese>\d{2})-(?P<giorno>\d{2})'
print(re.sub(modello, r'\g<giorno>/\g<mese>/\g<anno>', data))
```

```uscita
03/05/2027
```

## Contare le sostituzioni con subn {#re-subn}
sintassi: re.subn(modello, sostituzione, testo)
cosa: Fa come `sub` ma restituisce una coppia: il testo nuovo e il numero di sostituzioni eseguite.
cerca: subn sostituzioni conteggio quante volte sub numero modifiche
livello: base

```python
import re

testo, n = re.subn(r'\s+', ' ', 'Anna   Marco \t Luca')
print(testo, n)
```

```uscita
Anna Marco Luca 2
```

## Dividere un testo con re.split {#re-split}
sintassi: re.split(modello, testo, maxsplit=0)
cosa: Divide il testo dove trova il modello, anche con più separatori diversi; se il modello ha un gruppo, i separatori restano nella lista.
cerca: split dividere separatori multipli maxsplit regex virgola punto e virgola gruppo
concetto: regex.dividi
livello: base
vedi: regex.py-split

```python
import re

print(re.split(r'[,;]\s*', 'Roma, Milano;Torino,  Napoli'))
print(re.split(r'(\d)', 'a1b2c'))
print(re.split(r',', 'a,b,c,d', maxsplit=2))
```

```uscita
['Roma', 'Milano', 'Torino', 'Napoli']
['a', '1', 'b', '2', 'c']
['a', 'b', 'c,d']
```

## Ignorare maiuscole e minuscole con re.IGNORECASE {#re-ignorecase}
sintassi: re.search(modello, testo, re.IGNORECASE)
cosa: Con il flag `re.IGNORECASE` (o `re.I`) le lettere maiuscole e minuscole si equivalgono; lo stesso effetto ha `(?i)` all’inizio del modello.
cerca: IGNORECASE re.I flag maiuscole minuscole case insensitive (?i) ignorare
concetto: regex.ignora-maiuscole
livello: base
vedi: regex.flag-in-linea

```python
import re

testo = 'Anna e ANNA e anna'
print(re.findall(r'anna', testo, re.IGNORECASE))
print(re.findall(r'(?i)anna', testo))
```

```uscita
['Anna', 'ANNA', 'anna']
['Anna', 'ANNA', 'anna']
```

## Usare ^ e $ riga per riga con re.MULTILINE {#re-multiline}
sintassi: re.findall(modello, testo, re.MULTILINE)
cosa: Di base `^` e `$` valgono solo all’inizio e alla fine del testo intero; con `re.MULTILINE` (o `re.M`) valgono a ogni riga.
cerca: MULTILINE re.M righe ancora inizio riga fine riga ^ $ a capo
livello: medio

```python
import re

testo = 'Anna: 12\nMarco: 4\nGiulia: 25'
print(re.findall(r'^\w+', testo, re.MULTILINE))
print(re.findall(r'\d+$', testo, re.MULTILINE))
```

```uscita
['Anna', 'Marco', 'Giulia']
['12', '4', '25']
```

## Far prendere gli a capo al punto con re.DOTALL {#re-dotall}
sintassi: re.search(modello, testo, re.DOTALL)
cosa: Di base il punto `.` non corrisponde all’a capo; con `re.DOTALL` (o `re.S`) corrisponde a ogni carattere, anche `\n`.
cerca: DOTALL re.S punto a capo newline multilinea qualsiasi carattere tag html
livello: medio

```python
import re

html = '<p>ciao\nmondo</p>'
print(re.search(r'<p>(.*)</p>', html))
print(repr(re.search(r'<p>(.*)</p>', html, re.DOTALL).group(1)))
```

```uscita
None
'ciao\nmondo'
```

## Scrivere un modello leggibile con re.VERBOSE {#re-verbose}
sintassi: re.compile(modello, re.VERBOSE)
cosa: Con `re.VERBOSE` (o `re.X`) gli spazi e gli a capo del modello vengono ignorati e si possono aggiungere commenti con `#`: i modelli lunghi si leggono a pezzi.
cerca: VERBOSE re.X commenti leggibile modello lungo spazi regex documentare
livello: avanzato

Per cercare uno spazio vero scrivilo dentro una classe `[ ]` o con `\ `.

```python
import re

telefono = re.compile(r'''
    (\d{3})    # prefisso
    [ -]?      # separatore facoltativo
    (\d{3})    # parte centrale
    [ -]?
    (\d{4})    # parte finale
''', re.VERBOSE)
print(telefono.fullmatch('333 000 0101').groups())
```

```uscita
('333', '000', '0101')
```

## Limitare \d alle cifre ASCII con re.ASCII {#re-ascii}
sintassi: re.findall(r'\d+', testo, re.ASCII)
cosa: Nei testi `\d` e `\w` riconoscono anche le cifre e le lettere di altre scritture; con `re.ASCII` valgono solo `0-9` e `a-zA-Z_`.
cerca: ASCII re.A unicode cifre \d \w arabe devanagari lettere accentate trappola
livello: avanzato

In alternativa scrivi `[0-9]`, che non lascia dubbi.

```python
import re

testo = 'costa 12 e ٣٤'
print(re.findall(r'\d+', testo))
print(re.findall(r'\d+', testo, re.ASCII))
```

```uscita
['12', '٣٤']
['12']
```

## Controllare più condizioni con il lookahead {#re-lookahead}
sintassi: (?=…)  ·  (?!…)
cosa: Il lookahead `(?=…)` verifica che dopo ci sia un certo testo senza includerlo nel risultato; `(?!…)` verifica che non ci sia. Più lookahead in fila impongono più regole.
cerca: lookahead (?=) (?!) controllo password condizioni senza consumare anticipo
concetto: regex.guarda-avanti
livello: medio
vedi: regex.lookahead

```python
import re

print(re.findall(r'\d+(?= euro)', '12 euro, 7 dollari, 30 euro'))

def valida(password):
    return re.fullmatch(r'(?=.*\d)(?=.*[A-Z]).{8,}', password) is not None

print(valida('Segreto12'), valida('segreto12'), valida('Sg1'))
```

```uscita
['12', '30']
True False False
```

## Guardare indietro con il lookbehind {#re-lookbehind}
sintassi: (?<=…)  ·  (?<!…)
cosa: Il lookbehind `(?<=…)` richiede un certo testo prima della posizione, `(?<!…)` che non ci sia; in Python il testo guardato deve avere lunghezza fissa.
cerca: lookbehind (?<=) (?<!) prima precedente preceduto da lunghezza fissa euro simbolo
concetto: regex.guarda-indietro
livello: medio
vedi: regex.lookbehind

```python
import re

print(re.findall(r'(?<=€)\d+', 'costa €12 o $7 o €30'))
print(re.findall(r'(?<!€)\b\d+', 'costa €12 o $7 o €30'))
```

```uscita
['12', '30']
['7']
```

## Fermarsi alla prima chiusura con i pigri {#re-pigro}
sintassi: .*?  ·  .+?  ·  {n,m}?
cosa: Di base `*` e `+` prendono più testo possibile; con un `?` dopo prendono il minimo, e si fermano alla prima chiusura utile.
cerca: pigro lazy non greedy avido .*? minimo tag html chiusura quantificatore
concetto: regex.pigro
livello: medio
vedi: regex.pigro

```python
import re

html = '<b>Anna</b> e <b>Marco</b>'
print(re.findall(r'<b>.*</b>', html))
print(re.findall(r'<b>.*?</b>', html))
```

```uscita
['<b>Anna</b> e <b>Marco</b>']
['<b>Anna</b>', '<b>Marco</b>']
```

## Proteggere un testo da usare nel modello {#re-escape}
sintassi: re.escape(testo)
cosa: Mette la barra rovesciata davanti ai caratteri speciali (`.`, `+`, `(`…): il testo viene cercato alla lettera, anche se arriva dall’utente.
cerca: escape metacaratteri letterale proteggere input utente cercare alla lettera quote
concetto: regex.escape
livello: base
vedi: regex.regexp-escape

```python
import re

cercato = 'a.b (1+1)'
print(re.escape(cercato))
print(re.findall(re.escape(cercato), 'xx a.b (1+1) yy axb (1+1)'))
```

```uscita
a\.b\ \(1\+1\)
['a.b (1+1)']
```

## Raggruppare senza catturare con (?:…) {#re-non-cattura}
sintassi: (?:alternativa1|alternativa2)
cosa: Le parentesi `(?:…)` raggruppano per un’alternativa o una ripetizione senza creare un gruppo numerato: `findall` restituisce allora il testo intero.
cerca: gruppo non catturante (?: ) alternativa findall gruppi lista tuple raggruppare
livello: medio
vedi: regex.non-cattura

```python
import re

testo = 'Anna Bianchi e Marco Bianchi'
print(re.findall(r'(?:Anna|Marco) Bianchi', testo))
print(re.findall(r'(Anna|Marco) Bianchi', testo))
```

```uscita
['Anna Bianchi', 'Marco Bianchi']
['Anna', 'Marco']
```

## Trovare le parole ripetute con \1 {#re-riferimento}
sintassi: (\w+) \1  ·  (?P<nome>…) (?P=nome)
cosa: `\1` richiede lo stesso testo catturato dal primo gruppo; con un gruppo con nome si scrive `(?P=nome)`.
cerca: backreference riferimento gruppo ripetuto doppioni parole \1 (?P=nome) duplicate
livello: avanzato
vedi: regex.riferimento-numero

```python
import re

frase = 'il il gatto è è sul tavolo'
print(re.findall(r'\b(\w+) \1\b', frase))
print(re.findall(r'\b(?P<p>\w+) (?P=p)\b', frase))
```

```uscita
['il', 'è']
['il', 'è']
```

## Gestire un gruppo che non ha partecipato {#re-gruppo-assente}
sintassi: match.groups(default=valore)
cosa: Un gruppo facoltativo che non corrisponde vale `None`; `groups(default=…)` e `group(n) or …` danno un valore di riserva.
cerca: gruppo facoltativo None opzionale groups default non partecipato riserva match
livello: avanzato
vedi: py.re-gruppi

```python
import re

for nome in ['Anna Bianchi', 'Anna']:
    m = re.fullmatch(r'(\w+)(?: (\w+))?', nome)
    print(m.groups(default='-'), m.group(2))
```

```uscita
('Anna', 'Bianchi') Bianchi
('Anna', '-') None
```

## Usare il risultato di search dentro un if {#re-walrus}
sintassi: if m := re.search(modello, testo): …
cosa: L’operatore `:=` assegna a `m` il risultato e lo controlla nella stessa riga: se la ricerca fallisce `m` è `None` e il blocco non parte.
cerca: walrus := search match if None controllo risultato assegnazione espressione tricheco
livello: medio
vedi: py.op-tricheco

```python
import re

for riga in ['ordine 42', 'errore', 'ordine 7']:
    if m := re.search(r'ordine (\d+)', riga):
        print('numero', m.group(1))
    else:
        print('nessuno')
```

```uscita
numero 42
nessuno
numero 7
```

## Dividere un testo in elementi con lastgroup {#re-tokenizer}
sintassi: (?P<NUM>…)|(?P<OP>…)  ·  match.lastgroup
cosa: Un modello con alternative tutte con nome riconosce un tipo di elemento alla volta: `lastgroup` dice quale alternativa ha vinto. È la base di un piccolo analizzatore.
cerca: tokenizer lexer lastgroup alternative gruppi con nome analizzatore token parser calcolatrice
livello: avanzato
vedi: py.re-finditer

```python
import re

schema = re.compile(r'(?P<NUM>\d+)|(?P<OP>[+*-])|(?P<SPAZIO>\s+)')
for m in schema.finditer('12 + 3 * 4'):
    if m.lastgroup != 'SPAZIO':
        print(m.lastgroup, m.group())
```

```uscita
NUM 12
OP +
NUM 3
OP *
NUM 4
```
