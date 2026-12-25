// Gli indici trasversali conservano sempre le ancore originali.
import { ctx } from '../contesto.js'
import { e } from '../util.js'

const raccolte = ['liste','tuple','dizionari','insiemi','frozenset'].map(x=>'py.'+x)
const progetti = {
  'Desktop Python':[['Confronta Tkinter, PySide6, PyQt6 e QML','#confronta/python.saluto'],'py','tkinter','pyside','pyqt','qml','sqlite','fastapi'],
  'Rust con API e interfaccia':[['egui e iced','#confronta/gui.attesa.egui.iced'],['Magazzino · esercizi','#confronta/rust.scarico'],['GPUI e Slint','#confronta/viste.eventi'],['Axum e SQLx','#confronta/servizio.axum.mag-rotte'],'rust','axum','tokio','http','gpui','slint','cargo','pg'],
  'C++ con Qt Quick':[['Widgets e Quick','#confronta/gui.avvio.qt.quick'],'cpp','qt','qml','cmake'],
  'Gestionale desktop':[['Scorte · confronta 15 viste','#confronta/gui.elenco.tkinter.pyside'],['Modifica e salvataggio','#confronta/gui.prova.10'],['Rubrica · gestione dei contatti','#v/pyside.ric-rubrica-sqlite'],'pyside','tkinter','wpf','avalonia','qt','sqlite','slint','gpui'],
  'Sito web':[['Vue, Angular e Svelte','#confronta/client.righe.vue.angular'],['Dal modulo alla API','#confronta/server.browser.salva'],'html','css','js','dom','ts','react','next','vue','angular','svelte','blazor'],
  'App mobile':['rn','maui','flutter','swiftui','compose'],
  'Servizio backend':[['Confronta Django, Flask, Spring Boot e Laravel','#confronta/server.connessione.django.spring'],['Client web CRUD','#confronta/server.browser.fetch'],['Collegare i database alle API','#confronta/dati.backend.sqlite.fastapi.lettura'],'http','aspnet','razor','node','axum','fastapi','flask','django','spring','laravel','sql'],
  'Strumento da terminale':['bash','ps','cmd','py','rust','go','ftxui'],
  'Database e servizi':[['Quattro servizi con SQLite','#confronta/server.filtro.flask.laravel'],['CRUD e concorrenza','#confronta/av.api.modifica.fastapi.aspnet'],['Confrontare gli ORM','#confronta/av.orm.modifica.sqlalchemy.efcore'],['Scegli un driver e prova la connessione','#confronta/dati.connessioni.sqlite.py'],['Repository di algoritmi','#confronta/dati.algoritmi.sqlite.prefisso.pg'],'pg','supabase','sqlite','mysql','sqlserver','redis','mongo','dbcodice','sqlalchemy','efcore','prisma','drizzle','sqlx','diesel'],
  'Analisi dei dati':['numpy','pandas','pytorch','excel','sql','immagini'],
  'Gioco e grafica':['godot','unity','unreal','pygame','phaser','threejs','svg','webgl','blender'],
  'Elaborazione multimediale':['ffmpeg','opencv','webaudio','immagini'],
  'Dispositivi e sensori':['arduino','esp32','freertos','micropython','mqtt'],
  'Modello predittivo':['sklearn','tensorflow','keras','pytorch','numpy','pandas'],
  'Test e distribuzione':['playwright','selenium','docker','composefile','actions','terraform','kubernetes'],
  'Servizi di rete e cloud':['socket','grpc','mqtt','aws','azure','gcloud'],
  'Applicazione multipiattaforma':['tauri','electron','slint','avalonia','flutter','maui','pyside']
}
const titoli = {
  lista:'Sequenze e liste', array:'Array', vector:'Vettori', mappa:'Mappe e dizionari',
  insieme:'Insiemi', tuple:'Tuple e coppie', coda:'Code e pile', matrice:'Matrici',
  ricerca:'Ricerca e aggregazione', modifica:'Modifica e ordinamento', altro:'Altre operazioni'
}
function famiglia(v){
  const k=v.id.split('.')[1]
  if(v.cat==='c'){
    if(/cerca|contiene|massimo|somma|conta|bsearch/.test(k))return 'ricerca'
    if(/qsort|azzera|filtra|trasforma|copia|modifica/.test(k))return 'modifica'
    return 'array'
  }
  if(/matrice|array-2d/.test(k))return 'matrice'
  if(/^(queue|stack|coda)/.test(k))return 'coda'
  if(/^(pair|tupl)/.test(k))return 'tuple'
  if(/^(weakmap|map-|mappa-|record-|firma-indice|entries-)/.test(k))return 'mappa'
  if(/^(array-|readonlyarray)/.test(k))return 'array'
  if(/^(vec-|vector-)/.test(k))return 'vector'
  const concetto=v.co?.split('.')[0]
  if(['mappa','lista','insieme'].includes(concetto))return concetto
  if(/^(list|slice)/.test(k))return 'lista'
  return 'altro'
}

