const el=id=>document.getElementById(id)
let corrente=null, etag=null, righe=[], dopo=0, parametri='minimo=0&massimo=1000000'
const dimensione=5
const euro=c=>Math.floor(c/100)+','+String(c%100).padStart(2,'0')
const problemi={400:'Codice o versione incoerente.',401:'Accesso negato.',404:'Prodotto assente.',
  409:'Codice già presente.',412:'Un’altra finestra ha modificato la riga. Rileggi prima di salvare.',
  422:'Controlla i valori inseriti.',428:'Manca la versione. Rileggi la riga.'}

async function richiesta(metodo,percorso,dati,versione){
  const headers={'X-Vista':'scorte','Content-Type':'application/json'}
  if(versione)headers['If-Match']=versione
  const r=await fetch(percorso,{method:metodo,headers,body:JSON.stringify(dati),redirect:'error'})
  const linea=metodo+' '+percorso+' → '+r.status
  el('log').textContent=(linea+'\n'+el('log').textContent).split('\n').slice(0,10).join('\n')
  if(!r.ok)throw Error(problemi[r.status]||'Richiesta non confermata. Rileggi i dati.')
  if(r.status===204)return null
  return {dati:await r.json(),versione:r.headers.get('etag')}
}

function avviso(testo,errore=false){
  el('stato').textContent=testo
  el('stato').classList.toggle('errore',errore)
}
async function esegui(azione){
  if(el('comandi').disabled)return
  el('comandi').disabled=true
  avviso('Operazione in corso…')
  const attivo=document.activeElement
  try{await azione()}
  catch(e){avviso(e.message,true)}
  finally{
    el('comandi').disabled=false
    if(attivo?.isConnected && !attivo.disabled)attivo.focus({preventScroll:true})
    else el('nome').focus({preventScroll:true})
  }
}

function copia(r){
  corrente=r?.dati??null
  etag=r?.versione??null
  el('titolo').textContent=corrente?'Modifica articolo':'Nuovo articolo'
  el('id').readOnly=!!corrente
  el('id').value=corrente?.id??''
  el('nome').value=corrente?.nome??''
  el('pezzi').value=corrente?.pezzi??0
  el('euro').value=euro(corrente?.centesimi??0)
  el('elimina').disabled=!corrente
  disegna()
}

function lascia(){
  const originale=[corrente?.id??'',corrente?.nome??'',corrente?.pezzi??0,euro(corrente?.centesimi??0)]
  const sporco=['id','nome','pezzi','euro'].some((k,i)=>el(k).value!==String(originale[i]))
  return !sporco||confirm('Scartare le modifiche non salvate?')
}

function disegna(){
  const corpo=el('elenco')
  corpo.replaceChildren()
  for(const p of righe.slice(0,dimensione)){
    const r=corpo.insertRow()
    const b=document.createElement('button')
    b.textContent=p.nome
    b.setAttribute('aria-pressed',String(corrente?.id===p.id))
    b.onclick=()=>{if(lascia())esegui(()=>apri(p.id))}
    r.insertCell().append(b)
    r.insertCell().textContent=p.pezzi
    r.insertCell().textContent=euro(p.centesimi)+' €'
  }
  if(!righe.length)corpo.insertRow().insertCell().textContent='Nessun risultato'
  el('prima').disabled=dopo===0
  el('avanti').disabled=righe.length<=dimensione
}

async function apri(id){
  const r=await richiesta('GET','/articoli/'+id)
  copia(r)
  avviso('Articolo '+id+' caricato.')
}
async function pagina(cursore,filtri=parametri){
  const path='/articoli?'+filtri+'&limite='+(dimensione+1)+'&dopo='+cursore
  const {dati}=await richiesta('GET',path)
  righe=dati
  parametri=filtri
  dopo=cursore
  disegna()
}

async function seleziona(cursore,filtri){
  await pagina(cursore,filtri)
  if(righe.length)await apri(righe[0].id)
  else{copia(null);avviso('Nessun risultato. Cambia il filtro o crea un prodotto.')}
}
function dati(){
  const parti=/^([0-9]{1,7})(?:[,.]([0-9]{1,2}))?$/.exec(el('euro').value.trim())
  if(!parti)throw Error('Indica un prezzo con al massimo due decimali.')
  const centesimi=Number(parti[1])*100+Number((parti[2]||'').padEnd(2,'0'))
  return {id:Number(el('id').value),nome:el('nome').value,pezzi:Number(el('pezzi').value),centesimi}
}

async function aggiorna(messaggio){
  try{
    el('filtri').reset()
    await pagina(0,new URLSearchParams(new FormData(el('filtri'))).toString())
    avviso(messaggio)
  }catch{avviso(messaggio+' Elenco da aggiornare.',true)}
}
el('editor').onsubmit=e=>{
  e.preventDefault()
  esegui(async()=>{
    const p=dati()
    const r=await richiesta(corrente?'PUT':'POST',corrente?'/articoli/'+p.id:'/articoli',p,etag)
    copia(r)
    await aggiorna('Articolo '+p.id+' salvato.')
  })
}
el('elimina').onclick=()=>{
  if(!corrente||!confirm('Eliminare '+corrente.nome+' e la sua bozza?'))return
  esegui(async()=>{
    await richiesta('DELETE','/articoli/'+corrente.id,undefined,etag)
    copia(null)
    await aggiorna('Articolo eliminato.')
  })
}
el('filtri').onsubmit=e=>{
  e.preventDefault()
  const filtri=new URLSearchParams(new FormData(e.target)).toString()
  if(lascia())esegui(()=>seleziona(0,filtri))
}
el('nuovo').onclick=()=>{if(lascia()){copia(null);el('id').focus();avviso('Scegli un codice libero.')}}
el('prima').onclick=()=>{if(lascia())esegui(()=>seleziona(0))}
el('avanti').onclick=()=>{if(lascia())esegui(()=>seleziona(righe[dimensione-1].id))}
el('rileggi').onclick=()=>{
  if(lascia())esegui(async()=>{
    await pagina(dopo)
    if(corrente)await apri(corrente.id)
    else{copia(null);avviso('Bozza annullata.')}
  })
}
el('comandi').disabled=false
copia(null)
esegui(()=>seleziona(0))
