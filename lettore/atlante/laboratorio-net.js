// Un solo riferimento a ciascuna voce, anche quando si confrontano servizi diversi.
import {ctx} from '../contesto.js'
import {e} from '../util.js'
import {linkApi} from './legami.js'
import fonti from '../../registro/laboratorio-net.json' with {type:'json'}
import rust from '../../registro/magazzino.json' with {type:'json'}

const sezioni={netapi:'Tre API',csharp:'C#',netef:'EF Core',netserver:'Server e permessi',
  netweb:'Razor e Blazor',netclient:'Client HTTP',netviste:'WPF, Avalonia e MAUI'}
const nomi={aspnet:'ASP.NET Core',cs:'C#',fastapi:'FastAPI',axum:'Axum',razor:'Razor Pages',
  blazor:'Blazor',efcore:'Entity Framework Core',wpf:'WPF',avalonia:'Avalonia',maui:'.NET MAUI'}
const gruppi={netapi:['aspnet','fastapi','axum'],netviste:['wpf','avalonia','maui']}
const percorso=(via,id)=>'#confronta/'+via+'.'+id
const slug=id=>id.split('.net-')[1]
const chiave=id=>{
  const via=fonti[id].via
  return gruppi[via]?slug(id):id
}
const ids=Object.keys(fonti)
const elenco=via=>ids.filter(id=>fonti[id].via===via&&(!gruppi[via]||id.startsWith(gruppi[via][0]+'.')))
const prima=via=>percorso(via,chiave(elenco(via)[0]))
const zip='<a href="moduli/laboratori-net.zip" download>Scarica .NET e Python</a>'
const cargo='<a href="moduli/laboratori-rust.zip" download>Scarica Rust</a>'
export const delNet=v=>Object.hasOwn(fonti,v.id)
export function titoloNet(k){
  const via=k?.split('.')[0]
  return Object.hasOwn(sezioni,via)?'Magazzino · '+sezioni[via]:null
}
export function linkNet(c){
  if(!Object.hasOwn(nomi,c.id))return ''
  const id=ids.find(k=>k.startsWith(c.id+'.'))
  const via=id?fonti[id].via:'netapi'
  const inizio=id?percorso(via,chiave(id)):prima(via)
  return `<nav class="modi"><a href="${inizio}">Magazzino · ${sezioni[via]}</a>${zip}</nav>`
}
const server='dotnet run --project Servizio -f net10.0'
function istruzioni(v){
  const f=fonti[v.id]
  if(v.cat==='axum')return ['cargo run --locked -p servizio -- --esempio','Usa il pacchetto Rust in una cartella nuova. Porta 8181. Questa variante locale non richiede chiavi.']
  if(f.caso)return ['dotnet run --project Esercizi -- '+f.caso,'Senza il nome finale vengono eseguiti i 40 casi.']
  if(v.cat==='fastapi')return ['python -m venv .venv\n.\\.venv\\Scripts\\python.exe -m pip install -r Python/requirements.txt\n.\\.venv\\Scripts\\python.exe Python/server.py','Apri http://127.0.0.1:5189/prodotti. Per scrivere configura le chiavi di prova prima di avviare il servizio.']
  if(f.via==='netviste'||f.via==='netclient'){
    const progetto={wpf:'Wpf',maui:'Maui',avalonia:'Avalonia'}[v.cat]||'ProveClient'
    return ['dotnet run --project '+progetto,'Avvia prima il servizio .NET sulla porta 5188 in un altro terminale. Nelle finestre premi Aggiorna, poi cerca PEN.']
  }
  return [server,v.cat==='blazor'?'Apri http://127.0.0.1:5188/blazor e premi Invio nel filtro.':
    v.cat==='razor'?'Apri http://127.0.0.1:5188/ e controlla i parametri nella barra degli indirizzi.':
    'Leggi http://127.0.0.1:5188/prodotti. Il servizio parte con SQLite in sola lettura per le richieste HTTP. Per provare le scritture e gli altri database segui LEGGIMI.md.']
}
function sorgente(v,figura){
  const f=fonti[v.id]||rust[v.id]
  const [cmd,testo]=istruzioni(v)
  return `<details class="guida-desktop"><summary>Prova nel progetto · ${e(f.file)} · ${f.da}–${f.a}</summary>
    <p>Estrai lo ZIP e apri PowerShell nella cartella con LEGGIMI.md. ${e(testo)}</p>
    ${figura(cmd,'powershell',{titolo:'Esecuzione locale'})}</details>
    ${figura(v.k.t,v.k.l,{titolo:f.file.split('/').at(-1)+' · '+f.da+'–'+f.a,uscita:v.u})}`
}
export function dettaglioNet(v,figura){
  const via=fonti[v.id].via
  return `<div class="modi"><a href="${percorso(via,chiave(v.id))}">${sezioni[via]}</a>${zip}</div>${sorgente(v,figura)}`
}
function scheda(v,{badge,figura}){
  return `<article class="lab-col" data-catalogo="${v.cat}">
    <header><h2>${nomi[v.cat]}</h2>${badge(v.st)}</header>
    <div class="nota">${fonti[v.id]?.rich && !v.c.startsWith(v.t)?e(v.c)+' ':''}${v.n}</div>${sorgente(v,figura)}
    <div class="modi"><a href="#v/${v.id}">Scheda</a>${linkApi(v)}
    <button data-lavoro="scheda" data-id="${v.id}">＋ Scheda</button>
    <button data-lavoro="nota" data-id="${v.id}">Note e codice</button></div></article>`
}
export function laboratorioNet(k,componenti){
  const via=k.split('.')[0],caso=k.slice(via.length+1),tutti=elenco(via)
  const i=tutti.findIndex(id=>chiave(id)===caso)
  if(i<0)return null
  const v=ctx.D.perId.get(tutti[i]),fonte=fonti[v.id]
  const nav=Object.entries(sezioni).map(([nome,t])=>`<a href="${prima(nome)}" ${nome===via?'aria-current="page"':''}>${t}</a>`).join('')
  const vicino=n=>percorso(via,chiave(tutti[(i+n+tutti.length)%tutti.length]))
  const opzioni=tutti.map((id,j)=>{
    const x=ctx.D.perId.get(id)
    const nome=['netweb','netserver'].includes(via)?nomi[x.cat]+' · ':''
    return `<option value="${chiave(id)}" ${i===j?'selected':''}>${e(nome+x.t)}</option>`
  }).join('')
  const colonne=gruppi[via]?.map(c=>ctx.D.perId.get(c+(c==='axum'?'.mag-':'.net-')+caso))||[v]
  const esempio=fonte.rich&&{
    lista:'curl.exe "http://127.0.0.1:5188/prodotti?q=PEN&minimo=2"',
    cerca:'curl.exe http://127.0.0.1:5188/prodotti/2',
    riepilogo:'curl.exe http://127.0.0.1:5188/riepilogo',
    middleware:'curl.exe -i http://127.0.0.1:5188/stato',
    crea:'{"id":4,"nome":"Agenda","pezzi":10,"centesimi":99}',
    modifica:'{"id":4,"nome":"Agenda","pezzi":8,"centesimi":99}',
    conflitto:'{"id":2,"nome":"Penna","pezzi":2,"centesimi":120}',
    prelievo:'{"pezzi":3}',
    lotto:'[{"id":4,"nome":"Agenda","pezzi":3,"centesimi":99},\n {"id":5,"nome":"Matita","pezzi":2,"centesimi":50}]'
  }[caso]
  const corpo=colonne.map(x=>scheda(x,componenti)).join('')
  return `<div class="vista-confronta lab-desktop lab-net">
    ${componenti.briciole([['Confronta','#confronta'],['Magazzino .NET']])}
    <header class="testata"><p class="occhiello">Magazzino · C#, Python e Rust</p>
    <h1>${via==='netapi'?'Tre API a confronto':sezioni[via]}</h1>
    <nav class="modi" aria-label="Percorsi del magazzino">${nav}</nav>
    <div class="modi"><label class="scelta"><span>${i+1} di ${tutti.length}</span>
    <select id="caso-desktop" data-via-lab="${via}">${opzioni}</select></label>
    <a href="${vicino(-1)}">Indietro</a><a href="${vicino(1)}">Avanti</a>${zip}${fonte.rich?cargo:''}</div>
    ${fonte.rich?`<div class="net-contratto"><code>${e(fonte.rich)}</code><span>${e(fonte.esito)}</span><a href="#confronta/webrest.node.scorta-${caso}">Vedi in Node.js</a></div>`:`<p class="intro">${e(v.c)}</p>`}
    ${fonte.rich?`<details class="guida-desktop"><summary>Ripeti la richiesta</summary>
      <p>${esempio?.startsWith('curl')?'Avvia un servizio. Usa la porta 5188 per ASP.NET Core, 5189 per FastAPI e 8181 per Axum.':
        'Usa il campione isolato e la procedura di LEGGIMI.md. Per .NET e Python serve la chiave gestore. '+(caso==='prelievo'?'Invia due richieste concorrenti sul campione iniziale.':caso==='elimina'||caso==='modifica'?'Crea prima il prodotto 4.':'Riparti da un archivio nuovo.')}</p>
      ${esempio?componenti.figura(esempio,esempio.startsWith('curl')?'powershell':'json',{titolo:esempio.startsWith('curl')?'Terminale':'Corpo della richiesta'}):''}</details>`:''}
    </header>${colonne.length===1?corpo:`<div class="lab-coppia">${corpo}</div>`}</div>`
}
