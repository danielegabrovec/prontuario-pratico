export type Articolo = {id:number; nome:string; pezzi:number; centesimi:number; versione:string}
export class Errore extends Error {
  stato:number
  constructor(stato:number) { super(); this.stato=stato }
}

function normalizza(s:string) {
  return s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
}

export function distanza(a:string,b:string) {
  const y=Array.from(b)
  let riga=Array.from({length:y.length+1},(_,i)=>i)
  for(const ca of a){
    const nuova=[riga[0]+1]
    y.forEach((cb,i)=>nuova.push(Math.min(nuova[i]+1,riga[i+1]+1,riga[i]+Number(ca!==cb))))
    riga=nuova
  }
  return riga[y.length]
}

export function filtra(righe:Articolo[],parametri:URLSearchParams) {
  const numero=(k:string,base:number,max:number)=>{
    const testo=parametri.get(k)??String(base)
    if(!/^\d+$/.test(testo)||Number(testo)>max)throw new Errore(422)
    return Number(testo)
  }
  const q=normalizza((parametri.get('q')??'').trim()), modo=parametri.get('modo')??'prefisso'
  const minimo=numero('minimo',0,1000000), massimo=numero('massimo',1000000,1000000)
  const dopo=numero('dopo',0,2147483647), limite=numero('limite',20,100)
  if(minimo>massimo||!limite||[...q].length>80||
    !['prefisso','contiene','simile','parole'].includes(modo))throw new Errore(422)
  return righe.filter(p=>{
    if(p.id<=dopo||p.pezzi<minimo||p.pezzi>massimo)return false
    const nome=normalizza(p.nome)
    if(modo==='simile')return distanza(nome,q)<=1
    if(modo==='contiene')return nome.includes(q)
    if(modo==='parole')return !q||q.split(/\s+/).every(t=>nome.split(/\s+/).includes(t))
    return nome.startsWith(q)
  }).sort((a,b)=>a.id-b.id).slice(0,limite)
}
