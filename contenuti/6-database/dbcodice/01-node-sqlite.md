---
argomento: node-sqlite
titolo: Node con SQLite (node:sqlite)
intro: Dalle dieci operazioni di base a pagine, upsert, JSON, FTS5, join, vincoli e repository con il modulo SQLite incluso in Node: nessun pacchetto da installare, chiamate sincrone.
---

## Aprire il database {#node-sqlite-apri}
sintassi: new DatabaseSync(percorso | ':memory:')
cosa: `DatabaseSync` apre il file del database, o lo crea se manca; con `':memory:'` il database vive solo finché il programma gira.
cerca: node:sqlite DatabaseSync apri file memory connessione connettersi collegarsi wal journal_mode
concetto: dbcodice.connetti
livello: base
vedi: node.sqlite-apri, dbcodice.py-sqlite-apri, dbcodice.cs-ado-apri
ex: rp:sqlite/1#1

Le chiamate sono sincrone: niente `await`. Per più accessi insieme a un file su disco attiva il WAL con `PRAGMA journal_mode = WAL`; in memoria non cambia niente.

```js
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec('PRAGMA journal_mode = WAL')
console.log('aperto:', db.isOpen)
db.close()
```

```uscita
aperto: true
```

## Creare la tabella {#node-sqlite-crea-tabella}
sintassi: db.exec('CREATE TABLE …')
cosa: `exec` esegue uno o più comandi SQL senza restituire righe: serve per creare le tabelle all’avvio del programma.
cerca: exec create table schema if not exists inizializzare struttura ddl
concetto: dbcodice.crea-tabella
livello: base
vedi: dbcodice.py-sqlite-crea-tabella, dbcodice.cs-ado-crea-tabella

Con `IF NOT EXISTS` il comando si può rilanciare a ogni avvio senza errori.

```js
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE IF NOT EXISTS contatti (
    id INTEGER PRIMARY KEY,
    nome TEXT NOT NULL,
    telefono TEXT
  )
`)
console.log(db.prepare('SELECT COUNT(*) AS n FROM contatti').get().n)
```

```uscita
0
```

## Inserire una riga con parametri {#node-sqlite-inserisci}
sintassi: db.prepare(sql).run(…valori) · RETURNING colonne
cosa: `prepare` compila il comando, `run` lo esegue con i valori al posto dei `?`. Con `RETURNING id` ottieni l’identificatore nuovo con `get`.
cerca: insert run prepare returning lastInsertRowid changes riga parametri query parametrizzata sql injection
concetto: dbcodice.inserisci
livello: base
vedi: node.sqlite-run, dbcodice.node-pg-inserisci
ex: rp:sqlite/1#4

`run` restituisce `{ changes, lastInsertRowid }`; se non ti serve altro, usa quello.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, telefono TEXT, citta TEXT)`)
```

```js
const nuovo = db
  .prepare('INSERT INTO contatti (nome, telefono) VALUES (?, ?) RETURNING id')
  .get('Anna', '333 000 0101')
