---
argomento: arch-regole
titolo: Atlante dati · Schema, RPC e policy
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Creare una tabella con proprietario {#arch-crea}
sintassi: auth.uid
cosa: Usa la coppia proprietario e codice come chiave.
cerca: supabase database crea auth uid regole
livello: medio
prova: esegui

Due utenti possono usare lo stesso codice senza condividere la riga. L’identità è derivata dalla sessione.

```sql
create table public.scorte_atlante (
  proprietario uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id integer not null check (id > 0),
  nome text not null check (char_length(btrim(nome)) between 1 and 80),
  pezzi integer not null check (pezzi between 0 and 1000000),
  centesimi integer not null check (centesimi between 0 and 100000000),
  primary key (proprietario,id),
  unique (proprietario,nome)
);
```

## Separare privilegi SQL e accesso alle righe {#arch-grant}
sintassi: GRANT
cosa: Abilita RLS e limita le operazioni al ruolo autenticato.
cerca: supabase database grant regole
livello: medio
prova: esegui

Il privilegio concede l’operazione sulla tabella. La policy stabilisce quali righe possono essere coinvolte.

```sql
alter table public.scorte_atlante enable row level security;
revoke all on public.scorte_atlante from public, anon, authenticated;
grant select,insert,update,delete on public.scorte_atlante to authenticated;
```

## Impedire il cambio di proprietario {#arch-rls}
sintassi: WITH CHECK
cosa: Controlla sia la riga iniziale sia il valore scritto.
cerca: supabase database rls with check regole
livello: medio
prova: esegui

USING limita le righe visibili. WITH CHECK impedisce di trasferire una riga al secondo utente.

```sql
create policy scorte_proprie on public.scorte_atlante
for all to authenticated
using (proprietario = (select auth.uid()))
with check (proprietario = (select auth.uid()));
```

## Indicizzare proprietario e nome {#arch-indice}
sintassi: text_pattern_ops
cosa: Crea un indice composto sulla chiave normalizzata.
cerca: supabase database indice text_pattern_ops regole
livello: medio
prova: esegui

Verifica il piano prima di attribuire vantaggi all’indice. Un predicato differente o un piccolo campione può indurre una scansione.

```sql
create index scorte_atlante_prefisso on public.scorte_atlante
(proprietario,lower(nome) text_pattern_ops);
```

## Prelevare con una funzione RPC {#arch-preleva}
sintassi: security invoker
cosa: Controlla quantità e proprietario nella stessa UPDATE.
cerca: supabase database preleva security invoker regole
livello: medio
prova: esegui

La funzione non eleva i privilegi. Un risultato vuoto non distingue fra codice assente, riga non visibile e quantità insufficiente.

```sql
create function public.preleva_atlante(codice integer, quantita integer)
returns setof public.scorte_atlante
language sql security invoker set search_path = '' as $$
  update public.scorte_atlante
  set pezzi = pezzi - quantita
  where id = codice and quantita > 0 and pezzi >= quantita
    and proprietario = (select auth.uid())
  returning *;
$$;
```

## Calcolare il totale per utente {#arch-totale}
sintassi: jsonb_build_object
cosa: Aggrega le sole righe del proprietario corrente.
cerca: supabase database totale jsonb_build_object regole
livello: medio
prova: esegui

La conversione a bigint precede il prodotto. COALESCE evita un totale nullo per un utente senza prodotti.

```sql
create function public.totali_atlante()
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'articoli',count(*),'pezzi',coalesce(sum(pezzi),0),
    'centesimi',coalesce(sum(pezzi::bigint * centesimi),0)
  ) from public.scorte_atlante where proprietario = (select auth.uid());
$$;
```

## Limitare l’esecuzione delle funzioni {#arch-permessi}
sintassi: REVOKE EXECUTE
cosa: Rimuovi l’accesso implicito del ruolo pubblico.
cerca: supabase database permessi revoke execute regole
livello: medio
prova: esegui

Concedi l’esecuzione solo al ruolo autenticato. Le funzioni applicano anche la regola per proprietario.

```sql
revoke execute on function public.preleva_atlante(integer,integer) from public, anon;
revoke execute on function public.totali_atlante() from public, anon;
grant execute on function public.preleva_atlante(integer,integer) to authenticated;
grant execute on function public.totali_atlante() to authenticated;
```

## Cercare un prefisso senza wildcard {#arch-prefisso}
sintassi: starts_with
cosa: Confronta l’inizio della stringa senza interpretare i caratteri SQL.
cerca: supabase database prefisso starts_with regole
livello: medio
prova: esegui

La funzione restituisce al massimo cinquanta righe. Applica anche i file permessi.sql e concedi.sql prima dell’uso.

```sql
create function public.prefisso_atlante(termine text)
returns table(id integer, nome text)
language sql stable security invoker set search_path = '' as $$
  select s.id, s.nome from public.scorte_atlante s
  where s.proprietario = (select auth.uid())
    and starts_with(lower(s.nome), lower(termine))
  order by s.id limit 50
$$;
```

## Creare un bucket privato {#arch-bucket}
sintassi: storage.buckets
cosa: Imposta tipo ammesso e dimensione massima per gli allegati.
cerca: supabase database bucket storage buckets regole
livello: medio
prova: esegui

Il bucket contiene solo file di testo del laboratorio. Una dimensione limitata non sostituisce la convalida dei contenuti.

```sql
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('inventario-atlante','inventario-atlante',false,65536,array['text/plain']);
```

## Proteggere la cartella degli allegati {#arch-cartelle}
sintassi: storage.foldername
cosa: Confronta la prima cartella con l’identificativo autenticato.
cerca: supabase database cartelle storage foldername regole
livello: medio
prova: esegui

Applica la stessa condizione in lettura e in scrittura. Il nome della cartella da solo non autorizza il download.

```sql
create policy allegati_propri on storage.objects
for all to authenticated
using (bucket_id = 'inventario-atlante' and
       (storage.foldername(name))[1] = (select auth.uid()::text))
with check (bucket_id = 'inventario-atlante' and
       (storage.foldername(name))[1] = (select auth.uid()::text));
```
