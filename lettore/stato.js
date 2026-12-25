// Instradamento con l’hash e memoria del browser. Nessun DOM: si prova con `node --test`.
//
//   #/                       home
//   #area/<id>               un’area
//   #c/<id>                  un catalogo
//   #a/<id>                  un argomento (la tabella)
//   #v/<id>                  una voce
//   #cerca/<testo>?area=…&cat=…&lv=12&racc=…   risultati
//   #confronta               scelta del dominio
//   #confronta/<dominio>     matrice concetti × linguaggi
//   #confronta/<concetto>    un concetto in tutti i linguaggi (la chiave ha un punto)
//   #raccolte, #raccolta/<id>, #recenti

export const PREFISSO = 'prontuario-pratico:v1:'
const VISTE = { area: 'area', c: 'catalogo', a: 'argomento', v: 'voce', raccolta: 'raccolta' }

const decodifica = (s) => { try { return decodeURIComponent(s) } catch { return s } }
const corto = (s, n = 120) => String(s ?? '').slice(0, n)

export function leggiFiltri(qs) {
  const p = new URLSearchParams(qs ?? '')
  const filtri = {}
  const area = p.get('area'), cat = p.get('cat'), racc = p.get('racc'), lv = p.get('lv')
  if (area && /^[\w-]{1,40}$/.test(area)) filtri.area = area
  if (cat && /^[\w-]{1,40}$/.test(cat)) filtri.cat = cat
  if (racc && /^[\w-]{1,60}$/.test(racc)) filtri.racc = racc
  if (lv) { const l = [...new Set(lv.replace(/[^123]/g, ''))].sort().join(''); if (l && l !== '123') filtri.lv = l }
  for (const k of ['modo','lingua','arg','ambito','versione','membro','gruppo']) {
    const v = p.get(k)
    if (v && /^[\p{L}\d_.#+-]{1,80}$/u.test(v)) filtri[k] = v
  }
  return filtri
}

export function scriviFiltri(filtri = {}) {
  const p = new URLSearchParams()
  for (const k of ['area', 'cat', 'lv', 'racc','modo','lingua','arg','ambito','versione','membro','gruppo']) if (filtri[k]) p.set(k, filtri[k])
  const s = p.toString()
  return s ? `?${s}` : ''
}

export function leggiRotta(hash) {
  const h = String(hash ?? '').replace(/^#\/?/, '')
  const q = h.indexOf('?')
  const percorso = q < 0 ? h : h.slice(0, q)
  const qs = q < 0 ? '' : h.slice(q + 1)
  const barra = percorso.indexOf('/')
  const nome = barra < 0 ? percorso : percorso.slice(0, barra)
  const arg = barra < 0 ? '' : decodifica(percorso.slice(barra + 1))
  if (!nome) return { vista: 'home' }
  if (VISTE[nome]) return arg ? { vista: VISTE[nome], id: corto(arg) } : { vista: 'ignota', hash: corto(h) }
  if (nome === 'cerca') return { vista: 'cerca', testo: arg.slice(0, 300), filtri: leggiFiltri(qs) }
  if (nome === 'confronta') return { vista: 'confronta', chiave: corto(arg) }
  if (nome === 'raccolte') return { vista: 'raccolte' }
  if (nome === 'recenti') return { vista: 'recenti' }
  return { vista: 'ignota', hash: corto(h) }
}

const PEZZO = (s) => encodeURIComponent(s).replace(/%2F/g, '/').replace(/%3A/gi, ':').replace(/%40/g, '@')

export function hashDi(r) {
  switch (r.vista) {
    case 'home': return '#/'
    case 'area': return `#area/${PEZZO(r.id)}`
    case 'catalogo': return `#c/${PEZZO(r.id)}`
    case 'argomento': return `#a/${PEZZO(r.id)}`
    case 'voce': return `#v/${PEZZO(r.id)}`
    case 'cerca': return `#cerca/${encodeURIComponent(r.testo ?? '')}${scriviFiltri(r.filtri)}`
    case 'confronta': return r.chiave ? `#confronta/${PEZZO(r.chiave)}` : '#confronta'
    case 'raccolte': return '#raccolte'
    case 'raccolta': return `#raccolta/${PEZZO(r.id)}`
    case 'recenti': return '#recenti'
    default: return '#/'
  }
}

// Se il browser vieta il salvataggio (file:// in certi browser, modalità privata), il libro funziona lo stesso.
export function creaMemoria(archivio, prefisso = PREFISSO) {
  const scorta = new Map()
  return {
    temporanea: () => !archivio || scorta.size > 0,
    leggi(k, altrimenti) {
      // Una scrittura rifiutata prevale sulla copia persistente obsoleta.
      if (scorta.has(k)) return scorta.get(k) === null ? altrimenti : JSON.parse(scorta.get(k))
      try {
        const grezzo = archivio ? archivio.getItem(prefisso + k) : scorta.get(k)
        if (grezzo == null) return altrimenti
        const v = JSON.parse(grezzo)
        return v ?? altrimenti
      } catch { return altrimenti }
    },
    scrivi(k, v) {
      const testo = JSON.stringify(v)
      try {
        if (archivio) { archivio.setItem(prefisso + k, testo); scorta.delete(k); return true }
      } catch { /* conserva la modifica nella finestra corrente */ }
      scorta.set(k, testo)
      return false
    },
    togli(k) { try { archivio?.removeItem(prefisso + k); scorta.delete(k) } catch { scorta.set(k, null) } },
  }
}

// Ultime voci aperte: la più recente in cima, senza doppioni.
export function conRecente(lista, id, massimo = 50) {
  const l = Array.isArray(lista) ? lista.filter((x) => typeof x === 'string' && x !== id) : []
  return [id, ...l].slice(0, massimo)
}

// Ultime ricerche: chi scrive «ord», «ordin», «ordinare» lascia solo l’ultima.
export function conRicerca(lista, testo, massimo = 20) {
  const t = String(testo ?? '').trim().replace(/\s+/g, ' ')
  const l = Array.isArray(lista) ? lista.filter((x) => typeof x === 'string') : []
  if (t.length < 2) return l
  const basso = t.toLowerCase()
  return [t, ...l.filter((x) => { const y = x.toLowerCase(); return y !== basso && !basso.startsWith(y) })].slice(0, massimo)
}
