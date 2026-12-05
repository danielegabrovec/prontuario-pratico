---
argomento: testo
titolo: Lavorare con i testi
intro: Ricette in JavaScript e Python per contare, estrarre, comporre, ripulire e confrontare testi.
---

## JavaScript: le parole più frequenti di un testo {#testo-parole-frequenti-js}
tipo: ricetta
cosa: Divide un testo in parole con una regex Unicode, ignora le parole inutili e restituisce le più frequenti, a parità in ordine alfabetico.
cerca: parole frequenti conteggio Map regex Unicode stopwords classifica frequenza sort localeCompare
livello: base
vedi: js.conta-occorrenze, js.map-crea, py.ricetta-conta-parole, algoritmi.stringa-frequenze

### 1. Dividere in parole
cosa: `\p{L}` riconosce le lettere di ogni lingua, accentate comprese; con il flag `u` la regex capisce Unicode.

```js
const parole = testo.toLocaleLowerCase('it').match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) ?? []
```

### 2. Scartare le parole inutili
cosa: Un `Set` con articoli e preposizioni permette di escluderle con una sola domanda.

```js
const IGNORA = new Set(['di', 'e', 'la', 'il', 'lo', 'un', 'una', 'è'])
if (!IGNORA.has(parola)) conteggi.set(parola, (conteggi.get(parola) ?? 0) + 1)
```

### 3. Ordinare
cosa: Prima il numero più alto; a parità si confronta il testo con `localeCompare`, così il risultato non cambia da una macchina all’altra.

```js
[...conteggi].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'it'))
```

### 4. Mostrare un grafico a barre
cosa: `repeat` ripete un carattere tante volte quante sono le occorrenze.

```js
console.log(`${parola.padEnd(10)} ${'#'.repeat(n)} ${n}`)
```

### Completo

```js
const IGNORA = new Set(['di', 'e', 'la', 'il', 'lo', 'un', 'una', 'è'])

function parole(testo) {
  return testo.toLocaleLowerCase('it').match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) ?? []
}

function piuFrequenti(testo, quante = 5, ignora = IGNORA) {
  const conteggi = new Map()
  for (const parola of parole(testo)) {
    if (!ignora.has(parola)) conteggi.set(parola, (conteggi.get(parola) ?? 0) + 1)
  }
  return [...conteggi]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'it'))
    .slice(0, quante)
}

const testo = `La rubrica di Anna: Anna chiama Marco, Marco chiama Giulia.
La rubrica è piena di nomi, e di numeri. L’agenda di Anna è piena.`

console.log(`${parole(testo).length} parole in tutto`)
for (const [parola, n] of piuFrequenti(testo, 6)) {
  console.log(`${parola.padEnd(10)} ${'#'.repeat(n)} ${n}`)
}
```

```uscita
24 parole in tutto
anna       ### 3
chiama     ## 2
marco      ## 2
piena      ## 2
rubrica    ## 2
giulia     # 1
```

## Python: le parole più frequenti di un testo {#testo-parole-frequenti-python}
tipo: ricetta
cosa: Conta le parole con `Counter`, ignora quelle comuni e ordina in modo stabile: prima per frequenza decrescente, poi in ordine alfabetico.
cerca: parole frequenti Counter casefold re findall stopwords most_common classifica frequenza testo
livello: base
vedi: py.ricetta-conta-parole, py.str-split, algoritmi.stringa-frequenze

### 1. Estrarre le parole
cosa: `casefold` è la versione più forte di `lower`; `[^\W_]+` prende lettere e cifre di ogni lingua, apostrofi interni compresi.

```python
re.findall(r"[^\W_]+(?:['’][^\W_]+)*", testo.casefold())
```

### 2. Contare con Counter
cosa: `Counter` accetta un generatore: qui si scartano al volo le parole da ignorare.

```python
conteggi = Counter(p for p in parole(testo) if p not in IGNORA)
```

### 3. Ordinare in modo stabile
cosa: `most_common` a parità di conteggio segue l’ordine di inserimento. Con una chiave `(-conteggio, parola)` l’ordine è sempre lo stesso.

```python
sorted(conteggi.items(), key=lambda coppia: (-coppia[1], coppia[0]))[:quante]
```

