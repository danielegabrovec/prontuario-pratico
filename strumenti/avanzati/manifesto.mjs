import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {libro} from '../schede.mjs'

export const base=join(libro,'strumenti','dati-avanzati')
const inclusi=[
  '.gitignore',
  'LEGGIMI.md',
  'AVVIO.md',
  'cpp/CMakeLists.txt',
  'cpp/archivio.cpp',
  'cpp/documenti.cpp',
  'cpp/http.cpp',
  'cpp/main.cpp',
  'csharp/Deposito.cs',
  'csharp/Deposito.csproj',
  'csharp/Program.cs',
  'csharp/ProvaEf.cs',
  'csharp/Ricerca.cs',
  'csharp/packages.lock.json',
  'node/api.ts',
  'node/crud.ts',
  'node/deposito.js',
  'node/ricerca.ts',
  'orm/diesel/Cargo.lock',
  'orm/diesel/Cargo.toml',
  'orm/diesel/src/main.rs',
  'orm/drizzle.ts',
  'orm/javascript.mjs',
  'orm/prisma.ts',
  'orm/prisma/schema.prisma',
  'orm/sqlalchemy_demo.py',
  'package-lock.json',
  'package.json',
  'prove/temporanei.mjs',
  'prove/data-api.mjs',
  'prove/archivio.mjs',
  'prove/avvio.mjs',
  'prove/contratto.mjs',
  'prove/esegui.mjs',
  'prove/manutenzione.py',
  'prove/misura.py',
  'prove/orm.mjs',
  'prove/percorso.mjs',
  'python/api.py',
  'python/campione.py',
  'python/connessioni.py',
  'python/copie_server.py',
  'python/deposito.py',
  'python/manutenzione.py',
  'python/portabile.py',
  'python/requirements.in',
  'python/requirements.txt',
  'python/ricerche.py',
  'rust/Cargo.lock',
  'rust/Cargo.toml',
  'rust/src/altri.rs',
  'rust/src/esercizio.rs',
  'rust/src/main.rs',
  'rust/src/odbc.rs',
  'rust/src/ricerca.rs',
  'rust/src/sql.rs',
  'schema/01-base.sql',
  'schema/02-versioni.sql',
  'schema/postgrest.sql',
  'tsconfig.json'
]
export function sorgenti(dir=base){
  return new Map(inclusi.map(n=>[n,readFileSync(join(dir,n),'utf8').replaceAll('\r\n','\n')]))
}
export function firma(dir=base){
  const hash=createHash('sha256')
  for(const [nome,testo] of sorgenti(dir))if(!nome.endsWith('.md'))hash.update(nome).update(testo)
  return hash.digest('hex')
}
