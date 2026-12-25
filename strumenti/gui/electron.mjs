import {join,resolve} from 'node:path'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {_electron} from 'playwright'
import assert from 'node:assert/strict'

const root=resolve(import.meta.dirname,'../laboratori-gui')
const dir=mkdtempSync(join(tmpdir(),'scorte-'))
const casi=JSON.parse(readFileSync(join(root,'prove/casi.json'),'utf8'))
const env={...process.env,SCORTE_ROOT:root,SCORTE_PROVA:'1',SCORTE_FILE:join(dir,'dati.sqlite')}
delete env.ATLANTE_HTTP
delete env.ATLANTE_API_KEY
const attive=new Set()
async function apri(nome){
  const app=await _electron.launch({
    executablePath:join(root,'web/node_modules/electron/dist/electron.exe'),
    args:[join(root,'web'),'--user-data-dir='+join(dir,nome)],env,timeout:14000
  })
  attive.add(app)
  const p=await app.firstWindow()
  p.setDefaultTimeout(6500)
  await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].webContents.setBackgroundThrottling(false))
  async function passo({azione,codice,campi,atteso}){
    for(const [k,v] of Object.entries(campi))await p.fill('#'+k,v)
    if(azione==='tasti')await p.keyboard.press(codice)
    else if(azione!=='avvio')await p.click(azione==='seleziona'?'[data-id="'+codice+'"]':
      azione==='salva'?'#editor [type=submit]':azione==='cerca'?'#ricerca [type=submit]':'[data-op="'+azione+'"]')
    await p.waitForFunction(()=>document.querySelector('#comandi')?.disabled===false)
    for(const [k,v] of Object.entries(atteso)){
      const letto=await p.evaluate(k=>k==='id'?Number(document.querySelector('[aria-pressed=true]')?.dataset.id||0):
        k==='esito'?document.body.dataset.esito:k==='totale'?document.getElementById(k).textContent:
        document.getElementById(k).value,k)
      assert.equal(letto,v,azione+' '+k+' '+letto)
    }
  }
  return {app,passo}
}
try{
  const a=await apri('a')
  for(const p of casi)await a.passo(p)
  console.log('24 gesti OK')
  const b=await apri('b')
  await b.passo(casi[0])
  const png=await b.app.evaluate(async ({BrowserWindow})=>(await BrowserWindow.getAllWindows()[0].webContents.capturePage(undefined,{stayHidden:true,stayAwake:true})).toPNG().toString('base64'))
  if(png)writeFileSync(join(root,'../../verifiche/schermate/gui-electron.png'),Buffer.from(png,'base64'))
  await b.passo({azione:'tasti',codice:'Control+s',campi:{pezzi:'8'},atteso:{esito:'salvato',pezzi:'8'}})
  await a.passo({azione:'precedente',campi:{},atteso:{id:1}})
  await b.passo({azione:'salva',campi:{pezzi:'7'},atteso:{esito:'salvato'}})
  await a.passo({azione:'salva',campi:{pezzi:'9'},atteso:{esito:'conflitto',pezzi:'9'}})
  await a.passo({azione:'rileggi',campi:{},atteso:{pezzi:'7'}})
  await a.passo({azione:'tasti',codice:'Escape',campi:{pezzi:'80'},atteso:{pezzi:'7',esito:'annullato'}})
  await b.app.close()
  attive.delete(b.app)
  const c=await apri('c')
  await c.passo({azione:'avvio',campi:{},atteso:{id:1,pezzi:'7'}})
  console.log('Tastiera, conflitto e riapertura OK')
}finally{
  await Promise.all([...attive].map(a=>a.close()))
  rmSync(dir,{recursive:true,force:true,maxRetries:4})
}
