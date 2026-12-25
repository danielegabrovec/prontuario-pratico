// Confronto del medesimo contratto sui quattro framework. Le prove sono eseguite su SQLite.
import {ctx} from '../contesto.js'
import {e} from '../util.js'
import {linkApi} from './legami.js'
import registro from '../../registro/backend.json' with {type:'json'}
import servizi from '../../registro/servizi-backend.json' with {type:'json'}
import esiti from '../../verifiche/backend.json' with {type:'json'}

const {nomi,passi,extra}=servizi
const zip='<a href="moduli/laboratori-backend.zip" download>Scarica il laboratorio</a>'
const rotta=(k,a='django',b='flask')=>'#confronta/server.'+[k,a,b].join('.')
const voce=id=>ctx.D.perId.get(id)
const idDi=(cat,k)=>cat+'.servizi-'+k
const singola=(via,k)=>'#confronta/server.'+via+'.'+k
const elenco=via=>Object.keys(registro).filter(id=>registro[id].via===via)
const prima=via=>singola(via,registro[elenco(via)[0]].k)
const percorso=({db,k,via})=>via==='confronto'?rotta(k,db,db==='django'?'flask':'django'):singola(via,k)
export const deiBackend=v=>Object.hasOwn(registro,v.id)
export function titoloBackend(k){
  if(!k?.startsWith('server.'))return null
  const passo=k.split('.')[1]
  return Object.hasOwn(passi,passo)||Object.hasOwn(extra,passo)?'Laboratorio backend':null
}
export function linkBackend(c){
  const id=Object.keys(registro).find(id=>id.startsWith(c.id+'.'))
  if(!id)return ''
  return `<nav class="modi" aria-label="Laboratorio backend"><a href="${percorso(registro[id])}">Laboratorio backend</a>${zip}</nav>`
}
const ambienti={django:'Django ORM · 6.1.4 e 5.2.20 LTS',flask:'Flask 3.1.3 · SQLAlchemy 2.0',
  laravel:'Laravel 13.49 · Eloquent',spring:'Spring Boot 4.2.1 · JDBC'}
function esempio(v,figura){
  const f=registro[v.id]
  const nome=nomi[f.db]?f.db:'django'
  const comando=f.via==='prove'?'node prove.mjs':'node avvia.mjs '+nome
  return `<details class="guida-desktop"><summary>Avvio e verifica · ${e(f.file.split('/').at(-1))}</summary>
    <p>Estrai lo ZIP e segui AVVIO.md. Apri PowerShell nella cartella con avvia.mjs. ${f.via==='prove'?'Per il controllo completo prepara tutte le varianti.':'Apri l’indirizzo locale stampato in console e osserva lo scambio HTTP.'}</p>
    ${figura(comando,'powershell',{titolo:'Esecuzione locale'})}
    ${nome==='django'&&f.via!=='prove'?'<p>Per Django LTS usa <code>node avvia.mjs lts</code>.</p>':''}</details>
    ${figura(v.k.t,v.k.l,{titolo:f.file.split('/').at(-1)+' · '+f.da+'–'+f.a})}`
}
export function dettaglioBackend(v,figura){
  return `<div class="modi"><a href="${percorso(registro[v.id])}">Laboratorio backend</a>${zip}</div>${esempio(v,figura)}`
}
function colonna(id,{figura,badge}){
  const v=voce(id),f=registro[id]
  return `<article class="lab-col" data-fonte="${id}">
    <header><h2>${e(nomi[f.db]||extra[f.via])}</h2>${badge(v.st)}</header>
    ${ambienti[f.db]?`<p class="occhiello">${ambienti[f.db]}</p>`:''}
    <h3>${e(v.t)}</h3><p>${e(v.c)}</p><p class="nota">${v.n}</p>${esempio(v,figura)}
    <div class="modi"><a href="#v/${id}">Scheda</a>${linkApi(v)}
    <button data-lavoro="scheda" data-id="${id}">＋ Scheda</button>
    <button data-lavoro="nota" data-id="${id}">Note e codice</button></div></article>`
}

