// I percorsi di navigazione si riferiscono agli ID delle schede, anche a confronto.
import {ctx} from '../contesto.js'
import {e} from '../util.js'
import {linkApi} from './legami.js'
import fonti from '../../registro/laboratorio-dati.json' with {type:'json'}
import extra from '../../registro/dati-extra.json' with {type:'json'}
import esiti from '../../verifiche/dati-eseguiti.json' with {type:'json'}
import {guidaDati,zipDati,motori,lingue,servizi,nomeDb,nomeLingua,driver,titoloServizio,codiciServizio} from './guida-dati.js'

const sezioni={connessioni:'Connessioni',backend:'Backend HTTP',algoritmi:'Algoritmi',misure:'Indici e tempi'}
const via=(sezione,db,k,altra='')=>'#confronta/dati.'+[sezione,db,k,altra].filter(Boolean).join('.')
const voce=id=>ctx.D.perId.get(id)
const codice=(db,l)=>'dbcodice.arch-'+l+'-'+db
const procedura=(db,k)=>db+'.arch-'+k
const server=k=>'dbcodice.arch-'+k
const primo=db=>via('connessioni',db,'py')
const alg=db=>Object.keys(fonti).filter(id=>fonti[id].db===db&&fonti[id].via==='algoritmi')
const perMotore={
  salvamongo:['mongo'],salvaredis:['redis'],salvasupa:['supabase'],
  parametri:['mongo','redis','supabase'],altri:['mongo','redis','supabase']
}
for(const k of ['sql','scrivi','duplicato','escape','gara','rollback'])perMotore[k]=['sqlite','pg','mysql','sqlserver']
const pertinente=(k,db)=>!Object.hasOwn(perMotore,k)||perMotore[k].includes(db)
const back=Object.keys(fonti).filter(id=>fonti[id].via==='backend')
const titolo=id=>voce(id).t
export const deiDati=v=>Object.hasOwn(fonti,v.id)
export function titoloDati(k){
  if(!k?.startsWith('dati.'))return null
  const [,sezione,db]=k.split('.')
  return Object.hasOwn(sezioni,sezione)&&motori.includes(db)?sezioni[sezione]+' · '+nomeDb(db):null
}
export function linkDati(c){
  if(![...motori,...lingue,'dbcodice','pyside','node','aspnet','fastapi','axum','qt'].includes(c.id))return ''
  const db=motori.includes(c.id)?c.id:'sqlite'
  const l=lingue.includes(c.id)?c.id:c.id==='qt'?'cpp':'py'
  const servizio=servizi.includes(c.id)?c.id:'fastapi'
  return `<nav class="modi" aria-label="Atlante dati">
    <a href="${via('connessioni',db,l)}">Connessioni ai database</a>
    <a href="${via('algoritmi',db,'crea')}">Repository di algoritmi</a>
    <a href="${via('backend',db,servizio,c.id==='pyside'?'pyside':codiciServizio[servizio])}">Backend HTTP</a></nav>`
}
function frammenti(v,figura){
  const f=fonti[v.id]
  const parte=(testo,da,a)=>figura(testo,v.k.l,{titolo:f.file+' · '+da+'–'+a})
  const aggiuntivi=(f.extra||[]).map(([da,a],i)=>parte(extra[v.id][i],da,a))
  const corpo=parte(v.k.t,f.da,f.a)
  return ['js','ts'].includes(f.client)?aggiuntivi.join('')+corpo:corpo+aggiuntivi.join('')
}
function descritto(v){
  const f=fonti[v.id]
  if(f.client)return via('connessioni',f.db,f.client)
  if(f.via==='algoritmi')return via('algoritmi',f.db,f.k)
  const servizio=f.k==='risposta'?'axum':servizi.find(k=>codiciServizio[k]===f.k)||'fastapi'
  return via('backend',perMotore[f.k]?.[0]||'sqlite',servizio,f.k)
}
export function dettaglioDati(v,figura){
  return `<div class="modi"><a href="${descritto(v)}">Apri Atlante dati</a>${zipDati}</div>${frammenti(v,figura)}
    ${esito(v)}`
}
function esito(v){
  const f=fonti[v.id],testo=f.atteso||v.u
  return testo?`<div class="mag-esito"><small>Riscontro sul campione</small><b>${e(testo)}</b></div>`:''
}
function scheda(id,t,componenti){
  const v=voce(id)
  return `<article class="lab-col" data-fonte="${id}">
    <header><h2>${e(t)}</h2>${componenti.badge(v.st)}</header>
    <p>${e(v.c)}</p><p class="nota">${v.n}</p>${frammenti(v,componenti.figura)}${esito(v)}
    <div class="modi"><a href="#v/${id}">Scheda</a>${linkApi(v)}
    <button data-lavoro="scheda" data-id="${id}">＋ Scheda</button>
    <button data-lavoro="nota" data-id="${id}">Note e codice</button></div></article>`
}
function menu(nome,titolo,lista,valore){
  return `<label class="scelta"><span>${titolo}</span><select data-dati-vai="${nome}">${lista.map(([id,t,url])=>
    `<option value="${e(url)}" ${id===valore?'selected':''}>${e(t)}</option>`).join('')}</select></label>`
}
function scorri(lista,k,link){
  const i=lista.indexOf(k)
  return `<div class="modi"><a href="${link(lista[(i+lista.length-1)%lista.length])}">Indietro</a>
    <span>${i+1} di ${lista.length}</span><a href="${link(lista[(i+1)%lista.length])}">Avanti</a></div>`
}

