// Formati dei dati: controllo della sola sintassi, dentro questo processo (niente cartelle).
//   json → JSON.parse
//   yaml → pacchetto `yaml` (tutti i documenti separati da ---; gli avvisi in `avvisi`)
//   toml → pacchetto `smol-toml`
//   xml  → buona formazione con fast-xml-parser (XMLValidator), installato in prova-ambiente
// Lo stato è sempre «sintassi», qualunque sia `prova`.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { ambiente, breve, moduliStrumenti } from './comune.mjs'

const versioneDi = (cartella) => { try { return JSON.parse(readFileSync(join(cartella, 'package.json'), 'utf8')).version } catch { return '?' } }
const richiediAmbiente = createRequire(join(ambiente, 'package.json'))
let yaml, toml, xml

const PROVE = {
  json: {
    strumento: () => `JSON.parse (Node ${process.versions.node})`,
    async controlla(t) {
      try { JSON.parse(t); return null } catch (e) { return e.message }
    },
  },
  yaml: {
    strumento: () => `yaml ${versioneDi(join(moduliStrumenti, 'yaml'))}`,
    async controlla(t) {
      yaml ??= await import('yaml')
      const doc = yaml.parseAllDocuments(t, { prettyErrors: true })
      const lista = Array.isArray(doc) ? doc : [doc]
      const errori = lista.flatMap((d) => d.errors ?? [])
      if (errori.length) return errori.map((e) => e.message).join('\n')
      const avvisi = lista.flatMap((d) => d.warnings ?? [])
      return avvisi.length ? { avvisi: avvisi.map((e) => e.message).join('\n') } : null
    },
  },
  toml: {
    strumento: () => `smol-toml ${versioneDi(join(moduliStrumenti, 'smol-toml'))}`,
    async controlla(t) {
      toml ??= await import('smol-toml')
      try { toml.parse(t); return null } catch (e) { return e.message }
    },
  },
  xml: {
    strumento: () => `fast-xml-parser ${versioneDi(join(ambiente, 'node_modules', 'fast-xml-parser'))}`,
    async controlla(t) {
      if (!xml) {
        const m = await import(pathToFileURL(richiediAmbiente.resolve('fast-xml-parser')).href)
        xml = m.XMLValidator ?? m.default?.XMLValidator
      }
      const r = xml.validate(t, { allowBooleanAttributes: true })
      return r === true ? null : `riga ${r.err.line}, colonna ${r.err.col}: ${r.err.msg}`
    },
  },
}

export default {
  nome: 'dati',
  versione: '1',
  async strumento(elementi) {
    return [...new Set((elementi ?? []).map((e) => PROVE[e.lingua]?.strumento()))].filter(Boolean).join(' + ')
  },
  async prova(elementi) {
    const risultati = []
    for (const el of elementi) {
      const t0 = performance.now()
      const p = PROVE[el.lingua]
      let esito
      try {
        const r = await p.controlla(el.testo)
        esito = r === null ? { ok: true } : typeof r === 'object' ? { ok: true, avvisi: breve(r.avvisi) } : { ok: false, errore: breve(r) }
      } catch (e) {
        esito = { ok: false, errore: breve(e.message) }
      }
      risultati.push({ ...esito, livello: 'sintassi', strumento: p.strumento(), ms: performance.now() - t0 })
    }
    return risultati
  },
}
