---
argomento: database
titolo: Database nel server
intro: Parametri sicuri, una sola connessione in sviluppo e scritture seguite da rivalidazione.
---

## Passare i valori come parametri SQL {#db-sql-parametri}
sintassi: pool.query('… WHERE citta = $1', [valore])
cosa: I valori entrano nella query come parametri (`$1`, `$2`), mai incollati nel testo: il driver li tratta come dati e l’iniezione SQL non è possibile.
cerca: sql injection parametri placeholder $1 query preparata pg sicurezza searchParams where
livello: base
vedi: next.db-diretto

Anche un valore preso da `searchParams` o da un form è input dell’utente: mai dentro una stringa con `${…}`.

```ts prepara
// file: db.ts
import { Pool } from 'pg'

export const pool = new Pool({ connectionString: process.env.DATABASE_URL })
```

```tsx
// app/contatti/page.tsx
import { pool } from './db'

export default async function Contatti({ searchParams }: { searchParams: Promise<{ citta?: string }> }) {
  const { citta = 'Milano' } = await searchParams
  const sql = 'SELECT nome FROM contatti WHERE citta = $1 ORDER BY nome'
  const { rows } = await pool.query<{ nome: string }>(sql, [citta])
  return <ul>{rows.map((r) => <li key={r.nome}>{r.nome}</li>)}</ul>
}
```

## Tenere una sola connessione anche in sviluppo {#db-singleton}
sintassi: globalThis.pool ??= new Pool(…)
cosa: In sviluppo ogni modifica ricarica i moduli e crea un nuovo `Pool`: dopo poco il database rifiuta le connessioni. Conservare il pool in `globalThis` ne tiene uno solo.
cerca: singleton pool connessioni globalThis hot reload too many clients prisma sviluppo
livello: medio

In produzione il modulo si carica una volta sola, quindi il trucco serve solo in sviluppo.

```ts
// lib/db.ts
import 'server-only'
import { Pool } from 'pg'

const globale = globalThis as unknown as { pool?: Pool }

export const pool = globale.pool ?? new Pool({ connectionString: process.env.DATABASE_URL })

if (process.env.NODE_ENV !== 'production') globale.pool = pool
```

## Scrivere, rivalidare e reindirizzare {#db-scrittura}
sintassi: INSERT, revalidatePath, redirect
cosa: Una Server Action valida il campo, scrive nel database, invalida la cache della pagina elenco e porta l’utente alla lista già aggiornata. L’ordine conta: `redirect` per ultimo.
cerca: insert scrittura database azione revalidatePath redirect aggiungere contatto form crud crea
livello: base
vedi: next.azione-redirect, next.azione-revalidate-path

```ts prepara
// file: db.ts
import { Pool } from 'pg'

export const pool = new Pool({ connectionString: process.env.DATABASE_URL })
```

```ts
// app/contatti/azioni.ts
'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { pool } from './db'

export async function aggiungiContatto(formData: FormData) {
  const nome = String(formData.get('nome') ?? '').trim()
  if (nome) await pool.query('INSERT INTO contatti (nome) VALUES ($1)', [nome])
  revalidatePath('/contatti')
  redirect('/contatti')
}
```
