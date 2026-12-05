---
argomento: node-pg
titolo: Node con PostgreSQL (pg)
intro: Il pacchetto pg su un server vero: segnaposto $1 e $2, pool, transazioni, inserimenti a blocchi, upsert, JSONB, ricerca testuale, timeout, comandi preparati, decimali, migrazioni e LISTEN/NOTIFY.
---

## Collegarsi con un pool {#node-pg-apri}
sintassi: new pg.Pool({ connectionString: process.env.DATABASE_URL })
cosa: Un `Pool` apre le connessioni quando servono e le riusa. L’indirizzo, con la password, sta in una variabile d’ambiente, mai nel codice.
cerca: pg pool connessione postgres connectionString DATABASE_URL collegarsi connettersi node-postgres
concetto: dbcodice.connetti
livello: base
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
livello: base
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
cerca: insert returning parametri $1 riga rows id nuovo query parametrizzata sql injection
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
cerca: where id riga singola rows[0] undefined non trovata parametro $1 query parametrizzata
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
livello: medio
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
cerca: any array in lista id multipli parametro elenco valori IN
concetto: dbcodice.lista-in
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
vedi: dbcodice.node-pg-apri, dbcodice.go-pool, dbcodice.sa-core-pool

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
livello: base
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

## Inserire molte righe con unnest {#node-pg-blocchi}
sintassi: INSERT INTO … SELECT * FROM unnest($1::tipo[], $2::tipo[])
cosa: Passi un array per colonna e `unnest` li trasforma in righe: un solo comando e due soli parametri, qualunque sia il numero di righe.
cerca: bulk insert batch molte righe unnest array importare caricare dati executemany
concetto: dbcodice.inserisci-blocchi
livello: medio
vedi: dbcodice.node-sqlite-blocchi, dbcodice.py-pg-blocchi

Un `VALUES ($1, $2), ($3, $4), …` costruito a mano si ferma a 65.535 parametri e va ricostruito a ogni giro: `unnest` no.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const nomi = ['Marta', 'Nicola', 'Olga']
const citta = ['Roma', 'Milano', 'Torino']
const { rowCount } = await db.query(
  'INSERT INTO contatti (nome, citta) SELECT * FROM unnest($1::text[], $2::text[])',
  [nomi, citta],
)
console.log(rowCount, 'righe inserite')
await db.end()
```

```uscita
3 righe inserite
```

## Leggere una pagina con il totale {#node-pg-pagina}
sintassi: SELECT …, count(*) OVER () AS totale FROM … ORDER BY … LIMIT $1 OFFSET $2
cosa: La funzione finestra `count(*) OVER ()` aggiunge a ogni riga il totale delle righe che passano il filtro: una sola query dà la pagina e il numero di pagine.
cerca: paginazione pagination limit offset totale pagine count over window pagina successiva
concetto: dbcodice.pagina
livello: medio
vedi: dbcodice.node-sqlite-pagina, dbcodice.py-pg-pagina

`count` restituisce un `bigint`, che `pg` consegna come testo: converti con `Number`.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const grandezza = 3
const { rows } = await db.query(
  'SELECT nome, count(*) OVER () AS totale FROM contatti ORDER BY id LIMIT $1 OFFSET $2',
  [grandezza, 3],
)
console.log(rows.map((r) => r.nome))
console.log('pagine:', Math.ceil(Number(rows[0].totale) / grandezza))
await db.end()
```

```uscita
[ 'Luca', 'Sara', 'Paolo' ]
pagine: 3
```

## Inserire oppure aggiornare con ON CONFLICT {#node-pg-upsert}
sintassi: INSERT … ON CONFLICT (colonna) DO UPDATE SET … RETURNING …
cosa: Se la chiave c’è già, invece di un errore esegue l’aggiornamento. `RETURNING` restituisce la riga finale in entrambi i casi. Qui un contatore di visite.
cerca: upsert on conflict do update excluded returning insert or update merge contatore
concetto: dbcodice.upsert
livello: medio
vedi: dbcodice.node-sqlite-upsert, dbcodice.py-pg-upsert

Dentro `DO UPDATE` il nome della tabella indica il valore vecchio, `excluded` quello che volevi inserire. Con `DO NOTHING` la riga esistente resta com’è.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
await db.query('CREATE TABLE iscritti (email TEXT PRIMARY KEY, nome TEXT NOT NULL, visite INTEGER NOT NULL DEFAULT 1)')
const sql = `INSERT INTO iscritti (email, nome) VALUES ($1, $2)
  ON CONFLICT (email) DO UPDATE SET visite = iscritti.visite + 1
  RETURNING visite`
