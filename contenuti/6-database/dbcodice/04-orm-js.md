---
argomento: orm-js
titolo: ORM in JS e TS: Drizzle e Prisma
intro: Drizzle e Prisma: la tabella descritta nel codice, le query scritte come chiamate di funzione e tipi controllati dal compilatore.
---

## Descrivere una tabella con Drizzle {#orm-drizzle-modello}
sintassi: pgTable('nome', { colonna: tipo('nome_colonna') })
cosa: In Drizzle la tabella è un oggetto TypeScript: le colonne e i vincoli stanno nel codice e da lì si ricavano i tipi delle righe.
cerca: drizzle orm schema pgTable sqliteTable colonne tipi modello table definizione
concetto: dbcodice.modello
livello: medio
vedi: dbcodice.orm-prisma-modello, dbcodice.cs-ef-modello
prova: compila

Per SQLite usa `sqliteTable` da `drizzle-orm/sqlite-core`: i tipi delle colonne cambiano (`integer`, `text`), la forma no. `$inferSelect` dà il tipo di una riga letta.

```ts
import { boolean, integer, pgTable, text } from 'drizzle-orm/pg-core'

export const contatti = pgTable('contatti', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  nome: text('nome').notNull(),
  cognome: text('cognome'),
  citta: text('citta'),
  preferito: boolean('preferito').notNull().default(false),
})

export type Contatto = typeof contatti.$inferSelect
```

## Inserire una riga con Drizzle {#orm-drizzle-inserisci}
sintassi: await db.insert(tabella).values({ … }).returning()
cosa: `values` riceve un oggetto con i campi; i valori viaggiano come parametri, mai nel testo SQL. `returning` restituisce la riga nuova.
cerca: drizzle insert values returning crea riga nuova scrivere orm
concetto: dbcodice.inserisci
livello: medio
vedi: dbcodice.orm-prisma-inserisci, dbcodice.node-pg-inserisci

```ts prepara
// file: schema.ts
import { boolean, integer, pgTable, text } from 'drizzle-orm/pg-core'

export const contatti = pgTable('contatti', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  nome: text('nome').notNull(),
  cognome: text('cognome'),
  citta: text('citta'),
  preferito: boolean('preferito').notNull().default(false),
})
```

```ts
import { drizzle } from 'drizzle-orm/node-postgres'
import { contatti } from './schema.ts'

const db = drizzle(process.env.DATABASE_URL!)
const [nuovo] = await db
  .insert(contatti)
  .values({ nome: 'Chiara', cognome: 'Neri', citta: 'Padova' })
  .returning()
console.log(nuovo.id, nuovo.nome)
await db.$client.end()
```

```uscita
9 Chiara
```

## Leggere righe con un filtro in Drizzle {#orm-drizzle-leggi}
sintassi: await db.select().from(tabella).where(eq(colonna, valore))
cosa: `select` e `from` leggono la tabella, `where` filtra con funzioni come `eq`, `and`, `like`. Il valore passa come parametro.
cerca: drizzle select from where eq like orderBy leggere righe filtro query builder
concetto: dbcodice.interroga
livello: base
vedi: dbcodice.orm-prisma-leggi, dbcodice.node-pg-per-id

Una lettura per id restituisce comunque un array: prendi il primo elemento con `[trovato]`.

```ts prepara
// file: schema.ts
import { boolean, integer, pgTable, text } from 'drizzle-orm/pg-core'

export const contatti = pgTable('contatti', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  nome: text('nome').notNull(),
  cognome: text('cognome'),
  citta: text('citta'),
  preferito: boolean('preferito').notNull().default(false),
})
```

```ts
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { contatti } from './schema.ts'

const db = drizzle(process.env.DATABASE_URL!)
const milanesi = await db.select().from(contatti).where(eq(contatti.citta, 'Milano'))
const [anna] = await db.select().from(contatti).where(eq(contatti.id, 1))
console.log(milanesi.length, anna?.nome)
await db.$client.end()
```

```uscita
2 Anna
```

## Aggiornare ed eliminare con Drizzle {#orm-drizzle-aggiorna}
sintassi: await db.update(tabella).set({ … }).where(…) · await db.delete(tabella).where(…)
cosa: `update` e `delete` si usano come `select`: senza `where` toccano tutte le righe, quindi scrivilo sempre.
cerca: drizzle update set delete where modificare cancellare righe orm
concetto: dbcodice.aggiorna
livello: base
vedi: dbcodice.node-pg-aggiorna, dbcodice.node-pg-elimina

```ts prepara
// file: schema.ts
import { boolean, integer, pgTable, text } from 'drizzle-orm/pg-core'

export const contatti = pgTable('contatti', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  nome: text('nome').notNull(),
  cognome: text('cognome'),
  citta: text('citta'),
  preferito: boolean('preferito').notNull().default(false),
})
```

