---
argomento: node-drizzle
titolo: Drizzle ORM con PostgreSQL
intro: Drizzle a fondo: schema, query tipate, join, relazioni, upsert, transazioni, JSON, errori e migrazioni, eseguiti su PostgreSQL con node-postgres.
---

## Collegarsi con Drizzle {#drizzle-connetti}
sintassi: drizzle(process.env.DATABASE_URL) · db.$client
cosa: `drizzle` accetta direttamente l’indirizzo e crea un pool di `pg` che resta in `db.$client`. Con `sql` scrivi una query a mano, che `execute` esegue.
cerca: drizzle connessione connettersi collegarsi node-postgres drizzle() DATABASE_URL execute sql client pool
concetto: dbcodice.connetti
livello: base
vedi: dbcodice.drizzle-pool, dbcodice.node-pg-apri, dbcodice.orm-drizzle-modello

Nei progetti con TypeScript i file `.ts` si importano senza estensione; qui, per eseguirli con Node 24 così come sono, l’estensione `.ts` è esplicita.

```ts
import { sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'

const db = drizzle(process.env.DATABASE_URL!)
const risultato = await db.execute(sql`SELECT count(*)::int AS n FROM contatti`)
console.log(risultato.rows[0].n)
await db.$client.end()
```

```uscita
8
```

## Usare un pool di pg già configurato {#drizzle-pool}
sintassi: drizzle({ client: pool })
cosa: Se hai già un `Pool` di `pg`, con limite di connessioni o altre opzioni, lo passi a Drizzle con `client`: il pool resta tuo e lo chiudi tu.
cerca: drizzle pool client pg Pool max connessioni condividere esistente opzioni
concetto: dbcodice.pool
livello: medio
vedi: dbcodice.drizzle-connetti, dbcodice.node-pg-pool

Un pool solo per programma: se ne crei uno a ogni richiesta esaurisci le connessioni del server.

```ts
import { drizzle } from 'drizzle-orm/node-postgres'
import pg from 'pg'

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 })
const db = drizzle({ client: pool })
const righe = await db.$client.query('SELECT 1 AS uno')
console.log(righe.rows[0].uno, pool.options.max)
await pool.end()
```

```uscita
1 5
```

## Aggiungere vincoli e indici allo schema {#drizzle-schema-vincoli}
sintassi: pgTable('nome', { colonne }, (t) => [index().on(t.col), unique().on(t.a, t.b)])
cosa: Il terzo argomento di `pgTable` è una funzione che restituisce un array con indici e vincoli composti. `references(() => altra.id)` dichiara la chiave esterna sulla colonna.
cerca: drizzle schema index unique vincolo composto references foreign key check pgTable
concetto: dbcodice.modello
livello: medio
vedi: dbcodice.orm-drizzle-modello, dbcodice.drizzle-kit
prova: compila

La funzione ha preso il posto dell’oggetto restituito nelle versioni vecchie: se trovi `(t) => ({ … })` nel codice di altri, è la sintassi precedente.

```ts
import { index, integer, pgTable, text, unique } from 'drizzle-orm/pg-core'

export const gruppi = pgTable('gruppi', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  nome: text('nome').notNull().unique(),
})

export const contatti = pgTable('contatti', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  nome: text('nome').notNull(),
  email: text('email'),
  gruppoId: integer('gruppo_id').references(() => gruppi.id, { onDelete: 'set null' }),
}, (t) => [index('contatti_nome_idx').on(t.nome), unique('contatti_email_unico').on(t.email)])
```

## Ricavare i tipi dalle tabelle {#drizzle-tipi}
sintassi: typeof tabella.$inferSelect · typeof tabella.$inferInsert
cosa: `$inferSelect` è il tipo di una riga letta, con tutte le colonne; `$inferInsert` quello di una riga da inserire, dove le colonne con valore predefinito sono facoltative.
cerca: drizzle $inferSelect $inferInsert tipi typescript tipo riga infer types
concetto: dbcodice.modello
livello: base
vedi: dbcodice.orm-drizzle-modello

Un solo punto di verità: se cambi la colonna nello schema, il compilatore segnala ogni punto del programma da aggiornare.

