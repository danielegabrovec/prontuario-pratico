// Confronta la stessa operazione nei quattro ambienti. La vista resta separata dalla logica.
import { ctx } from '../contesto.js'
import { e } from '../util.js'
import { linkApi } from './legami.js'

const nomi={tkinter:'Tkinter',pyside:'PySide6 Widgets',pyqt:'PyQt6',qml:'QML con PySide6'}
const pacchetto='<a href="moduli/laboratori-python.zip" download>Scarica i laboratori Python</a>'
const servizi='<a href="moduli/laboratori-servizi.zip" download>Scarica API, Razor e SQL</a>'
export const laboratorioPython=v=>Object.hasOwn(nomi,v.cat)&&v.id.startsWith(v.cat+'.lab-')
export const laboratorioServizi=v=>['fastapi','razor','sqlserver'].includes(v.cat)
const indice=k=>`#confronta/python.${e(k)}`

export function pulsantiLaboratorio(c){
  if(Object.hasOwn(nomi,c.id))
    return `<nav class="modi"><a href="${indice('saluto')}">Interfacce Python a confronto</a>${pacchetto}</nav>`
  if(laboratorioServizi({cat:c.id}))return `<nav class="modi">${servizi}</nav>`
  return ''
}

function progetto(v,figura){
  const k=v.id.split('.lab-')[1]
  const elenco=v.p.map(p=>{
    const file=p.l==='qml'?'vista.qml':p.t.startsWith('# file: archivio.py')?'archivio.py':'vista.py'
    return figura(p.t,p.l,{titolo:file})
  }).join('')
  return `<details class="guida-desktop"><summary>Vista e preparazione</summary>
    <p>Estrai lo ZIP e apri il terminale dove trovi <code>avvia.py</code>. ${v.cat==='tkinter'?'Usa Python con Tk.':'Installa '+(v.cat==='pyqt'?'PyQt6':'PySide6')+' nell’ambiente del progetto.'}</p>
    ${figura('python avvia.py '+v.cat+' '+k,'powershell',{titolo:'Esegui'})}
    <p>Cartella <code>${v.cat}/${e(k)}</code></p>${elenco}
  </details>${figura(v.k.t,'python',{titolo:'logica.py',uscita:v.u})}`
}
export function dettaglioPython(v,figura){
  const k=v.id.split('.lab-')[1]
  return `<div class="modi"><a href="${indice(k)}" data-apri-python="${v.cat}">Confronta le interfacce</a>${pacchetto}</div>${progetto(v,figura)}`
}
export function dettaglioServizi(v,figura){
  const k=v.id.split('.')[1]
  const cartella=v.cat==='fastapi'?'fastapi/'+k:v.cat==='razor'?'razor/Pages':'sqlserver'
  const nome=v.cat==='fastapi'?'server.py':v.cat==='razor'?'Vista_'+k+'.cshtml':k+'.sql'
  const frammento=figura(v.k.t,v.k.l,{titolo:cartella+'/'+nome,uscita:v.u})
  let extra=''
  if(v.cat==='fastapi'){
    extra=`<p>Estrai lo ZIP. Dalla radice estratta, dopo aver installato i requisiti, esegui la richiesta con HTTPX in memoria.</p>
    ${figura('python '+cartella+'/verifica.py','powershell',{titolo:'Prova locale'})}
    ${figura(v.p[0].t,'python',{titolo:'Richiesta dentro async def main()'})}`
  }
  if(v.cat==='razor')extra=figura(v.p[0].t,'csharp',{titolo:nome+'.cs'})
  if(v.cat==='sqlserver')extra='<p>Apri il file .sql in una finestra di query di SQL Server collegata al tuo ambiente di prova. Seleziona tempdb ed esegui tutto il batch con F5.</p>'
  return `<div class="modi">${servizi}</div>${frammento}${extra}`
}

function visibili(){
  const salvati=ctx.memoria.leggi('confronto-python',[])
  const selezione=Object.keys(nomi).filter(id=>Array.isArray(salvati)&&salvati.includes(id))
  return selezione.length?selezione:['tkinter','pyside','pyqt']
}

export function confrontoPython(k,{figura,briciole,badge}){
  const esempio=ctx.D.perId.get('tkinter.lab-'+k)
  if(!esempio)return null
  const gruppi=ctx.D.catPerId.get('tkinter').argomenti.map(id=>ctx.D.argPerId.get(id)).filter(a=>a.id.startsWith('tkinter.lab-'))
  const opzioni=gruppi.map(a=>`<optgroup label="${e(a.titolo.replace('Laboratorio · ',''))}">${a.voci.map(id=>{
    const chiave=id.split('.lab-')[1]
    return `<option value="${e(chiave)}"${chiave===k?' selected':''}>${e(ctx.D.perId.get(id).t)}</option>`
  }).join('')}</optgroup>`).join('')
  const vis=visibili()
  const tasti=Object.entries(nomi).map(([id,titolo])=>`<button data-python="${id}" aria-pressed="${vis.includes(id)}">${titolo}</button>`).join('')
  const colonne=vis.map(cat=>{
    const v=ctx.D.perId.get(cat+'.lab-'+k)
    return `<article class="lab-col" data-catalogo="${cat}">
      <header><h2>${nomi[cat]}</h2>${badge(v.st)}</header>
      ${progetto(v,figura)}
      <div class="modi"><a href="#v/${v.id}">Scheda</a>${linkApi(v)}
      <button data-lavoro="scheda" data-id="${v.id}">＋ Scheda</button>
      <button data-lavoro="nota" data-id="${v.id}">Note e codice</button></div>
    </article>`
  }).join('')
  return `<div class="vista-confronta lab-desktop lab-python">
    ${briciole([['Confronta','#confronta'],['Interfacce Python']])}
    <header class="testata"><p class="occhiello">Laboratori · Python 3</p><h1>Interfacce Python</h1>
    <div class="modi"><label class="scelta"><span>Operazione</span><select id="caso-desktop" data-via-lab="python">${opzioni}</select></label>${pacchetto}</div>
    <p>${esempio.c}</p><p class="intro">${esempio.n}</p></header>
    <div class="modi" role="group" aria-label="Interfacce visibili">${tasti}</div>
    <div class="lab-coppia" data-quante="${vis.length}">${colonne}</div>
  </div>`
}
export function collegaPython(disegna){
  document.addEventListener('click',ev=>{
    const b=ev.target.closest('[data-python],[data-apri-python]')
    if(!b)return
    const id=b.dataset.python||b.dataset.apriPython
    if(!Object.hasOwn(nomi,id))return
    const s=new Set(visibili())
    if(b.dataset.apriPython)s.add(id)
    else if(!s.delete(id))s.add(id)
    if(!s.size)return
    ctx.memoria.scrivi('confronto-python',[...s])
    if(b.dataset.python){
      disegna({daRicerca:true})
      document.querySelector(`[data-python="${id}"]`)?.focus({preventScroll:true})
    }
  })
}
