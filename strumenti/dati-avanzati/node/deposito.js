import {DatabaseSync} from 'node:sqlite'
import pg from 'pg'
import mysql from 'mysql2/promise'
import odbc from 'msnodesqlv8'
import {MongoClient} from 'mongodb'
import {createClient} from 'redis'

const env = process.env
const motore = env.ATLANTE_MOTORE ?? 'sqlite'
const host = '127.0.0.1', port = Number(env.ATLANTE_PORTA)
const config = {host,port,database:env.ATLANTE_DB,user:env.ATLANTE_UTENTE,password:env.ATLANTE_PASSWORD}
const campi = 'id,nome,pezzi,centesimi,versione'

function comando(op,p,attesa) {
  switch (op) {
    case 'lista': return ['SELECT '+campi+' FROM articoli ORDER BY id',[]]
    case 'crea': return ['INSERT INTO articoli ('+campi+') VALUES (?,?,?,?,?)',
      [p.id,p.nome,p.pezzi,p.centesimi,p.versione]]
    case 'modifica': return ['UPDATE articoli SET nome=?,pezzi=?,centesimi=?,versione=? WHERE id=? AND versione=?',
      [p.nome,p.pezzi,p.centesimi,p.versione,p.id,attesa]]
    case 'elimina': return ['DELETE FROM articoli WHERE id=? AND versione=?',[p.id,attesa]]
    default: throw Error('Comando non previsto')
  }
}

async function sql(op,p,attesa) {
  const [query,valori] = comando(op,p,attesa)
  if (motore === 'sqlite') {
    const db = new DatabaseSync(env.ATLANTE_FILE,{timeout:5000})
    try {
      const q = db.prepare(query)
      return op==='lista' ? q.all() : q.run(...valori).changes===1
    } finally { db.close() }
  }
  if (motore === 'pg') {
    const db = new pg.Client({...config,connectionTimeoutMillis:5000})
    await db.connect()
    try {
      let n=0
      const r = await db.query(query.replace(/\?/g,()=>'$'+(++n)),valori)
      return op==='lista' ? r.rows : r.rowCount===1
    } finally { await db.end() }
  }
  if (motore === 'mysql') {
    const db = await mysql.createConnection({...config,connectTimeout:5000})
    try {
      const [r] = await db.execute(query,valori)
      return op==='lista' ? r : r.affectedRows===1
    } finally { await db.end() }
  }
  if (motore!=='sqlserver'|| !/^\w+$/.test(env.ATLANTE_ISTANZA??'')) throw Error('Motore non previsto')
  const dsn='Driver={ODBC Driver 17 for SQL Server};Server=(localdb)\\'+env.ATLANTE_ISTANZA+';Database=tempdb;Trusted_Connection=yes;'
  const db = await odbc.promises.open(dsn)
  try {
    const testo=op==='lista'?query:'SET NOCOUNT ON; '+query+'; SELECT @@ROWCOUNT AS n'
    const r=await db.promises.query(testo,valori)
    return op==='lista'?r.first:r.first[0].n===1
  } finally { await db.promises.close() }
}

async function documenti(op,p,attesa) {
  const cli=new MongoClient('mongodb://'+host+':'+port,{serverSelectionTimeoutMS:5000})
  try {
    const c=cli.db(env.ATLANTE_DB).collection('articoli')
    if(op==='lista')return await c.find({},{projection:{_id:0}}).toArray()
    if(op==='crea')return (await c.insertOne({...p,_id:p.id})).acknowledged
    const filtro={_id:p.id,versione:attesa}
    if(op==='modifica')return (await c.replaceOne(filtro,p)).matchedCount===1
    return (await c.deleteOne(filtro)).deletedCount===1
  } finally {await cli.close()}
}

async function cache(op,p,attesa) {
  const cli=createClient({socket:{host,port,reconnectStrategy:false,connectTimeout:5000}})
  cli.on('error',()=>console.error('Connessione Redis interrotta'))
  await cli.connect()
  const chiave='inventario:v2'
  try {
    if(op==='lista')return (await cli.hVals(chiave)).map(x=>JSON.parse(x))
    const id=String(p.id), json=JSON.stringify(p)
    if(op==='crea')return Boolean(await cli.hSetNX(chiave,id,json))
    const script=`local r=redis.call('HGET',KEYS[1],ARGV[1])
      if not r or cjson.decode(r).versione~=ARGV[2] then return 0 end
      if ARGV[3]=='elimina' then return redis.call('HDEL',KEYS[1],ARGV[1]) end
      redis.call('HSET',KEYS[1],ARGV[1],ARGV[4]); return 1`
    return await cli.eval(script,{keys:[chiave],arguments:[id,attesa,op,json]})===1
  } finally {await cli.close()}
}

async function remoto(op,p,attesa) {
  const url=new URL('http://127.0.0.1:'+port+'/articoli')
  if(op==='lista')url.searchParams.set('select',campi)
  if(op==='modifica'||op==='elimina'){
    url.searchParams.set('id','eq.'+p.id)
    url.searchParams.set('versione','eq.'+attesa)
  }
  const r=await fetch(url,{
    method:{lista:'GET',crea:'POST',modifica:'PATCH',elimina:'DELETE'}[op],
    headers:{Authorization:'Bearer '+env.ATLANTE_SESSIONE,Prefer:'return=representation','Content-Type':'application/json'},
    body:op==='crea'||op==='modifica'?JSON.stringify(p):undefined,
    redirect:'error',signal:AbortSignal.timeout(5000)
  })
  if(r.status===409&&op==='crea')return false
  if(!r.ok)throw Error('Richiesta Data API rifiutata')
  const righe=await r.json()
  return op==='lista'?righe:righe.length===1
}

export async function esegui(op,p={},attesa='') {
  if(!['lista','crea','modifica','elimina'].includes(op))throw Error('Operazione sconosciuta')
  const funzione={mongo:documenti,redis:cache,supabase:remoto}[motore]??sql
  try {return await funzione(op,p,attesa)}
  catch(e) {
    const codice=e.errcode??e.errno??e.number??e.code
    if(op==='crea'&&[1555,2067,1062,2601,2627,11000,'23505'].includes(codice))return false
    throw e
  }
}
