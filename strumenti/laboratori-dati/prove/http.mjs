// Solo su campione isolato. FastAPI scrive l'articolo 4 e gli altri servizi lo rileggono.
import assert from 'node:assert/strict'

export async function verifica(base,chiave,completo) {
  if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(base))throw Error('Indirizzo non locale')
  async function invia(path,stato,corpo,accesso=true) {
    const headers={}
    if(accesso&&completo)headers['X-Laboratorio']=chiave
    if(corpo)headers['Content-Type']='application/json'
    const r=await fetch(base+path,{headers,method:corpo?'POST':'GET',body:corpo?JSON.stringify(corpo):undefined,
      signal:AbortSignal.timeout(14000),redirect:'error'})
    const testo=await r.text()
    assert.equal(r.status,stato,path+' '+r.status+' '+testo.slice(0,100))
    if(stato===200)assert.equal(r.headers.get('cache-control'),'no-store')
    if(stato<300)return JSON.parse(testo)
  }
  assert.deepEqual(await invia('/prodotti/2',200),{id:2,nome:'Penna'})
  await invia('/prodotti/98',404)
  const p={id:4,nome:"50%_d'oro",pezzi:3,centesimi:125}
  if(completo) {
    await invia('/prodotti/2',401,null,false)
    await invia('/prodotti',422,{...p,pezzi:-1})
    await invia('/prodotti',422,{...p,extra:'no'})
    assert.deepEqual(await invia('/ricerca?q=PEN',200),[{id:2,nome:'Penna'}])
    assert.deepEqual(await invia('/ricerca?q=%25',200),[])
    assert.deepEqual(await invia('/prodotti',201,p),p)
    await invia('/prodotti',409,p)
    assert.deepEqual(await invia('/ricerca?q=50%25_',200),[{id:4,nome:p.nome}])
  }
  assert.deepEqual(await invia('/prodotti/4',200),{id:4,nome:p.nome})
  return completo?11:3
}