console.log('id nuovo:', nuovo.id)
```

```uscita
id nuovo: 1
```

## Leggere tutte le righe {#node-sqlite-tutte}
sintassi: db.prepare(sql).all(…valori)
cosa: `all` restituisce un array con una riga per elemento, ognuna come oggetto con i nomi delle colonne.
cerca: all select leggere elenco righe array oggetti query risultati
concetto: dbcodice.interroga
livello: base
vedi: node.sqlite-all, dbcodice.py-sqlite-tutte
ex: rp:sqlite/1#2

Le righe sono oggetti senza prototipo: per stamparle intere usa `{ ...riga }`.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, telefono TEXT, citta TEXT);
  INSERT INTO contatti (nome, telefono, citta) VALUES
    ('Anna', '333 000 0101', 'Roma'), ('Marco', '333 000 0102', 'Milano'), ('Giulia', '333 000 0103', 'Torino');
`)
```

```js
const contatti = db.prepare('SELECT nome, citta FROM contatti ORDER BY nome').all()
for (const c of contatti) console.log({ ...c })
```

```uscita
{ nome: 'Anna', citta: 'Roma' }
{ nome: 'Giulia', citta: 'Torino' }
{ nome: 'Marco', citta: 'Milano' }
```

## Leggere una riga per id {#node-sqlite-per-id}
sintassi: db.prepare('… WHERE id = ?').get(id)
cosa: `get` restituisce la prima riga, oppure `undefined` se non c’è. Il valore va nel `?`: non incollarlo mai nel testo SQL.
cerca: get where id riga singola undefined non trovata parametro segnaposto query parametrizzata
concetto: dbcodice.parametri
livello: base
vedi: node.sqlite-get, dbcodice.sicurezza-injection
ex: rp:sqlite/1#3

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, telefono TEXT, citta TEXT);
  INSERT INTO contatti (nome, telefono, citta) VALUES
    ('Anna', '333 000 0101', 'Roma'), ('Marco', '333 000 0102', 'Milano'), ('Giulia', '333 000 0103', 'Torino');
`)
```

```js
const cerca = db.prepare('SELECT nome, telefono FROM contatti WHERE id = ?')
console.log({ ...cerca.get(2) })
console.log(cerca.get(99))
```

```uscita
{ nome: 'Marco', telefono: '333 000 0102' }
undefined
```

## Aggiornare una riga {#node-sqlite-aggiorna}
sintassi: db.prepare('UPDATE … WHERE id = ?').run(…valori).changes
cosa: `run` restituisce `changes`, il numero di righe modificate: se vale 0 l’id non esisteva.
cerca: update modifica changes righe modificate set where aggiornare
concetto: dbcodice.aggiorna
livello: base
vedi: node.sqlite-aggiorna, dbcodice.node-pg-aggiorna

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, telefono TEXT, citta TEXT);
  INSERT INTO contatti (nome, telefono, citta) VALUES ('Anna', '333 000 0101', 'Roma'), ('Marco', '333 000 0102', 'Milano');
`)
```

```js
const aggiorna = db.prepare('UPDATE contatti SET citta = ? WHERE id = ?')
console.log('modificate:', aggiorna.run('Torino', 1).changes)
console.log('modificate:', aggiorna.run('Torino', 99).changes)
console.log(db.prepare('SELECT citta FROM contatti WHERE id = 1').get().citta)
```

```uscita
modificate: 1
modificate: 0
Torino
```

## Eliminare una riga {#node-sqlite-elimina}
sintassi: db.prepare('DELETE FROM … WHERE id = ?').run(id)
cosa: `DELETE` toglie le righe che rispettano `WHERE`; `changes` dice quante. Senza `WHERE` svuota la tabella.
cerca: delete cancella rimuovi righe changes where eliminare
concetto: dbcodice.elimina
livello: base
vedi: node.sqlite-elimina, dbcodice.py-sqlite-elimina

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, telefono TEXT, citta TEXT);
  INSERT INTO contatti (nome, telefono, citta) VALUES ('Anna', '333 000 0101', 'Roma'), ('Marco', '333 000 0102', 'Milano');
`)
```

```js
const { changes } = db.prepare('DELETE FROM contatti WHERE id = ?').run(2)
const rimasti = db.prepare('SELECT COUNT(*) AS n FROM contatti').get().n
console.log('eliminate:', changes, '- rimaste:', rimasti)
```

```uscita
eliminate: 1 - rimaste: 1
```

## Fare più scritture tutto o niente {#node-sqlite-transazione}
sintassi: db.exec('BEGIN') … db.exec('COMMIT' | 'ROLLBACK')
cosa: Dentro una transazione le scritture valgono tutte o nessuna: se una fallisce, `ROLLBACK` annulla anche le precedenti.
cerca: transaction begin commit rollback atomica try catch tutto o niente scritture
concetto: dbcodice.transazione
livello: medio
vedi: node.sqlite-transazione, dbcodice.cs-ado-transazione
ex: rp:sqlite/1#5

`node:sqlite` non ha un metodo `transaction`: BEGIN, COMMIT e ROLLBACK si scrivono a mano, con `try/catch`.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE)`)
```

```js
const nomi = ['Anna', 'Marco', 'Anna']
const inserisci = db.prepare('INSERT INTO contatti (nome) VALUES (?)')
db.exec('BEGIN')
try {
  for (const nome of nomi) inserisci.run(nome)
  db.exec('COMMIT')
} catch (errore) {
  db.exec('ROLLBACK')
  console.log('annullato:', errore.message)
}
console.log(db.prepare('SELECT COUNT(*) AS n FROM contatti').get().n)
```

```uscita
annullato: UNIQUE constraint failed: contatti.nome
0
```

## Gestire l’errore del database {#node-sqlite-errore}
sintassi: try { … } catch (errore) { errore.message, errore.errcode }
cosa: Gli errori di SQLite sono eccezioni normali: `message` spiega il motivo, `errcode` è il codice numerico di SQLite.
cerca: errore eccezione try catch constraint errcode errstr ERR_SQLITE_ERROR
concetto: dbcodice.errore
livello: base
vedi: dbcodice.py-sqlite-errore, dbcodice.cs-ado-errore

Il tipo non cambia: per distinguere i casi guarda `errcode` (1299 = colonna NOT NULL vuota, 2067 = valore UNIQUE doppio) o il testo.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL)`)
```

```js
try {
  db.prepare('INSERT INTO contatti (nome) VALUES (?)').run(null)
} catch (errore) {
  console.log(errore.message)
  console.log('codice:', errore.errcode)
}
```

```uscita
NOT NULL constraint failed: contatti.nome
codice: 1299
```

## Chiudere il database {#node-sqlite-chiudi}
sintassi: db.close()
cosa: `close` libera il file e le risorse. Dopo la chiusura ogni altra chiamata lancia un errore; `isOpen` dice lo stato.
cerca: close isOpen chiudere connessione rilasciare file finally dispose
concetto: dbcodice.chiudi
livello: base
vedi: node.sqlite-chiudi, dbcodice.py-sqlite-chiudi

Metti `close` in un `finally`, così il file si libera anche se la query lancia un errore.

```js
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
try {
  console.log(db.prepare('SELECT 1 + 1 AS somma').get().somma)
} finally {
  db.close()
}
console.log('aperto:', db.isOpen)
```

```uscita
2
aperto: false
```

## Trasformare le righe in oggetti del programma {#node-sqlite-oggetti}
sintassi: righe.map((riga) => new Classe(riga))
cosa: Le righe arrivano come oggetti semplici, con `0/1` al posto dei booleani e testi al posto delle date: una classe le converte una volta sola, in un punto.
cerca: mappare mapping classe oggetto dominio entity row booleano data convertire modello hydrate
concetto: dbcodice.mappa-oggetti
livello: medio
vedi: dbcodice.node-sqlite-tutte, dbcodice.node-sqlite-repository, dbcodice.py-sqlite-oggetti

Metti la conversione in un solo posto: il resto del programma non deve mai vedere gli `0/1` del database.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT, citta TEXT, preferito INTEGER NOT NULL DEFAULT 0, nato TEXT);
  INSERT INTO contatti (nome, cognome, citta, preferito, nato) VALUES
    ('Anna', 'Bianchi', 'Roma', 1, '1990-05-12'), ('Marco', 'Conti', 'Milano', 0, '1985-11-03'),
    ('Giulia', 'Amato', 'Torino', 1, '1998-02-21'), ('Luca', 'Ferri', 'Milano', 0, '1979-07-30'),
    ('Sara', 'Bruni', NULL, 0, NULL);
`)
```

```js
class Contatto {
  constructor({ id, nome, cognome, preferito, nato }) {
    Object.assign(this, { id, nome, cognome })
    this.preferito = preferito === 1
    this.nato = nato ? new Date(nato) : null
  }
  get completo() { return `${this.nome} ${this.cognome}` }
}

