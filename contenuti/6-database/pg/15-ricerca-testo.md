---
argomento: ricerca-testo
titolo: Ricerca nel testo
intro: Cercare nei testi: ILIKE e regex, poi la ricerca a testo pieno che trova le parole in tutte le loro forme, le ordina e usa un indice.
---

## Trasformare un testo in un tsvector {#ts-vector}
sintassi: to_tsvector('italian', testo)
cosa: Scompone il testo in parole, toglie quelle comuni come «le» e riduce le altre alla radice: «mele» diventa `mel`.
cerca: tsvector full text search lessemi radice stemming parole indicizzare testo italiano
livello: medio
vedi: pg.ts-query

Il numero dopo i due punti è la posizione della parola nel testo.

```sql
SELECT to_tsvector('italian', 'Comprare le mele verdi') AS vettore;
```

```uscita
vettore
'compr':1 'mel':3 'verd':4
```

## Costruire una ricerca con tsquery {#ts-query}
sintassi: to_tsquery('italian', 'mele & verdi')   ·   plainto_tsquery('italian', 'mele verdi')
cosa: `to_tsquery` vuole gli operatori `&` (e), `|` (o), `!` (non); `plainto_tsquery` prende una frase normale e collega le parole con «e».
cerca: tsquery ricerca operatori and or not plainto_tsquery to_tsquery query testo
livello: medio
vedi: pg.ts-websearch

Con `to_tsquery` una frase senza operatori dà errore di sintassi.

```sql
SELECT to_tsquery('italian', 'mele & verdi') AS con_operatori,
       plainto_tsquery('italian', 'mele verdi') AS frase;
```

```uscita
con_operatori  | frase
'mel' & 'verd' | 'mel' & 'verd'
```

## Una ricerca come quella dei motori web {#ts-websearch}
sintassi: websearch_to_tsquery('italian', '"frase esatta" -escludi parola or altra')
cosa: Capisce la sintassi che gli utenti conoscono: virgolette per la frase esatta, `-` per escludere, `or` per l’alternativa. Non dà mai errori di sintassi.
cerca: websearch ricerca utente virgolette escludere or google frase esatta tsquery
livello: medio
da: PostgreSQL 11

È la funzione giusta per una casella di ricerca: accetta qualunque testo digitato.

```sql
SELECT websearch_to_tsquery('italian', '"mela rossa" -pera') AS ricerca;
```

```uscita
ricerca
'mel' <-> 'ross' & !'per'
```

## Cercare con l’operatore @@ {#ts-match}
concetto: sql.ricerca-testo
ex: rp:postgresql/4#3
sintassi: to_tsvector('italian', colonna) @@ tsquery
cosa: `@@` è vero se il testo (tsvector) soddisfa la ricerca (tsquery): «mela» trova anche «mele».
cerca: match @@ cercare parole testo where trovare documenti full text singolare plurale
livello: base
vedi: pg.ts-indice-gin

Senza un indice la ricerca converte il testo di ogni riga a ogni query.

```sql prepara
CREATE TABLE note (id INTEGER PRIMARY KEY, testo TEXT NOT NULL);
INSERT INTO note VALUES
  (1, 'Comprare le mele verdi al mercato'),
  (2, 'Chiamare Marco per la riunione'),
  (3, 'Mela e ancora mela: una mela rossa');
```

```sql
SELECT id FROM note
WHERE to_tsvector('italian', testo) @@ websearch_to_tsquery('italian', 'mela')
ORDER BY id;
```

```uscita
id
1
3
```

## Ordinare per pertinenza con ts_rank {#ts-rank}
sintassi: ts_rank(tsvector, tsquery)
cosa: Assegna a ogni documento un punteggio più alto se contiene più volte i termini cercati: serve a mostrare per primi i risultati migliori.
cerca: ts_rank pertinenza punteggio ordinare risultati rilevanza ranking ts_rank_cd
livello: medio

Il punteggio ha senso solo per confrontare i risultati della stessa ricerca.

```sql prepara
CREATE TABLE note (id INTEGER PRIMARY KEY, testo TEXT NOT NULL);
INSERT INTO note VALUES
  (1, 'Comprare le mele verdi al mercato'),
  (2, 'Chiamare Marco per la riunione'),
  (3, 'Mela e ancora mela: una mela rossa');
```

```sql
SELECT id, round(ts_rank(to_tsvector('italian', testo), q)::numeric, 3) AS punteggio
FROM note, websearch_to_tsquery('italian', 'mela') AS q
WHERE to_tsvector('italian', testo) @@ q
ORDER BY punteggio DESC, id;
```

```uscita
id | punteggio
3  | 0.083
1  | 0.061
```

## Un indice GIN per la ricerca nel testo {#ts-indice-gin}
sintassi: CREATE INDEX nome ON tabella USING gin (to_tsvector('italian', colonna))
cosa: L’indice GIN su `to_tsvector` rende la ricerca veloce anche su milioni di righe; la query deve usare la stessa espressione.
cerca: indice gin tsvector ricerca testo veloce full text performance espressione
livello: avanzato
vedi: pg.ts-colonna, pg.indice-gin-array

Indica sempre la configurazione (`'italian'`): senza, l’espressione non è utilizzabile in un indice.

```sql prepara
CREATE TABLE note (id INTEGER PRIMARY KEY, testo TEXT NOT NULL);
```

```sql
CREATE INDEX note_ricerca_idx ON note
  USING gin (to_tsvector('italian', testo));
SELECT indexdef FROM pg_indexes WHERE indexname = 'note_ricerca_idx';
```

```uscita
indexdef
CREATE INDEX note_ricerca_idx ON public.note USING gin (to_tsvector('italian'::regconfig, testo))
```

