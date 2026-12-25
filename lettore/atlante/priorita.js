import { ctx } from '../contesto.js'
import { e } from '../util.js'
import { gruppoDi, percorsiPrincipali } from '../../registro/priorita.mjs'

const nomi={pyside:'PySide6',qml:'QML',qt:'Qt 6',aspnet:'ASP.NET Core',http:'HTTP e REST',razor:'Razor Pages',mysql:'MySQL e MariaDB'}
export function accessiPrincipali(){
  const attivo=gruppoDi(ctx.memoria.leggi('gruppo-home','python'))||percorsiPrincipali[0]
  return `<section class="scorciatoie" aria-label="Tecnologie in primo piano">
    <div class="piste">${percorsiPrincipali.map(g=>`<button data-gruppo="${g.id}" aria-pressed="${attivo.id===g.id}">${e(g.titolo)}</button>`).join('')}</div>
    <div class="collegamenti-gruppo">${link(attivo)}</div>
  </section>`
}
function link(g){
  return g.cataloghi.filter(id=>ctx.D.catPerId.has(id)).map(id=>`<a href="#c/${id}">${e(nomi[id]||ctx.D.catPerId.get(id).titolo)}</a>`).join('')+
    `<a class="cerca-gruppo" href="#cerca/?gruppo=${g.id}">Cerca nel gruppo →</a>`
}
export function collegaPriorita(){
  document.addEventListener('click',ev=>{
    const b=ev.target.closest('button[data-gruppo]')
    if(!b)return
    const g=gruppoDi(b.dataset.gruppo)
    if(!g)return
    const box=b.closest('.scorciatoie')
    ctx.memoria.scrivi('gruppo-home',g.id)
    for(const x of box.querySelectorAll('button'))x.setAttribute('aria-pressed',String(x===b))
    box.querySelector('.collegamenti-gruppo').innerHTML=link(g)
  })
}
