// Confronta gli intervalli verificati dei progetti e conserva le scelte nella URL.
import {ctx} from '../contesto.js'
import {e} from '../util.js'
import {linkApi} from './legami.js'
import {gara,laboratorioRicerca} from './prove-avanzate.js'
import fonti from '../../registro/avanzati.json' with {type:'json'}

const titoli={api:'Backend',orm:'ORM e SQLx',client:'Client e driver',ricerca:'Ricerca',schema:'Schema',backup:'Backup',contratto:'Concorrenza'}
const nomi={fastapi:'FastAPI',node:'Node.js',aspnet:'ASP.NET Core',axum:'Axum',sqlalchemy:'SQLAlchemy',
  efcore:'EF Core',drizzle:'Drizzle',prisma:'Prisma',sqlx:'SQLx',diesel:'Diesel',
  sqlite:'SQLite',pg:'PostgreSQL',mysql:'MySQL',supabase:'Supabase',dbcodice:'Database dal codice'}
const gruppi={api:['fastapi','node','aspnet','axum'],orm:['sqlalchemy','efcore','drizzle','prisma','sqlx','diesel']}
const prime={api:'modifica.fastapi.aspnet',orm:'modifica.sqlalchemy.efcore',client:'qtcrea',ricerca:'bm25',schema:'reparto',backup:'copia',contratto:'gara'}
const opzioni={apri:'Configurare il collegamento',crea:'Creare un prodotto',leggi:'Leggere il prodotto',modifica:'Aggiornare con la versione',annulla:'Annullare una transazione',elimina:'Eliminare il prodotto'}
const zip='<a href="moduli/dati-avanzati.zip" download>Scarica il progetto</a>'
const rotta=(via,id=prime[via])=>'#confronta/av.'+via+'.'+id
const idDi=(cat,k)=>cat+'.crud-'+k
const elenco=via=>Object.keys(fonti).filter(id=>fonti[id].via===via)
// Le chiavi delle operazioni possono ripetersi tra cataloghi, per esempio i due dump.
const chiaveVoce=id=>{
  const f=fonti[id]
  return f.via==='backup'&&['pg','mysql'].includes(f.db)?f.db+'-'+f.k:f.k
}
const vedi=id=>ctx.D.perId.get(id)
export const avanzata=v=>Object.hasOwn(fonti,v.id)
export function titoloAvanzato(k){
  if(!k?.startsWith('av.'))return null
  const via=k.split('.')[1]
  return Object.hasOwn(titoli,via)?'Dati avanzati · '+titoli[via]:null
}
function apri(id){
  const {via,k}=fonti[id],cat=id.split('.')[0]
  const confronto=gruppi[via]?.find(c=>c!==cat)
  return rotta(via,confronto?[k,cat,confronto].join('.'):chiaveVoce(id))
}
export function linkAvanzato(c){
  const id=Object.keys(fonti).find(id=>id.startsWith(c.id+'.'))
  const percorso={py:'orm',js:'client',cpp:'client',cs:'orm',ts:'orm',rust:'orm',mongo:'api',redis:'api',sqlserver:'api'}
  if(!id&&!Object.hasOwn(percorso,c.id))return ''
  const link={py:'av.orm.modifica.sqlalchemy.efcore',cs:'av.orm.modifica.efcore.sqlalchemy',
    rust:'av.orm.modifica.sqlx.diesel',ts:'av.orm.modifica.drizzle.prisma',js:'av.client.jscrea',
    cpp:'av.client.qtcrea',mongo:'av.api.mongo.fastapi.aspnet',redis:'av.api.redis.node.axum'}
  const url=link[c.id]?'#confronta/'+link[c.id]:id?apri(id):rotta('api')
  return `<nav class="modi" aria-label="Dati avanzati"><a href="${url}">Dati avanzati · CRUD</a>${zip}</nav>`
}
const comandi={fastapi:'node prove/esegui.mjs py',node:'node prove/esegui.mjs node',
  aspnet:'node prove/esegui.mjs cs',axum:'node prove/esegui.mjs rust'}
