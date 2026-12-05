---
argomento: sqlite
titolo: SQLite integrato (node:sqlite)
intro: Il database SQLite incluso in Node: aprire, interrogare con parametri, transazioni, migrazioni e funzioni personalizzate.
---

## Aprire un database SQLite {#sqlite-apri}
sintassi: new DatabaseSync(percorso | ':memory:')
cosa: `node:sqlite` è già dentro Node: `DatabaseSync` apre (o crea) un file `.db`, oppure un database temporaneo in memoria con `':memory:'`.
cerca: sqlite database aprire connettere DatabaseSync file memory node:sqlite connessione wal
concetto: dbcodice.connetti
livello: base
vedi: node.sqlite-chiudi, node.sqlite-exec, dbcodice.node-sqlite-apri
ex: rp:sqlite/1#1

Le chiamate sono sincrone: niente `await`. Per un’app con più accessi attiva il WAL con `db.exec('PRAGMA journal_mode = WAL')`.

```js
import { DatabaseSync } from 'node:sqlite'

const memoria = new DatabaseSync(':memory:')
const file = new DatabaseSync('rubrica.db')
console.log(memoria.isOpen, file.isOpen)

memoria.close()
file.close()
```

```uscita
true true
```

## Creare tabelle ed eseguire più comandi {#sqlite-exec}
sintassi: db.exec(sql)
cosa: `exec` esegue uno o più comandi SQL separati da `;` e non restituisce righe: serve per creare tabelle, inserire dati e leggere le `PRAGMA`.
cerca: exec create table insert schema script sql più istruzioni inizializzare database
livello: base
vedi: node.sqlite-all

Per i valori che arrivano dall’esterno non usare `exec`: usa `prepare` con i parametri.

```js
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE gruppi (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
  INSERT INTO gruppi (nome) VALUES ('Famiglia'), ('Amici'), ('Lavoro');
`)
console.log(db.prepare('SELECT COUNT(*) AS n FROM gruppi').get().n)
```

```uscita
3
```

## Leggere tutte le righe {#sqlite-all}
sintassi: db.prepare(sql).all(…parametri)
cosa: `prepare` compila il comando SQL, `all` lo esegue e restituisce un array con una riga per elemento, come oggetto con i nomi delle colonne.
cerca: all select leggere righe array risultati query prepare statement elenco oggetti
concetto: dbcodice.interroga
livello: base
vedi: node.sqlite-get, node.sqlite-iterate, dbcodice.node-sqlite-tutte
ex: rp:sqlite/1#2

Le righe sono oggetti senza prototipo: `console.log` le mostra come `[Object: null prototype]`. Per stamparle intere usa `{ ...riga }`.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE gruppi (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT, telefono TEXT, email TEXT, citta TEXT, gruppo_id INTEGER REFERENCES gruppi (id), preferito INTEGER NOT NULL DEFAULT 0, nato TEXT);
  INSERT INTO gruppi VALUES (1, 'Famiglia'), (2, 'Amici'), (3, 'Lavoro');
  INSERT INTO contatti (id, nome, cognome, citta, gruppo_id, preferito) VALUES
    (1, 'Anna', 'Bianchi', 'Roma', 1, 1),
    (2, 'Marco', 'Conti', 'Milano', 3, 0),
    (3, 'Giulia', 'Amato', 'Torino', 2, 1);
`)
```

```js
const contatti = db.prepare('SELECT nome, citta FROM contatti ORDER BY nome').all()
console.log(contatti.map((c) => `${c.nome} (${c.citta})`))
```

```uscita
[ 'Anna (Roma)', 'Giulia (Torino)', 'Marco (Milano)' ]
```

## Leggere una riga con un parametro {#sqlite-get}
sintassi: db.prepare('… WHERE id = ?').get(valore)
cosa: `get` restituisce la prima riga, oppure `undefined` se non c’è; il valore va nel `?`, mai incollato nel testo SQL.
cerca: get una riga where parametro segnaposto injection sicurezza prepare undefined
concetto: dbcodice.parametri
livello: base
vedi: node.sqlite-nominati, node.sqlite-all, dbcodice.node-sqlite-per-id
ex: rp:sqlite/1#3

Incollare i valori nel testo SQL (`` `… ${id}` ``) apre alla SQL injection. Con `?` il valore resta separato dal comando.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT, citta TEXT);
  INSERT INTO contatti VALUES (1, 'Anna', 'Bianchi', 'Roma'), (2, 'Marco', 'Conti', 'Milano');
`)
```

```js
const cerca = db.prepare('SELECT nome, cognome FROM contatti WHERE id = ?')