### 4. Stampare con allineamento
cosa: Le f-string con larghezza (`:<10`) allineano le colonne.

```python
print(f"{parola:<10} {'#' * n} {n}")
```

### Completo

```python
import re
from collections import Counter

IGNORA = {"di", "e", "la", "il", "lo", "un", "una", "è"}


def parole(testo):
    return re.findall(r"[^\W_]+(?:['’][^\W_]+)*", testo.casefold())


def piu_frequenti(testo, quante=5):
    conteggi = Counter(p for p in parole(testo) if p not in IGNORA)
    ordinati = sorted(conteggi.items(), key=lambda coppia: (-coppia[1], coppia[0]))
    return ordinati[:quante]


TESTO = """Marco chiama Anna e Anna chiama Marco: l’agenda di Anna è piena.
Anna chiama, l’agenda resta piena."""

print(f"{len(parole(TESTO))} parole in tutto")
for parola, n in piu_frequenti(TESTO):
    print(f"{parola:<10} {'#' * n} {n}")
```

```uscita
17 parole in tutto
anna       #### 4
chiama     ### 3
l’agenda   ## 2
marco      ## 2
piena      ## 2
```

## JavaScript: estrarre email e telefoni {#testo-estrai-contatti-js}
tipo: ricetta
cosa: Trova email e cellulari italiani in un testo libero, li pulisce, toglie i doppioni e li stampa in forma uniforme.
cerca: regex email telefono cellulare estrarre match matchAll normalizzare Set doppioni lookbehind
livello: medio
vedi: regex.email-semplice, regex.telefono-italiano, js.regexp-flag-v

### 1. La regex per le email
cosa: Parte locale, chiocciola, dominio con uno o più punti e un’ultima parte di almeno due lettere. È una regex pratica, non una validazione completa.

```js
const RE_EMAIL = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,}/gu
```

### 2. La regex per i cellulari
cosa: Prefisso `+39` facoltativo, poi `3xx xxx xxxx` con spazi, punti o trattini. Il lookbehind impedisce di partire in mezzo a un numero più lungo.

```js
const RE_TELEFONO = /(?<!\d)(?:\+39[ .-]?)?(3\d{2})[ .-]?(\d{3})[ .-]?(\d{4})(?!\d)/g
```

### 3. Estrarre tutte le corrispondenze
cosa: `match` con il flag `g` restituisce l’elenco intero, oppure `null` se non trova niente: l’operatore `??` lo trasforma in lista vuota.

```js
const email = testo.match(RE_EMAIL) ?? []
```

### 4. Portare tutto a una forma unica
cosa: Le email si scrivono in minuscolo, i telefoni si riscrivono dai gruppi catturati; un `Set` elimina i doppioni mantenendo l’ordine.

```js
const telefoni = [...testo.matchAll(RE_TELEFONO)].map((m) => `${m[1]} ${m[2]} ${m[3]}`)
return [...new Set(telefoni)]
```

### Completo

```js
const RE_EMAIL = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,}/gu
const RE_TELEFONO = /(?<!\d)(?:\+39[ .-]?)?(3\d{2})[ .-]?(\d{3})[ .-]?(\d{4})(?!\d)/g

function estraiEmail(testo) {
  const trovate = (testo.match(RE_EMAIL) ?? []).map((e) => e.toLowerCase())
  return [...new Set(trovate)]
}

function estraiTelefoni(testo) {
  const trovati = [...testo.matchAll(RE_TELEFONO)].map((m) => `${m[1]} ${m[2]} ${m[3]}`)
  return [...new Set(trovati)]
}

const testo = `Contatti: Anna Bianchi <anna@example.com>, tel. 333 000 0101.
Marco: Marco@Example.com oppure +39 333-000-0102.
Ancora Anna: anna@example.com, 333.000.0101.
Scrivi a info@esempio.it (non a @nessuno né a mail@).
Fisso ufficio: 06 1234567, codice 3330000.`

console.log('email:', estraiEmail(testo).join(', '))
console.log('telefoni:', estraiTelefoni(testo).join(', '))
```

```uscita
email: anna@example.com, marco@example.com, info@esempio.it
telefoni: 333 000 0101, 333 000 0102
```

