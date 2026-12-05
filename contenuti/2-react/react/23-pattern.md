---
argomento: pattern
titolo: Pattern di composizione
intro: Componenti composti, render props, HOC, componenti controllati o no, hook headless e altri schemi ricorrenti.
---

## Componenti composti con il contesto {#pattern-composti}
sintassi: Schede.Voce = …  ·  <Schede><Schede.Voce /></Schede>
cosa: Un componente padre tiene lo stato e lo passa ai figli con un contesto: chi lo usa compone le parti come vuole, senza una lunga lista di props.
cerca: compound components composti contesto tabs accordion schede parti compound pattern
livello: base
prova: esegui
vedi: react.contesto-provider

```jsx
import { createContext, useContext, useState } from 'react'
const Contesto = createContext(null)
function Schede({ iniziale, children }) {
  const [attiva, setAttiva] = useState(iniziale)
  return <Contesto value={{ attiva, setAttiva }}>{children}</Contesto>
}
Schede.Voce = ({ id, children }) => {
  const { attiva, setAttiva } = useContext(Contesto)
  return <button aria-pressed={attiva === id} onClick={() => setAttiva(id)}>{children}</button>
}
Schede.Pannello = ({ id, children }) => useContext(Contesto).attiva === id ? <div>{children}</div> : null
export default () => (
  <Schede iniziale="a"><Schede.Voce id="a">Amici</Schede.Voce><Schede.Pannello id="a">Marco</Schede.Pannello></Schede>
)
```

## Condividere un comportamento con una render prop {#pattern-render-prop}
sintassi: <Componente>{(valore) => <Elemento />}</Componente>
cosa: Il componente gestisce un comportamento, per esempio la posizione del mouse, e lo passa a una funzione che decide cosa disegnare: la logica si riusa con interfacce diverse.
cerca: render prop funzione come figlio comportamento riuso children function mouse posizione
livello: base
prova: esegui
vedi: react.props-render

Oggi lo stesso risultato si ottiene spesso con un hook personale.

```jsx
import { useState } from 'react'

function Mouse({ children }) {
  const [punto, setPunto] = useState({ x: 0, y: 0 })
  return <div onMouseMove={(e) => setPunto({ x: e.clientX, y: e.clientY })}>{children(punto)}</div>
}

export default function Posizione() {
  return <Mouse>{({ x, y }) => <p>Mouse a {x}, {y}</p>}</Mouse>
}
```

## Aggiungere un comportamento con un HOC {#pattern-hoc}
sintassi: const Nuovo = conComportamento(Componente)
cosa: Un componente di ordine superiore è una funzione che riceve un componente e ne restituisce uno nuovo con qualcosa in più, per esempio l’attesa dei dati.
cerca: HOC higher order component avvolgere componente funzione decoratore con wrapper legacy
livello: medio
prova: esegui

```jsx
function conAttesa(Componente) {
  return function ConAttesa({ caricamento, ...resto }) {
    if (caricamento) return <p>Carico…</p>
    return <Componente {...resto} />
  }
}

const Saluto = ({ nome }) => <p>Ciao {nome}</p>
const SalutoConAttesa = conAttesa(Saluto)

export default function Pagina() {
  return <SalutoConAttesa caricamento={false} nome="Anna" />
}
```

## Sostituire un HOC con un hook {#pattern-hoc-hook}
sintassi: function useX() { … }  ·  const x = useX()
cosa: Un hook personale fa lo stesso lavoro di un HOC senza avvolgere il componente: niente nomi in più negli strumenti di sviluppo e niente collisioni tra props.
cerca: hook invece di hoc refactoring avvolgere logica riuso moderno alternativa
livello: medio
prova: esegui
vedi: react.pattern-hoc

```jsx
import { useState } from 'react'

function useCaricamento(iniziale = true) {
  const [caricamento, setCaricamento] = useState(iniziale)
  return { caricamento, finito: () => setCaricamento(false) }
}

export default function Saluto({ nome = 'Anna' }) {
  const { caricamento } = useCaricamento(false)
  return caricamento ? <p>Carico…</p> : <p>Ciao {nome}</p>
}
```

