import {timingSafeEqual} from 'node:crypto'
import {prodotto, riepilogo} from '../dominio/inventario.mjs'
import {Problema} from './archivio.mjs'

function autorizza(req,chiavi) {
  const ricevuta = Buffer.from(req.headers['x-laboratorio'] ?? '')
  for (const ruolo of ['lettore','gestore']) {
    const chiave = Buffer.from(chiavi[ruolo] ?? '')
    if (chiave.length < 32 || chiave.length !== ricevuta.length) continue
    if (!timingSafeEqual(chiave,ricevuta)) continue
    if (ruolo === 'gestore') return
    throw new Problema(403,'Operazione riservata')
  }
  throw new Problema(401,'Accesso richiesto')
}

async function corpo(req) {
  if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json')
    throw new Problema(415,'Richiesto JSON')
  const parti = []
  let byte = 0
  for await (const parte of req) {
    byte += parte.length
    if (byte > 65536) throw new Problema(413,'Richiesta troppo grande')
    parti.push(parte)
  }
  try { return JSON.parse(Buffer.concat(parti).toString('utf8')) }
  catch { throw new Problema(400,'JSON non valido') }
}

function valida(dato) {
  try { return prodotto(dato) }
  catch (e) { throw new Problema(422,e.message) }
}

export async function rotta(req,url,db,chiavi) {
  const {pathname,searchParams} = url
  const metodo = req.method
  const match = pathname.match(/^\/prodotti\/(\d+)(\/prelievo)?$/)
  const id = Number(match?.[1])
  if (match && !Number.isSafeInteger(id)) throw new Problema(400,'Codice non valido')
  if (metodo === 'GET') {
    if (pathname === '/stato') return [200,{pronto:true}]
    if (pathname === '/riepilogo') return [200,riepilogo(db.elenco())]
    if (match && !match[2]) return [200,db.cerca(id)]
    if (pathname === '/prodotti') {
      const q = (searchParams.get('q') ?? '').trim().toLowerCase()
      const minimo = Number(searchParams.get('minimo') ?? 0)
      if (!Number.isSafeInteger(minimo)) throw new Problema(400,'Soglia non valida')
      return [200,db.elenco(minimo).filter(p => p.nome.toLowerCase().includes(q))]
    }
    throw new Problema(404,'Percorso assente')
  }
  autorizza(req,chiavi)
  if (metodo === 'DELETE' && match && !match[2]) {
    db.elimina(id)
    return [204]
  }
  if (metodo === 'POST' && pathname === '/prodotti') {
    const p = valida(await corpo(req))
    db.inserisci(p)
    return [201,p]
  }
  if (metodo === 'PUT' && match && !match[2]) {
    const p = valida(await corpo(req))
    if (p.id !== id) throw new Problema(400,'Codici diversi')
    db.aggiorna(p)
    return [200,p]
  }
  if (metodo === 'POST' && match?.[2]) {
    const dati = await corpo(req)
    if (!dati || Object.keys(dati).join() !== 'pezzi' || !Number.isSafeInteger(dati.pezzi) || dati.pezzi < 1)
      throw new Problema(422,'Quantità non valida')
    return [200,db.preleva(id,dati.pezzi)]
  }
  if (metodo === 'POST' && pathname === '/importa') {
    const righe = await corpo(req)
    if (!Array.isArray(righe) || !righe.length || righe.length > 100)
      throw new Problema(400,'Inserisci da 1 a 100 prodotti')
    db.importa(righe.map(valida))
    return [201,{inseriti:righe.length}]
  }
  throw new Problema(404,'Percorso assente')
}
