'use client'

import {useMemo,useRef,useState} from 'react'
import {controlla,euro,iniziale,riepilogo,seleziona,valore} from '../dominio/inventario.mjs'

export type Prodotto = ReturnType<typeof controlla>[number]
type Filtri = typeof iniziale
type Risposta = {ok:true; righe:Prodotto[]} | {ok:false}
type Proprietà = {
  dati: Risposta
  nome: string
  aggiornaAction: () => Promise<Risposta>
  pagina?: boolean
}

function Totali({righe}:{righe:Prodotto[]}) {
  const totale = riepilogo(righe)
  return <section className="numeri" aria-label="Riepilogo" aria-live="polite">
    <div>Articoli <strong id="articoli">{totale.articoli}</strong></div>
    <div>Pezzi <strong id="pezzi">{totale.pezzi}</strong></div>
    <div>Valore <strong id="valore">{totale.valore}</strong></div>
  </section>
}

function Dettaglio({p,pagina}:{p?:Prodotto;pagina?:boolean}) {
  return <aside aria-labelledby="titolo" aria-live="polite">
    <h2 id="titolo">Dettaglio</h2>
    {!p ? <p>Scegli un prodotto.</p> : <div id="dettaglio">
      <h3 id="nome">{p.nome}</h3>
      <dl>
        <dt>Pezzi</dt><dd>{p.pezzi}</dd>
        <dt>Prezzo unitario</dt><dd>{euro(p.centesimi)}</dd>
        <dt>Valore</dt><dd>{euro(valore(p))}</dd>
      </dl>
      {pagina && <p><a href={`/articoli/${p.id}`}>Apri scheda</a></p>}
    </div>}
  </aside>
}

const errore = 'Servizio non disponibile. Riprova con Aggiorna.'

export default function Inventario({dati,nome,aggiornaAction,pagina}:Proprietà) {
  const [prodotti,imposta] = useState<Prodotto[]>(dati.ok ? dati.righe : [])
  const [filtri,modifica] = useState<Filtri>(iniziale)
  const [scelta,selezionaId] = useState<number|null>(null)
  const [stato,messaggio] = useState(dati.ok ? 'Dati aggiornati' : errore)
  const [attesa,occupa] = useState(false)
  const campo = useRef<HTMLInputElement>(null)
  const righe = useMemo(() => seleziona(prodotti,filtri),[prodotti,filtri])
  const attivo = righe.find(p => p.id === scelta)

  function aggiornaFiltri(f:Filtri) {
    modifica(f)
    if (!seleziona(prodotti,f).some(p => p.id === scelta)) selezionaId(null)
  }

  function azzera() {
    modifica(iniziale)
    selezionaId(null)
    campo.current?.focus()
  }

  async function carica() {
    if (attesa) return
    occupa(true)
    messaggio('Caricamento…')
    try {
      const risultato = await aggiornaAction()
      if (!risultato.ok) throw new Error(errore)
      const nuovi = controlla(risultato.righe)
      imposta(nuovi)
      if (!nuovi.some(p => p.id === scelta)) selezionaId(null)
      messaggio('Dati aggiornati')
    } catch { messaggio(errore) }
    finally { occupa(false) }
  }

  return <main>
    <header>
      <div><p className="sopra">Atlante / {nome}</p><h1>Magazzino</h1></div>
      <button id="aggiorna" disabled={attesa} onClick={carica}>Aggiorna</button>
    </header>
    <p role="status" id="messaggio">{stato}</p>
    <Totali righe={righe} />
    <form role="search" aria-label="Filtri inventario" onSubmit={e=>e.preventDefault()}>
      <label>Nome prodotto
        <input id="testo" type="search" maxLength={80} ref={campo} autoComplete="off"
          placeholder="Cerca per nome" value={filtri.testo}
          onChange={e=>aggiornaFiltri({...filtri,testo:e.target.value})} />
      </label>
      <label>Disponibilità
        <select id="stato" value={filtri.stato}
          onChange={e=>aggiornaFiltri({...filtri,stato:e.target.value})}>
          <option value="tutti">Tutti</option>
          <option value="presenti">In magazzino</option>
          <option value="esauriti">Esauriti</option>
        </select>
      </label>
      <label>Ordina per
        <select id="ordine" value={filtri.ordine}
          onChange={e=>aggiornaFiltri({...filtri,ordine:e.target.value})}>
          <option value="id">Codice</option>
          <option value="nome">Nome A–Z</option>
          <option value="valore">Valore decrescente</option>
        </select>
      </label>
      <button className="secondario" type="button" onClick={azzera}>Azzera</button>
    </form>
    <section className="pannelli" aria-label="Risultati e dettaglio">
      <div className="lista">
        <h2>Prodotti</h2>
        {!righe.length && <p>Nessun prodotto trovato.</p>}
        <ul id="elenco">
          {righe.map(p => <li key={p.id}>
            <button type="button" className="prodotto" aria-pressed={scelta === p.id}
              onClick={()=>selezionaId(p.id)}>
              <span className="nome">{p.nome}</span>
              <span className={p.pezzi ? 'scorta' : 'scorta esaurito'}>{p.pezzi ? p.pezzi+' pz' : 'Esaurito'}</span>
              <span className="importo">{euro(valore(p))}</span>
            </button>
          </li>)}
        </ul>
      </div>
      <Dettaglio p={attivo} pagina={pagina} />
    </section>
  </main>
}