await db.query(sql, ['anna@example.com', 'Anna'])
const { rows } = await db.query(sql, ['anna@example.com', 'Anna'])
console.log('visite:', rows[0].visite)
await db.end()
```

```uscita
visite: 2
```

## Salvare e interrogare una colonna JSONB {#node-pg-json}
sintassi: colonna JSONB · colonna ->> 'chiave' · colonna @> $1
cosa: `pg` converte da solo gli oggetti JavaScript in JSON quando li passi come parametro e, in lettura, restituisce la colonna già come oggetto. `@>` cerca i documenti che contengono quel frammento.
cerca: jsonb json colonna contiene @> ->> operatori documento semi strutturati gin
concetto: dbcodice.json
livello: medio
vedi: dbcodice.node-sqlite-json, dbcodice.py-pg-json

Un array JavaScript passato come parametro diventa un array PostgreSQL, non JSON: per salvare un array in JSONB usa `JSON.stringify`.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
await db.query('CREATE TABLE profili (id INTEGER PRIMARY KEY, dati JSONB NOT NULL)')
await db.query('INSERT INTO profili VALUES ($1, $2)', [1, { lingue: ['it', 'en'], newsletter: true }])
await db.query('INSERT INTO profili VALUES ($1, $2)', [2, { lingue: ['it'], newsletter: false }])
const { rows } = await db.query('SELECT id, dati FROM profili WHERE dati @> $1', [{ newsletter: true }])
console.log(rows[0].id, rows[0].dati.lingue)
await db.end()
```

```uscita
1 [ 'it', 'en' ]
```

## Cercare nel testo con tsvector {#node-pg-ricerca-testo}
sintassi: to_tsvector('italian', testo) @@ websearch_to_tsquery('italian', $1)
cosa: PostgreSQL scompone il testo in radici di parole secondo la lingua: `treni` trova anche `treno`. `websearch_to_tsquery` accetta il testo dell’utente così com’è, anche con `or` e virgolette.
cerca: full text search tsvector tsquery websearch ricerca testuale italian stemming gin indice
concetto: dbcodice.ricerca-testo
livello: avanzato
vedi: dbcodice.node-sqlite-fts, dbcodice.py-pg-ricerca-testo

Per tabelle grandi crea un indice: `CREATE INDEX ON appunti USING gin (to_tsvector('italian', testo))`. L’espressione della query deve essere identica a quella dell’indice.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
await db.query('CREATE TABLE appunti (id INTEGER PRIMARY KEY, titolo TEXT, testo TEXT)')
await db.query(`INSERT INTO appunti VALUES
  (1, 'Spesa', 'comprare pane e latte'), (2, 'Viaggio', 'prenotare il treno per Roma'),
  (3, 'Riunione', 'preparare le slide del progetto')`)
const { rows } = await db.query(
  `SELECT titolo FROM appunti WHERE to_tsvector('italian', testo) @@ websearch_to_tsquery('italian', $1) ORDER BY id`,
  ['treni or pane'],
)
console.log(rows.map((r) => r.titolo))
await db.end()
```

```uscita
[ 'Spesa', 'Viaggio' ]
```

## Capire i tipi che pg restituisce {#node-pg-tipi}
sintassi: pg.types.setTypeParser(pg.types.builtins.DATE, (testo) => testo)
cosa: `count` e `sum` tornano come testo (sono `bigint`) e le colonne `DATE` come oggetti `Date` nel fuso del computer. Con `setTypeParser` scegli tu come convertirli, una volta per tutto il programma.
cerca: tipi bigint int8 date timestamp string number setTypeParser conversione fuso count
concetto: dbcodice.date
livello: medio
vedi: dbcodice.node-pg-tutte, dbcodice.py-pg-tipi

Una `DATE` letta come `Date` può slittare di un giorno se il programma gira in un fuso diverso dal server: tenerla come testo `2027-05-03` evita il problema.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const { rows: [prima] } = await db.query('SELECT count(*) AS n, min(nato) AS nato FROM contatti')
console.log(typeof prima.n, prima.nato instanceof Date)
pg.types.setTypeParser(pg.types.builtins.INT8, Number)
pg.types.setTypeParser(pg.types.builtins.DATE, (testo) => testo)
const { rows: [dopo] } = await db.query('SELECT count(*) AS n, min(nato) AS nato FROM contatti')
console.log(dopo)
await db.end()
```

