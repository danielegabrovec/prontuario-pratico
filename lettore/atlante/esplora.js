// I tre punti di ingresso sulla copertina condividono la scelta con l'indice laterale.
import { ctx } from '../contesto.js'
import { e } from '../util.js'
import { ramiTrasversali } from './percorsi.js'

export function selettoreHome(){
  const corrente=ctx.memoria.leggi('percorso',0)
  return `<nav class="cambia-via" aria-label="Esplora per">${['Tecnologia','Attività','Tipo di progetto'].map((nome,i)=>`<button data-via="${i}" aria-pressed="${corrente===i}">${nome}</button>`).join('')}</nav>
  <div id="altri-indici"></div>`
}
export function aggiornaHome(){
  const altro=document.getElementById('altri-indici')
  if(!altro)return
  const modo=ctx.memoria.leggi('percorso',0)
  const aree=document.querySelector('.home .aree')
  aree.hidden=!!modo
  for(const b of document.querySelectorAll('[data-via]'))b.setAttribute('aria-pressed',String(+b.dataset.via===modo))
  if(!modo){altro.replaceChildren();return}
  altro.innerHTML=`<h2 class="sezione">${e(modo===1?'Attività':'Tipi di progetto')}</h2><ul class="albero">${ramiTrasversali(modo,'#/')}</ul>`
}
export function collegaHome(){
  document.addEventListener('click',ev=>{
    const b=ev.target.closest('button[data-via]')
    if(!b)return
    ctx.memoria.scrivi('percorso',+b.dataset.via)
    aggiornaHome()
  })
}