## Python: estrarre email e telefoni {#testo-estrai-contatti-python}
tipo: ricetta
cosa: Con `re.VERBOSE` le regex di email e cellulari restano leggibili; `finditer` dà i gruppi dei telefoni e un dizionario toglie i doppioni.
cerca: regex email telefono finditer VERBOSE gruppi normalizzare dict.fromkeys cellulare estrarre
livello: medio
vedi: regex.py-verbose, regex.email-semplice, regex.telefono-italiano

### 1. Scrivere la regex su più righe
cosa: Con `re.VERBOSE` gli spazi e i commenti `#` nel modello vengono ignorati: ogni pezzo si spiega da sé.

```python
RE_EMAIL = re.compile(r"""
    [\w.%+-]+            # parte locale
    @
    [\w-]+(?:\.[\w-]+)*  # dominio
    \.[^\W\d_]{2,}       # ultima parte: solo lettere
""", re.VERBOSE)
```

### 2. Gruppi per il telefono
cosa: Tre gruppi catturano le tre parti del numero; così si può riscrivere sempre con gli stessi spazi.

```python
RE_TELEFONO = re.compile(r"(?<!\d)(?:\+39[ .-]?)?(3\d{2})[ .-]?(\d{3})[ .-]?(\d{4})(?!\d)")
```

### 3. Estrarre e uniformare
cosa: `findall` restituisce le stringhe trovate; `finditer` dà oggetti con i gruppi.

```python
telefoni = [" ".join(m.groups()) for m in RE_TELEFONO.finditer(testo)]
```

### 4. Togliere i doppioni mantenendo l’ordine
cosa: Le chiavi di un dizionario sono uniche e restano in ordine di inserimento.

```python
list(dict.fromkeys(elenco))
```

### Completo

```python
import re

RE_EMAIL = re.compile(r"""
    [\w.%+-]+            # parte locale
    @
    [\w-]+(?:\.[\w-]+)*  # dominio
    \.[^\W\d_]{2,}       # ultima parte: solo lettere
""", re.VERBOSE)

RE_TELEFONO = re.compile(r"(?<!\d)(?:\+39[ .-]?)?(3\d{2})[ .-]?(\d{3})[ .-]?(\d{4})(?!\d)")


def estrai_email(testo):
    return list(dict.fromkeys(e.lower() for e in RE_EMAIL.findall(testo)))


def estrai_telefoni(testo):
    return list(dict.fromkeys(" ".join(m.groups()) for m in RE_TELEFONO.finditer(testo)))


TESTO = """Giulia Amato: giulia@example.com, cell. 333.000.0103
Luca Ferri <Luca@Example.com> 333 000 0104 / +39 3330000105
Doppione: giulia@example.com
Sbagliati: luca@, @example.com, 33300001"""

print("email:", ", ".join(estrai_email(TESTO)))
print("telefoni:", ", ".join(estrai_telefoni(TESTO)))
```

```uscita
email: giulia@example.com, luca@example.com
telefoni: 333 000 0103, 333 000 0104, 333 000 0105
```

## JavaScript: modello di testo con segnaposto {#testo-template-segnaposto-js}
tipo: ricetta
cosa: Sostituisce i segnaposto `{{nome}}` con i valori di un oggetto, anche annidati (`{{indirizzo.citta}}`), con valore predefinito e modalità che segnala i dati mancanti.
cerca: template segnaposto replace regex mustache placeholders modello lettera personalizzata reduce
livello: medio
vedi: js.template-literal, js.replace-testo, regex.replace-funzione

### 1. Riconoscere i segnaposto
cosa: Tra doppie graffe: un percorso come `indirizzo.citta`, spazi facoltativi, e dopo una barra verticale un valore predefinito.

```js
const RE_SEGNAPOSTO = /\{\{\s*([\w.]+)\s*(?:\|\s*([^}]*?)\s*)?\}\}/g
```

### 2. Leggere un percorso nell’oggetto
cosa: `reduce` entra a ogni punto; l’operatore `?.` evita errori se un livello manca.

```js
const valore = percorso.split('.').reduce((oggetto, chiave) => oggetto?.[chiave], dati)
```

### 3. Scegliere cosa scrivere
cosa: `0` e testo vuoto sono valori validi: si usa il predefinito solo per `null` e `undefined`.

