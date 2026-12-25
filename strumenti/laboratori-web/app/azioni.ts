'use server'

import {leggiPorta} from '../server/esterno.mjs'

// Il client non può cambiare la destinazione né inviare credenziali.
export async function aggiorna() {
  try {
    const righe = await leggiPorta(process.env.LETTURA_PORTA ?? '5190')
    return {ok:true as const,righe}
  } catch {
    return {ok:false as const}
  }
}
