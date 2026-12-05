---
argomento: avvio
titolo: Progetto, chiavi e client
intro: Installare la libreria, trovare URL e chiave, creare il client e tenere i segreti dove devono stare.
---

## Installare supabase-js {#installa}
sintassi: npm install @supabase/supabase-js
cosa: Aggiunge al progetto la libreria che parla con database, accesso, file e tempo reale di Supabase; i tipi sono inclusi.
cerca: npm pacchetto sdk libreria client dipendenza setup typescript
livello: base
prova: fermo
vedi: supabase.crea-client, supabase.url-chiave

La libreria funziona sia nel browser sia in Node; per Next.js serve anche `@supabase/ssr`.

```bash
npm install @supabase/supabase-js
```

## Trovare URL e chiave publishable {#url-chiave}
sintassi: NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
cosa: Nella dashboard del progetto, sotto Project Settings, trovi l’URL e la chiave publishable (`sb_publishable_…`): sono gli unici due dati che il client nel browser richiede.
cerca: dashboard project settings api keys anon url dove trovare env local
concetto: servizio.chiave-api
livello: base
prova: doc
vedi: supabase.client-ambiente, supabase.rls-chiave-sicura

Nei progetti più vecchi la stessa chiave si chiama `anon`. La chiave publishable si può mostrare nel browser perché i dati li protegge RLS.

```ini
NEXT_PUBLIC_SUPABASE_URL=https://tuo-progetto.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_la_tua_chiave
```

## Creare il client {#crea-client}
sintassi: createClient(urlProgetto, chiavePublishable, opzioni)
cosa: Crea l’oggetto da cui parte ogni operazione: `from` per le tabelle, `auth` per l’accesso, `storage` per i file, `channel` per il tempo reale.
cerca: createClient inizializzare configurare connettersi istanza supabase url key
concetto: dbcodice.connetti
livello: base
vedi: supabase.client-ambiente, supabase.opzioni-client

Crea un solo client e riusalo in tutta l’app. Il costruttore non fa chiamate di rete: gli errori arrivano alla prima richiesta.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')
console.log(typeof supabase.from, typeof supabase.auth.signOut)
```

## Leggere URL e chiave dall’ambiente {#client-ambiente}
sintassi: process.env.NOME_VARIABILE!
cosa: Tiene URL e chiave fuori dal sorgente, in variabili d’ambiente diverse per sviluppo e produzione.
cerca: env variabili ambiente dotenv process.env import.meta.env configurazione
concetto: processo.variabile-ambiente
livello: base
vedi: supabase.url-chiave, supabase.crea-client, node.env-leggi

In Next.js solo le variabili che iniziano con `NEXT_PUBLIC_` arrivano al browser; con Vite il prefisso è `VITE_` e si legge `import.meta.env`.

```ts
import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
const chiave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!

export const supabase = createClient(url, chiave)
```

## Usare la chiave secret solo sul server {#chiave-secret}
sintassi: createClient(url, process.env.SUPABASE_SECRET_KEY!)
cosa: La chiave secret (`sb_secret_…`) ignora RLS e può fare tutto: usala solo in codice che gira sul server, senza il prefisso `NEXT_PUBLIC_`.
cerca: secret service_role admin bypass rls chiave segreta server amministratore
concetto: servizio.chiave-api
livello: medio
vedi: supabase.rls-chiave-sicura, supabase.url-chiave

Nei progetti più vecchi è la chiave `service_role`. Se finisce nel codice del browser, chiunque può leggere e cancellare tutti i dati: se succede, ruotala dalla dashboard.

```ts
import { createClient } from '@supabase/supabase-js'

export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } },
)
```

## Impostare le opzioni del client {#opzioni-client}
sintassi: createClient(url, chiave, { auth: {…}, db: {…} })
cosa: Il terzo argomento regola la sessione (`persistSession`, `autoRefreshToken`) e lo schema usato dalle query (`db.schema`).
cerca: opzioni options persistSession autoRefreshToken detectSessionInUrl schema db global headers
livello: medio
vedi: supabase.crea-client, supabase.chiave-secret

Con `persistSession: false` la sessione non viene salvata: utile nei programmi sul server.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave', {
  auth: { persistSession: false, autoRefreshToken: false },
  db: { schema: 'public' },
  global: { headers: { 'x-app': 'rubrica' } },
})
console.log(typeof supabase.rpc)
```
