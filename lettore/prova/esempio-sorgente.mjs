// Dati di prova del banco del lettore: inventati ma realistici, nel formato del blob
// (FORMATO-DATI §3). `node lettore/prova/anteprima.mjs` li scrive in esempio.json.
// Il codice sta in template con String.raw: \` e \${ diventano ` e ${.
import { aree as registro } from '../../registro/aree.mjs'

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const md = (s) => (s == null ? undefined : esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'))
const pulisci = (t) => t.replace(/^\n/, '').replace(/\n\s*$/, '').replace(/\\([`$])/g, '$1')
const L = (l) => (s, ...x) => ({ l, t: pulisci(String.raw(s, ...x)) })
const PY = L('python'), JS = L('js'), RS = L('rust'), GO = L('go'), CS = L('csharp'), JV = L('java'), CPP = L('cpp')
const SQL = L('sql'), SH = L('bash'), CSS = L('css'), HTML = L('html'), JSX = L('jsx'), JSON_ = L('json'), YAML = L('yaml')
const TOML = L('toml'), PS = L('powershell'), CMAKE = L('cmake'), HTTP = L('http')

const STATO = { py: 'E', js: 'E', dom: 'E', node: 'E', rust: 'E', go: 'E', cs: 'E', java: 'E', cpp: 'E', sql: 'E', git: 'E', bash: 'S', css: 'E', react: 'C', json: 'S', regex: 'E', http: 'D', electron: 'C', formati: 'S', ps: 'S', cmake: 'E', algoritmi: 'E', ricette: 'E' }
const voci = []
function v(id, arg, t, x) {
  const cat = id.split('.')[0]
  voci.push({
    id, cat, arg: `${cat}.${arg}`, t, s: x.s, c: md(x.c), n: md(x.n), k: x.k, p: x.p, u: x.u, lv: x.lv ?? 1, co: x.co, q: x.q,
    v: x.vedi, d: x.d, st: x.st ?? STATO[cat], tp: x.tp, ps: x.ps?.map((p) => ({ t: p.t, c: md(p.c), k: p.k })), cm: x.cm,
    tm: x.tm, sp: x.sp, pa: x.pa?.map(md), va: x.va,
  })
}
const PREP_TXT_PY = PY`
with open('contatti.txt', 'w', encoding='utf-8') as f:
    f.write('Anna\nMarco\n')
`
const PREP_TXT_SH = SH`printf 'Anna\nMarco\n' > contatti.txt`

// ---------------------------------------------------------------- Python
v('py.doppioni', 'ricette', 'Togliere i doppioni da una lista', {
  s: 'list(dict.fromkeys(lista))', c: 'Restituisce una lista senza ripetizioni e **mantiene l’ordine** di arrivo.',
  q: 'duplicati unici distinct dedup set ripetuti', co: 'lista.doppioni', vedi: ['js.doppioni', 'sql.distinct'],
  n: 'Con `set(lista)` fai prima, ma perdi l’ordine degli elementi.',
  k: PY`
nomi = ['Anna', 'Marco', 'Anna', 'Sara', 'Marco']
unici = list(dict.fromkeys(nomi))
print(unici)
`, u: "['Anna', 'Marco', 'Sara']",
})
v('py.leggi-csv', 'ricette', 'Leggere un file CSV', {
  s: 'csv.DictReader(file)', c: 'Legge un CSV riga per riga; ogni riga è un dizionario con i nomi delle colonne.', lv: 2,
  q: 'csv tabella colonne dictreader excel separatore',
  p: [PY`
with open('rubrica.csv', 'w', encoding='utf-8') as f:
    f.write('nome,gruppo\nAnna,Famiglia\nMarco,Lavoro\n')
`],
  k: PY`
import csv

with open('rubrica.csv', encoding='utf-8', newline='') as f:
    for riga in csv.DictReader(f):
        print(riga['nome'], riga['gruppo'])
`, u: 'Anna Famiglia\nMarco Lavoro',
})
v('py.json-leggi', 'ricette', 'Leggere un file JSON', {
  s: 'json.load(file)', c: 'Trasforma il contenuto JSON del file in dizionari e liste di Python.', q: 'json load parse deserializzare',
  p: [PY`
import json
with open('contatto.json', 'w', encoding='utf-8') as f:
    json.dump({'nome': 'Anna', 'telefoni': ['333 000 0101']}, f)
`],
  k: PY`
import json

with open('contatto.json', encoding='utf-8') as f:
    contatto = json.load(f)
print(contatto['nome'], contatto['telefoni'][0])
`, u: 'Anna 333 000 0101',
})
v('py.dividi', 'testi', 'Dividere un testo', {
  s: 'testo.split(separatore, massimo)', c: 'Spezza il testo in una lista di parti; senza separatore divide sugli spazi.',
  q: 'split separare spezzare parti token', co: 'testo.dividi',
  k: PY`
riga = 'Anna;Bianchi;Famiglia'
print(riga.split(';'))
`, u: "['Anna', 'Bianchi', 'Famiglia']",
})
v('py.unisci-testi', 'testi', 'Unire una lista di testi', {
  s: 'separatore.join(lista)', c: 'Incolla gli elementi mettendo il separatore in mezzo.', q: 'join concatenare incollare', co: 'testo.unisci',
  k: PY`print(', '.join(['Anna', 'Marco', 'Sara']))`, u: 'Anna, Marco, Sara',
})
v('py.maiuscolo', 'testi', 'Mettere in maiuscolo', {
  s: 'testo.upper()', c: 'Restituisce una copia del testo tutto in maiuscolo; `lower()` fa il contrario.', q: 'upper uppercase capitali lower', co: 'testo.maiuscolo',
  k: PY`print('anna bianchi'.upper())`, u: 'ANNA BIANCHI',
})
v('py.contiene', 'testi', 'Controllare se un testo ne contiene un altro', {
  s: 'parte in testo', c: 'Vale `True` se la parte compare nel testo, rispettando maiuscole e minuscole.', q: 'in contains includes sottostringa', co: 'testo.contiene',
  k: PY`
email = 'anna@example.com'
print('@example.com' in email)
`, u: 'True',
})
v('py.fstring', 'testi', 'Inserire valori in un testo', {
  s: "f'testo {espressione}'", c: 'Le f-string calcolano le espressioni tra graffe e le inseriscono nel testo.', q: 'f-string format interpolazione formattare template',
  k: PY`
nome, eta = 'Anna', 34
print(f'{nome} ha {eta} anni')
`, u: 'Anna ha 34 anni',
})
v('py.togli-spazi', 'testi', 'Togliere gli spazi all’inizio e alla fine', {
  s: 'testo.strip()', c: 'Restituisce il testo senza spazi, tabulazioni e a capo ai bordi.', q: 'strip trim spazi bianchi pulire',
  k: PY`print(repr('  Anna  '.strip()))`, u: "'Anna'",
})
v('py.sostituisci', 'testi', 'Sostituire una parte del testo', {
  s: 'testo.replace(vecchio, nuovo)', c: 'Restituisce una copia con tutte le occorrenze sostituite.', q: 'replace cambiare rimpiazzare',
  k: PY`print('333-000-0101'.replace('-', ' '))`, u: '333 000 0101',
})
v('py.intero-da-testo', 'numeri-date', 'Convertire un testo in numero', {
  s: 'int(testo)', c: 'Trasforma un testo come `\'42\'` in un intero; se non è un numero alza `ValueError`.', q: 'parse int float conversione cast', co: 'numero.da-testo',
  k: PY`print(int('42') + 1)`, u: '43',
})
v('py.arrotonda', 'numeri-date', 'Arrotondare un numero', {
  s: 'round(numero, cifre)', c: 'Arrotonda al numero di cifre decimali indicato.', q: 'round decimali approssimare',
  n: 'Python arrotonda i casi a metà verso il pari: `round(2.5)` vale 2.',
  k: PY`
print(round(3.14159, 2))
print(round(2.5))
`, u: '3.14\n2',
})
v('py.data-oggi', 'numeri-date', 'Ottenere la data e l’ora attuali', {
  s: 'datetime.now()', c: 'Restituisce data e ora locali; `strftime` le scrive nel formato che vuoi.', q: 'datetime now oggi adesso orario timestamp', co: 'data.adesso',
  k: PY`
from datetime import datetime
print(datetime.now().strftime('%d/%m/%Y %H:%M'))
`,
})
v('py.range', 'cicli', 'Ripetere per un intervallo di numeri', {
  s: 'for i in range(inizio, fine, passo):', c: 'Conta da `inizio` fino a `fine` **escluso**.', q: 'range for contatore intervallo', co: 'ciclo.intervallo',
  k: PY`
for i in range(1, 4):
    print(i)
`, u: '1\n2\n3',
})
v('py.enumerate', 'cicli', 'Ciclare con l’indice', {
  s: 'for i, x in enumerate(lista, start=0):', c: 'Dà insieme la posizione e l’elemento.', q: 'enumerate indice posizione contatore',
  k: PY`
for i, nome in enumerate(['Anna', 'Marco'], start=1):
    print(i, nome)
`, u: '1 Anna\n2 Marco',
})
v('py.zip', 'cicli', 'Scorrere due liste insieme', {
  s: 'for a, b in zip(lista1, lista2):', c: 'Accoppia gli elementi nella stessa posizione; si ferma alla lista più corta.', q: 'zip parallelo coppie accoppiare', lv: 2,
  k: PY`
nomi = ['Anna', 'Marco']
telefoni = ['333 000 0101', '333 000 0102']
for nome, tel in zip(nomi, telefoni):
    print(nome, tel)
`, u: 'Anna 333 000 0101\nMarco 333 000 0102',
})
v('py.def', 'funzioni', 'Definire una funzione', {
  s: 'def nome(parametri):', c: 'Crea una funzione; `return` restituisce il risultato.', q: 'def function metodo return parametri', co: 'funzione.definisci',
  k: PY`
def saluta(nome):
    return f'Ciao, {nome}!'

print(saluta('Marco'))
`, u: 'Ciao, Marco!',
})
v('py.lambda', 'funzioni', 'Scrivere una funzione anonima', {
  s: 'lambda parametri: espressione', c: 'Una funzione di una riga, comoda come `key` per ordinare o filtrare.', q: 'lambda anonima arrow key', lv: 2,
  k: PY`
contatti = [('Marco', 39), ('Anna', 34)]
contatti.sort(key=lambda c: c[1])
print(contatti)
`, u: "[('Anna', 34), ('Marco', 39)]",
})
v('py.ordina-copia', 'collezioni', 'Ordinare una copia', {
  s: 'sorted(iterabile, key=funzione, reverse=False)', c: 'Restituisce una **nuova** lista ordinata; l’originale non cambia.',
  q: 'sort ordine alfabetico key lambda', co: 'lista.ordina', vedi: ['py.ordina-sul-posto', 'js.ordina-copia'],
  n: 'Con `key=str.casefold` ignora maiuscole e minuscole.',
  k: PY`
nomi = ['Zoe', 'anna', 'Marco']
print(sorted(nomi, key=str.casefold))
`, u: "['anna', 'Marco', 'Zoe']",
})
v('py.ordina-sul-posto', 'collezioni', 'Ordinare sul posto', {
  s: 'lista.sort(key=None, reverse=False)', c: 'Ordina la lista stessa e restituisce `None`.', q: 'sort in place modifica', vedi: ['py.ordina-copia'],
  k: PY`
eta = [34, 28, 41]
eta.sort(reverse=True)
print(eta)
`, u: '[41, 34, 28]',
})
v('py.appendi', 'collezioni', 'Aggiungere un elemento in fondo', {
  s: 'lista.append(elemento)', c: 'Aggiunge un elemento alla fine della lista; `extend` ne aggiunge molti.', q: 'append push aggiungere inserire', co: 'lista.crea',
  k: PY`
gruppi = ['Famiglia', 'Amici']
gruppi.append('Lavoro')
print(gruppi)
`, u: "['Famiglia', 'Amici', 'Lavoro']",
})
v('py.filtra', 'collezioni', 'Filtrare una lista', {
  s: '[x for x in lista if condizione]', c: 'Crea una nuova lista con i soli elementi che rispettano la condizione.', q: 'filter comprensione list comprehension', co: 'lista.filtra',
  k: PY`
eta = [17, 34, 15, 41]
adulti = [e for e in eta if e >= 18]
print(adulti)
`, u: '[34, 41]',
})
v('py.trasforma', 'collezioni', 'Trasformare ogni elemento', {
  s: '[f(x) for x in lista]', c: 'Applica la stessa operazione a ogni elemento e raccoglie i risultati.', q: 'map comprensione mappare', co: 'lista.mappa',
  k: PY`
nomi = ['anna', 'marco']
print([n.capitalize() for n in nomi])
`, u: "['Anna', 'Marco']",
})
v('py.dizionario', 'collezioni', 'Creare un dizionario', {
  s: '{chiave: valore}', c: 'Associa ogni chiave a un valore; le chiavi sono uniche.', q: 'dict mappa hash chiave valore', co: 'mappa.crea',
  k: PY`
telefoni = {'Anna': '333 000 0101', 'Marco': '333 000 0102'}
print(telefoni['Anna'])
`, u: '333 000 0101',
})
v('py.get-predefinito', 'collezioni', 'Leggere una chiave con valore predefinito', {
  s: 'diz.get(chiave, predefinito)', c: 'Restituisce il valore o il predefinito se la chiave manca, senza `KeyError`.', q: 'get default keyerror mancante',
  k: PY`
eta = {'Anna': 34}
print(eta.get('Luca', 0))
`, u: '0',
})
v('py.conta-elementi', 'collezioni', 'Contare le ripetizioni', {
  s: 'collections.Counter(iterabile)', c: 'Conta quante volte compare ogni elemento.', q: 'counter frequenza occorrenze', lv: 2,
  k: PY`
from collections import Counter
gruppi = ['Amici', 'Lavoro', 'Amici', 'Famiglia', 'Amici']
print(Counter(gruppi).most_common(1))
`, u: "[('Amici', 3)]",
})
v('py.try', 'errori', 'Gestire un errore', {
  s: 'try: … except Tipo as e: …', c: 'Esegue il codice e, se alza l’eccezione indicata, passa al ramo `except`.', q: 'try except eccezione catch', co: 'errore.gestisci',
  k: PY`
try:
    print(int('abc'))
except ValueError as e:
    print('Non è un numero:', e)
`, u: "Non è un numero: invalid literal for int() with base 10: 'abc'",
})
v('py.raise', 'errori', 'Sollevare un errore', {
  s: 'raise Tipo(messaggio)', c: 'Interrompe la funzione e segnala il problema a chi l’ha chiamata.', q: 'raise throw lanciare eccezione', lv: 2,
  k: PY`
def controlla(eta):
    if eta < 0:
        raise ValueError(f'Età negativa: {eta}')
    return eta

try:
    controlla(-3)
except ValueError as e:
    print(e)
`, u: 'Età negativa: -3',
})
v('py.leggi-righe', 'file', 'Leggere un file riga per riga', {
  s: "for riga in open(percorso, encoding='utf-8'):", c: 'Legge una riga alla volta senza caricare tutto il file in memoria.', q: 'readline righe linee open with', co: 'file.leggi-righe',
  n: '`rstrip()` toglie l’a capo finale di ogni riga.', p: [PREP_TXT_PY],
  k: PY`
with open('contatti.txt', encoding='utf-8') as f:
    for riga in f:
        print(riga.rstrip())
`, u: 'Anna\nMarco',
})
v('py.leggi-tutto', 'file', 'Leggere tutto un file', {
  s: "Path(percorso).read_text(encoding='utf-8')", c: 'Restituisce l’intero contenuto del file come testo.', q: 'read pathlib contenuto intero', co: 'file.leggi-tutto', p: [PREP_TXT_PY],
  k: PY`
from pathlib import Path
print(Path('contatti.txt').read_text(encoding='utf-8'))
`, u: 'Anna\nMarco',
})
v('py.scrivi-file', 'file', 'Scrivere un file', {
  s: "Path(percorso).write_text(testo, encoding='utf-8')", c: 'Crea il file, o lo sovrascrive, con il testo dato.', q: 'write salvare creare sovrascrivere', co: 'file.scrivi',
  k: PY`
from pathlib import Path
Path('saluto.txt').write_text('Ciao!\n', encoding='utf-8')
print(Path('saluto.txt').read_text(encoding='utf-8'))
`, u: 'Ciao!',
})

// ---------------------------------------------------------------- JavaScript
v('js.dividi', 'testi', 'Dividere un testo', {
  s: 'testo.split(separatore)', c: 'Restituisce un array con le parti del testo.', q: 'split separare spezzare', co: 'testo.dividi',
  k: JS`console.log('Anna;Bianchi;Famiglia'.split(';'))`, u: "[ 'Anna', 'Bianchi', 'Famiglia' ]",
})
v('js.unisci', 'testi', 'Unire gli elementi in un testo', {
  s: 'array.join(separatore)', c: 'Incolla gli elementi dell’array mettendo il separatore in mezzo.', q: 'join concatenare incollare', co: 'testo.unisci',
  k: JS`console.log(['Anna', 'Marco', 'Sara'].join(', '))`, u: 'Anna, Marco, Sara',
})
v('js.maiuscolo', 'testi', 'Mettere in maiuscolo', {
  s: 'testo.toUpperCase()', c: 'Restituisce il testo in maiuscolo; `toLowerCase()` fa il contrario.', q: 'uppercase lowercase capitali', co: 'testo.maiuscolo',
  k: JS`console.log('anna bianchi'.toUpperCase())`, u: 'ANNA BIANCHI',
})
v('js.contiene', 'testi', 'Controllare se un testo ne contiene un altro', {
  s: 'testo.includes(parte)', c: 'Vale `true` se la parte compare nel testo.', q: 'includes contains indexof sottostringa', co: 'testo.contiene',
  k: JS`console.log('anna@example.com'.includes('@example'))`, u: 'true',
})
v('js.template', 'testi', 'Inserire valori in un testo', {
  s: '`testo ${espressione}`', c: 'I template literal, tra apici inversi, calcolano le espressioni dentro `${}`.', q: 'template literal backtick interpolazione format',
  k: JS`
const nome = 'Anna'
console.log(\`Ciao, \${nome}!\`)
`, u: 'Ciao, Anna!',
})
v('js.togli-spazi', 'testi', 'Togliere gli spazi all’inizio e alla fine', {
  s: 'testo.trim()', c: 'Restituisce il testo senza spazi e a capo ai bordi.', q: 'trim strip spazi bianchi pulire',
  k: JS`console.log(\`[\${'  Anna  '.trim()}]\`)`, u: '[Anna]',
})
v('js.sostituisci', 'testi', 'Sostituire una parte del testo', {
  s: 'testo.replaceAll(vecchio, nuovo)', c: 'Sostituisce tutte le occorrenze; `replace` solo la prima.', q: 'replace replaceall cambiare rimpiazzare', d: 'ES2021',
  k: JS`console.log('333-000-0101'.replaceAll('-', ' '))`, u: '333 000 0101',
})
v('js.numero', 'numeri', 'Convertire un testo in numero', {
  s: 'Number(testo)', c: 'Trasforma il testo in numero; se non è valido ottieni `NaN`.', q: 'parseint parsefloat conversione cast nan', co: 'numero.da-testo',
  k: JS`console.log(Number('42') + 1)`, u: '43',
})
v('js.arrotonda', 'numeri', 'Arrotondare un numero', {
  s: 'Math.round(numero) · numero.toFixed(cifre)', c: '`Math.round` arrotonda all’intero; `toFixed` restituisce un testo con le cifre decimali chieste.', q: 'round tofixed decimali',
  k: JS`console.log(Math.round(2.5), (3.14159).toFixed(2))`, u: '3 3.14',
})
v('js.casuale', 'numeri', 'Ottenere un numero casuale', {
  s: 'Math.random()', c: 'Restituisce un numero a caso fra 0 (compreso) e 1 (escluso).', q: 'random dado caso estrarre',
  k: JS`
const dado = Math.floor(Math.random() * 6) + 1
console.log(dado)
`,
})
v('js.oggi', 'numeri', 'Ottenere la data e l’ora attuali', {
  s: 'new Date()', c: 'Crea un oggetto con la data e l’ora di adesso.', q: 'date now oggi adesso orario timestamp', co: 'data.adesso',
  k: JS`console.log(new Date().toLocaleString('it-IT'))`,
})
v('js.doppioni', 'collezioni', 'Togliere i doppioni da un array', {
  s: '[...new Set(array)]', c: 'Crea un nuovo array senza ripetizioni, nell’ordine originale.', q: 'duplicati unici set distinct dedup', co: 'lista.doppioni',
  k: JS`
const gruppi = ['Amici', 'Lavoro', 'Amici']
console.log([...new Set(gruppi)])
`, u: "[ 'Amici', 'Lavoro' ]",
})
v('js.ordina-copia', 'collezioni', 'Ordinare una copia', {
  s: 'array.toSorted(confronto)', c: 'Restituisce un **nuovo** array ordinato; l’originale resta com’è.', q: 'sort tosorted ordine alfabetico localecompare', co: 'lista.ordina', d: 'ES2023',
  k: JS`
const nomi = ['Zoe', 'Èlia', 'anna']
console.log(nomi.toSorted((a, b) => a.localeCompare(b, 'it')))
`, u: "[ 'anna', 'Èlia', 'Zoe' ]",
})
v('js.filtra', 'collezioni', 'Filtrare un array', {
  s: 'array.filter((x) => condizione)', c: 'Tiene solo gli elementi per cui la funzione restituisce `true`.', q: 'filter condizione selezionare', co: 'lista.filtra',
  k: JS`
const eta = [17, 34, 15, 41]
console.log(eta.filter((e) => e >= 18))
`, u: '[ 34, 41 ]',
})
v('js.map', 'collezioni', 'Trasformare ogni elemento', {
  s: 'array.map((x) => nuovo)', c: 'Crea un nuovo array con il risultato della funzione per ogni elemento.', q: 'map trasformare mappare', co: 'lista.mappa',
  k: JS`
const nomi = ['anna', 'marco']
console.log(nomi.map((n) => n.toUpperCase()))
`, u: "[ 'ANNA', 'MARCO' ]",
})
v('js.reduce', 'collezioni', 'Sommare i valori di un array', {
  s: 'array.reduce((totale, x) => totale + x, 0)', c: 'Riduce l’array a un solo valore, qui la somma.', q: 'reduce somma totale accumulare sum', lv: 2,
  k: JS`
const spese = [12.5, 8, 30]
console.log(spese.reduce((tot, x) => tot + x, 0))
`, u: '50.5',
})
v('js.trova', 'collezioni', 'Trovare il primo elemento che corrisponde', {
  s: 'array.find((x) => condizione)', c: 'Restituisce il primo elemento che soddisfa la condizione, oppure `undefined`.', q: 'find cercare primo trovare',
  k: JS`
const contatti = [{ nome: 'Anna', gruppo: 'Famiglia' }, { nome: 'Luca', gruppo: 'Lavoro' }]
console.log(contatti.find((c) => c.gruppo === 'Lavoro'))
`, u: "{ nome: 'Luca', gruppo: 'Lavoro' }",
})
v('js.raggruppa', 'collezioni', 'Raggruppare per chiave', {
  s: 'Object.groupBy(array, (x) => chiave)', c: 'Divide gli elementi in gruppi secondo la chiave restituita.', q: 'groupby gruppi raggruppare categorie', d: 'ES2024', lv: 2,
  k: JS`
const contatti = [{ nome: 'Anna', gruppo: 'Famiglia' }, { nome: 'Luca', gruppo: 'Lavoro' }, { nome: 'Sara', gruppo: 'Famiglia' }]
const perGruppo = Object.groupBy(contatti, (c) => c.gruppo)
console.log(Object.keys(perGruppo))
`, u: "[ 'Famiglia', 'Lavoro' ]",
})
v('js.mappa', 'collezioni', 'Creare una mappa', {
  s: 'new Map([[chiave, valore]])', c: 'Una collezione chiave → valore con qualsiasi tipo di chiave e ordine di inserimento.', q: 'map dizionario hash chiave valore', co: 'mappa.crea',
  k: JS`
const telefoni = new Map([['Anna', '333 000 0101']])
telefoni.set('Marco', '333 000 0102')
console.log(telefoni.get('Marco'), telefoni.size)
`, u: '333 000 0102 2',
})
v('js.optional', 'oggetti', 'Leggere una proprietà che potrebbe mancare', {
  s: 'oggetto?.proprieta', c: 'Con `?.` ottieni `undefined` invece di un errore se l’oggetto è `null` o `undefined`.', q: 'optional chaining null undefined catena', lv: 2,
  k: JS`
const contatto = { nome: 'Anna' }
console.log(contatto.indirizzo?.citta)
`, u: 'undefined',
})
v('js.nullish', 'oggetti', 'Usare un valore predefinito', {
  s: 'valore ?? predefinito', c: 'Restituisce il predefinito solo se il valore è `null` o `undefined`.', q: 'nullish coalescing default', lv: 2,
  k: JS`
const telefono = null
console.log(telefono ?? 'nessun numero')
`, u: 'nessun numero',
})
v('js.destruttura', 'oggetti', 'Estrarre proprietà da un oggetto', {
  s: 'const { a, b = predefinito } = oggetto', c: 'Crea variabili con i valori delle proprietà, con un predefinito se mancano.', q: 'destructuring destrutturazione estrarre',
  k: JS`
const { nome, citta = 'sconosciuta' } = { nome: 'Sara' }
console.log(nome, citta)
`, u: 'Sara sconosciuta',
})
v('js.spread', 'oggetti', 'Copiare un oggetto cambiando un campo', {
  s: '{ ...oggetto, campo: valore }', c: 'Crea un oggetto nuovo con le proprietà del vecchio, più quelle che scrivi dopo.', q: 'spread copia clone immutabile',
  k: JS`
const anna = { nome: 'Anna', citta: 'Roma' }
const trasferita = { ...anna, citta: 'Milano' }
console.log(anna.citta, trasferita.citta)
`, u: 'Roma Milano',
})
v('js.funzione-freccia', 'funzioni', 'Definire una funzione freccia', {
  s: 'const nome = (parametri) => espressione', c: 'Una funzione breve; senza graffe restituisce subito l’espressione.', q: 'arrow function lambda => anonima', co: 'funzione.definisci',
  k: JS`
const saluta = (nome) => \`Ciao, \${nome}!\`
console.log(saluta('Marco'))
`, u: 'Ciao, Marco!',
})
v('js.for-intervallo', 'cicli', 'Ripetere per un intervallo di numeri', {
  s: 'for (let i = inizio; i < fine; i++)', c: 'Il ciclo classico con un contatore.', q: 'for contatore intervallo', co: 'ciclo.intervallo',
  k: JS`for (let i = 1; i < 4; i++) console.log(i)`, u: '1\n2\n3',
})
v('js.for-of', 'cicli', 'Ripetere per ogni elemento', {
  s: 'for (const x of iterabile) { … }', c: 'Scorre gli elementi di array, testi, mappe e insiemi.', q: 'for of foreach iterare elementi',
  k: JS`for (const nome of ['Anna', 'Marco']) console.log(nome)`, u: 'Anna\nMarco',
})
v('js.attendi', 'asincronia', 'Aspettare una promessa', {
  s: 'const valore = await promessa', c: 'Sospende la funzione `async` finché la promessa non si risolve.', q: 'await async promise asincrono attesa', lv: 2,
  k: JS`
const attendi = (ms) => new Promise((ok) => setTimeout(ok, ms))
await attendi(100)
console.log('fatto')
`, u: 'fatto',
})
v('js.promise-all', 'asincronia', 'Aspettare più promesse insieme', {
  s: 'await Promise.all([promessa1, promessa2])', c: 'Fa partire le promesse insieme e aspetta che finiscano tutte; restituisce i risultati in ordine.', q: 'promise all parallelo insieme await', lv: 2,
  k: JS`
const attendi = (ms, v) => new Promise((ok) => setTimeout(() => ok(v), ms))
const [a, b] = await Promise.all([attendi(50, 'Anna'), attendi(10, 'Marco')])
console.log(a, b)
`, u: 'Anna Marco',
})
v('js.try', 'errori', 'Gestire un errore', {
  s: 'try { … } catch (errore) { … }', c: 'Se il blocco `try` lancia un errore, l’esecuzione passa a `catch`.', q: 'try catch eccezione exception throw', co: 'errore.gestisci',
  k: JS`
try {
  JSON.parse('{ rotto')
} catch (errore) {
  console.log('JSON non valido:', errore.name)
}
`, u: 'JSON non valido: SyntaxError',
})

// ---------------------------------------------------------------- API del browser e Node
v('dom.query-selector', 'elementi', 'Trovare un elemento nella pagina', {
  s: 'document.querySelector(selettore)', c: 'Restituisce il primo elemento che corrisponde al selettore CSS, oppure `null`.', q: 'selettore elemento getelementbyid dom trovare',
  p: [HTML`<h1 id="titolo">Rubrica</h1>`],
  k: JS`
const titolo = document.querySelector('#titolo')
console.log(titolo.textContent)
`, u: 'Rubrica',
})
v('dom.ascolta-evento', 'eventi', 'Reagire a un clic', {
  s: "elemento.addEventListener('click', funzione)", c: 'Esegue la funzione ogni volta che l’evento accade sull’elemento.', q: 'evento click onclick listener pulsante',
  p: [HTML`<button>Aggiungi</button>`],
  k: JS`
const pulsante = document.querySelector('button')
pulsante.addEventListener('click', () => console.log('aggiunto'))
pulsante.click()
`, u: 'aggiunto',
})
v('dom.local-storage', 'memoria', 'Salvare un dato nel browser', {
  s: 'localStorage.setItem(chiave, valore)', c: 'Conserva un testo che resta anche chiudendo la pagina; per gli oggetti usa `JSON.stringify`.', q: 'localstorage memoria persistente salvare ricordare',
  k: JS`
localStorage.setItem('rubrica', JSON.stringify(['Anna', 'Marco']))
console.log(JSON.parse(localStorage.getItem('rubrica')).length)
`, u: '2',
})
const PREP_TXT_JS = JS`
import { writeFileSync } from 'node:fs'
writeFileSync('contatti.txt', 'Anna\nMarco\n')
`
v('node.leggi-righe', 'file', 'Leggere un file riga per riga', {
  s: 'readline.createInterface({ input: createReadStream(percorso) })', c: 'Legge un file grande una riga alla volta con `for await`.', q: 'readline righe linee stream', co: 'file.leggi-righe', lv: 2, p: [PREP_TXT_JS],
  k: JS`
import { createReadStream } from 'node:fs'
import { createInterface } from 'node:readline'

const righe = createInterface({ input: createReadStream('contatti.txt') })
for await (const riga of righe) console.log(riga)
`, u: 'Anna\nMarco',
})
v('node.leggi-tutto', 'file', 'Leggere tutto un file', {
  s: "await readFile(percorso, 'utf8')", c: 'Restituisce l’intero contenuto del file come testo.', q: 'readfile fs promises contenuto', co: 'file.leggi-tutto', p: [PREP_TXT_JS],
  k: JS`
import { readFile } from 'node:fs/promises'
console.log(await readFile('contatti.txt', 'utf8'))
`, u: 'Anna\nMarco',
})
v('node.scrivi', 'file', 'Scrivere un file', {
  s: 'await writeFile(percorso, testo)', c: 'Crea il file, o lo sovrascrive, con il testo dato.', q: 'writefile fs promises salvare', co: 'file.scrivi',
  k: JS`
import { readFile, writeFile } from 'node:fs/promises'
await writeFile('saluto.txt', 'Ciao!')
console.log(await readFile('saluto.txt', 'utf8'))
`, u: 'Ciao!',
})

// ---------------------------------------------------------------- Rust
v('rust.dividi', 'testi', 'Dividere un testo', {
  s: 'testo.split(separatore)', c: 'Restituisce un iteratore sulle parti; `collect` le raccoglie in un vettore.', q: 'split separare spezzare', co: 'testo.dividi',
  k: RS`
let parti: Vec<&str> = "Anna;Bianchi;Famiglia".split(';').collect();
println!("{:?}", parti);
`, u: '["Anna", "Bianchi", "Famiglia"]',
})
v('rust.unisci', 'testi', 'Unire testi con un separatore', {
  s: 'slice.join(separatore)', c: 'Incolla gli elementi di una slice di testi con il separatore in mezzo.', q: 'join concatenare', co: 'testo.unisci',
  k: RS`
let nomi = ["Anna", "Marco", "Sara"];
println!("{}", nomi.join(", "));
`, u: 'Anna, Marco, Sara',
})
v('rust.maiuscolo', 'testi', 'Mettere in maiuscolo', {
  s: 'testo.to_uppercase()', c: 'Restituisce una nuova `String` in maiuscolo.', q: 'uppercase lowercase', co: 'testo.maiuscolo',
  k: RS`println!("{}", "anna bianchi".to_uppercase());`, u: 'ANNA BIANCHI',
})
v('rust.contiene', 'testi', 'Controllare se un testo ne contiene un altro', {
  s: 'testo.contains(parte)', c: 'Vale `true` se la parte compare nel testo.', q: 'contains includes', co: 'testo.contiene',
  k: RS`println!("{}", "anna@example.com".contains("@example"));`, u: 'true',
})
v('rust.numero', 'numeri-date', 'Convertire un testo in numero', {
  s: 'testo.parse::<i32>()', c: 'Restituisce un `Result`: `Ok(numero)` o `Err` se il testo non è valido.', q: 'parse conversione cast i32', co: 'numero.da-testo',
  k: RS`
let n: i32 = "42".parse().unwrap();
println!("{}", n + 1);
`, u: '43',
})
v('rust.for-intervallo', 'cicli', 'Ripetere per un intervallo di numeri', {
  s: 'for i in inizio..fine', c: '`a..b` esclude la fine, `a..=b` la include.', q: 'for range intervallo contatore', co: 'ciclo.intervallo',
  k: RS`
for i in 1..4 {
    println!("{i}");
}
`, u: '1\n2\n3',
})
v('rust.fn', 'funzioni', 'Definire una funzione', {
  s: 'fn nome(parametro: Tipo) -> Ritorno', c: 'L’ultima espressione senza punto e virgola è il valore restituito.', q: 'fn function return', co: 'funzione.definisci',
  k: RS`
fn saluta(nome: &str) -> String {
    format!("Ciao, {nome}!")
}

fn main() {
    println!("{}", saluta("Marco"));
}
`, u: 'Ciao, Marco!',
})
v('rust.vec', 'collezioni', 'Creare un vettore', {
  s: 'vec![a, b, c]', c: 'Un elenco che cresce: `push` aggiunge in fondo, `len` dice quanti elementi ha.', q: 'vec vettore push array lista', co: 'lista.crea',
  k: RS`
let mut nomi = vec!["Anna", "Marco"];
nomi.push("Sara");
println!("{:?} ({} nomi)", nomi, nomi.len());
`, u: '["Anna", "Marco", "Sara"] (3 nomi)',
})
v('rust.doppioni', 'collezioni', 'Togliere i doppioni da un vettore', {
  s: 'v.sort(); v.dedup();', c: 'Ordina e poi toglie i doppioni **consecutivi**; l’ordine originale si perde.', q: 'dedup duplicati unici hashset', co: 'lista.doppioni',
  k: RS`
let mut gruppi = vec!["Lavoro", "Amici", "Lavoro", "Famiglia"];
gruppi.sort();
gruppi.dedup();
println!("{:?}", gruppi);
`, u: '["Amici", "Famiglia", "Lavoro"]',
})
v('rust.ordina', 'collezioni', 'Ordinare un vettore', {
  s: 'v.sort() · v.sort_by(|a, b| …)', c: 'Ordina sul posto; `sort_by` accetta un confronto personalizzato.', q: 'sort ordine sort_by', co: 'lista.ordina',
  k: RS`
let mut eta = vec![34, 28, 41];
eta.sort();
println!("{:?}", eta);
`, u: '[28, 34, 41]',
})
v('rust.filtra', 'collezioni', 'Filtrare un vettore', {
  s: 'iter().filter(|x| condizione).collect()', c: 'Tiene gli elementi per cui la chiusura restituisce `true`.', q: 'filter iter collect closure', co: 'lista.filtra', lv: 2,
  k: RS`
let eta = vec![17, 34, 15, 41];
let adulti: Vec<_> = eta.iter().filter(|&&e| e >= 18).collect();
println!("{:?}", adulti);
`, u: '[34, 41]',
})
v('rust.map', 'collezioni', 'Trasformare ogni elemento', {
  s: 'iter().map(|x| nuovo).collect()', c: 'Applica la chiusura a ogni elemento e raccoglie i risultati.', q: 'map iter collect closure', co: 'lista.mappa', lv: 2,
  k: RS`
let nomi = ["anna", "marco"];
let maiuscoli: Vec<String> = nomi.iter().map(|n| n.to_uppercase()).collect();
println!("{:?}", maiuscoli);
`, u: '["ANNA", "MARCO"]',
})
v('rust.hashmap', 'collezioni', 'Creare una mappa', {
  s: 'HashMap::new()', c: 'Una tabella chiave → valore; `insert` aggiunge, `get` legge.', q: 'hashmap dizionario map chiave valore', co: 'mappa.crea',
  k: RS`
use std::collections::HashMap;

let mut telefoni = HashMap::new();
telefoni.insert("Anna", "333 000 0101");
println!("{}", telefoni["Anna"]);
`, u: '333 000 0101',
})
v('rust.result', 'errori', 'Gestire un errore con Result', {
  s: 'match risultato { Ok(v) => …, Err(e) => … }', c: 'Le funzioni che possono fallire restituiscono `Result`: lo esamini con `match` o lo passi su con `?`.', q: 'result err ok match errore', co: 'errore.gestisci',
  k: RS`
match "abc".parse::<i32>() {
    Ok(n) => println!("Numero: {n}"),
    Err(e) => println!("Non è un numero: {e}"),
}
`, u: 'Non è un numero: invalid digit found in string',
})
v('rust.option', 'errori', 'Gestire un valore che può mancare', {
  s: 'Option<T> · if let Some(x) = …', c: 'Al posto di `null` Rust usa `Option`: `Some(valore)` o `None`.', q: 'option some none null mancante', lv: 2,
  k: RS`
let telefoni = ["333 000 0101"];
match telefoni.get(3) {
    Some(t) => println!("{t}"),
    None => println!("nessun telefono"),
}
`, u: 'nessun telefono',
})
v('rust.leggi-righe', 'file', 'Leggere un file riga per riga', {
  s: 'BufReader::new(File::open(percorso)?).lines()', c: 'Legge il file con un buffer e restituisce le righe una alla volta.', q: 'bufreader lines righe linee file', co: 'file.leggi-righe', lv: 2, p: [PREP_TXT_SH],
  k: RS`
use std::fs::File;
use std::io::{BufRead, BufReader};

let file = File::open("contatti.txt").unwrap();
for riga in BufReader::new(file).lines() {
    println!("{}", riga.unwrap());
}
`, u: 'Anna\nMarco',
})
v('rust.leggi-tutto', 'file', 'Leggere tutto un file', {
  s: 'fs::read_to_string(percorso)?', c: 'Restituisce l’intero file come `String`.', q: 'read_to_string fs contenuto', co: 'file.leggi-tutto', p: [PREP_TXT_SH],
  k: RS`
use std::fs;

let testo = fs::read_to_string("contatti.txt").expect("file mancante");
print!("{testo}");
`, u: 'Anna\nMarco',
})

// ---------------------------------------------------------------- Go
v('go.dividi', 'testi', 'Dividere un testo', {
  s: 'strings.Split(testo, separatore)', c: 'Restituisce uno slice con le parti del testo.', q: 'split separare spezzare', co: 'testo.dividi',
  k: GO`
import (
	"fmt"
	"strings"
)

fmt.Println(strings.Split("Anna;Bianchi;Famiglia", ";"))
`, u: '[Anna Bianchi Famiglia]',
})
v('go.unisci', 'testi', 'Unire testi con un separatore', {
  s: 'strings.Join(slice, separatore)', c: 'Incolla gli elementi dello slice con il separatore in mezzo.', q: 'join concatenare', co: 'testo.unisci',
  k: GO`
import (
	"fmt"
	"strings"
)

fmt.Println(strings.Join([]string{"Anna", "Marco", "Sara"}, ", "))
`, u: 'Anna, Marco, Sara',
})
v('go.maiuscolo', 'testi', 'Mettere in maiuscolo', {
  s: 'strings.ToUpper(testo)', c: 'Restituisce il testo in maiuscolo; `ToLower` fa il contrario.', q: 'toupper uppercase', co: 'testo.maiuscolo',
  k: GO`
import (
	"fmt"
	"strings"
)

fmt.Println(strings.ToUpper("anna bianchi"))
`, u: 'ANNA BIANCHI',
})
v('go.contiene', 'testi', 'Controllare se un testo ne contiene un altro', {
  s: 'strings.Contains(testo, parte)', c: 'Vale `true` se la parte compare nel testo.', q: 'contains includes', co: 'testo.contiene',
  k: GO`
import (
	"fmt"
	"strings"
)

fmt.Println(strings.Contains("anna@example.com", "@example"))
`, u: 'true',
})
v('go.numero', 'numeri-date', 'Convertire un testo in numero', {
  s: 'strconv.Atoi(testo)', c: 'Restituisce il numero e un errore, da controllare sempre.', q: 'atoi strconv parse conversione', co: 'numero.da-testo',
  k: GO`
import (
	"fmt"
	"strconv"
)

n, err := strconv.Atoi("42")
if err != nil {
	fmt.Println("non è un numero")
}
fmt.Println(n + 1)
`, u: '43',
})
v('go.oggi', 'numeri-date', 'Ottenere la data e l’ora attuali', {
  s: 'time.Now()', c: 'Restituisce l’istante attuale; `Format` usa come modello la data 02/01/2006 15:04.', q: 'time now oggi adesso orario format', co: 'data.adesso',
  k: GO`
import (
	"fmt"
	"time"
)

fmt.Println(time.Now().Format("02/01/2006 15:04"))
`,
})
v('go.for', 'cicli', 'Ripetere per un intervallo di numeri', {
  s: 'for i := inizio; i < fine; i++ { … }', c: 'In Go c’è solo `for`: fa anche da `while`.', q: 'for contatore intervallo while', co: 'ciclo.intervallo',
  k: GO`
import "fmt"

for i := 1; i < 4; i++ {
	fmt.Println(i)
}
`, u: '1\n2\n3',
})
v('go.ordina', 'collezioni', 'Ordinare uno slice', {
  s: 'slices.Sort(slice)', c: 'Ordina lo slice sul posto in ordine crescente.', q: 'sort slices ordine', co: 'lista.ordina',
  k: GO`
import (
	"fmt"
	"slices"
)

eta := []int{34, 28, 41}
slices.Sort(eta)
fmt.Println(eta)
`, u: '[28 34 41]',
})
v('go.mappa', 'collezioni', 'Creare una mappa', {
  s: 'map[Chiave]Valore{…}', c: 'Una tabella chiave → valore; leggere una chiave mancante dà il valore zero.', q: 'map dizionario hash chiave valore', co: 'mappa.crea',
  k: GO`
import "fmt"

telefoni := map[string]string{"Anna": "333 000 0101"}
telefoni["Marco"] = "333 000 0102"
fmt.Println(telefoni["Marco"], len(telefoni))
`, u: '333 000 0102 2',
})
v('go.errore', 'errori', 'Gestire un errore', {
  s: 'if err != nil { … }', c: 'Le funzioni restituiscono l’errore come ultimo valore: lo controlli subito.', q: 'error err nil errore', co: 'errore.gestisci',
  k: GO`
import (
	"errors"
	"fmt"
)

func dividi(a, b int) (int, error) {
	if b == 0 {
		return 0, errors.New("divisione per zero")
	}
	return a / b, nil
}

func main() {
	if _, err := dividi(4, 0); err != nil {
		fmt.Println("errore:", err)
	}
}
`, u: 'errore: divisione per zero',
})
v('go.leggi-righe', 'file', 'Leggere un file riga per riga', {
  s: 'bufio.NewScanner(file)', c: 'Lo scanner legge una riga a ogni chiamata di `Scan`.', q: 'bufio scanner righe linee', co: 'file.leggi-righe', p: [PREP_TXT_SH],
  k: GO`
import (
	"bufio"
	"fmt"
	"os"
)

f, err := os.Open("contatti.txt")
if err != nil {
	panic(err)
}
defer f.Close()
righe := bufio.NewScanner(f)
for righe.Scan() {
	fmt.Println(righe.Text())
}
`, u: 'Anna\nMarco',
})
v('go.leggi-tutto', 'file', 'Leggere tutto un file', {
  s: 'os.ReadFile(percorso)', c: 'Restituisce il contenuto in byte e un errore.', q: 'readfile os contenuto', co: 'file.leggi-tutto', p: [PREP_TXT_SH],
  k: GO`
import (
	"fmt"
	"os"
)

dati, err := os.ReadFile("contatti.txt")
if err != nil {
	panic(err)
}
fmt.Print(string(dati))
`, u: 'Anna\nMarco',
})

// ---------------------------------------------------------------- C#
v('cs.dividi', 'testi', 'Dividere un testo', {
  s: 'testo.Split(separatore)', c: 'Restituisce un array con le parti del testo.', q: 'split separare spezzare', co: 'testo.dividi',
  k: CS`
var parti = "Anna;Bianchi;Famiglia".Split(';');
Console.WriteLine(string.Join(" | ", parti));
`, u: 'Anna | Bianchi | Famiglia',
})
v('cs.unisci', 'testi', 'Unire testi con un separatore', {
  s: 'string.Join(separatore, elementi)', c: 'Incolla gli elementi con il separatore in mezzo.', q: 'join concatenare', co: 'testo.unisci',
  k: CS`Console.WriteLine(string.Join(", ", new[] { "Anna", "Marco", "Sara" }));`, u: 'Anna, Marco, Sara',
})
v('cs.maiuscolo', 'testi', 'Mettere in maiuscolo', {
  s: 'testo.ToUpper()', c: 'Restituisce il testo in maiuscolo; `ToLower` fa il contrario.', q: 'toupper uppercase', co: 'testo.maiuscolo',
  k: CS`Console.WriteLine("anna bianchi".ToUpper());`, u: 'ANNA BIANCHI',
})
v('cs.contiene', 'testi', 'Controllare se un testo ne contiene un altro', {
  s: 'testo.Contains(parte)', c: 'Vale `true` se la parte compare nel testo.', q: 'contains includes', co: 'testo.contiene',
  k: CS`Console.WriteLine("anna@example.com".Contains("@example"));`, u: 'True',
})
v('cs.numero', 'numeri-date', 'Convertire un testo in numero', {
  s: 'int.Parse(testo)', c: 'Converte il testo in intero; se non è valido lancia `FormatException`.', q: 'parse tryparse conversione cast', co: 'numero.da-testo',
  n: 'Con `int.TryParse` eviti l’eccezione quando il testo potrebbe non essere un numero.',
  k: CS`
int n = int.Parse("42");
Console.WriteLine(n + 1);
`, u: '43',
})
v('cs.oggi', 'numeri-date', 'Ottenere la data e l’ora attuali', {
  s: 'DateTime.Now', c: 'Data e ora locali di adesso; `ToString` le formatta.', q: 'datetime now oggi adesso orario', co: 'data.adesso',
  k: CS`Console.WriteLine(DateTime.Now.ToString("dd/MM/yyyy HH:mm"));`,
})
v('cs.for', 'cicli', 'Ripetere per un intervallo di numeri', {
  s: 'for (int i = inizio; i < fine; i++)', c: 'Il ciclo classico con un contatore.', q: 'for contatore intervallo', co: 'ciclo.intervallo',
  k: CS`
for (int i = 1; i < 4; i++)
    Console.WriteLine(i);
`, u: '1\n2\n3',
})
v('cs.ordina', 'collezioni', 'Ordinare una lista', {
  s: 'lista.Sort() · elenco.Order()', c: '`Sort` ordina sul posto; con LINQ `Order` e `OrderBy` restituiscono una sequenza nuova.', q: 'sort orderby linq ordine', co: 'lista.ordina',
  k: CS`
List<int> eta = [34, 28, 41];
eta.Sort();
Console.WriteLine(string.Join(", ", eta));
`, u: '28, 34, 41',
})
v('cs.doppioni', 'collezioni', 'Togliere i doppioni', {
  s: 'elenco.Distinct()', c: 'Restituisce gli elementi senza ripetizioni, nell’ordine in cui compaiono.', q: 'distinct duplicati unici linq', co: 'lista.doppioni',
  k: CS`
string[] gruppi = ["Amici", "Lavoro", "Amici"];
Console.WriteLine(string.Join(", ", gruppi.Distinct()));
`, u: 'Amici, Lavoro',
})
v('cs.filtra', 'collezioni', 'Filtrare una sequenza', {
  s: 'elenco.Where(x => condizione)', c: 'Tiene gli elementi che rispettano la condizione (LINQ).', q: 'where filter linq', co: 'lista.filtra',
  k: CS`
int[] eta = [17, 34, 15, 41];
Console.WriteLine(string.Join(", ", eta.Where(e => e >= 18)));
`, u: '34, 41',
})
v('cs.map', 'collezioni', 'Trasformare ogni elemento', {
  s: 'elenco.Select(x => nuovo)', c: 'Applica la funzione a ogni elemento (LINQ).', q: 'select map linq proiezione', co: 'lista.mappa',
  k: CS`
string[] nomi = ["anna", "marco"];
Console.WriteLine(string.Join(", ", nomi.Select(n => n.ToUpper())));
`, u: 'ANNA, MARCO',
})
v('cs.dizionario', 'collezioni', 'Creare un dizionario', {
  s: 'new Dictionary<TChiave, TValore>()', c: 'Una tabella chiave → valore; l’indice `[chiave]` legge e scrive.', q: 'dictionary dizionario map hash chiave valore', co: 'mappa.crea',
  k: CS`
var telefoni = new Dictionary<string, string> { ["Anna"] = "333 000 0101" };
telefoni["Marco"] = "333 000 0102";
Console.WriteLine($"{telefoni["Marco"]} ({telefoni.Count})");
`, u: '333 000 0102 (2)',
})
v('cs.try', 'errori', 'Gestire un errore', {
  s: 'try { … } catch (Tipo e) { … }', c: 'Se il blocco lancia l’eccezione indicata, l’esecuzione passa al `catch`.', q: 'try catch exception eccezione', co: 'errore.gestisci',
  k: CS`
try
{
    int.Parse("abc");
}
catch (FormatException e)
{
    Console.WriteLine($"Non è un numero: {e.GetType().Name}");
}
`, u: 'Non è un numero: FormatException',
})
v('cs.leggi-righe', 'file', 'Leggere un file riga per riga', {
  s: 'File.ReadLines(percorso)', c: 'Restituisce le righe una alla volta, senza caricare tutto il file.', q: 'readlines righe linee file', co: 'file.leggi-righe', p: [PREP_TXT_SH],
  k: CS`
foreach (var riga in File.ReadLines("contatti.txt"))
    Console.WriteLine(riga);
`, u: 'Anna\nMarco',
})
v('cs.leggi-tutto', 'file', 'Leggere tutto un file', {
  s: 'File.ReadAllText(percorso)', c: 'Restituisce l’intero contenuto come stringa.', q: 'readalltext contenuto', co: 'file.leggi-tutto', p: [PREP_TXT_SH],
  k: CS`Console.Write(File.ReadAllText("contatti.txt"));`, u: 'Anna\nMarco',
})
v('cs.scrivi', 'file', 'Scrivere un file', {
  s: 'File.WriteAllText(percorso, testo)', c: 'Crea il file, o lo sovrascrive, con il testo dato.', q: 'writealltext salvare', co: 'file.scrivi',
  k: CS`
File.WriteAllText("saluto.txt", "Ciao!");
Console.WriteLine(File.ReadAllText("saluto.txt"));
`, u: 'Ciao!',
})

// ---------------------------------------------------------------- Java
v('java.dividi', 'testi', 'Dividere un testo', {
  s: 'testo.split(regex)', c: 'Restituisce un array; il separatore è un’espressione regolare.', q: 'split separare spezzare', co: 'testo.dividi',
  k: JV`
String[] parti = "Anna;Bianchi;Famiglia".split(";");
System.out.println(String.join(" | ", parti));
`, u: 'Anna | Bianchi | Famiglia',
})
v('java.unisci', 'testi', 'Unire testi con un separatore', {
  s: 'String.join(separatore, elementi)', c: 'Incolla gli elementi con il separatore in mezzo.', q: 'join concatenare', co: 'testo.unisci',
  k: JV`System.out.println(String.join(", ", "Anna", "Marco", "Sara"));`, u: 'Anna, Marco, Sara',
})
v('java.maiuscolo', 'testi', 'Mettere in maiuscolo', {
  s: 'testo.toUpperCase()', c: 'Restituisce il testo in maiuscolo.', q: 'touppercase uppercase', co: 'testo.maiuscolo',
  k: JV`System.out.println("anna bianchi".toUpperCase());`, u: 'ANNA BIANCHI',
})
v('java.contiene', 'testi', 'Controllare se un testo ne contiene un altro', {
  s: 'testo.contains(parte)', c: 'Vale `true` se la parte compare nel testo.', q: 'contains includes', co: 'testo.contiene',
  k: JV`System.out.println("anna@example.com".contains("@example"));`, u: 'true',
})
v('java.numero', 'numeri', 'Convertire un testo in numero', {
  s: 'Integer.parseInt(testo)', c: 'Converte il testo in `int`; se non è valido lancia `NumberFormatException`.', q: 'parseint conversione cast integer', co: 'numero.da-testo',
  k: JV`
int n = Integer.parseInt("42");
System.out.println(n + 1);
`, u: '43',
})
v('java.for', 'cicli', 'Ripetere per un intervallo di numeri', {
  s: 'for (int i = inizio; i < fine; i++)', c: 'Il ciclo classico con un contatore.', q: 'for contatore intervallo', co: 'ciclo.intervallo',
  k: JV`
for (int i = 1; i < 4; i++) {
    System.out.println(i);
}
`, u: '1\n2\n3',
})
v('java.lista', 'collezioni', 'Creare una lista e aggiungere elementi', {
  s: 'List<T> lista = new ArrayList<>()', c: 'Una lista che cresce; `add` aggiunge in fondo, `size` conta.', q: 'arraylist list add array', co: 'lista.crea',
  k: JV`
import java.util.ArrayList;
import java.util.List;

List<String> nomi = new ArrayList<>();
nomi.add("Anna");
nomi.add("Marco");
System.out.println(nomi + " " + nomi.size());
`, u: '[Anna, Marco] 2',
})
v('java.ordina', 'collezioni', 'Ordinare una lista', {
  s: 'Collections.sort(lista)', c: 'Ordina la lista sul posto in ordine naturale.', q: 'sort collections comparator ordine', co: 'lista.ordina',
  k: JV`
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

List<Integer> eta = new ArrayList<>(List.of(34, 28, 41));
Collections.sort(eta);
System.out.println(eta);
`, u: '[28, 34, 41]',
})
v('java.doppioni', 'collezioni', 'Togliere i doppioni', {
  s: 'lista.stream().distinct().toList()', c: 'Restituisce una lista senza ripetizioni, nell’ordine originale.', q: 'distinct duplicati unici stream', co: 'lista.doppioni', lv: 2,
  k: JV`
import java.util.List;

List<String> gruppi = List.of("Amici", "Lavoro", "Amici");
System.out.println(gruppi.stream().distinct().toList());
`, u: '[Amici, Lavoro]',
})
v('java.filtra', 'collezioni', 'Filtrare una lista', {
  s: 'stream().filter(x -> condizione)', c: 'Tiene gli elementi che rispettano la condizione.', q: 'filter stream lambda', co: 'lista.filtra', lv: 2,
  k: JV`
import java.util.List;

List<Integer> eta = List.of(17, 34, 15, 41);
System.out.println(eta.stream().filter(e -> e >= 18).toList());
`, u: '[34, 41]',
})
v('java.map', 'collezioni', 'Trasformare ogni elemento', {
  s: 'stream().map(funzione)', c: 'Applica la funzione a ogni elemento.', q: 'map stream lambda', co: 'lista.mappa', lv: 2,
  k: JV`
import java.util.List;

List<String> nomi = List.of("anna", "marco");
System.out.println(nomi.stream().map(String::toUpperCase).toList());
`, u: '[ANNA, MARCO]',
})
v('java.mappa', 'collezioni', 'Creare una mappa', {
  s: 'Map<K, V> mappa = new HashMap<>()', c: 'Una tabella chiave → valore; `put` scrive, `get` legge.', q: 'hashmap map dizionario chiave valore', co: 'mappa.crea',
  k: JV`
import java.util.HashMap;
import java.util.Map;

Map<String, String> telefoni = new HashMap<>();
telefoni.put("Anna", "333 000 0101");
System.out.println(telefoni.get("Anna"));
`, u: '333 000 0101',
})
v('java.try', 'errori', 'Gestire un’eccezione', {
  s: 'try { … } catch (Tipo e) { … }', c: 'Se il blocco lancia l’eccezione indicata, l’esecuzione passa al `catch`.', q: 'try catch exception errore', co: 'errore.gestisci',
  k: JV`
try {
    Integer.parseInt("abc");
} catch (NumberFormatException e) {
    System.out.println("Non è un numero: " + e.getMessage());
}
`, u: 'Non è un numero: For input string: "abc"',
})
v('java.leggi-righe', 'file', 'Leggere un file riga per riga', {
  s: 'Files.readAllLines(Path.of(percorso))', c: 'Restituisce tutte le righe in una lista; per file enormi usa `Files.lines`.', q: 'files readalllines path righe linee', co: 'file.leggi-righe', p: [PREP_TXT_SH],
  k: JV`
import java.nio.file.Files;
import java.nio.file.Path;

for (String riga : Files.readAllLines(Path.of("contatti.txt"))) {
    System.out.println(riga);
}
`, u: 'Anna\nMarco',
})

// ---------------------------------------------------------------- C++
v('cpp.vector', 'collezioni', 'Creare un vettore', {
  s: 'std::vector<int> v{valori}', c: 'Un array che cresce: `push_back` aggiunge in fondo, `size` conta gli elementi.', q: 'vector vettore array push_back', co: 'lista.crea',
  k: CPP`
#include <iostream>
#include <vector>

std::vector<int> eta{34, 28, 41};
eta.push_back(19);
std::cout << eta.size() << " elementi, il primo è " << eta[0] << '\n';
`, u: '4 elementi, il primo è 34',
})
v('cpp.ordina', 'collezioni', 'Ordinare un vettore', {
  s: 'std::ranges::sort(contenitore)', c: 'Ordina sul posto in ordine crescente.', q: 'sort algorithm ranges ordine', co: 'lista.ordina', d: 'C++20',
  k: CPP`
#include <algorithm>
#include <iostream>
#include <vector>

std::vector<int> eta{34, 28, 41};
std::ranges::sort(eta);
for (int e : eta) std::cout << e << ' ';
`, u: '28 34 41',
})
v('cpp.doppioni', 'collezioni', 'Togliere i doppioni da un vettore', {
  s: 'sort + std::unique + erase', c: 'Ordina, sposta i doppioni in fondo con `unique` e li cancella con `erase`.', q: 'unique erase duplicati', co: 'lista.doppioni', lv: 2,
  k: CPP`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

std::vector<std::string> g{"Lavoro", "Amici", "Lavoro"};
std::ranges::sort(g);
g.erase(std::unique(g.begin(), g.end()), g.end());
for (const auto& x : g) std::cout << x << ' ';
`, u: 'Amici Lavoro',
})
v('cpp.mappa', 'collezioni', 'Creare una mappa', {
  s: 'std::map<Chiave, Valore>', c: 'Una mappa ordinata per chiave; l’indice `[chiave]` crea la voce se manca.', q: 'map unordered_map dizionario', co: 'mappa.crea',
  k: CPP`
#include <iostream>
#include <map>
#include <string>

std::map<std::string, std::string> telefoni{{"Anna", "333 000 0101"}};
telefoni["Marco"] = "333 000 0102";
std::cout << telefoni["Marco"] << " (" << telefoni.size() << ")\n";
`, u: '333 000 0102 (2)',
})
v('cpp.maiuscolo', 'testi', 'Mettere in maiuscolo', {
  s: 'std::ranges::transform(s, s.begin(), toupper)', c: 'Trasforma ogni carattere con `std::toupper`.', q: 'toupper uppercase transform', co: 'testo.maiuscolo', lv: 2,
  k: CPP`
#include <algorithm>
#include <cctype>
#include <iostream>
#include <string>

std::string nome = "anna";
std::ranges::transform(nome, nome.begin(), [](unsigned char c) { return std::toupper(c); });
std::cout << nome << '\n';
`, u: 'ANNA',
})
v('cpp.contiene', 'testi', 'Controllare se un testo ne contiene un altro', {
  s: 'testo.contains(parte)', c: 'Vale `true` se la parte compare nel testo.', q: 'contains find npos', co: 'testo.contiene', d: 'C++23',
  k: CPP`
#include <iostream>
#include <string>

std::string email = "anna@example.com";
std::cout << std::boolalpha << email.contains("@example") << '\n';
`, u: 'true',
})
v('cpp.numero', 'numeri', 'Convertire un testo in numero', {
  s: 'std::stoi(testo)', c: 'Converte il testo in `int`; lancia `std::invalid_argument` se non è valido.', q: 'stoi conversione cast parse', co: 'numero.da-testo',
  k: CPP`
#include <iostream>
#include <string>

int n = std::stoi("42");
std::cout << n + 1 << '\n';
`, u: '43',
})
v('cpp.for', 'cicli', 'Ripetere per un intervallo di numeri', {
  s: 'for (int i = inizio; i < fine; ++i)', c: 'Il ciclo classico con un contatore.', q: 'for contatore intervallo', co: 'ciclo.intervallo',
  k: CPP`
#include <iostream>

for (int i = 1; i < 4; ++i) std::cout << i << '\n';
`, u: '1\n2\n3',
})
v('cpp.leggi-righe', 'file', 'Leggere un file riga per riga', {
  s: 'std::getline(file, riga)', c: 'Legge una riga alla volta finché il file non finisce.', q: 'getline ifstream righe linee', co: 'file.leggi-righe', p: [PREP_TXT_SH],
  k: CPP`
#include <fstream>
#include <iostream>
#include <string>

std::ifstream file("contatti.txt");
std::string riga;
while (std::getline(file, riga)) std::cout << riga << '\n';
`, u: 'Anna\nMarco',
})

// ---------------------------------------------------------------- SQL
v('sql.select-tutto', 'leggere', 'Leggere tutte le righe di una tabella', {
  s: 'SELECT * FROM tabella', c: 'Restituisce tutte le colonne di tutte le righe. Comodo per guardare; nel codice elenca le colonne.', q: 'select tutto asterisco intera',
  k: SQL`SELECT * FROM gruppi;`, u: '1|Famiglia\n2|Amici\n3|Lavoro',
})
v('sql.select-colonne', 'leggere', 'Scegliere le colonne', {
  s: 'SELECT colonna1, colonna2 FROM tabella', c: 'Restituisce solo le colonne elencate, nell’ordine scritto.', q: 'select colonne campi',
  k: SQL`SELECT nome, telefono FROM contatti LIMIT 2;`, u: 'Anna|333 000 0101\nMarco|333 000 0102',
})
v('sql.order-by', 'leggere', 'Ordinare i risultati', {
  s: 'ORDER BY colonna [ASC | DESC]', c: 'Ordina le righe; `DESC` dal più grande al più piccolo.', q: 'order by sort ordinamento crescente decrescente',
  k: SQL`SELECT nome, nato FROM contatti WHERE nato IS NOT NULL ORDER BY nato DESC LIMIT 2;`, u: 'Elena|2001-09-15\nGiulia|1998-02-21',
})
v('sql.limit', 'leggere', 'Prendere solo le prime righe', {
  s: 'LIMIT quante OFFSET da_saltare', c: 'Limita il numero di righe; con `OFFSET` salti le prime (per le pagine).', q: 'limit offset paginazione top prime',
  k: SQL`SELECT nome FROM contatti ORDER BY nome LIMIT 3;`, u: 'Anna\nDavide\nElena',
})
v('sql.distinct', 'leggere', 'Togliere i doppioni dai risultati', {
  s: 'SELECT DISTINCT colonna FROM tabella', c: 'Restituisce ogni combinazione di valori una volta sola.', q: 'distinct duplicati unici doppioni',
  k: SQL`SELECT DISTINCT citta FROM contatti WHERE citta IS NOT NULL ORDER BY citta;`, u: 'Bologna\nMilano\nNapoli\nRoma\nTorino',
})
v('sql.where', 'filtrare', 'Filtrare le righe con una condizione', {
  s: 'SELECT … FROM tabella WHERE condizione', c: 'Tiene solo le righe per cui la condizione è vera.', q: 'where condizione filtro',
  k: SQL`SELECT nome FROM contatti WHERE citta = 'Milano';`, u: 'Marco\nLuca',
})
v('sql.like', 'filtrare', 'Cercare per una parte del testo', {
  s: "WHERE colonna LIKE 'modello%'", c: '`%` sta per «qualsiasi testo», `_` per «un carattere».', q: 'like contiene inizia jolly pattern',
  k: SQL`SELECT nome FROM contatti WHERE email LIKE 'm%';`, u: 'Marco',
})
v('sql.is-null', 'filtrare', 'Trovare i valori mancanti', {
  s: 'WHERE colonna IS NULL', c: 'Il confronto `= NULL` non trova niente: usa `IS NULL` o `IS NOT NULL`.', q: 'null mancante vuoto is null',
  k: SQL`SELECT nome FROM contatti WHERE email IS NULL;`, u: 'Davide',
})
v('sql.inner-join', 'unire', 'Unire due tabelle', {
  s: 'SELECT … FROM a JOIN b ON a.chiave = b.chiave', c: 'Restituisce solo le righe che hanno una corrispondenza in **entrambe** le tabelle.', q: 'join inner relazione chiave esterna combinare', vedi: ['sql.left-join'],
  k: SQL`
SELECT c.nome, g.nome AS gruppo
FROM contatti c
JOIN gruppi g ON g.id = c.gruppo_id
WHERE c.citta = 'Roma';
`, u: 'Anna|Famiglia',
})
v('sql.left-join', 'unire', 'Unire tenendo tutte le righe di sinistra', {
  s: 'SELECT … FROM a LEFT JOIN b ON …', c: 'Tiene **tutte** le righe della tabella di sinistra; dove manca la corrispondenza mette `NULL`.', q: 'left join outer esterno null mancanti', lv: 2, vedi: ['sql.inner-join'],
  k: SQL`
SELECT c.nome, g.nome AS gruppo
FROM contatti c
LEFT JOIN gruppi g ON g.id = c.gruppo_id
WHERE c.citta = 'Roma';
`, u: 'Anna|Famiglia\nDavide|',
})
v('sql.group-by', 'raggruppare', 'Contare per gruppo', {
  s: 'SELECT colonna, COUNT(*) FROM tabella GROUP BY colonna', c: 'Raccoglie le righe con lo stesso valore e calcola un totale per ciascun gruppo.', q: 'group by count conteggio aggregare totale',
  k: SQL`
SELECT g.nome, COUNT(*) AS quanti
FROM contatti c JOIN gruppi g ON g.id = c.gruppo_id
GROUP BY g.nome
ORDER BY quanti DESC, g.nome;
`, u: 'Amici|3\nFamiglia|2\nLavoro|2',
})
v('sql.having', 'raggruppare', 'Filtrare i gruppi', {
  s: 'GROUP BY … HAVING condizione', c: '`HAVING` filtra dopo il raggruppamento, `WHERE` prima.', q: 'having group by somma filtro aggregato', lv: 2,
  k: SQL`
SELECT contatto_id, SUM(minuti) AS totale
FROM chiamate
GROUP BY contatto_id
HAVING SUM(minuti) > 15
ORDER BY contatto_id;
`, u: '1|19\n2|22\n3|25',
})
v('sql.insert', 'modificare', 'Inserire una riga', {
  s: 'INSERT INTO tabella (colonne) VALUES (valori)', c: 'Aggiunge una riga; le colonne non elencate prendono il valore predefinito.', q: 'insert aggiungere nuovo record',
  k: SQL`
INSERT INTO gruppi (nome) VALUES ('Palestra');
SELECT id, nome FROM gruppi WHERE nome = 'Palestra';
`, u: '4|Palestra',
})
v('sql.update', 'modificare', 'Modificare delle righe', {
  s: 'UPDATE tabella SET colonna = valore WHERE condizione', c: 'Cambia i valori delle righe che rispettano la condizione.', q: 'update modificare cambiare aggiornare',
  n: 'Senza `WHERE` cambi **tutte** le righe della tabella.',
  k: SQL`
UPDATE contatti SET citta = 'Torino' WHERE nome = 'Sara';
SELECT nome, citta FROM contatti WHERE nome = 'Sara';
`, u: 'Sara|Torino',
})
v('sql.delete', 'modificare', 'Cancellare delle righe', {
  s: 'DELETE FROM tabella WHERE condizione', c: 'Cancella le righe che rispettano la condizione.', q: 'delete rimuovere togliere',
  k: SQL`
DELETE FROM chiamate WHERE minuti < 5;
SELECT COUNT(*) FROM chiamate;
`, u: '5',
})

// ---------------------------------------------------------------- Git
v('git.init', 'base', 'Creare un repository', {
  s: 'git init', c: 'Crea la cartella nascosta `.git` e comincia a tenere la cronologia qui.', q: 'init repository nuovo progetto',
  k: SH`
git init -q rubrica
ls -A rubrica
`, u: '.git',
})
v('git.status', 'base', 'Vedere lo stato dei file', {
  s: 'git status --short', c: 'Elenca i file nuovi, modificati e pronti per il commit.', q: 'status stato modificati',
  k: SH`
git init -q
echo ciao > nota.txt
git status --short
`, u: '?? nota.txt',
})
v('git.add', 'base', 'Preparare i file per il commit', {
  s: 'git add percorso', c: 'Mette le modifiche nell’area di preparazione: entreranno nel prossimo commit.', q: 'add stage staging indice',
  k: SH`
git init -q
echo ciao > nota.txt
git add nota.txt
git status --short
`, u: 'A  nota.txt',
})
v('git.commit', 'base', 'Registrare un commit', {
  s: 'git commit -m "messaggio"', c: 'Salva nella cronologia le modifiche preparate, con un messaggio.', q: 'commit salvare versione messaggio',
  k: SH`
git init -q
echo ciao > nota.txt
git add nota.txt
git commit -q -m "Prima nota"
git log --oneline | wc -l
`, u: '1',
})
v('git.log', 'base', 'Vedere la cronologia dei commit', {
  s: 'git log --oneline', c: 'Mostra i commit dal più recente, uno per riga.', q: 'log storia history cronologia',
  k: SH`
git init -q
git commit -q --allow-empty -m "Inizio"
git log --oneline
`,
})
v('git.annulla-ultimo-commit', 'annullare', 'Annullare l’ultimo commit tenendo le modifiche', {
  s: 'git reset --soft HEAD~1', c: 'Toglie l’ultimo commit ma lascia le modifiche pronte per un nuovo commit.', q: 'undo reset sbagliato head togliere', lv: 2,
  n: 'Se il commit è già sul server usa `git revert`, che non riscrive la cronologia.', vedi: ['git.revert', 'git.modifica-ultimo'],
  k: SH`
git init -q
echo uno > a.txt && git add a.txt && git commit -qm "Primo"
echo due > b.txt && git add b.txt && git commit -qm "Secondo"
git reset --soft HEAD~1
git log --oneline | wc -l
git status --short
`, u: '1\nA  b.txt',
})
v('git.revert', 'annullare', 'Annullare un commit già condiviso', {
  s: 'git revert commit', c: 'Crea un nuovo commit che fa l’opposto di quello indicato; la cronologia resta intatta.', q: 'undo revert pubblicato push', lv: 2,
  k: SH`
git init -q
echo uno > a.txt && git add a.txt && git commit -qm "Primo"
echo due >> a.txt && git commit -qam "Secondo"
git revert --no-edit HEAD -q
cat a.txt
`, u: 'uno',
})
v('git.modifica-ultimo', 'annullare', 'Correggere l’ultimo commit', {
  s: 'git commit --amend', c: 'Riscrive l’ultimo commit con i file preparati e, se vuoi, un messaggio nuovo.', q: 'amend correggere messaggio refuso',
  k: SH`
git init -q
echo uno > a.txt && git add a.txt && git commit -qm "Primo, con refuso"
git commit -q --amend -m "Primo"
git log --format=%s
`, u: 'Primo',
})
v('git.ripristina-file', 'annullare', 'Scartare le modifiche a un file', {
  s: 'git restore percorso', c: 'Riporta il file com’era nell’ultimo commit. Le modifiche non salvate si perdono.', q: 'restore checkout scartare modifiche',
  k: SH`
git init -q
echo uno > a.txt && git add a.txt && git commit -qm "Primo"
echo sbagliato > a.txt
git restore a.txt
cat a.txt
`, u: 'uno',
})
v('git.branch', 'rami', 'Creare un ramo e passarci', {
  s: 'git switch -c nome', c: 'Crea il ramo dal commit attuale e ci si sposta.', q: 'branch ramo nuovo checkout switch',
  k: SH`
git init -q -b main
git commit -q --allow-empty -m "Inizio"
git switch -q -c ricerca
git branch --show-current
`, u: 'ricerca',
})
v('git.merge', 'rami', 'Unire un ramo in quello corrente', {
  s: 'git merge ramo', c: 'Porta nel ramo corrente i commit dell’altro ramo.', q: 'merge unire fondere integrare', lv: 2,
  k: SH`
git init -q -b main
git commit -q --allow-empty -m "Inizio"
git switch -q -c ricerca
echo fatto > ricerca.txt && git add . && git commit -qm "Ricerca"
git switch -q main
git merge -q ricerca
ls
`, u: 'ricerca.txt',
})
v('git.stash', 'rami', 'Mettere da parte le modifiche', {
  s: 'git stash · git stash pop', c: 'Parcheggia le modifiche non salvate e pulisce la cartella; `pop` le rimette.', q: 'stash parcheggiare temporaneo', lv: 2,
  k: SH`
git init -q
echo uno > a.txt && git add a.txt && git commit -qm "Primo"
echo bozza >> a.txt
git stash -q
cat a.txt
git stash pop -q
cat a.txt
`, u: 'uno\nuno\nbozza',
})
v('git.clone', 'remoti', 'Copiare un repository remoto', {
  s: 'git clone indirizzo [cartella]', c: 'Scarica il repository con tutta la cronologia e prepara il collegamento `origin`.', q: 'clone scaricare remoto github', st: 'D',
  k: SH`git clone https://example.com/rubrica.git`,
})

// ---------------------------------------------------------------- Bash, PowerShell
v('bash.cerca-testo', 'testi', 'Cercare un testo nei file', {
  s: "grep -rn 'testo' cartella", c: 'Cerca in tutti i file della cartella e mostra file e numero di riga.', q: 'grep trovare parola ricorsivo',
  k: SH`grep -rn 'Anna' rubrica/`,
})
v('bash.trova-file', 'file', 'Trovare file per nome', {
  s: "find cartella -name 'modello'", c: 'Scorre le sottocartelle e stampa i percorsi che corrispondono al modello.', q: 'find cercare estensione',
  k: SH`find . -name '*.txt' -type f`,
})
v('bash.ciclo-file', 'file', 'Ripetere un comando per ogni file', {
  s: 'for f in modello; do comando "$f"; done', c: 'Esegue i comandi una volta per ogni file che corrisponde.', q: 'for ciclo loop glob',
  k: SH`
for f in *.txt; do
  echo "Trovato: $f"
done
`,
})
v('bash.conta-righe', 'file', 'Contare le righe di un file', {
  s: 'wc -l file', c: 'Stampa quante righe ha il file; con `<` stampa solo il numero.', q: 'wc righe linee contare',
  k: SH`wc -l < contatti.txt`,
})
v('bash.variabile', 'testi', 'Usare una variabile', {
  s: 'nome=valore · "$nome"', c: 'Niente spazi intorno a `=`; metti sempre la variabile tra virgolette.', q: 'variabile assegnare dollaro',
  k: SH`
nome="Anna Bianchi"
echo "Ciao, $nome"
`,
})
v('ps.trova-file', 'file', 'Trovare file per nome', {
  s: 'Get-ChildItem -Recurse -Filter modello', c: 'Elenca i file della cartella e delle sottocartelle che corrispondono al filtro.', q: 'dir ls cercare find estensione ricorsivo',
  k: PS`
Get-ChildItem -Path . -Recurse -Filter *.txt |
  Where-Object { $_.Length -gt 0 } |
  Select-Object Name, Length
`,
})

// ---------------------------------------------------------------- Web: CSS, React
v('css.centra-flex', 'layout', 'Centrare un elemento con flexbox', {
  s: 'display: flex; justify-content: center; align-items: center;', c: 'Centra il contenuto in orizzontale e in verticale.', q: 'centrare centro div verticale orizzontale flexbox',
  p: [HTML`<div class="contenitore"><p>Anna Bianchi</p></div>`],
  k: CSS`
.contenitore {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}
`,
})
v('css.centra-grid', 'layout', 'Centrare con la griglia', {
  s: 'display: grid; place-items: center;', c: 'Il modo più corto per centrare un figlio in entrambe le direzioni.', q: 'centrare centro grid place-items',
  p: [HTML`<div class="contenitore"><p>Anna Bianchi</p></div>`],
  k: CSS`
.contenitore {
  display: grid;
  place-items: center;
  min-height: 200px;
}
`,
})
v('css.griglia-colonne', 'layout', 'Creare colonne uguali', {
  s: 'grid-template-columns: repeat(n, 1fr)', c: 'Divide lo spazio in `n` colonne della stessa larghezza.', q: 'grid griglia colonne fr repeat',
  p: [HTML`<div class="schede"><p>Anna</p><p>Marco</p><p>Sara</p></div>`],
  k: CSS`
.schede {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
`,
})
v('css.variabili', 'valori', 'Usare una variabile CSS', {
  s: '--nome: valore; … var(--nome)', c: 'Definisci un valore una volta e riusalo dove serve.', q: 'custom property variabile var proprietà',
  p: [HTML`<h1 class="titolo">Rubrica</h1>`],
  k: CSS`
:root {
  --colore: #2c6285;
}

.titolo {
  color: var(--colore);
}
`,
})
v('react.usestate', 'stato', 'Ricordare un valore tra un disegno e l’altro', {
  s: 'const [valore, setValore] = useState(iniziale)', c: 'Lo stato sopravvive ai nuovi disegni; cambiarlo con il setter ridisegna il componente.', q: 'usestate stato hook state contatore',
  k: JSX`
import { useState } from 'react'

export default function Contatore() {
  const [clic, setClic] = useState(0)
  return <button onClick={() => setClic(clic + 1)}>Cliccato {clic} volte</button>
}
`,
})
v('react.useeffect', 'stato', 'Eseguire codice dopo il disegno', {
  s: 'useEffect(() => { … }, [dipendenze])', c: 'L’effetto parte dopo il disegno e di nuovo quando cambia una dipendenza.', q: 'useeffect effetto hook dipendenze', lv: 2,
  k: JSX`
import { useEffect } from 'react'

export default function Titolo({ nome = 'Anna' }) {
  useEffect(() => {
    document.title = \`Ciao, \${nome}\`
  }, [nome])
  return <h1>{nome}</h1>
}
`,
})
v('electron.finestra', 'finestre', 'Aprire una finestra', {
  s: 'new BrowserWindow({ width, height })', c: 'Crea una finestra dell’app desktop e ci carica una pagina.', q: 'browserwindow finestra app desktop',
  k: JS`
import { app, BrowserWindow } from 'electron'

app.whenReady().then(() => {
  const finestra = new BrowserWindow({ width: 900, height: 600 })
  finestra.loadFile('index.html')
})
`,
})
v('http.get', 'richieste', 'Chiedere una risorsa', {
  s: 'GET /percorso HTTP/1.1', c: 'Legge una risorsa senza modificarla; il server risponde con lo stato e il contenuto.', q: 'get richiesta leggere api rest',
  k: HTTP`
GET /api/contatti/1 HTTP/1.1
Host: example.com
Accept: application/json
`,
})

// ---------------------------------------------------------------- Formati, build
v('json.oggetto', 'base', 'Scrivere un oggetto JSON', {
  s: '{ "chiave": valore }', c: 'Chiavi sempre tra virgolette doppie; niente virgola dopo l’ultimo elemento.', q: 'oggetto chiave valore virgolette',
  k: JSON_`
{
  "nome": "Anna",
  "eta": 34,
  "preferito": true,
  "telefoni": ["333 000 0101"],
  "citta": null
}
`,
})
v('json.array', 'base', 'Scrivere un elenco di oggetti', {
  s: '[ { … }, { … } ]', c: 'Un array JSON può contenere oggetti, numeri, testi o altri array.', q: 'array elenco lista oggetti',
  k: JSON_`
[
  { "nome": "Anna", "gruppo": "Famiglia" },
  { "nome": "Marco", "gruppo": "Lavoro" }
]
`,
})
v('formati.yaml-lista', 'yaml-toml', 'Scrivere una lista in YAML', {
  s: 'chiave: · - elemento', c: 'Ogni elemento comincia con un trattino; l’indentazione fa la struttura.', q: 'yaml lista elenco trattino indentazione',
  k: YAML`
# rubrica.yaml
contatti:
  - nome: Anna
    gruppo: Famiglia
    preferito: true
  - nome: Marco
    gruppo: Lavoro
`,
})
v('formati.toml-tabella', 'yaml-toml', 'Scrivere una tabella in TOML', {
  s: '[tabella] · chiave = valore', c: 'Le sezioni tra parentesi quadre raggruppano le chiavi; `[[nome]]` crea un elenco di tabelle.', q: 'toml tabella sezione configurazione',
  k: TOML`
[rubrica]
nome = "Rubrica di casa"
versione = 2

[[contatti]]
nome = "Anna"
telefono = "333 000 0101"
`,
})
v('regex.email', 'esempi', 'Controllare un indirizzo email', {
  s: '/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/', c: 'Controlla la forma «qualcosa@dominio.estensione»; per la certezza serve una mail di conferma.', q: 'email validare indirizzo pattern',
  k: JS`
const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
console.log(email.test('anna@example.com'), email.test('anna@'))
`, u: 'true false',
})
v('regex.gruppi', 'esempi', 'Catturare parti di un testo', {
  s: 'testo.match(/(gruppo)/)', c: 'Le parentesi catturano i pezzi: li ritrovi nell’array restituito da `match`.', q: 'gruppi cattura match parentesi estrarre', lv: 2,
  k: JS`
const [, giorno, mese] = '12/05'.match(/(\d+)\/(\d+)/)
console.log(giorno, mese)
`, u: '12 05',
})
v('cmake.eseguibile', 'progetto', 'Creare un eseguibile', {
  s: 'add_executable(nome sorgenti)', c: 'Dichiara un programma da compilare a partire dai file sorgente.', q: 'add_executable programma target compilare',
  k: CMAKE`
cmake_minimum_required(VERSION 4.0)
project(Rubrica LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
add_executable(rubrica main.cpp)
`,
})

// ---------------------------------------------------------------- Algoritmi e ricette
v('algoritmi.ricerca-binaria', 'ricerca', 'Ricerca binaria', {
  tp: 'a', c: 'Trova un valore in un elenco **ordinato** dimezzando ogni volta la parte da guardare.', tm: 'O(log n)', sp: 'O(1)',
  q: 'binary search dicotomica bisezione ordinato', vedi: ['algoritmi.insertion'],
  pa: ['Guarda l’elemento a metà.', 'Se è quello cercato, hai finito.', 'Se è più grande, ripeti sulla metà sinistra; altrimenti sulla destra.', 'Se non resta niente da guardare, il valore non c’è.'],
  va: [
    { ...JS`
function ricercaBinaria(elenco, cercato) {
  let basso = 0
  let alto = elenco.length - 1
  while (basso <= alto) {
    const meta = Math.floor((basso + alto) / 2)
    if (elenco[meta] === cercato) return meta
    if (elenco[meta] < cercato) basso = meta + 1
    else alto = meta - 1
  }
  return -1
}

console.log(ricercaBinaria([8, 15, 23, 41, 57], 41))
`, u: '3' },
    { ...PY`
def ricerca_binaria(elenco, cercato):
    basso, alto = 0, len(elenco) - 1
    while basso <= alto:
        meta = (basso + alto) // 2
        if elenco[meta] == cercato:
            return meta
        if elenco[meta] < cercato:
            basso = meta + 1
        else:
            alto = meta - 1
    return -1

print(ricerca_binaria([8, 15, 23, 41, 57], 41))
`, u: '3' },
    { ...RS`
fn ricerca_binaria(elenco: &[i32], cercato: i32) -> Option<usize> {
    let (mut basso, mut alto) = (0, elenco.len());
    while basso < alto {
        let meta = basso + (alto - basso) / 2;
        match elenco[meta].cmp(&cercato) {
            std::cmp::Ordering::Equal => return Some(meta),
            std::cmp::Ordering::Less => basso = meta + 1,
            std::cmp::Ordering::Greater => alto = meta,
        }
    }
    None
}

fn main() {
    let i = ricerca_binaria(&[8, 15, 23, 41, 57], 41);
    println!("{}", i.map_or(-1, |x| x as i64));
}
`, u: '3' },
    { ...CPP`
#include <iostream>
#include <vector>

int ricerca_binaria(const std::vector<int>& elenco, int cercato) {
    int basso = 0, alto = static_cast<int>(elenco.size()) - 1;
    while (basso <= alto) {
        int meta = basso + (alto - basso) / 2;
        if (elenco[meta] == cercato) return meta;
        if (elenco[meta] < cercato) basso = meta + 1;
        else alto = meta - 1;
    }
    return -1;
}

int main() {
    std::cout << ricerca_binaria({8, 15, 23, 41, 57}, 41) << '\n';
}
`, u: '3' },
  ],
})
v('algoritmi.insertion', 'ordinamento', 'Ordinamento per inserzione', {
  tp: 'a', c: 'Prende un elemento alla volta e lo infila al suo posto fra quelli già ordinati.', tm: 'O(n²)', sp: 'O(1)',
  q: 'insertion sort inserimento ordinare carte', lv: 2,
  pa: ['Parti dal secondo elemento.', 'Spostalo a sinistra finché quello prima è più grande.', 'Passa all’elemento dopo e ripeti fino alla fine.'],
  va: [
    { ...JS`
function ordinaPerInserzione(a) {
  for (let i = 1; i < a.length; i++) {
    const x = a[i]
    let j = i - 1
    while (j >= 0 && a[j] > x) a[j + 1] = a[j--]
    a[j + 1] = x
  }
  return a
}

console.log(ordinaPerInserzione([41, 8, 23, 15]))
`, u: '[ 8, 15, 23, 41 ]' },
    { ...PY`
def ordina_per_inserzione(a):
    for i in range(1, len(a)):
        x, j = a[i], i - 1
        while j >= 0 and a[j] > x:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = x
    return a

print(ordina_per_inserzione([41, 8, 23, 15]))
`, u: '[8, 15, 23, 41]' },
  ],
})
v('ricette.rubrica-csv', 'file', 'Leggere un CSV e contare i contatti per gruppo', {
  tp: 'r', c: 'Legge `contatti.csv`, conta i contatti di ogni gruppo e stampa i totali dal più grande.', q: 'csv leggere contare gruppo raggruppare rubrica totali', lv: 2,
  p: [JS`
import { writeFileSync } from 'node:fs'
writeFileSync('contatti.csv', 'nome,telefono,gruppo\nAnna Bianchi,333 000 0101,Famiglia\nMarco Conti,333 000 0102,Amici\nGiulia Amato,333 000 0103,Lavoro\nLuca Ferri,333 000 0104,Lavoro\nSara Bruni,333 000 0105,Amici\nPaolo Galli,333 000 0106,Famiglia\nElena Costa,333 000 0107,Amici\nDavide Marini,333 000 0108,Famiglia\n')
`],
  ps: [
    { t: 'Leggere il file', c: '`readFileSync` restituisce tutto il testo del file.', k: JS`const testo = readFileSync('contatti.csv', 'utf8')` },
    { t: 'Dividere in righe e colonne', c: 'Una riga per contatto; `slice(1)` salta l’intestazione.', k: JS`const righe = testo.trim().split('\n').slice(1).map((r) => r.split(','))` },
    { t: 'Contare per gruppo', c: 'Un oggetto fa da contatore: `?? 0` parte da zero la prima volta.', k: JS`
const conti = {}
for (const [, , gruppo] of righe) conti[gruppo] = (conti[gruppo] ?? 0) + 1
` },
    { t: 'Stampare in ordine', c: '`toSorted` ordina le coppie [gruppo, totale] dal totale più grande.', k: JS`for (const [g, n] of Object.entries(conti).toSorted((a, b) => b[1] - a[1])) console.log(g, n)` },
  ],
  cm: JS`
import { readFileSync } from 'node:fs'

const testo = readFileSync('contatti.csv', 'utf8')
const righe = testo.trim().split('\n').slice(1).map((r) => r.split(','))

const conti = {}
for (const [, , gruppo] of righe) conti[gruppo] = (conti[gruppo] ?? 0) + 1

const ordinati = Object.entries(conti).toSorted((a, b) => b[1] - a[1])
for (const [gruppo, quanti] of ordinati) console.log(gruppo, quanti)
`, u: 'Famiglia 3\nAmici 3\nLavoro 2',
})

// ---------------------------------------------------------------- cataloghi, argomenti, concetti
const ARGOMENTI = {
  py: [['ricette', 'Ricette pronte', 'Le cose più cercate, ognuna completa.'], ['testi', 'Testi (stringhe)'], ['numeri-date', 'Numeri, matematica e date'], ['cicli', 'Cicli'], ['funzioni', 'Funzioni'], ['collezioni', 'Collezioni: liste, tuple, dizionari', 'list, tuple, dict, set e le operazioni di tutti i giorni.'], ['errori', 'Errori ed eccezioni'], ['file', 'File e cartelle']],
  js: [['testi', 'Testi (stringhe)'], ['numeri', 'Numeri, matematica e date'], ['cicli', 'Cicli'], ['funzioni', 'Funzioni'], ['collezioni', 'Collezioni: array, mappe, insiemi', 'Array e Map: creare, cercare, trasformare.'], ['oggetti', 'Oggetti e classi'], ['errori', 'Errori ed eccezioni'], ['asincronia', 'Asincronia e promesse']],
  dom: [['elementi', 'Trovare e cambiare elementi'], ['eventi', 'Eventi'], ['memoria', 'Memoria del browser']],
  node: [['file', 'File e cartelle']],
  rust: [['testi', 'Testi (stringhe)'], ['numeri-date', 'Numeri'], ['cicli', 'Cicli'], ['funzioni', 'Funzioni'], ['collezioni', 'Collezioni: Vec e HashMap'], ['errori', 'Errori: Result e Option'], ['file', 'File e cartelle']],
  go: [['testi', 'Testi (stringhe)'], ['numeri-date', 'Numeri e date'], ['cicli', 'Cicli'], ['collezioni', 'Slice e mappe'], ['errori', 'Errori'], ['file', 'File e cartelle']],
  cs: [['testi', 'Testi (stringhe)'], ['numeri-date', 'Numeri e date'], ['cicli', 'Cicli'], ['collezioni', 'Collezioni e LINQ'], ['errori', 'Errori ed eccezioni'], ['file', 'File e cartelle']],
  java: [['testi', 'Testi (stringhe)'], ['numeri', 'Numeri'], ['cicli', 'Cicli'], ['collezioni', 'Collezioni e stream'], ['errori', 'Errori ed eccezioni'], ['file', 'File e cartelle']],
  cpp: [['testi', 'Testi (stringhe)'], ['numeri', 'Numeri'], ['cicli', 'Cicli'], ['collezioni', 'Contenitori della libreria standard'], ['file', 'File e flussi']],
  sql: [['leggere', 'Leggere: SELECT'], ['filtrare', 'Filtrare: WHERE'], ['unire', 'Unire tabelle: JOIN', 'Combinare le righe di più tabelle con una chiave in comune.'], ['raggruppare', 'Raggruppare e contare'], ['modificare', 'Inserire, modificare, cancellare']],
  git: [['base', 'Le basi: stato, aggiungere, commit'], ['annullare', 'Annullare e correggere', 'Tornare indietro senza perdere lavoro.'], ['rami', 'Rami'], ['remoti', 'Repository remoti']],
  bash: [['testi', 'Testi e variabili'], ['file', 'File e cartelle']],
  ps: [['file', 'File e cartelle']],
  css: [['layout', 'Impaginare: flex e grid'], ['valori', 'Valori e variabili']],
  react: [['stato', 'Stato ed effetti']],
  electron: [['finestre', 'Finestre']],
  http: [['richieste', 'Richieste e risposte']],
  json: [['base', 'Scrivere JSON']],
  formati: [['yaml-toml', 'YAML e TOML']],
  regex: [['esempi', 'Espressioni pronte']],
  cmake: [['progetto', 'Il progetto e i target']],
  algoritmi: [['ricerca', 'Ricerca'], ['ordinamento', 'Ordinamento']],
  ricette: [['file', 'File e dati']],
}
const SCHEDE = {
  py: { descrizione: 'Linguaggio interpretato, leggibile, con una libreria standard enorme.', scheda: [['Tipizzazione', 'dinamica e forte'], ['Esecuzione', 'interpretato'], ['Estensione', '`.py`'], ['Eseguire un file', '`python app.py`'], ['Pacchetti', '`pip install nome`'], ['Versione collaudata', '3.13']], fonti: [{ t: 'Documentazione ufficiale', u: 'https://docs.python.org/3/' }, { t: 'Libreria standard', u: 'https://docs.python.org/3/library/' }] },
  js: { descrizione: 'Il linguaggio del web: gira nel browser e, con Node, sul computer.', scheda: [['Tipizzazione', 'dinamica e debole'], ['Esecuzione', 'compilato al volo (JIT)'], ['Estensioni', '`.js` `.mjs`'], ['Eseguire un file', '`node app.js`'], ['Pacchetti', '`npm install nome`'], ['Versione collaudata', 'Node 24']], fonti: [{ t: 'MDN Web Docs', u: 'https://developer.mozilla.org/it/docs/Web/JavaScript' }, { t: 'Specifica ECMAScript', u: 'https://tc39.es/ecma262/' }] },
  rust: { descrizione: 'Linguaggio compilato, veloce e sicuro nella gestione della memoria.', scheda: [['Tipizzazione', 'statica e forte'], ['Esecuzione', 'compilato'], ['Estensione', '`.rs`'], ['Compilare ed eseguire', '`cargo run`'], ['Versione collaudata', '1.100 (edizione 2024)']], fonti: [{ t: 'The Rust Programming Language', u: 'https://doc.rust-lang.org/book/' }, { t: 'Libreria standard', u: 'https://doc.rust-lang.org/std/' }] },
  go: { descrizione: 'Linguaggio compilato e semplice, pensato per servizi e strumenti.', scheda: [['Tipizzazione', 'statica e forte'], ['Esecuzione', 'compilato'], ['Eseguire', '`go run .`'], ['Versione collaudata', '1.27']], fonti: [{ t: 'Documentazione di Go', u: 'https://go.dev/doc/' }] },
  cs: { descrizione: 'Il linguaggio di .NET: applicazioni, servizi web, giochi.', scheda: [['Tipizzazione', 'statica e forte'], ['Esecuzione', 'compilato in IL, poi JIT'], ['Eseguire un file', '`dotnet run app.cs`'], ['Versione collaudata', '.NET 10 (C# 14)']], fonti: [{ t: 'Documentazione di C#', u: 'https://learn.microsoft.com/dotnet/csharp/' }] },
  java: { descrizione: 'Linguaggio a oggetti che gira sulla macchina virtuale Java.', scheda: [['Tipizzazione', 'statica e forte'], ['Esecuzione', 'bytecode sulla JVM'], ['Eseguire un file', '`java App.java`'], ['Versione collaudata', 'Java 25']], fonti: [{ t: 'Documentazione Java SE', u: 'https://docs.oracle.com/en/java/javase/' }] },
  cpp: { descrizione: 'C con classi, modelli e una grande libreria standard.', scheda: [['Tipizzazione', 'statica'], ['Esecuzione', 'compilato'], ['Compilare', '`g++ -std=c++23 main.cpp`'], ['Versione collaudata', 'GCC 16 (C++23)']], fonti: [{ t: 'cppreference', u: 'https://en.cppreference.com/' }] },
  sql: { descrizione: 'Il linguaggio standard dei database relazionali. Ogni esempio gira su SQLite e PostgreSQL.', scheda: [['Tipo', 'dichiarativo'], ['Esempi provati su', 'SQLite 3 e PostgreSQL 18'], ['Dati', 'la rubrica del libro']], fonti: [{ t: 'Documentazione di PostgreSQL', u: 'https://www.postgresql.org/docs/' }, { t: 'SQL di SQLite', u: 'https://sqlite.org/lang.html' }] },
  git: { descrizione: 'Il sistema di controllo delle versioni: cronologia, rami, collaborazione.', scheda: [['Versione collaudata', 'Git 2'], ['Aiuto di un comando', '`git help comando`']], fonti: [{ t: 'Pro Git', u: 'https://git-scm.com/book/it/v2' }, { t: 'Riferimento dei comandi', u: 'https://git-scm.com/docs' }] },
}
const nomiArg = new Map()
for (const [c, lista] of Object.entries(ARGOMENTI)) for (const [slug, titolo, intro] of lista) nomiArg.set(`${c}.${slug}`, { titolo, intro })

const presenti = new Set(voci.map((x) => x.cat))
const cataloghi = registro.flatMap((a) => a.cataloghi.filter((c) => presenti.has(c.id)).map((c) => ({ ...c, area: a.id })))
const argomenti = []
for (const c of cataloghi) {
  const ids = ARGOMENTI[c.id].map(([slug]) => `${c.id}.${slug}`)
  c.argomenti = ids
  for (const id of ids) argomenti.push({ id, cat: c.id, titolo: nomiArg.get(id).titolo, intro: nomiArg.get(id).intro, voci: voci.filter((x) => x.arg === id).map((x) => x.id) })
}
// Le voci nell’ordine dei file: catalogo, poi argomento.
const ordinate = argomenti.flatMap((a) => a.voci.map((id) => voci.find((x) => x.id === id)))
if (ordinate.length !== voci.length) throw new Error('Una voce ha un argomento sconosciuto')

export const dati = {
  v: 1, titolo: 'Prontuario Pratico', costruito: '2026-12-05',
  conteggi: { voci: ordinate.length, cataloghi: cataloghi.length, argomenti: argomenti.length, eseguiti: ordinate.filter((x) => x.st === 'E').length, compilati: ordinate.filter((x) => x.st === 'C').length },
  aree: registro.map((a) => ({ id: a.id, n: a.n, titolo: a.titolo, colore: a.colore, descrizione: a.descrizione, cataloghi: a.cataloghi.map((c) => c.id).filter((id) => presenti.has(id)) })),
  cataloghi: cataloghi.map((c) => ({
    id: c.id, titolo: c.titolo, sigla: c.sigla, area: c.area, lingua: c.lingua, descrizione: SCHEDE[c.id]?.descrizione ?? '',
    scheda: SCHEDE[c.id]?.scheda ?? [], fonti: SCHEDE[c.id]?.fonti ?? [], argomenti: c.argomenti, n: voci.filter((x) => x.cat === c.id).length,
  })),
  argomenti,
  voci: ordinate,
  concetti: {
    'testo.dividi': { t: 'Dividere un testo', d: 'testo' }, 'testo.unisci': { t: 'Unire testi con un separatore', d: 'testo' },
    'testo.maiuscolo': { t: 'Mettere in maiuscolo', d: 'testo' }, 'testo.contiene': { t: 'Cercare un testo in un altro', d: 'testo' },
    'numero.da-testo': { t: 'Convertire un testo in numero', d: 'numero' }, 'data.adesso': { t: 'Data e ora attuali', d: 'data' },
    'ciclo.intervallo': { t: 'Ripetere per un intervallo di numeri', d: 'ciclo' }, 'funzione.definisci': { t: 'Definire una funzione', d: 'funzione' },
    'lista.crea': { t: 'Creare una lista e aggiungere elementi', d: 'lista' }, 'lista.ordina': { t: 'Ordinare', d: 'lista' },
    'lista.doppioni': { t: 'Togliere i doppioni', d: 'lista' }, 'lista.filtra': { t: 'Filtrare', d: 'lista' }, 'lista.mappa': { t: 'Trasformare ogni elemento', d: 'lista' },
    'mappa.crea': { t: 'Creare una mappa chiave → valore', d: 'mappa' }, 'errore.gestisci': { t: 'Gestire un errore', d: 'errore' },
    'file.leggi-righe': { t: 'Leggere un file riga per riga', d: 'file' }, 'file.leggi-tutto': { t: 'Leggere tutto un file', d: 'file' }, 'file.scrivi': { t: 'Scrivere un file', d: 'file' },
  },
  domini: { testo: 'Testi', numero: 'Numeri', data: 'Date', ciclo: 'Cicli', funzione: 'Funzioni', lista: 'Liste e array', mappa: 'Mappe e dizionari', errore: 'Errori', file: 'File' },
  sinonimi: [['ciclo', 'loop', 'iterare'], ['elenco', 'lista', 'array'], ['dizionario', 'mappa', 'dict'], ['doppioni', 'duplicati', 'unici'], ['commit', 'versione'], ['repository', 'repo', 'progetto']],
}
