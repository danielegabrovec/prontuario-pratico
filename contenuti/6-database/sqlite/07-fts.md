---
argomento: fts
titolo: Ricerca a testo pieno (FTS5)
intro: FTS5 è una tabella virtuale che indicizza le parole: cerca in modo veloce anche in migliaia di testi.
---

## Creare una tabella FTS5 {#fts5-crea}
sintassi: CREATE VIRTUAL TABLE nome USING fts5(colonna, …)
cosa: Crea una tabella speciale in cui tutte le colonne sono testo e vengono indicizzate parola per parola.
cerca: fts5 virtual table full text indice creare ricerca testuale appunti
livello: base
vedi: sqlite.fts5-match, sqlite.pragma-compile-options
ex: rp:sqlite/4#4

Le colonne non hanno tipo né vincoli. Con `UNINDEXED` dopo il nome una colonna si conserva ma non si cerca.

```sql
CREATE VIRTUAL TABLE appunti USING fts5(titolo, testo);
INSERT INTO appunti (titolo, testo) VALUES
  ('Spesa', 'comprare il pane e il latte'),
  ('Idee', 'pane fatto in casa con lievito');
SELECT rowid, titolo FROM appunti ORDER BY rowid;
```

```uscita
rowid | titolo
1     | Spesa
2     | Idee
```

## Cercare una o più parole {#fts5-match}
sintassi: SELECT … FROM tabella WHERE tabella MATCH 'parola altra'
cosa: `MATCH` trova le righe che contengono tutte le parole indicate, in qualsiasi ordine e posizione; maiuscole e minuscole sono uguali.
cerca: match cercare parole and ricerca testo query fts
livello: base
vedi: sqlite.fts5-operatori, sqlite.fts5-frase

Il nome a sinistra di `MATCH` è quello della tabella, non di una colonna.

```sql prepara
CREATE VIRTUAL TABLE appunti USING fts5(titolo, testo);
INSERT INTO appunti (titolo, testo) VALUES
  ('Spesa', 'comprare il pane e il latte'),
  ('Telefonate', 'chiamare Anna per la cena'),
  ('Idee', 'pane fatto in casa con lievito');
```

```sql
SELECT titolo FROM appunti
WHERE appunti MATCH 'latte PANE'
ORDER BY rowid;
```

```uscita
titolo
Spesa
```

## OR, NOT e raggruppamenti {#fts5-operatori}
sintassi: 'a OR b' · 'a NOT b' · '(a OR b) c'
cosa: Gli operatori vanno in maiuscolo: `AND` è implicito tra due parole, `OR` ne accetta una delle due, `NOT` esclude le righe con la parola.
cerca: operatori and or not parentesi esclusione fts match booleano
livello: medio
vedi: sqlite.fts5-match

Scritto in minuscolo, `not` diventa una parola da cercare.

```sql prepara
CREATE VIRTUAL TABLE appunti USING fts5(titolo, testo);
INSERT INTO appunti (titolo, testo) VALUES
  ('Spesa', 'comprare il pane e il latte'),
  ('Telefonate', 'chiamare Anna per la cena'),
  ('Idee', 'pane fatto in casa con lievito');
```

```sql
SELECT titolo FROM appunti
WHERE appunti MATCH 'pane NOT latte'
ORDER BY rowid;
```

```uscita
titolo
Idee
```

## Cercare una frase {#fts5-frase}
sintassi: MATCH '"parola altra"'
cosa: Le virgolette doppie dentro il testo cercato impongono che le parole siano vicine e nell’ordine scritto; `NEAR(a b, 2)` ammette fino a due parole in mezzo.
cerca: frase phrase virgolette vicine near adiacenti ordine parole
livello: medio
vedi: sqlite.fts5-match

Il testo cercato è tra apici, la frase tra virgolette doppie dentro di esso.

```sql prepara
CREATE VIRTUAL TABLE appunti USING fts5(titolo, testo);
INSERT INTO appunti (titolo, testo) VALUES
  ('Spesa', 'comprare il pane e il latte'),
  ('Telefonate', 'chiamare Anna per la cena'),
  ('Idee', 'pane fatto in casa con lievito');
```

```sql
SELECT titolo FROM appunti
WHERE appunti MATCH '"pane fatto"'
ORDER BY rowid;
```

```uscita
titolo
Idee
```

## Cercare per prefisso {#fts5-prefisso}
sintassi: MATCH 'inizio*'
cosa: L’asterisco dopo l’inizio di una parola trova tutte le parole che cominciano così: ideale per la ricerca mentre si scrive.
cerca: prefisso autocompletamento wildcard asterisco inizia con suggerimenti
livello: medio
vedi: sqlite.fts5-match

L’asterisco va attaccato alla parola, senza spazi.

```sql prepara
CREATE VIRTUAL TABLE appunti USING fts5(titolo, testo);
INSERT INTO appunti (titolo, testo) VALUES
  ('Spesa', 'comprare il pane e il latte'),
  ('Telefonate', 'chiamare Anna per la cena'),
  ('Idee', 'pane fatto in casa con lievito');
```

```sql
SELECT titolo FROM appunti
WHERE appunti MATCH 'chia*'
ORDER BY rowid;
```

```uscita
titolo
Telefonate
```

## Cercare in una sola colonna {#fts5-colonna}
sintassi: MATCH 'colonna : parola'
cosa: Un filtro di colonna limita la ricerca a quella colonna: qui la parola deve stare nel titolo, non nel testo.
cerca: colonna filtro campo titolo solo in column match fts
livello: medio
vedi: sqlite.fts5-match

