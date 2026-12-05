---
argomento: node-pg
titolo: Node con PostgreSQL (pg)
intro: Le stesse operazioni con il pacchetto pg: connessioni a un server vero, segnaposto $1 e $2, pool e transazioni.
---

## Collegarsi con un pool {#node-pg-apri}
sintassi: new pg.Pool({ connectionString: process.env.DATABASE_URL })
cosa: Un `Pool` apre le connessioni quando servono e le riusa. L’indirizzo, con la password, sta in una variabile d’ambiente, mai nel codice.
cerca: pg pool connessione postgres connectionString DATABASE_URL collegarsi node-postgres
concetto: dbcodice.connetti
livello: medio
vedi: dbcodice.node-pg-pool, dbcodice.node-sqlite-apri, dbcodice.py-pg-apri
ex: rp:postgresql/1#1

Il pool non si collega subito: la prima connessione nasce alla prima query. Con le variabili `PGHOST`, `PGUSER`… puoi anche creare `new pg.Pool()` senza argomenti.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const { rows } = await db.query('SELECT current_database() IS NOT NULL AS ok')
console.log(rows[0].ok)
await db.end()
```

```uscita
true
```

## Creare la tabella {#node-pg-crea-tabella}
sintassi: await db.query('CREATE TABLE IF NOT EXISTS …')
cosa: `query` esegue anche i comandi che non restituiscono righe. In PostgreSQL la chiave automatica si scrive `GENERATED ALWAYS AS IDENTITY`.
cerca: create table identity serial schema if not exists ddl inizializzare postgres
concetto: dbcodice.crea-tabella
livello: medio
vedi: dbcodice.node-sqlite-crea-tabella, dbcodice.py-pg-crea-tabella

Negli esempi di questo catalogo la tabella `contatti` esiste già: qui ne creiamo un’altra, `appunti`.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
await db.query(`
  CREATE TABLE IF NOT EXISTS appunti (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    testo TEXT NOT NULL
  )
`)
const { rows } = await db.query('SELECT count(*)::int AS n FROM appunti')
console.log(rows[0].n)
await db.end()
```

```uscita
0
```

## Inserire una riga con parametri {#node-pg-inserisci}
sintassi: await db.query('INSERT … VALUES ($1, $2) RETURNING *', [valore1, valore2])
cosa: I valori vanno nell’array, al posto di `$1` e `$2`. `RETURNING` restituisce la riga nuova senza una seconda richiesta.
cerca: insert returning parametri $1 scrivere riga nuova rows id nuovo
concetto: dbcodice.inserisci
livello: base
vedi: dbcodice.node-sqlite-inserisci, dbcodice.py-pg-inserisci
ex: rp:postgresql/1#3

In PostgreSQL i segnaposto sono numerati: lo stesso `$1` può comparire più volte nel testo.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const { rows } = await db.query(
  'INSERT INTO contatti (nome, cognome, citta) VALUES ($1, $2, $3) RETURNING id, nome',
  ['Chiara', 'Neri', 'Padova'],
)
console.log(rows[0])
await db.end()
```

```uscita
{ id: 9, nome: 'Chiara' }
```

## Leggere tutte le righe {#node-pg-tutte}
sintassi: const { rows } = await db.query(sql, [valori])
cosa: `query` restituisce un oggetto: `rows` è l’array delle righe, `rowCount` quante sono. Ogni riga è un oggetto con i nomi delle colonne.
cerca: select rows rowCount elenco righe array oggetti leggere query
concetto: dbcodice.interroga
livello: base
vedi: dbcodice.node-sqlite-tutte, dbcodice.py-pg-tutte
ex: rp:postgresql/1#2

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const { rows } = await db.query(
  'SELECT nome, citta FROM contatti WHERE citta = $1 ORDER BY nome',
  ['Milano'],
)
console.log(rows.map((r) => `${r.nome} (${r.citta})`))
await db.end()
```

```uscita
[ 'Luca (Milano)', 'Marco (Milano)' ]
```

## Leggere una riga per id {#node-pg-per-id}
sintassi: const { rows: [riga] } = await db.query('… WHERE id = $1', [id])
cosa: Non esiste un metodo «una sola riga»: si legge `rows` e si prende il primo elemento, che è `undefined` se l’id non c’è.
cerca: where id riga singola rows[0] undefined non trovata parametro $1
concetto: dbcodice.parametri
livello: base
vedi: dbcodice.node-sqlite-per-id, dbcodice.py-pg-per-id, dbcodice.sicurezza-injection

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const cerca = 'SELECT nome, telefono FROM contatti WHERE id = $1'
const { rows: [trovato] } = await db.query(cerca, [3])
const { rows: [assente] } = await db.query(cerca, [99])
console.log(trovato, assente)
await db.end()
```

```uscita
{ nome: 'Giulia', telefono: '333 000 0103' } undefined
```

## Aggiornare una riga {#node-pg-aggiorna}
sintassi: const { rowCount } = await db.query('UPDATE … WHERE id = $1', [id])
cosa: `rowCount` è il numero di righe modificate: se vale 0 l’id non esisteva.
cerca: update modifica rowCount righe modificate set where aggiornare
concetto: dbcodice.aggiorna
livello: base
vedi: dbcodice.node-sqlite-aggiorna, dbcodice.py-pg-aggiorna

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const aggiorna = 'UPDATE contatti SET citta = $1 WHERE id = $2'
const primo = await db.query(aggiorna, ['Torino', 5])
const secondo = await db.query(aggiorna, ['Torino', 99])
console.log(primo.rowCount, secondo.rowCount)
await db.end()
```

