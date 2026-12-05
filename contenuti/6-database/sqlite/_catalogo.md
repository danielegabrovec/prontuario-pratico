---
catalogo: sqlite
titolo: SQLite
descrizione: Database completo in un solo file, senza server: lo usano app, browser, telefoni e programmi da riga di comando.
---

## Scheda

| Voce | Valore |
|---|---|
| Che cos’è | libreria che legge e scrive un database in un unico file |
| Estensione dei file | `.db`, `.sqlite` o `.sqlite3` (a SQLite non importa) |
| Programma da riga di comando | `sqlite3 rubrica.db` |
| Tipizzazione | dinamica: il tipo sta nel valore; con `STRICT` diventa rigida |
| Concorrenza | molti lettori, un solo scrittore alla volta; `WAL` per leggere mentre si scrive |
| Incluso nella build di Node | JSON, FTS5 (ricerca a testo pieno), funzioni matematiche |
| Versione collaudata | SQLite 3 (quello di Node 24) |
| Prova degli esempi | `node:sqlite` in memoria, con la rubrica già caricata |

## Fonti

- [Documentazione di SQLite](https://www.sqlite.org/docs.html)
- [Sintassi SQL](https://www.sqlite.org/lang.html)
- [Programma sqlite3](https://www.sqlite.org/cli.html)
- [Istruzioni PRAGMA](https://www.sqlite.org/pragma.html)
- [Funzioni di data e ora](https://www.sqlite.org/lang_datefunc.html)
- [Funzioni JSON](https://www.sqlite.org/json1.html)
- [Ricerca a testo pieno FTS5](https://www.sqlite.org/fts5.html)
- [Tipi di dato](https://www.sqlite.org/datatype3.html)