```js
if (valore === undefined || valore === null) return predefinito ?? ''
return String(valore)
```

### 4. Segnalare i dati mancanti
cosa: In modalità rigorosa un valore assente solleva un errore: meglio fermarsi che spedire una lettera con un buco.

```js
if (rigoroso && predefinito === undefined) throw new Error(`Manca il valore di {{${percorso}}}`)
```

### Completo

```js
const RE_SEGNAPOSTO = /\{\{\s*([\w.]+)\s*(?:\|\s*([^}]*?)\s*)?\}\}/g

function compila(modello, dati, { rigoroso = false } = {}) {
  return modello.replace(RE_SEGNAPOSTO, (_, percorso, predefinito) => {
    const valore = percorso.split('.').reduce((oggetto, chiave) => oggetto?.[chiave], dati)
    if (valore === undefined || valore === null) {
      if (rigoroso && predefinito === undefined) throw new Error(`Manca il valore di {{${percorso}}}`)
      return predefinito ?? ''
    }
    return String(valore)
  })
}

const modello = 'Ciao {{nome}} {{ cognome }}, città: {{indirizzo.citta|sconosciuta}}. Chiamate: {{chiamate}}.'

console.log(compila(modello, { nome: 'Anna', cognome: 'Bianchi', chiamate: 0 }))
console.log(compila(modello, { nome: 'Marco', cognome: 'Conti', indirizzo: { citta: 'Milano' }, chiamate: 2 }))

try {
  compila(modello, { nome: 'Sara', chiamate: 1 }, { rigoroso: true })
} catch (errore) {
  console.log(errore.message)
}
```

```uscita
Ciao Anna Bianchi, città: sconosciuta. Chiamate: 0.
Ciao Marco Conti, città: Milano. Chiamate: 2.
Manca il valore di {{cognome}}
```

## Python: normalizzare spazi, accenti e maiuscole {#testo-normalizza-python}
tipo: ricetta
cosa: Ripulisce un testo per confronti e ricerche: spazi ripetuti, accenti scomposti, maiuscole e lettere speciali come la ß, con opzioni per tenere accenti o maiuscole.
cerca: normalize NFC NFD unicodedata casefold accenti spazi strip confronto ricerca testo pulire
livello: medio
vedi: py.str-normalizza, py.ricetta-togli-accenti, py.str-strip

### 1. Comporre le lettere
cosa: «é» può essere un carattere solo o una «e» più un accento a parte. `NFC` le rende tutte uguali, così il confronto funziona.

```python
testo = unicodedata.normalize("NFC", testo)
```

### 2. Ridurre gli spazi
cosa: `\s` comprende tabulazioni, a capo e spazi non separabili; una sola sostituzione li riduce tutti a uno spazio.

```python
testo = re.sub(r"\s+", " ", testo).strip()
```

### 3. Togliere gli accenti
cosa: `NFD` separa le lettere dai loro accenti; poi si scartano i caratteri di categoria `Mn` (segni combinanti).

```python
scomposto = unicodedata.normalize("NFD", testo)
"".join(c for c in scomposto if unicodedata.category(c) != "Mn")
```

### 4. Maiuscole e minuscole
cosa: `casefold` è fatto per i confronti: «Straße» diventa «strasse», cosa che `lower` non fa.

```python
"Straße".casefold()   # 'strasse'
```

### Completo

```python
import re
import unicodedata


def normalizza(testo, accenti=False, minuscolo=True):
    testo = unicodedata.normalize("NFC", testo)
    testo = re.sub(r"\s+", " ", testo).strip()
    if minuscolo:
        testo = testo.casefold()
    if not accenti:
        scomposto = unicodedata.normalize("NFD", testo)
        testo = "".join(c for c in scomposto if unicodedata.category(c) != "Mn")
        testo = unicodedata.normalize("NFC", testo)
    return testo


def uguali(a, b):
    return normalizza(a) == normalizza(b)


sporco = "  Città\N{NO-BREAK SPACE}di \t Perù \n"
print(repr(normalizza(sporco)))
print(repr(normalizza(sporco, accenti=True)))
print(repr(normalizza(sporco, accenti=True, minuscolo=False)))

composto = "Caf\N{LATIN SMALL LETTER E WITH ACUTE}"
scomposto = "Cafe\N{COMBINING ACUTE ACCENT}"
print(len(composto), len(scomposto), composto == scomposto)
print(uguali(composto, scomposto), uguali("Straße", "STRASSE"), uguali("Roma", "Milano"))
```