const righe = db.prepare('SELECT * FROM contatti ORDER BY id LIMIT 3').all()
for (const c of righe.map((riga) => new Contatto(riga))) {
  console.log(c.completo, c.preferito, c.nato.getUTCFullYear())
}
```

```uscita
Anna Bianchi true 1990
Marco Conti false 1985
Giulia Amato true 1998
```

## Salvare e leggere le date {#node-sqlite-date}
sintassi: strftime(formato, data) · date('now') · new Date().toISOString()
cosa: SQLite non ha un tipo data: si salva un testo ISO (`1990-05-12`) e si usano `strftime` e `date` per i calcoli. Il testo ISO si ordina e si confronta come una data vera.
cerca: date datetime strftime iso8601 timestamp now data nascita anno mese between toISOString
concetto: dbcodice.date
livello: base
vedi: dbcodice.node-sqlite-oggetti, dbcodice.py-sqlite-date

Da JavaScript scrivi `new Date().toISOString().slice(0, 10)` per la data di oggi. Con `datetime('now')` il fuso è sempre UTC.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, nato TEXT);
  INSERT INTO contatti (nome, nato) VALUES
    ('Anna', '1990-05-12'), ('Marco', '1985-11-03'), ('Giulia', '1998-02-21'), ('Luca', '1979-07-30');
`)
```

```js
const righe = db.prepare(`
  SELECT nome, strftime('%Y', nato) AS anno FROM contatti
  WHERE nato BETWEEN ? AND ? ORDER BY nato
`).all('1980-01-01', '1995-12-31')
console.log(righe.map((r) => `${r.nome} ${r.anno}`))
```

```uscita
[ 'Marco 1985', 'Anna 1990' ]
```

## Inserire molte righe in un colpo solo {#node-sqlite-blocchi}
sintassi: BEGIN · for (…) inserisci.run(…) · COMMIT
cosa: Un comando preparato riusato dentro una sola transazione inserisce migliaia di righe in una frazione di secondo: il costo grosso su disco è il commit, e così se ne paga uno solo.
cerca: bulk insert batch molte righe executemany importare caricare dati performance veloce transazione
concetto: dbcodice.inserisci-blocchi
livello: medio
vedi: dbcodice.node-sqlite-transazione, dbcodice.py-sqlite-blocchi

SQLite non ha un `INSERT` con segnaposto per un array: il ciclo sul comando già preparato è il modo giusto.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec('CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cognome TEXT)')
```

