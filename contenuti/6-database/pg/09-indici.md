---
argomento: indici
titolo: Indici
intro: Gli indici di PostgreSQL: i tipi, le varianti utili e come crearli senza fermare l’applicazione.
---

## Creare un indice B-tree {#indice-btree}
sintassi: CREATE INDEX nome ON tabella (colonna)
cosa: L’indice predefinito, un albero bilanciato: accelera `=`, `<`, `>`, `BETWEEN` e `ORDER BY` sulla colonna.
cerca: indice index btree creare velocizzare ricerca where order by lento
concetto: sql.indice
livello: base
vedi: sql.indice-crea, pg.explain-seq-scan

Chiave primaria e vincoli `UNIQUE` creano già un indice da soli.

```sql
CREATE INDEX contatti_cognome_idx ON contatti (cognome);
SELECT indexdef FROM pg_indexes WHERE indexname = 'contatti_cognome_idx';
```

```uscita
indexdef
CREATE INDEX contatti_cognome_idx ON public.contatti USING btree (cognome)
```

## Indice unico {#indice-unique}
sintassi: CREATE UNIQUE INDEX nome ON tabella (colonna)
cosa: Impedisce due righe con lo stesso valore nella colonna; i valori `NULL` sono ammessi e non contano come uguali.
cerca: unique duplicati indice unico email vincolo duplicate key value violates constraint
livello: base
vedi: sql.vincolo-unique

Con un vincolo `UNIQUE` si ottiene lo stesso effetto e si può usare in `ON CONFLICT`.

```sql
CREATE UNIQUE INDEX contatti_email_uq ON contatti (email);
SELECT indexdef FROM pg_indexes WHERE indexname = 'contatti_email_uq';
```

```uscita
indexdef
CREATE UNIQUE INDEX contatti_email_uq ON public.contatti USING btree (email)
```

## Indice parziale {#indice-parziale}
sintassi: CREATE INDEX nome ON tabella (colonna) WHERE condizione
cosa: Indicizza solo le righe che rispettano la condizione: l’indice è più piccolo e si aggiorna meno.
cerca: indice parziale partial where condizione piccolo filtro righe attive
livello: medio
vedi: sql.indice-parziale

Una query usa l’indice solo se il suo `WHERE` implica la condizione dell’indice.

```sql
CREATE INDEX contatti_preferiti_idx ON contatti (cognome) WHERE preferito;
SELECT indexdef FROM pg_indexes WHERE indexname = 'contatti_preferiti_idx';
```

```uscita
indexdef
CREATE INDEX contatti_preferiti_idx ON public.contatti USING btree (cognome) WHERE preferito
```

## Indice su un’espressione {#indice-espressione}
sintassi: CREATE INDEX nome ON tabella (funzione(colonna))
cosa: Indicizza il risultato di una funzione, per esempio `lower(cognome)`, così la ricerca senza maiuscole usa l’indice.
cerca: indice espressione funzione lower insensibile maiuscole functional index
livello: medio
vedi: pg.estensione-citext

La query deve usare la stessa espressione: `WHERE lower(cognome) = 'conti'`.

```sql
CREATE INDEX contatti_cognome_minuscolo ON contatti (lower(cognome));
SELECT indexdef FROM pg_indexes WHERE indexname = 'contatti_cognome_minuscolo';
```

```uscita
indexdef
CREATE INDEX contatti_cognome_minuscolo ON public.contatti USING btree (lower(cognome))
```

## Indice su più colonne {#indice-multicolonna}
sintassi: CREATE INDEX nome ON tabella (colonna1, colonna2)
cosa: Un solo indice per due colonne: serve alle ricerche sulla prima colonna e su entrambe, non alla sola seconda.
cerca: indice composto multicolonna più colonne ordine colonne prefisso
livello: medio

Metti per prima la colonna filtrata più spesso con l’uguale.

```sql
CREATE INDEX contatti_citta_cognome ON contatti (citta, cognome);
SELECT indexdef FROM pg_indexes WHERE indexname = 'contatti_citta_cognome';
```

```uscita
indexdef
CREATE INDEX contatti_citta_cognome ON public.contatti USING btree (citta, cognome)
```

## Indice GIN per array e testi {#indice-gin-array}
sintassi: CREATE INDEX nome ON tabella USING gin (colonna)
cosa: Un indice GIN indicizza ogni elemento di un array (o di un `jsonb`, o di un testo): rende veloci `@>`, `&&` e la ricerca di una parola.
cerca: gin indice array tag contiene sovrapposti inverted index veloce
livello: medio
vedi: pg.jsonb-indice-gin, pg.array-contiene

