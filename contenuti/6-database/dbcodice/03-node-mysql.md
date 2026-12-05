---
argomento: node-mysql
titolo: Node con MySQL e MariaDB (mysql2)
intro: Le stesse operazioni con il pacchetto mysql2 nella versione a promesse: segnaposto ?, pool, transazioni e codici d’errore.
---

## Collegarsi a MariaDB o MySQL {#node-mysql-apri}
sintassi: await mysql.createConnection({ host, user, password, database })
cosa: `mysql2/promise` restituisce una connessione con metodi `async`. La password sta in una variabile d’ambiente, mai nel codice.
cerca: mysql2 createConnection mariadb connessione host user password database collegarsi
concetto: dbcodice.connetti
livello: medio
vedi: dbcodice.node-mysql-pool, dbcodice.node-pg-apri
prova: compila

Importa sempre `mysql2/promise`: il pacchetto `mysql2` da solo usa le callback.

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection({
  host: 'localhost',
  user: 'rubrica',
  password: process.env.DB_PASSWORD,
  database: 'rubrica',
})
console.log('collegato, thread', db.threadId)
await db.end()
```

## Creare la tabella {#node-mysql-crea-tabella}
sintassi: await db.query('CREATE TABLE IF NOT EXISTS …')
cosa: La chiave automatica in MySQL e MariaDB si scrive `INT AUTO_INCREMENT PRIMARY KEY`; i testi hanno una lunghezza massima, `VARCHAR(100)`.
cerca: create table auto_increment varchar schema if not exists ddl mariadb inizializzare
concetto: dbcodice.crea-tabella
livello: medio
vedi: dbcodice.node-pg-crea-tabella, dbcodice.node-sqlite-crea-tabella
prova: compila

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.DATABASE_URL ?? '')
await db.query(`
  CREATE TABLE IF NOT EXISTS appunti (
    id INT AUTO_INCREMENT PRIMARY KEY,
    testo VARCHAR(200) NOT NULL
  )
`)
console.log('tabella pronta')
await db.end()
```

## Inserire una riga con parametri {#node-mysql-inserisci}
sintassi: const [esito] = await db.execute('INSERT … VALUES (?, ?)', [valore1, valore2])
cosa: `execute` usa un comando preparato: i valori vanno separati dal testo. `esito.insertId` è l’id nuovo, `esito.affectedRows` le righe scritte.
cerca: insert execute insertId affectedRows parametri ? prepared statement scrivere riga
concetto: dbcodice.inserisci
livello: base
vedi: dbcodice.node-pg-inserisci, dbcodice.node-sqlite-inserisci
prova: compila

MySQL non ha `RETURNING`: l’id nuovo si legge da `insertId`. MariaDB lo ha, ma `insertId` funziona su entrambi.

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.DATABASE_URL ?? '')
const [esito] = await db.execute(
  'INSERT INTO contatti (nome, cognome, citta) VALUES (?, ?, ?)',
  ['Chiara', 'Neri', 'Padova'],
)
console.log('id nuovo:', esito.insertId)
await db.end()
```

## Leggere tutte le righe {#node-mysql-tutte}
sintassi: const [righe] = await db.query(sql, [valori])
cosa: Il risultato è una coppia `[righe, campi]`: di solito si destruttura solo il primo elemento, un array di oggetti.
cerca: select query righe array oggetti destrutturare campi leggere elenco
concetto: dbcodice.interroga
livello: base
vedi: dbcodice.node-pg-tutte, dbcodice.node-sqlite-tutte
prova: compila

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.DATABASE_URL ?? '')
const [righe] = await db.query('SELECT nome, citta FROM contatti ORDER BY nome')
for (const riga of righe) console.log(riga)
await db.end()
```

## Leggere una riga per id {#node-mysql-per-id}
sintassi: const [righe] = await db.execute('… WHERE id = ?', [id]); righe[0]
cosa: Non c’è un metodo per una sola riga: si legge l’array e si prende il primo elemento, `undefined` se l’id non esiste.
cerca: where id riga singola righe[0] undefined non trovata parametro ? execute
concetto: dbcodice.parametri
livello: base
vedi: dbcodice.node-pg-per-id, dbcodice.sicurezza-injection
prova: compila

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.DATABASE_URL ?? '')
const [righe] = await db.execute('SELECT nome, telefono FROM contatti WHERE id = ?', [3])
console.log(righe[0] ?? 'contatto non trovato')
await db.end()
```

## Aggiornare una riga {#node-mysql-aggiorna}
sintassi: const [esito] = await db.execute('UPDATE … WHERE id = ?', […]); esito.affectedRows
cosa: `affectedRows` conta le righe trovate dal `WHERE`; `changedRows` solo quelle il cui valore è cambiato davvero.
cerca: update affectedRows changedRows righe modificate set where aggiornare
concetto: dbcodice.aggiorna
livello: base
vedi: dbcodice.node-pg-aggiorna, dbcodice.node-sqlite-aggiorna
prova: compila

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.DATABASE_URL ?? '')
const [esito] = await db.execute('UPDATE contatti SET citta = ? WHERE id = ?', ['Torino', 5])
console.log('righe trovate:', esito.affectedRows)
await db.end()
```