```ts prepara
// file: schema.ts
import { boolean, date, integer, pgTable, text } from 'drizzle-orm/pg-core'

export const contatti = pgTable('contatti', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  nome: text('nome').notNull(),
  cognome: text('cognome'),
  email: text('email'),
  citta: text('citta'),
  gruppoId: integer('gruppo_id'),
  preferito: boolean('preferito').notNull().default(false),
  nato: date('nato'),
})
```

```ts
import { contatti } from './schema.ts'

type Contatto = typeof contatti.$inferSelect
type NuovoContatto = typeof contatti.$inferInsert

const nuovo: NuovoContatto = { nome: 'Chiara' }
const letto: Contatto = {
  id: 9, nome: 'Chiara', cognome: null, email: null,
  citta: null, gruppoId: null, preferito: false, nato: null,
}
console.log(nuovo.nome, letto.preferito)
```

```uscita
Chiara false
```

## Scegliere colonne, ordine e limite {#drizzle-select}
sintassi: db.select({ alias: tabella.colonna }).from(tabella).orderBy(asc(…)).limit(n)
cosa: `select` con un oggetto sceglie le colonne e dà un nome ai risultati; senza argomenti legge tutte le colonne. `orderBy` e `limit` si aggiungono in catena, nell’ordine che vuoi.
cerca: drizzle select colonne orderBy asc desc limit query builder proiezione
concetto: dbcodice.interroga
livello: base
vedi: dbcodice.orm-drizzle-leggi, dbcodice.drizzle-filtri

```ts prepara
// file: schema.ts
import { integer, pgTable, text } from 'drizzle-orm/pg-core'

export const contatti = pgTable('contatti', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  nome: text('nome').notNull(),
  citta: text('citta'),
})
```

```ts
import { asc } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { contatti } from './schema.ts'

const db = drizzle(process.env.DATABASE_URL!)
const elenco = await db
  .select({ nome: contatti.nome, citta: contatti.citta })
  .from(contatti)
  .orderBy(asc(contatti.nome))
  .limit(3)
console.log(elenco.map((c) => `${c.nome} (${c.citta})`))
await db.$client.end()
```

```uscita
[ 'Anna (Roma)', 'Davide (Roma)', 'Elena (Bologna)' ]
```

## Combinare i filtri {#drizzle-filtri}
sintassi: where(and(…, or(…))) · eq ne gt lt between like ilike inArray isNull
cosa: I filtri sono funzioni che si compongono: `and` e `or` raggruppano, `ilike` ignora le maiuscole, `inArray` cerca in un elenco, `isNull` controlla i valori mancanti.
cerca: drizzle where and or ilike inArray isNull between not filtri condizioni operatori
concetto: dbcodice.parametri
livello: base
vedi: dbcodice.drizzle-select, dbcodice.orm-drizzle-leggi

Tutti i valori viaggiano come parametri: anche con testi dell’utente non c’è rischio di SQL injection.

```ts prepara
// file: schema.ts
import { integer, pgTable, text } from 'drizzle-orm/pg-core'

export const contatti = pgTable('contatti', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  nome: text('nome').notNull(),
  citta: text('citta'),
})
```

```ts
import { and, asc, ilike, inArray, isNull, or } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { contatti } from './schema.ts'

const db = drizzle(process.env.DATABASE_URL!)
const trovati = await db.select({ nome: contatti.nome }).from(contatti)
  .where(or(
    and(ilike(contatti.nome, 'a%'), inArray(contatti.citta, ['Roma', 'Milano'])),
    isNull(contatti.citta),
  ))
  .orderBy(asc(contatti.id))
console.log(trovati.map((c) => c.nome))
await db.$client.end()
```

```uscita
[ 'Anna', 'Sara' ]
```

## Inserire più righe e leggerle indietro {#drizzle-blocchi}
sintassi: db.insert(tabella).values([{ … }, { … }]).returning({ … })
cosa: `values` accetta un array: Drizzle crea un solo `INSERT` con tutte le righe. `returning` restituisce le colonne scelte delle righe nuove, compresi gli `id` assegnati dal database.
cerca: drizzle insert values array bulk batch returning molte righe inserire
concetto: dbcodice.inserisci-blocchi
livello: medio
vedi: dbcodice.orm-drizzle-inserisci, dbcodice.node-pg-blocchi

