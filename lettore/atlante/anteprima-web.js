// Il campione del lettore usa lo stesso modello della vista e non apre alcuna connessione.
import {campione,euro,iniziale,riepilogo,seleziona,valore} from '../../strumenti/laboratori-web/dominio/inventario.mjs'
import {e} from '../util.js'

function risultati(filtri,selezione){
  const righe=seleziona(campione(),filtri)
  const p=righe.find(x=>x.id===selezione)
  const t=riepilogo(righe)
  return `<p class="web-riepilogo" role="status"><span>Articoli <b>${t.articoli}</b></span>
    <span>Pezzi <b>${t.pezzi}</b></span><span>Valore <b>${e(t.valore)}</b></span></p>
    <div class="web-elenco">${righe.map(r=>`<button type="button" data-web-riga="${r.id}" aria-pressed="${p===r}">
      <b>${e(r.nome)}</b><span>${r.pezzi?r.pezzi+' pz':'Esaurito'}</span><span>${e(euro(valore(r)))}</span></button>`).join('')||'<p>Nessun prodotto trovato.</p>'}</div>
    <div class="mag-esito" aria-live="polite">${p?`<small>${e(p.nome)} · prezzo unitario ${e(euro(p.centesimi))}</small><b>${p.pezzi} × ${e(euro(p.centesimi))} = ${e(euro(valore(p)))}</b>`:'Scegli una riga per vedere il calcolo.'}</div>`
}
export function anteprimaWeb(){
  return `<section class="lab-col web-prova" aria-label="Magazzino interattivo">
    <header><h2>Prova i filtri</h2><small>Campione locale</small></header>
    <div class="web-campi">
      <label>Nome prodotto<input type="search" name="testo" maxlength="80" placeholder="Cerca per nome"></label>
      <label>Disponibilità<select name="stato">
        <option value="tutti">Tutti</option><option value="presenti">In magazzino</option><option value="esauriti">Esauriti</option>
      </select></label>
      <label>Ordina per<select name="ordine">
        <option value="id">Codice</option><option value="nome">Nome A–Z</option><option value="valore">Valore decrescente</option>
      </select></label>
      <button type="button" data-web-reset>Azzera</button>
    </div>
    <div class="web-risultati">${risultati(iniziale,2)}</div>
  </section>`
}

function cambia(box,id){
  const parametri=Object.fromEntries([...box.querySelectorAll('input,select')].map(el=>[el.name,el.value]))
  box.querySelector('.web-risultati').innerHTML=risultati(parametri,id)
}
export function collegaAnteprimaWeb(){
  document.addEventListener('input',ev=>{
    const box=ev.target.closest('.web-prova')
    if(!box)return
    cambia(box,Number(box.querySelector('[aria-pressed=true]')?.dataset.webRiga))
  })
  document.addEventListener('click',ev=>{
    const b=ev.target.closest('button[data-web-riga],button[data-web-reset]')
    if(!b)return
    const box=b.closest('.web-prova')
    if(!box)return
    if(b.hasAttribute('data-web-reset')){
      for(const el of box.querySelectorAll('input,select'))el.value=iniziale[el.name]
      cambia(box,null)
      box.querySelector('input').focus()
    }else{
      cambia(box,Number(b.dataset.webRiga))
      box.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
    }
  })
}
