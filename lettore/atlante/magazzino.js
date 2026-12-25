// I risultati sono registrati dal binario Rust e confrontati con le schede in build.
// Il lettore li riproduce offline. Le altre applicazioni restano nei progetti Cargo.
import { ctx } from '../contesto.js'
import { e } from '../util.js'
import { linkApi } from './legami.js'
import riferimenti from '../../registro/magazzino.json' with {type:'json'}
import registrazione from '../../verifiche/magazzino.json' with {type:'json'}

const titoli={rust:'Esercizi Rust',viste:'GPUI e Slint',servizio:'API e database'}
const prima={rust:'scarico',viste:'eventi',servizio:'axum.mag-rotte'}
const nomi={rust:'Rust',gpui:'GPUI',slint:'Slint',axum:'Axum',tokio:'Tokio',dbcodice:'SQLx'}
const scarica='<a download href="moduli/laboratori-rust.zip">Scarica i progetti Cargo</a>'
const rotta=(via,id)=>`#confronta/${via}.${e(id)}`
export const delMagazzino=v=>Object.hasOwn(riferimenti,v.id)
export function titoloMagazzino(chiave){
  const via=chiave?.split('.')[0]
  return Object.hasOwn(titoli,via)?titoli[via]+' · Magazzino':null
}

export function linkMagazzino(c){
  if(!Object.hasOwn(nomi,c.id))return ''
  const via=c.id==='rust'?'rust':['gpui','slint'].includes(c.id)?'viste':'servizio'
  const inizio=via==='servizio'?{axum:'axum.mag-rotte',dbcodice:'dbcodice.mag-connessione',tokio:'tokio.mag-porta'}[c.id]:prima[via]
  return `<nav class="modi"><a href="${rotta(via,inizio)}">Magazzino · ${titoli[via]}</a>${scarica}</nav>`
}

function comandi(v,figura){
  const ref=riferimenti[v.id]
  const caso=ref.caso||'scarico'
  const programma=v.cat==='rust'?'nucleo':v.cat==='gpui'||v.cat==='slint'?'vista-'+v.cat:'servizio'
  const comando=programma==='nucleo'?'cargo run --locked -p nucleo -- '+caso
    :programma==='servizio'?'cargo run --locked -p servizio -- --esempio'
    :`cargo run --locked -p ${programma} -- --caso ${caso}`
  const testo=programma==='servizio'
    ? 'Dal secondo terminale leggi /stato, /prodotti e /riepilogo. Per le prove automatiche usa cargo test --locked -p servizio. Ferma il servizio con Ctrl+C.'
    :programma==='nucleo'?'Il comando esegue un caso con i dati di esempio. Senza il nome finale li esegue tutti.'
    :'Premi Esegui e poi Ripristina. Le modifiche restano in memoria. Per leggere dal servizio locale già avviato aggiungi --api 8181.'
  return `<details class="guida-desktop"><summary>Prova nel progetto · ${e(ref.file)} · righe ${ref.da}–${ref.a}</summary>
    <p>Estrai lo ZIP e apri il terminale dove trovi Cargo.toml. La prima compilazione può richiedere Internet.</p>
    ${figura(comando,'powershell',{titolo:'Esegui con Cargo'})}<p>${e(testo)}</p></details>`
}
function codice(v,figura){
  const ref=riferimenti[v.id]
  return figura(v.k.t,v.k.l,{titolo:ref.file.split('/').at(-1)+' · '+ref.da+'–'+ref.a,uscita:v.u})
}
export function dettaglioMagazzino(v,figura){
  const vista=v.cat==='rust'?'rust':['gpui','slint'].includes(v.cat)?'viste':'servizio'
  const id=vista==='servizio'?v.id:v.id.split('.mag-')[1]
  return `<div class="modi"><a href="${rotta(vista,id)}">Apri ${e(titoli[vista])}</a>${scarica}</div>${comandi(v,figura)}${codice(v,figura)}`
}
function colonna(v,{figura,badge}){
  return `<article class="lab-col" data-catalogo="${v.cat}">
    <header><h2>${nomi[v.cat]}</h2>${badge(v.st)}</header>
    <p class="nota">${v.n}</p>${comandi(v,figura)}${codice(v,figura)}
    <div class="modi"><a href="#v/${v.id}">Scheda</a>${linkApi(v)}
    <button data-lavoro="scheda" data-id="${v.id}">＋ Scheda</button>
    <button data-lavoro="nota" data-id="${v.id}">Note e codice</button></div>
  </article>`
}
const passi=['Inizio','Primo clic','Secondo clic','Ripristina']
function quadro(id,n){
  const {righe,testo}=registrazione.tracce[id][n]
  return `<div class="mag-righe"><table><thead><tr><th>Prodotto</th><th>Pezzi</th><th>Prezzo</th></tr></thead>
  <tbody>${righe.map(r=>`<tr><td>${e(r.nome)}</td><td>${r.pezzi}</td><td>${(r.centesimi/100).toLocaleString('it-IT',{style:'currency',currency:'EUR'})}</td></tr>`).join('')||'<tr><td colspan="3">Nessun prodotto</td></tr>'}</tbody></table>
  <div class="mag-esito"><small>${passi[n]}</small><b>${e(testo)}</b></div></div>`
}
export function collegaMagazzino(){
  document.addEventListener('click',ev=>{
    const b=ev.target.closest('button[data-passo-rust]')
    if(!b)return
    const box=b.closest('.mag-prova')
    if(!box)return
    const n=Number(b.dataset.passoRust)
    for(const t of box.querySelectorAll('button'))t.setAttribute('aria-pressed',String(t===b))
    box.querySelector('.mag-dati').innerHTML=quadro(box.dataset.rust,n)
  })
}