Con un array vuoto `values([])` lancia un errore: controlla prima che ci sia qualcosa da inserire.

```ts prepara
// file: schema.ts
import { integer, pgTable, text } from 'drizzle-orm/pg-core'

export const contatti = pgTable('contatti', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  nome: text('nome').notNull(),
  citta: text('citta'),
})
```

```ts
import { drizzle } from 'drizzle-orm/node-postgres'
import { contatti } from './schema.ts'

const db = drizzle(process.env.DATABASE_URL!)
const nuovi = await db.insert(contatti)
  .values([{ nome: 'Marta', citta: 'Roma' }, { nome: 'Nicola', citta: 'Milano' }])
  .returning({ id: contatti.id, nome: contatti.nome })
console.log(nuovi)
await db.$client.end()
```

```uscita
[ { id: 9, nome: 'Marta' }, { id: 10, nome: 'Nicola' } ]
```

## Inserire oppure aggiornare {#drizzle-upsert}
sintassi: .insert(…).values(…).onConflictDoUpdate({ target: colonna, set: { … } })
cosa: Se esiste già una riga con la stessa chiave, `onConflictDoUpdate` aggiorna i campi di `set` invece di dare errore. `onConflictDoNothing` lascia la riga com’è.
cerca: drizzle upsert onConflictDoUpdate onConflictDoNothing target set insert or update
concetto: dbcodice.upsert
livello: medio
vedi: dbcodice.node-pg-upsert, dbcodice.node-sqlite-upsert

`target` deve essere una colonna con un indice unico o la chiave primaria, altrimenti PostgreSQL rifiuta il comando.

```ts prepara
// file: schema.ts
import { pgTable, text } from 'drizzle-orm/pg-core'

export const impostazioni = pgTable('impostazioni', {
  chiave: text('chiave').primaryKey(),
  valore: text('valore').notNull(),
})
```

```ts
import { sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { impostazioni } from './schema.ts'

const db = drizzle(process.env.DATABASE_URL!)
await db.execute(sql`CREATE TABLE impostazioni (chiave text PRIMARY KEY, valore text NOT NULL)`)
const salva = (valore: string) => db.insert(impostazioni).values({ chiave: 'tema', valore })
  .onConflictDoUpdate({ target: impostazioni.chiave, set: { valore } })
await salva('chiaro')
await salva('scuro')
console.log(await db.select().from(impostazioni))
await db.$client.end()
```

```uscita
[ { chiave: 'tema', valore: 'scuro' } ]
```

## Aggiornare partendo dal valore vecchio {#drizzle-aggiorna-formula}
sintassi: .update(tabella).set({ colonna: sql`${tabella.colonna} + 5` }).where(…).returning()
cosa: Dentro `set` il template `sql` permette di usare la colonna stessa: l’aumento avviene nel database, in un colpo solo, senza leggere e riscrivere il valore.
cerca: drizzle update set sql espressione incremento contatore returning aggiornare formula
concetto: dbcodice.aggiorna
livello: medio
vedi: dbcodice.orm-drizzle-aggiorna, dbcodice.node-pg-aggiorna

Leggere il valore, sommare in JavaScript e riscrivere è sbagliato: due richieste insieme perdono un aggiornamento.

```ts prepara
// file: schema.ts
import { date, integer, pgTable } from 'drizzle-orm/pg-core'

export const chiamate = pgTable('chiamate', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  contattoId: integer('contatto_id').notNull(),
  giorno: date('giorno').notNull(),
  minuti: integer('minuti').notNull(),
})
```

```ts
import { eq, sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { chiamate } from './schema.ts'

const db = drizzle(process.env.DATABASE_URL!)
const [riga] = await db.update(chiamate)
  .set({ minuti: sql`${chiamate.minuti} + 5` })
  .where(eq(chiamate.id, 1))
  .returning({ minuti: chiamate.minuti })
console.log(riga.minuti)
await db.$client.end()
```

```uscita
17
```