console.log({ ...cerca.get(2) })
console.log(cerca.get(99))
```

```uscita
{ nome: 'Marco', cognome: 'Conti' }
undefined
```

## Usare parametri con il nome {#sqlite-nominati}
sintassi: db.prepare('… VALUES (:nome, :citta)').get({ nome, citta })
cosa: I segnaposto `:nome` si riempiono con un oggetto: l’ordine non conta e il codice è più leggibile con molti valori.
cerca: parametri nominati named parameters :nome $nome oggetto insert returning segnaposto
livello: base
vedi: node.sqlite-get, node.sqlite-run
ex: rp:sqlite/1#4

`RETURNING` restituisce la riga appena scritta con un solo comando. Le chiavi dell’oggetto non vogliono i due punti.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT, citta TEXT)`)
```

```js
const inserisci = db.prepare(
  'INSERT INTO contatti (nome, cognome, citta) VALUES (:nome, :cognome, :citta) RETURNING id, nome',
)
const nuovo = inserisci.get({ nome: 'Luca', cognome: 'Ferri', citta: 'Milano' })
console.log({ ...nuovo })
```

```uscita
{ id: 1, nome: 'Luca' }
```

## Inserire e leggere l’id nuovo {#sqlite-run}
sintassi: const { changes, lastInsertRowid } = db.prepare(sql).run(…parametri)
cosa: `run` esegue un comando senza righe di risposta e restituisce quante righe ha toccato e l’id dell’ultima inserita.
cerca: run insert lastInsertRowid changes id nuovo autoincrement scrivere righe
concetto: dbcodice.inserisci
livello: base
vedi: node.sqlite-nominati, node.sqlite-aggiorna, dbcodice.node-sqlite-inserisci

`lastInsertRowid` è un numero, o un `bigint` se hai chiesto `setReadBigInts(true)`.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
  INSERT INTO contatti (nome) VALUES ('Anna'), ('Marco'), ('Giulia');
`)
```

```js
const esito = db.prepare('INSERT INTO contatti (nome) VALUES (?)').run('Sara')

console.log(esito.changes, esito.lastInsertRowid)
```

```uscita
1 4
```

## Aggiornare righe e contarle {#sqlite-aggiorna}
sintassi: db.prepare('UPDATE … WHERE …').run(…parametri).changes
cosa: `changes` dice quante righe sono state modificate: 0 significa che il `WHERE` non ha trovato niente.
cerca: update aggiornare modificare righe changes where quante righe toccate
concetto: dbcodice.aggiorna
livello: base
vedi: node.sqlite-run, node.sqlite-elimina, dbcodice.node-sqlite-aggiorna

Senza `WHERE` l’`UPDATE` cambia tutte le righe della tabella.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, preferito INTEGER NOT NULL DEFAULT 0);
  INSERT INTO contatti (nome, preferito) VALUES ('Anna', 1), ('Marco', 0), ('Giulia', 1);
`)
```

```js
const esito = db.prepare('UPDATE contatti SET preferito = ? WHERE preferito = ?').run(0, 1)

