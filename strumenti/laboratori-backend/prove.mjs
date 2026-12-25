import {join,resolve} from 'node:path'
import {mkdtempSync,rmSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {avvia,crea,comune,varianti,base,python} from './strumenti.mjs'
const {client,verifica}=await import(pathToFileURL(join(comune,'prove/contratto.mjs')))
const scelte=process.argv.slice(2).filter(k=>!k.startsWith('--'))
const gui=resolve(base,'../laboratori-gui')
const chiave=randomBytes(32).toString('hex')
const dir=mkdtempSync(join(tmpdir(),'atlante-server-'))
const esiti={}
const server=[]
try{
  const file=join(dir,'inventario.sqlite')
  crea(file)
  for(const nome of scelte.length?scelte:varianti){
    const servizio=await avvia(nome,file,chiave)
    server.push(servizio)
    const riscontri=[]
    const api=client(servizio.url,chiave,riscontri)
    servizio.api=api
    await verifica(api)
    assert.equal(riscontri.length,30)
    const costanti={id:7,nome:'Quaderno',pezzi:4,centesimi:250}
    for(const dati of [{pezzi:true},{pezzi:'5'},{centesimi:1.9},{nome:'   '},{nome:'a'.repeat(81)},{id:0}]){
      await api('POST','/articoli',422,{...costanti,...dati})
    }
    const r=await api('GET','/articoli/1',200)
    await api('PUT','/articoli/1',400,costanti,r.etag)
    await api('DELETE','/articoli/1',428)
    await api('GET','/articoli?limite=0',422)
    const lettura=await api('GET','/articoli/1',200)
    assert.deepEqual(lettura.p,r.p)
    // Una credenziale presente ma sbagliata non deve mutare lo stato.
    const negata=client(servizio.url,randomBytes(32).toString('hex'),riscontri)
    await negata('DELETE','/articoli/1',401,undefined,r.etag)
    await api('GET','/articoli/1',200)
    const n=riscontri.length
    if(process.argv.includes('--gui')){
      const env={...process.env,ATLANTE_API_KEY:chiave,ATLANTE_HTTP:String(servizio.porta),SCORTE_PROVA:'1',
                 QT_QPA_PLATFORM:'offscreen',QT_QUICK_BACKEND:'software',QT_QUICK_CONTROLS_STYLE:'Basic'}
      for(const args of [['prove/modello.py','--api-di-prova'],['python/qt.py','--prova']]){
        const testo=execFileSync(python,['-B',...args],{cwd:gui,env,windowsHide:true,timeout:60000,encoding:'utf8'})
        assert.match(testo,/24 gesti OK/)
      }
    }
    esiti[nome]=riscontri.slice(0,n)
    console.log(nome,n,'richieste OK',process.argv.includes('--gui')?'e client Scorte OK':'')
  }
  if(server.length>=2){
    const p={id:9,nome:'Agenda',pezzi:4,centesimi:200}
    const {etag}=await server[0].api('POST','/articoli',201,p)
    const tentativi=await Promise.all(server.map((s,i)=>s.api('PUT','/articoli/9',0,{...p,pezzi:8+i},etag)))
    const vincente=tentativi.find(x=>x.stato===200)
    assert.equal(tentativi.filter(x=>x.stato===412).length,server.length-1)
    assert.ok(vincente)
    for(const s of server)assert.deepEqual((await s.api('GET','/articoli/9',200)).p,vincente.p)
    await server.at(-1).api('DELETE','/articoli/9',204,undefined,vincente.etag)
    esiti.concorrenza=tentativi.map(x=>x.stato).sort()
  }
  execFileSync(python,['-B',join(comune,'python/manutenzione.py'),'verifica',file],{windowsHide:true})
  console.log(JSON.stringify(esiti))
}finally{
  await Promise.all(server.map(s=>s.chiudi()))
  rmSync(dir,{recursive:true,force:true,maxRetries:5})
}
