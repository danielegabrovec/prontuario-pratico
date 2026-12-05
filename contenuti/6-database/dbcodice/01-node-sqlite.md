---
argomento: node-sqlite
titolo: Node con SQLite (node:sqlite)
intro: Le dieci operazioni di base con il modulo SQLite incluso in Node: nessun pacchetto da installare, chiamate sincrone.
---

## Aprire il database {#node-sqlite-apri}
sintassi: new DatabaseSync(percorso | ':memory:')
cosa: `DatabaseSync` apre il file del database, o lo crea se manca; con `':memory:'` il database vive solo finché il programma gira.
cerca: node:sqlite DatabaseSync apri file memory connessione wal journal_mode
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
cerca: insert run prepare returning lastInsertRowid changes scrivere riga nuova parametri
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
cerca: get where id riga singola undefined non trovata parametro segnaposto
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
