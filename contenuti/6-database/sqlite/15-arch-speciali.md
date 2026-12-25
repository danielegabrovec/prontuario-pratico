---
argomento: arch-speciali
titolo: Atlante dati · Indici e funzioni
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Attivare il registro WAL {#arch-wal}
sintassi: PRAGMA journal_mode
cosa: Imposta WAL nel file SQLite di prova.
cerca: sqlite database wal pragma journal_mode speciali
livello: medio
prova: esegui

Controlla la modalità restituita. Il file di database e i file ausiliari devono essere scrivibili. Usa un backup coerente prima di spostarli.

```sql
PRAGMA journal_mode = WAL;
```

## Abilitare le chiavi esterne {#arch-chiavi}
sintassi: PRAGMA foreign_keys
cosa: Abilita i vincoli a ogni apertura SQLite.
cerca: sqlite database chiavi pragma foreign_keys speciali
livello: medio
prova: esegui

Imposta il pragma prima di iniziare la transazione. La funzione apri_sqlite lo ripete anche nelle nuove sessioni.

```sql
PRAGMA foreign_keys = ON;
```

## Creare una tabella virtuale FTS5 {#arch-fts}
sintassi: fts5
cosa: Definisci un indice di testo con il tokenizer unicode61.
cerca: sqlite database fts fts5 speciali
livello: medio
prova: esegui

Richiede una build di SQLite con FTS5. La tabella è una copia separata da mantenere allineata dopo le modifiche.

```sql
CREATE VIRTUAL TABLE ricerca_atlante USING fts5(nome, tokenize='unicode61');
```

## Caricare i nomi in FTS5 {#arch-popola}
sintassi: INSERT SELECT
cosa: Trasferisci codice e nome nell’indice testuale.
cerca: sqlite database popola insert select speciali
livello: medio
prova: esegui

Fai coincidere rowid con il codice del prodotto. Se il campione viene modificato occorre aggiornare anche questa tabella.

```sql
INSERT INTO ricerca_atlante(rowid, nome) SELECT id, nome FROM atlante_prodotti;
```

## Cercare nel testo per radice {#arch-testo}
sintassi: ricerca testuale
cosa: Cerca la radice pen nel campione.
cerca: sqlite database testo ricerca testuale speciali
livello: medio
prova: esegui

Verifica la sintassi specifica del motore. Una ricerca sul prefisso di una parola può differire dalla ricerca sul prefisso di tutto il campo.

```sql
SELECT rowid, nome FROM ricerca_atlante WHERE ricerca_atlante MATCH 'pen*' ORDER BY rank, rowid;
```

## Leggere il piano di esecuzione {#arch-piano}
sintassi: EXPLAIN
cosa: Esamina come viene cercato il reparto in base alla quantità.
cerca: sqlite database piano explain speciali
livello: medio
prova: esegui

Nel campione piccolo la scansione può costare meno dell’indice. Ripeti il confronto con prove/indice.py su un archivio dedicato.

```sql
EXPLAIN QUERY PLAN SELECT id FROM atlante_prodotti WHERE reparto = 'Scrittura' AND pezzi > 0;
```
