import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {apri, Problema} from './archivio.mjs'
import {rotta} from './rotte.mjs'
import {leggiPorta} from './esterno.mjs'
import {pathToFileURL} from 'node:url'

const risorse = new Map([
  ['/', ['index.html','text/html']],
  ['/react', ['react.html','text/html']],
  ['/stile.css', ['stile.css','text/css']],
  ['/vista.js', ['vista.js','text/javascript']],
  ['/react.js', ['react.js','text/javascript']]
])

export function creaServer(file,chiavi={},portaEsterna) {
  const db = apri(file)
  const server = createServer({requestTimeout:10000},async (req,res) => {
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',"default-src 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'")
    res.setHeader('Content-Type','application/json; charset=utf-8')
    try {
      const origine = 'http://127.0.0.1:' + req.socket.localPort
      if (req.headers.host !== new URL(origine).host) throw new Problema(400,'Host non valido')
      const url = new URL(req.url,origine)
      if (url.origin !== new URL(origine).origin) throw new Problema(400,'Origine non valida')
      const asset = risorse.get(url.pathname)
      if (req.method === 'GET' && asset) {
        const contenuto = await readFile(new URL('../dist/'+asset[0],import.meta.url))
        res.setHeader('Content-Type',asset[1]+'; charset=utf-8')
        return res.end(contenuto)
      }
      if (req.method === 'GET' && url.pathname === '/dati') {
        const dati = portaEsterna ? await leggiPorta(portaEsterna) : db.elenco()
        return res.end(JSON.stringify(dati))
      }
      const [stato,dati] = await rotta(req,url,db,chiavi)
      res.statusCode = stato
      res.end(JSON.stringify(dati))
    } catch (e) {
      const duplicato = e.errcode === 1555 || e.errcode === 2067
      res.statusCode = e instanceof Problema ? e.stato : duplicato ? 409 : 500
      const errore = e instanceof Problema ? e.message :
        duplicato ? 'Codice o nome già presente' : 'Servizio non disponibile'
      res.end(JSON.stringify({errore}))
    }
  })
  server.once('close',db.chiudi)
  return server
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {Porta,Chiavi__lettore,Chiavi__gestore,LETTURA_PORTA} = process.env
  const server = creaServer('magazzino-web.sqlite',{lettore:Chiavi__lettore,gestore:Chiavi__gestore},LETTURA_PORTA)
  server.listen(Number(Porta ?? 5190),'127.0.0.1',() => {
    console.log('Magazzino locale http://127.0.0.1:'+server.address().port)
  })
  process.once('SIGINT',() => server.close())
}
