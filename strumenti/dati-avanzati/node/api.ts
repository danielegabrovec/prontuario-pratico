import {createServer,type IncomingMessage} from 'node:http'
import {randomUUID,timingSafeEqual} from 'node:crypto'
import {esegui} from './deposito.js'
import {filtra,Errore,type Articolo} from './ricerca.ts'

const segreto=Buffer.from(process.env.ATLANTE_API_KEY??'')
if(segreto.length<32)throw Error('Chiave locale insufficiente')

async function corpo(req:IncomingMessage):Promise<Articolo>{
  const parti:Buffer[]=[]
  let bytes=0
  for await(const b of req) {
    bytes+=b.length
    if(bytes>65536)throw new Errore(413)
    parti.push(b)
  }
  let dati
  try {dati=JSON.parse(Buffer.concat(parti).toString('utf8'))}
  catch {throw new Errore(422)}
  if(!dati||Object.keys(dati).sort().join()!=='centesimi,id,nome,pezzi')throw new Errore(422)
  const {id,pezzi,centesimi}=dati
  const nome=typeof dati.nome==='string'?dati.nome.trim():''
  if(![id,pezzi,centesimi].every(Number.isInteger)||id<1||id>2147483647||pezzi<0||pezzi>1000000||
    centesimi<0||centesimi>100000000||!nome||[...nome].length>80||/\p{Cc}/u.test(nome))throw new Errore(422)
  return {id,nome,pezzi,centesimi,versione:randomUUID().replaceAll('-','')}
}

function versione(req:IncomingMessage){
  const valore=req.headers['if-match']
  if(!valore)throw new Errore(428)
  if(!/^"[a-f0-9]{32}"$/.test(valore))throw new Errore(400)
  return valore.slice(1,-1)
}

const server=createServer({requestTimeout:10000},async (req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Type','application/json; charset=utf-8')
  function invia(stato:number,dati?:Articolo|Articolo[]){
    if(dati&&!Array.isArray(dati))res.setHeader('ETag','"'+dati.versione+'"')
    res.writeHead(stato).end(JSON.stringify(dati))
  }
  try{
    const chiave=Buffer.from(String(req.headers['x-laboratorio']??''))
    if(chiave.length!==segreto.length||!timingSafeEqual(chiave,segreto))throw new Errore(401)
    const url=new URL(req.url??'/','http://127.0.0.1')
    const m=url.pathname.match(/^\/articoli(?:\/([1-9]\d*))?$/)
    if(!m)throw new Errore(404)
    const id=Number(m[1])
    if(req.method==='GET'){
      const righe=await esegui('lista') as Articolo[]
      if(!id)return invia(200,filtra(righe,url.searchParams))
      const trovato=righe.find(p=>p.id===id)
      return trovato?invia(200,trovato):invia(404)
    }
    if(!id && req.method==='POST'){
      const p=await corpo(req)
      return await esegui('crea',p)?invia(201,p):invia(409)
    }
    if(id && req.method==='PUT'){
      const p=await corpo(req)
      if(id!==p.id)throw new Errore(400)
      return await esegui('modifica',p,versione(req))?invia(200,p):invia(412)
    }
    if(id && req.method==='DELETE')
      return invia(await esegui('elimina',{id},versione(req))?204:412)
    invia(405)
  }catch(e){invia(e instanceof Errore?e.stato:503)}
})

server.listen(Number(process.env.ATLANTE_HTTP??58611),'127.0.0.1',()=>{
  const a=server.address()
  if(a&&typeof a!=='string')console.log('http://127.0.0.1:'+a.port)
})
