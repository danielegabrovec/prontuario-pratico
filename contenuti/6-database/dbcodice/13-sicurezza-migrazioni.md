---
argomento: sicurezza-migrazioni
titolo: Sicurezza, migrazioni e risorse
intro: Le regole che valgono in ogni linguaggio: parametri contro la SQL injection, segreti fuori dal codice, schema versionato, pool e risorse sempre rilasciate. Gli esempi usano node:sqlite e pg.
---

## Vedere come funziona la SQL injection {#sicurezza-injection}
sintassi: `SELECT … WHERE nome = '${valore}'` (da non fare)
cosa: Se il valore dell’utente viene incollato nel testo SQL, chi scrive `x' OR '1'='1` cambia il significato del comando e ottiene tutte le righe.
cerca: sql injection attacco concatenazione stringa template literal vulnerabilità OR 1=1 sicurezza
livello: base
vedi: dbcodice.sicurezza-parametri, dbcodice.node-sqlite-per-id

Con `db.exec` l’attaccante può anche aggiungere un secondo comando dopo il `;`, per esempio un `DROP TABLE`. Questo esempio mostra l’errore: non copiarlo.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, telefono TEXT);
  INSERT INTO contatti (nome, telefono) VALUES
    ('Anna', '333 000 0101'), ('Marco', '333 000 0102'), ('Giulia', '333 000 0103');
`)
```

```js
const nome = "x' OR '1'='1"
const sql = `SELECT nome FROM contatti WHERE nome = '${nome}'`
console.log(sql)
console.log(db.prepare(sql).all().length, 'righe restituite')
```

```uscita
SELECT nome FROM contatti WHERE nome = 'x' OR '1'='1'
3 righe restituite
```

## Difendersi con i parametri {#sicurezza-parametri}
sintassi: db.prepare('… WHERE nome = ?').all(valore)
cosa: Con un segnaposto il testo SQL e il valore viaggiano separati: il valore resta sempre un dato, qualunque cosa contenga. È la difesa vera contro la SQL injection.
cerca: sql injection difesa parametri segnaposto prepared statement bind query parametrizzata sicurezza
concetto: dbcodice.parametri
livello: base
vedi: dbcodice.sicurezza-injection, dbcodice.node-pg-per-id

Vale in ogni linguaggio di questo catalogo: `?`, `$1`, `@nome`, `%s`. Cambia solo la sintassi.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, telefono TEXT);
  INSERT INTO contatti (nome, telefono) VALUES
    ('Anna', '333 000 0101'), ('Marco', '333 000 0102'), ('Giulia', '333 000 0103');
`)
```

```js
const nome = "x' OR '1'='1"
const cerca = db.prepare('SELECT nome FROM contatti WHERE nome = ?')
console.log(cerca.all(nome).length, 'righe restituite')
console.log(cerca.all('Anna').length, 'riga per Anna')
```

```uscita
0 righe restituite
1 riga per Anna
```

## Scegliere colonna o ordinamento da un elenco {#sicurezza-nomi}
sintassi: elenco.has(valore) ? valore : predefinito
cosa: I parametri valgono solo per i valori, non per nomi di colonne o tabelle e non per `ASC`/`DESC`. Per questi si ammette solo ciò che sta in un elenco scritto da te.
cerca: order by nome colonna dinamico whitelist allowlist identificatori tabella injection ordinamento
livello: medio
vedi: dbcodice.sicurezza-parametri

Mai incollare nel SQL il nome di una colonna arrivato dall’utente senza questo controllo.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, citta TEXT)`)
```

```js
const consentite = new Set(['nome', 'citta'])
for (const richiesta of ['citta', 'citta; DROP TABLE contatti']) {
  const colonna = consentite.has(richiesta) ? richiesta : 'nome'
  db.prepare(`SELECT * FROM contatti ORDER BY ${colonna}`).all()
  console.log(`${richiesta} -> ORDER BY ${colonna}`)
}
```

```uscita
citta -> ORDER BY citta
citta; DROP TABLE contatti -> ORDER BY nome
```

## Costruire una lista IN con i soli segnaposto {#sicurezza-lista-in}
sintassi: `IN (${ids.map(() => '?').join(', ')})` + .all(...ids)
cosa: Per un elenco di valori di lunghezza variabile si compone solo la fila di `?`, uno per valore, e i valori veri passano come parametri.
cerca: in lista valori multipli segnaposto dinamici array where map join parametri elenco
livello: medio
vedi: dbcodice.node-pg-any, dbcodice.sicurezza-parametri

In PostgreSQL è più semplice: `WHERE id = ANY($1)` con un solo parametro array.

```js prepara
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
  INSERT INTO contatti (nome) VALUES ('Anna'), ('Marco'), ('Giulia'), ('Luca');
`)
```

```js
const ids = [1, 3, 4]
const segnaposto = ids.map(() => '?').join(', ')
const righe = db
  .prepare(`SELECT nome FROM contatti WHERE id IN (${segnaposto}) ORDER BY id`)
  .all(...ids)