## Contare e sommare con GROUP BY {#drizzle-aggregazione}
sintassi: db.select({ totale: sum(col).mapWith(Number) }).from(a).innerJoin(b, eq(…)).groupBy(…)
cosa: Le funzioni `count`, `sum`, `avg` si usano dentro `select`. `sum` restituisce un testo: `mapWith(Number)` lo converte. `innerJoin` collega le tabelle con una condizione.
cerca: drizzle count sum avg max min groupBy innerJoin mapWith aggregazione totale classifica
concetto: dbcodice.aggregazione
livello: medio
vedi: dbcodice.node-pg-conta, dbcodice.drizzle-join

Per un conteggio semplice con filtro c’è la scorciatoia `db.$count(tabella, filtro)`.

```ts prepara
// file: schema.ts
import { date, integer, pgTable, text } from 'drizzle-orm/pg-core'

export const contatti = pgTable('contatti', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  nome: text('nome').notNull(),
})

export const chiamate = pgTable('chiamate', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  contattoId: integer('contatto_id').notNull(),
  giorno: date('giorno').notNull(),
  minuti: integer('minuti').notNull(),
})
```

```ts
import { desc, eq, sum } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { chiamate, contatti } from './schema.ts'

const db = drizzle(process.env.DATABASE_URL!)
const minuti = sum(chiamate.minuti).mapWith(Number)
const classifica = await db.select({ nome: contatti.nome, minuti })
  .from(contatti).innerJoin(chiamate, eq(chiamate.contattoId, contatti.id))
  .groupBy(contatti.id).orderBy(desc(minuti)).limit(3)
console.log(classifica.map((r) => `${r.nome} ${r.minuti}`))
await db.$client.end()
```

```uscita
[ 'Giulia 25', 'Marco 22', 'Anna 19' ]
```

## Unire due tabelle con leftJoin {#drizzle-join}
sintassi: db.select().from(a).leftJoin(b, eq(a.bId, b.id)) → { a, b | null }
cosa: Senza un oggetto in `select`, un join restituisce righe con una proprietà per tabella. Con `leftJoin` quella della tabella unita può essere `null`, e i tipi lo mostrano.
cerca: drizzle join leftJoin innerJoin rightJoin tabelle unire null relazione gruppo
concetto: dbcodice.relazione
livello: medio
vedi: dbcodice.drizzle-relazioni, dbcodice.node-pg-join

```ts prepara
// file: schema.ts
import { integer, pgTable, text } from 'drizzle-orm/pg-core'

export const gruppi = pgTable('gruppi', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  nome: text('nome').notNull().unique(),
})

export const contatti = pgTable('contatti', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  nome: text('nome').notNull(),
  gruppoId: integer('gruppo_id').references(() => gruppi.id),
})
```

```ts
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { contatti, gruppi } from './schema.ts'

const db = drizzle(process.env.DATABASE_URL!)
const righe = await db.select().from(contatti)
  .leftJoin(gruppi, eq(contatti.gruppoId, gruppi.id))
  .orderBy(contatti.id).limit(8)
for (const { contatti: c, gruppi: g } of righe.slice(-2)) console.log(c.nome, g?.nome ?? 'nessun gruppo')
await db.$client.end()
```

```uscita
Elena Amici
Davide nessun gruppo
```

## Leggere un contatto con il suo gruppo {#drizzle-relazioni}
sintassi: relations(tabella, ({ one, many }) => ({ … })) · db.query.tabella.findMany({ with: { … } })
cosa: Dichiarando le relazioni, `db.query` restituisce oggetti annidati (un gruppo con i suoi contatti) in una sola chiamata. Serve passare lo schema a `drizzle`.
cerca: drizzle relations one many db.query findMany with relazioni annidate eager loading
concetto: dbcodice.relazione
livello: avanzato
vedi: dbcodice.drizzle-join, dbcodice.sa-orm-relazione

Le relazioni di Drizzle servono solo alle query annidate: non creano chiavi esterne, che restano dichiarate con `references`.

```ts prepara
// file: schema.ts
import { relations } from 'drizzle-orm'
import { integer, pgTable, text } from 'drizzle-orm/pg-core'

export const gruppi = pgTable('gruppi', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  nome: text('nome').notNull().unique(),
})

export const contatti = pgTable('contatti', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  nome: text('nome').notNull(),
  gruppoId: integer('gruppo_id').references(() => gruppi.id),
})

export const gruppiRel = relations(gruppi, ({ many }) => ({ contatti: many(contatti) }))
export const contattiRel = relations(contatti, ({ one }) => ({
  gruppo: one(gruppi, { fields: [contatti.gruppoId], references: [gruppi.id] }),
}))
```

