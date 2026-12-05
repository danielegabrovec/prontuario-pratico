// Esegue gli esempi di JavaScript nel browser e raccoglie ciò che stampano (da React Pratico).
// Solo per gli esempi `js` già eseguiti dalla prova del libro, senza import, DOM o rete.

export function mostra(v, dentro = false, visti = []) {
  if (typeof v === 'string') return dentro ? `'${v}'` : v
  if (typeof v === 'function') return `[Function: ${v.name || 'anonima'}]`
  if (typeof v === 'bigint') return `${v}n`
  if (v === null || typeof v !== 'object') return Object.is(v, -0) ? '-0' : String(v)
  if (visti.includes(v)) return '[Circular]'
  const oltre = [...visti, v]
  const tipo = Object.prototype.toString.call(v).slice(8, -1)
  if (tipo === 'Date') return Number.isNaN(v.getTime()) ? 'Invalid Date' : v.toISOString()
  if (tipo === 'RegExp') return String(v)
  if (tipo === 'Promise') return 'Promise { <pending> }'
  if (tipo === 'Error' || v instanceof Error) return `${v.name}: ${v.message}`
  if (Array.isArray(v)) return v.length ? `[ ${Array.from(v, (x) => mostra(x, true, oltre)).join(', ')} ]` : '[]'
  if (tipo === 'Map') return `Map(${v.size}) { ${[...v].map(([k, x]) => `${mostra(k, true, oltre)} => ${mostra(x, true, oltre)}`).join(', ')} }`
  if (tipo === 'Set') return `Set(${v.size}) { ${[...v].map((x) => mostra(x, true, oltre)).join(', ')} }`
  const voci = Object.entries(v).map(([k, x]) => `${/^[\w$]+$/.test(k) ? k : `'${k}'`}: ${mostra(x, true, oltre)}`)
  return voci.length ? `{ ${voci.join(', ')} }` : '{}'
}

// Un esempio si può provare qui se è JavaScript «puro»: niente moduli, pagina, file o rete.
export const provabile = (lingua, codice) =>
  lingua === 'js' && !/\b(?:import|require|process|document|window|localStorage|sessionStorage|fetch|navigator|Worker|indexedDB|alert|prompt)\b/.test(codice)

export async function esegui(codice, { attesaMassima = 4000 } = {}) {
  const righe = []
  const scrivi = (...valori) => righe.push(valori.map((v) => mostra(v)).join(' '))
  const finta = { log: scrivi, error: scrivi, warn: scrivi, info: scrivi, table: scrivi }
  const attese = new Set()
  let avvisa = () => {}
  const finita = (id) => { if (attese.delete(id) && !attese.size) avvisa() }
  const setTimeoutContato = (f, ms = 0, ...a) => {
    const id = setTimeout(() => {
      try { f(...a) } catch (e) { scrivi(`${e.name}: ${e.message}`) }
      setTimeout(finita, 0, id)
    }, ms)
    attese.add(id)
    return id
  }
  const clearTimeoutContato = (id) => { clearTimeout(id); finita(id) }
  try {
    const AsyncFunction = (async () => {}).constructor
    await new AsyncFunction('console', 'setTimeout', 'clearTimeout', codice)(finta, setTimeoutContato, clearTimeoutContato)
  } catch (e) {
    righe.push(`${e?.name ?? 'Errore'}: ${e?.message ?? e}`)
  }
  if (attese.size) await Promise.race([new Promise((r) => { avvisa = r }), new Promise((r) => setTimeout(r, attesaMassima))])
  return righe.join('\n')
}