```js
const nuovi = [['Elena', 'Costa'], ['Paolo', 'Galli'], ['Davide', 'Marini']]
const inserisci = db.prepare('INSERT INTO contatti (nome, cognome) VALUES (?, ?)')
db.exec('BEGIN')
try {
  for (const [nome, cognome] of nuovi) inserisci.run(nome, cognome)
  db.exec('COMMIT')
} catch (errore) {
  db.exec('ROLLBACK')
  throw errore
}
console.log(db.prepare('SELECT COUNT(*) AS n FROM contatti').get().n)
```

```uscita
3
```

## Leggere i risultati a pagine {#node-sqlite-pagina}
sintassi: SELECT … ORDER BY … LIMIT ? OFFSET ?
cosa: `LIMIT` dice quante righe leggere, `OFFSET` quante saltarne: `(pagina - 1) * grandezza`. Serve sempre un `ORDER BY`, altrimenti l’ordine delle pagine non è garantito.
cerca: paginazione pagination limit offset pagina successiva skip take elenco lungo
concetto: dbcodice.pagina
livello: base
vedi: dbcodice.node-sqlite-pagina-chiave, dbcodice.node-pg-pagina

Con tabelle grandi `OFFSET` rallenta, perché il database conta comunque le righe saltate: passa alla paginazione per chiave.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
  INSERT INTO contatti (nome) VALUES ('Anna'), ('Marco'), ('Giulia'), ('Luca'), ('Sara');
`)
```

```js
const leggi = db.prepare('SELECT nome FROM contatti ORDER BY id LIMIT ? OFFSET ?')
const pagina = (numero, grandezza = 2) => leggi.all(grandezza, (numero - 1) * grandezza).map((r) => r.nome)
console.log(pagina(1))
console.log(pagina(3))
```

```uscita
[ 'Anna', 'Marco' ]
[ 'Sara' ]
```

## Paginare ripartendo dall’ultima riga letta {#node-sqlite-pagina-chiave}
sintassi: SELECT … WHERE id > ? ORDER BY id LIMIT ?
cosa: Invece di saltare righe, ricordi l’`id` dell’ultima e chiedi quelle dopo: il costo resta lo stesso alla millesima pagina e nessuna riga si ripete se ne arrivano di nuove.
cerca: keyset cursor pagination seek method infinite scroll scorrimento cursore id successivo
concetto: dbcodice.pagina
livello: medio
vedi: dbcodice.node-sqlite-pagina

La colonna dell’ordine deve essere unica (o completata con l’`id`) e avere un indice.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
  INSERT INTO contatti (nome) VALUES ('Anna'), ('Marco'), ('Giulia'), ('Luca'), ('Sara');
`)
```

