// I moduli sono script locali con nomi scelti in fase di compilazione.
// La rotta e le ricerche non possono specificare percorsi da eseguire.
import pacchetti from '../../registro/api.json' with { type: 'json' }
import { apriBlob } from '../dati.js'
import { e } from '../util.js'
import { hashDi } from '../stato.js'
import { ctx } from '../contesto.js'

import { nelGruppo, percorsiPrincipali } from '../../registro/priorita.mjs'

const carichi = new Map(), attesi = new Map()
const tipi = ['classe','tipo','costruttore','metodo','funzione','proprietà','evento','segnale','campo','attributo','macro','costante','modulo','eccezione','trait','elemento','regola','selettore','simbolo','slot','namespace','struttura','enumerazione','variabile']
export const selettore = (chiave, titolo, valori, f) =>
  `<label class="scelta"><span>${titolo}</span><select data-fa="filtro" data-chiave="${chiave}"><option value="">Tutti</option>${valori.map(([id,n])=>`<option value="${e(id)}"${f[chiave]===id?' selected':''}>${e(n)}</option>`).join('')}</select></label>`

export function filtriExtra(f) {
  const cat = ctx.D.cataloghi.find(c=>c.id===f.cat)
  const arg = ctx.D.argomenti.filter(a=>!cat||a.cat===cat.id)
  const lingue = [...new Set(ctx.D.cataloghi.map(c=>c.lingua).filter(Boolean))].sort()
  const piattaforme = ['Desktop','Web','Mobile','Server','Terminale','Dati','Grafica','Embedded']
  return [
    selettore('gruppo','Gruppo',percorsiPrincipali.map(g=>[g.id,g.titolo]),f),
    selettore('lingua','Linguaggio',lingue.map(x=>[x,x]),f),
    selettore('ambito','Ambito',piattaforme.map(x=>[x,x]),f),
    f.modo==='api'?'':selettore('arg','Argomento',arg.filter(a=>cat||a.id===f.arg).map(a=>[a.id,a.titolo]),f),
    selettore('versione','Versione API',pacchetti.filter(p=>nelGruppo(p.cat,f.gruppo)&&(!cat||p.cat===cat.id||p.id===f.versione)).map(p=>[p.id,p.titolo+' '+p.ver]),f),
    selettore('membro','Tipo API',tipi.map(t=>[t,t]),f)
  ].join('')
}

export function modalita(r) {
  return `<nav class="modi" aria-label="Modalità di ricerca">${[['','Tutto'],['esempi','Esempi e ricette'],['api','Riferimento API']].map(([modo,n])=>{
    const f={...r.filtri,modo}
    if(modo==='esempi'){delete f.versione;delete f.membro}
    if(modo==='api'){delete f.racc;delete f.lv;delete f.arg}
    return `<a href="${e(hashDi({...r,filtri:f}))}" ${(r.filtri?.modo||'')===modo?'aria-current="page"':''}>${n}</a>`
  }).join('')}</nav>`
}

function carica(p) {
  if (!carichi.has(p.id)) {
    const promessa=new Promise((ok,no)=>{
      const script=document.createElement('script')
      const fine=()=>{attesi.delete(p.id);script.remove()}
      const fallito=()=>{fine();carichi.delete(p.id);no(new Error(p.id))}
      attesi.set(p.id, async testo=>{
        fine()
        try {
          const [righe,basi]=await apriBlob(testo)
          if (righe.length!==p.n) throw Error()
          ok({righe,basi,nomi:righe.map(r=>r[0].toLowerCase())})
        } catch {fallito()}
      })
      script.src=`moduli/${p.id}.js`
      script.onerror=fallito
      script.onload=()=>{if(attesi.has(p.id))fallito()}
      document.head.append(script)
    })
    carichi.set(p.id,promessa)
  }
  return carichi.get(p.id)
}

