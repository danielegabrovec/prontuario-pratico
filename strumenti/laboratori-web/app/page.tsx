import Inventario from '../viste/Inventario'
import {aggiorna} from './azioni'

export const dynamic = 'force-dynamic'

export default async function Pagina() {
  const dati = await aggiorna()
  return <Inventario nome="Next.js" dati={dati} aggiornaAction={aggiorna} pagina />
}