function misure(db,componenti){
  const ms=x=>x.toLocaleString('it-IT',{maximumFractionDigits:4})+' ms'
  const r=esiti.misure.find(x=>x.motore===db)
  const barre=[['Prima',r.prima],['Dopo',r.dopo]].map(([label,serie])=>`<p>${label} · mediana <b>${ms(serie.mediana)}</b> · p95 <b>${ms(serie.p95)}</b></p>
    <meter min="0" max="${Math.max(r.prima.p95,r.dopo.p95)}" value="${serie.p95}" aria-label="${label} · p95 in millisecondi"></meter>`).join('')
  return `<div class="lab-coppia"><section class="lab-col"><h2>${nomeDb(db)} · 20.000 righe</h2>${barre}
    <p>Ricerca per codice prima e dopo un indice univoco. Cinque letture di riscaldamento e cinquanta misurate per serie, inclusi driver e lettura della risposta.</p>
    <p>Il p95 indica il tempo entro cui si conclude il 95% delle letture. Confronta le due serie dello stesso motore sul computer di prova.</p></section>
    <section class="lab-col"><h2>Ripeti la misura</h2><p>Prepara l’ambiente in Connessioni. Esegui una sola volta su un database nuovo di laboratorio.</p>
    ${componenti.figura("$env:ATLANTE_MOTORE='"+db+"'\n.\\.venv\\Scripts\\python.exe prove/indice.py",'powershell',{titolo:'Esegui il benchmark'})}
    <a href="${primo(db)}">Apri la configurazione di ${nomeDb(db)}</a></section></div>`
}