```uscita
string true
{ n: 8, nato: '1965-12-01' }
```

## Dare alle colonne i nomi del programma {#node-pg-oggetti}
sintassi: Object.fromEntries(Object.entries(riga).map(([k, v]) => [camel(k), v]))
cosa: In SQL le colonne usano il trattino basso (`gruppo_id`), in JavaScript il camelCase (`gruppoId`). Una funzione sola converte i nomi di tutte le righe, invece di un `AS` in ogni query.
cerca: camelCase snake_case mappare righe oggetti rinominare colonne alias mapping modello
concetto: dbcodice.mappa-oggetti
livello: medio
vedi: dbcodice.node-sqlite-oggetti, dbcodice.py-pg-oggetti

Le librerie come Drizzle e Prisma lo fanno già per te; con `pg` puro scrivi la funzione una volta e la usi in tutti i repository.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const camel = (nome) => nome.replace(/_(\w)/g, (_, lettera) => lettera.toUpperCase())
const comeOggetto = (riga) =>
  Object.fromEntries(Object.entries(riga).map(([nome, valore]) => [camel(nome), valore]))

const { rows } = await db.query('SELECT nome, gruppo_id, preferito FROM contatti ORDER BY id LIMIT 2')
for (const contatto of rows.map(comeOggetto)) console.log(contatto)
await db.end()
```

```uscita
{ nome: 'Anna', gruppoId: 1, preferito: true }
{ nome: 'Marco', gruppoId: 3, preferito: false }
```

## Riconoscere il vincolo violato {#node-pg-vincolo}
sintassi: errore.code · 23503 (chiave esterna) · 23505 (UNIQUE) · 23502 (NOT NULL) · errore.constraint
cosa: Ogni vincolo ha il suo codice SQLSTATE, e `constraint` dice quale. Traducili in messaggi per l’utente senza mostrare il testo grezzo del database.
cerca: constraint violation foreign key 23503 23505 23502 23514 sqlstate integrity errore
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.node-pg-errore, dbcodice.node-sqlite-vincolo

Un `INSERT` con valori sbagliati lascia la connessione utilizzabile; dentro una transazione invece va fatto `ROLLBACK`, prima di riprovare.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const motivi = { 23503: 'riferimento inesistente', 23505: 'valore già presente', 23502: 'campo obbligatorio' }
try {
  await db.query('INSERT INTO chiamate (contatto_id, giorno, minuti) VALUES ($1, $2, $3)', [99, '2027-05-03', 5])
} catch (errore) {
  console.log(errore.code, motivi[errore.code], errore.constraint)
}
await db.end()
```

```uscita
23503 riferimento inesistente chiamate_contatto_id_fkey
```

## Sommare e contare con GROUP BY {#node-pg-conta}
sintassi: SELECT …, sum(colonna)::int AS totale FROM … JOIN … GROUP BY … ORDER BY …
cosa: Somme e conteggi si fanno nel database. Il cast `::int` evita che `sum` e `count` tornino come testo.
cerca: group by sum count aggregazione join totale minuti classifica cast int bigint
concetto: dbcodice.aggregazione
livello: base
vedi: dbcodice.node-sqlite-conta, dbcodice.py-pg-conta

In PostgreSQL ogni colonna non aggregata del `SELECT` deve stare nel `GROUP BY` (o essere funzionalmente dipendente dalla chiave primaria).

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const { rows } = await db.query(`
  SELECT c.nome, sum(ch.minuti)::int AS minuti FROM contatti c
  JOIN chiamate ch ON ch.contatto_id = c.id
  GROUP BY c.id ORDER BY minuti DESC LIMIT 3
`)
for (const riga of rows) console.log(riga.nome, riga.minuti)
await db.end()
```

```uscita
Giulia 25
Marco 22
Anna 19
```

## Leggere righe con i figli già annidati {#node-pg-join}
sintassi: json_agg(colonna ORDER BY …) … GROUP BY …
cosa: `json_agg` raccoglie i valori del gruppo in un array JSON, che `pg` restituisce già come array JavaScript: un gruppo e i suoi membri arrivano in una sola riga, senza raggruppare a mano.
cerca: json_agg join annidati uno a molti array gruppo membri nested aggregazione
concetto: dbcodice.relazione
livello: avanzato
vedi: dbcodice.node-sqlite-join, dbcodice.py-pg-join

Con `JOIN` i gruppi vuoti spariscono; con `LEFT JOIN` ricompaiono con `[null]`, da filtrare con `FILTER (WHERE c.id IS NOT NULL)`.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const { rows } = await db.query(`
  SELECT g.nome AS gruppo, json_agg(c.nome ORDER BY c.nome) AS membri
  FROM gruppi g JOIN contatti c ON c.gruppo_id = g.id
  GROUP BY g.id ORDER BY g.id
