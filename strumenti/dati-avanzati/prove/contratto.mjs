import assert from 'node:assert/strict'

export function client(base,chiave,riscontri){
  if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(base))throw Error('Solo loopback')
  return async (metodo,percorso,stato,body,etag,accesso=true)=>{
    const headers={}
    if(accesso)headers['X-Laboratorio']=chiave
    if(body)headers['Content-Type']='application/json'
    if(etag)headers['If-Match']=etag
    const r=await fetch(base+percorso,{method:metodo,headers,body:JSON.stringify(body),
      redirect:'error',signal:AbortSignal.timeout(15000)})
    const testo=await r.text()
    assert.equal(r.headers.get('cache-control'),'no-store',percorso)
    if(stato)assert.equal(r.status,stato,metodo+' '+percorso+' atteso '+stato+' ricevuto '+r.status)
    const p=r.ok&&testo?JSON.parse(testo):null
    if(p&&!Array.isArray(p)){
      assert.match(p.versione,/^[a-f0-9]{32}$/)
      assert.equal(r.headers.get('etag'),'"'+p.versione+'"')
    }
    riscontri.push(r.status)
    return {p,etag:r.headers.get('etag'),stato:r.status}
  }
}

export const esempio=[
  {id:1,nome:'Quaderno',pezzi:4,centesimi:250},
  {id:2,nome:'Penna',pezzi:2,centesimi:120},
  {id:3,nome:'Gomma',pezzi:0,centesimi:80}
]

export async function verifica(api){
  const elenco='/articoli',path='/articoli/4'
  const cerca=async (q,ids)=>{
    const r=await api('GET',elenco+'?'+q,200)
    assert.deepEqual(r.p.map(x=>x.id),ids,q)
  }
  await api('GET',elenco,401,undefined,undefined,false)
  await api('GET',path,404)
  await cerca('',[1,2,3])
  const p={id:4,nome:"Caffè 50%_d'oro",pezzi:4,centesimi:333}
  await api('POST',elenco,422,{...p,pezzi:-1})
  await api('POST',elenco,422,{...p,ignoto:1})
  const nuovo=await api('POST',elenco,201,p)
  assert.equal(nuovo.p.nome,p.nome)
  await api('POST',elenco,409,p)
  assert.equal((await api('GET',path,200)).etag,nuovo.etag)
  await cerca('q=CAFFE',[4])
  await cerca('q=50%25_&modo=contiene',[4])
  await cerca('q=pena&modo=simile',[2])
  await cerca('q=penna&modo=parole',[2])
  await cerca('minimo=2&massimo=4&dopo=1&limite=1',[2])
  await cerca('minimo=2&massimo=4&dopo=2&limite=1',[4])
  await cerca('minimo=5',[])
  await api('GET',elenco+'?minimo=4&massimo=2',422)
  await api('GET',elenco+'?modo=ignoto',422)
  await api('GET',elenco+'?limite=101',422)
  await api('PUT',path,428,p)
  await api('PUT',path,400,p,'senza-virgolette')
  const aggiorna=n=>api('PUT',path,0,{...p,pezzi:n},nuovo.etag)
  const esiti=await Promise.all([aggiorna(8),aggiorna(9)])
  assert.deepEqual(esiti.map(x=>x.stato).sort(),[200,412])
  const valido=esiti.find(x=>x.stato===200)
  assert.notEqual(valido.etag,nuovo.etag)
  assert.deepEqual((await api('GET',path,200)).p,valido.p)
  await api('DELETE',path,412,undefined,nuovo.etag)
  await api('DELETE',path,204,undefined,valido.etag)
  await api('GET',path,404)
  const secondo=await api('POST',elenco,201,p)
  await api('PUT',path,412,p,valido.etag)
  await api('DELETE',path,204,undefined,secondo.etag)
  await cerca('',[1,2,3])
}
