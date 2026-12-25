import { ctx } from '../contesto.js'
import { e, avviso, scarica } from '../util.js'
import * as R from '../raccolte.js'
import { nuovo, iniziale, leggiSpazio, unisciSpazi, apri, fissa, annota } from './progetti.js'

const chiave='progetti-v2'
let stato, precedente, conflitto=false, riapri, dialogo, barra, guasto=false, aggiornaVista, salvaV1
const corrente=()=>stato.progetti[stato.attivo]
const titolo=id=>ctx.D.perId.get(id)?.t||id
const az=(nome,t,id='')=>`<button type="button" class="pillola" data-lavoro="${nome}" data-id="${e(id)}">${e(t)}</button>`
const avverti=()=>{
  const b=document.getElementById('limite')
  b.hidden=!ctx.memoria.temporanea()&&!conflitto&&!guasto
  b.textContent=conflitto?'Modifiche in un’altra finestra. Esporta questa copia prima di ricaricare.':guasto?'Archivio non leggibile. Salvataggio sospeso.':'Salvataggio solo temporaneo. Esporta il tuo spazio prima di uscire.'
}
function salva(){
  if(!conflitto&&!guasto)ctx.memoria.scrivi(chiave,stato)
  avverti()
}
function applicaProgetto(){
  ctx.raccolte=corrente().raccolte
  if(stato.attivo===0 && !conflitto && !guasto)salvaV1()
  aggiornaVista()
}
function hashSicuro(){return location.hash||'#/'}
export function posizione(){
  if(!stato||dialogo.open||conflitto||guasto)return
  corrente().sessione={hash:hashSicuro(),y:scrollY,id:ctx.ultimaAperta||''}
  salva()
}
function schede(){
  const p=corrente()
  return [...p.fisse,...p.schede.filter(id=>!p.fisse.includes(id))]
}
export function barraSpazio(){
  if(!barra)return
  const p=corrente()
  barra.innerHTML=az('apri','▦ '+p.nome)+
    (ctx.rotta.vista==='cerca'?az('salva','Salva ricerca'):'')+
    schede().map(id=>`<span class="lingua-scheda"><a href="#v/${e(id)}" ${ctx.rotta.id===id?'aria-current="page"':''}>${p.fisse.includes(id)?'★ ':''}${e(titolo(id))}</a>${p.fisse.includes(id)?'':az('chiudi','×',id)}</span>`).join('')
  barra.querySelectorAll('[data-lavoro="chiudi"]').forEach(b=>b.setAttribute('aria-label','Chiudi '+titolo(b.dataset.id)))
  avverti()
}
function mostra(corpo){
  dialogo.innerHTML=`<div class="testa-spazio"><b>${e(corrente().nome)}</b>${az('esci','Chiudi')}</div>${corpo}`
  if(!dialogo.open)dialogo.showModal()
  dialogo.scrollTop=0
}
function pannello(){
  const p=corrente()
  mostra(`<h2>Il mio spazio</h2>
  <div class="modi"><label>Progetto <select id="progetto">${stato.progetti.map((x,i)=>`<option value="${i}"${i===stato.attivo?' selected':''}>${e(x.nome)}</option>`).join('')}</select></label>
  ${az('nuovo','＋ Progetto')}${az('rinomina','Rinomina')}${az('elimina','Elimina')}</div>
  <div class="modi">${az('export','Esporta spazio')}<label class="pillola">Importa <input type="file" id="file-spazio" accept=".json,application/json"></label>${precedente?az('annulla','Annulla importazione'):''}</div>
  <p>Le note e i frammenti restano nel browser. Il backup contiene tutti i progetti e le raccolte.</p>
  ${p.sessione?az('riprendi','Riprendi sessione'):''}
  <h3>Schede e appunti</h3>
  ${p.schede.length>=2?az('confronto','Affianca due schede'):''}
  ${[...new Set([...schede(),...p.appunti.map(a=>a.id)])].map(id=>`<div class="modi"><a href="#v/${e(id)}">${e(titolo(id))}</a>${az('nota',p.appunti.some(a=>a.id===id)?'Apri appunti':'Annota',id)}${az('fissa',p.fisse.includes(id)?'Sblocca':'Fissa',id)}${p.schede.includes(id)?az('chiudi','Chiudi scheda',id):az('scheda','Apri scheda',id)}</div>`).join('')||'<p>Apri una voce e scegli «＋ Scheda» oppure «Note e codice».</p>'}
  <h3>Ricerche salvate</h3>${p.ricerche.map((r,i)=>`<div class="modi"><a href="${e(r.hash)}">${e(r.nome)}</a>${az('rimuovi','Rimuovi',i)}</div>`).join('')||'Nessuna ricerca salvata.'}
  <div class="modi"><a href="#raccolte">Preferiti e raccolte</a><a href="#recenti">Cronologia</a></div>`)
}
function confronto(){
  const ids=schede()
  mostra(`<h2>Confronto</h2><div class="affianca">${[0,1].map(n=>`<section><select aria-label="Scheda ${n+1}" class="scegli-scheda">${ids.map((id,i)=>`<option value="${e(id)}" ${n===i?'selected':''}>${e(titolo(id))}</option>`).join('')}</select><div></div></section>`).join('')}</div>`)
  for(const select of dialogo.querySelectorAll('.scegli-scheda')){
    select.onchange=()=>{
      const v=ctx.D.perId.get(select.value)
      select.nextElementSibling.innerHTML=v?`<h3>${e(v.t)}</h3><code>${e(v.s)}</code><p>${v.c||''}</p><pre>${e(v.k?.t||v.cm?.t||v.va?.[0]?.t)}</pre><pre>${e(v.u)}</pre>`:'Scheda non disponibile'
    }
    select.onchange()
  }
}
function appunti(id){
  const a=corrente().appunti.find(x=>x.id===id)
  mostra(`<h2>${e(titolo(id))}</h2><label>Nota personale<textarea id="nota-voce" maxlength="40000" rows="4">${e(a?.nota)}</textarea></label>
  <label>Frammento di codice<textarea id="codice-voce" maxlength="150000" rows="7" spellcheck="false">${e(a?.codice)}</textarea></label>
  <div class="modi">${az('registra','Salva appunti',id)}${az('copia-esempio','Inserisci esempio',id)}${az('esci','Annulla')}</div>`)
  dialogo.querySelector('textarea').focus()
}
async function importa(file){
  if(!file)return
  try{
    if(file.size>25000000)throw Error('Archivio troppo grande')
    const dati=JSON.parse(await file.text())
    const vecchio=dati.formato==='prontuario-pratico/raccolte'
    if(!vecchio&&dati.formato!=='prontuario-pratico/spazio')throw Error('Formato sconosciuto')
    const unione=vecchio?{stato,conflitti:[]}:unisciSpazi(stato,dati.spazio)
    const raccolte=vecchio||!dati.spazio.progetti[dati.spazio.attivo].raccolte
      ?R.unisci(ctx.raccolte,R.leggiFile(JSON.stringify(vecchio?dati:dati.raccolte))).stato
      :unione.stato.progetti[unione.stato.attivo].raccolte
    if(!confirm(`Unire il backup? Nuovi progetti: ${unione.stato.progetti.length-stato.progetti.length}. Copie separate: ${unione.conflitti.join(', ')||'nessuna'}.`))return
    precedente=leggiSpazio(stato)
    stato=unione.stato
    corrente().raccolte=raccolte
    applicaProgetto();salva();barraSpazio();pannello()
  }catch{alert('Importazione non riuscita. Verifica il file JSON e il formato del backup.')}
}
function azione(b){
  const {lavoro:k,id}=b.dataset,p=corrente()
  if(k==='apri'){posizione(); return pannello()}
  if(k==='esci')return dialogo.close()
  if(k==='nota'){posizione();return appunti(id)}
  if(k==='confronto')return confronto()
  if(k==='export' && !guasto)return scarica('Prontuario-spazio.json',JSON.stringify({formato:'prontuario-pratico/spazio',spazio:stato,raccolte:JSON.parse(R.esporta(ctx.raccolte))}))
  if(k==='export'&&guasto)return alert('Prima di esportare, ripristina il backup valido in una finestra separata.')
  if(k==='copia-esempio'){
    const v=ctx.D.perId.get(id),campo=dialogo.querySelector('#codice-voce')
    campo.setRangeText(v?.k?.t||v?.cm?.t||v?.s||'',campo.selectionStart,campo.selectionEnd,'end');return
  }
  if(k==='nuovo'||k==='rinomina'||k==='salva'){
    const nome=prompt(k==='salva'?'Nome della ricerca':'Nome del progetto',k==='rinomina'?p.nome:'')?.trim().slice(0,120)
    if(!nome)return
    if(k==='salva'){
      if(!p.ricerche.some(r=>r.hash===location.hash))p.ricerche.push({nome,hash:location.hash})
      avviso('Ricerca salvata')
    }else{
      if(stato.progetti.some(x=>x.nome===nome))return avviso('Nome già utilizzato')
      if(k==='nuovo'){stato.progetti.push(nuovo(nome));stato.attivo=stato.progetti.length-1}
      else p.nome=nome
    }
  }else if(k==='riprendi'){dialogo.close();return riapri(p.sessione)}
  else if(k==='elimina'){
    if(stato.attivo===0)return alert('Il primo progetto conserva le raccolte della versione 1.1.')
    if(!confirm('Eliminare il progetto e i suoi appunti?'))return
    stato.progetti.splice(stato.attivo,1);stato.attivo=0
  }else if(k==='scheda'){apri(p,id);avviso('Scheda aggiunta')}
  else if(k==='fissa')fissa(p,id)
  else if(k==='chiudi'){p.schede=p.schede.filter(x=>x!==id);p.fisse=p.fisse.filter(x=>x!==id)}
  else if(k==='rimuovi')p.ricerche.splice(+id,1)
  else if(k==='registra'){
    annota(p,id,dialogo.querySelector('#nota-voce').value,dialogo.querySelector('#codice-voce').value)
    dialogo.close();avviso('Appunti aggiornati')
  }else if(k==='annulla'&&precedente){
    stato=precedente;precedente=null
  }
  if(['annulla','nuovo','elimina'].includes(k))applicaProgetto()
  if(k!=='annulla')precedente=null
  salva();barraSpazio();if(dialogo.open)pannello()
}
export function preparaSpazio(ripristina,aggiorna){
  aggiornaVista=aggiorna
  salvaV1=ctx.salvaRaccolte
  riapri=ripristina
  try{stato=leggiSpazio(ctx.memoria.leggi(chiave,iniziale()))}catch{guasto=true;stato=iniziale()}
  stato.progetti[0].raccolte=R.unisci(stato.progetti[0].raccolte,ctx.raccolte).stato
  ctx.raccolte=corrente().raccolte
  ctx.salvaRaccolte=()=>{
    precedente=null
    corrente().raccolte=ctx.raccolte
    salva()
    if(stato.attivo===0&&!conflitto&&!guasto)salvaV1()
  }
  dialogo=document.getElementById('spazio')
  barra=document.getElementById('schede')
  document.addEventListener('click',ev=>{
    const b=ev.target.closest('[data-lavoro]')
    if(b)azione(b)
    if(ev.target.closest('#spazio a'))dialogo.close()
  })
  dialogo.addEventListener('change',ev=>{
    if(ev.target.id==='file-spazio')importa(ev.target.files[0])
    if(ev.target.id==='progetto'){stato.attivo=+ev.target.value;applicaProgetto();salva();barraSpazio();pannello()}
  })
  document.addEventListener('keydown',ev=>{
    if(ev.altKey&&ev.key.toLowerCase()==='p'&&!dialogo.open){ev.preventDefault();posizione();pannello()}
  })
  addEventListener('storage',ev=>{if(ev.key?.endsWith(':'+chiave)){conflitto=true;avverti()}})
  addEventListener('pagehide',posizione)
  return corrente().sessione
}