export function classifica(D) {
  const padre=D.argPerId.get('py.collezioni')
  if (padre) {
    padre.figli=raccolte.filter(id=>D.argPerId.has(id))
    const py=D.catPerId.get('py')
    py.argomenti=py.argomenti.filter(id=>!padre.figli.includes(id))
    py.argomenti.splice(py.argomenti.indexOf(padre.id)+1,0,...padre.figli)
  }
  for(const a of D.argomenti.filter(x=>x.id.endsWith('.collezioni')&&x!==padre)){
    const gruppi=new Map()
    for(const id of a.voci){
      const nome=famiglia(D.perId.get(id))
      if(!gruppi.has(nome))gruppi.set(nome,[])
      gruppi.get(nome).push(id)
    }
    if(gruppi.size<2)continue
    a.figli=[]
    for(const [nome,voci] of gruppi){
      const id=a.id+'-'+nome
      const figlio={id,titolo:titoli[nome],cat:a.cat,voci,padre:a.id}
      a.figli.push(id)
      D.argPerId.set(id,figlio)
    }
  }
}

export function sottoindice(a) {
  const padre=ctx.D.argPerId.get(a.padre|| (raccolte.includes(a.id)?'py.collezioni':a.id))
  if (!padre?.figli)return ''
  return `<nav class="modi" aria-label="Sottocategorie">${[padre.id,...padre.figli].map(id=>{
    const arg=ctx.D.argPerId.get(id)
    return `<a href="#a/${e(id)}" ${a.id===id?'aria-current="page"':''}>${id===padre.id?(id==='py.collezioni'?'Strumenti':'Tutte'):e(arg.titolo)} · ${arg.voci.length}</a>`
  }).join('')}</nav>`
}

function ramo(nome,link,hash){
  return `<li class="ramo-area"><details ${link.some(x=>x[1]===hash)?'open':''}><summary>${e(nome)}</summary><ul>${link.map(([t,h])=>`<li><a href="${e(h)}" ${h===hash?'aria-current="page"':''}>${e(t)}</a></li>`).join('')}</ul></details></li>`
}
export function ramiTrasversali(scelta,hash){
  const D=ctx.D
  let rami=''
  if(scelta===1){
    rami=ramo('Database e interfaccia',[['SQLite · modificare i record in tabella','#v/pyside.ric-rubrica-sqlite']],hash)
    for(const [d,chiavi] of D.perDominio){
      rami+=ramo(D.domini[d]||d,chiavi.map(k=>[D.concetti[k].t,'#confronta/'+k]),hash)
    }
  } else if(scelta===2) {
    for(const [nome,lista] of Object.entries(progetti)){
      const link=lista.flatMap(k=>Array.isArray(k)?[k]:D.catPerId.has(k)?[[D.catPerId.get(k).titolo,'#c/'+k]]:[])
      if(link.length)rami+=ramo(nome,link,hash)
    }
  }
  return rami
}
export function scegliPercorso(scelta){
  return `<label class="via">Esplora per <select id="percorso">${['Tecnologia','Attività','Tipo di progetto'].map((n,i)=>`<option value="${i}"${i===scelta?' selected':''}>${n}</option>`).join('')}</select></label>`
}
