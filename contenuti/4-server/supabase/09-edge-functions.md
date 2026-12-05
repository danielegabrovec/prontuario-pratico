---
argomento: edge-functions
titolo: Edge Functions
intro: Funzioni TypeScript che girano sul server di Supabase con Deno: per segreti, webhook e codice che non deve stare nel browser.
---

## Creare una funzione {#fn-nuova}
sintassi: supabase functions new nome
cosa: Crea la cartella `supabase/functions/nome/` con un file `index.ts` già pronto da modificare.
cerca: functions new creare edge function deno cli scaffold supabase/functions
livello: base
prova: fermo
vedi: supabase.fn-scrivi, supabase.fn-serve, supabase.cli-init

Serve un progetto inizializzato con `supabase init`. Il nome della cartella è anche il nome con cui chiamerai la funzione.

```bash
supabase functions new saluta
```

## Scrivere il codice della funzione {#fn-scrivi}
sintassi: Deno.serve(async (richiesta: Request) => Response)
cosa: Una Edge Function è un server HTTP in poche righe: riceve una `Request` standard e restituisce una `Response`.
cerca: deno serve request response handler edge function json body Deno.env segreti
livello: base
prova: doc
vedi: supabase.fn-nuova, supabase.fn-invoca, supabase.chiave-secret

`SUPABASE_URL` è già leggibile con `Deno.env.get`; le chiavi stanno in `SUPABASE_PUBLISHABLE_KEYS` e `SUPABASE_SECRET_KEYS` (testo JSON). I tuoi segreti si impostano con `supabase secrets set NOME=valore`, senza il prefisso `SUPABASE_`.

```ts
import 'jsr:@supabase/functions-js/edge-runtime.d.ts'

Deno.serve(async (richiesta: Request) => {
  const { nome } = await richiesta.json()
  const corpo = JSON.stringify({ messaggio: `Ciao ${nome}!` })
  return new Response(corpo, { headers: { 'Content-Type': 'application/json' } })
})
```

## Provare la funzione in locale {#fn-serve}
sintassi: supabase functions serve
cosa: Avvia le funzioni del progetto sul tuo computer e le ricarica a ogni modifica.
cerca: serve locale test sviluppo docker watch localhost 54321 curl env-file
livello: base
prova: fermo
vedi: supabase.fn-nuova, supabase.cli-start

Con `supabase start` già attivo la funzione risponde su `http://localhost:54321/functions/v1/saluta`. Per i segreti locali usa `--env-file .env.local`.

```bash
supabase functions serve --env-file .env.local
```

## Pubblicare la funzione {#fn-deploy}
sintassi: supabase functions deploy nome
cosa: Carica la funzione nel progetto remoto, che deve essere collegato con `supabase link`.
cerca: deploy pubblicare distribuire produzione link project-ref secrets set no-verify-jwt
livello: medio
prova: fermo
vedi: supabase.fn-scrivi, supabase.fn-invoca

Di serie la piattaforma controlla il token prima di eseguire la funzione, ma passare il controllo non identifica chi chiama: autorizza anche nel codice. Per i webhook, che verifichi tu con una firma, si disattiva con `verify_jwt = false` in `config.toml` o con `--no-verify-jwt`.

```bash
supabase link --project-ref abcdefghijklmnop
supabase secrets set RESEND_API_KEY=la-chiave
supabase functions deploy saluta
```

## Chiamare la funzione dal client {#fn-invoca}
sintassi: await supabase.functions.invoke('nome', { body })
cosa: Fa la richiesta alla funzione, aggiunge da solo il token dell’utente collegato e decodifica la risposta JSON.
cerca: invoke chiamare funzione edge client body headers post functions fetch risposta
livello: base
vedi: supabase.fn-scrivi, supabase.sign-in-password

Il corpo, se è un oggetto, viene mandato come JSON. Se la funzione risponde con un errore, `error` descrive il problema e `data` è `null`.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data, error } = await supabase.functions.invoke('saluta', {
  body: { nome: 'Anna' },
})
console.log(error?.message ?? data)
```