function registro(via){
  const cataloghi={rust:['rust'],viste:['gpui'],servizio:['axum','tokio','dbcodice']}[via]
  return cataloghi.flatMap(cat=>ctx.D.catPerId.get(cat).argomenti.map(id=>ctx.D.argPerId.get(id))
    .filter(a=>a.id.includes('.mag-')).map(a=>({
      titolo:nomi[cat]+' · '+a.titolo.replace('Magazzino · ',''),
      voci:a.voci.map(id=>({id:via==='servizio'?id:id.split('.mag-')[1],v:ctx.D.perId.get(id)}))
    })))
}
export function magazzino(chiave,componenti){
  const {briciole,figura}=componenti
  const via=chiave.split('.')[0],id=chiave.slice(via.length+1)
  const gruppi=registro(via),voci=gruppi.flatMap(x=>x.voci)
  const posizione=voci.findIndex(r=>r.id===id)
  if(posizione<0)return null
  const v=voci[posizione].v,ref=riferimenti[v.id]
  const schede=Object.entries(titoli).map(([nome,t])=>`<a href="${rotta(nome,prima[nome])}" ${via===nome?'aria-current="page"':''}>${t}</a>`).join('')
  const opzioni=gruppi.map(g=>`<optgroup label="${e(g.titolo)}">${g.voci.map(x=>`<option value="${e(x.id)}" ${id===x.id?'selected':''}>${e(x.v.t)}</option>`).join('')}</optgroup>`).join('')
  const vicino=(d)=>rotta(via,voci[(posizione+d+voci.length)%voci.length].id)
  let corpo=''
  if(via==='viste'){
    corpo=`<div class="lab-coppia">${colonna(v,componenti)}${colonna(ctx.D.perId.get('slint.mag-'+id),componenti)}</div>
      <div class="modi"><a href="${rotta('rust',ref.caso)}">Prova collegata · ${e(ctx.D.perId.get('rust.mag-'+ref.caso).t)}</a></div>`
  }else if(via==='rust'){
    corpo=`<div class="lab-coppia">${colonna(v,componenti)}
      <section class="lab-col mag-prova" data-rust="${e(id)}">
      <h2>Prova registrata</h2><p>Osserva la stessa copia di lavoro prima e dopo due pressioni di Esegui.</p>
      <div class="modi">${passi.map((t,i)=>`<button data-passo-rust="${i}" aria-pressed="${i===1}">${t}</button>`).join('')}</div>
      <div class="mag-dati" aria-live="polite">${quadro(id,1)}</div>
      ${figura(['vista-gpui','vista-slint'].map(p=>'cargo run --locked -p '+p+' -- --caso '+id).join('\n'),'powershell',{titolo:'Apri lo stesso caso nelle due viste'})}</section></div>`
  }else{
    corpo=`<div class="lab-coppia">${colonna(v,componenti)}
    <section class="lab-col"><h2>Dal terminale al database</h2><p>Usa una cartella di prova. Il primo comando avvia Axum su loopback con SQLite.</p>
    ${figura('cargo run --locked -p servizio -- --esempio','powershell',{titolo:'Primo terminale'})}
    ${figura('Invoke-RestMethod http://127.0.0.1:8181/prodotti\nInvoke-RestMethod http://127.0.0.1:8181/riepilogo','powershell',{titolo:'Secondo terminale'})}
    <p>Con il campione iniziale il totale è 12,40 EUR. Apri LEGGIMI.md per il percorso PostgreSQL e gli esempi di scrittura.</p>
    ${figura('cargo test --locked -p servizio -- --show-output','powershell',{titolo:'Prova locale indipendente'})}</section></div>`
  }
  return `<div class="vista-confronta lab-desktop lab-rust">
    ${briciole([['Confronta','#confronta'],['Magazzino Rust']])}
    <header class="testata"><p class="occhiello">Laboratori · Rust 2024</p><h1>Magazzino Rust</h1>
    <nav class="modi" aria-label="Sezioni del laboratorio">${schede}${scarica}</nav>
    <div class="modi"><label class="scelta"><span>${posizione+1} di ${voci.length}</span><select id="caso-desktop" data-via-lab="${via}">${opzioni}</select></label>
    <a href="${vicino(-1)}">Indietro</a><a href="${vicino(1)}">Avanti</a></div>
    <p class="intro">${v.c}</p></header>${corpo}</div>`
}
