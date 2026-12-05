---
catalogo: dbcodice
titolo: Database dal codice
descrizione: Le stesse operazioni sul database della rubrica (connettersi, inserire, leggere, aggiornare, eliminare, transazione, errori) in Node, Python, C#, Java, Go, Rust e C, con driver e ORM.
---

## Scheda

| Voce | Valore |
|---|---|
| Scopo | affiancare, linguaggio per linguaggio, le stesse operazioni su SQLite, PostgreSQL, MariaDB, MongoDB e Redis |
| Server di prova | tabelle `gruppi`, `contatti`, `chiamate` della rubrica; SQLite in memoria o file, PostgreSQL 18, MariaDB 12, MongoDB 8 (database vuoto, nome ricavato dall’URI); Redis solo compilato |
| Librerie consigliate: JavaScript e Python | Node: `node:sqlite`, `pg`, `mysql2`, Drizzle (ORM), `mongodb`, `redis`; Python: `sqlite3`, psycopg 3, SQLAlchemy 2 (Core e ORM), PyMongo, redis-py |
| Librerie consigliate: C# e Java | C#: Microsoft.Data.Sqlite, Npgsql, Dapper, EF Core, MongoDB.Driver, StackExchange.Redis; Java: JDBC con il driver del database, HikariCP, Hibernate/JPA, driver MongoDB, Jedis |
| Librerie consigliate: Go, Rust e C | Go: `database/sql`, pgx, GORM, driver MongoDB v2, go-redis; Rust: rusqlite, sqlx, Diesel, crate `mongodb`; C e C++: API C di SQLite |
| Regola d’oro | i valori passano sempre come parametri, mai incollati nel testo SQL; segnaposto `?` (SQLite, MariaDB), `$1` (PostgreSQL), `@nome` (C#), `%s` (psycopg) |
| Esempi eseguiti o solo compilati | eseguiti: tutti quelli con un server di prova (SQLite, PostgreSQL, MariaDB, MongoDB, H2); solo compilati: i client Redis (redis-py gira su un surrogato in memoria), le prime undici voci di `database/sql` in Go, `migrate` di Drizzle e le transazioni MongoDB (serve un replica set); non provato: Prisma |
| Versione collaudata | Node 24, Python 3.13, .NET 10, Java 25, Go 1.27, Rust 1.100, PostgreSQL 18, MariaDB 12, MongoDB 8, Drizzle 0.45, SQLAlchemy 2, psycopg 3, Npgsql 10, EF Core 10, Hibernate 7, pgx 5, GORM 1, sqlx 0.8, Diesel 2 |

## Fonti

- [Modulo node:sqlite](https://nodejs.org/api/sqlite.html)
- [node-postgres](https://node-postgres.com/)
- [mysql2](https://sidorares.github.io/node-mysql2/docs)
- [Drizzle ORM](https://orm.drizzle.team/docs/overview)
- [Prisma](https://www.prisma.io/docs)
- [Driver MongoDB per Node.js](https://www.mongodb.com/docs/drivers/node/current/)
- [Client Redis per Node.js](https://redis.io/docs/latest/develop/clients/nodejs/)
- [sqlite3 di Python](https://docs.python.org/3/library/sqlite3.html)
- [psycopg 3](https://www.psycopg.org/psycopg3/docs/)
- [SQLAlchemy 2.0](https://docs.sqlalchemy.org/en/20/)
- [PyMongo](https://pymongo.readthedocs.io/)
- [redis-py](https://redis.readthedocs.io/)
- [Microsoft.Data.Sqlite](https://learn.microsoft.com/dotnet/standard/data/sqlite/)
- [Npgsql](https://www.npgsql.org/doc/)
- [Dapper](https://github.com/DapperLib/Dapper)
- [Entity Framework Core](https://learn.microsoft.com/ef/core/)
- [Driver MongoDB per C#](https://www.mongodb.com/docs/drivers/csharp/current/)
- [StackExchange.Redis](https://stackexchange.github.io/StackExchange.Redis/)
- [JDBC](https://docs.oracle.com/en/java/javase/25/docs/api/java.sql/java/sql/package-summary.html)
- [Driver JDBC di PostgreSQL](https://jdbc.postgresql.org/documentation/)
- [HikariCP](https://github.com/brettwooldridge/HikariCP)
- [Hibernate ORM](https://hibernate.org/orm/documentation/)
- [Jakarta Persistence](https://jakarta.ee/specifications/persistence/)
- [Driver MongoDB per Java](https://www.mongodb.com/docs/drivers/java/sync/current/)
- [Jedis](https://redis.io/docs/latest/develop/clients/jedis/)
- [database/sql di Go](https://pkg.go.dev/database/sql)
- [pgx](https://pkg.go.dev/github.com/jackc/pgx/v5)
- [GORM](https://gorm.io/docs/)
- [Driver MongoDB per Go](https://www.mongodb.com/docs/drivers/go/current/)
- [go-redis](https://pkg.go.dev/github.com/redis/go-redis/v9)
- [rusqlite](https://docs.rs/rusqlite/)
- [sqlx](https://docs.rs/sqlx/)
- [Diesel](https://diesel.rs/guides/)
- [Crate mongodb](https://docs.rs/mongodb/)
- [API C di SQLite](https://www.sqlite.org/cintro.html)
