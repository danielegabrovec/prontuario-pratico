// Caricato con `node --import` dagli adattatori js e ts: gli esempi girano in una cartella
// temporanea senza node_modules, quindi un import «nudo» (`import pg from 'pg'`) che non si
// trova viene cercato in strumenti/prova-ambiente/node_modules e poi in strumenti/node_modules.
import { registerHooks } from 'node:module'

const qui = new URL('./qui.mjs', import.meta.url).href // da qui la ricerca risale fino a strumenti/

registerHooks({
  resolve(specificatore, contesto, prossimo) {
    try {
      return prossimo(specificatore, contesto)
    } catch (e) {
      const nudo = !/^(\.|\/|[a-z][a-z0-9+.-]*:)/i.test(specificatore)
      if (!nudo || (e?.code !== 'ERR_MODULE_NOT_FOUND' && e?.code !== 'MODULE_NOT_FOUND')) throw e
      return prossimo(specificatore, { ...contesto, parentURL: qui })
    }
  },
})
