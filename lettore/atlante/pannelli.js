// Riutilizza il dettaglio della tabella, così copia, prove e note hanno un solo stato.
import { ctx } from '../contesto.js'
import { $ } from '../util.js'

const largo=matchMedia('(min-width: 1000px)')
let riga, contenitore, preferenza
export function liberaPannello() {
  const box=$('#laterale')
  if(!box)return
  if(contenitore){
    contenitore.append(...$('#lettura').childNodes)
    contenitore.parentElement.hidden=true
    riga.classList.remove('aperta')
    $('.apri',riga)?.setAttribute('aria-expanded','false')
  }
  contenitore=null;riga=null;box.hidden=true
  document.body.classList.remove('affiancato')
}
export function aDestra(tr,apri){
  if(!preferenza||!largo.matches)return false
  if(tr===riga&&apri!==true){liberaPannello();ctx.ultimaAperta=null;return true}
  if(apri===false)return false
  liberaPannello()
  riga=tr
  contenitore=tr.nextElementSibling.firstElementChild
  $('#lettura').replaceChildren(...contenitore.childNodes)
  const v=ctx.D.perId.get(tr.dataset.id)
  $('#nome-voce').textContent=v.t
  $('#descrizione-voce').innerHTML=v.c||''
  tr.nextElementSibling.hidden=true
  tr.classList.add('aperta')
  $('.apri',tr).setAttribute('aria-expanded','true')
  $('#laterale').hidden=false
  $('#laterale').scrollTop=0
  document.body.classList.add('affiancato')
  return true
}
export function preparaPannelli(apriRiga) {
  const l=$('#larghezza'), interruttore=$('#posizione')
  preferenza=ctx.memoria.leggi('a-destra',false)
  function misura(){
    document.documentElement.style.setProperty('--dettaglio',l.value+'%')
    $('#quanto').textContent=l.value+'%'
  }
  l.value=ctx.memoria.leggi('larghezza',38);misura()
  l.oninput=misura
  l.onchange=()=>ctx.memoria.scrivi('larghezza',+l.value)
  function sposta(){
    const prima=riga||$('#principale tr.riga.aperta:not([hidden])')
    liberaPannello()
    interruttore.setAttribute('aria-pressed',String(preferenza))
    interruttore.textContent=preferenza?'Dettaglio a destra':'Dettaglio sotto'
    if(prima){apriRiga(prima,true);prima.scrollIntoView({block:'nearest'})}
  }
  interruttore.onclick=()=>{preferenza=!preferenza;ctx.memoria.scrivi('a-destra',preferenza);sposta()}
  largo.addEventListener('change',sposta)
  sposta()
  $('#chiudi-lettura').onclick=()=>{
    const b=riga?.querySelector('.apri')
    liberaPannello();ctx.ultimaAperta=null;b?.focus()
  }
  const indice=$('#alterna-indice')
  function imposta(v){
    document.body.classList.toggle('senza-indice',!v)
    indice.setAttribute('aria-pressed',String(v))
  }
  imposta(ctx.memoria.leggi('indice-visibile',true))
  indice.onclick=()=>{
    const v=document.body.classList.contains('senza-indice')
    imposta(v);ctx.memoria.scrivi('indice-visibile',v)
  }
  document.addEventListener('keydown',ev=>{
    if(ev.key==='Escape'&&riga&&!document.querySelector('dialog[open]'))$('#chiudi-lettura').click()
  })
}
