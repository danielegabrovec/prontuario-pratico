import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {once} from 'node:events'

// Solo file noti e rotte di questo laboratorio. La chiave rimane nel processo Node.
export async function interfaccia(servizio,chiave,nome){
  const file=new Map([['/',['index.html','text/html']],['/app.js',['app.js','text/javascript']],
                      ['/stile.css',['stile.css','text/css']]])
  const server=createServer(async (req,res)=>{
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',"default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
    const rifiuta=stato=>{res.writeHead(stato);res.end()}
    try{
      if(req.headers.host!==host || req.headers.origin && req.headers.origin!==url)return rifiuta(403)
      if(req.method==='GET' && file.has(req.url)){
        const [percorso,tipo]=file.get(req.url)
        res.setHeader('Content-Type',tipo+'; charset=utf-8')
        return res.end(readFileSync(new URL(percorso,import.meta.url),'utf8').replace('__SERVIZIO__',nome))
      }
      if(req.headers['x-vista']!=='scorte'||!/^\/articoli(?:\/\d+)?(?:\?[^#]*)?$/.test(req.url))return rifiuta(403)
      if(!['GET','POST','PUT','DELETE'].includes(req.method))return rifiuta(405)
      const headers={'X-Laboratorio':chiave,'Content-Type':'application/json'}
      if(req.headers['if-match'])headers['If-Match']=req.headers['if-match']
      const parti=[]
      let n=0
      for await(const pezzo of req){
        n+=pezzo.length
        if(n>16384)return rifiuta(413)
        parti.push(pezzo)
      }
      const r=await fetch(servizio.url+req.url,{method:req.method,headers,redirect:'error',
        body:n?Buffer.concat(parti):undefined,signal:AbortSignal.timeout(8000)})
      if(r.headers.has('etag'))res.setHeader('ETag',r.headers.get('etag'))
      res.setHeader('Content-Type','application/json; charset=utf-8')
      const dati=r.ok?await r.text():JSON.stringify({errore:r.status})
      res.writeHead(r.status)
      res.end(dati)
    }catch{rifiuta(502)}
  })
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const host='127.0.0.1:'+server.address().port
  const url='http://'+host
  return {url,chiudi:()=>new Promise(ok=>{server.close(ok);server.closeAllConnections()})}
}