```uscita
'citta di peru'
'città di perù'
'Città di Perù'
4 5 False
True True False
```

## JavaScript: slug per un indirizzo web {#testo-slug-js}
tipo: ricetta
cosa: Trasforma un titolo in uno slug leggibile: senza accenti, in minuscolo, con trattini al posto di spazi e simboli, con lunghezza massima e versione senza doppioni.
cerca: slug url permalink normalize NFD accenti trattini titolo seo indirizzo leggibile unico
livello: medio
vedi: js.testo-in-slug, py.ricetta-slug, js.normalizza-accenti

### 1. Togliere gli accenti
cosa: `normalize('NFD')` separa lettere e accenti; `\p{M}` seleziona gli accenti, che si eliminano.

```js
testo.normalize('NFD').replace(/\p{M}/gu, '')
```

### 2. Gestire i casi particolari
cosa: Alcune lettere non si scompongono: la ß e il simbolo & vanno sostituiti a mano prima.

```js
testo.replaceAll('&', ' e ').replace(/ß/g, 'ss')
```

### 3. Tenere solo lettere e cifre
cosa: `split` su tutto ciò che non è `a-z0-9` e `join` con il separatore evitano doppi trattini e trattini ai bordi.

```js
.split(/[^a-z0-9]+/).filter(Boolean).join('-')
```

### 4. Limitare la lunghezza senza spezzare le parole
cosa: Si aggiungono parole finché il risultato sta nel massimo; l’ultima che non entra viene scartata intera.

```js
if (prova.length > massimo) break
```

### 5. Evitare i doppioni
cosa: Se lo slug esiste già si prova con `-2`, `-3`…

```js
while (esistenti.has(candidato)) candidato = `${base}-${++n}`
```

### Completo

```js
function slug(testo, { separatore = '-', massimo = 60 } = {}) {
  const parole = testo
    .replaceAll('&', ' e ')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
  let risultato = ''
  for (const parola of parole) {
    const prova = risultato ? risultato + separatore + parola : parola
    if (prova.length > massimo) break
    risultato = prova
  }
  return risultato
}

function slugUnico(testo, esistenti) {
  const base = slug(testo)
  let candidato = base
  let n = 1
  while (esistenti.has(candidato)) candidato = `${base}-${++n}`
  return candidato
}

console.log(slug('Perché i café italiani sono così buoni?'))
console.log(slug('Rubrica & Contatti: guida rapida (2027)'))
console.log(slug('Straße nach Zürich'))
console.log(slug('Come organizzare la rubrica di famiglia', { massimo: 20 }))
console.log(slug('Guida rapida', { separatore: '_' }))
console.log(slugUnico('Guida rapida', new Set(['guida-rapida', 'guida-rapida-2'])))
```

```uscita
perche-i-cafe-italiani-sono-cosi-buoni
rubrica-e-contatti-guida-rapida-2027
strasse-nach-zurich
come-organizzare-la
guida_rapida
guida-rapida-3
```

## Python: confrontare due testi riga per riga {#testo-confronto-righe-python}
tipo: ricetta
cosa: Mostra le differenze tra due versioni di un testo come un diff unificato, le riassume in italiano e calcola quanto sono simili.
cerca: difflib unified_diff SequenceMatcher opcodes differenze confronto file diff similarità ratio
livello: medio
vedi: git.diff, py.str-splitlines, algoritmi.dinamica-lcs, algoritmi.dinamica-levenshtein

### 1. Dividere in righe
cosa: `splitlines()` toglie i caratteri di a capo: il confronto non dipende da `\n` o `\r\n`.

```python
vecchio = testo_vecchio.splitlines()
nuovo = testo_nuovo.splitlines()
```

### 2. Il diff unificato
cosa: Lo stesso formato di `git diff`: righe con `-` tolte, righe con `+` aggiunte, `n` righe di contesto.

```python
difflib.unified_diff(vecchio, nuovo, "prima.txt", "dopo.txt", lineterm="", n=1)
```