```ts
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { contatti } from './schema.ts'

const db = drizzle(process.env.DATABASE_URL!)
await db.update(contatti).set({ citta: 'Torino' }).where(eq(contatti.id, 5))
const eliminati = await db.delete(contatti).where(eq(contatti.id, 8)).returning({ nome: contatti.nome })
console.log(eliminati)
await db.$client.end()
```

```uscita
[ { nome: 'Davide' } ]
```

## Fare una transazione con Drizzle {#orm-drizzle-transazione}
sintassi: await db.transaction(async (tx) => { … })
cosa: Dentro la funzione si usa `tx` al posto di `db`. Se la funzione lancia un errore, tutto viene annullato; se finisce, la transazione si conferma.
cerca: drizzle transaction tx rollback commit atomica tutto o niente orm
concetto: dbcodice.transazione
livello: avanzato
vedi: dbcodice.node-pg-transazione, dbcodice.orm-prisma-transazione

Per annullare di proposito chiama `tx.rollback()`: lancia un errore speciale che chiude la transazione.

```ts prepara
// file: schema.ts
import { boolean, integer, pgTable, text } from 'drizzle-orm/pg-core'

export const contatti = pgTable('contatti', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  nome: text('nome').notNull(),
  cognome: text('cognome'),
  citta: text('citta'),
  preferito: boolean('preferito').notNull().default(false),
})
```

```ts
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { contatti } from './schema.ts'

const db = drizzle(process.env.DATABASE_URL!)
await db.transaction(async (tx) => {
  await tx.update(contatti).set({ preferito: true }).where(eq(contatti.id, 2))
  await tx.update(contatti).set({ preferito: true }).where(eq(contatti.id, 4))
})
console.log('transazione confermata')
await db.$client.end()
```

```uscita
transazione confermata
```

## Descrivere un modello con Prisma {#orm-prisma-modello}
sintassi: model Nome { campo Tipo @attributo }
cosa: Prisma descrive le tabelle in un file `schema.prisma`, in un suo linguaggio; da lì `prisma generate` crea il client con i tipi.
cerca: prisma schema.prisma model generate migrate client campi attributi id autoincrement
concetto: dbcodice.modello
livello: medio
vedi: dbcodice.orm-drizzle-modello, dbcodice.cs-ef-modello
prova: fermo

`prisma migrate dev` confronta il modello con il database e crea la migrazione SQL.

```text
model Contatto {
  id        Int     @id @default(autoincrement())
  nome      String
  cognome   String?
  citta     String?
  preferito Boolean @default(false)

  @@map("contatti")
}
```

## Inserire una riga con Prisma {#orm-prisma-inserisci}
sintassi: await prisma.modello.create({ data: { … } })
cosa: `create` inserisce la riga e restituisce l’oggetto completo, con l’id assegnato dal database. Il nome del modello inizia con la minuscola.
cerca: prisma create data inserisci riga nuova client orm scrivere
concetto: dbcodice.inserisci
livello: medio
vedi: dbcodice.orm-drizzle-inserisci, dbcodice.node-pg-inserisci
prova: fermo

L’esempio vale fino alla versione 6. Dalla 7 il client si importa dal percorso `output` dello schema e si crea con l’adapter del driver: `new PrismaClient({ adapter })`.

```ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const nuovo = await prisma.contatto.create({
  data: { nome: 'Chiara', cognome: 'Neri', citta: 'Padova' },
})
console.log(nuovo.id, nuovo.nome)
await prisma.$disconnect()
```

## Leggere righe con Prisma {#orm-prisma-leggi}
sintassi: prisma.modello.findMany({ where, orderBy }) · findUnique({ where: { id } })
cosa: `findMany` restituisce un array, `findUnique` una riga sola oppure `null`. I filtri sono oggetti e viaggiano come parametri.
cerca: prisma findMany findUnique findFirst where orderBy select leggere righe null
concetto: dbcodice.interroga
livello: base
vedi: dbcodice.orm-drizzle-leggi, dbcodice.node-pg-per-id
prova: fermo

```ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const milanesi = await prisma.contatto.findMany({
  where: { citta: 'Milano' },
  orderBy: { nome: 'asc' },
})
const anna = await prisma.contatto.findUnique({ where: { id: 1 } })
console.log(milanesi.length, anna?.nome)
await prisma.$disconnect()
```

## Fare una transazione con Prisma {#orm-prisma-transazione}
sintassi: await prisma.$transaction([ operazione1, operazione2 ]) · prisma.$transaction(async (tx) => { … })
cosa: Con un array di operazioni riescono tutte o nessuna; con una funzione `async` usi `tx` e puoi leggere dati a metà della transazione.
cerca: prisma $transaction tx rollback commit atomica tutto o niente interattiva
concetto: dbcodice.transazione
livello: avanzato
vedi: dbcodice.orm-drizzle-transazione, dbcodice.node-pg-transazione
prova: fermo

```ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
await prisma.$transaction([
  prisma.contatto.update({ where: { id: 2 }, data: { preferito: true } }),
  prisma.contatto.update({ where: { id: 4 }, data: { preferito: true } }),
])
await prisma.$disconnect()
```