## Un componente controllato o non controllato {#pattern-controllato-ibrido}
sintassi: const valore = props.value ?? interno
cosa: Un componente riusabile può funzionare da solo con uno stato interno e, se il genitore passa `value`, farsi comandare da fuori: lo stesso schema degli `<input>` nativi.
cerca: controlled uncontrolled ibrido value defaultValue stato interno genitore componente riusabile
livello: medio
prova: esegui

```jsx
import { useState } from 'react'

function Interruttore({ acceso = undefined, iniziale = false, onCambia = (nuovo) => console.log(nuovo) }) {
  const [interno, setInterno] = useState(iniziale)
  const controllato = acceso !== undefined
  const valore = controllato ? acceso : interno
  function alClic() {
    if (!controllato) setInterno(!valore)
    onCambia(!valore)
  }
  return <button role="switch" aria-checked={valore} onClick={alClic}>{valore ? 'Sì' : 'No'}</button>
}

export default () => <Interruttore iniziale />
```

## Separare dati e presentazione {#pattern-contenitore}
sintassi: Contenitore (dati) → Presentazione (JSX puro)
cosa: Un componente prepara i dati, un altro li disegna solo: quello di presentazione resta puro, facile da provare e da riusare con dati diversi.
cerca: container presentational contenitore presentazione separazione logica interfaccia componente puro
livello: base
prova: esegui

```jsx
function ElencoContatti({ contatti }) {
  return <ul>{contatti.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
}

function Contatti() {
  const contatti = [{ id: 1, nome: 'Anna Bianchi' }, { id: 2, nome: 'Marco Conti' }]
  return <ElencoContatti contatti={contatti} />
}

export default Contatti
```

## Lasciare al chiamante le regole dello stato {#pattern-state-reducer}
sintassi: useReducer((stato, azione) => riduttoreChiamante(…), iniziale)
cosa: Il componente espone il suo reducer: chi lo usa può passare una funzione che modifica l’esito di ogni azione, per esempio per bloccare un valore.
cerca: state reducer pattern personalizzare useReducer hook inversione controllo regole stato
livello: avanzato
prova: esegui

```jsx
import { useReducer } from 'react'

const base = (stato, azione) => (azione === 'su' ? stato + 1 : stato - 1)

function useContatore(riduttore = (stato, successivo) => successivo) {
  return useReducer((stato, azione) => riduttore(stato, base(stato, azione)), 0)
}

export default function Limitato() {
  const [n, invia] = useContatore((prima, dopo) => Math.min(Math.max(dopo, 0), 5))
  return <button onClick={() => invia('su')}>{n}</button>
}
```

## Restituire le props pronte da un hook {#pattern-props-getter}
sintassi: const { getProps } = useX()  ·  <input {...getProps()} />
cosa: Un hook può restituire una funzione che costruisce le props di un elemento, con gli attributi di accessibilità già a posto: chi lo usa le applica con lo spread.
cerca: props getter hook spread attributi aria accessibilità headless downshift pattern
livello: avanzato
prova: esegui

```jsx
import { useId, useState } from 'react'

function useMenu() {
  const id = useId()
  const [aperto, setAperto] = useState(false)
  const getBottone = () => ({ 'aria-expanded': aperto, 'aria-controls': id, onClick: () => setAperto(!aperto) })
  return { aperto, id, getBottone }
}

export default function Menu() {
  const { aperto, id, getBottone } = useMenu()
  return <><button {...getBottone()}>Menu</button>{aperto && <ul id={id}><li>Esci</li></ul>}</>
}
```

## Un hook senza interfaccia (headless) {#pattern-headless}
sintassi: const { aperto, apri, chiudi } = useApribile()
cosa: Un hook headless contiene solo stato e azioni, senza JSX: ogni applicazione lo veste a modo suo, con il proprio stile e i propri componenti.
cerca: headless hook disclosure toggle apri chiudi logica senza ui riuso modale menu
livello: medio
prova: esegui

```jsx
import { useState } from 'react'

function useApribile(iniziale = false) {
  const [aperto, setAperto] = useState(iniziale)
  return { aperto, apri: () => setAperto(true), chiudi: () => setAperto(false) }
}

export default function Note() {
  const { aperto, apri, chiudi } = useApribile()
  return aperto
    ? <div><p>Nota importante</p><button onClick={chiudi}>Chiudi</button></div>
    : <button onClick={apri}>Mostra nota</button>
}
```

