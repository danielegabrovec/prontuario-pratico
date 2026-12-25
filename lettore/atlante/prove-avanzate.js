// I filtri riusano il dominio TypeScript del server. La gara è una dimostrazione in memoria.
import {filtra} from '../../strumenti/dati-avanzati/node/ricerca.ts'
import {e} from '../util.js'
import esiti from '../../verifiche/avanzati.json' with {type:'json'}

const prodotti=['Quaderno','Penna','Gomma','Caffè nero','Penna blu','Caffè in grani','Agenda'].map((nome,i)=>({
  id:i+1,nome,pezzi:[4,2,0,4,10,1,3][i],centesimi:125,versione:'demo'
}))
function risultati(parametri){
  const righe=filtra(prodotti,parametri)
  return `<p>${righe.length} ${righe.length===1?'risultato':'risultati'} su ${prodotti.length}</p>
  <ul>${righe.map(r=>`<li><b>${e(r.nome)}</b><span>${r.pezzi} pz</span></li>`).join('')||'<li>Nessun prodotto trovato.</li>'}</ul>`
}
export function laboratorioRicerca(){
  const m=esiti.misure
  const formato=x=>x.toLocaleString('it-IT',{maximumFractionDigits:4})
  return `<section class="lab-col av-ricerca"><h2>Prova la ricerca</h2>
    <p>Qui usi il filtro TypeScript su sette articoli. Prova “pena” con un solo errore oppure “caffe” come prefisso. Per FTS5 e BM25 esegui il progetto SQLite.</p>
    <form class="web-campi" aria-label="Ricerca locale">
      <label>Nome<input name="q" value="pena" type="search" maxlength="80"></label>
      <label>Modalità<select name="modo">
        <option value="simile">Un errore al massimo</option><option value="prefisso">Inizia con</option>
        <option value="contiene">Contiene</option><option value="parole">Tutte le parole</option>
      </select></label>
      <label>Almeno quanti pezzi<input name="minimo" type="number" min="0" max="1000000" value="0"></label>
      <button type="button" data-av-tutti>Mostra tutti</button>
    </form>
    <div class="av-risultati" aria-live="polite">${risultati(new URLSearchParams('modo=simile&q=pena'))}</div>
    <details class="guida-desktop"><summary>Quanto costa la ricerca · 20.000 righe</summary>
      <p>Tempo in millisecondi per ottenere gli stessi dieci codici su SQLite. Cinque letture di riscaldamento e cinquanta misurate.</p>
      <table><thead><tr><th>Metodo</th><th>Mediana</th><th>p95</th></tr></thead><tbody>
      ${[['Scansione',m.scansione],['Indice',m.indice],['FTS5',m.fts]].map(([nome,t])=>`<tr><th>${nome}</th><td>${formato(t.mediana)}</td><td>${formato(t.p95)}</td></tr>`).join('')}
      </tbody></table>
      <p>Il prefisso è all’inizio di una parola singola. FTS5 può trovare anche termini interni a descrizioni più lunghe.</p>
    </details></section>`
}
function aggiorna(form){
  const box=form.parentElement.querySelector('.av-risultati')
  if(!form.checkValidity()){box.textContent='Inserisci una quantità intera tra 0 e 1.000.000.';return}
  const dati=new URLSearchParams(new FormData(form))
  if(!dati.get('minimo'))dati.set('minimo','0')
  box.innerHTML=risultati(dati)
}

export function gara(){
  return `<section class="lab-col av-gara" data-versione="1">
    <h2>Chi salva per primo?</h2>
    <p>Simulazione locale. Due postazioni leggono quattro pezzi con la stessa versione. Scegli chi salva, poi prova l’altra modifica.</p>
    <div class="mag-esito" aria-live="polite"><small>Archivio · versione 1</small><b>4 pezzi</b></div>
    ${[8,9].map((n,i)=>`<div class="av-posto" data-letta="1">
      <b>Postazione ${i?'B':'A'} · ${n} pezzi</b>
      <div class="modi"><button data-av-salva="${n}">Salva ${n} pezzi</button><button data-av-leggi>Rileggi</button></div>
      <p role="status">Versione letta · 1</p></div>`).join('')}
    <div class="modi"><button data-av-riparti>Riparti</button></div>
    <p>Le prove HTTP con i server reali richiedono un esito 200 e uno 412. Dopo un conflitto rileggi e valuta il dato prima di inviare di nuovo la modifica.</p></section>`
}
export function collegaProveAvanzate(){
  document.addEventListener('input',ev=>{
    const f=ev.target.closest('.av-ricerca form')
    if(f)aggiorna(f)
  })
  document.addEventListener('submit',ev=>{if(ev.target.matches('.av-ricerca form'))ev.preventDefault()})
  document.addEventListener('click',ev=>{
    const b=ev.target.closest('button')
    if(!b)return
    if(b.hasAttribute('data-av-tutti')){
      const f=b.form
      f.elements.q.value=''
      f.elements.modo.value='prefisso'
      f.elements.minimo.value=0
      aggiorna(f)
      f.elements.q.focus()
      return
    }
    const box=b.closest('.av-gara')
    if(!box)return
    const posto=b.closest('.av-posto')
    const versione=box.dataset.versione
    if(b.hasAttribute('data-av-riparti')){
      const padre=box.parentElement
      box.outerHTML=gara()
      padre.querySelector('[data-av-salva]').focus()
    }else if(b.hasAttribute('data-av-leggi')){
      posto.dataset.letta=versione
      posto.querySelector('p').textContent='Versione letta · '+versione
    }else if(b.dataset.avSalva){
      const stato=posto.querySelector('p')
      if(posto.dataset.letta!==versione){
        stato.textContent='412 · Versione superata. Rileggi prima di salvare.'
        return
      }
      const nuova=String(Number(versione)+1)
      box.dataset.versione=posto.dataset.letta=nuova
      box.querySelector('.mag-esito small').textContent='Archivio · versione '+nuova
      box.querySelector('.mag-esito b').textContent=b.dataset.avSalva+' pezzi'
      stato.textContent='200 · Salvato con versione '+nuova
    }
  })
}
