// Nessun accesso al DOM o alla rete. Importi in centesimi fino alla visualizzazione.
/** @typedef {{id:number, nome:string, pezzi:number, centesimi:number}} Prodotto */
/** @typedef {{testo:string, stato:string, ordine:string}} Filtro */
export const iniziale = {testo:'', stato:'tutti', ordine:'id'}

export function campione() {
  return [
    {id:1, nome:'Quaderno', pezzi:4, centesimi:250},
    {id:2, nome:'Penna', pezzi:2, centesimi:120},
    {id:3, nome:'Gomma', pezzi:0, centesimi:80}
  ]
}

export function prodotto(dato) {
  if (!dato || Object.keys(dato).sort().join() !== 'centesimi,id,nome,pezzi')
    throw new TypeError('Campi del prodotto non validi')
  const {id, pezzi, centesimi} = dato
  const nome = typeof dato.nome === 'string' ? dato.nome.trim() : ''
  if (!Number.isSafeInteger(id) || id < 1) throw new TypeError('Codice non valido')
  if (!nome || [...nome].length > 48 || /\p{Cc}/u.test(nome)) throw new TypeError('Nome non valido')
  if (!Number.isInteger(pezzi) || pezzi < 0 || pezzi > 1_000_000) throw new TypeError('Quantità non valida')
  if (!Number.isInteger(centesimi) || centesimi < 0 || centesimi > 100_000_000)
    throw new TypeError('Prezzo non valido')
  return {id,nome,pezzi,centesimi}
}

/** @returns {Prodotto[]} */
export function controlla(dati) {
  if (!Array.isArray(dati) || dati.length > 5000) throw new TypeError('Elenco non valido')
  const righe = dati.map(prodotto)
  if (new Set(righe.map(p => p.id)).size !== righe.length)
    throw new TypeError('Codice ripetuto')
  return righe
}

export function filtroSicuro(f) {
  return {
    testo: typeof f?.testo === 'string' ? f.testo.slice(0, 80) : '',
    stato: ['tutti','presenti','esauriti'].includes(f?.stato) ? f.stato : 'tutti',
    ordine: ['id','nome','valore'].includes(f?.ordine) ? f.ordine : 'id'
  }
}

/** @param {Prodotto} p */
export const valore = p => BigInt(p.pezzi) * BigInt(p.centesimi)

export function euro(c) {
  const totale = BigInt(c)
  return `${totale / 100n},${String(totale % 100n).padStart(2,'0')} EUR`
}

/** @param {Prodotto[]} righe */
export function riepilogo(righe) {
  const pezzi = righe.reduce((n,p) => n + p.pezzi, 0)
  const importo = righe.reduce((n,p) => n + valore(p), 0n)
  return {articoli:righe.length, pezzi, valore:euro(importo)}
}

/** @param {Prodotto[]} dati @param {Filtro} filtri */
export function seleziona(dati, filtri) {
  const q = filtri.testo.trim().toLocaleLowerCase('it')
  const righe = dati.filter(p => p.nome.toLocaleLowerCase('it').includes(q))
    .filter(p => filtri.stato === 'tutti' || (p.pezzi > 0) === (filtri.stato === 'presenti'))
  if (filtri.ordine === 'nome') return righe.sort((a,b) => a.nome.localeCompare(b.nome,'it'))
  if (filtri.ordine === 'valore')
    return righe.sort((a,b) => Number(valore(b) - valore(a)) || a.id - b.id)
  return righe.sort((a,b) => a.id - b.id)
}