// Segue le classi base soltanto per la classe richiesta, senza duplicare i dati.
function eredita(basi,testo) {
  const nomi=new Set(), parti=testo.split('.')
  const classe=parti.at(-2)
  if(!classe)return nomi
  function visita(n){
    for(const b of basi[n]??[]){
      const nome=b.toLowerCase()+'.'+parti.at(-1)
      if(!nomi.has(nome)){nomi.add(nome);visita(b)}
    }
  }
  for(const n of Object.keys(basi)) if(n.toLowerCase().endsWith('.'+classe))visita(n)
  return nomi
}
import { esempioApi } from './legami.js'
// Ricerca binaria sull'indice compatto. Le triple devono iniziare sul confine di una chiave.
function contiene(indice,k){
  let a=0,b=indice.length/3
  while(a<b){
    const c=(a+b)>>>1,v=indice.slice(3*c,3*c+3)
    if(v===k)return true
    if(v<k)a=c+1
    else b=c
  }
  return false
}
export function catalogoApi(id,lista=pacchetti){
  const righe=lista.filter(p=>!id||p.cat===id)
  return righe.length?`<nav class="modi" aria-label="Versioni disponibili">${righe.map(p=>{
    const hash=hashDi({vista:'cerca',testo:'',filtri:{cat:p.cat,modo:'api',versione:p.id}})
    return `<a href="${e(hash)}">${e(p.titolo)} · ${e(p.ver)} <small>${p.n.toLocaleString('it')} voci</small></a>`
  }).join('')}</nav>`:''
}
export function avviaApi(){
  globalThis.registraAtlante=(id,dati)=>attesi.get(id)?.(dati)
}
export async function mostraApi(r) {
  const box=document.querySelector('#schede-api')
  if(!box)return
  const vista=box.closest('.vista-cerca')
  const f=r.filtri||{}
  const pref=ctx.risultati?.cat||f.cat
  const q=(ctx.risultati?.cat?r.testo.replace(/^[\w#+-]+:\s*/,''):r.testo).trim().toLowerCase().replace(/\(.*$/,'')
  const chiavi=q.match(/[a-z0-9_]{3,}/g)||[]
  const versioni=pacchetti.filter(p=>nelGruppo(p.cat,f.gruppo)&&(!pref||pref===p.cat)&&(!f.versione||f.versione===p.id)
    &&(!f.lingua||f.lingua===ctx.D.catPerId.get(p.cat)?.lingua||f.lingua===p.lingua.toLowerCase())
    &&(!f.area||f.area===ctx.D.catPerId.get(p.cat)?.area)
    &&(!f.ambito||inAmbito(ctx.D.catPerId.get(p.cat),f.ambito))
    &&chiavi.every(w=>p.cat===w||p.titolo.toLowerCase()===w||Array.from({length:w.length-2},(_,i)=>w.slice(i,i+3)).every(k=>contiene(p.indice,k))))
  if(!q&&!f.versione&&!pref&&!f.membro){
    box.hidden=false
    box.innerHTML='<h2>Esplora per versione</h2><p>Indici parziali. Seleziona un pacchetto per sfogliare i nomi e le dichiarazioni rilevate.</p>'+catalogoApi('',versioni)
    return
  }
  if (f.modo==='esempi'||(f.modo!=='api'&&(q.includes(' ')||q.length<3||!versioni.length||f.racc||f.lv||f.arg))){box.hidden=true;return}
  box.hidden=false
  box.textContent='Consulto gli indici API locali…'
  await new Promise(resolve=>setTimeout(resolve,110))
  if(!box.isConnected)return
  const esiti=await Promise.allSettled(versioni.map(carica))
  if(!box.isConnected)return
  const risultati=new Map(), errori=[]
  const confronto=[]
  esiti.forEach((esito,j)=>{
    const p=versioni[j]
    if(esito.status==='rejected'){errori.push(p.id);return}
    const {righe,nomi,basi}=esito.value
    const eredi=eredita(basi,q)
    const parole = q.split(/\s+/).filter(t=>t!==p.cat&&t!==p.titolo.toLowerCase())
    if(!parole.some(Boolean) && f.modo!=='api' && !f.versione && !f.membro)return
    for(let i=0; i<nomi.length;i++){
      const n=nomi[i],erede=eredi.has(n)
      if(!erede&&!parole.every(x=>n.includes(x)))continue
      const [nome,tipo,firma,rif]=righe[i]
      if(f.membro&&f.membro!==tipo)continue
      const punti=n===q||n.endsWith('.'+q)||n.endsWith('::'+q)||erede?0:n.startsWith(q)||n.includes('.'+q)?1:2
      const key=[p.cat,nome,tipo,firma].join('|')
      if(!risultati.has(key))risultati.set(key,{nome,tipo,firma,punti,p,versioni:[],erede,rif})
      const trovato=risultati.get(key)
      if(!trovato.versioni.includes(p.ver))trovato.versioni.push(p.ver)
    }
  })
  const lista=[...risultati.values()].sort((a,b)=>a.punti-b.punti||a.nome.length-b.nome.length)
  if(!lista.length&&!errori.length&&f.modo!=='api'){box.hidden=true;return}
  if(lista.length && !ctx.risultati?.voci.length){
    vista.querySelector('.vuoto')?.remove()
    vista.querySelector('.conteggio')?.remove()
  }
  if(lista[0]?.punti===0)vista.querySelector('.testata-cerca').after(box)
  box.innerHTML=`<h2>Riferimento API · ${lista.length.toLocaleString('it')}</h2>
  ${errori.length?`<p role="alert">Non riesco ad aprire ${e(errori.join(', '))}. Estrai di nuovo lo ZIP completo o ricarica il sito.</p>`:''}
  <p>${lista.length?'Nomi e firme da SDK e indici documentali. Copertura parziale.':'Nessuna firma negli indici disponibili. Prova il nome di una classe o rimuovi un filtro.'}</p>`
  let limite=0
  function pagina(){
    box.querySelector('.altre-firme')?.remove()
    const passo=f.modo==='api'?50:6
    for(const x of lista.slice(limite,limite+passo)){
      const link=new URL(x.rif||'',x.p.fonte)
      const fonte=link.origin===new URL(x.p.fonte).origin?link.href:x.p.fonte
      const esempi=esempioApi(x.p.cat,x.nome,true)
      const firma = x.firma.startsWith('(')?x.nome+x.firma:x.firma.includes(x.nome.split('.').at(-1))?x.firma:x.nome+' · '+x.firma
      box.insertAdjacentHTML('beforeend',`<details class="firma"><summary><code>${e(x.nome)}</code> · ${e(x.tipo)} ${x.erede?'ereditato':''}<small>${e(x.p.titolo)} · ${e(x.versioni.join(' / '))}</small></summary>
        <code>${e(x.firma?firma:x.nome+' · simbolo documentato')}</code><p><button class="pillola confronta-firma" type="button" aria-pressed="false">Affianca</button> ${esempi.map(id=>`<a href="#v/${e(id)}">${e(ctx.D.perId.get(id)?.t||'Esempio pratico')}</a> · `).join('')}<a href="${e(fonte)}" target="_blank" rel="noopener noreferrer">Fonte ufficiale ↗</a></p></details>`)
      const pulsante=box.lastElementChild.querySelector('.confronta-firma')
      pulsante.onclick=()=>{
        const i=confronto.findIndex(a=>a.pulsante===pulsante)
        if(i!==-1)confronto.splice(i,1)
        else {
          if(confronto.length===2)confronto.shift()
          confronto.push({pulsante,x,descrizione:x.firma?firma:x.nome})
        }
        for(const b of box.querySelectorAll('.confronta-firma')){
          const attivo=confronto.some(a=>a.pulsante===b)
          b.setAttribute('aria-pressed',String(attivo))
          b.textContent=attivo?'Rimuovi dal confronto':'Affianca'
        }
        box.querySelector('.coppia')?.remove()
        if(confronto.length){
          box.querySelector('h2').insertAdjacentHTML('afterend',`<section class="coppia" aria-label="Confronto API">${confronto.map(({x,descrizione})=>`<div><b>${e(x.p.titolo)} · ${e(x.versioni.join(', '))}</b><pre>${e(descrizione)}</pre></div>`).join('')}${confronto.length===1?'<p>Apri una seconda firma e premi Affianca.</p>':''}</section>`)
          box.querySelector('.coppia').scrollIntoView({block:'center'})
        }
      }
    }
    limite+=passo
    if(limite<lista.length){
      const b=document.createElement('button');b.className='pillola altre-firme';b.textContent='Altre firme';b.onclick=pagina;box.append(b)
    }
  }
  pagina()
}
export function inAmbito(c,ambito) {
  const aree={Desktop:['desktop'],Web:['web','react'],Mobile:['mobile'],Server:['server','cloud','reti'],Terminale:['terminale','devops','automazione'],Dati:['ia','database','documenti'],Grafica:['giochi','grafica','media'],Embedded:['embedded']}
  return aree[ambito]?.includes(c?.area)||ambito==='Mobile'&&['rn','maui','flutter','compose','swiftui'].includes(c?.id)
}