console.log(esito.changes)
```

```uscita
2
```

## Eliminare righe {#sqlite-elimina}
sintassi: db.prepare('DELETE FROM … WHERE …').run(…parametri)
cosa: `DELETE` cancella le righe che soddisfano il `WHERE` e `changes` dice quante sono state tolte.
cerca: delete eliminare cancellare righe changes where rimuovere record
concetto: dbcodice.elimina
livello: base
vedi: node.sqlite-aggiorna, dbcodice.node-sqlite-elimina

Senza `WHERE` svuota la tabella: prova prima la stessa condizione con un `SELECT`.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, gruppo_id INTEGER);
  INSERT INTO contatti (nome, gruppo_id) VALUES ('Anna', 1), ('Marco', 3), ('Luca', 3);
`)
```

```js
const esito = db.prepare('DELETE FROM contatti WHERE gruppo_id = ?').run(3)

console.log(esito.changes)
```

```uscita
2
```

## Scorrere un risultato grande riga per riga {#sqlite-iterate}
sintassi: for (const riga of db.prepare(sql).iterate(…parametri)) { … }
cosa: `iterate` restituisce le righe una alla volta invece di costruire l’intero array come `all`: usa meno memoria con tabelle grandi.
cerca: iterate iteratore ciclo for of una alla volta memoria grandi tabelle lazy
livello: medio
vedi: node.sqlite-all

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
  INSERT INTO contatti (nome) VALUES ('Anna'), ('Marco'), ('Giulia');
`)
```

```js
for (const contatto of db.prepare('SELECT nome FROM contatti ORDER BY id').iterate()) {
  console.log(contatto.nome)
}
```

```uscita
Anna
Marco
Giulia
```

## Cercare uno tra molti valori {#sqlite-in-lista}
sintassi: WHERE id IN (?, ?, ?) — un segnaposto per elemento
cosa: Per `IN` con una lista di lunghezza variabile costruisci tanti `?` quanti sono i valori e passa i valori a parte.
cerca: in lista array segnaposto multipli where in variabile numero parametri spread
livello: medio
vedi: node.sqlite-get, dbcodice.sicurezza-lista-in

I segnaposto vanno costruiti, i valori no: non incollare mai i valori nel testo.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
  INSERT INTO contatti (nome) VALUES ('Anna'), ('Marco'), ('Giulia');
`)
```

```js
const ids = [1, 3]
const segnaposto = ids.map(() => '?').join(', ')
const righe = db.prepare(`SELECT nome FROM contatti WHERE id IN (${segnaposto})`).all(...ids)

console.log(righe.map((r) => r.nome))
```

```uscita
[ 'Anna', 'Giulia' ]
```

## Fare più scritture «tutto o niente» {#sqlite-transazione}
sintassi: db.exec('BEGIN') … db.exec('COMMIT') / db.exec('ROLLBACK')
cosa: In una transazione le scritture valgono insieme: se una fallisce, il `ROLLBACK` annulla anche le precedenti.
cerca: transazione begin commit rollback atomicità annullare errore tutto o niente
concetto: dbcodice.transazione
livello: medio
vedi: node.sqlite-transazione-funzione, dbcodice.node-sqlite-transazione
ex: rp:sqlite/1#5

Dentro una transazione migliaia di `INSERT` sono molto più veloci che fuori.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE gruppi (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
  INSERT INTO gruppi (nome) VALUES ('Famiglia'), ('Amici'), ('Lavoro');
`)
```

```js
const inserisci = db.prepare('INSERT INTO gruppi (nome) VALUES (?)')