console.log(righe.map((r) => r.nome))
```

```uscita
[ 'Anna', 'Giulia', 'Luca' ]
```

## Tenere la password fuori dal codice {#sicurezza-segreti}
sintassi: process.env.DATABASE_URL · node --env-file=.env app.js
cosa: L’indirizzo del database, con la password, sta in una variabile d’ambiente o in un file `.env` fuori da Git. Nei log la password si copre.
cerca: password segreto variabile ambiente env file .env DATABASE_URL log mascherare credenziali
livello: medio
vedi: dbcodice.node-pg-apri, dbcodice.node-mysql-apri

`node --env-file=.env app.js` carica il file senza pacchetti. Aggiungi `.env` al `.gitignore`.

```js
const indirizzo = process.env.RUBRICA_URL ?? 'postgres://rubrica:segreto@localhost:5432/rubrica'
const url = new URL(indirizzo)
url.password = '***'
console.log('mi collego a', url.href)
```

```uscita
mi collego a postgres://rubrica:***@localhost:5432/rubrica
```

## Leggere e scrivere la versione dello schema {#sicurezza-versione}
sintassi: PRAGMA user_version · PRAGMA user_version = n
cosa: SQLite riserva nel file un intero, `user_version`, che parte da 0: lo si usa per ricordare a che punto sono le migrazioni dello schema.
cerca: user_version pragma versione schema migrazione numero versione database sqlite
livello: medio
vedi: dbcodice.sicurezza-migrazioni

In PostgreSQL e MariaDB la versione si tiene in una tabella, per esempio `schema_versione`.

```js
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(':memory:')
const leggi = () => db.prepare('PRAGMA user_version').get().user_version
console.log('prima:', leggi())
db.exec('PRAGMA user_version = 3')
console.log('dopo:', leggi())
```

```uscita
prima: 0
dopo: 3
```

## Applicare le migrazioni mancanti {#sicurezza-migrazioni}
sintassi: for (let v = corrente; v < migrazioni.length; v++) { BEGIN; migrazioni[v]; user_version = v + 1; COMMIT }
cosa: Le modifiche allo schema stanno in un elenco ordinato. All’avvio si legge la versione corrente e si applicano solo quelle che mancano, ognuna in una transazione.
cerca: migrazioni migration schema versione user_version alter table aggiornare struttura database avvio
concetto: dbcodice.migrazione
livello: avanzato
vedi: node.sqlite-migrazioni, dbcodice.sicurezza-versione

Non modificare mai una migrazione già applicata: aggiungine una nuova in fondo. `PRAGMA` non accetta parametri: il numero qui lo calcola il programma.

```js
import { DatabaseSync } from 'node:sqlite'

const migrazioni = [
  'CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL)',
  'ALTER TABLE contatti ADD COLUMN telefono TEXT',
  'CREATE INDEX contatti_nome ON contatti (nome)',
]
const db = new DatabaseSync(':memory:')
const corrente = db.prepare('PRAGMA user_version').get().user_version
for (let v = corrente; v < migrazioni.length; v++) {
  db.exec(`BEGIN; ${migrazioni[v]}; PRAGMA user_version = ${v + 1}; COMMIT`)
}
console.log(db.prepare('PRAGMA user_version').get().user_version, 'migrazioni applicate')
```

```uscita
3 migrazioni applicate
```

## Limitare le connessioni del pool {#sicurezza-pool}
sintassi: new pg.Pool({ max: n })
cosa: Ogni connessione costa memoria sul server, che ne accetta un numero limitato. Con `max` il pool apre al massimo `n` connessioni e le richieste in più aspettano il loro turno.
cerca: pool max connessioni limite server too many connections code attesa coda parallelo
livello: avanzato
vedi: dbcodice.node-pg-pool, dbcodice.go-pool

Regola pratica: poche connessioni (5–10) per processo. Più processi moltiplicano il totale: tienine conto.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 2 })
let massimo = 0
await Promise.all([1, 2, 3, 4, 5].map(async () => {
  await db.query('SELECT pg_sleep(0.05)')
  massimo = Math.max(massimo, db.totalCount)
}))
console.log('connessioni aperte al massimo:', massimo)
await db.end()
```

```uscita
connessioni aperte al massimo: 2
```

## Rilasciare la connessione anche dopo un errore {#sicurezza-chiudere}
sintassi: const uno = await db.connect(); try { … } finally { uno.release() }
cosa: Una connessione presa dal pool e non restituita resta occupata per sempre: dopo poche richieste il pool è esaurito. `finally` la restituisce sempre, anche se la query fallisce.
cerca: release finally connessione pool leak esaurito risorse chiudere errore client connect
livello: avanzato
vedi: dbcodice.node-pg-transazione, dbcodice.java-chiudi

Stessa idea negli altri linguaggi: `try`/`finally` in Node, `with` in Python, `using` in C#, `try` con risorse in Java, `defer` in Go.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const uno = await db.connect()
try {
  await uno.query('SELECT * FROM tabella_che_non_esiste')
} catch (errore) {
  console.log('errore:', errore.code)
} finally {
  uno.release()
}
console.log('connessioni libere:', db.idleCount)
await db.end()
```

```uscita
errore: 42P01
connessioni libere: 1
```
