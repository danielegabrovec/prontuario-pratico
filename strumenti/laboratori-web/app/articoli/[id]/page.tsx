import Link from 'next/link'
import {notFound} from 'next/navigation'
import {aggiorna} from '../../azioni'
import {euro,valore} from '../../../dominio/inventario.mjs'

type Parametri = {params:Promise<{id:string}>}

export default async function Scheda({params}:Parametri) {
  const {id} = await params
  if (!/^[1-9]\d*$/.test(id)) notFound()
  const elenco = await aggiorna()
  if (!elenco.ok) return <main><p role="alert">Servizio non disponibile.</p><Link href="/">Torna all’elenco</Link></main>
  const p = elenco.righe.find(r => String(r.id) === id)
  if (!p) notFound()
  return <main>
    <p className="sopra">Magazzino / Articolo {p.id}</p>
    <h1>{p.nome}</h1>
    <p>{p.pezzi} pezzi × {euro(p.centesimi)}</p>
    <p>Valore · {euro(valore(p))}</p>
    <Link href="/">Torna all’elenco</Link>
  </main>
}
