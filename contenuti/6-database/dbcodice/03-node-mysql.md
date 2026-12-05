---
argomento: node-mysql
titolo: Node con MySQL e MariaDB (mysql2)
intro: Il pacchetto mysql2 a promesse, eseguito su MariaDB: segnaposto ? e con nome, pool, transazioni, inserimenti a blocchi, upsert, JSON, FULLTEXT e codici d’errore.
---

## Collegarsi a MariaDB o MySQL {#node-mysql-apri}
sintassi: await mysql.createConnection({ host, user, password, database })
cosa: `mysql2/promise` restituisce una connessione con metodi `async`. La password sta in una variabile d’ambiente, mai nel codice.
cerca: mysql2 createConnection mariadb connessione host user password database collegarsi connettersi
concetto: dbcodice.connetti
livello: base
vedi: dbcodice.node-mysql-pool, dbcodice.node-pg-apri

Importa sempre `mysql2/promise`: il pacchetto `mysql2` da solo usa le callback. Al posto dei campi puoi passare un indirizzo unico, `mysql://utente:password@host/database`.

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection({
  host: process.env.MARIADB_HOST,
  port: Number(process.env.MARIADB_PORT),
  user: process.env.MARIADB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.MARIADB_DATABASE,
})
console.log('collegato:', db.threadId > 0)
await db.end()
```

```uscita
collegato: true
```

## Creare la tabella {#node-mysql-crea-tabella}
sintassi: await db.query('CREATE TABLE IF NOT EXISTS …')
cosa: La chiave automatica in MySQL e MariaDB si scrive `INT AUTO_INCREMENT PRIMARY KEY`; i testi hanno una lunghezza massima, `VARCHAR(100)`.
cerca: create table auto_increment varchar schema if not exists ddl mariadb inizializzare
concetto: dbcodice.crea-tabella
livello: base
vedi: dbcodice.node-pg-crea-tabella, dbcodice.node-sqlite-crea-tabella

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.MARIADB_URL)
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
cerca: insert execute insertId affectedRows parametri ? prepared statement query parametrizzata sql injection
concetto: dbcodice.inserisci
livello: base
vedi: dbcodice.node-pg-inserisci, dbcodice.node-sqlite-inserisci

MySQL non ha `RETURNING`: l’id nuovo si legge da `insertId`. MariaDB lo ha, ma `insertId` funziona su entrambi.

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.MARIADB_URL)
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

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.MARIADB_URL)
const [righe] = await db.query('SELECT nome, citta FROM contatti ORDER BY nome')
for (const riga of righe) console.log(riga)
await db.end()
```

## Leggere una riga per id {#node-mysql-per-id}
sintassi: const [righe] = await db.execute('… WHERE id = ?', [id]); righe[0]
cosa: Non c’è un metodo per una sola riga: si legge l’array e si prende il primo elemento, `undefined` se l’id non esiste.
cerca: where id riga singola righe[0] undefined non trovata parametro ? query parametrizzata
concetto: dbcodice.parametri
livello: base
vedi: dbcodice.node-pg-per-id, dbcodice.sicurezza-injection

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.MARIADB_URL)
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

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.MARIADB_URL)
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

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.MARIADB_URL)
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

Con un pool prendi prima una connessione con `getConnection()`: i tre metodi valgono per quella sola connessione.

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.MARIADB_URL)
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
livello: base
vedi: dbcodice.node-pg-errore, dbcodice.node-sqlite-errore

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.MARIADB_URL)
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
vedi: dbcodice.node-pg-pool, dbcodice.node-mysql-transazione-pool

```js
import mysql from 'mysql2/promise'

const pool = mysql.createPool({
  uri: process.env.MARIADB_URL,
  connectionLimit: 5,
})
const [righe] = await pool.query('SELECT COUNT(*) AS n FROM contatti')
console.log(righe[0].n)
await pool.end()
```

```uscita
8
```

