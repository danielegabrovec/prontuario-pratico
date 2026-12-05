// Server di database per gli esempi di TUTTI i linguaggi (ondata 7, catalogo dbcodice e simili).
//
// Convenzione per gli autori: l'esempio legge la stringa di connessione da una variabile
// d'ambiente; se il codice (esempio o blocchi `prepara`) nomina una di queste variabili, il
// programma di prova avvia il server e la imposta nel processo dell'esempio:
//
//   PostgreSQL 18 (cluster usa e getta, utente postgres senza password, rubrica già caricata)
//     DATABASE_URL          postgresql://postgres@127.0.0.1:PORTA/lavoro_N
//     PGHOST PGPORT PGUSER PGDATABASE
//     PG_SQLALCHEMY_URL     postgresql+psycopg://postgres@127.0.0.1:PORTA/lavoro_N
//     PG_JDBC_URL           jdbc:postgresql://127.0.0.1:PORTA/lavoro_N?user=postgres
//     PG_ADO                Host=127.0.0.1;Port=PORTA;Username=postgres;Database=lavoro_N   (Npgsql)
//   MariaDB 12 (root senza password, rubrica già caricata con lo schema MySQL)
//     MARIADB_HOST MARIADB_PORT MARIADB_USER MARIADB_DATABASE
//     MARIADB_URL           mysql://root@127.0.0.1:PORTA/lavoro_N
//     MARIADB_SQLALCHEMY_URL mysql+pymysql://root@127.0.0.1:PORTA/lavoro_N
//     MARIADB_JDBC_URL      jdbc:mariadb://127.0.0.1:PORTA/lavoro_N?user=root
//     MARIADB_ADO           Server=127.0.0.1;Port=PORTA;User ID=root;Database=lavoro_N   (MySqlConnector)
//     MARIADB_GO_DSN        root@tcp(127.0.0.1:PORTA)/lavoro_N?parseTime=true
//   MongoDB 8 (mongod ufficiale, senza autenticazione, database vuoto e nuovo a ogni esempio)
//     MONGODB_URI           mongodb://127.0.0.1:PORTA/lavoro_N
//   SQLite: nessuna variabile. Un esempio che nomina `rubrica.sqlite` trova nella sua cartella un file
//     SQLite con la rubrica già caricata (in Rust anche `"rubrica.db"`: vedi rubricaSeServe).
//   Redis: nessun server (in Python si usa fakeredis; con gli altri client l'esempio si compila).
//
// I server partono una sola volta per giro di prove e si fermano in chiudiDatabase().
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { creaFileRubrica } from './rubrica.mjs'

export const VARIABILI = {
  postgres: /\b(DATABASE_URL|PGHOST|PGPORT|PGUSER|PGDATABASE|PG_SQLALCHEMY_URL|PG_JDBC_URL|PG_ADO)\b/,
  mariadb: /\b(MARIADB_(?:HOST|PORT|USER|DATABASE|URL|SQLALCHEMY_URL|JDBC_URL|ADO|GO_DSN))\b/,
  mongo: /\bMONGODB_URI\b/,
}


// → { postgres, mariadb, mongo } (booleani): quali server servono a questo codice
export function serviziDi(testo, { extraPostgres = false } = {}) {
  const t = String(testo ?? '')
  return { postgres: extraPostgres || VARIABILI.postgres.test(t), mariadb: VARIABILI.mariadb.test(t), mongo: VARIABILI.mongo.test(t) }
}

let usati = { postgres: false, mariadb: false, mongo: false }

// Avvia i server richiesti e restituisce { env, rilascia } (o null se non ne serve nessuno).
// `extraPostgres`: l'adattatore sa già (per l'import di `pg` o di psycopg) che serve PostgreSQL.
export async function prendiDatabase(testo, { extraPostgres = false } = {}) {
  const serve = serviziDi(testo, { extraPostgres })
  if (!serve.postgres && !serve.mariadb && !serve.mongo) return null
  const env = {}, rilasci = []
  if (serve.postgres) {
    const postgres = await import('./postgres.mjs')
    usati.postgres = true
    const db = await postgres.prendi()
    Object.assign(env, db.env, {
      PG_SQLALCHEMY_URL: `postgresql+psycopg://postgres@127.0.0.1:${db.porta}/${db.nome}`,
      PG_JDBC_URL: `jdbc:postgresql://127.0.0.1:${db.porta}/${db.nome}?user=postgres`,
      PG_ADO: `Host=127.0.0.1;Port=${db.porta};Username=postgres;Database=${db.nome}`,
    })
    rilasci.push(db.rilascia)
  }
  if (serve.mariadb) {
    const mariadb = await import('./mariadb.mjs')
    usati.mariadb = true
    const db = await mariadb.prendi()
    Object.assign(env, {
      MARIADB_HOST: '127.0.0.1', MARIADB_PORT: String(db.porta), MARIADB_USER: 'root', MARIADB_DATABASE: db.nome,
      MARIADB_URL: `mysql://root@127.0.0.1:${db.porta}/${db.nome}`,
      MARIADB_SQLALCHEMY_URL: `mysql+pymysql://root@127.0.0.1:${db.porta}/${db.nome}`,
      MARIADB_JDBC_URL: `jdbc:mariadb://127.0.0.1:${db.porta}/${db.nome}?user=root`,
      MARIADB_ADO: `Server=127.0.0.1;Port=${db.porta};User ID=root;Database=${db.nome}`,
      MARIADB_GO_DSN: `root@tcp(127.0.0.1:${db.porta})/${db.nome}?parseTime=true`,
    })
    rilasci.push(db.rilascia)
  }
  if (serve.mongo) {
    const mongod = await import('./mongod.mjs')
    usati.mongo = true
    const db = await mongod.prendi()
    env.MONGODB_URI = db.url
    rilasci.push(db.rilascia)
  }
  return { env, rilascia: () => rilasci.forEach((r) => r()) }
}

export async function chiudiDatabase() {
  const u = usati
  usati = { postgres: false, mariadb: false, mongo: false }
  if (u.postgres) await (await import('./postgres.mjs')).ferma()
  if (u.mariadb) await (await import('./mariadb.mjs')).ferma()
  if (u.mongo) await (await import('./mongod.mjs')).ferma()
}

// File SQLite con la rubrica già caricata (schema e dati di registro/dataset.md), creato nella
// cartella dell'esempio se il codice lo nomina e non lo crea lui:
//   `rubrica.sqlite`  in TUTTI i linguaggi (convenzione dell'ondata 7);
//   `"rubrica.db"`    solo in Rust (convenzione precedente: vale se il nome è tra virgolette, e
//                     negli altri linguaggi `rubrica.db` è un file che l'esempio crea da sé:
//                     EF Core, per esempio, vi crea la sua tabella `Contatti`).
// Se l'esempio crea la tabella `contatti` o un blocco `prepara` ha già messo il file, non si tocca.
export async function rubricaSeServe(cartella, testo, { rubricaDb = false } = {}) {
  const crea = async (nome) => {
    const file = join(cartella, nome)
    if (!existsSync(file) && !/CREATE TABLE (IF NOT EXISTS )?contatti\b/i.test(testo)) await creaFileRubrica(file)
  }
  if (/rubrica\.sqlite/.test(testo)) await crea('rubrica.sqlite')
  if (rubricaDb && /"rubrica\.db"/.test(testo)) await crea('rubrica.db')
}
