// Confronto offline. Il browser legge i casi controllati dalle quattro applicazioni.
import {ctx} from '../contesto.js'
import {e} from '../util.js'
import {linkApi} from './legami.js'
import fonti from '../../registro/banco-qt.json' with {type:'json'}
import casi from '../../strumenti/laboratori-qt/prove/casi.json' with {type:'json'}

const nomi={qt:'C++ · Widgets',qml:'C++ · QML',pyside:'PySide6',pyqt:'PyQt6',cpp:'C++20',cmake:'CMake'}
const sezioni={banco:'Quattro interfacce',qtprove:'40 prove',qtcpp:'C++20',qtdati:'Designer, SQL e REST',qtbuild:'CMake'}
const iniziali={banco:'avvio',qtprove:'preleva',qtcpp:'copia',qtdati:'griglia',qtbuild:'standard'}
const zip='<a href="moduli/laboratori-qt.zip" download>Scarica i sorgenti Qt</a>'
const rotta=(via,id=iniziali[via])=>'#confronta/'+via+'.'+id
const slug=v=>v.id.split('.banco-')[1]
const sezione=v=>v.cat==='cpp'?'qtcpp':v.cat==='cmake'?'qtbuild':Object.hasOwn(fonti,'qml.banco-'+slug(v))?'banco':'qtdati'
export const delBanco=v=>Object.hasOwn(fonti,v.id)
export function titoloBanco(chiave){
  const via=chiave?.split('.')[0]
  return Object.hasOwn(sezioni,via)?'Magazzino Qt · '+sezioni[via]:null
}
export function linkBanco(c){
  if(!Object.hasOwn(nomi,c.id))return ''
  const via=c.id==='cpp'?'qtcpp':c.id==='cmake'?'qtbuild':'banco'
  return `<nav class="modi"><a href="${rotta(via)}">Magazzino Qt · ${sezioni[via]}</a>${zip}</nav>`
}
const compila='cmake -S . -B build -G Ninja -DCMAKE_BUILD_TYPE=Release\ncmake --build build\nctest --test-dir build --output-on-failure'
function esempio(v,figura){
  const f=fonti[v.id]
  const py=['pyqt','pyside'].includes(v.cat)
  const servizio=f.file.startsWith('servizi/')||f.file==='prove/servizi.cpp'
  const avvio=py?'python python/magazzino.py'+(v.cat==='pyqt'?' --pyqt':'')
    :v.cat==='cpp'?'.\\build\\esercizi.exe '+f.caso
    :v.cat==='cmake'?'cmake --install build --prefix pacchetto'
    :servizio?'.\\build\\prova-servizi.exe '+(f.file==='servizi/rete.cpp'?'--api 8181':'--sqlite')
    :'.\\build\\magazzino.exe'+(v.cat==='qml'?' --qml':'')
  const guida=py?'Installa '+nomi[v.cat]+' nell’ambiente Python attivo.':
    'Usa il terminale del kit Qt con Ninja e il compilatore nel PATH. Per --api avvia prima il servizio Rust. Per i driver SQL aggiuntivi segui LEGGIMI.md.'
  return `<details class="guida-desktop"><summary>Prova nel progetto · ${e(f.file)} · ${f.da}–${f.a}</summary>
    <p>Estrai lo ZIP e apri PowerShell nella cartella con CMakeLists.txt. ${e(guida)}</p>
    ${figura((py?'':compila+'\n')+avvio,'powershell',{titolo:'Esecuzione locale'})}</details>
    ${figura(v.k.t,v.k.l,{titolo:f.file.split('/').at(-1)+' · '+f.da+'–'+f.a,uscita:v.u})}`
}
export function dettaglioBanco(v,figura){
  return `<div class="modi"><a href="${rotta(sezione(v),slug(v))}">Magazzino Qt</a>${zip}</div>${esempio(v,figura)}`
}
function scheda(v,{badge,figura}){
  return `<article class="lab-col" data-catalogo="${v.cat}">
    <header><h2>${nomi[v.cat]}</h2>${badge(v.st)}</header>
    <p class="nota">${v.n}</p>${esempio(v,figura)}
    <div class="modi"><a href="#v/${v.id}">Scheda</a>${linkApi(v)}
    <button data-lavoro="scheda" data-id="${v.id}">＋ Scheda</button>
    <button data-lavoro="nota" data-id="${v.id}">Note e codice</button></div></article>`
}
const gesto=p=>typeof p==='string'?'Premi '+p[0].toUpperCase()+p.slice(1)
  :Object.entries(p).map(([k,v])=>k+' = «'+v+'»').join(' · ')