```sql prepara
CREATE VIRTUAL TABLE appunti USING fts5(titolo, testo);
INSERT INTO appunti VALUES ('Pane', 'comprare il latte'),
  ('Telefonate', 'chiamare Anna per il pane');
```

```sql
SELECT titolo FROM appunti
WHERE appunti MATCH 'titolo : pane'
ORDER BY rowid;
```

```uscita
titolo
Pane
```

## Ordinare per pertinenza {#fts5-ordina}
sintassi: ORDER BY rank · ORDER BY bm25(tabella, peso1, peso2)
cosa: `rank` ordina con la formula BM25, dal più pertinente; con `bm25()` puoi dare un peso a ogni colonna, qui il titolo vale dieci volte il testo.
cerca: rank bm25 pertinenza relevance punteggio ordinamento peso
livello: avanzato
vedi: sqlite.fts5-evidenzia, sqlite.ricerca-testo-pieno

I punteggi di `bm25()` sono negativi: più è basso il numero, più la riga è pertinente, quindi l’ordine crescente è quello giusto.

```sql prepara
CREATE VIRTUAL TABLE appunti USING fts5(titolo, testo);
INSERT INTO appunti VALUES ('Telefonate', 'chiamare Anna per il pane'),
  ('Pane', 'comprare il latte');
```

```sql
SELECT titolo FROM appunti
WHERE appunti MATCH 'pane'
ORDER BY bm25(appunti, 10.0, 1.0);
```

```uscita
titolo
Pane
Telefonate
```

## Evidenziare i risultati {#fts5-evidenzia}
sintassi: highlight(tabella, colonna, apertura, chiusura) · snippet(tabella, colonna, apertura, chiusura, ellissi, parole)
cosa: `highlight` restituisce il testo con le parole trovate racchiuse tra i segni scelti; `snippet` ne ritaglia un estratto breve.
cerca: highlight snippet evidenziare estratto risultati marcare parole trovate
livello: medio
vedi: sqlite.fts5-ordina

La colonna si indica con la posizione, a partire da 0: qui 1 è `testo`.

```sql prepara
CREATE VIRTUAL TABLE appunti USING fts5(titolo, testo);
INSERT INTO appunti VALUES ('Spesa', 'comprare il pane e il latte'),
  ('Telefonate', 'chiamare Anna per la cena');
```

```sql
SELECT highlight(appunti, 1, '[', ']') AS evidenziato,
  snippet(appunti, 1, '[', ']', '…', 3) AS estratto
FROM appunti
WHERE appunti MATCH 'anna';
```

```uscita
evidenziato                 | estratto
chiamare [Anna] per la cena | chiamare [Anna] per…
```

## Indicizzare una tabella che esiste già {#fts5-contenuto-esterno}
sintassi: fts5(colonna, …, content='tabella', content_rowid='id')
cosa: Con `content=` l’indice FTS5 non copia i testi: li legge dalla tabella originale; il comando `rebuild` lo costruisce.
cerca: external content contenuto esterno indice rebuild sincronizzare tabella esistente
livello: avanzato
vedi: sqlite.trigger-after-insert

Quando la tabella originale cambia, l’indice va aggiornato con dei trigger oppure con un nuovo `rebuild`.

```sql
CREATE VIRTUAL TABLE rubrica_fts USING fts5(
  nome, cognome, content='contatti', content_rowid='id');
INSERT INTO rubrica_fts (rubrica_fts) VALUES ('rebuild');
SELECT rowid, nome, cognome FROM rubrica_fts
WHERE rubrica_fts MATCH 'conti'
ORDER BY rowid;
```

```uscita
rowid | nome  | cognome
2     | Marco | Conti
```

## Cercare ignorando gli accenti {#fts5-accenti}
sintassi: tokenize = 'unicode61 remove_diacritics 2'
cosa: Il tokenizer predefinito ignora già gli accenti: cercando `caffe` si trova «caffè». L’opzione `remove_diacritics 0` li rende significativi.
cerca: accenti diacritici tokenizer unicode61 caffè perché maiuscole italiano
livello: medio
vedi: sqlite.fts5-trigram

```sql
CREATE VIRTUAL TABLE bar USING fts5(testo);
INSERT INTO bar (testo) VALUES ('un caffè al bar'), ('tè freddo');
SELECT testo FROM bar
WHERE bar MATCH 'caffe' ORDER BY rowid;
```

```uscita
testo
un caffè al bar
```

## Cercare dentro le parole {#fts5-trigram}
sintassi: fts5(colonna, tokenize = 'trigram')
cosa: Il tokenizer `trigram` indicizza ogni gruppo di tre lettere: trova un pezzo di parola in qualsiasi posizione e accelera anche `LIKE`.
cerca: trigram sottostringa contiene substring like parziale dentro parola
livello: avanzato
da: SQLite 3.34
vedi: sqlite.fts5-prefisso

Servono almeno tre caratteri: con meno non trova niente.

```sql
CREATE VIRTUAL TABLE bar USING fts5(testo, tokenize = 'trigram');
INSERT INTO bar (testo) VALUES ('un caffè al bar'), ('cappuccino');
SELECT testo FROM bar
WHERE bar MATCH 'ppu' ORDER BY rowid;
```

```uscita
testo
cappuccino
```
