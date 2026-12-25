import {controlla} from '../dominio/inventario.mjs'

// Il browser non può scegliere un URL arbitrario. La porta viene configurata all’avvio.
export async function leggiPorta(porta) {
  const n = Number(porta)
  if (!Number.isInteger(n) || n < 1 || n > 65535) throw new RangeError('Porta non valida')
  const risposta = await fetch(`http://127.0.0.1:${n}/prodotti`,{
    redirect:'error', signal:AbortSignal.timeout(5000), cache:'no-store'
  })
  if (!risposta.ok || !risposta.body) throw new Error('Servizio non disponibile')
  const parti = []
  let byte = 0
  for await (const parte of risposta.body) {
    byte += parte.length
    if (byte > 1024 * 1024) throw new Error('Elenco troppo grande')
    parti.push(parte)
  }
  return controlla(JSON.parse(Buffer.concat(parti).toString('utf8')))
}
