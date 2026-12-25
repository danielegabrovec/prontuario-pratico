// Confronto della stessa vista con tre compilatori e una logica indipendente dal DOM.
import {ctx} from '../contesto.js'
import {e} from '../util.js'
import {linkApi} from './legami.js'
import registro from '../../registro/frontend.json' with {type:'json'}
import gruppi from '../../registro/viste-frontend.json' with {type:'json'}

const {nomi,passi}=gruppi
const viste=['vue','angular','svelte']
const logica=Object.values(registro).filter(f=>f.db==='ts').map(f=>f.k)
const regole={avvio:'cronologia',stato:'stato',cerca:'percorso',modo:'percorso',limiti:'percorso',
  righe:'dettaglio',totale:'somma',pagine:'cronologia',codice:'bozza',prezzo:'valida',azioni:'salva',esito:'attesa'}
const versioni={vue:'3.5.48',angular:'22.3.4 e 21.2.28 LTS',svelte:'5.63.0',ts:'Sessione comune'}
const zip='<a href="moduli/laboratori-frontend.zip" download>Scarica frontend</a><a href="moduli/laboratori-backend.zip" download>Scarica backend</a>'
const rotta=(k,a='vue',b='angular')=>'#confronta/client.'+[k,a,b].join('.')
const rottaTs=k=>'#confronta/client.ts.'+k
const percorso=({db,k})=>db==='ts'?rottaTs(k):rotta(k,db,db==='vue'?'angular':'vue')
const voce=(cat,k)=>ctx.D.perId.get(cat+'.vista-'+k)
export const delFrontend=v=>Object.hasOwn(registro,v.id)
export function titoloFrontend(k){
  if(!k?.startsWith('client.'))return null
  const passo=k.split('.')[1]
  return passo==='ts'||Object.hasOwn(passi,passo)?'Laboratorio frontend':null
}
export function linkFrontend(c){
  if(!Object.hasOwn(nomi,c.id))return ''
  const url=c.id==='ts'?rottaTs('stato'):percorso({db:c.id,k:'avvio'})
  return `<nav class="modi" aria-label="Frontend"><a href="${url}">Laboratorio frontend</a></nav>`
}
function esempio(v,figura){
  const f=registro[v.id]
  const n=f.db==='ts'?'vue':f.db
  const comando='node avvia.mjs '+n+' django'+(f.db==='angular'?'\nnode avvia.mjs lts django':'')
  return `<details class="guida-desktop"><summary>Avvio · ${e(f.file)}</summary>
    <p>Estrai i progetti in due cartelle sorelle, laboratori-frontend e laboratori-backend. Segui AVVIO.md e scegli il comando della vista. Apri l’indirizzo stampato nella console.</p>
    ${figura(comando,'powershell',{titolo:'Nella cartella del frontend'})}</details>
    ${figura(v.k.t,v.k.l,{titolo:f.file+' · '+f.da+'–'+f.a})}`
}
export function dettaglioFrontend(v,figura){
  return `<div class="modi"><a href="${percorso(registro[v.id])}">Laboratorio frontend</a>${zip}</div>${esempio(v,figura)}`
}
function colonna(cat,k,{figura,badge}){
  const v=voce(cat,k)
  return `<article class="lab-col" data-fonte="${v.id}">
    <header><h2>${nomi[cat]}</h2>${badge(v.st)}</header>
    <p class="occhiello">${versioni[cat]}</p><h3>${e(v.t)}</h3>
    <p>${e(v.c)}</p><p class="nota">${v.n}</p>${esempio(v,figura)}
    <div class="modi"><a href="#v/${v.id}">Scheda</a>${linkApi(v)}
    <button data-lavoro="scheda" data-id="${v.id}">＋ Scheda</button>
    <button data-lavoro="nota" data-id="${v.id}">Note e codice</button></div></article>`
}
function menu(nome,etichetta,lista,attiva,url,testo){
  const opzioni=lista.map(k=>`<option value="${e(url(k))}" ${k===attiva?'selected':''}>${e(testo(k))}</option>`)
  return `<label class="scelta"><span>${etichetta}</span><select data-dati-vai="${nome}">${opzioni.join('')}</select></label>`
}
export function confrontoFrontend(chiave,ui){
  const [,k,a,b]=chiave.split('.')
  const ts=k==='ts'
  if(ts?!logica.includes(a):!Object.hasOwn(passi,k)||!viste.includes(a)||!viste.includes(b)||a===b)return null
  const lista=ts?logica:Object.keys(passi)
  const attivo=ts?a:k
  const i=lista.indexOf(attivo)
  const titolo=x=>ts?voce('ts',x).t:passi[x]
  const vai=x=>ts?rottaTs(x):rotta(x,a,b)
  let filtri=menu('passo',ts?'Funzione':'Operazione',lista,attivo,vai,titolo)
  if(!ts){
    filtri+=menu('primo','Prima vista',viste,a,x=>rotta(k,x,x===b?a:b),x=>nomi[x])
    filtri+=menu('secondo','Affianca',viste.filter(x=>x!==a),b,x=>rotta(k,a,x),x=>nomi[x])
  }
  const corrispondente=Object.keys(regole).find(x=>regole[x]===a)??'azioni'
  const contenuto=ts?colonna('ts',a,ui):colonna(a,k,ui)+colonna(b,k,ui)
  return `<div class="vista-confronta lab-desktop lab-dati av-lab gui-lab frontend-lab">
    ${ui.briciole([['Confronta','#confronta'],['Laboratorio frontend']])}
    <header class="testata"><p class="occhiello">Inventario · frontend e API</p><h1>${e(titolo(attivo))}</h1>
    <nav class="modi" aria-label="Dal componente alla richiesta">
      <a href="${ts?rotta(corrispondente):vai(k)}" ${ts?'':'aria-current="page"'}>Confronta le viste</a>
      <a href="${ts?vai(a):rottaTs(regole[k])}" ${ts?'aria-current="page"':''}>Logica TypeScript</a>
      <a href="#confronta/server.modifica.django.laravel">Backend</a>${zip}</nav>
    <p>${ts?'La sessione mantiene separati la bozza, il prodotto salvato e il token della sua versione.':'Scegli due framework per confrontare la stessa operazione. Apri Logica TypeScript per seguire i dati dopo l’evento.'}</p>
    <div class="modi">${filtri}<a href="${vai(lista.at(i-1))}">Indietro</a><a href="${vai(lista[(i+1)%lista.length])}">Avanti</a></div>
    </header>
    <div class="lab-coppia ${ts?'av-singola':''}">${contenuto}</div>
    <nav class="modi"><a href="#confronta/server.browser.fetch">Client JavaScript</a>
    <a href="#confronta/gui.prova.17">Esempio di salvataggio</a>
    <a href="#confronta/av.contratto.gara">Simula un conflitto</a></nav></div>`
}