```ts
import { drizzle } from 'drizzle-orm/node-postgres'
import * as schema from './schema.ts'

const db = drizzle(process.env.DATABASE_URL!, { schema })
const elenco = await db.query.gruppi.findMany({
  with: { contatti: { columns: { nome: true }, orderBy: (c, { asc }) => asc(c.nome) } },
  orderBy: (g, { asc }) => asc(g.id),
})
for (const g of elenco) console.log(g.nome, g.contatti.map((c) => c.nome))
await db.$client.end()
```

```uscita
Famiglia [ 'Anna', 'Paolo' ]
Amici [ 'Elena', 'Giulia', 'Sara' ]
Lavoro [ 'Luca', 'Marco' ]
```

## Paginare ripartendo dall’ultima riga {#drizzle-pagina}
sintassi: .where(gt(tabella.id, ultimoId)).orderBy(asc(tabella.id)).limit(n)
cosa: Con `limit` e `offset` salti le righe già viste; con `gt` sull’ultimo `id` il database parte direttamente da lì, e il costo non cresce con le pagine.
cerca: drizzle paginazione pagination limit offset keyset cursor gt pagina successiva
concetto: dbcodice.pagina
livello: medio
vedi: dbcodice.node-sqlite-pagina-chiave, dbcodice.node-pg-pagina

Per l’ordine su colonne non uniche (nome, data) aggiungi sempre l’`id` come secondo criterio, altrimenti i bordi tra pagine non sono stabili.

```ts prepara
// file: schema.ts
import { integer, pgTable, text } from 'drizzle-orm/pg-core'

export const contatti = pgTable('contatti', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  nome: text('nome').notNull(),
})
```

```ts
import { asc, gt } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { contatti } from './schema.ts'

const db = drizzle(process.env.DATABASE_URL!)
const dopo = (ultimoId: number) => db.select().from(contatti)
  .where(gt(contatti.id, ultimoId)).orderBy(asc(contatti.id)).limit(3)
const prima = await dopo(0)
const seconda = await dopo(prima[prima.length - 1].id)
console.log(prima.map((c) => c.nome), seconda.map((c) => c.nome))
await db.$client.end()
```

```uscita
[ 'Anna', 'Marco', 'Giulia' ] [ 'Luca', 'Sara', 'Paolo' ]
```

## Annullare una transazione in caso di errore {#drizzle-transazione-errore}
sintassi: await db.transaction(async (tx) => { … }) · tx.rollback()
cosa: Se la funzione lancia un errore, o chiama `tx.rollback()`, tutte le scritture fatte con `tx` vengono annullate e l’errore arriva a chi ha chiamato `transaction`.
cerca: drizzle transaction rollback tx errore annullare tutto o niente try catch atomica
concetto: dbcodice.transazione
livello: medio
vedi: dbcodice.orm-drizzle-transazione, dbcodice.node-pg-transazione-funzione

Dentro la funzione usa sempre `tx`: una scrittura fatta con `db` non fa parte della transazione.

```ts prepara
// file: schema.ts
import { boolean, integer, pgTable, text } from 'drizzle-orm/pg-core'

export const gruppi = pgTable('gruppi', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  nome: text('nome').notNull().unique(),
})

export const contatti = pgTable('contatti', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  nome: text('nome').notNull(),
  preferito: boolean('preferito').notNull().default(false),
})
```

```ts
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { contatti, gruppi } from './schema.ts'

const db = drizzle(process.env.DATABASE_URL!)
try {
  await db.transaction(async (tx) => {
    await tx.update(contatti).set({ preferito: true }).where(eq(contatti.id, 2))
    await tx.insert(gruppi).values({ nome: 'Famiglia' })
  })
} catch {
  console.log('transazione annullata')
}
console.log((await db.select().from(contatti).where(eq(contatti.id, 2)))[0].preferito)
await db.$client.end()
```

```uscita
transazione annullata
false
```

