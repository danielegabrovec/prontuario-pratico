// Estrarre i nomi
export function caso_nome(righe) {
  const nomi = righe.map(p => p.nome)
  return nomi.join(", ")
}

// Selezionare le scorte disponibili
export function caso_filtra(righe) {
  const visibili = righe.filter(p => p.pezzi > 0)
  return String(visibili.length)
}

// Cercare un codice assente
export function caso_cerca(righe) {
  const p = righe.find(p => p.id === 99)
  return p?.nome ?? "assente"
}

// Sommare le quantità
export function caso_somma(righe) {
  const n = righe.reduce((s,p) => s + p.pezzi, 0)
  return String(n)
}

// Individuare una scorta esaurita
export function caso_quale(righe) {
  const manca = p => p.pezzi === 0
  return righe.some(manca) ? "riordina" : "ok"
}

// Verificare tutte le righe
export function caso_tutti(righe) {
  const valido = p => p.pezzi >= 0
  return String(righe.every(valido))
}

// Ordinare senza mutare la sorgente
export function caso_ordina(righe) {
  const nuovi = righe.toSorted((a,b) => a.nome.localeCompare(b.nome,"it"))
  return nuovi[0].nome
}

// Indicizzare per codice
export function caso_indice(righe) {
  const indice = new Map(righe.map(p => [p.id,p]))
  return indice.get(2)?.nome ?? "assente"
}

// Eliminare i codici doppi
export function caso_insieme(righe) {
  const codici = new Set(righe.map(p => p.id))
  codici.add(1)
  return String(codici.size)
}

// Modificare una copia del prodotto
export function caso_copia(righe) {
  const modifica = {pezzi:8}
  const copia = {...righe[0],...modifica}
  return String(copia.pezzi)
}

// Raggruppare per disponibilità
export function caso_gruppi(righe) {
  const gruppi = Object.groupBy(righe,p => p.pezzi ? "ok" : "fine")
  return String(gruppi.fine?.length ?? 0)
}

// Trovare il prezzo massimo
export function caso_massimo(righe) {
  const prezzi = righe.map(p => p.centesimi)
  return String(Math.max(0,...prezzi))
}

// Prendere l’ultimo nome
export function caso_ultimo(righe) {
  const ultimo = lista => lista.at(-1)
  return ultimo(righe)?.nome ?? "assente"
}

// Paginare una lista
export function caso_pagina(righe) {
  const limiti = [1,3]
  return righe.slice(...limiti).map(p=>p.nome).join(", ")
}

// Costruire una tabella di nomi
export function caso_tabella(righe) {
  const nomi = Object.fromEntries(righe.map(p => [p.id,p.nome]))
  return nomi[2]
}

// Appiattire due consegne
export function caso_unisci(righe) {
  const lotti = [righe.slice(0,1),righe.slice(1)]
  return lotti.flatMap(l => l.map(p=>p.nome)).join(" / ")
}

// Attendere più letture
export async function caso_promesse(righe) {
  const leggi = async p => p.nome
  const nomi = await Promise.all(righe.map(leggi))
  return nomi[1]
}

// Gestire una lettura fallita
export async function caso_esiti(righe) {
  const richieste = [Promise.resolve(righe[0]),Promise.reject(new Error("assente"))]
  const esiti = await Promise.allSettled(richieste)
  return esiti.map(r=>r.status==="fulfilled"?r.value.nome:"errore").join(", ")
}

// Serializzare un filtro URL
export function caso_parametri(righe) {
  const parametri = {q:"penna blu",minimo:"2"}
  return new URLSearchParams(parametri).toString()
}

// Sommare importi senza arrotondare
export function caso_centesimi(righe) {
  const importo = p => BigInt(p.pezzi) * BigInt(p.centesimi)
  return String(righe.reduce((s,p) => s + importo(p),0n))
}
