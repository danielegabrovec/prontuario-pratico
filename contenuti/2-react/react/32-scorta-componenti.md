---
argomento: scorta-componenti
titolo: Magazzino · Componenti e stato
intro: Confronta il codice con il progetto web scaricabile e ripeti le prove sugli stessi tre prodotti.
---

## Montare il componente React {#scorta-radice}
sintassi: createRoot
cosa: Collega la radice al contenitore del documento.
cerca: react magazzino radice createRoot componenti
livello: medio
prova: compila

Passa i risultati iniziali e la funzione di aggiornamento come proprietà.

```tsx
const radice = createRoot(document.getElementById('radice')!)
richiedi().then(dati => {
  radice.render(<Inventario nome="React" dati={dati} aggiornaAction={richiedi} />)
})
```

## Rappresentare successo e fallimento {#scorta-scarica}
sintassi: fetch
cosa: Restituisci due risultati distinguibili tramite ok.
cerca: react magazzino scarica fetch componenti
livello: medio
prova: compila

I dati sono controllati anche se provengono da un server locale.

```tsx
async function richiedi() {
  try {
    const risposta = await fetch('/dati',{signal:AbortSignal.timeout(6000)})
    if (!risposta.ok) throw new Error('Dati assenti')
    return {ok:true as const,righe:controlla(await risposta.json())}
  } catch { return {ok:false as const} }
}
```

## Tipizzare le proprietà del componente {#scorta-tipi}
sintassi: ReturnType
cosa: Deriva il tipo di riga dalla funzione di validazione.
cerca: react magazzino tipi ReturnType componenti
livello: medio
prova: compila

Una risposta fallita non contiene la proprietà righe.

```tsx
export type Prodotto = ReturnType<typeof controlla>[number]
type Filtri = typeof iniziale
type Risposta = {ok:true; righe:Prodotto[]} | {ok:false}
type Proprietà = {
  dati: Risposta
  nome: string
  aggiornaAction: () => Promise<Risposta>
  pagina?: boolean
}
```

## Estrarre il componente dei totali {#scorta-totale}
sintassi: props
cosa: Ricevi soltanto le righe visibili.
cerca: react magazzino totale props componenti
livello: medio
prova: compila

Il riepilogo viene ricalcolato senza mantenere una seconda copia dello stato.

```tsx
function Totali({righe}:{righe:Prodotto[]}) {
  const totale = riepilogo(righe)
  return <section className="numeri" aria-label="Riepilogo" aria-live="polite">
    <div>Articoli <strong id="articoli">{totale.articoli}</strong></div>
    <div>Pezzi <strong id="pezzi">{totale.pezzi}</strong></div>
    <div>Valore <strong id="valore">{totale.valore}</strong></div>
  </section>
}
```

## Mostrare il dettaglio su richiesta {#scorta-dettaglio}
sintassi: render condizionale
cosa: Sostituisci l’invito iniziale con i dati del prodotto.
cerca: react magazzino dettaglio render condizionale componenti
livello: medio
prova: compila

Solo la variante con pagina dedicata aggiunge il collegamento.

```tsx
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
```

## Separare dati, selezione e stato {#scorta-stato}
sintassi: useState
cosa: Memorizza il codice della selezione.
cerca: react magazzino stato useState componenti
livello: medio
prova: compila

Ricava il prodotto dalle righe correnti per non mostrare informazioni obsolete.

```tsx
export default function Inventario({dati,nome,aggiornaAction,pagina}:Proprietà) {
  const [prodotti,imposta] = useState<Prodotto[]>(dati.ok ? dati.righe : [])
  const [filtri,modifica] = useState<Filtri>(iniziale)
  const [scelta,selezionaId] = useState<number|null>(null)
  const [stato,messaggio] = useState(dati.ok ? 'Dati aggiornati' : errore)
  const [attesa,occupa] = useState(false)
  const campo = useRef<HTMLInputElement>(null)
```

## Calcolare la lista dai filtri {#scorta-memo}
sintassi: useMemo
cosa: Riusa la lista quando dati e filtri non cambiano.
cerca: react magazzino memo useMemo componenti
livello: medio
prova: compila

Rimuovi la selezione se il prodotto esce dai risultati.

```tsx
const righe = useMemo(() => seleziona(prodotti,filtri),[prodotti,filtri])
const attivo = righe.find(p => p.id === scelta)

function aggiornaFiltri(f:Filtri) {
  modifica(f)
  if (!seleziona(prodotti,f).some(p => p.id === scelta)) selezionaId(null)
```

## Azzerare con una ref {#scorta-azzera}
sintassi: useRef
cosa: Ripristina i criteri iniziali e annulla la selezione.
cerca: react magazzino azzera useRef componenti
livello: medio
prova: compila

La ref permette di riportare il focus sulla ricerca.

```tsx
function azzera() {
  modifica(iniziale)
  selezionaId(null)
  campo.current?.focus()
}
```

## Gestire il caricamento asincrono {#scorta-aggiorna}
sintassi: async
cosa: Mantieni visibili i dati finché la nuova risposta non è valida.
cerca: react magazzino aggiorna async componenti
livello: medio
prova: compila

Il blocco finally riabilita il comando.

```tsx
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
```

## Controllare la ricerca con lo stato {#scorta-campo}
sintassi: onChange
cosa: Aggiorna il testo a ogni evento.
cerca: react magazzino campo onChange componenti
livello: medio
prova: compila

Lo spread conserva gli altri criteri.

```tsx
<form role="search" aria-label="Filtri inventario" onSubmit={e=>e.preventDefault()}>
  <label>Nome prodotto
    <input id="testo" type="search" maxLength={80} ref={campo} autoComplete="off"
      placeholder="Cerca per nome" value={filtri.testo}
      onChange={e=>aggiornaFiltri({...filtri,testo:e.target.value})} />
  </label>
```

## Legare una select allo stato {#scorta-seleziona}
sintassi: select
cosa: Passa il valore attuale alla select.
cerca: react magazzino seleziona select componenti
livello: medio
prova: compila

La stessa funzione di aggiornamento gestisce i diversi campi.

```tsx
<label>Disponibilità
  <select id="stato" value={filtri.stato}
    onChange={e=>aggiornaFiltri({...filtri,stato:e.target.value})}>
    <option value="tutti">Tutti</option>
    <option value="presenti">In magazzino</option>
    <option value="esauriti">Esauriti</option>
  </select>
</label>
```

## Associare chiavi stabili ai prodotti {#scorta-chiavi}
sintassi: key
cosa: Identifica ogni elemento attraverso il codice del prodotto.
cerca: react magazzino chiavi key componenti
livello: medio
prova: compila

Il riordino conserva la relazione tra pulsante e riga.

```tsx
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
```