db.exec('BEGIN')
try {
  inserisci.run('Sport')
  inserisci.run('Sport')
  db.exec('COMMIT')
} catch (errore) {
  db.exec('ROLLBACK')
  console.log('annullato:', errore.message)
}
console.log(db.prepare('SELECT COUNT(*) AS n FROM gruppi').get().n)
```

```uscita
annullato: UNIQUE constraint failed: gruppi.nome
3
```

## Scrivere una funzione per le transazioni {#sqlite-transazione-funzione}
sintassi: function transazione(operazioni) { BEGIN … COMMIT / ROLLBACK }
cosa: Una piccola funzione che apre la transazione, esegue il tuo codice e fa `COMMIT` o `ROLLBACK`, così non ripeti il `try`.
cerca: transazione funzione helper wrapper begin commit rollback riusabile callback
livello: medio
vedi: node.sqlite-transazione

`node:sqlite` non ha un metodo `transaction` come altre librerie: lo scrivi tu in dieci righe.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE gruppi (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
  INSERT INTO gruppi (nome) VALUES ('Famiglia'), ('Amici'), ('Lavoro');
`)
const inserisci = db.prepare('INSERT INTO gruppi (nome) VALUES (?)')
```

```js
function transazione(operazioni) {
  db.exec('BEGIN')
  try {
    const risultato = operazioni()
    db.exec('COMMIT')
    return risultato
  } catch (errore) {
    db.exec('ROLLBACK')
    throw errore
  }
}

transazione(() => ['Sport', 'Scuola'].forEach((nome) => inserisci.run(nome)))
console.log(db.prepare('SELECT COUNT(*) AS n FROM gruppi').get().n)
```

```uscita
5
```

## Aggiornare lo schema con le migrazioni {#sqlite-migrazioni}
sintassi: PRAGMA user_version · PRAGMA user_version = n
cosa: SQLite conserva nel file un numero libero, `user_version`: lo usi per sapere quante migrazioni sono già state applicate.
cerca: migrazione migration schema versione user_version pragma alter table aggiornare database
concetto: dbcodice.migrazione
livello: avanzato
vedi: node.sqlite-exec, dbcodice.sicurezza-migrazioni

All’avvio del programma applichi solo le migrazioni con numero maggiore della versione salvata.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
```

```js
const migrazioni = [
  'CREATE TABLE note (id INTEGER PRIMARY KEY, testo TEXT NOT NULL)',
  'ALTER TABLE note ADD COLUMN creata TEXT',
]
const { user_version: versione } = db.prepare('PRAGMA user_version').get()

for (const [indice, sql] of migrazioni.entries()) {
  if (indice < versione) continue
  db.exec(sql)
  db.exec(`PRAGMA user_version = ${indice + 1}`)
}
console.log(db.prepare('PRAGMA user_version').get().user_version)
```

```uscita
2
```

## Aggiungere una funzione SQL scritta in JavaScript {#sqlite-funzione}
sintassi: db.function(nome, funzione)
cosa: `db.function` registra una funzione JavaScript che puoi chiamare dentro le query SQL come se fosse nativa.
cerca: function funzione personalizzata udf sql javascript registrare scalare deterministic
concetto: dbcodice.funzione-personale
livello: avanzato
vedi: node.sqlite-aggregato

Riceve i valori della riga come argomenti e restituisce un numero, un testo, un `bigint`, un `Uint8Array` o `null`.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
  INSERT INTO contatti (nome) VALUES ('Anna'), ('Marco');
`)
```

```js
db.function('maiuscolo', (testo) => testo.toUpperCase())

const riga = db.prepare('SELECT maiuscolo(nome) AS nome FROM contatti WHERE id = 1').get()
console.log(riga.nome)
```

```uscita
ANNA
```

## Aggiungere una funzione di aggregazione {#sqlite-aggregato}
sintassi: db.aggregate(nome, { start, step, result })
cosa: Come `SUM` o `COUNT`, ma scritta da te: `step` riceve il totale parziale e il valore della riga e restituisce il nuovo totale.
cerca: aggregate aggregazione funzione personalizzata step result start somma group by
concetto: dbcodice.funzione-personale
livello: avanzato
vedi: node.sqlite-funzione

Con `result` puoi trasformare il totale prima di restituirlo, per esempio per una media.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE chiamate (id INTEGER PRIMARY KEY, minuti INTEGER NOT NULL);
  INSERT INTO chiamate (minuti) VALUES (12), (4), (7);
`)
```