## Chiudere la connessione {#node-mysql-chiudi}
sintassi: await db.end()
cosa: `end` chiude la connessione dopo aver finito i comandi in corso; `destroy` la chiude subito. Senza chiusura il programma Node resta acceso.
cerca: end destroy chiudere connessione pool rilasciare release finally
concetto: dbcodice.chiudi
livello: base
vedi: dbcodice.node-pg-chiudi, dbcodice.node-sqlite-chiudi

Una connessione presa dal pool con `getConnection()` si restituisce con `release()`, non con `end()`.

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.MARIADB_URL)
try {
  const [righe] = await db.query('SELECT 1 + 1 AS somma')
  console.log(righe[0].somma)
} finally {
  await db.end()
}
```

```uscita
2
```

## Usare i parametri con il nome {#node-mysql-nomi}
sintassi: createConnection({ …, namedPlaceholders: true }) · execute('… :nome', { nome: valore })
cosa: Con `namedPlaceholders` i segnaposto si scrivono `:nome` e i valori passano in un oggetto: più leggibile quando i parametri sono molti o si ripetono.
cerca: namedPlaceholders segnaposto con nome :nome oggetto parametri named parameters execute
concetto: dbcodice.parametri
livello: medio
vedi: dbcodice.node-mysql-inserisci, dbcodice.node-pg-per-id

L’opzione va attivata alla connessione: senza, `:nome` resta testo e il server dà un errore di sintassi.

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection({ uri: process.env.MARIADB_URL, namedPlaceholders: true })
const [righe] = await db.execute(
  'SELECT nome FROM contatti WHERE citta = :citta AND preferito = :preferito',
  { citta: 'Roma', preferito: true },
)
console.log(righe.map((r) => r.nome))
await db.end()
```

```uscita
[ 'Anna' ]
```

## Inserire molte righe con un solo INSERT {#node-mysql-blocchi}
sintassi: await db.query('INSERT INTO … VALUES ?', [[[a1, b1], [a2, b2]]])
cosa: Con `query` (non `execute`) un unico `?` accetta un array di righe e viene espanso in `(a1, b1), (a2, b2)`: un solo comando per tutte le righe, con i valori sempre protetti.
cerca: bulk insert batch molte righe VALUES ? array annidato importare executemany
concetto: dbcodice.inserisci-blocchi
livello: medio
vedi: dbcodice.node-mysql-inserisci, dbcodice.node-sqlite-blocchi

Le parentesi quadre sono tre livelli: parametri, righe, valori. `execute` non lo permette, perché usa i comandi preparati.

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.MARIADB_URL)
const nuovi = [['Marta', 'Roma'], ['Nicola', 'Milano'], ['Olga', 'Torino']]
const [esito] = await db.query('INSERT INTO contatti (nome, citta) VALUES ?', [nuovi])
console.log(esito.affectedRows, 'righe inserite, primo id', esito.insertId)
await db.end()
```

```uscita
3 righe inserite, primo id 9
```

## Leggere i risultati a pagine {#node-mysql-pagina}
sintassi: await db.query('… ORDER BY id LIMIT ? OFFSET ?', [grandezza, salto])
cosa: `LIMIT` dice quante righe leggere, `OFFSET` quante saltarne. Con `query` i numeri vengono sostituiti dal client; con `execute` alcune versioni di MySQL rifiutano i numeri nel `LIMIT`.
cerca: paginazione pagination limit offset pagina successiva skip take ER_WRONG_ARGUMENTS
concetto: dbcodice.pagina
livello: base
vedi: dbcodice.node-sqlite-pagina, dbcodice.node-pg-pagina

Se vedi «Incorrect arguments to mysqld_stmt_execute» passa da `execute` a `query`, oppure converti i numeri in testo con `String(n)`.

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.MARIADB_URL)
const pagina = async (numero, grandezza = 3) => {
  const [righe] = await db.query('SELECT nome FROM contatti ORDER BY id LIMIT ? OFFSET ?', [grandezza, (numero - 1) * grandezza])
  return righe.map((r) => r.nome)
}
console.log(await pagina(1))
console.log(await pagina(3))
await db.end()
```

