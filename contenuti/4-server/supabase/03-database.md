---
argomento: database
titolo: Leggere e scrivere le tabelle
intro: select, insert, update, upsert, delete e rpc: ogni chiamata restituisce un oggetto con data ed error.
---

## Leggere le righe di una tabella {#select}
sintassi: await supabase.from('tabella').select('colonne')
cosa: Legge le righe di una tabella; senza argomenti o con `'*'` restituisce tutte le colonne.
cerca: select leggere righe query from tabella fetch elenco postgrest
concetto: dbcodice.interroga
livello: base
vedi: supabase.select-colonne, supabase.errore-data, pg.rls-righe-utente

Il risultato è sempre `{ data, error }`: la libreria non lancia eccezioni per gli errori del database. Senza policy RLS che lo permetta, `data` è una lista vuota.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data, error } = await supabase.from('contatti').select()
if (error) throw error
console.log(data.length)
```

## Scegliere le colonne {#select-colonne}
sintassi: .select('colonna1, colonna2')
cosa: Elenca solo le colonne che servono: la risposta è più leggera e non espone dati inutili.
cerca: colonne campi proiezione alias rinominare select columns
livello: base
vedi: supabase.select, supabase.select-relazione

Per rinominare una colonna nel risultato scrivi `nuovoNome:colonna`.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data } = await supabase.from('contatti').select('nome, cognome, soprannome:nome')
console.log(data)
```

## Leggere anche una tabella collegata {#select-relazione}
sintassi: .select('colonne, tabellaCollegata(colonne)')
cosa: Con una chiave esterna puoi chiedere in una sola chiamata anche le righe collegate, senza scrivere il join.
cerca: join relazione foreign key chiave esterna annidata nested embed gruppi
livello: medio
vedi: supabase.select-colonne, sql.join-interno

Il risultato è annidato: ogni contatto ha un campo `gruppi` con i dati del gruppo. Per ottenere solo i contatti che hanno un gruppo usa `gruppi!inner(nome)`.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data } = await supabase.from('contatti').select('nome, gruppi(nome)')
console.log(JSON.stringify(data))
```

## Inserire una riga {#insert}
sintassi: await supabase.from('tabella').insert(oggetto)
cosa: Aggiunge una riga; passa una lista di oggetti per inserirne più d’una in una sola chiamata.
cerca: insert inserire aggiungere nuova riga create record bulk
concetto: dbcodice.inserisci
livello: base
vedi: supabase.insert-restituisci, supabase.upsert

Le colonne omesse prendono il valore predefinito. Senza `.select()` la risposta non contiene la riga creata.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { error } = await supabase.from('contatti').insert([
  { nome: 'Anna', cognome: 'Bianchi', email: 'anna@example.com' },
  { nome: 'Marco', cognome: 'Conti', email: 'marco@example.com' },
])
console.log(error?.message ?? 'inserite')
```

## Riavere la riga appena inserita {#insert-restituisci}
sintassi: .insert(oggetto).select()
cosa: Concatenando `.select()` dopo `insert`, `update` o `upsert` ricevi le righe scritte, con l’`id` e i valori generati dal database.
cerca: returning restituisci id generato riga creata select dopo insert representation
concetto: sql.restituisci-righe
livello: base
vedi: supabase.insert, supabase.single

Con `.single()` ottieni un oggetto invece di una lista di un elemento.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data, error } = await supabase
  .from('contatti')
  .insert({ nome: 'Giulia', cognome: 'Amato' })
  .select()
  .single()
console.log(error ?? data.id)
```

## Aggiornare le righe {#update}
sintassi: await supabase.from('tabella').update(valori).eq('colonna', valore)
cosa: Cambia le colonne indicate nelle righe che rispettano il filtro; scrivi sempre un filtro, perché senza `update` toccherebbe tutte le righe.
cerca: update modificare aggiornare cambiare patch righe filtro eq
concetto: dbcodice.aggiorna
livello: base
vedi: supabase.delete, supabase.eq

Un `update` senza filtro viene spesso rifiutato dal server («UPDATE requires a WHERE clause»), ma non contarci. Se nessuna riga corrisponde, o se RLS la nasconde, non c’è errore: aggiungi `.select()` e controlla quante righe tornano.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data } = await supabase
  .from('contatti')
  .update({ citta: 'Torino', preferito: true })
  .eq('email', 'sara@example.com')
  .select()
console.log(`righe aggiornate: ${data?.length}`)
```

