---
argomento: estensioni
titolo: Estensioni
intro: CREATE EXTENSION e le estensioni più usate: cifratura, accenti, somiglianza fra testi, testi senza maiuscole e statistiche.
---

## Installare un’estensione {#estensione-crea}
sintassi: CREATE EXTENSION [IF NOT EXISTS] nome
cosa: Attiva nel database corrente un pacchetto di funzioni e tipi aggiuntivi. Va fatto una volta per database; `IF NOT EXISTS` evita errori se c’è già.
cerca: extension estensione installare attivare create extension contrib moduli aggiuntivi
livello: base
vedi: pg.estensione-elenco

Serve un ruolo con i permessi giusti: molte estensioni richiedono un superutente.

```sql
CREATE EXTENSION IF NOT EXISTS citext;
SELECT extname FROM pg_extension ORDER BY extname;
```

```uscita
extname
citext
plpgsql
```

## Vedere le estensioni disponibili {#estensione-elenco}
sintassi: SELECT * FROM pg_available_extensions
cosa: La vista elenca le estensioni che il server può installare e quali sono già installate nel database corrente. In `psql` lo stesso con `\dx`.
cerca: estensioni disponibili elenco pg_available_extensions dx installate versione catalogo
livello: base
vedi: pg.estensione-crea

Se un’estensione non compare, il pacchetto `contrib` del sistema non è installato.

```sql
SELECT name, installed_version IS NOT NULL AS installata
FROM pg_available_extensions
WHERE name IN ('citext', 'fuzzystrmatch', 'pgcrypto', 'unaccent')
ORDER BY name;
```

```uscita
name          | installata
citext        | false
fuzzystrmatch | false
pgcrypto      | false
unaccent      | false
```

## Calcolare un hash con pgcrypto {#estensione-pgcrypto-hash}
sintassi: digest(testo, 'sha256')
cosa: `pgcrypto` calcola hash come SHA-256 direttamente nel database; `encode(…, 'hex')` li trasforma in testo leggibile.
cerca: hash sha256 md5 digest pgcrypto impronta checksum encode hex crittografia
livello: medio

Il risultato di `digest` è binario (`bytea`): `encode` lo porta a testo.

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
SELECT encode(digest('ciao', 'sha256'), 'hex') AS impronta;
```

```uscita
impronta
b133a0c0e9bee3be20163d2ad31d6248db292aa6dcb1ee087a2aa50e0fc75ae2
```

## Salvare e verificare una password {#estensione-pgcrypto-password}
sintassi: crypt(password, gen_salt('bf'))   ·   crypt(tentativo, hash) = hash
cosa: `gen_salt('bf')` prepara un sale casuale e `crypt` calcola l’hash bcrypt; per verificare si ricalcola l’hash con quello salvato come sale.
cerca: password hash bcrypt crypt gen_salt pgcrypto verifica login sicurezza salvare
livello: avanzato

Il database non conserva mai la password in chiaro: ogni hash è diverso perché il sale è casuale.

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
SELECT crypt('segreta', h) = h AS corretta
FROM (SELECT crypt('segreta', gen_salt('bf')) AS h) AS x;
```

```uscita
corretta
true
```

## Togliere gli accenti con unaccent {#estensione-unaccent}
sintassi: unaccent(testo)
cosa: Sostituisce le lettere accentate con quelle semplici: utile per ordinamenti, confronti e ricerche che ignorano gli accenti.
cerca: accenti unaccent rimuovere diacritici senza accenti ricerca normalizzare testo
concetto: testo.senza-accenti
livello: medio
vedi: pg.ricetta-senza-accenti

Combinata con un indice su espressione rende veloce la ricerca senza accenti.

```sql
CREATE EXTENSION IF NOT EXISTS unaccent;
SELECT unaccent('perché è così') AS senza;
```

```uscita
senza
perche e cosi
```

