// Mini lettore autonomo del solo repository. Le righe arrivano dai file già verificati.
import {e} from '../../lettore/util.js'
import info from '../laboratori-dati/percorsi.json' with {type:'json'}
import registro from '../../registro/laboratorio-dati.json' with {type:'json'}

const titoli={algoritmi:'Algoritmi',connessioni:'Connessioni',backend:'Backend HTTP'}
const linguaggi={cs:'C#',cpp:'C++',rs:'Rust',py:'Python',sql:'SQL',mjs:'JavaScript',js:'JavaScript',ts:'TypeScript'}
const opzioni=valori=>valori.map(([id,n])=>`<option value="${e(id)}">${e(n)}</option>`).join('')
const nome=db=>info.motori[db]?.titolo||'Multimotore'

const estensioni={vue:'Vue',svelte:'Svelte',java:'Java',php:'PHP',cjs:'JavaScript',html:'HTML',qml:'QML',xaml:'XAML',axaml:'AXAML',slint:'Slint',ui:'Qt Designer'}
function scheda(id,f,v,files,viste){
  const righe=files.get(f.file).split('\n')
  const blocchi=[[f.da,f.a],...(f.extra||[])].map(([da,a])=>{
    const testo=righe.slice(da-1,a)
    const n=Math.min(...testo.filter(r=>r.trim()).map(r=>r.length-r.trimStart().length))
    return `<div class="fonte"><a href="${e(f.file)}">${e(f.file)} · ${da}–${a}</a><button type="button">Copia</button></div>
      <pre><code>${e(testo.map(r=>r.slice(n)).join('\n'))}</code></pre>`
  }).join('')
  const tipo=f.file.split('.').at(-1)
  const l=linguaggi[tipo]??estensioni[tipo]
  const comando=f.client?`<p>Avvio dopo la configurazione</p><pre>node percorso.mjs ${f.db} ${f.client}</pre>`:''
  return `<details id="${id}" data-gruppo="${f.via}" data-db="${f.db}" data-lingua="${l}">
    <summary><span>${e(viste?.[f.db]??nome(f.db))} · ${l}</span><b>${e(v.titolo)}</b></summary>
    <section><p>${e(v.cosa)}</p><p>${e(v.nota||'')}</p>${blocchi}${comando}
    ${f.atteso?`<p class="esito">${e(f.atteso)}</p>`:''}<a href="#${id}">Collegamento alla scheda</a></section>
  </details>`
}

function avvia(){
  const campo=id=>document.getElementById(id)
  const normalizza=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
  const el=[...document.querySelectorAll('details')].map(d=>({d,testo:normalizza(d.textContent+' '+d.id)}))
  const form=document.querySelector('form')
  function cerca(){
    const termini=normalizza(campo('testo').value).split(/\s+/).filter(Boolean)
    const richiesti=['gruppo','db','lingua'].map(k=>[k,campo(k).value])
    let n=0
    for(const {d,testo} of el){
      d.hidden=!richiesti.every(([k,v])=>!v||d.dataset[k]===v)||!termini.every(k=>testo.includes(k))
      if(!d.hidden)n++
    }
    campo('numero').textContent=n?n+(n===1?' scheda su ':' schede su ')+el.length:'Nessuna scheda. Prova a rimuovere un filtro.'
  }
  form.addEventListener('input',cerca)
  form.addEventListener('submit',e=>e.preventDefault())
  form.addEventListener('reset',()=>{setTimeout(cerca);campo('testo').focus()})
  document.addEventListener('click',async e=>{
    const b=e.target.closest('.fonte button')
    if(!b)return
    const pre=b.parentNode.nextElementSibling
    try{await navigator.clipboard.writeText(pre.textContent);b.textContent='Copiato'}
    catch{
      const r=document.createRange()
      r.selectNodeContents(pre)
      const s=getSelection()
      s.removeAllRanges()
      s.addRange(r)
      b.textContent='Premi Ctrl+C'
    }
    setTimeout(()=>b.textContent='Copia',1800)
  })
  function apri(){
    const d=campo(location.hash.slice(1))
    if(d?.tagName!=='DETAILS')return
    if(d.hidden){form.reset();cerca()}
    d.open=true
    d.scrollIntoView()
  }
  window.addEventListener('hashchange',apri)
  cerca()
  apri()
}