export function laboratorioDati(chiave,componenti){
  const [,sezione,db,k,altro]=chiave.split('.')
  if(!motori.includes(db)||!Object.hasOwn(sezioni,sezione))return null
  const sql=esiti.misure.map(r=>r.motore)
  const sez={connessioni:primo(db),backend:via('backend',db,'fastapi','lettura'),
    algoritmi:via('algoritmi',db,'crea'),misure:via('misure',sql.includes(db)?db:'sqlite')}
  let comandi='',corpo='',tit='',cambia
  if(sezione==='connessioni'){
    if(!lingue.includes(k))return null
    cambia=x=>via(sezione,x,k)
    tit=nomeLingua(k)+' con '+nomeDb(db)
    const s={py:'fastapi',ts:'node',js:'node',cs:'aspnet',rust:'axum'}[k]||'fastapi'
    sez.backend=via('backend',db,s,codiciServizio[s])
    comandi=menu('client','Linguaggio',lingue.map(l=>[l,nomeLingua(l),via(sezione,db,l)]),k)
    corpo=scheda(codice(db,k),driver(db,k),componenti)+guidaDati(db,k,componenti.figura)
  }else if(sezione==='algoritmi'){
    const lista=alg(db),id=procedura(db,k)
    if(!lista.includes(id))return null
    const altri=motori.filter(n=>n!==db&&alg(n).includes(procedura(n,k)))
    const confronto=altri.includes(altro)?altro:''
    cambia=n=>via(sezione,n,alg(n).includes(procedura(n,k))?k:'crea')
    tit=titolo(id)
    const link=x=>via(sezione,db,fonti[x].k,confronto)
    comandi=menu('algoritmo','Operazione',lista.map(x=>[x,titolo(x),link(x)]),id)
    if(altri.length)comandi+=menu('confronto','Affianca',[['','Guida pratica',via(sezione,db,k)],
      ...altri.map(d=>[d,nomeDb(d),via(sezione,db,k,d)])],confronto)
    comandi+=scorri(lista,id,link)
    corpo=scheda(id,nomeDb(db),componenti)+(confronto?scheda(procedura(confronto,k),nomeDb(confronto),componenti):guidaDati(db,'py',componenti.figura))
  }else if(sezione==='backend'){
    if(!servizi.includes(k)||!back.includes(server(altro)))return null
    cambia=x=>via(sezione,x,k,pertinente(altro,x)?altro:codiciServizio[k])
    const linguaggio={fastapi:'py',node:'ts',aspnet:'cs',axum:'rust'}[k]
    sez.connessioni=via('connessioni',db,linguaggio)
    const generali = {node:['node'],aspnet:['aspnet'],axum:['axum','risposta']}
    const lista=back.filter(id=>pertinente(fonti[id].k,db)).filter(id=>fonti[id].k==='verifica'||(k==='fastapi'?!['node','aspnet','axum','risposta'].includes(fonti[id].k):generali[k].includes(fonti[id].k)))
    if(!lista.includes(server(altro)))return null
    tit=titoloServizio(k)+' con '+nomeDb(db)
    comandi=menu('server','Backend',servizi.map(x=>[x,titoloServizio(x),via(sezione,db,x,codiciServizio[x])]),k)
    comandi+=menu('operazione','Passaggio',lista.map(id=>[id,titolo(id),via(sezione,db,k,fonti[id].k)]),server(altro))
    corpo=scheda(server(altro),titolo(server(altro)),componenti)+guidaDati(db,linguaggio,componenti.figura,k)
  }else{
    if(!sql.includes(db))return null
    cambia=x=>via(sezione,x)
    tit='Quanto cambia la ricerca con un indice'
  }
  const dbScelta=menu('motore','Database',(sezione==='misure'?sql:motori).map(x=>[x,nomeDb(x),cambia(x)]),db)
  const nav=Object.entries(sezioni).map(([s,t])=>`<a href="${sez[s]}" ${s===sezione?'aria-current="page"':''}>${t}</a>`).join('')
  return `<div class="vista-confronta lab-desktop lab-dati">
    ${componenti.briciole([['Confronta','#confronta'],['Atlante dati']])}
    <header class="testata"><p class="occhiello">Atlante dati · ${sezioni[sezione]}</p><h1>${e(tit)}</h1>
    <nav class="modi" aria-label="Percorsi dei dati">${nav}${zipDati}</nav>
    <div class="modi">${dbScelta}${comandi}</div></header>
    ${corpo?`<div class="lab-coppia">${corpo}</div>`:misure(db,componenti)}</div>`
}