```js
const dopo = db.prepare('SELECT id, nome FROM contatti WHERE id > ? ORDER BY id LIMIT ?')
let ultimo = 0
for (let giro = 1; giro <= 3; giro++) {
  const righe = dopo.all(ultimo, 2)
  console.log(giro, righe.map((r) => r.nome))
  ultimo = righe.at(-1).id
}
```

```uscita
1 [ 'Anna', 'Marco' ]
2 [ 'Giulia', 'Luca' ]
3 [ 'Sara' ]
```

## Inserire oppure aggiornare {#node-sqlite-upsert}
sintassi: INSERT … ON CONFLICT (colonna) DO UPDATE SET … = excluded.…
cosa: Se la riga con quella chiave unica non c’è la inserisce, se c’è la aggiorna. `excluded` è la riga che hai provato a inserire.
cerca: upsert on conflict do update excluded insert or replace merge duplicato
concetto: dbcodice.upsert
livello: medio
vedi: dbcodice.node-pg-upsert, dbcodice.py-sqlite-upsert

`INSERT OR REPLACE` cancella e riscrive la riga (l’`id` cambia e le chiavi esterne si rompono): per aggiornare usa `ON CONFLICT`.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, email TEXT UNIQUE, citta TEXT);
  INSERT INTO contatti (nome, email, citta) VALUES ('Anna', 'anna@example.com', 'Roma');
`)
```

```js
const salva = db.prepare(`
  INSERT INTO contatti (nome, email, citta) VALUES (?, ?, ?)
  ON CONFLICT (email) DO UPDATE SET nome = excluded.nome, citta = excluded.citta
`)
salva.run('Anna B.', 'anna@example.com', 'Torino')
salva.run('Marco', 'marco@example.com', 'Milano')
for (const riga of db.prepare('SELECT id, nome, citta FROM contatti').all()) console.log({ ...riga })
```

```uscita
{ id: 1, nome: 'Anna B.', citta: 'Torino' }
{ id: 2, nome: 'Marco', citta: 'Milano' }
```

## Salvare e interrogare una colonna JSON {#node-sqlite-json}
sintassi: JSON.stringify(valore) · colonna ->> '$.percorso' · json_extract(colonna, '$.percorso')
cosa: Salvi il testo JSON in una colonna `TEXT` e lo interroghi con `->>` (restituisce il valore) o con `json_extract`. In lettura torni a oggetto con `JSON.parse`.
cerca: json colonna json_extract ->> json_each stringify parse dati semi strutturati documento
concetto: dbcodice.json
livello: medio
vedi: dbcodice.node-pg-json, dbcodice.py-sqlite-json

Per cercare dentro a un array usa `json_each(colonna, '$.lingue')` in `FROM`.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec('CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, profilo TEXT)')
```

```js
const salva = db.prepare('INSERT INTO contatti (nome, profilo) VALUES (?, ?)')
salva.run('Anna', JSON.stringify({ lingue: ['it', 'en'], newsletter: true }))
salva.run('Marco', JSON.stringify({ lingue: ['it'], newsletter: false }))
const iscritti = db.prepare(`
  SELECT nome, profilo ->> '$.lingue[1]' AS seconda FROM contatti WHERE profilo ->> '$.newsletter' = 1
`).all()
console.log(iscritti.map((r) => ({ ...r })))
const { profilo } = db.prepare('SELECT profilo FROM contatti WHERE id = 2').get()
console.log(JSON.parse(profilo).lingue)
```

```uscita
[ { nome: 'Anna', seconda: 'en' } ]
[ 'it' ]
```

## Cercare nel testo con FTS5 {#node-sqlite-fts}
sintassi: CREATE VIRTUAL TABLE t USING fts5(colonne) · WHERE t MATCH ?
cosa: Una tabella FTS5 indicizza il testo parola per parola: `MATCH` trova le righe che contengono le parole, molto più in fretta e meglio di `LIKE '%…%'`.
cerca: fts5 full text search ricerca testuale match rank highlight indice virtuale
concetto: dbcodice.ricerca-testo
livello: avanzato
vedi: dbcodice.py-sqlite-fts, dbcodice.node-pg-ricerca-testo

Il testo che arriva dall’utente va messo tra virgolette doppie (`'"' + testo.replaceAll('"', '""') + '"'`): operatori come `AND`, `-` o `*` nel testo cambiano la ricerca o danno errore.

```js
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE VIRTUAL TABLE appunti USING fts5(titolo, testo);
  INSERT INTO appunti VALUES ('Spesa', 'comprare pane e latte'),
    ('Riunione', 'preparare le slide del progetto'), ('Viaggio', 'prenotare il treno per Roma');
