---
argomento: crud-revisione
titolo: Dati · Revisione e proprietà
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Separare ruolo di accesso e ruolo dati {#crud-ruoli}
sintassi: NOINHERIT
cosa: Il processo PostgREST dispone di un ruolo di accesso dedicato.
cerca: supabase sql crud schema ruoli noinherit revisione
livello: medio
prova: esegui

Il ruolo applicativo si attiva con la sessione sintetica del test.

```sql
begin;
create role utente_atlante nologin;
create role accesso_atlante login noinherit;
grant utente_atlante to accesso_atlante;
create schema magazzino;
grant usage on schema magazzino to utente_atlante;
```

## Distinguere codici uguali tra utenti {#crud-proprietario}
sintassi: primary key
cosa: Combina codice e proprietario nella chiave.
cerca: supabase sql crud schema proprietario primary key revisione
livello: medio
prova: esegui

Il proprietario predefinito proviene dal soggetto del token verificato dalla Data API.

```sql
create table magazzino.articoli(
  proprietario uuid not null default ((current_setting('request.jwt.claims',true)::jsonb->>'sub')::uuid),
  id integer not null check(id>0),
  nome varchar(80) not null,
  pezzi integer not null check(pezzi between 0 and 1000000),
  centesimi integer not null check(centesimi between 0 and 100000000),
  versione varchar(32) not null,
  primary key(proprietario,id)
);
```

## Applicare RLS anche agli aggiornamenti {#crud-policy}
sintassi: WITH CHECK
cosa: La regola filtra le righe e limita il proprietario dopo la scrittura.
cerca: supabase sql crud schema policy with check revisione
livello: medio
prova: esegui

Il collaudo usa due identità sintetiche e controlla anche il rifiuto della chiamata anonima.

```sql
alter table magazzino.articoli enable row level security;
revoke all on magazzino.articoli from public;
grant select,insert,update,delete on magazzino.articoli to utente_atlante;
create policy solo_proprietario on magazzino.articoli
for all to utente_atlante
using (proprietario=(select (current_setting('request.jwt.claims',true)::jsonb->>'sub')::uuid))
with check (proprietario=(select (current_setting('request.jwt.claims',true)::jsonb->>'sub')::uuid));
```
