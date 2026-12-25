import type {Prodotto} from '../viste/Inventario'

// Estrarre i nomi
export function caso_nome(righe: Prodotto[]) {
  const nomi: string[] = righe.map(p => p.nome)
  return nomi.join(", ")
}

// Selezionare le scorte disponibili
export function caso_filtra(righe: Prodotto[]) {
  const visibili: Prodotto[] = righe.filter(p => p.pezzi > 0)
  return String(visibili.length)
}

// Cercare un codice assente
export function caso_cerca(righe: Prodotto[]) {
  const p: Prodotto | undefined = righe.find(p => p.id === 99)
  return p?.nome ?? "assente"
}

// Sommare le quantità
export function caso_somma(righe: Prodotto[]) {
  const n = righe.reduce<number>((s,p) => s + p.pezzi, 0)
  return String(n)
}

// Individuare una scorta esaurita
export function caso_quale(righe: Prodotto[]) {
  const manca: (p: Prodotto) => boolean = p => p.pezzi === 0
  return righe.some(manca) ? "riordina" : "ok"
}

// Verificare tutte le righe
export function caso_tutti(righe: Prodotto[]) {
  const valido = (p: Pick<Prodotto,"pezzi">) => p.pezzi >= 0
  return String(righe.every(valido))
}

// Ordinare senza mutare la sorgente
export function caso_ordina(righe: Prodotto[]) {
  const confronta = (a: Prodotto,b: Prodotto) => a.nome.localeCompare(b.nome,"it")
  return righe.toSorted(confronta)[0].nome
}

// Indicizzare per codice
export function caso_indice(righe: Prodotto[]) {
  const indice = new Map<number,Prodotto>(righe.map(p => [p.id,p]))
  return indice.get(2)?.nome ?? "assente"
}

// Eliminare i codici doppi
export function caso_insieme(righe: Prodotto[]) {
  const codici = new Set<number>(righe.map(p => p.id))
  codici.add(1)
  return String(codici.size)
}

// Modificare una copia del prodotto
export function caso_copia(righe: Prodotto[]) {
  const modifica: Partial<Prodotto> = {pezzi:8}
  const copia: Prodotto = {...righe[0],...modifica}
  return String(copia.pezzi)
}

// Raggruppare per disponibilità
export function caso_gruppi(righe: Prodotto[]) {
  type Stato = "ok" | "fine"
  const stato = (p: Prodotto): Stato => p.pezzi ? "ok" : "fine"
  return String(Object.groupBy(righe,stato).fine?.length ?? 0)
}

// Trovare il prezzo massimo
export function caso_massimo(righe: Prodotto[]) {
  const prezzi: Prodotto["centesimi"][] = righe.map(p => p.centesimi)
  return String(Math.max(0,...prezzi))
}

// Prendere l’ultimo nome
export function caso_ultimo(righe: Prodotto[]) {
  function ultimo<T>(lista: readonly T[]): T | undefined {
    return lista.at(-1)
  }
  return ultimo(righe)?.nome ?? "assente"
}

// Paginare una lista
export function caso_pagina(righe: Prodotto[]) {
  const limiti: [number,number] = [1,3]
  return righe.slice(...limiti).map(p=>p.nome).join(", ")
}

// Costruire una tabella di nomi
export function caso_tabella(righe: Prodotto[]) {
  const nomi: Record<number,string> = Object.fromEntries(righe.map(p => [p.id,p.nome]))
  return nomi[2]
}

// Appiattire due consegne
export function caso_unisci(righe: Prodotto[]) {
  const lotti: Prodotto[][] = [righe.slice(0,1),righe.slice(1)]
  return lotti.flatMap(l => l.map(p=>p.nome)).join(" / ")
}

// Attendere più letture
export async function caso_promesse(righe: Prodotto[]) {
  const leggi = async (p:Prodotto) => p.nome
  type Nome = Awaited<ReturnType<typeof leggi>>
  const nomi: Nome[] = await Promise.all(righe.map(leggi))
  return nomi[1]
}

// Gestire una lettura fallita
export async function caso_esiti(righe: Prodotto[]) {
  const richieste: Promise<Prodotto>[] = [Promise.resolve(righe[0]),Promise.reject(new Error("assente"))]
  const esiti = await Promise.allSettled(richieste)
  return esiti.map(r=>r.status==="fulfilled"?r.value.nome:"errore").join(", ")
}

// Serializzare un filtro URL
export function caso_parametri(righe: Prodotto[]) {
  const parametri: Record<"q" | "minimo",string> = {q:"penna blu",minimo:"2"}
  return new URLSearchParams(parametri).toString()
}

// Sommare importi senza arrotondare
export function caso_centesimi(righe: Prodotto[]) {
  const importo = (p:Prodotto): bigint => BigInt(p.pezzi) * BigInt(p.centesimi)
  return String(righe.reduce((s,p) => s + importo(p),0n))
}