Costa tempo a ogni scrittura: usalo dove si legge molto più di quanto si scrive.

```sql prepara
CREATE TABLE articoli (titolo TEXT, tag TEXT[]);
```

```sql
CREATE INDEX articoli_tag_idx ON articoli USING gin (tag);
SELECT indexdef FROM pg_indexes WHERE indexname = 'articoli_tag_idx';
```

```uscita
indexdef
CREATE INDEX articoli_tag_idx ON public.articoli USING gin (tag)
```

## Indice BRIN per tabelle enormi {#indice-brin}
sintassi: CREATE INDEX nome ON tabella USING brin (colonna)
cosa: Indice minuscolo che ricorda i valori minimo e massimo di blocchi di righe: va bene per colonne che crescono con l’inserimento, come una data.
cerca: brin indice piccolo tabella enorme log serie temporale date blocchi
livello: avanzato

Funziona solo se l’ordine fisico delle righe segue l’ordine della colonna.

```sql
CREATE INDEX chiamate_giorno_brin ON chiamate USING brin (giorno);
SELECT indexdef FROM pg_indexes WHERE indexname = 'chiamate_giorno_brin';
```

```uscita
indexdef
CREATE INDEX chiamate_giorno_brin ON public.chiamate USING brin (giorno)
```

## Creare un indice senza bloccare le scritture {#indice-concurrently}
ex: rp:postgresql/7#2
sintassi: CREATE INDEX CONCURRENTLY nome ON tabella (colonna)
cosa: Costruisce l’indice mentre l’applicazione continua a scrivere sulla tabella: più lento, ma niente blocchi.
cerca: concurrently produzione senza fermare lock online indice grande non blocca
livello: medio
vedi: pg.indice-reindex

Non può stare in una transazione; se fallisce lascia un indice `INVALID` da eliminare e rifare.

```sql
CREATE INDEX CONCURRENTLY chiamate_contatto_idx ON chiamate (contatto_id);
```

## Indice con colonne in più: INCLUDE {#indice-include}
sintassi: CREATE INDEX nome ON tabella (chiave) INCLUDE (colonna_extra)
cosa: Aggiunge all’indice colonne che non servono a cercare ma solo a rispondere: la query può leggere tutto dall’indice, senza toccare la tabella.
cerca: include covering index only scan colonne extra copertura veloce
livello: avanzato
vedi: pg.explain-seq-scan

Le colonne `INCLUDE` non contano per l’ordinamento né per l’unicità.

```sql
CREATE INDEX chiamate_contatto_minuti ON chiamate (contatto_id) INCLUDE (minuti);
SELECT indexdef FROM pg_indexes WHERE indexname = 'chiamate_contatto_minuti';
```

```uscita
indexdef
CREATE INDEX chiamate_contatto_minuti ON public.chiamate USING btree (contatto_id) INCLUDE (minuti)
```

## Elencare gli indici di una tabella {#indice-elenco}
sintassi: SELECT indexname, indexdef FROM pg_indexes WHERE tablename = 'tabella'
cosa: La vista di sistema `pg_indexes` elenca gli indici con la loro definizione: in `psql` lo stesso con `\d tabella`.
cerca: elencare indici esistenti pg_indexes catalogo mostrare lista index
livello: base
vedi: pg.psql-descrivi-tabella

La chiave primaria compare come indice `nome_pkey`.

```sql
SELECT indexname FROM pg_indexes
WHERE tablename = 'contatti'
ORDER BY indexname;
```

```uscita
indexname
contatti_pkey
```

## Eliminare un indice {#indice-elimina}
sintassi: DROP INDEX [IF EXISTS] nome
cosa: Cancella un indice: i dati della tabella non cambiano. Utile per togliere indici mai usati.
cerca: eliminare indice drop cancellare togliere rimuovere index inutile
livello: base
vedi: sql.indice-elimina

Per non bloccare le scritture usa `DROP INDEX CONCURRENTLY`.

```sql prepara
CREATE INDEX contatti_vecchio_idx ON contatti (telefono);
```

```sql
DROP INDEX contatti_vecchio_idx;
```

## Ricostruire un indice con REINDEX {#indice-reindex}
sintassi: REINDEX TABLE tabella   ·   REINDEX INDEX CONCURRENTLY nome
cosa: Ricrea un indice da zero: serve se si è gonfiato o danneggiato; con `CONCURRENTLY` lo fa senza bloccare le scritture.
cerca: reindex ricostruire indice gonfio corrotto manutenzione bloat
livello: medio
vedi: pg.indice-concurrently

`REINDEX … CONCURRENTLY` non si può usare dentro una transazione.

```sql
REINDEX TABLE contatti;
```