```js
db.aggregate('somma_quadrati', {
  start: 0,
  step: (totale, valore) => totale + valore * valore,
})

console.log(db.prepare('SELECT somma_quadrati(minuti) AS s FROM chiamate').get().s)
```

```uscita
209
```

## Rispettare le chiavi esterne {#sqlite-chiavi-esterne}
sintassi: new DatabaseSync(file, { enableForeignKeyConstraints: true })
cosa: In `node:sqlite` le chiavi esterne sono attive di default: un `INSERT` con un `gruppo_id` che non esiste lancia un errore.
cerca: foreign key chiave esterna vincolo integrità riferimento errore constraint pragma foreign_keys
livello: medio
vedi: node.sqlite-transazione

Il programma `sqlite3` da terminale le lascia spente di default; qui sono accese. Per spegnerle passa `enableForeignKeyConstraints: false`.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE gruppi (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, gruppo_id INTEGER REFERENCES gruppi (id));
  INSERT INTO gruppi VALUES (1, 'Famiglia'), (2, 'Amici'), (3, 'Lavoro');
`)
```

```js
try {
  db.prepare('INSERT INTO contatti (nome, gruppo_id) VALUES (?, ?)').run('Elena', 99)
} catch (errore) {
  console.log(errore.message)
}
```

```uscita
FOREIGN KEY constraint failed
```

## Sapere che tipi tornano da SQLite {#sqlite-tipi}
sintassi: INTEGER → number · REAL → number · TEXT → string · BLOB → Uint8Array · NULL → null
cosa: Ogni colonna torna come tipo JavaScript; gli interi oltre 2^53 lanciano un errore a meno di `setReadBigInts(true)`.
cerca: tipi blob null integer bigint setReadBigInts Uint8Array conversione colonne valori
livello: avanzato
vedi: node.sqlite-run

Date e booleani non esistono in SQLite: salvali come testo ISO (`'2027-05-03'`) e come 0 o 1.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
```

```js
const riga = db.prepare(`SELECT 1 AS intero, 2.5 AS reale, 'ciao' AS testo, NULL AS niente, x'ff00' AS blob`).get()

console.log(typeof riga.intero, typeof riga.reale, typeof riga.testo)
console.log(riga.niente, riga.blob)
```

```uscita
number number string
null Uint8Array(2) [ 255, 0 ]
```

## Aprire un database in sola lettura {#sqlite-sola-lettura}
sintassi: new DatabaseSync(file, { readOnly: true })
cosa: Con `readOnly: true` il database si legge ma non si scrive: ogni `INSERT`, `UPDATE` o `DELETE` fallisce.
cerca: readOnly sola lettura sicuro proteggere database scrittura errore readonly
livello: medio
vedi: node.sqlite-apri

Il file deve esistere già: in sola lettura SQLite non lo crea.

```js
import { DatabaseSync } from 'node:sqlite'

const scrittura = new DatabaseSync('rubrica.db')
scrittura.exec('CREATE TABLE note (testo TEXT)')
scrittura.close()

const db = new DatabaseSync('rubrica.db', { readOnly: true })
try {
  db.exec(`INSERT INTO note VALUES ('prova')`)
} catch (errore) {
  console.log(errore.message)
}
```

```uscita
attempt to write a readonly database
```

## Chiudere il database {#sqlite-chiudi}
sintassi: db.close() · db.isOpen
cosa: `close` libera il file e le risorse; dopo la chiusura ogni operazione lancia l’errore «database is not open».
cerca: close chiudere database isOpen rilasciare risorse file connessione fine
concetto: dbcodice.chiudi
livello: base
vedi: node.sqlite-apri, dbcodice.node-sqlite-chiudi

Chiudilo alla fine del programma o dell’operazione; il database in memoria sparisce con la chiusura.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
```

```js
console.log(db.isOpen)
db.close()
console.log(db.isOpen)

try {
  db.exec('SELECT 1')
} catch (errore) {
  console.log(errore.message)
}
```

```uscita
true
false
database is not open
```
