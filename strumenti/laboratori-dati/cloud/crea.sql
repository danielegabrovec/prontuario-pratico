-- Eseguire una sola volta nel progetto locale vuoto.
begin;
create table public.scorte_atlante (
  proprietario uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id integer not null check (id > 0),
  nome text not null check (char_length(btrim(nome)) between 1 and 80),
  pezzi integer not null check (pezzi between 0 and 1000000),
  centesimi integer not null check (centesimi between 0 and 100000000),
  primary key (proprietario,id),
  unique (proprietario,nome)
);

alter table public.scorte_atlante enable row level security;
revoke all on public.scorte_atlante from public, anon, authenticated;
grant select,insert,update,delete on public.scorte_atlante to authenticated;

create policy scorte_proprie on public.scorte_atlante
for all to authenticated
using (proprietario = (select auth.uid()))
with check (proprietario = (select auth.uid()));

create index scorte_atlante_prefisso on public.scorte_atlante
(proprietario,lower(nome) text_pattern_ops);

create function public.preleva_atlante(codice integer, quantita integer)
returns setof public.scorte_atlante
language sql security invoker set search_path = '' as $$
  update public.scorte_atlante
  set pezzi = pezzi - quantita
  where id = codice and quantita > 0 and pezzi >= quantita
    and proprietario = (select auth.uid())
  returning *;
$$;

create function public.totali_atlante()
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'articoli',count(*),'pezzi',coalesce(sum(pezzi),0),
    'centesimi',coalesce(sum(pezzi::bigint * centesimi),0)
  ) from public.scorte_atlante where proprietario = (select auth.uid());
$$;

revoke execute on function public.preleva_atlante(integer,integer) from public, anon;
revoke execute on function public.totali_atlante() from public, anon;
grant execute on function public.preleva_atlante(integer,integer) to authenticated;
grant execute on function public.totali_atlante() to authenticated;
alter publication supabase_realtime add table public.scorte_atlante;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('inventario-atlante','inventario-atlante',false,65536,array['text/plain']);

create policy allegati_propri on storage.objects
for all to authenticated
using (bucket_id = 'inventario-atlante' and
       (storage.foldername(name))[1] = (select auth.uid()::text))
with check (bucket_id = 'inventario-atlante' and
       (storage.foldername(name))[1] = (select auth.uid()::text));
commit;
