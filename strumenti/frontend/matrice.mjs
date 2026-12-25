// Quattro build distinte, cinque servizi. Verifica lettura e filtro con il browser reale.
import {chromium} from 'playwright'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import {avvia,crea,varianti} from '../laboratori-backend/strumenti.mjs'
import {firma} from './manifesto.mjs'
import {firma as firmaBackend} from '../backend/manifesto.mjs'
import assert from 'node:assert/strict'

const browser=await chromium.launch({channel:process.env.PP_BROWSER||'msedge'})
const dir=mkdtempSync(join(tmpdir(),'incroci-'))
const impronta=firma(),backend=firmaBackend(),campioni=[]
const file=join(dir,'inventario.sqlite')
try{
  crea(file)
  for(const servizio of varianti){
    const chiave=randomBytes(32).toString('hex')
    const s=await avvia(servizio,file,chiave)
    try{
      for(const vista of ['vue','angular','svelte','lts']){
        const {interfaccia}=await import('../laboratori-frontend/dist/'+vista+'/ponte.mjs')
        const web=await interfaccia(s,chiave,servizio)
        const p=await browser.newPage({viewport:{width:1140,height:840}})
        const errori=[]
        p.setDefaultTimeout(9000)
        p.on('pageerror',e=>errori.push(e.message))
        p.on('console',m=>{if(m.type()==='error')errori.push(m.text())})
        await p.route('**/*',r=>r.request().url().startsWith(web.url+'/')?r.continue():r.abort())
        try{
          const inizio=performance.now()
          await p.goto(web.url)
          await p.waitForFunction(()=>document.querySelector('#stato')?.textContent.includes('Articolo 1 caricato'))
          const apertura=Math.round(performance.now()-inizio)
          assert.equal(await p.locator('#elenco tr').count(),3)
          await p.fill('[name=q]','PEN')
          const filtro=performance.now()
          await p.press('[name=q]','Enter')
          await p.waitForFunction(()=>document.querySelector('#stato')?.textContent.includes('Articolo 2 caricato'))
          const ricerca=Math.round(performance.now()-filtro)
          assert.equal(await p.inputValue('#nome'),'Penna')
          assert.equal(await p.locator('#elenco tr').count(),1)
          assert.match(await p.locator('#totale').innerText(),/2,40/)
          assert.deepEqual(errori,[])
          campioni.push({servizio,vista,apertura,ricerca})
          console.log(servizio,vista,apertura,ricerca)
        }finally{await p.close();await web.chiudi()}
      }
    }finally{await s.chiudi()}
  }
  assert.equal(campioni.length,20)
  assert.equal(firma(),impronta)
  assert.equal(firmaBackend(),backend)
  writeFileSync(new URL('../../verifiche/frontend-matrice.json',import.meta.url),
    JSON.stringify({firma:impronta,backend,campioni},null,2)+'\n')
}finally{
  await browser.close()
  rmSync(dir,{recursive:true,force:true,maxRetries:4})
}