// Indice della richiesta nel contratto prove/contratto.mjs e successivi controlli di prove.mjs.
const casi={
  connessione:[2,'GET /articoli','Controlla i tre articoli iniziali. Il laboratorio crea un file SQLite separato.','archivio'],
  modello:[3,'POST /articoli','Invia una quantità negativa. La riga deve essere rifiutata prima della scrittura.','rifiuto'],
  rotte:[1,'GET /articoli/4','Il percorso esiste, ma l’articolo 4 non è ancora stato creato.','contratto'],
  accesso:[41,'DELETE /articoli/1','Una chiave errata blocca la cancellazione anche con la versione corretta.','chiave'],
  filtro:[12,'GET /articoli?minimo=2&massimo=4&dopo=1&limite=1','La prima riga ammessa dopo il codice 1 è Penna. Il cursore successivo vale 2.','contratto'],
  lettura:[7,'GET /articoli/4','Verifica che l’ETag sia identico a quello ottenuto durante la creazione.','contratto'],
  creazione:[5,'POST /articoli','Crea il codice 4, poi ripeti lo stesso inserimento. Il secondo tentativo riceve 409.','contratto'],
  modifica:[27,'PUT /articoli/4','Dopo la cancellazione e la ricreazione dello stesso ID, il vecchio ETag deve essere rifiutato.','conflitto'],
  elimina:[24,'DELETE /articoli/4','Con il token corrente la cancellazione riesce. Non tentare di decodificare un corpo JSON vuoto.','contratto'],
  risposta:[18,'PUT /articoli/4','Senza If-Match il servizio richiede di recuperare la versione prima di riscrivere.','contratto']
}
function menu(nome,etichetta,scelte,attiva,url){
  return `<label class="scelta"><span>${etichetta}</span><select data-dati-vai="${nome}">${Object.entries(scelte).map(([k,t])=>
    `<option value="${e(url(k))}" ${k===attiva?'selected':''}>${e(t)}</option>`).join('')}</select></label>`
}
export function confrontoBackend(chiave,ui){
  const [,k,a,b]=chiave.split('.')
  const coppia=Object.hasOwn(passi,k)
  let titolo,filtri,contenuto,indietro,avanti,prova=''
  if(coppia){
    if(!Object.hasOwn(nomi,a)||!Object.hasOwn(nomi,b)||a===b)return null
    const lista=Object.keys(passi),i=lista.indexOf(k),altri={...nomi}
    delete altri[a]
    titolo=passi[k]
    filtri=menu('passo','Operazione',passi,k,x=>rotta(x,a,b))+
      menu('primo','Primo servizio',nomi,a,x=>rotta(k,x,x===b?a:b))+
      menu('secondo','Affianca',altri,b,x=>rotta(k,a,x))
    indietro=rotta(lista.at(i-1),a,b)
    avanti=rotta(lista[(i+1)%lista.length],a,b)
    contenuto=colonna(idDi(a,k),ui)+colonna(idDi(b,k),ui)
    const [n,richiesta,spiega,test]=casi[k]
    prova=`<aside class="nota caso-api"><strong>Prova registrata · ${e(richiesta)}</strong>
      <span>${nomi[a]} ${esiti.http[a][n]} · ${nomi[b]} ${esiti.http[b][n]}</span>
      <p>${e(spiega)} <a href="${singola('prove',test)}">Vedi il test</a></p></aside>`
  }else{
    if(!Object.hasOwn(extra,k))return null
    const ids=elenco(k),i=ids.findIndex(id=>registro[id].k===a)
    if(i<0)return null
    titolo=voce(ids[i]).t
    const voci=Object.fromEntries(ids.map(id=>[registro[id].k,voce(id).t]))
    filtri=menu('funzione','Passaggio',voci,a,x=>singola(k,x))
    indietro=percorso(registro[ids.at(i-1)])
    avanti=percorso(registro[ids[(i+1)%ids.length]])
    contenuto=colonna(ids[i],ui)
  }
  const link=[['confronto',rotta('modifica'),'Confronta le API'],...Object.entries(extra).map(([v,t])=>[v,prima(v),t])]
  return `<div class="vista-confronta lab-desktop lab-dati av-lab gui-lab backend-lab">
  ${ui.briciole([['Confronta','#confronta'],['Laboratorio backend']])}
  <header class="testata"><p class="occhiello">Laboratorio backend · inventario SQLite</p><h1>${e(titolo)}</h1>
  <nav class="modi" aria-label="Percorsi del laboratorio">${link.map(([s,url,t])=>`<a href="${url}" ${s===(coppia?'confronto':k)?'aria-current="page"':''}>${t}</a>`).join('')}${zip}</nav>
  <div class="modi">${filtri}<a href="${indietro}">Indietro</a><a href="${avanti}">Avanti</a></div>
  ${prova}</header>
  <div class="lab-coppia ${coppia?'':'av-singola'}">${contenuto}</div>
  <nav class="modi"><a href="#confronta/client.righe.vue.angular">Confronta i frontend</a><a href="#confronta/gui.base.dbcodice.invia">Client desktop</a>
  <a href="#confronta/av.api.modifica.fastapi.axum">FastAPI e Axum</a>
  <a href="#confronta/av.api.modifica.node.aspnet">Node e ASP.NET Core</a>
  <a href="#confronta/av.contratto.gara">Simula un conflitto</a></nav></div>`
}
