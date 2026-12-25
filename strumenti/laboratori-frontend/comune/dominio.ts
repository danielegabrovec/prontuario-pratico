export type Prodotto = {id:number; nome:string; pezzi:number; centesimi:number; versione:string}
export type Bozza = {id:string; nome:string; pezzi:string; euro:string}
export type Campo = keyof Bozza
export type Ricerca = {q:string; modo:string; minimo:string; massimo:string}

export const dimensione=5
export const filtri=():Ricerca=>({q:'',modo:'prefisso',minimo:'0',massimo:'1000000'})
export const euro=(v:number)=>Math.floor(v/100)+','+String(v%100).padStart(2,'0')
export const bozza=(p?:Prodotto):Bozza=>({
  id:p?String(p.id):'', nome:p?.nome??'', pezzi:String(p?.pezzi??0), euro:euro(p?.centesimi??0)
})

export function cambiata(b:Bozza,p?:Prodotto){
  const prima=bozza(p)
  return b.nome!==prima.nome||b.pezzi!==prima.pezzi||b.euro!==prima.euro||b.id!==prima.id
}

function intero(t:string,min:number,max:number,etichetta:string){
  if(!/^[0-9]{1,10}$/.test(t)||Number(t)<min||Number(t)>max)
    throw Error(etichetta+' deve essere un intero fra '+min+' e '+max+'.')
  return Number(t)
}

export function articolo(b:Bozza){
  const id=intero(b.id,1,2147483647,'Il codice')
  const nome=b.nome.trim()
  if(!nome||Array.from(nome).length>80)throw Error('Indica un nome fra 1 e 80 caratteri.')
  const pezzi=intero(b.pezzi,0,1000000,'La quantità')
  const m=/^([0-9]{1,7})(?:[,.]([0-9]{1,2}))?$/.exec(b.euro.trim())
  if(!m)throw Error('Il prezzo ammette al massimo due decimali.')
  const centesimi=Number(m[1])*100+Number((m[2]??'').padEnd(2,'0'))
  if(centesimi>100000000)throw Error('Prezzo oltre il limite di un milione di euro.')
  return {id,nome,pezzi,centesimi}
}

export function percorso(f:Ricerca,dopo:number){
  const min=intero(f.minimo,0,1000000,'Il minimo')
  const max=intero(f.massimo,0,1000000,'Il massimo')
  if(min>max)throw Error('Il minimo deve essere minore o uguale al massimo.')
  const parametri=new URLSearchParams({...f,dopo:String(dopo),limite:String(dimensione+1)})
  return '/articoli?'+parametri
}

export function totale(righe:Prodotto[]){
  const somma=righe.reduce((n,p)=>n+p.pezzi*p.centesimi,0)
  return euro(somma)+' €'
}
