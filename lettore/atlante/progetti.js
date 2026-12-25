// Formato portabile. Non importare HTML o destinazioni arbitrarie.
import { normalizza, vuoto } from '../raccolte.js'
export const nuovo = nome => ({nome,raccolte:vuoto(),schede:[],fisse:[],appunti:[],ricerche:[],sessione:null})
export const iniziale = () => ({v:2,attivo:0,progetti:[nuovo('Personale')]})
const ancora = /^[a-z0-9][a-z0-9_@.-]{0,159}$/i
const rotta = /^#(?:\/$|(?:v|a|area|c|cerca|confronta|raccolta)\/[^<>"\s]{0,3000}$|(?:confronta|raccolte|recenti)$)/
const valido = (s,n=120) => typeof s==='string' && s.length<=n

export function apri(p,id) {
  if(!ancora.test(id))throw Error('Identificatore non valido')
  if(!p.schede.includes(id))p.schede.push(id)
}
export function fissa(p,id) {
  apri(p,id)
  p.fisse=p.fisse.includes(id)?p.fisse.filter(x=>x!==id):[...p.fisse,id]
}
export function annota(p,id,nota,codice) {
  if(!ancora.test(id)||!valido(nota,40000)||!valido(codice,150000))throw Error('Appunto non valido')
  p.appunti=p.appunti.filter(a=>a.id!==id)
  if(nota||codice)p.appunti.push({id,nota,codice})
}
export function leggiSpazio(obj) {
  const err=()=>{throw Error('Archivio personale non valido o incompatibile')}
  if(obj?.v!==2||!Array.isArray(obj.progetti)||!Number.isInteger(obj.attivo)||!obj.progetti[obj.attivo])err()
  const progetti=obj.progetti.map(x=>{
    if(!valido(x?.nome)||!x.nome.trim())err()
    const p=nuovo(x.nome)
    if (x.raccolte) p.raccolte=normalizza(x.raccolte)
    for(const k of ['schede','fisse','appunti','ricerche'])if(!Array.isArray(x[k]))err()
    for(const id of x.schede){if(!valido(id,160))err();apri(p,id)}
    for(const id of x.fisse){if(!p.schede.includes(id))err();if(!p.fisse.includes(id))p.fisse.push(id)}
    for(const a of x.appunti){if(!valido(a?.id,160))err();annota(p,a.id,a.nota,a.codice)}
    for(const r of x.ricerche){
      if(!valido(r?.nome)||!valido(r.hash,3100)||!r.hash.startsWith('#cerca/')||!rotta.test(r.hash))err()
      p.ricerche.push({nome:r.nome,hash:r.hash})
    }
    const s=x.sessione
    if(s&&valido(s.hash,3100)&&rotta.test(s.hash))p.sessione={hash:s.hash,y:Math.max(0,Number(s.y)||0),id:ancora.test(s.id||'')?s.id:''}
    return p
  })
  return {v:2,attivo:obj.attivo,progetti}
}

// Un conflitto mantiene entrambe le versioni. Il confronto ignora il nome
// rinominato durante un precedente import per rendere l'operazione ripetibile.
export function unisciSpazi(base,dati){
  const stato=leggiSpazio(base)
  const conflitti=[]
  for(const p of leggiSpazio(dati).progetti){
    const nome=p.nome
    let i=1
    while(stato.progetti.some(x=>x.nome===p.nome)){
      const esiste=stato.progetti.find(x=>x.nome===p.nome)
      // Una posizione diversa da sola non crea un secondo progetto.
      if(JSON.stringify({...esiste,sessione:null})===JSON.stringify({...p,sessione:null}))break
      p.nome=nome.slice(0,100)+' ('+(++i)+')'
    }
    if(!stato.progetti.some(x=>x.nome===p.nome)){
      if(i>1)conflitti.push(p.nome)
      stato.progetti.push(p)
    }
  }
  return {stato,conflitti}
}
