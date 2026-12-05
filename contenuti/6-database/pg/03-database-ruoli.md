---
argomento: database-ruoli
titolo: Database, ruoli e permessi
intro: Creare database, utenti e schemi e decidere chi può fare che cosa.
---

## Creare un database {#database-crea}
sintassi: CREATE DATABASE nome [ENCODING 'UTF8'] [TEMPLATE modello]
cosa: Crea un database vuoto nel server; con `TEMPLATE template0` parte da zero, senza ereditare le modifiche di `template1`.
cerca: nuovo database create db codifica utf8 template owner
concetto: sql.crea-database
livello: base
vedi: pg.psql-elenca-database

`CREATE DATABASE` non può stare dentro una transazione.

```sql
CREATE DATABASE agenda_prova ENCODING 'UTF8' TEMPLATE template0;
```

## Eliminare un database {#database-elimina}
sintassi: DROP DATABASE [IF EXISTS] nome [WITH (FORCE)]
cosa: Cancella un database e tutti i suoi dati per sempre; non si può eliminare quello a cui si è collegati.
cerca: cancella drop database rimuovere distruggere force connessioni aperte
livello: base

`WITH (FORCE)` chiude le altre connessioni aperte sul database prima di eliminarlo.

```sql prepara
CREATE DATABASE agenda_vecchia TEMPLATE template0;
```

```sql
DROP DATABASE agenda_vecchia;
```

## Creare un ruolo {#ruolo-crea}
sintassi: CREATE ROLE nome [LOGIN | NOLOGIN] [opzioni]
cosa: In PostgreSQL utenti e gruppi sono entrambi «ruoli»: senza `LOGIN` il ruolo serve solo a raccogliere permessi.
cerca: ruolo role gruppo permessi nologin creare utente privilegi
livello: base
vedi: pg.ruolo-gruppo

I ruoli sono validi per tutto il server, non per un solo database.

```sql
CREATE ROLE lettura_rubrica NOLOGIN;
SELECT rolname, rolcanlogin FROM pg_roles WHERE rolname = 'lettura_rubrica';
```

```uscita
rolname         | rolcanlogin
lettura_rubrica | false
```

## Creare un utente che può collegarsi {#utente-crea}
concetto: sql.crea-utente
ex: rp:postgresql/8#1
sintassi: CREATE USER nome WITH PASSWORD 'password'
cosa: `CREATE USER` è `CREATE ROLE` con `LOGIN` già attivo: crea un ruolo che può autenticarsi con una password.
cerca: utente login password account applicazione user creare accesso
livello: base

Non scrivere password vere negli script: passale da un file protetto o da una variabile d’ambiente.

```sql
CREATE USER app_rubrica WITH PASSWORD 'cambiala-subito';
SELECT rolname, rolcanlogin FROM pg_roles WHERE rolname = 'app_rubrica';
```

```uscita
rolname     | rolcanlogin
app_rubrica | true
```

## Dare un permesso su una tabella {#grant-tabella}
concetto: sql.permessi
sintassi: GRANT SELECT, INSERT, UPDATE, DELETE ON tabella TO ruolo
cosa: Concede a un ruolo le operazioni indicate su una tabella; `has_table_privilege` verifica il risultato.
cerca: grant permessi privilegi concedere tabella lettura scrittura accesso
livello: base
vedi: pg.revoke-privilegio

Per usare le tabelle di uno schema serve anche `GRANT USAGE ON SCHEMA nome TO ruolo`.

```sql
CREATE ROLE lettore_contatti;
GRANT SELECT ON contatti TO lettore_contatti;
SELECT has_table_privilege('lettore_contatti', 'contatti', 'SELECT') AS puo_leggere,
       has_table_privilege('lettore_contatti', 'contatti', 'DELETE') AS puo_eliminare;
```

```uscita
puo_leggere | puo_eliminare
true        | false
```

## Togliere un permesso {#revoke-privilegio}
sintassi: REVOKE INSERT ON tabella FROM ruolo
cosa: Toglie a un ruolo i permessi indicati lasciando gli altri; `REVOKE ALL` li toglie tutti.
cerca: revoke togliere revocare permessi privilegi negare accesso ruolo
livello: base

Un permesso ricevuto da un altro ruolo (per esempio `PUBLIC`) resta valido finché non lo togli anche lì.

```sql
CREATE ROLE ospite_contatti;
GRANT SELECT, INSERT ON contatti TO ospite_contatti;
REVOKE INSERT ON contatti FROM ospite_contatti;
SELECT has_table_privilege('ospite_contatti', 'contatti', 'SELECT') AS legge,
       has_table_privilege('ospite_contatti', 'contatti', 'INSERT') AS scrive;
```

```uscita
legge | scrive
true  | false
```