## Salvare un oggetto in una colonna JSONB {#drizzle-json}
sintassi: jsonb('dati').$type<Tipo>() · sql`${colonna} @> ${testoJson}::jsonb`
cosa: `$type` dice a TypeScript la forma dell’oggetto salvato: scrivi e leggi oggetti veri, con i tipi controllati. Per i filtri dentro il JSON si usano gli operatori di PostgreSQL con `sql`.
cerca: drizzle jsonb json colonna $type oggetto operatore @> contiene documento
concetto: dbcodice.json
livello: avanzato
vedi: dbcodice.node-pg-json, dbcodice.sa-orm-json

`$type` è solo una promessa al compilatore: il database non controlla che il JSON abbia davvero quella forma.

```ts prepara
// file: schema.ts
import { integer, jsonb, pgTable } from 'drizzle-orm/pg-core'

export const profili = pgTable('profili', {
  id: integer('id').primaryKey(),
  dati: jsonb('dati').$type<{ lingue: string[]; newsletter: boolean }>().notNull(),
})
```

```ts
import { sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { profili } from './schema.ts'

const db = drizzle(process.env.DATABASE_URL!)
await db.execute(sql`CREATE TABLE profili (id integer PRIMARY KEY, dati jsonb NOT NULL)`)
await db.insert(profili).values([
  { id: 1, dati: { lingue: ['it', 'en'], newsletter: true } },
  { id: 2, dati: { lingue: ['it'], newsletter: false } },
])
const iscritti = await db.select().from(profili)
  .where(sql`${profili.dati} @> ${JSON.stringify({ newsletter: true })}::jsonb`)
console.log(iscritti[0].id, iscritti[0].dati.lingue)
await db.$client.end()
```

```uscita
1 [ 'it', 'en' ]
```

## Scrivere SQL a mano con parametri sicuri {#drizzle-sql}
sintassi: db.execute(sql`SELECT … WHERE colonna = ${valore}`)
cosa: Nel template `sql` ogni `${valore}` diventa un parametro, non testo incollato: puoi scrivere query che il builder non sa esprimere senza aprire la strada alla SQL injection.
cerca: drizzle sql template raw query execute parametri sql.raw sql.identifier query grezza
concetto: dbcodice.parametri
livello: medio
vedi: dbcodice.sicurezza-parametri, dbcodice.drizzle-connetti

`sql.raw(testo)` incolla il testo così com’è: usalo solo con valori scritti da te, mai con quelli dell’utente.

```ts
import { sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'

const db = drizzle(process.env.DATABASE_URL!)
const citta = 'Milano'
const { rows } = await db.execute(sql`SELECT nome FROM contatti WHERE citta = ${citta} ORDER BY nome`)
console.log(rows.map((r) => r.nome))
await db.$client.end()
```

```uscita
[ 'Luca', 'Marco' ]
```

## Contare le righe con $count {#drizzle-count}
sintassi: await db.$count(tabella, filtro)
cosa: `$count` restituisce subito un numero, senza `select`, `from` e `[0]`. Il secondo argomento è un filtro facoltativo, costruito con le stesse funzioni di `where`.
cerca: drizzle $count conteggio righe contare filtro numero totale count
concetto: dbcodice.aggregazione
livello: base
vedi: dbcodice.drizzle-aggregazione, dbcodice.node-sqlite-conta

```ts prepara
// file: schema.ts
import { integer, pgTable, text } from 'drizzle-orm/pg-core'

export const contatti = pgTable('contatti', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  nome: text('nome').notNull(),
  citta: text('citta'),
})
```

```ts
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { contatti } from './schema.ts'

const db = drizzle(process.env.DATABASE_URL!)
console.log(await db.$count(contatti))
console.log(await db.$count(contatti, eq(contatti.citta, 'Roma')))
await db.$client.end()
```

```uscita
8
2
```

## Riconoscere il vincolo violato con Drizzle {#drizzle-errore}
sintassi: catch (errore) { errore.cause.code, errore.cause.constraint }
cosa: Drizzle avvolge l’errore del driver in un `DrizzleQueryError` con il testo della query: il codice SQLSTATE di PostgreSQL (`23505`, `23503`…) sta in `errore.cause`.
cerca: drizzle errore DrizzleQueryError cause code 23505 vincolo violazione catch constraint
concetto: dbcodice.vincolo
livello: medio
vedi: dbcodice.node-pg-vincolo, dbcodice.node-pg-errore