export function indice(voci,files,config={}){
  const elenco=config.registro??registro
  const gruppi=config.titoli??titoli
  const schede=Object.entries(elenco).map(([id,f])=>scheda(id,f,voci.get(id),files,config.viste)).join('\n')
  const db=Object.keys(info.motori).map(k=>[k,nome(k)])
  const lingue=[...new Set(config.viste?Object.values(elenco).map(f=>({...linguaggi,...estensioni})[f.file.split('.').at(-1)]):Object.values(linguaggi))].map(l=>[l,l])
  return `<!doctype html><html lang="it"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
  <title>${e(config.nome??'Atlante dati')} · Repository</title>
  <style>
  *{box-sizing:border-box}body{margin:0;color:#163552;background:#f2f6fa;font:16px/1.5 system-ui,sans-serif}
  main,header>div{max-width:1080px;margin:auto;padding:22px clamp(14px,4vw,36px)}
  header{color:white;background:#14395b;border-bottom:5px solid #148477}header p{margin:0;color:#cae7ff}
  h1{margin:4px 0;font-size:clamp(28px,4vw,40px);letter-spacing:-.03em}
  nav,.fonte{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
  nav a{color:white}a{color:#14509a;overflow-wrap:anywhere}
  form{display:grid;grid-template-columns:2fr repeat(3,1fr) auto;align-items:end;gap:10px}
  label{display:grid;gap:5px;min-width:0;font-weight:600;font-size:.92rem}
  input,select,button{color:inherit;background:white;border:1px solid #7990a3;border-radius:7px;padding:9px;min-height:42px;width:100%;min-width:0;font:inherit}
  button{cursor:pointer;background:#006456;color:white;border:0;width:auto;padding-inline:16px}
  :focus-visible{outline:3px solid #cd6500;outline-offset:3px}
  details{background:white;border:1px solid #cad7e4;border-radius:10px;margin-bottom:8px;overflow-wrap:anywhere}
  summary{cursor:pointer;padding:14px}summary span{display:inline-block;width:245px;max-width:92%;color:#006456;font-size:.9rem}
  details[open]{border-color:#087a70}details[open] summary{border-bottom:1px solid #cad7e4}
  section{padding:0 20px 20px}pre{padding:16px;border-radius:8px;background:#102e48;color:#f5fbff;white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.6 Consolas,monospace}
  .fonte{justify-content:space-between}.esito{background:#e5f6ef;color:#075044;border-left:4px solid #006456;padding:12px}
  @media(max-width:840px){form{grid-template-columns:1fr 1fr}label:first-child{grid-column:1/-1}summary span{display:block;width:auto}}
  @media(max-width:420px){form{grid-template-columns:1fr}}
  </style></head>
  <body><header><div><p>Prontuario Pratico · Daniele Gabrovec</p>
  <h1>${e(config.nome??'Atlante dati')}</h1><nav><a href="LEGGIMI.md">Primo avvio</a><a href="${config.configurazione??'CONNESSIONI.md'}">Configurazioni</a>
  <a href="ALGORITMI.md">Indice dei file</a></nav></div></header>
  <main><form role="search">
  <label>Cerca nel codice<input id="testo" type="search" placeholder="${config.viste?config.esempio??'filtro, selezione, binding…':'prefisso, rollback, SQLx…'}"></label>
  <label>Sezione<select id="gruppo"><option value="">Tutte</option>${opzioni(Object.entries(gruppi))}</select></label>
  <label>${config.viste?config.etichetta??'Vista o modulo':'Database'}<select id="db"><option value="">Tutti</option>${opzioni(config.viste?Object.entries(config.viste):[...db,['dbcodice','Multimotore']])}</select></label>
  <label>Linguaggio<select id="lingua"><option value="">Tutti</option>${opzioni(lingue)}</select></label>
  <button type="reset">Azzera</button></form>
  <p id="numero" role="status"></p><p>Apri una scheda e copia il frammento. Per eseguirlo usa il file completo su un archivio di prova. ${config.viste?'I comandi di avvio sono nelle configurazioni.':'I backend comuni sono sotto Multimotore.'}</p>
  ${schede}</main><script>(${avvia.toString()})()</script></body></html>`
}