`)
const cerca = db.prepare('SELECT titolo FROM appunti WHERE appunti MATCH ? ORDER BY titolo')
console.log(cerca.all('treno OR pane').map((r) => r.titolo))
```

```uscita
[ 'Spesa', 'Viaggio' ]
```

## Contare e raggruppare nel database {#node-sqlite-conta}
sintassi: SELECT colonna, COUNT(*) AS n FROM … GROUP BY colonna
cosa: Conti, somme e medie si calcolano nella query con `GROUP BY`: il database restituisce poche righe già pronte, invece di mandarti l’intera tabella da contare in JavaScript.
cerca: count group by sum avg aggregazione conteggio raggruppare statistiche totale having
concetto: dbcodice.aggregazione
livello: base
vedi: dbcodice.node-pg-conta, dbcodice.py-sqlite-conta

`COUNT(*)` conta le righe, `COUNT(colonna)` salta i `NULL`.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, citta TEXT);
  INSERT INTO contatti (nome, citta) VALUES
    ('Anna', 'Roma'), ('Marco', 'Milano'), ('Giulia', 'Torino'), ('Luca', 'Milano'), ('Sara', NULL);
`)
```

```js
const righe = db.prepare(`
  SELECT citta, COUNT(*) AS n FROM contatti WHERE citta IS NOT NULL
  GROUP BY citta ORDER BY n DESC, citta
`).all()
console.log(righe.map((r) => `${r.citta}: ${r.n}`))
```

```uscita
[ 'Milano: 2', 'Roma: 1', 'Torino: 1' ]
```

## Leggere dati di due tabelle con un JOIN {#node-sqlite-join}
sintassi: SELECT … FROM a LEFT JOIN b ON b.a_id = a.id · Map.groupBy(righe, (r) => r.chiave)
cosa: Un `JOIN` restituisce una riga piatta per ogni coppia. Per ottenere un gruppo con i suoi membri raggruppa le righe in JavaScript con `Map.groupBy`.
cerca: join left join relazione uno a molti gruppi annidati groupBy foreign key
concetto: dbcodice.relazione
livello: medio
vedi: dbcodice.node-sqlite-oggetti, dbcodice.sa-orm-relazione

Con `LEFT JOIN` anche i gruppi senza membri compaiono, con `nome` a `null`.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE gruppi (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, gruppo_id INTEGER REFERENCES gruppi (id));
  INSERT INTO gruppi VALUES (1, 'Famiglia'), (2, 'Amici'), (3, 'Lavoro');
  INSERT INTO contatti (nome, gruppo_id) VALUES ('Anna', 1), ('Marco', 3), ('Giulia', 2), ('Luca', 3);
`)
```

```js
const righe = db.prepare(`
  SELECT g.nome AS gruppo, c.nome FROM gruppi g
  LEFT JOIN contatti c ON c.gruppo_id = g.id ORDER BY g.id, c.id
`).all()
for (const [gruppo, membri] of Map.groupBy(righe, (r) => r.gruppo)) {
  console.log(gruppo, membri.map((m) => m.nome))
}
```

```uscita
Famiglia [ 'Anna' ]
Amici [ 'Giulia' ]
Lavoro [ 'Marco', 'Luca' ]
```

## Riconoscere il vincolo violato {#node-sqlite-vincolo}
sintassi: errore.errcode · 787 (chiave esterna) · 2067 (UNIQUE) · 1299 (NOT NULL)
cosa: Un solo tipo di errore copre tutti i vincoli: per rispondere all’utente nel modo giusto confronti `errcode` e traduci il codice in un messaggio tuo.
cerca: constraint violation foreign key unique not null errcode 787 2067 1299 integrity
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.node-sqlite-errore, dbcodice.py-sqlite-vincolo

Le chiavi esterne in `node:sqlite` sono attive di default; in `sqlite3` di Python e nella C API vanno accese con `PRAGMA foreign_keys = ON`.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE gruppi (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, gruppo_id INTEGER REFERENCES gruppi (id));
  INSERT INTO gruppi VALUES (1, 'Famiglia');
`)
```