function codice(v,figura){
  const f=fonti[v.id]
  const comando=f.via==='orm'?'node prove/orm.mjs "'+nomi[v.cat]+'"':
    comandi[v.cat]||({client:'node prove/orm.mjs',ricerca:'.\\.venv\\Scripts\\python.exe prove/misura.py',
      contratto:'node prove/percorso.mjs',schema:'.\\.venv\\Scripts\\python.exe prove/manutenzione.py',
      backup:'.\\.venv\\Scripts\\python.exe prove/manutenzione.py'})[f.via]
  let indicazione='Usa un archivio temporaneo. Apri AVVIO.md per i prerequisiti e i comandi completi del percorso.'
  let prova=comando
  if(['pg','mysql'].includes(v.cat)){
    prova="$env:ATLANTE_MOTORE='"+v.cat+"'\n.\\.venv\\Scripts\\python.exe python/copie_server.py copie lab_ripristino"
    indicazione='Solo con una sorgente di laboratorio e credenziali locali configurate. In MySQL prepara la destinazione vuota. PostgreSQL la crea.'
  }else if(v.cat==='supabase'){
    prova='schema/postgrest.sql'
    indicazione='Script per lo schema dedicato di un’istanza Supabase PostgreSQL isolata. La guida descrive i ruoli e i controlli PostgREST.'
  }else if(f.file==='cpp/documenti.cpp'||(f.file==='cpp/http.cpp'&&f.k==='qtsupa')){
    prova=f.k==='qtsupa'?'.\\build\\scrivi.exe':'.\\build\\documenti.exe'
    indicazione='Configura il motore in AVVIO.md e crea il campione. Per questa prova diretta il client C++ deve avere il driver del motore e le variabili locali richieste.'
  }else if(f.k==='qthttp'||f.k==='qtclient'){
    prova="$env:ATLANTE_QT='1'\nnpm test"
    indicazione='Compila il client Qt e i quattro backend. Il programma avvia FastAPI e passa al client la porta temporanea.'
  }else if(f.via==='api'){
    indicazione='Il primo comando prova il backend su SQLite. Il secondo usa un altro motore preparato secondo AVVIO.md e richiede tutti i backend. Usa soltanto database di laboratorio nuovi.'
    prova+='\nnode prove/archivio.mjs --campione'
  }else if(f.via==='ricerca'||f.via==='backup'||f.via==='schema'){
    prova='.\\.venv\\Scripts\\python.exe prove/manutenzione.py\n.\\.venv\\Scripts\\python.exe prove/misura.py'
    if(f.file==='python/portabile.py')prova='.\\.venv\\Scripts\\python.exe python/portabile.py esporta articoli.json\n.\\.venv\\Scripts\\python.exe python/portabile.py importa articoli.json recupero.sqlite'
  }else if(f.via==='contratto')prova='node prove/percorso.mjs\nnpm test'
  return `<details class="guida-desktop"><summary>Prova nel progetto · ${e(f.file)}</summary>
    <p>Estrai lo ZIP e apri PowerShell nella cartella con package.json. ${e(indicazione)}</p>
    ${figura(prova,'powershell',{titolo:v.cat==='supabase'?'File di schema':'Esecuzione locale'})}</details>
    ${figura(v.k.t,v.k.l,{titolo:f.file.split('/').at(-1)+' · '+f.da+'–'+f.a})}`
}
export function dettaglioAvanzato(v,figura){
  return `<div class="modi"><a href="${apri(v.id)}">Dati avanzati</a>${zip}</div>${codice(v,figura)}`
}
function colonna(v,{figura,badge}){
  return `<article class="lab-col" data-fonte="${v.id}">
    <header><h2>${nomi[v.cat]}</h2>${badge(v.st)}</header>
    <p>${e(v.c)}</p><p class="nota">${v.n}</p>${codice(v,figura)}
    <div class="modi"><a href="#v/${v.id}">Scheda</a>${linkApi(v)}
    <button data-lavoro="scheda" data-id="${v.id}">＋ Scheda</button>
    <button data-lavoro="nota" data-id="${v.id}">Note e codice</button></div></article>`
}
function menu(nome,etichetta,voci,id,link,testo){
  return `<label class="scelta"><span>${etichetta}</span><select data-dati-vai="${nome}">${voci.map(x=>
    `<option value="${e(link(x))}" ${x===id?'selected':''}>${e(testo(x))}</option>`).join('')}</select></label>`
}
export function avanzati(chiave,componenti){
  const [,via,k,a,b]=chiave.split('.')
  if(!Object.hasOwn(titoli,via))return null
  const coppia=gruppi[via]
  if(coppia&&(!coppia.includes(a)||!coppia.includes(b)||a===b))return null
  const ids=elenco(via).filter(id=>!coppia||id.startsWith(a+'.'))
  const i=ids.findIndex(id=>chiaveVoce(id)===k)
  if(i<0)return null
  const v=vedi(ids[i])
  const link=(x,s=a,d=b)=>rotta(via,coppia?[x,s,d].join('.'):x)
  const etichetta=id=>via==='orm'?opzioni[fonti[id].k]:vedi(id).t
  const vicino=n=>link(chiaveVoce(ids[(i+n+ids.length)%ids.length]))
  const nav=Object.entries(titoli).map(([nome,t])=>`<a href="${rotta(nome)}" ${nome===via?'aria-current="page"':''}>${t}</a>`).join('')
  let controlli=menu('passo','Operazione',ids,v.id,id=>link(chiaveVoce(id)),etichetta)
  if(coppia){
    controlli+=menu('primo','A sinistra',coppia,a,x=>link(k,x,x===b?a:b),x=>nomi[x])
    controlli+=menu('secondo','Affianca',coppia.filter(x=>x!==a),b,x=>link(k,a,x),x=>nomi[x])
  }
  const seconda=coppia?colonna(vedi(idDi(b,k)),componenti):via==='ricerca'?laboratorioRicerca():
    via==='contratto'?gara():''
  const esito=via==='orm'?'Un articolo creato, un aggiornamento valido, uno rifiutato, una modifica annullata e una cancellazione.':
    via==='api'?'Stesso contratto HTTP · 30 richieste per ogni combinazione di backend e motore.':''
  return `<div class="vista-confronta lab-desktop lab-dati av-lab">
    ${componenti.briciole([['Confronta','#confronta'],['Dati avanzati']])}
    <header class="testata"><p class="occhiello">Dati avanzati · ${titoli[via]}</p><h1>${e(etichetta(v.id))}</h1>
    <nav class="modi" aria-label="Percorsi avanzati">${nav}${zip}</nav>
    <div class="modi">${controlli}<a href="${vicino(-1)}">Indietro</a><a href="${vicino(1)}">Avanti</a></div>
    ${esito?`<p>${esito}</p>`:''}</header>
    <div class="lab-coppia ${seconda?'':'av-singola'}">${colonna(v,componenti)}${seconda}</div>
    <div class="modi"><a href="#confronta/dati.connessioni.sqlite.py">Guida alle connessioni</a>
    <a href="#confronta/av.contratto.gara">Prova il conflitto</a>
    <a href="#confronta/av.ricerca.bm25">Prova la ricerca</a></div></div>`
}
