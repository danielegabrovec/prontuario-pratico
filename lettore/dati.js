// Il blob dei dati: base64 di gzip(JSON) dentro <script id="dati"> (FORMATO-DATI §3).
// Si apre con DecompressionStream; dove manca, con un piccolo decompressore scritto qui.

export function byteDaBase64(testo) {
  const pulito = String(testo).replace(/\s+/g, '')
  if (typeof Uint8Array.fromBase64 === 'function') return Uint8Array.fromBase64(pulito)
  const bin = atob(pulito)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

export async function apriBlob(testo, { senzaFlusso = false } = {}) {
  const t = String(testo).trim()
  if (t.startsWith('{')) return JSON.parse(t) // dati in chiaro (comodo mentre si lavora)
  const byte = byteDaBase64(t)
  if (!senzaFlusso && typeof DecompressionStream === 'function') {
    try {
      const flusso = new Blob([byte]).stream().pipeThrough(new DecompressionStream('gzip'))
      return JSON.parse(await new Response(flusso).text())
    } catch { /* si prova con il ripiego */ }
  }
  return JSON.parse(new TextDecoder().decode(gunzip(byte)))
}

// ---------- gzip e deflate (RFC 1952 e 1951) ----------
export function gunzip(dati) {
  if (dati[0] !== 0x1f || dati[1] !== 0x8b || dati[2] !== 8) throw new Error('Dati non compressi con gzip')
  const flag = dati[3]
  let p = 10
  if (flag & 4) p += 2 + (dati[p] | (dati[p + 1] << 8))
  if (flag & 8) while (dati[p++]);
  if (flag & 16) while (dati[p++]);
  if (flag & 2) p += 2
  const n = dati.length
  const dimensione = (dati[n - 4] | (dati[n - 3] << 8) | (dati[n - 2] << 16) | (dati[n - 1] << 24)) >>> 0
  return inflate(dati.subarray(p, n - 8), dimensione)
}

const LBASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258]
const LEXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0]
const DBASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577]
const DEXTRA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13]
const ORDINE = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]

// Un albero di Huffman canonico: quanti codici per lunghezza e simboli in ordine.
function albero(lunghezze, n) {
  const conti = new Uint16Array(16), simboli = new Uint16Array(n), posti = new Uint16Array(16)
  for (let i = 0; i < n; i++) conti[lunghezze[i]]++
  conti[0] = 0
  for (let i = 0, s = 0; i < 16; i++) { posti[i] = s; s += conti[i] }
  for (let i = 0; i < n; i++) if (lunghezze[i]) simboli[posti[lunghezze[i]]++] = i
  return { conti, simboli }
}

let FISSI
function alberiFissi() {
  if (FISSI) return FISSI
  const l = new Uint8Array(288)
  l.fill(8, 0, 144); l.fill(9, 144, 256); l.fill(7, 256, 280); l.fill(8, 280, 288)
  const d = new Uint8Array(30).fill(5)
  return (FISSI = [albero(l, 288), albero(d, 30)])
}