## Una colonna tsvector sempre aggiornata {#ts-colonna}
sintassi: ricerca TSVECTOR GENERATED ALWAYS AS (to_tsvector('italian', testo)) STORED
cosa: Una colonna generata tiene il `tsvector` aggiornato da sola a ogni modifica del testo, e si può indicizzare.
cerca: tsvector colonna generata stored ricerca aggiornata automatica indice precalcolato
livello: avanzato
vedi: pg.tipo-generata

Evita di ricalcolare il vettore a ogni ricerca.

```sql prepara
CREATE TABLE note (id INTEGER PRIMARY KEY, testo TEXT NOT NULL);
INSERT INTO note VALUES (1, 'Comprare le mele verdi al mercato'), (2, 'Chiamare Marco per la riunione');
```

```sql
ALTER TABLE note ADD COLUMN ricerca TSVECTOR
  GENERATED ALWAYS AS (to_tsvector('italian', testo)) STORED;
SELECT id FROM note WHERE ricerca @@ to_tsquery('italian', 'riunione');
```

```uscita
id
2
```

## Evidenziare le parole trovate {#ts-headline}
sintassi: ts_headline('italian', testo, tsquery)
cosa: Restituisce il testo con le parole cercate racchiuse tra `<b>` e `</b>`: pronto per mostrare l’estratto dei risultati.
cerca: headline evidenziare estratto snippet parole trovate grassetto risultati ricerca
livello: medio

Con le opzioni `StartSel` e `StopSel` si scelgono i segni attorno alle parole.

```sql prepara
CREATE TABLE note (id INTEGER PRIMARY KEY, testo TEXT NOT NULL);
INSERT INTO note VALUES (1, 'Comprare le mele verdi al mercato');
```

```sql
SELECT ts_headline('italian', testo, websearch_to_tsquery('italian', 'mela')) AS estratto
FROM note WHERE id = 1;
```

```uscita
estratto
Comprare le <b>mele</b> verdi al mercato
```

## Cercare ignorando le maiuscole con ILIKE {#ricerca-ilike}
sintassi: colonna ILIKE 'modello%'
cosa: Come `LIKE`, ma senza distinguere le maiuscole dalle minuscole: `%` sta per «qualsiasi seguito di caratteri».
cerca: ilike like maiuscole minuscole cercare testo parziale case insensitive wildcard
concetto: sql.filtra-testo
livello: base
ex: rp:postgresql/4#1
vedi: sql.where-like, pg.estensione-citext

`ILIKE` è un’aggiunta di PostgreSQL: negli altri database si usa `LOWER(colonna) LIKE …`.

```sql
SELECT nome, cognome FROM contatti
WHERE cognome ILIKE 'c%'
ORDER BY cognome;
```

```uscita
nome  | cognome
Marco | Conti
Elena | Costa
```

## Cercare con un’espressione regolare {#ricerca-regex}
sintassi: colonna ~ 'modello'   ·   colonna ~* 'modello'   ·   colonna !~ 'modello'
cosa: L’operatore `~` confronta il testo con un’espressione regolare; con l’asterisco ignora le maiuscole, con `!` nega.
cerca: regex espressione regolare tilde match pattern cercare testo regexp ricerca avanzata
livello: medio
ex: rp:postgresql/4#2

Le espressioni regolari non usano gli indici normali: per testi grandi serve `pg_trgm`.

```sql
SELECT nome FROM contatti
WHERE nome ~* '^[ag]'
ORDER BY nome;
```

```uscita
nome
Anna
Giulia
```

## Dividere un testo in righe {#testo-dividi-righe}
sintassi: string_to_table(testo, separatore)
cosa: Spezza un testo nei suoi pezzi e restituisce una riga per ognuno: utile per elenchi passati come un unico testo.
cerca: dividere testo split righe separatore csv string_to_table elenco virgola
concetto: testo.dividi
livello: base
ex: rp:postgresql/4#5
vedi: pg.array-testo

Esiste da PostgreSQL 14; prima si usava `unnest(string_to_array(…))`.

```sql
SELECT nome FROM string_to_table('Anna,Marco,Sara', ',') AS nome;
```

```uscita
nome
Anna
Marco
Sara
```

## Scegliere la lingua della ricerca {#ts-configurazioni}
sintassi: SHOW default_text_search_config   ·   to_tsvector('italian', …)
cosa: Ogni configurazione ha il suo dizionario e le sue parole comuni: `italian`, `english`, `simple` (nessuna radice). Elencale da `pg_ts_config`.
cerca: configurazione lingua italian english simple dizionario text search config stopword
livello: medio

Con `simple` non si riconoscono singolari e plurali, ma vale per qualsiasi lingua.

```sql
SELECT cfgname FROM pg_ts_config
WHERE cfgname IN ('italian', 'english', 'simple')
ORDER BY cfgname;
```

```uscita
cfgname
english
italian
simple
```

## Cercare l’inizio di una parola {#ts-prefisso}
sintassi: to_tsquery('italian', 'prefisso:*')
cosa: Con `:*` la ricerca trova tutte le parole che iniziano con il prefisso: serve per l’autocompletamento mentre l’utente scrive.
cerca: prefisso autocompletamento inizia con ricerca parziale suggerimenti tsquery wildcard
livello: avanzato

Il prefisso non viene ridotto alla radice: scrivilo come lo digita l’utente.

```sql prepara
CREATE TABLE note (id INTEGER PRIMARY KEY, testo TEXT NOT NULL);
INSERT INTO note VALUES (1, 'Comprare le mele verdi al mercato'), (2, 'Chiamare Marco per la riunione');
```

```sql
SELECT id FROM note
WHERE to_tsvector('italian', testo) @@ to_tsquery('italian', 'riun:*')
ORDER BY id;
```

```uscita
id
2
```
