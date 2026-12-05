---
catalogo: supabase
titolo: Supabase
descrizione: Database PostgreSQL con accesso, file, tempo reale e funzioni sul server, usato dal browser con la libreria supabase-js.
---

## Scheda

| Voce | Valore |
|---|---|
| Che cos’è | un progetto PostgreSQL con API, autenticazione, storage di file, tempo reale ed Edge Functions |
| Libreria per il codice | `@supabase/supabase-js` versione 2 (`npm install @supabase/supabase-js`) |
| Linguaggio degli esempi | TypeScript; le policy e le migrazioni sono SQL, la CLI è da terminale |
| Chiavi del progetto | **publishable** (`sb_publishable_…`, nel browser) e **secret** (`sb_secret_…`, solo sul server) |
| Chiavi dei progetti più vecchi | `anon` e `service_role`: hanno lo stesso ruolo e continuano a funzionare |
| Sicurezza dei dati | le policy RLS del database decidono chi legge e scrive: una tabella dello schema `public` senza RLS è leggibile e modificabile da chiunque abbia la chiave publishable |
| Con Next.js | pacchetto `@supabase/ssr`, che tiene la sessione nei cookie |
| Sviluppo in locale | `npx supabase init` e `npx supabase start` (serve Docker) |

## Fonti

- [Documentazione di Supabase](https://supabase.com/docs)
- [Riferimento JavaScript](https://supabase.com/docs/reference/javascript/introduction)
- [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Chiavi API](https://supabase.com/docs/guides/api/api-keys)
- [Autenticazione lato server con Next.js](https://supabase.com/docs/guides/auth/server-side/nextjs)
- [Sviluppo in locale e CLI](https://supabase.com/docs/guides/local-development)