## Descrivere l’attesa con un solo stato {#pattern-stato-asincrono}
sintassi: { stato: 'attesa' | 'ok' | 'errore', dati, errore }
cosa: Un oggetto con un campo `stato` evita combinazioni impossibili, come «sta caricando» e «ha un errore» insieme, che con tre `useState` separati sono facili da produrre.
cerca: stato asincrono unione idle loading success error macchina richiesta
livello: medio
prova: esegui
vedi: react.dati-fetch-stati

```jsx
import { useState } from 'react'

export default function Elenco() {
  const [richiesta, setRichiesta] = useState({ stato: 'ok', dati: ['Anna', 'Marco'], errore: '' })
  if (richiesta.stato === 'attesa') return <p>Carico…</p>
  if (richiesta.stato === 'errore') return <p role="alert">{richiesta.errore}</p>
  return (
    <ul onClick={() => setRichiesta({ stato: 'attesa', dati: [], errore: '' })}>
      {richiesta.dati.map((nome) => <li key={nome}>{nome}</li>)}
    </ul>
  )
}
```

## Una macchina a stati con una tabella {#pattern-macchina-stati}
sintassi: const transizioni = { stato: { evento: nuovoStato } }
cosa: Una tabella di transizioni dice quali eventi sono ammessi in ogni stato: un evento non previsto lascia lo stato com’è, senza `if` annidati.
cerca: macchina a stati finiti fsm transizioni stato evento useReducer tabella semaforo xstate
livello: avanzato
prova: esegui

```jsx
import { useReducer } from 'react'

const transizioni = {
  fermo: { avvia: 'in-corso' },
  'in-corso': { pausa: 'fermo', fine: 'concluso' },
  concluso: {},
}
const riduttore = (stato, evento) => transizioni[stato][evento] ?? stato

export default function Attivita() {
  const [stato, invia] = useReducer(riduttore, 'fermo')
  return <button onClick={() => invia('avvia')}>{stato}</button>
}
```

## Costruire un modulo da un elenco di campi {#pattern-form-schema}
sintassi: campi.map((campo) => <input name={campo.nome} />)
cosa: Descrivi i campi in un array di oggetti e un solo componente li disegna: aggiungere un campo significa aggiungere una riga ai dati, non nuovo JSX.
cerca: form dinamico schema campi array configurazione generare input data driven map
livello: base
prova: esegui

```jsx
const campi = [
  { nome: 'nome', etichetta: 'Nome', tipo: 'text' },
  { nome: 'email', etichetta: 'Email', tipo: 'email' },
  { nome: 'telefono', etichetta: 'Telefono', tipo: 'tel' },
]

export default function Modulo() {
  return (
    <form>
      {campi.map((c) => (
        <label key={c.nome}>{c.etichetta} <input name={c.nome} type={c.tipo} /></label>
      ))}
    </form>
  )
}
```

## Una tabella descritta dalle colonne {#pattern-tabella-colonne}
sintassi: colonne = [{ chiave, titolo, mostra?: (riga) => … }]
cosa: Passi alla tabella i dati e l’elenco delle colonne, ognuna con un titolo e, se serve, una funzione che disegna la cella: la tabella resta generica.
cerca: tabella colonne configurabile table columns render cella datagrid generica componente riusabile
livello: medio
prova: esegui

```jsx
const colonne = [
  { chiave: 'nome', titolo: 'Nome' },
  { chiave: 'email', titolo: 'Email', mostra: (r) => <a href={`mailto:${r.email}`}>{r.email}</a> },
]
const righe = [{ id: 1, nome: 'Anna Bianchi', email: 'anna@example.com' }]

export default function Tabella() {
  return (
    <table>
      <thead><tr>{colonne.map((c) => <th key={c.chiave}>{c.titolo}</th>)}</tr></thead>
      <tbody>{righe.map((r) => <tr key={r.id}>{colonne.map((c) => <td key={c.chiave}>{c.mostra ? c.mostra(r) : r[c.chiave]}</td>)}</tr>)}</tbody>
    </table>
  )
}
```

