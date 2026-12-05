---
catalogo: dbcodice
titolo: Database dal codice
descrizione: Le stesse operazioni sul database della rubrica (connettersi, inserire, leggere, aggiornare, eliminare, transazione, errori) in Node, Python, C#, Java, Go, Rust e C.
---

## Scheda

| Voce | Valore |
|---|---|
| Scopo | affiancare, linguaggio per linguaggio, le stesse operazioni sul database |
| Operazioni coperte | connettersi, creare la tabella, inserire con parametri, leggere tutto, leggere per id, aggiornare, eliminare, transazione, errori, chiudere |
| Database usato negli esempi | tabella `contatti` della rubrica; SQLite in memoria dove non serve un server |
| Regola d’oro | i valori passano sempre come parametri, mai incollati nel testo SQL |
| Segnaposto | `?` in SQLite e MariaDB, `$1` in PostgreSQL, `@nome` in C#, `%s` in psycopg |
| Esempi eseguiti | `node:sqlite`, `pg` e psycopg (PostgreSQL 18), `sqlite3` di Python, Microsoft.Data.Sqlite, rusqlite, SQLite in C e C++ |
| Esempi solo compilati o fermi | compilati con i tipi: mysql2 (MariaDB), Drizzle, JDBC, Go; fermi: Prisma, i cui tipi nascono solo con `prisma generate` |
| Versione collaudata | Node 24, Python 3.13, .NET 10, Java 25, Go 1.27, Rust 1.100, PostgreSQL 18, MariaDB 12, psycopg 3, rusqlite 0.32, Drizzle 0.45 |

## Fonti

- [Modulo node:sqlite](https://nodejs.org/api/sqlite.html)
- [node-postgres](https://node-postgres.com/)
- [mysql2](https://sidorares.github.io/node-mysql2/docs)
- [Drizzle ORM](https://orm.drizzle.team/docs/overview)
- [Prisma](https://www.prisma.io/docs)
- [sqlite3 di Python](https://docs.python.org/3/library/sqlite3.html)
- [psycopg 3](https://www.psycopg.org/psycopg3/docs/)
- [Microsoft.Data.Sqlite](https://learn.microsoft.com/dotnet/standard/data/sqlite/)
- [Entity Framework Core](https://learn.microsoft.com/ef/core/)
- [JDBC](https://docs.oracle.com/en/java/javase/25/docs/api/java.sql/java/sql/package-summary.html)
- [database/sql di Go](https://pkg.go.dev/database/sql)
- [rusqlite](https://docs.rs/rusqlite/)
- [API C di SQLite](https://www.sqlite.org/cintro.html)
