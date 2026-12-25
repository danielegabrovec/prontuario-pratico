import {pathToFileURL} from 'node:url'
import {DatabaseSync} from 'node:sqlite'
import pg from 'pg'
import mysql from 'mysql2/promise'
import odbc from 'msnodesqlv8'
import {MongoClient} from 'mongodb'
import {createClient} from 'redis'

const env = process.env
const host = '127.0.0.1'
const port = Number(env.ATLANTE_PORTA)
const database = env.ATLANTE_DB
const user = env.ATLANTE_UTENTE
const password = env.ATLANTE_PASSWORD
type Riga = {nome:string}
type Lettura = (id:number) => Promise<string|undefined>

async function sqlite(id:number) {
  const db = new DatabaseSync(env.ATLANTE_FILE!,{readOnly:true})
  try {
    const r = db.prepare('SELECT nome FROM atlante_prodotti WHERE id=?').get(id)
    return typeof r?.nome === 'string' ? r.nome : undefined
  } finally { db.close() }
}

async function postgres(id:number) {
  const client = new pg.Client({host,port,database,user,password,connectionTimeoutMillis:5000})
  await client.connect()
  try {
    const risultato = await client.query<Riga>('SELECT nome FROM atlante_prodotti WHERE id=$1',[id])
    return risultato.rows[0]?.nome
  } finally { await client.end() }
}

async function mySql(id:number) {
  const db = await mysql.createConnection({host,port,database,user,password,connectTimeout:5000})
  try {
    const [righe] = await db.execute<(mysql.RowDataPacket & Riga)[]>('SELECT nome FROM atlante_prodotti WHERE id=?',[id])
    return righe[0]?.nome
  } finally { await db.end() }
}

async function sqlServer(id:number) {
  const nome = env.ATLANTE_ISTANZA ?? ''
  if (!/^[a-zA-Z0-9_]+$/.test(nome)) throw Error('Istanza non valida')
  const dsn = 'Driver={ODBC Driver 17 for SQL Server};Server=(localdb)\\'+nome+';Database=tempdb;Trusted_Connection=yes;'
  const db = await odbc.promises.open(dsn)
  try {
    const risultato = await db.promises.query('SELECT nome FROM atlante_prodotti WHERE id=?',[id])
    return (risultato.first[0] as Riga | undefined)?.nome
  } finally { await db.promises.close() }
}

async function mongo(id:number) {
  const client = new MongoClient('mongodb://'+host+':'+port,{serverSelectionTimeoutMS:5000})
  try {
    await client.connect()
    const c = client.db(database).collection<Riga & {_id:number}>('prodotti')
    const p = await c.findOne({_id:id},{projection:{nome:1}})
    return p?.nome
  } finally { await client.close() }
}

async function redis(id:number) {
  const client = createClient({socket:{host,port,connectTimeout:5000,reconnectStrategy:false}})
  client.on('error',()=>console.error('Connessione Redis interrotta'))
  await client.connect()
  try {
    return await client.hGet('atlante:'+id,'nome') ?? undefined
  } finally { await client.close() }
}

async function supabase(id:number) {
  const url = new URL('http://127.0.0.1:58421/rest/v1/scorte_atlante')
  url.search = new URLSearchParams({select:'nome',id:'eq.'+id}).toString()
  const r = await fetch(url,{headers:{
    apikey:env.ATLANTE_PUBBLICA!,Authorization:'Bearer '+env.ATLANTE_SESSIONE
  },redirect:'error',signal:AbortSignal.timeout(5000)})
  if (!r.ok) throw Error('Richiesta rifiutata '+r.status)
  const righe:unknown = await r.json()
  return Array.isArray(righe) && typeof righe[0]?.nome==='string' ? righe[0].nome : undefined
}

const operazioni:Record<string,Lettura> = {sqlite,pg:postgres,mysql:mySql,sqlserver:sqlServer,mongo,redis,supabase}
const motore = env.ATLANTE_MOTORE ?? ''
if (!Object.hasOwn(operazioni,motore)) throw Error('Motore sconosciuto')
export const leggi = operazioni[motore]
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(await leggi(2) ?? 'assente')