```js
const motivi = { 787: 'il gruppo non esiste', 2067: 'valore già presente', 1299: 'campo obbligatorio' }
const prove = [['Anna', 99], [null, 1]]
for (const [nome, gruppo] of prove) {
  try {
    db.prepare('INSERT INTO contatti (nome, gruppo_id) VALUES (?, ?)').run(nome, gruppo)
  } catch (errore) {
    console.log(errore.errcode, motivi[errore.errcode])
  }
}
```

```uscita
787 il gruppo non esiste
1299 campo obbligatorio
```

## Annullare solo una parte con SAVEPOINT {#node-sqlite-savepoint}
sintassi: SAVEPOINT nome · ROLLBACK TO nome · RELEASE nome
cosa: Dentro una transazione un `SAVEPOINT` segna un punto a cui tornare: se un passo fallisce annulli solo quello e il resto della transazione resta valido.
cerca: savepoint rollback to release transazione annidata nested parziale annullare un passo
concetto: dbcodice.savepoint
livello: avanzato
vedi: dbcodice.node-sqlite-transazione, dbcodice.py-sqlite-savepoint

Non si possono annidare due `BEGIN`: per le transazioni dentro le transazioni si usano i savepoint.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec('CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL)')
```

```js
const inserisci = db.prepare('INSERT INTO contatti (nome) VALUES (?)')
db.exec('BEGIN')
inserisci.run('Elena')
db.exec('SAVEPOINT passo')
try {
  inserisci.run(null)
} catch {
  db.exec('ROLLBACK TO passo')
}
db.exec('RELEASE passo')
db.exec('COMMIT')
console.log(db.prepare('SELECT nome FROM contatti').all().map((r) => r.nome))
```

```uscita
[ 'Elena' ]
```

## Incapsulare l’accesso ai dati in un repository {#node-sqlite-repository}
sintassi: class RepositorioContatti { constructor(db) { … } trova(id) { … } }
cosa: Una classe sola conosce l’SQL e restituisce oggetti: il resto del programma chiama `trova` o `aggiungi` senza sapere che sotto c’è SQLite, e i test usano un database in memoria.
cerca: repository dao pattern classe accesso dati incapsulare data access layer servizio architettura
concetto: dbcodice.repository
livello: medio
vedi: dbcodice.node-sqlite-oggetti, dbcodice.py-sqlite-repository

I comandi si preparano una volta nel costruttore: costa meno e un errore di SQL esce subito, all’avvio.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec('CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, citta TEXT)')
```

```js
class RepositorioContatti {
  constructor(db) {
    this.aggiungiStmt = db.prepare('INSERT INTO contatti (nome, citta) VALUES (?, ?) RETURNING *')
    this.trovaStmt = db.prepare('SELECT * FROM contatti WHERE id = ?')
    this.eliminaStmt = db.prepare('DELETE FROM contatti WHERE id = ?')
  }
  aggiungi(nome, citta) { return { ...this.aggiungiStmt.get(nome, citta) } }
  trova(id) { return this.trovaStmt.get(id) ?? null }
  elimina(id) { return this.eliminaStmt.run(id).changes > 0 }
}

const repo = new RepositorioContatti(db)
const anna = repo.aggiungi('Anna', 'Roma')
console.log(anna, repo.elimina(anna.id), repo.trova(anna.id))
```

```uscita
{ id: 1, nome: 'Anna', citta: 'Roma' } true null
```

## Copiare il database in un file {#node-sqlite-backup}
sintassi: await backup(db, 'copia.db')
cosa: `backup` copia un database aperto in un file mentre il programma continua a funzionare, e restituisce il numero di pagine copiate. Per un database in memoria è il modo per salvarlo.
cerca: backup copia salvare memoria su disco dump file esportare snapshot database
concetto: dbcodice.backup
livello: avanzato
vedi: dbcodice.node-sqlite-apri

La copia è coerente anche se altri scrivono nel frattempo; `VACUUM INTO 'copia.db'` fa lo stesso in SQL.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
  INSERT INTO contatti (nome) VALUES ('Anna'), ('Marco');
`)
```

```js
import { backup } from 'node:sqlite'

await backup(db, 'copia.db')
const copia = new DatabaseSync('copia.db', { readOnly: true })
console.log(copia.prepare('SELECT COUNT(*) AS n FROM contatti').get().n)
copia.close()
```

```uscita
2
```