## Eliminare una riga {#node-mysql-elimina}
sintassi: const [esito] = await db.execute('DELETE FROM … WHERE id = ?', [id])
cosa: `DELETE` toglie le righe che rispettano `WHERE`; `affectedRows` dice quante. Senza `WHERE` svuota la tabella.
cerca: delete cancella rimuovi righe affectedRows where eliminare
concetto: dbcodice.elimina
livello: base
vedi: dbcodice.node-pg-elimina, dbcodice.node-sqlite-elimina
prova: compila

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.DATABASE_URL ?? '')
const [esito] = await db.execute('DELETE FROM contatti WHERE id = ?', [8])
console.log('eliminate:', esito.affectedRows)
await db.end()
```

## Fare più scritture tutto o niente {#node-mysql-transazione}
sintassi: await db.beginTransaction() · await db.commit() · await db.rollback()
cosa: La connessione ha i tre metodi della transazione. Se una scrittura lancia un errore, `rollback` annulla anche le precedenti.
cerca: transaction beginTransaction commit rollback atomica tutto o niente getConnection
concetto: dbcodice.transazione
livello: medio
vedi: dbcodice.node-pg-transazione, dbcodice.node-sqlite-transazione
prova: compila

Con un pool prendi prima una connessione con `getConnection()`: i tre metodi valgono per quella sola connessione.

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.DATABASE_URL ?? '')
try {
  await db.beginTransaction()
  await db.execute('UPDATE contatti SET preferito = TRUE WHERE id = ?', [2])
  await db.execute('UPDATE contatti SET preferito = TRUE WHERE id = ?', [4])
  await db.commit()
} catch (errore) {
  await db.rollback()
  throw errore
} finally {
  await db.end()
}
```

## Gestire l’errore del database {#node-mysql-errore}
sintassi: catch (errore) { errore.code, errore.errno, errore.sqlMessage }
cosa: Gli errori hanno `code` (testo, come `ER_DUP_ENTRY`), `errno` (numero, 1062) e `sqlMessage`, il messaggio del server.
cerca: errore eccezione try catch ER_DUP_ENTRY errno 1062 sqlMessage violazione duplicato
concetto: dbcodice.errore
livello: medio
vedi: dbcodice.node-pg-errore, dbcodice.node-sqlite-errore
prova: compila

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.DATABASE_URL ?? '')
try {
  await db.execute('INSERT INTO gruppi (nome) VALUES (?)', ['Famiglia'])
} catch (errore) {
  if (errore.code === 'ER_DUP_ENTRY') console.log('nome già usato:', errore.errno)
  else throw errore
} finally {
  await db.end()
}
```

## Riusare le connessioni con un pool {#node-mysql-pool}
sintassi: mysql.createPool({ …, connectionLimit: 5 }) · pool.getConnection() · conn.release()
cosa: `createPool` apre le connessioni quando servono e le riusa. `pool.query` e `pool.execute` prendono e restituiscono la connessione da soli.
cerca: createPool connectionLimit pool getConnection release connessioni riusare waitForConnections
concetto: dbcodice.pool
livello: avanzato
vedi: dbcodice.node-pg-pool, dbcodice.sicurezza-pool
prova: compila

```js
import mysql from 'mysql2/promise'

const pool = mysql.createPool({
  host: 'localhost',
  user: 'rubrica',
  password: process.env.DB_PASSWORD,
  database: 'rubrica',
  connectionLimit: 5,
})
const [righe] = await pool.query('SELECT COUNT(*) AS n FROM contatti')
console.log(righe[0].n)
await pool.end()
```

## Chiudere la connessione {#node-mysql-chiudi}
sintassi: await db.end()
cosa: `end` chiude la connessione dopo aver finito i comandi in corso; `destroy` la chiude subito. Senza chiusura il programma Node resta acceso.
cerca: end destroy chiudere connessione pool rilasciare release finally
concetto: dbcodice.chiudi
livello: medio
vedi: dbcodice.node-pg-chiudi, dbcodice.node-sqlite-chiudi
prova: compila

Una connessione presa dal pool con `getConnection()` si restituisce con `release()`, non con `end()`.

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.DATABASE_URL ?? '')
try {
  const [righe] = await db.query('SELECT 1 + 1 AS somma')
  console.log(righe[0].somma)
} finally {
  await db.end()
}
```