```uscita
1 0
```

## Eliminare una riga {#node-pg-elimina}
sintassi: const { rowCount } = await db.query('DELETE FROM … WHERE id = $1', [id])
cosa: `DELETE` toglie le righe che rispettano `WHERE`; `rowCount` dice quante. Con `RETURNING` ottieni anche i dati cancellati.
cerca: delete cancella rimuovi righe rowCount returning where eliminare
concetto: dbcodice.elimina
livello: base
vedi: dbcodice.node-sqlite-elimina, dbcodice.py-pg-elimina

Un contatto con chiamate collegate non si può eliminare: la chiave esterna di `chiamate` lo impedisce.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const { rows, rowCount } = await db.query(
  'DELETE FROM contatti WHERE id = $1 RETURNING nome',
  [8],
)
console.log(rowCount, rows[0].nome)
await db.end()
```

```uscita
1 Davide
```

## Fare più scritture tutto o niente {#node-pg-transazione}
sintassi: const uno = await db.connect(); BEGIN … COMMIT | ROLLBACK; uno.release()
cosa: Una transazione vive su una sola connessione: prendila dal pool con `connect`, esegui BEGIN, COMMIT o ROLLBACK su di lei e restituiscila con `release`.
cerca: transaction begin commit rollback client connect release atomica tutto o niente pool
concetto: dbcodice.transazione
livello: medio
vedi: dbcodice.node-sqlite-transazione, dbcodice.py-pg-transazione
ex: rp:postgresql/1#4

Con `db.query` ogni comando può finire su una connessione diversa e la transazione si spezza.

```js
import pg from 'pg'
const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const uno = await db.connect()
try {
  await uno.query('BEGIN')
  for (const id of [2, 4]) await uno.query('UPDATE contatti SET preferito = true WHERE id = $1', [id])
  await uno.query('COMMIT')
  console.log('confermato')
} catch (errore) {
  await uno.query('ROLLBACK')
  throw errore
} finally {
  uno.release()
  await db.end()
}
```

```uscita
confermato
```

## Gestire l’errore del database {#node-pg-errore}
sintassi: catch (errore) { errore.code, errore.constraint, errore.message }
cosa: Gli errori di PostgreSQL hanno `code`, il codice SQLSTATE di cinque caratteri (`23502` colonna vuota, `23505` valore doppio), e spesso `constraint` o `column`.
cerca: errore eccezione try catch sqlstate code 23505 23502 constraint violazione
concetto: dbcodice.errore
livello: avanzato
vedi: dbcodice.node-sqlite-errore, dbcodice.py-pg-errore

Confronta il `code`, non il testo del messaggio: il messaggio cambia con la lingua del server.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
try {
  await db.query('INSERT INTO gruppi (nome) VALUES ($1)', ['Famiglia'])
} catch (errore) {
  console.log(errore.code, errore.constraint)
}
await db.end()
```

```uscita
23505 gruppi_nome_key
```

## Cercare uno tra molti valori {#node-pg-any}
sintassi: await db.query('… WHERE id = ANY($1)', [[1, 4, 7]])
cosa: Con `ANY($1)` passi un array intero come un solo parametro, al posto di una lista di `$1, $2, $3` costruita a mano.
cerca: any array in lista id multipli parametro elenco valori ANY
livello: medio
vedi: dbcodice.node-pg-tutte

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const { rows } = await db.query(
  'SELECT nome FROM contatti WHERE id = ANY($1) ORDER BY id',
  [[1, 4, 7]],
)
console.log(rows.map((r) => r.nome))
await db.end()
```

```uscita
[ 'Anna', 'Luca', 'Elena' ]
```

## Riusare le connessioni con il pool {#node-pg-pool}
sintassi: new pg.Pool({ max: 5 }) · db.totalCount · db.idleCount
cosa: Il pool tiene al massimo `max` connessioni aperte e fa aspettare le richieste in più. Le query lanciate insieme con `Promise.all` usano connessioni diverse.
cerca: pool max connessioni parallelo promise.all totalCount idleCount idleTimeoutMillis
concetto: dbcodice.pool
livello: avanzato
vedi: dbcodice.node-pg-apri, dbcodice.sicurezza-pool

Ogni connessione costa un processo sul server: tieni `max` basso (5–10) e chiama `end()` quando il programma finisce.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3 })
const risposte = await Promise.all([1, 2, 3, 4].map((id) =>
  db.query('SELECT nome FROM contatti WHERE id = $1', [id])))
console.log(risposte.map((r) => r.rows[0].nome))
console.log('connessioni aperte al massimo:', db.totalCount <= 3)
await db.end()
```

```uscita
[ 'Anna', 'Marco', 'Giulia', 'Luca' ]
connessioni aperte al massimo: true
```

## Chiudere il pool {#node-pg-chiudi}
sintassi: await db.end()
cosa: `end` aspetta che le query in corso finiscano e chiude tutte le connessioni. Senza, il programma Node resta acceso, in attesa.
cerca: end chiudere pool client release connessione processo non termina
concetto: dbcodice.chiudi
livello: medio
vedi: dbcodice.node-sqlite-chiudi, dbcodice.py-pg-chiudi

Un `Client` preso con `connect()` non si chiude con `end`: si restituisce al pool con `release()`.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
try {
  const { rows } = await db.query('SELECT count(*)::int AS n FROM contatti')
  console.log(rows[0].n, 'contatti')
} finally {
  await db.end()
}
console.log('pool chiuso')
```

```uscita
8 contatti
pool chiuso
```
