import {ctx} from '../contesto.js'
import {e} from '../util.js'
import {linkApi} from './legami.js'
import {anteprimaWeb} from './anteprima-web.js'
import fonti from '../../registro/laboratorio-web.json' with {type:'json'}
import servizi from '../../registro/laboratorio-net.json' with {type:'json'}

const sezioni={webcoppie:'JS e TypeScript',weblayout:'HTML e CSS',webdom:'DOM',webreact:'React',
  webnext:'Next.js',webnode:'Node e SQLite',webrest:'Servizi REST',webelectron:'Electron'}
const nomi={js:'JavaScript',ts:'TypeScript',html:'HTML',css:'CSS',dom:'DOM',react:'React',node:'Node.js',next:'Next.js',electron:'Electron'}
const zip='<a href="moduli/laboratori-web.zip" download>Scarica i sorgenti web</a>'
const rotta=(via,id)=>'#confronta/'+via+'.'+id
const slug=id=>id.split('.scorta-')[1]
const ids=Object.keys(fonti)
const chiave=id=>fonti[id].via==='webcoppie'?slug(id):id
const elenco=via=>ids.filter(id=>fonti[id].via===via&&!id.startsWith('ts.'))
const prima=via=>rotta(via,chiave(elenco(via)[0]))
export const delWeb=v=>Object.hasOwn(fonti,v.id)
export function titoloWeb(k){
  const via=k?.split('.')[0]
  return Object.hasOwn(sezioni,via)?'Magazzino web · '+sezioni[via]:null
}
export function linkWeb(c){
  const id=ids.find(k=>k.startsWith(c.id+'.'))
  if(!id)return ''
  return `<nav class="modi"><a href="${rotta(fonti[id].via,chiave(id))}">Magazzino web · ${sezioni[fonti[id].via]}</a>${zip}</nav>`
}
function istruzioni(v){
  const f=fonti[v.id]
  if(f.caso)return ['node esercizi/avvia.mjs '+f.caso,'Leggi le due uscite dello stesso esercizio. Per ripetere tutte le verifiche usa npm test.']
  if(v.cat==='next')return ['npm run sito\nnpm run next','Avvia prima npm start in un altro terminale. Apri http://127.0.0.1:5191/ e seleziona un prodotto.']
  if(v.cat==='electron')return ['npx install-electron\nnpm run build\nnpm run desktop','Avvia prima npm start in un altro terminale. Prova il filtro e riapri la finestra. Per il pacchetto Windows usa npm run pacchetto.']
  return ['npm run build\nnpm start','Apri http://127.0.0.1:5190/'+(v.cat==='react'?'react':v.cat==='node'?'prodotti':'')+'. Le scritture richiedono le chiavi del laboratorio.']
}
function sorgente(v,figura){
  const f=fonti[v.id],[cmd,testo]=istruzioni(v)
  return `<details class="guida-desktop"><summary>Prova nel progetto · ${e(f.file)} · ${f.da}–${f.a}</summary>
    <p>Estrai lo ZIP. Nella radice del progetto usa Node 24.22 e installa i pacchetti con <code>npm ci --ignore-scripts</code>. ${e(testo)}</p>
    ${figura(cmd,'powershell',{titolo:'Esecuzione locale'})}</details>
    ${figura(v.k.t,v.k.l,{titolo:f.file.split('/').at(-1)+' · '+f.da+'–'+f.a,uscita:v.u})}`
}
export function dettaglioWeb(v,figura){
  const via=fonti[v.id].via
  return `<div class="modi"><a href="${rotta(via,chiave(v.id))}">${sezioni[via]}</a>${zip}</div>${sorgente(v,figura)}`
}
function scheda(v,{badge,figura}){
  return `<article class="lab-col" data-catalogo="${v.cat}">
    <header><h2>${nomi[v.cat]}</h2>${badge(v.st)}</header>
    <p class="nota">${v.n}</p>${sorgente(v,figura)}
    <div class="modi"><a href="#v/${v.id}">Scheda</a>${linkApi(v)}
    <button data-lavoro="scheda" data-id="${v.id}">＋ Scheda</button>
    <button data-lavoro="nota" data-id="${v.id}">Note e codice</button></div></article>`
}
export function laboratorioWeb(k,componenti){
  const via=k.split('.')[0],caso=k.slice(via.length+1),tutti=elenco(via)
  const i=tutti.findIndex(id=>chiave(id)===caso)
  if(i<0)return null
  const v=ctx.D.perId.get(tutti[i]),api=via==='webrest'?servizi['aspnet.net-'+slug(v.id)]:null
  const nav=Object.entries(sezioni).map(([nome,t])=>`<a href="${prima(nome)}" ${nome===via?'aria-current="page"':''}>${t}</a>`).join('')
  const vicino=n=>rotta(via,chiave(tutti[(i+n+tutti.length)%tutti.length]))
  const opzioni=tutti.map((id,j)=>{
    const x=ctx.D.perId.get(id)
    return `<option value="${chiave(id)}" ${i===j?'selected':''}>${via==='weblayout'?nomi[x.cat]+' · ':''}${e(x.t)}</option>`
  }).join('')
  const destro=via==='webcoppie'?scheda(ctx.D.perId.get('ts.scorta-'+caso),componenti):anteprimaWeb()
  return `<div class="vista-confronta lab-desktop lab-web">
    ${componenti.briciole([['Confronta','#confronta'],['Magazzino web']])}
    <header class="testata"><p class="occhiello">Magazzino web · ${sezioni[via]}</p>
    <h1>${e(v.t)}</h1>
    <nav class="modi" aria-label="Percorsi del magazzino web">${nav}</nav>
    <div class="modi"><label class="scelta"><span>${i+1} di ${tutti.length}</span>
    <select id="caso-desktop" data-via-lab="${via}">${opzioni}</select></label>
    <a href="${vicino(-1)}">Indietro</a><a href="${vicino(1)}">Avanti</a>${zip}</div>
    ${api?`<div class="net-contratto"><code>${e(api.rich)}</code><span>${e(api.esito)}</span>
      <a href="#confronta/netapi.${slug(v.id)}">Confronta .NET, FastAPI e Axum</a></div>`:''}
    <p class="intro">${e(v.c)}</p></header>
    <div class="lab-coppia">${scheda(v,componenti)}${destro}</div></div>`
}