## Inserire o aggiornare {#upsert}
sintassi: .upsert(oggetto, { onConflict: 'colonna' })
cosa: Inserisce la riga se non esiste e la aggiorna se la colonna indicata ha già quel valore.
cerca: upsert on conflict merge inserire o aggiornare duplicati unique chiave
concetto: sql.inserisci-o-aggiorna
livello: medio
vedi: supabase.insert, pg.upsert-do-update

La colonna di `onConflict` deve avere un vincolo `UNIQUE` o essere la chiave primaria. Senza `onConflict` si usa la chiave primaria.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { error } = await supabase
  .from('contatti')
  .upsert({ nome: 'Luca', cognome: 'Ferri', email: 'luca@example.com' }, { onConflict: 'email' })
console.log(error?.message ?? 'fatto')
```

## Eliminare le righe {#delete}
sintassi: await supabase.from('tabella').delete().eq('colonna', valore)
cosa: Cancella le righe che rispettano il filtro; come per `update`, scrivi sempre un filtro.
cerca: delete eliminare cancellare rimuovere riga record filtro
concetto: dbcodice.elimina
livello: base
vedi: supabase.update, supabase.rls-policy-delete

Dove il server rifiuta il `delete` senza filtro, per cancellare tutto serve un filtro sempre vero, per esempio `.gte('id', 0)`: lo scopo è evitare errori di distrazione.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { error } = await supabase.from('contatti').delete().eq('id', 8)
console.log(error?.message ?? 'eliminato')
```

## Gestire data ed error {#errore-data}
sintassi: const { data, error } = await …
cosa: Controlla `error` prima di usare `data`: se c’è un errore `data` è `null`.
cerca: error handling gestione errori code message details hint throwOnError try catch
concetto: dbcodice.errore
livello: base
vedi: supabase.select, supabase.throw-on-error

`error.code` contiene il codice PostgreSQL (`23505` per un valore doppio, `42501` per un permesso negato) e `error.message` il testo.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data, error } = await supabase.from('contatti').select('nome')
if (error) {
  console.log(error.code, error.message)
} else {
  console.log(data.length)
}
```

## Far lanciare gli errori {#throw-on-error}
sintassi: .select().throwOnError()
cosa: Con `throwOnError()` un errore diventa un’eccezione, e puoi usare `try/catch` o lasciare che la funzione fallisca.
cerca: eccezioni throw error exception try catch async errore lanciare
livello: medio
vedi: supabase.errore-data

Dopo `throwOnError()` il tipo di `data` non include più `null`.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

try {
  const { data } = await supabase.from('contatti').select('nome').throwOnError()
  console.log(data.length)
} catch (errore) {
  console.log('Richiesta fallita', errore)
}
```

## Ricevere una sola riga {#single}
sintassi: .single()   oppure   .maybeSingle()
cosa: `single()` restituisce un oggetto e dà errore se le righe non sono esattamente una; `maybeSingle()` accetta anche zero righe e restituisce `null`.
cerca: single maybeSingle una riga oggetto singolo per id not found PGRST116
livello: base
vedi: supabase.insert-restituisci, supabase.eq

Usa `maybeSingle()` quando la riga può non esserci, per esempio il profilo di un utente appena registrato.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data: anna } = await supabase.from('contatti').select('nome, email').eq('id', 1).single()
const { data: nessuno } = await supabase.from('contatti').select().eq('id', 9999).maybeSingle()
console.log(anna?.nome, nessuno)
```

## Chiamare una funzione del database {#rpc}
sintassi: await supabase.rpc('nome_funzione', { parametro: valore })
cosa: Esegue una funzione PostgreSQL con nome e parametri, utile per calcoli o scritture che richiedono più passaggi.
cerca: rpc funzione stored procedure plpgsql remote procedure call parametri function
concetto: dbcodice.funzione-personale
livello: medio
vedi: supabase.cli-migrazione, pg.funzione-plpgsql

I nomi degli argomenti dell’oggetto devono coincidere con quelli della funzione SQL. Una funzione `SECURITY DEFINER` ignora RLS: scrivila con cura.

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://tuo-progetto.supabase.co', 'sb_publishable_chiave')

const { data, error } = await supabase.rpc('minuti_totali', { id_contatto: 1 })
console.log(error?.message ?? data)
```
