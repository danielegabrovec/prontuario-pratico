---
catalogo: sql
titolo: SQL
descrizione: Il linguaggio standard dei database relazionali, nella parte che funziona uguale su SQLite e PostgreSQL.
---

## Scheda

| Voce | Valore |
|---|---|
| Tipo | linguaggio dichiarativo per database relazionali (standard ISO/IEC 9075) |
| Esecuzione | un comando alla volta, chiuso da `;`, inviato al motore del database |
| Estensione dei file | `.sql` |
| Eseguire un file | `sqlite3 rubrica.db < script.sql` oppure `psql -d rubrica -f script.sql` |
| Motori collaudati | SQLite 3 e PostgreSQL 18: ogni esempio di questo catalogo dà lo stesso risultato in entrambi |
| Convenzione | parole chiave in maiuscolo, nomi di tabelle e colonne in minuscolo |
| Dati degli esempi | la rubrica: tabelle `gruppi`, `contatti` e `chiamate` |

## Fonti

- [SQLite: il linguaggio SQL](https://www.sqlite.org/lang.html)
- [PostgreSQL 18: il linguaggio SQL](https://www.postgresql.org/docs/18/sql.html)
- [PostgreSQL 18: comandi SQL](https://www.postgresql.org/docs/18/sql-commands.html)
