import {createServer} from 'node:http'
import {leggi} from './leggi.ts'

// La scelta del motore resta sul server. L'URL contiene solo il codice.
const server = createServer(async (req,res) => {
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Type','application/json; charset=utf-8')
  const percorso = req.url?.match(/^\/prodotti\/([1-9]\d*)$/)
  if (req.method !== 'GET' || !percorso || Number(percorso[1]) > 2147483647) {
    res.writeHead(404).end('null')
    return
  }
  const id = Number(percorso[1])
  try {
    const nome = await leggi(id)
    if (nome === undefined) res.writeHead(404).end('null')
    else res.end(JSON.stringify({id,nome}))
  } catch { res.writeHead(503).end('null') }
})

server.listen(Number(process.env.ATLANTE_HTTP ?? 58531),'127.0.0.1',() => {
  const indirizzo = server.address()
  if (indirizzo && typeof indirizzo !== 'string')
    console.log('http://127.0.0.1:'+indirizzo.port)
})