## Misurare la somiglianza fra due testi {#trgm-similarity}
sintassi: similarity(a, b)   ·   a % b
cosa: Con `pg_trgm` `similarity` restituisce un numero da 0 a 1 in base alle sequenze di tre lettere in comune; l’operatore `%` è vero se supera la soglia (0.3).
cerca: pg_trgm similarity somiglianza trigrammi fuzzy refuso percento operatore soglia
livello: avanzato
vedi: pg.ricetta-nome-simile

La soglia di `%` si cambia con `SET pg_trgm.similarity_threshold`.

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
SELECT round(similarity('Marco', 'Marko')::numeric, 2) AS somiglianza,
       'Marco' % 'Marko' AS simile;
```

```uscita
somiglianza | simile
0.33        | true
```

## Rendere veloce LIKE con un indice trigrammi {#trgm-indice}
sintassi: CREATE INDEX nome ON tabella USING gin (colonna gin_trgm_ops)
cosa: Un indice GIN sui trigrammi accelera `LIKE '%testo%'`, `ILIKE` e le ricerche per somiglianza, che un normale B-tree non può aiutare.
cerca: like indice trigrammi gin_trgm_ops contiene ilike cerca dentro testo veloce wildcard
livello: avanzato
vedi: pg.indice-gin-array

I trigrammi funzionano meglio con almeno tre caratteri nel testo cercato.

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX contatti_nome_trgm ON contatti USING gin (nome gin_trgm_ops);
SELECT indexdef FROM pg_indexes WHERE indexname = 'contatti_nome_trgm';
```

```uscita
indexdef
CREATE INDEX contatti_nome_trgm ON public.contatti USING gin (nome gin_trgm_ops)
```

## Testi senza distinzione fra maiuscole e minuscole {#estensione-citext}
sintassi: colonna CITEXT
cosa: Il tipo `citext` confronta i testi ignorando le maiuscole: va bene per le email, dove `Anna@Example.com` e `anna@example.com` sono la stessa cosa.
cerca: citext case insensitive maiuscole minuscole email tipo confronto unico lower
livello: base
vedi: pg.indice-espressione

Su una colonna `citext` anche `UNIQUE` ignora le maiuscole.

```sql
CREATE EXTENSION IF NOT EXISTS citext;
SELECT 'Anna@Example.com'::citext = 'anna@example.com'::citext AS uguali;
```

```uscita
uguali
true
```

## Distanza fra parole con fuzzystrmatch {#estensione-levenshtein}
sintassi: levenshtein(a, b)   ·   soundex(testo)
cosa: `levenshtein` conta quante modifiche (aggiunte, tolte, cambiate) separano due parole; `soundex` confronta come suonano, in inglese.
cerca: levenshtein distanza modifiche fuzzystrmatch soundex suono simili refusi correzione
livello: avanzato
vedi: pg.trgm-similarity

Una distanza piccola indica un probabile errore di battitura.

```sql
CREATE EXTENSION IF NOT EXISTS fuzzystrmatch;
SELECT levenshtein('Marco', 'Marko') AS distanza,
       soundex('Marco') = soundex('Marko') AS stesso_suono;
```

```uscita
distanza | stesso_suono
1        | true
```

## Trovare le query più lente con pg_stat_statements {#estensione-stat-statements}
sintassi: SELECT query, calls, mean_exec_time FROM pg_stat_statements
cosa: Registra per ogni tipo di query quante volte è stata eseguita e quanto tempo ha richiesto: il punto di partenza per ottimizzare un database vero.
cerca: pg_stat_statements query lente statistiche tempo medio calls monitoraggio performance
livello: avanzato
prova: doc

Va caricata con `shared_preload_libraries = 'pg_stat_statements'` in `postgresql.conf` e un riavvio del server, prima di `CREATE EXTENSION`.

```sql
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
SELECT query, calls, round(mean_exec_time::numeric, 2) AS ms
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 5;
```