### 3. Un riassunto leggibile
cosa: `SequenceMatcher.get_opcodes()` elenca i blocchi uguali, sostituiti, aggiunti o tolti, con gli intervalli di righe.

```python
for tag, i1, i2, j1, j2 in confronto.get_opcodes():
    if tag != "equal": ...
```

### 4. Misurare la somiglianza
cosa: `ratio()` vale 1 per testi uguali e 0 per testi senza righe in comune.

```python
confronto.ratio()
```

### Completo

```python
import difflib

PRIMA = """Anna Bianchi 333 000 0101
Marco Conti 333 000 0102
Giulia Amato 333 000 0103
Luca Ferri 333 000 0104"""

DOPO = """Anna Bianchi 333 000 0101
Marco Conti 333 000 0199
Giulia Amato 333 000 0103
Sara Bruni 333 000 0105
Luca Ferri 333 000 0104"""

vecchio = PRIMA.splitlines()
nuovo = DOPO.splitlines()

for riga in difflib.unified_diff(vecchio, nuovo, "prima.txt", "dopo.txt", lineterm="", n=1):
    print(riga)

confronto = difflib.SequenceMatcher(None, vecchio, nuovo)
NOMI = {"replace": "modificate", "insert": "aggiunte", "delete": "tolte"}
print()
for tag, i1, i2, j1, j2 in confronto.get_opcodes():
    if tag == "equal":
        continue
    vecchie = f"righe {i1 + 1}-{i2}" if i2 > i1 else f"dopo la riga {i1}"
    nuove = f"righe {j1 + 1}-{j2}" if j2 > j1 else f"dopo la riga {j1}"
    print(f"{NOMI[tag]}: nel vecchio {vecchie}, nel nuovo {nuove}")
print(f"somiglianza: {confronto.ratio():.2f}")
```

```uscita
--- prima.txt
+++ dopo.txt
@@ -1,4 +1,5 @@
 Anna Bianchi 333 000 0101
-Marco Conti 333 000 0102
+Marco Conti 333 000 0199
 Giulia Amato 333 000 0103
+Sara Bruni 333 000 0105
 Luca Ferri 333 000 0104

modificate: nel vecchio righe 2-2, nel nuovo righe 2-2
aggiunte: nel vecchio dopo la riga 3, nel nuovo righe 4-4
somiglianza: 0.67
```

## JavaScript: tabella di testo allineata {#testo-tabella-js}
tipo: ricetta
cosa: Stampa un elenco di oggetti come tabella in testo semplice, con larghezze calcolate sui dati, numeri a destra, testi a sinistra e una riga di totale.
cerca: tabella allineata padEnd padStart colonne larghezza console testo righe formattare totale
livello: base
vedi: js.pad-start, js.console-table, bash.column

### 1. Descrivere le colonne
cosa: Ogni colonna ha la chiave dei dati, il titolo e l’allineamento: la tabella si decide da qui.

```js
const colonne = [
  { chiave: 'nome', titolo: 'Nome' },
  { chiave: 'minuti', titolo: 'Minuti', destra: true },
]
```

### 2. Calcolare le larghezze
cosa: Per ogni colonna si prende il testo più lungo tra titolo e valori.

```js
const larghezza = Math.max(c.titolo.length, ...righe.map((r) => String(r[c.chiave]).length))
```

### 3. Allineare ogni cella
cosa: `padStart` riempie a sinistra (numeri a destra), `padEnd` a destra (testi a sinistra).

```js
const testo = String(valore)
return c.destra ? testo.padStart(larghezza) : testo.padEnd(larghezza)
```

### 4. Intestazione, filo e righe
cosa: Una riga di trattini separa il titolo dai dati; le celle si uniscono con due spazi.

```js
console.log(colonne.map((c) => '-'.repeat(c.larghezza)).join('  '))
```

### Completo

