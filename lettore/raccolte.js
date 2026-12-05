// Le raccolte di voci («Preferiti» e quelle create da chi legge). Funzioni pure: ogni
// operazione restituisce uno stato nuovo, che app.js salva nel localStorage.
//
// Stato: { v: 1, raccolte: [{ id, nome, voci: [idVoce] }] }, la prima è sempre «Preferiti».
// File esportato: { formato: 'prontuario-pratico/raccolte', v: 1, esportato, raccolte }.

export const PREFERITI = 'preferiti'
export const FORMATO = 'prontuario-pratico/raccolte'
const MAX_NOME = 60

const pulisciNome = (n) => String(n ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_NOME)
const pulisciVoci = (voci) => [...new Set((Array.isArray(voci) ? voci : []).filter((x) => typeof x === 'string' && /^[\w.-]{1,80}$/.test(x)))]

export const vuoto = () => ({ v: 1, raccolte: [{ id: PREFERITI, nome: 'Preferiti', voci: [] }] })

export function idDaNome(nome, usati) {
  const base = String(nome).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'raccolta'
  let id = base, n = 2
  while (usati.has(id)) id = `${base}-${n++}`
  return id
}

// Accetta qualsiasi cosa (anche dati rovinati) e restituisce uno stato valido.
export function normalizza(grezzo) {
  let dati = grezzo
  if (typeof dati === 'string') { try { dati = JSON.parse(dati) } catch { dati = null } }
  const elenco = Array.isArray(dati?.raccolte) ? dati.raccolte : Array.isArray(dati) ? [{ id: PREFERITI, nome: 'Preferiti', voci: dati }] : []
  const stato = vuoto()
  const usati = new Set([PREFERITI])
  for (const r of elenco) {
    if (!r || typeof r !== 'object') continue
    if (r.id === PREFERITI) { stato.raccolte[0].voci = pulisciVoci(r.voci); continue }
    const nome = pulisciNome(r.nome)
    if (!nome) continue
    const id = typeof r.id === 'string' && /^[\w-]{1,60}$/.test(r.id) && !usati.has(r.id) ? r.id : idDaNome(nome, usati)
    usati.add(id)
    stato.raccolte.push({ id, nome, voci: pulisciVoci(r.voci) })
  }
  return stato
}

export const trova = (stato, id) => stato.raccolte.find((r) => r.id === id)
export const contiene = (stato, id, voce) => !!trova(stato, id)?.voci.includes(voce)
export const doveSta = (stato, voce) => stato.raccolte.filter((r) => r.voci.includes(voce)).map((r) => r.id)

const cambia = (stato, id, f) => ({ ...stato, raccolte: stato.raccolte.map((r) => (r.id === id ? f(r) : r)) })

export function crea(stato, nome) {
  const n = pulisciNome(nome)
  if (!n) return { stato, id: null }
  const esistente = stato.raccolte.find((r) => r.nome.toLowerCase() === n.toLowerCase())
  if (esistente) return { stato, id: esistente.id }
  const id = idDaNome(n, new Set(stato.raccolte.map((r) => r.id)))
  return { stato: { ...stato, raccolte: [...stato.raccolte, { id, nome: n, voci: [] }] }, id }
}

export function rinomina(stato, id, nome) {
  const n = pulisciNome(nome)
  if (!n || id === PREFERITI) return stato
  return cambia(stato, id, (r) => ({ ...r, nome: n }))
}

export function elimina(stato, id) {
  if (id === PREFERITI) return cambia(stato, id, (r) => ({ ...r, voci: [] }))
  return { ...stato, raccolte: stato.raccolte.filter((r) => r.id !== id) }
}

// Aggiunge la voce se manca, la toglie se c’è. Restituisce anche dove sta ora.
export function alterna(stato, id, voce, presente) {
  const r = trova(stato, id)
  if (!r) return { stato, presente: false }
  const ora = presente ?? !r.voci.includes(voce)
  const nuovo = cambia(stato, id, (x) => ({ ...x, voci: ora ? (x.voci.includes(voce) ? x.voci : [...x.voci, voce]) : x.voci.filter((v) => v !== voce) }))
  return { stato: nuovo, presente: ora }
}

export function esporta(stato, ids, oggi = new Date()) {
  const raccolte = stato.raccolte.filter((r) => !ids || ids.includes(r.id))
  return JSON.stringify({ formato: FORMATO, v: 1, esportato: oggi.toISOString().slice(0, 10), raccolte }, null, 2)
}

export function leggiFile(testo) {
  let dati
  try { dati = JSON.parse(testo) } catch { throw new Error('Il file non è un JSON valido.') }
  if (!dati || (dati.formato && dati.formato !== FORMATO) || !Array.isArray(dati.raccolte)) {
    throw new Error('Il file non contiene raccolte del Prontuario Pratico.')
  }
  return normalizza(dati)
}

// Unisce le raccolte importate a quelle presenti: stesso id o stesso nome → voci unite.
export function unisci(attuale, importato) {
  let stato = { ...attuale, raccolte: attuale.raccolte.map((r) => ({ ...r, voci: [...r.voci] })) }
  let nuove = 0, aggiornate = 0, vociAggiunte = 0
  for (const r of importato.raccolte) {
    const uguale = stato.raccolte.find((x) => x.id === r.id) ?? stato.raccolte.find((x) => x.nome.toLowerCase() === r.nome.toLowerCase())
    if (uguale) {
      const prima = uguale.voci.length
      uguale.voci = [...new Set([...uguale.voci, ...r.voci])]
      if (uguale.voci.length > prima) { aggiornate++; vociAggiunte += uguale.voci.length - prima }
    } else if (r.voci.length || r.id !== PREFERITI) {
      const id = idDaNome(r.id || r.nome, new Set(stato.raccolte.map((x) => x.id)))
      stato.raccolte.push({ id: stato.raccolte.some((x) => x.id === r.id) ? id : r.id, nome: r.nome, voci: [...r.voci] })
      nuove++
      vociAggiunte += r.voci.length
    }
  }
  stato = normalizza(stato)
  return { stato, nuove, aggiornate, vociAggiunte }
}