## Unire due ref sullo stesso elemento {#pattern-unisci-ref}
sintassi: ref={(nodo) => { ref1.current = nodo; ref2.current = nodo }}
cosa: Un elemento ha un solo `ref`: per darlo a due destinatari, per esempio il tuo e quello del genitore, usa una funzione che li aggiorna entrambi.
cerca: merge refs unire ref due ref stesso elemento forwardRef callback ref multiplo
livello: avanzato
prova: esegui

```jsx
import { useRef } from 'react'

const unisci = (...ref) => (nodo) => ref.forEach((r) => (typeof r === 'function' ? r(nodo) : r && (r.current = nodo)))

export default function Campo({ ref }) {
  const locale = useRef(null)
  return <input ref={unisci(ref, locale)} aria-label="Nome" />
}
```

## Specializzare con la composizione {#pattern-composizione}
sintassi: <Base prop="valore" />
cosa: In React non si estende una classe per specializzare un componente: ne scrivi uno nuovo che usa quello generico e fissa alcune props.
cerca: composizione ereditarietà specializzare componente generico wrapper props fisse react way
livello: base
prova: esegui

```jsx
function Messaggio({ titolo, colore, children }) {
  return <div style={{ borderColor: colore }}><h2>{titolo}</h2>{children}</div>
}

const Errore = ({ children }) => <Messaggio titolo="Errore" colore="red">{children}</Messaggio>

export default function Pagina() {
  return <Errore>Il contatto non esiste.</Errore>
}
```

## Annullare e ripristinare con un reducer {#pattern-annulla-ripristina}
sintassi: stato = { passato: [], presente, futuro: [] }
cosa: Per un annulla/ripristina tieni tre campi: i valori passati, quello attuale e quelli futuri. Ogni modifica sposta il presente nel passato e svuota il futuro.
cerca: undo redo annulla ripristina cronologia history reducer passato presente futuro
livello: avanzato
prova: esegui

```jsx
function riduci({ passato, presente, futuro }, azione) {
  if (azione.tipo === 'imposta') return { passato: [...passato, presente], presente: azione.valore, futuro: [] }
  if (azione.tipo === 'annulla' && passato.length) return { passato: passato.slice(0, -1), presente: passato.at(-1), futuro: [presente, ...futuro] }
  if (azione.tipo === 'ripristina' && futuro.length) return { passato: [...passato, presente], presente: futuro[0], futuro: futuro.slice(1) }
  return { passato, presente, futuro }
}

let s = { passato: [], presente: 'a', futuro: [] }
for (const azione of [{ tipo: 'imposta', valore: 'b' }, { tipo: 'annulla' }, { tipo: 'ripristina' }]) {
  s = riduci(s, azione)
  console.log(s.presente)
}
```

```uscita
b
a
b
```

## Funzioni selettore fuori dal componente {#pattern-selettori}
sintassi: const attivi = (contatti) => contatti.filter(…)
cosa: Le regole per ricavare dati dallo stato stanno in funzioni pure fuori dai componenti: si riusano, si provano senza React e il componente resta corto.
cerca: selettori selector funzioni pure dati derivati filtro riuso testabile stato derivato
livello: medio
prova: esegui

```jsx
const contatti = [
  { id: 1, nome: 'Anna Bianchi', gruppo: 'Famiglia' },
  { id: 2, nome: 'Marco Conti', gruppo: 'Lavoro' },
]
const delGruppo = (elenco, gruppo) => elenco.filter((c) => c.gruppo === gruppo)
const nomi = (elenco) => elenco.map((c) => c.nome)

console.log(nomi(delGruppo(contatti, 'Lavoro')))
```

```uscita
[ 'Marco Conti' ]
```

## Mostrare notifiche da qualsiasi componente {#pattern-notifiche}
sintassi: const { avvisa } = useNotifiche()
cosa: Un provider tiene l’elenco dei messaggi e un contesto espone una funzione per aggiungerli: qualsiasi componente sotto il provider può avvisare l’utente.
cerca: toast notifiche messaggi contesto provider avviso snackbar globale useToast
livello: medio
prova: esegui