`)
for (const riga of rows) console.log(riga.gruppo, riga.membri)
await db.end()
```

```uscita
Famiglia [ 'Anna', 'Paolo' ]
Amici [ 'Elena', 'Giulia', 'Sara' ]
Lavoro [ 'Luca', 'Marco' ]
```

## Scrivere una funzione per le transazioni {#node-pg-transazione-funzione}
sintassi: await inTransazione(db, async (tx) => { … })
cosa: Una funzione sola apre la connessione, fa BEGIN, esegue il tuo lavoro e poi COMMIT; se lancia un errore fa ROLLBACK. In ogni caso la connessione torna al pool.
cerca: transaction helper wrapper begin commit rollback release funzione riusabile client pool
concetto: dbcodice.transazione
livello: medio
vedi: dbcodice.node-pg-transazione, dbcodice.sicurezza-chiudere

Il lavoro usa `tx` e mai `db`: con `db` ogni comando può finire su un’altra connessione, fuori dalla transazione.

```js prepara
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL, allowExitOnIdle: true })
```

```js
async function inTransazione(db, lavoro) { // db: pool su DATABASE_URL
  const uno = await db.connect()
  try {
    await uno.query('BEGIN')
    const esito = await lavoro(uno)
    await uno.query('COMMIT')
    return esito
  } catch (errore) {
    await uno.query('ROLLBACK')
    throw errore
  } finally {
    uno.release()
  }
}
console.log(await inTransazione(db, async (tx) => (await tx.query('UPDATE contatti SET preferito = true')).rowCount))
```

```uscita
8
```

## Interrompere una query troppo lenta {#node-pg-timeout}
sintassi: new pg.Pool({ statement_timeout: millisecondi })
cosa: `statement_timeout` fa annullare al server ogni comando che dura più del limite. L’errore ha codice `57014`, così il programma può rispondere invece di restare appeso.
cerca: timeout statement_timeout query lenta cancel 57014 pg_sleep query_timeout tempo massimo
concetto: dbcodice.timeout
livello: avanzato
vedi: dbcodice.node-pg-errore, dbcodice.go-contesto

`query_timeout` (lato client) smette di aspettare ma lascia la query viva sul server: usa quello del server.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL, statement_timeout: 100 })
try {
  await db.query('SELECT pg_sleep(2)')
} catch (errore) {
  console.log(errore.code, errore.message)
}
await db.end()
```

```uscita
57014 canceling statement due to statement timeout
```

## Applicare le migrazioni in PostgreSQL {#node-pg-migrazioni}
sintassi: await uno.query(`${migrazione}; INSERT INTO migrazioni VALUES (${n})`)
cosa: Una tabella ricorda l’ultima versione applicata. Più comandi in una `query` senza parametri formano una transazione implicita: la migrazione e il suo registro riescono o falliscono insieme.
cerca: migrazioni migration schema versione alter table ddl transazionale aggiornare struttura
concetto: dbcodice.migrazione
livello: avanzato
vedi: dbcodice.sicurezza-migrazioni, dbcodice.py-pg-migrazioni

In PostgreSQL anche `CREATE TABLE` e `ALTER TABLE` sono transazionali: se una migrazione fallisce a metà, non resta niente.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const migrazioni = [
  'CREATE TABLE appunti (id INTEGER PRIMARY KEY, testo TEXT NOT NULL)',
  'ALTER TABLE appunti ADD COLUMN creato TIMESTAMPTZ NOT NULL DEFAULT now()',
]
await db.query('CREATE TABLE IF NOT EXISTS migrazioni (versione INTEGER PRIMARY KEY)')
const { rows: [{ v }] } = await db.query('SELECT coalesce(max(versione), 0)::int AS v FROM migrazioni')
for (let n = v; n < migrazioni.length; n++) {
  await db.query(`${migrazioni[n]}; INSERT INTO migrazioni VALUES (${n + 1})`)
}
console.log('versione', (await db.query('SELECT max(versione) AS v FROM migrazioni')).rows[0].v)
await db.end()
```

```uscita
versione 2
```