```uscita
[ 'Anna', 'Marco', 'Giulia' ]
[ 'Elena', 'Davide' ]
```

## Inserire oppure aggiornare con ON DUPLICATE KEY {#node-mysql-upsert}
sintassi: INSERT … ON DUPLICATE KEY UPDATE colonna = VALUES(colonna)
cosa: Se la chiave primaria o un indice `UNIQUE` esiste già, MySQL e MariaDB eseguono l’aggiornamento al posto dell’errore. `VALUES(colonna)` è il valore che volevi inserire.
cerca: upsert on duplicate key update insert or update merge replace into
concetto: dbcodice.upsert
livello: medio
vedi: dbcodice.node-pg-upsert, dbcodice.node-sqlite-upsert

`REPLACE INTO` cancella e reinserisce la riga: cambia l’`id` automatico e fa fallire le chiavi esterne.

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.MARIADB_URL)
await db.query('CREATE TABLE iscritti (email VARCHAR(100) PRIMARY KEY, citta VARCHAR(100))')
const sql = 'INSERT INTO iscritti (email, citta) VALUES (?, ?) ON DUPLICATE KEY UPDATE citta = VALUES(citta)'
await db.execute(sql, ['anna@example.com', 'Roma'])
await db.execute(sql, ['anna@example.com', 'Torino'])
const [righe] = await db.query('SELECT * FROM iscritti')
console.log(righe.length, righe[0].citta)
await db.end()
```

```uscita
1 Torino
```

## Salvare e leggere una colonna JSON {#node-mysql-json}
sintassi: colonna JSON · JSON_VALUE(colonna, '$.chiave') · JSON.stringify(valore)
cosa: Passi il JSON come testo con `JSON.stringify` e lo interroghi con `JSON_VALUE`. In lettura una colonna di tipo `JSON` torna già come oggetto; una colonna `TEXT` torna testo e serve `JSON.parse`.
cerca: json colonna JSON_VALUE JSON_EXTRACT stringify parse documento semi strutturati
concetto: dbcodice.json
livello: medio
vedi: dbcodice.node-pg-json, dbcodice.node-sqlite-json

Il parametro va sempre convertito con `JSON.stringify`: un oggetto JavaScript passato così com’è non diventa JSON.

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.MARIADB_URL)
await db.query('CREATE TABLE profili (id INT PRIMARY KEY, dati JSON NOT NULL)')
const profilo = { lingue: ['it', 'en'], newsletter: true }
await db.execute('INSERT INTO profili VALUES (?, ?)', [1, JSON.stringify(profilo)])
const [righe] = await db.query(`SELECT JSON_VALUE(dati, '$.lingue[1]') AS seconda, dati FROM profili`)
console.log(righe[0].seconda, righe[0].dati.newsletter)
await db.end()
```

```uscita
en true
```

## Cercare nel testo con FULLTEXT {#node-mysql-ricerca-testo}
sintassi: FULLTEXT INDEX (colonna) · WHERE MATCH(colonna) AGAINST(? IN BOOLEAN MODE)
cosa: Un indice `FULLTEXT` permette di cercare parole nel testo; `MATCH … AGAINST` restituisce le righe che le contengono, ordinabili per pertinenza.
cerca: fulltext match against ricerca testuale full text search indice boolean mode
concetto: dbcodice.ricerca-testo
livello: avanzato
vedi: dbcodice.node-sqlite-fts, dbcodice.node-pg-ricerca-testo

Le parole molto corte e quelle comuni sono ignorate. Con `IN BOOLEAN MODE` valgono gli operatori `+parola`, `-parola` e `parola*`.

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.MARIADB_URL)
await db.query('CREATE TABLE appunti (id INT PRIMARY KEY, testo VARCHAR(200), FULLTEXT (testo))')
await db.query(`INSERT INTO appunti VALUES (1, 'comprare pane e latte'),
  (2, 'prenotare il treno per Roma'), (3, 'preparare le slide del progetto')`)