const campi={esito:'Messaggio',righe:'Righe',totale:'Totale',prima:'Prima riga',nome:'Nome',prezzo:'Prezzo',pezzi:'Pezzi',ricerca:'Ricerca'}
function prova(caso){
  return `<div class="lab-coppia" data-prova-qt="${e(caso.id)}">
    <article class="lab-col"><h2>Ripeti i gesti</h2>
    <p>Avvia una nuova finestra del magazzino con i tre articoli iniziali.</p>
    <ol>${caso.passi.map(p=>`<li>${e(gesto(p))}</li>`).join('')||'<li>Leggi il riepilogo iniziale.</li>'}</ol>
    <a href="${rotta('banco',Object.hasOwn(fonti,'qml.banco-'+caso.id)?caso.id:'avvio')}">Confronta le interfacce</a></article>
    <article class="lab-col"><h2>Risultato atteso</h2>
    <p>Lo stesso controllo viene eseguito su Widgets, QML, PySide6 e PyQt6 con il comando <code>--verifica</code>.</p>
    ${Object.entries(caso.attesi).map(([k,v])=>`<div class="mag-esito"><small>${campi[k]}</small><b>${e(v||'Vuoto')}</b></div>`).join('')}</article></div>`
}
export function bancoQt(chiave,componenti){
  const [via,id]=chiave.split('.')
  const cat={banco:'qt',qtdati:'qt',qtcpp:'cpp',qtbuild:'cmake'}[via]
  const elenco=via==='qtprove'?casi.map(c=>({id:c.id,t:c.id.replaceAll('-',' ')+' · '+c.attesi.esito,caso:c})):
    Object.keys(fonti).filter(k=>k.startsWith(cat+'.')).map(k=>ctx.D.perId.get(k))
      .filter(v=>v&&sezione(v)===via).map(v=>({id:slug(v),t:v.t,v}))
  const i=elenco.findIndex(x=>x.id===id)
  if(i<0)return null
  const {v,caso}=elenco[i]
  const nav=Object.entries(sezioni).map(([k,n])=>`<a href="${rotta(k)}" ${k===via?'aria-current="page"':''}>${n}</a>`).join('')
  const vicino=n=>rotta(via,elenco[(i+n+elenco.length)%elenco.length].id)
  const opzioni=elenco.map(x=>`<option value="${e(x.id)}" ${x.id===id?'selected':''}>${e(x.t)}</option>`).join('')
  const corpo=caso?prova(caso):via==='banco'?
    `<div class="lab-coppia">${['qt','qml','pyside','pyqt'].map(k=>scheda(ctx.D.perId.get(k+'.banco-'+id),componenti)).join('')}</div>`:
    scheda(v,componenti)
  return `<div class="vista-confronta lab-desktop lab-qt">
    ${componenti.briciole([['Confronta','#confronta'],['Magazzino Qt']])}
    <header class="testata"><p class="occhiello">Laboratori · C++20 e Python</p><h1>Magazzino Qt</h1>
    <nav class="modi" aria-label="Sezioni del laboratorio">${nav}${zip}</nav>
    <div class="modi"><label class="scelta"><span>${i+1} di ${elenco.length}</span><select id="caso-desktop" data-via-lab="${via}">${opzioni}</select></label>
    <a href="${vicino(-1)}">Indietro</a><a href="${vicino(1)}">Avanti</a>
    ${via==='banco'?`<a href="${rotta('qtprove',id)}">Gesti e risultato</a>`:''}</div>
    ${v?`<p class="intro">${e(v.c)}</p>`:''}</header>${corpo}</div>`
}
