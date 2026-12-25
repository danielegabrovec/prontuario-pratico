-- Schema dedicato sul PostgreSQL locale di Supabase. Nessuna utenza reale.
begin;
create role utente_atlante nologin;
create role accesso_atlante login noinherit;
grant utente_atlante to accesso_atlante;
create schema magazzino;
grant usage on schema magazzino to utente_atlante;

create table magazzino.articoli(
  proprietario uuid not null default ((current_setting('request.jwt.claims',true)::jsonb->>'sub')::uuid),
  id integer not null check(id>0),
  nome varchar(80) not null,
  pezzi integer not null check(pezzi between 0 and 1000000),
  centesimi integer not null check(centesimi between 0 and 100000000),
  versione varchar(32) not null,
  primary key(proprietario,id)
);

alter table magazzino.articoli enable row level security;
revoke all on magazzino.articoli from public;
grant select,insert,update,delete on magazzino.articoli to utente_atlante;
create policy solo_proprietario on magazzino.articoli
for all to utente_atlante
using (proprietario=(select (current_setting('request.jwt.claims',true)::jsonb->>'sub')::uuid))
with check (proprietario=(select (current_setting('request.jwt.claims',true)::jsonb->>'sub')::uuid));
commit;