const [righe] = await db.execute(
  'SELECT id FROM appunti WHERE MATCH(testo) AGAINST(? IN BOOLEAN MODE) ORDER BY id',
  ['treno pane'],
)
console.log(righe.map((r) => r.id))
await db.end()
```

```uscita
[ 1, 2 ]
```

## Riconoscere il vincolo violato {#node-mysql-vincolo}
sintassi: errore.errno · 1062 (UNIQUE) · 1452 (chiave esterna) · 1048 (NOT NULL) · 1451 (riga referenziata)
cosa: Il numero `errno` dice quale vincolo è stato violato: 1062 valore doppio, 1452 riferimento inesistente, 1451 riga ancora usata altrove. Traducili in messaggi per l’utente.
cerca: constraint violation foreign key ER_DUP_ENTRY ER_NO_REFERENCED_ROW errno 1062 1452 1451
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.node-mysql-errore, dbcodice.node-pg-vincolo

Il codice testuale (`errore.code`) è più leggibile: `ER_DUP_ENTRY`, `ER_NO_REFERENCED_ROW_2`, `ER_ROW_IS_REFERENCED_2`.

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection(process.env.MARIADB_URL)
const motivi = { 1062: 'valore già presente', 1452: 'riferimento inesistente', 1451: 'riga ancora usata' }
try {
  await db.execute('DELETE FROM contatti WHERE id = ?', [1])
} catch (errore) {
  console.log(errore.errno, motivi[errore.errno], errore.code)
}
await db.end()
```

```uscita
1451 riga ancora usata ER_ROW_IS_REFERENCED_2
```

## Fare una transazione da un pool {#node-mysql-transazione-pool}
sintassi: const uno = await pool.getConnection(); await uno.beginTransaction(); … uno.release()
cosa: Dal pool prendi una connessione con `getConnection`, fai BEGIN, COMMIT o ROLLBACK su quella e la restituisci con `release`. Con `pool.query` i comandi finirebbero su connessioni diverse.
cerca: pool getConnection beginTransaction commit rollback release transazione connessione dedicata
concetto: dbcodice.transazione
livello: medio
vedi: dbcodice.node-mysql-transazione, dbcodice.node-pg-transazione-funzione

Se dimentichi `release` la connessione resta occupata per sempre e il pool, prima o poi, si blocca.

```js
import mysql from 'mysql2/promise'
const pool = mysql.createPool({ uri: process.env.MARIADB_URL, connectionLimit: 2 })
const uno = await pool.getConnection()
try {
  await uno.beginTransaction()
  const [esito] = await uno.execute('UPDATE contatti SET preferito = TRUE WHERE id IN (2, 4)')
  await uno.commit()
  console.log(esito.affectedRows, 'righe confermate')
} catch (errore) {
  await uno.rollback()
  throw errore
} finally {
  uno.release()
}
await pool.end()
```

```uscita
2 righe confermate
```

## Capire i tipi che mysql2 restituisce {#node-mysql-tipi}
sintassi: createConnection({ …, dateStrings: true, decimalNumbers: true })
cosa: `BOOLEAN` torna come `1` o `0`, `DATE` come oggetto `Date` e `DECIMAL` come testo. Le opzioni `dateStrings` e `decimalNumbers` cambiano le ultime due; il booleano si converte nel codice.
cerca: tipi boolean tinyint date dateStrings decimal numeric bigint supportBigNumbers conversione
concetto: dbcodice.date
livello: medio
vedi: dbcodice.node-pg-tipi, dbcodice.node-sqlite-date

`COUNT(*)` torna come numero; i `BIGINT` grandi tornano come testo se attivi `supportBigNumbers`.

```js
import mysql from 'mysql2/promise'

const db = await mysql.createConnection({ uri: process.env.MARIADB_URL, dateStrings: true })
const [[riga]] = await db.query('SELECT preferito, nato, 3 / 2 AS rapporto FROM contatti WHERE id = 1')
console.log(riga.preferito, riga.nato, typeof riga.rapporto)
console.log(Boolean(riga.preferito))
await db.end()
```

```uscita
1 1990-05-12 string
true
```