## Dare un ruolo a un altro ruolo {#ruolo-gruppo}
sintassi: GRANT ruolo_gruppo TO ruolo_utente
cosa: Fa ereditare a un utente tutti i permessi di un ruolo «gruppo»: si gestiscono i permessi una volta sola.
cerca: gruppo membro appartenenza ereditare permessi ruolo team membership
livello: medio

I permessi vanno al gruppo; per aggiungere o togliere una persona serve un solo `GRANT` o `REVOKE`.

```sql
CREATE ROLE redattori;
CREATE ROLE sara_login LOGIN;
GRANT SELECT ON contatti TO redattori;
GRANT redattori TO sara_login;
SELECT has_table_privilege('sara_login', 'contatti', 'SELECT') AS legge;
```

```uscita
legge
true
```

## Creare uno schema {#schema-crea}
sintassi: CREATE SCHEMA nome   poi   nome.tabella
cosa: Uno schema è una cartella di tabelle dentro il database: serve a separare gli ambiti e a evitare conflitti di nome.
cerca: schema namespace cartella organizzare tabelle separare qualificato
livello: base
vedi: pg.search-path

Le tabelle create senza schema vanno in `public`.

```sql
CREATE SCHEMA archivio;
CREATE TABLE archivio.contatti_vecchi (id INTEGER, nome TEXT);
INSERT INTO archivio.contatti_vecchi VALUES (1, 'Anna');
SELECT schemaname, tablename FROM pg_tables WHERE schemaname = 'archivio';
```

```uscita
schemaname | tablename
archivio   | contatti_vecchi
```

## Scegliere dove cercare le tabelle {#search-path}
sintassi: SET search_path = schema1, schema2
cosa: `search_path` è l’elenco degli schemi in cui PostgreSQL cerca un nome di tabella scritto senza schema.
cerca: search_path percorso schemi predefinito set show relation does not exist
livello: base

`SHOW search_path` mostra il valore attuale; `ALTER ROLE nome SET search_path = …` lo rende permanente.

```sql
CREATE SCHEMA magazzino;
CREATE TABLE magazzino.articoli (nome TEXT);
INSERT INTO magazzino.articoli VALUES ('penna');
SET search_path = magazzino, public;
SELECT nome FROM articoli;
```

```uscita
nome
penna
```

## Ognuno vede solo le sue righe {#rls-righe-utente}
sintassi: ALTER TABLE t ENABLE ROW LEVEL SECURITY   poi   CREATE POLICY nome ON t USING (condizione)
cosa: Con la sicurezza a livello di riga la regola su chi vede quali righe sta nel database e non nel codice dell’applicazione.
cerca: rls row level security policy sicurezza righe utenti multi tenant create
livello: avanzato
ex: rp:postgresql/8#2
vedi: pg.grant-tabella

Il proprietario della tabella e i superutenti ignorano le policy, a meno di `FORCE ROW LEVEL SECURITY`.

```sql
CREATE TABLE note_utenti (utente TEXT, testo TEXT);
ALTER TABLE note_utenti ENABLE ROW LEVEL SECURITY;
CREATE POLICY solo_mie ON note_utenti USING (utente = current_user);
SELECT policyname, cmd FROM pg_policies WHERE tablename = 'note_utenti';
```

```uscita
policyname | cmd
solo_mie   | ALL
```

## Elencare le tabelle con una query {#tabelle-elenco-sql}
sintassi: SELECT table_name FROM information_schema.tables WHERE table_schema = current_schema()
cosa: La vista standard `information_schema.tables` elenca le tabelle del database: funziona anche dal codice, dove `\dt` non esiste.
cerca: elencare tabelle information_schema catalogo query schema lista tabelle esistenti
livello: base
ex: rp:postgresql/8#3
vedi: pg.psql-elenca-tabelle

`current_schema()` è il primo schema del `search_path`, di solito `public`.

```sql
SELECT table_name FROM information_schema.tables
WHERE table_schema = current_schema()
ORDER BY table_name;
```

```uscita
table_name
chiamate
contatti
gruppi
```

## Permessi automatici sulle tabelle future {#privilegi-predefiniti}
sintassi: ALTER DEFAULT PRIVILEGES IN SCHEMA s GRANT SELECT ON TABLES TO ruolo
cosa: Fa in modo che le tabelle create dopo ricevano da sole i permessi indicati: `GRANT` agisce solo su quelle esistenti.
cerca: default privileges permessi futuro nuove tabelle automatici grant
livello: medio
vedi: pg.grant-tabella

Vale per gli oggetti creati dal ruolo che esegue il comando, o da quello indicato con `FOR ROLE`.

```sql
CREATE ROLE lettore_futuro;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO lettore_futuro;
CREATE TABLE nuova_tabella (x INTEGER);
SELECT has_table_privilege('lettore_futuro', 'nuova_tabella', 'SELECT') AS puo_leggere;
```

```uscita
puo_leggere
true
```
