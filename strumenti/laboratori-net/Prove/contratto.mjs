// Solo su servizi locali appena avviati con il campione. Modifica i dati di prova.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

export async function verifica(base, protetto, gestore, lettore){
  if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(base))throw Error('Indicare il server locale')
  const prove=[]
  async function invia(metodo,path,stato,corpo,chiave=gestore){
    const headers={}
    if(metodo!=='GET' && protetto && chiave)headers['X-Laboratorio']=chiave
    if(corpo!==undefined)headers['Content-Type']='application/json'
    const risposta=await fetch(base+path,{method:metodo,headers,body:JSON.stringify(corpo),
      redirect:'error',signal:AbortSignal.timeout(12000)})
    const testo=await risposta.text()
    assert.equal(risposta.headers.get('cache-control'),'no-store',path)
    if(stato)assert.equal(risposta.status,stato,metodo+' '+path+' '+risposta.status+' '+testo.slice(0,200))
    prove.push({metodo,path,stato:risposta.status})
    return stato?(testo?JSON.parse(testo):null):risposta.status
  }
  const get=(url,stato=200)=>invia('GET',url,stato)
  const p={id:4,nome:"Caffè d'orzo",pezzi:3,centesimi:99}
  const penna={id:2,nome:'Penna',pezzi:2,centesimi:120}
  assert.deepEqual(await get('/stato'),{pronto:true})
  const iniziale=await get('/prodotti')
  assert.deepEqual(iniziale,[{id:1,nome:'Quaderno',pezzi:4,centesimi:250},penna,{id:3,nome:'Gomma',pezzi:0,centesimi:80}])
  assert.deepEqual(await get('/riepilogo'),{articoli:3,pezzi:6,valore:'12,40 EUR'})
  assert.deepEqual(await get('/prodotti?q=PEN&minimo=2'),[penna])
  assert.deepEqual(await get('/prodotti?minimo=5'),[])
  assert.deepEqual(await get('/prodotti/2'),penna)
  await get('/prodotti/99',404)
  if(protetto){
    await invia('POST','/prodotti',401,p,null)
    await invia('POST','/prodotti',401,p,'errata')
    await invia('POST','/prodotti',403,p,lettore)
    assert.deepEqual(await get('/prodotti'),iniziale)
  }
  for(const dati of [{id:0},{pezzi:-1},{centesimi:100000001},{nome:' '},{nome:'a'.repeat(49)}])
    await invia('POST','/prodotti',422,{...p,...dati})
  assert.deepEqual(await invia('POST','/prodotti',201,{...p,nome:' '+p.nome+' '}),p)
  await invia('POST','/prodotti',409,p)
  await invia('POST','/prodotti',409,{...p,id:5})
  assert.deepEqual(await get('/prodotti/4'),p)
  await invia('PUT','/prodotti/3',400,p)
  await invia('PUT','/prodotti/5',404,{...p,id:5})
  const dopo={...p,pezzi:10}
  assert.deepEqual(await invia('PUT','/prodotti/4',200,dopo),dopo)
  assert.deepEqual(await get('/prodotti/4'),dopo)
  await invia('DELETE','/prodotti/4',204)
  await invia('DELETE','/prodotti/4',404)
  await invia('POST','/importa',400,[])
  await invia('POST','/importa',409,[p,penna])
  await get('/prodotti/4',404)
  assert.deepEqual(await invia('POST','/importa',201,[p,{...p,id:5,nome:'Agenda'}]),{inseriti:2})
  await invia('DELETE','/prodotti/4',204)
  await invia('DELETE','/prodotti/5',204)
  await invia('POST','/prodotti/2/prelievo',422,{pezzi:0})
  await invia('POST','/prodotti/99/prelievo',404,{pezzi:1})
  const ritira=()=>invia('POST','/prodotti/1/prelievo',null,{pezzi:3})
  assert.deepEqual((await Promise.all([ritira(),ritira()])).sort(),[200,409])
  assert.equal((await get('/prodotti/1')).pezzi,1)
  assert.equal((await get('/riepilogo')).valore,'4,90 EUR')
  await invia('PUT','/prodotti/1',200,iniziale[0])
  assert.deepEqual(await get('/prodotti'),iniziale)
  return prove
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const [base,modo]=process.argv.slice(2)
  assert.equal(modo,'--campione','Conferma i dati sintetici con --campione')
  if(process.argv[4]!=='--axum' && (!process.env.Chiavi__gestore || !process.env.Chiavi__lettore))
    throw Error('Impostare entrambe le chiavi di prova prima delle richieste')
  const prove=await verifica(base,process.argv[4]!=='--axum',process.env.Chiavi__gestore,process.env.Chiavi__lettore)
  console.log(prove.length,'richieste verificate')
}