```js
function tabella(righe, colonne) {
  const misure = colonne.map((c) => ({
    ...c,
    larghezza: Math.max(c.titolo.length, ...righe.map((r) => String(r[c.chiave]).length)),
  }))
  const cella = (c, valore) => (c.destra ? String(valore).padStart(c.larghezza) : String(valore).padEnd(c.larghezza))
  const riga = (valori) => misure.map((c) => cella(c, valori[c.chiave])).join('  ').trimEnd()

  const titoli = Object.fromEntries(misure.map((c) => [c.chiave, c.titolo]))
  return [
    riga(titoli),
    misure.map((c) => '-'.repeat(c.larghezza)).join('  '),
    ...righe.map(riga),
  ].join('\n')
}

const contatti = [
  { nome: 'Anna Bianchi', citta: 'Roma', minuti: 19 },
  { nome: 'Marco Conti', citta: 'Milano', minuti: 22 },
  { nome: 'Giulia Amato', citta: 'Torino', minuti: 25 },
  { nome: 'Paolo Galli', citta: 'Napoli', minuti: 3 },
  { nome: 'Luca Ferri', citta: 'Milano', minuti: 9 },
]
const totale = contatti.reduce((somma, c) => somma + c.minuti, 0)

console.log(tabella(
  [...contatti, { nome: 'Totale', citta: '', minuti: totale }],
  [
    { chiave: 'nome', titolo: 'Nome' },
    { chiave: 'citta', titolo: 'Città' },
    { chiave: 'minuti', titolo: 'Minuti', destra: true },
  ],
))
```

```uscita
Nome          Città   Minuti
------------  ------  ------
Anna Bianchi  Roma        19
Marco Conti   Milano      22
Giulia Amato  Torino      25
Paolo Galli   Napoli       3
Luca Ferri    Milano       9
Totale                    78
```

## Python: tabella di testo allineata {#testo-tabella-python}
tipo: ricetta
cosa: Una funzione che allinea qualsiasi elenco di righe in colonne, con l’allineamento scelto per colonna, e un esempio con totali e percentuali.
cerca: tabella allineata f-string larghezza zip colonne ljust rjust format stampare dati incolonnati
livello: base
vedi: py.fstring-allinea, py.str-pad

### 1. Trasformare tutto in testo
cosa: Una lista di liste di stringhe permette di misurare qualsiasi valore, numeri compresi.

```python
testi = [[str(cella) for cella in riga] for riga in righe]
```

### 2. Larghezza di ogni colonna
cosa: `zip(*righe)` ribalta righe e colonne: così si prende il massimo per colonna in una riga di codice.

```python
larghezze = [max(len(t) for t in colonna) for colonna in zip(intestazioni, *testi)]
```

### 3. Allineare
cosa: Nelle f-string la larghezza può essere una variabile: `{cella:>{larghezza}}` allinea a destra.

```python
f"{cella:>{larghezza}}" if destra else f"{cella:<{larghezza}}"
```

### 4. Formattare i numeri prima
cosa: I decimali e le percentuali si preparano come testo prima di passare dalla funzione.

```python
f"{minuti / totale:.1%}"
```

### Completo

```python
def tabella(intestazioni, righe, destra=()):
    testi = [[str(cella) for cella in riga] for riga in righe]
    larghezze = [max(len(t) for t in colonna) for colonna in zip(intestazioni, *testi)]

    def formatta(riga):
        celle = [
            f"{cella:>{larghezza}}" if i in destra else f"{cella:<{larghezza}}"
            for i, (cella, larghezza) in enumerate(zip(riga, larghezze))
        ]
        return "  ".join(celle).rstrip()

    return "\n".join([
        formatta(intestazioni),
        "  ".join("-" * larghezza for larghezza in larghezze),
        *(formatta(riga) for riga in testi),
    ])


gruppi = [("Famiglia", 2, 22), ("Amici", 3, 25), ("Lavoro", 2, 31), ("(nessuno)", 1, 0)]
totale = sum(minuti for _, _, minuti in gruppi)

righe = [(nome, n, minuti, f"{minuti / totale:.1%}") for nome, n, minuti in gruppi]
righe.append(("Totale", sum(n for _, n, _ in gruppi), totale, "100.0%"))

print(tabella(["Gruppo", "Contatti", "Minuti", "Quota"], righe, destra={1, 2, 3}))
```

```uscita
Gruppo     Contatti  Minuti   Quota
---------  --------  ------  ------
Famiglia          2      22   28.2%
Amici             3      25   32.1%
Lavoro            2      31   39.7%
(nessuno)         1       0    0.0%
Totale            8      78  100.0%
```