Chi legge `errore.code` direttamente lo trova `undefined`: nelle versioni recenti di Drizzle bisogna scendere in `cause`.

```ts prepara
// file: schema.ts
import { integer, pgTable, text } from 'drizzle-orm/pg-core'

export const gruppi = pgTable('gruppi', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  nome: text('nome').notNull().unique(),
})
```

```ts
import { drizzle } from 'drizzle-orm/node-postgres'
import { gruppi } from './schema.ts'

const db = drizzle(process.env.DATABASE_URL!)
try {
  await db.insert(gruppi).values({ nome: 'Famiglia' })
} catch (errore) {
  const causa = (errore as { cause?: { code?: string; constraint?: string } }).cause
  console.log(causa?.code, causa?.constraint)
}
await db.$client.end()
```

```uscita
23505 gruppi_nome_key
```

## Applicare le migrazioni dal programma {#drizzle-migra}
sintassi: await migrate(db, { migrationsFolder: './drizzle' })
cosa: `migrate` legge i file SQL generati da `drizzle-kit` nella cartella e applica solo quelli non ancora registrati nella tabella delle migrazioni. Si chiama all’avvio, prima di usare il database.
cerca: drizzle migrate migrator migrationsFolder migrazioni applicare avvio schema
concetto: dbcodice.migrazione
livello: avanzato
vedi: dbcodice.drizzle-kit, dbcodice.node-pg-migrazioni
prova: compila

Le migrazioni già applicate non si modificano: un cambio di schema produce un nuovo file.

```ts
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'

const db = drizzle(process.env.DATABASE_URL!)
await migrate(db, { migrationsFolder: './drizzle' })
console.log('schema aggiornato')
await db.$client.end()
```

## Generare le migrazioni con drizzle-kit {#drizzle-kit}
sintassi: npx drizzle-kit generate · npx drizzle-kit migrate · npx drizzle-kit push
cosa: `generate` confronta lo schema nel codice con l’ultimo stato e crea un file SQL; `migrate` lo applica; `push` allinea il database senza file, comodo solo in sviluppo.
cerca: drizzle-kit generate migrate push studio drizzle.config.ts migrazioni cli
concetto: dbcodice.migrazione
livello: medio
vedi: dbcodice.drizzle-migra, dbcodice.drizzle-schema-vincoli
prova: fermo

Servono un `drizzle.config.ts` con `schema`, `out` e `dialect: 'postgresql'`, e l’indirizzo in `dbCredentials.url`. `npx drizzle-kit studio` apre un’interfaccia web per guardare i dati.

```bash
npm install --save-dev drizzle-kit
npx drizzle-kit generate
npx drizzle-kit migrate
```

## Incapsulare l’accesso ai dati in un repository {#drizzle-repository}
sintassi: class RepositorioContatti { constructor(db: NodePgDatabase<typeof schema>) { … } }
cosa: Il repository riceve il database dal costruttore e restituisce tipi di Drizzle già pronti: il resto del programma non importa mai `drizzle-orm`. Nei test gli passi un database di prova.
cerca: repository dao pattern classe drizzle NodePgDatabase accesso dati servizio architettura
concetto: dbcodice.repository
livello: medio
vedi: dbcodice.node-pg-repository, dbcodice.node-sqlite-repository

```ts prepara
// file: schema.ts
import { integer, pgTable, text } from 'drizzle-orm/pg-core'

export const contatti = pgTable('contatti', {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  nome: text('nome').notNull(),
  citta: text('citta'),
})
```

```ts
import { eq } from 'drizzle-orm'
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { contatti } from './schema.ts'

class RepositorioContatti {
  constructor(private db: NodePgDatabase) {}
  async trova(id: number) {
    const [riga] = await this.db.select().from(contatti).where(eq(contatti.id, id))
    return riga ?? null
  }
}
const db = drizzle(process.env.DATABASE_URL!)
const repo = new RepositorioContatti(db)
console.log((await repo.trova(3))?.nome, await repo.trova(99))
await db.$client.end()
```

```uscita
Giulia null
```
