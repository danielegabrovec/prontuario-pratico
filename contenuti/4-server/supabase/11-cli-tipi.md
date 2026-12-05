---
argomento: cli-tipi
titolo: CLI, migrazioni e tipi
intro: Il progetto in locale con la CLI di Supabase, lo schema sotto controllo di versione e i tipi TypeScript generati dal database.
---

## Iniziare un progetto in locale {#cli-init}
sintassi: supabase init
cosa: Crea la cartella `supabase/` con `config.toml`, le migrazioni e le funzioni: da qui si tiene lo schema nel repository.
cerca: init cli inizializzare progetto locale config.toml cartella supabase npx installare
livello: base
prova: fermo
vedi: supabase.cli-start, supabase.cli-migrazione

Senza installare nulla si può lanciare con `npx supabase init`. Metti la cartella `supabase/` su Git, ma non i file con le chiavi.

```bash
npx supabase init
```

## Avviare Supabase sul tuo computer {#cli-start}
sintassi: supabase start   supabase status   supabase stop
cosa: Avvia in Docker un Supabase completo (database, accesso, storage, Studio) e mostra gli indirizzi e le chiavi locali.
cerca: start locale docker studio status stop sviluppo emulatore localhost 54321 54323
livello: base
prova: fermo
vedi: supabase.cli-init, supabase.fn-serve

Serve Docker acceso. Lo Studio locale è su `http://localhost:54323`; `supabase status` ristampa URL e chiavi da mettere in `.env.local`.

```bash
supabase start
supabase status
supabase stop
```

## Ricavare una migrazione dalle modifiche {#cli-diff}
sintassi: supabase db diff -f nome
cosa: Confronta il database locale con le migrazioni e scrive in un nuovo file SQL le differenze: comodo dopo aver creato tabelle dallo Studio.
cerca: db diff migrazione differenze schema generare sql studio modifiche file
livello: medio
prova: fermo
vedi: supabase.cli-migrazione, supabase.cli-start

Leggi sempre il file generato prima di usarlo: il diff può includere cose che non volevi.

```bash
supabase db diff -f aggiungi_gruppi
```

## Scrivere e applicare una migrazione {#cli-migrazione}
sintassi: supabase migration new nome   supabase db reset   supabase db push
cosa: Una migrazione è un file SQL con la data nel nome; `db reset` le applica da zero in locale, `db push` le manda al progetto collegato.
cerca: migration new db reset db push migrazioni sql versionare schema deploy link
concetto: dbcodice.migrazione
livello: medio
prova: fermo
vedi: supabase.cli-diff, supabase.rls-abilita

Non modificare una migrazione già applicata: aggiungine una nuova. Ricordati di attivare RLS nelle migrazioni delle tabelle nuove.

```bash
supabase migration new crea_contatti
supabase db reset
supabase link --project-ref abcdefghijklmnop
supabase db push
```

## Generare i tipi TypeScript del database {#gen-types}
sintassi: supabase gen types typescript --local > database.types.ts
cosa: Legge lo schema e scrive il tipo `Database` con righe, inserimenti e modifiche di ogni tabella.
cerca: gen types typescript tipi generati database.types.ts schema project-id local codegen
livello: medio
prova: fermo
vedi: supabase.client-tipato, supabase.cli-migrazione

Con un progetto remoto usa `--project-id` al posto di `--local`. Rigenera il file a ogni migrazione.

```bash
supabase gen types typescript --local > database.types.ts
supabase gen types typescript --project-id abcdefghijklmnop > database.types.ts
```

## Passare il tipo Database al client {#client-tipato}
sintassi: createClient<Database>(url, chiave)
cosa: Con il tipo generato il client conosce tabelle e colonne: `from`, `select`, `insert` e i filtri sono controllati e i risultati hanno i tipi giusti.
cerca: Database generico typescript tipi autocompletamento createClient generic Tables Row Insert tipizzato
livello: medio
vedi: supabase.gen-types, supabase.select-relazione

Un nome di tabella o di colonna sbagliato diventa un errore in compilazione. Per il tipo di una riga: `Database['public']['Tables']['contatti']['Row']`.

```ts prepara
// file: database.types.ts
export type Database = {
  public: {
    Tables: {
      gruppi: {
        Row: { id: number; nome: string }
        Insert: { id?: number; nome: string }
        Update: { id?: number; nome?: string }
        Relationships: []
      }
      contatti: {
        Row: { id: number; nome: string; citta: string | null; gruppo_id: number | null }
        Insert: { id?: number; nome: string; citta?: string | null; gruppo_id?: number | null }
        Update: { id?: number; nome?: string; citta?: string | null; gruppo_id?: number | null }
        Relationships: [
          {
            foreignKeyName: 'contatti_gruppo_id_fkey'
            columns: ['gruppo_id']
            isOneToOne: false
            referencedRelation: 'gruppi'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
```

```ts
import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const supabase = createClient<Database>('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data } = await supabase.from('contatti').select('nome, citta, gruppi(nome)')
console.log(data?.map((contatto) => `${contatto.nome} - ${contatto.gruppi?.nome ?? 'senza gruppo'}`))
```