```jsx
import { createContext, useContext, useState } from 'react'
const Notifiche = createContext(() => {})
export const useNotifiche = () => useContext(Notifiche)

export default function Provider({ children }) {
  const [messaggi, setMessaggi] = useState([])
  const avvisa = (testo) => setMessaggi((m) => [...m, testo])
  return (
    <Notifiche value={avvisa}>
      {children}
      <ul role="status">{messaggi.map((m, i) => <li key={i}>{m}</li>)}</ul>
    </Notifiche>
  )
}
```

## Mostrare qualcosa solo con un permesso {#pattern-permesso}
sintassi: <Permesso ruolo="admin">…</Permesso>
cosa: Un piccolo componente confronta il ruolo dell’utente con quello richiesto e disegna i figli solo se coincidono; resta un controllo di interfaccia, non di sicurezza.
cerca: permessi ruolo autorizzazione mostra nascondi admin guard componente condizionale accesso
livello: base
prova: esegui

Il vero controllo deve stare sempre sul server.

```jsx
function Permesso({ ruolo, richiesto, children }) {
  return ruolo === richiesto ? children : null
}

export default function Barra({ ruolo = 'admin' }) {
  return (
    <nav>
      <a href="/contatti">Contatti</a>
      <Permesso ruolo={ruolo} richiesto="admin"><a href="/utenti">Utenti</a></Permesso>
    </nav>
  )
}
```

## Un pulsante che gestisce l’attesa da solo {#pattern-pulsante-asincrono}
sintassi: onClick={async () => { setAttesa(true); await …; setAttesa(false) }}
cosa: Il pulsante riceve una funzione asincrona, si disattiva finché la promessa non finisce e ripristina lo stato anche se la funzione fallisce.
cerca: pulsante asincrono loading spinner disattiva doppio clic promise try finally attesa componente
livello: medio
prova: esegui

```jsx
import { useState } from 'react'

function PulsanteAsync({ onClick, children }) {
  const [attesa, setAttesa] = useState(false)
  async function alClic() {
    setAttesa(true)
    try { await onClick() } finally { setAttesa(false) }
  }
  return <button disabled={attesa} onClick={alClic}>{attesa ? 'Attendi…' : children}</button>
}

export default () => <PulsanteAsync onClick={() => new Promise((r) => setTimeout(r, 500))}>Salva</PulsanteAsync>
```

## Un campo riusabile con etichetta ed errore {#pattern-campo-riusabile}
sintassi: <Campo etichetta="Nome" errore="…" {...props} />
cosa: Un componente raccoglie etichetta, campo e messaggio d’errore collegati con `useId`: ogni modulo li usa uguali, già accessibili.
cerca: campo form riusabile label errore useId aria-describedby input componente accessibile
livello: medio
prova: esegui
vedi: react.form-errore-accessibile

```jsx
import { useId } from 'react'

function Campo({ etichetta, errore, ...resto }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id}>{etichetta}</label>
      <input id={id} aria-invalid={Boolean(errore)} aria-describedby={errore ? `${id}-e` : undefined} {...resto} />
      {errore && <p id={`${id}-e`} role="alert">{errore}</p>}
    </div>
  )
}

export default () => <Campo etichetta="Email" type="email" errore="Indirizzo non valido" />
```

## Modificare un valore sul posto {#pattern-modifica-sul-posto}
sintassi: modifica ? <input … /> : <span>{testo}</span>
cosa: Lo stato `modifica` alterna la visualizzazione e un campo: il testo si cambia con un doppio clic o un pulsante, senza cambiare pagina.
cerca: inline edit modifica sul posto doppio clic campo editabile salva annulla alterna
livello: medio
prova: esegui

```jsx
import { useState } from 'react'

export default function Nome({ iniziale = 'Anna Bianchi' }) {
  const [testo, setTesto] = useState(iniziale)
  const [modifica, setModifica] = useState(false)
  if (modifica) {
    return <input autoFocus value={testo} onChange={(e) => setTesto(e.target.value)}
      onBlur={() => setModifica(false)} onKeyDown={(e) => e.key === 'Enter' && setModifica(false)} />
  }
  return <span onDoubleClick={() => setModifica(true)}>{testo}</span>
}
```
