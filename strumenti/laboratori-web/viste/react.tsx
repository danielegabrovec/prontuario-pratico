import {createRoot} from 'react-dom/client'
import {controlla} from '../dominio/inventario.mjs'
import Inventario from './Inventario'

async function richiedi() {
  try {
    const risposta = await fetch('/dati',{signal:AbortSignal.timeout(6000)})
    if (!risposta.ok) throw new Error('Dati assenti')
    return {ok:true as const,righe:controlla(await risposta.json())}
  } catch { return {ok:false as const} }
}

const radice = createRoot(document.getElementById('radice')!)
richiedi().then(dati => {
  radice.render(<Inventario nome="React" dati={dati} aggiornaAction={richiedi} />)
})