export function inflate(src, dimensione = 0) {
  let out = new Uint8Array(dimensione || src.length * 4 + 1024)
  let op = 0, pos = 0, bitbuf = 0, bitcnt = 0
  const bit = (n) => {
    while (bitcnt < n) { bitbuf |= (src[pos++] ?? 0) << bitcnt; bitcnt += 8 }
    const v = bitbuf & ((1 << n) - 1)
    bitbuf >>>= n
    bitcnt -= n
    return v
  }
  const spazio = (n) => {
    if (op + n <= out.length) return
    const grande = new Uint8Array(Math.max(out.length * 2, op + n))
    grande.set(out)
    out = grande
  }
  const simbolo = (t) => {
    let somma = 0, cur = 0, len = 0
    do {
      cur = 2 * cur + bit(1)
      len++
      somma += t.conti[len]
      cur -= t.conti[len]
    } while (cur >= 0)
    return t.simboli[somma + cur]
  }
  let ultimo = 0
  while (!ultimo) {
    ultimo = bit(1)
    const tipo = bit(2)
    if (tipo === 0) {
      bitbuf = 0; bitcnt = 0
      const len = src[pos] | (src[pos + 1] << 8)
      pos += 4
      spazio(len)
      out.set(src.subarray(pos, pos + len), op)
      op += len; pos += len
      continue
    }
    let lit, dist
    if (tipo === 1) [lit, dist] = alberiFissi()
    else if (tipo === 2) {
      const hlit = bit(5) + 257, hdist = bit(5) + 1, hclen = bit(4) + 4
      const ll = new Uint8Array(19)
      for (let i = 0; i < hclen; i++) ll[ORDINE[i]] = bit(3)
      const codici = albero(ll, 19)
      const lunghezze = new Uint8Array(hlit + hdist)
      for (let i = 0; i < hlit + hdist;) {
        const s = simbolo(codici)
        if (s < 16) lunghezze[i++] = s
        else if (s === 16) { const prec = lunghezze[i - 1]; for (let r = 3 + bit(2); r--;) lunghezze[i++] = prec }
        else if (s === 17) i += 3 + bit(3)
        else i += 11 + bit(7)
      }
      lit = albero(lunghezze, hlit)
      dist = albero(lunghezze.subarray(hlit), hdist)
    } else throw new Error('Blocco deflate non valido')
    for (;;) {
      const s = simbolo(lit)
      if (s === 256) break
      if (s < 256) { spazio(1); out[op++] = s; continue }
      const k = s - 257
      const len = LBASE[k] + bit(LEXTRA[k])
      const ds = simbolo(dist)
      const d = DBASE[ds] + bit(DEXTRA[ds])
      spazio(len)
      for (let i = 0; i < len; i++, op++) out[op] = out[op - d]
    }
  }
  return op === out.length ? out : out.subarray(0, op)
}

// ---------- dati pronti per le viste ----------
// Aggiunge mappe per id, l’area di ogni catalogo, i conteggi e le voci per concetto.
export function preparaDati(d) {
  const voci = d.voci ?? []
  const perId = new Map()
  voci.forEach((v, i) => { v.i = i; perId.set(v.id, v) })
  const catPerId = new Map((d.cataloghi ?? []).map((c) => [c.id, c]))
  const argPerId = new Map((d.argomenti ?? []).map((a) => [a.id, a]))
  const areaPerId = new Map((d.aree ?? []).map((a) => [a.id, a]))
  for (const a of d.aree ?? []) {
    a.cataloghi = (a.cataloghi ?? []).filter((id) => catPerId.has(id))
    for (const id of a.cataloghi) catPerId.get(id).area ??= a.id
  }
  for (const c of d.cataloghi ?? []) {
    c.argomenti = (c.argomenti ?? []).filter((id) => argPerId.has(id))
    c.n ??= c.argomenti.reduce((s, id) => s + (argPerId.get(id).voci?.length ?? 0), 0)
  }
  for (const a of d.argomenti ?? []) a.voci = (a.voci ?? []).filter((id) => perId.has(id))
  const perConcetto = new Map()
  for (const v of voci) {
    if (!v.co) continue
    if (!perConcetto.has(v.co)) perConcetto.set(v.co, [])
    perConcetto.get(v.co).push(v)
  }
  // Dominio → concetti presenti, in ordine di registro.
  const concetti = d.concetti ?? {}
  const perDominio = new Map()
  for (const [chiave, c] of Object.entries(concetti)) {
    if (!perConcetto.has(chiave)) continue
    const dom = c.d ?? chiave.split('.')[0]
    if (!perDominio.has(dom)) perDominio.set(dom, [])
    perDominio.get(dom).push(chiave)
  }
  for (const chiave of perConcetto.keys()) {
    if (concetti[chiave]) continue
    concetti[chiave] = { t: chiave, d: chiave.split('.')[0] }
    const dom = concetti[chiave].d
    if (!perDominio.has(dom)) perDominio.set(dom, [])
    perDominio.get(dom).push(chiave)
  }
  // Cataloghi che hanno concetti: le colonne di «Confronta».
  const conConcetti = (d.cataloghi ?? []).filter((c) => voci.some((v) => v.cat === c.id && v.co)).map((c) => c.id)
  const conteggi = d.conteggi ?? {}
  conteggi.voci ??= voci.length
  conteggi.cataloghi ??= (d.cataloghi ?? []).length
  conteggi.argomenti ??= (d.argomenti ?? []).length
  return { ...d, concetti, domini: d.domini ?? {}, conteggi, perId, catPerId, argPerId, areaPerId, perConcetto, perDominio, conConcetti }
}