## Ricevere notifiche con LISTEN e NOTIFY {#node-pg-notify}
sintassi: await client.query('LISTEN canale') · client.on('notification', …) · pg_notify(canale, testo)
cosa: Un client dedicato si mette in ascolto di un canale e riceve in tempo reale i messaggi spediti con `pg_notify`: utile per avvisare altri processi che qualcosa è cambiato.
cerca: listen notify pg_notify notification canale eventi tempo reale pubsub trigger
livello: avanzato
vedi: dbcodice.node-pg-apri

L’ascolto richiede un `Client` proprio e sempre aperto: non farlo con una connessione presa dal pool.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const ascolto = new pg.Client({ connectionString: process.env.DATABASE_URL })
await ascolto.connect()
const arrivato = new Promise((risolvi) => ascolto.on('notification', risolvi))
await ascolto.query('LISTEN contatti_nuovi')
await db.query('SELECT pg_notify($1, $2)', ['contatti_nuovi', 'Chiara'])
const messaggio = await arrivato
console.log(messaggio.channel, messaggio.payload)
await ascolto.end()
await db.end()
```

```uscita
contatti_nuovi Chiara
```

## Incapsulare l’accesso ai dati in un repository {#node-pg-repository}
sintassi: class RepositorioContatti { constructor(db) { … } async trova(id) { … } }
cosa: Una classe sola contiene l’SQL e restituisce oggetti; riceve il pool dal costruttore, così nei test puoi passarne uno collegato a un database di prova.
cerca: repository dao pattern classe accesso dati incapsulare data access layer servizio
concetto: dbcodice.repository
livello: medio
vedi: dbcodice.node-sqlite-repository, dbcodice.py-pg-repository

Il repository non gestisce transazioni da solo: se un caso d’uso ne coinvolge due, gli passi la connessione della transazione (`tx`) al posto del pool.

```js
import pg from 'pg'

class RepositorioContatti {
  constructor(db) { this.db = db }
  async trova(id) {
    const { rows } = await this.db.query('SELECT id, nome, citta FROM contatti WHERE id = $1', [id])
    return rows[0] ?? null
  }
  async nomi() { return (await this.db.query('SELECT nome FROM contatti ORDER BY id LIMIT 3')).rows.map((r) => r.nome) }
}
const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const repo = new RepositorioContatti(db)
console.log(await repo.trova(1), await repo.nomi())
await db.end()
```

```uscita
{ id: 1, nome: 'Anna', citta: 'Roma' } [ 'Anna', 'Marco', 'Giulia' ]
```

## Riusare un comando preparato con un nome {#node-pg-preparato}
sintassi: await db.query({ name: 'nome-comando', text: 'SELECT … WHERE id = $1', values: [id] })
cosa: Con un oggetto che ha `name`, `text` e `values`, `pg` prepara il comando sul server alla prima chiamata e lo riusa alle successive: il server non rianalizza lo stesso testo ogni volta.
cerca: prepared statement named query name text values riusare comando preparato prestazioni
concetto: dbcodice.comando-preparato
livello: avanzato
vedi: dbcodice.node-pg-per-id, dbcodice.py-pg-preparato

Il nome vale per ogni connessione del pool e a un nome corrisponde sempre lo stesso testo: con testi diversi `pg` dà errore. Il guadagno si vede solo con comandi ripetuti molte volte.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const trova = (id) => ({ name: 'trova-contatto', text: 'SELECT nome FROM contatti WHERE id = $1', values: [id] })
for (const id of [1, 3, 99]) {
  const { rows } = await db.query(trova(id))
  console.log(id, rows[0]?.nome ?? 'non trovato')
}
await db.end()
```

## Leggere importi numeric senza perdere precisione {#node-pg-decimali}
sintassi: numeric(10, 2) · const { rows } = await db.query('SELECT importo FROM …') → testo
cosa: `pg` restituisce le colonne `numeric` come testo, perché un `number` di JavaScript sbaglia i decimali. Per gli importi tieni il testo o i centesimi interi; converti in `number` solo per mostrare.
cerca: numeric decimal importi soldi denaro precisione float 0.1 centesimi stringa bigint
concetto: dbcodice.decimali
livello: medio
vedi: dbcodice.node-pg-tipi, dbcodice.py-pg-decimali

`pg.types.setTypeParser(pg.types.builtins.NUMERIC, Number)` converte tutte le colonne `numeric` in `number`: comodo per le statistiche, rischioso per i soldi.

```js
import pg from 'pg'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const { rows: [riga] } = await db.query('SELECT 0.10::numeric(10, 2) + 0.20::numeric(10, 2) AS somma')
console.log(riga.somma, typeof riga.somma, 0.1 + 0.2)
await db.end()
```
